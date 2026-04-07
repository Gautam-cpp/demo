import logging
import time
from langchain.agents import create_agent
from langchain_core.messages import HumanMessage, AIMessage
from app.services.tool_service import get_all_tools
from app.services.retrieval_service import query_with_context, get_hybrid_retriever
from app.core.llm_provider import get_llm

logger = logging.getLogger(__name__)

_agent = None
_messages_store = []


def _build_agent():
    global _agent
    tools = get_all_tools()
    llm = get_llm()
    _agent = create_agent(model=llm, tools=tools)
    return _agent


def get_agent():
    """Get or create the LangChain ReAct agent."""
    if _agent is None:
        return _build_agent()
    return _agent


def agent_query(query: str, messages: list) -> dict:
    """Use the LangChain agent to handle the query with tool-calling and RAG."""
    retriever = get_hybrid_retriever(messages)
    retrieval = query_with_context(retriever, query)
    context = retrieval["context"]

    history_text = "\n".join(f"{h['role'].capitalize()}: {h['content']}" for h in _messages_store[-5:])

    system_prompt = (
        "You are a WhatsApp Chat Analyzer. You have access to chat data and various analysis tools.\n"
        "For general questions about the chat content, you can use the retrieved context directly.\n"
        "For specific analyses (sentiment, activity patterns, toxicity, etc.), use the appropriate tools.\n"
        "Be concise and informative. Don't explain your reasoning unless asked.\n"
        f"\nRecent Conversation History:\n{history_text if history_text else 'None'}\n"
        f"\nRetrieved context:\n{context}\n"
    )

    agent = get_agent()
    max_retries = 2
    for attempt in range(1, max_retries + 1):
        try:
            result = agent.invoke(
                {"messages": [HumanMessage(content=f"{system_prompt}\n\nUser: {query}")]},
            )
            break
        except Exception as e:
            if attempt < max_retries:
                logger.warning(f"LLM attempt {attempt} failed, retrying in 3s: {e}")
                time.sleep(3)
                # Reset agent to clear stale state
                global _agent
                _agent = None
                agent = get_agent()
            else:
                logger.error(f"Chat query failed after {max_retries} attempts: {e}")
                return {
                    "response": "Sorry, the AI service is temporarily unavailable. Please try again in a moment.",
                    "tools_used": [],
                    "context_count": retrieval["count"],
                }

    # Extract the final AI response
    ai_message = ""
    if "messages" in result:
        for msg in reversed(result["messages"]):
            if hasattr(msg, "content") and getattr(msg, "type", None) in ("ai", "assistant"):
                ai_message = msg.content
                break
        if not ai_message:
            ai_message = result["messages"][-1].content if result["messages"] else "No response."

    # Track tools used
    tools_used = []
    if "messages" in result:
        for msg in result["messages"]:
            if hasattr(msg, "tool_calls") and msg.tool_calls:
                tools_used.extend(tc.get("name", "unknown") for tc in msg.tool_calls)
    if not ai_message.strip():
        ai_message = "Analysis complete. Check tool results for details."

    _messages_store.append({"role": "user", "content": query})
    _messages_store.append({"role": "assistant", "content": ai_message})

    # Keep bounded
    if len(_messages_store) > 20:
        _messages_store[:] = _messages_store[-20:]

    return {
        "response": ai_message,
        "tools_used": list(set(tools_used)),
        "context_count": retrieval["count"],
    }


def clear_agent_state():
    """Clear agent message history."""
    global _messages_store
    _messages_store = []
    global _agent
    _agent = None
