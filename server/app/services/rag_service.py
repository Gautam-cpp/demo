import logging
from langchain_core.messages import HumanMessage
from app.core.llm_provider import get_llm
from app.services.retrieval_service import get_hybrid_retriever, query_with_context

logger = logging.getLogger(__name__)

_conversation_history = []


def rag_query(query: str, messages: list) -> dict:
    """Perform a RAG query: retrieve context -> synthesize response via LLM."""
    global _conversation_history

    llm = get_llm()
    retriever = get_hybrid_retriever(messages)
    result = query_with_context(retriever, query)

    context = result["context"]

    # Build prompt with history
    history_text = "\n".join(f"{h['role']}: {h['content']}" for h in _conversation_history[-5:])
    prompt = (
        f"You are a WhatsApp Chat Analyzer assistant. "
        f"Based on the following chat context, answer the user's question. "
        f"Be concise and grounded in the provided context.\n\n"
        f"Chat context:\n{context}\n\n"
        f"Recent conversation:\n{history_text}\n\n"
        f"User question: {query}"
    )

    response = llm.invoke(HumanMessage(content=prompt))

    # Update history
    _conversation_history.append({"role": "user", "content": query})
    _conversation_history.append({"role": "assistant", "content": response.content})
    # Keep history bounded
    if len(_conversation_history) > 20:
        _conversation_history = _conversation_history[-20:]

    return {
        "response": response.content,
        "context_count": result["count"],
    }


def clear_history():
    """Clear conversation history."""
    global _conversation_history
    _conversation_history = []
