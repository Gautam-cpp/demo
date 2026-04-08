import { useState, useRef, useEffect, useCallback } from 'react';
import { chatQuery } from '../services/api';

const BG_GRADIENT = `linear-gradient(135deg, #0B141A 0%, #075E54 100%)`;

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      <div className="flex gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-whatsapp-green/60" style={{ animation: 'bounce 1.2s infinite', animationDelay: '0ms' }} />
        <span className="w-1.5 h-1.5 rounded-full bg-whatsapp-green/60" style={{ animation: 'bounce 1.2s infinite', animationDelay: '200ms' }} />
        <span className="w-1.5 h-1.5 rounded-full bg-whatsapp-green/60" style={{ animation: 'bounce 1.2s infinite', animationDelay: '400ms' }} />
      </div>
      <span className="text-[11px] text-whatsapp-text-secondary ml-2">Analyzing chat data...</span>
    </div>
  );
}

function ToolBadge({ tools }) {
  if (!tools?.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {tools.map((tool) => (
        <span
          key={tool}
          className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-md bg-whatsapp-green/10 text-whatsapp-green/80 border border-whatsapp-green/20"
        >
          {tool}
        </span>
      ))}
    </div>
  );
}

function MessageBubble({ message, isUser, error, loading, toolsUsed }) {
  if (loading) return <TypingIndicator />;
  if (error) {
    return (
      <div className="flex justify-start px-4">
        <div className="max-w-[80%] rounded-xl rounded-bl-sm px-4 py-3 bg-red-500/10 border border-red-500/20">
          <p className="text-[13px] text-red-400">{message}</p>
        </div>
      </div>
    );
  }

  if (isUser) {
    return (
      <div className="flex justify-end px-4">
        <div className="max-w-[80%] rounded-xl rounded-tr-sm px-4 py-3 bg-whatsapp-bubble-light">
          <p className="text-[14px] text-white leading-relaxed">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start px-4">
      <div className="max-w-[85%] rounded-xl rounded-bl-sm px-4 py-3 bg-whatsapp-bubble-dark">
        <div className="text-[14px] text-whatsapp-text leading-relaxed whitespace-pre-wrap">{message}</div>
        <ToolBadge tools={toolsUsed} />
      </div>
    </div>
  );
}

const SUGGESTED_PROMPTS = [
  { icon: '📊', label: 'Activity patterns', text: 'What are the most active times and days in our chat?' },
  { icon: '💬', label: 'Conversation style', text: 'How would you describe our conversation style and communication patterns?' },
  { icon: '😌', label: 'Sentiment', text: 'What is the overall sentiment in our conversation?' },
  { icon: '⚡', label: 'Response times', text: 'How quickly do participants typically respond to each other?' },
  { icon: '🔥', label: 'Hot streaks', text: 'What are the longest conversation streaks in the chat?' },
  { icon: '📝', label: 'Summary', text: 'Give me a comprehensive summary of this WhatsApp conversation.' },
];

export default function RAGPlayground({ onBack, uploadStatus: uploadFeedback }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatContainerRef = useRef(null);
  const inputRef = useRef(null);

  const isProcessing = uploadFeedback && !uploadFeedback.done && !uploadFeedback.success;
  const isRagReady = uploadFeedback?.done && uploadFeedback?.success;

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = useCallback(async (queryText) => {
    const text = queryText || input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { type: 'user', content: text }]);
    setInput('');
    setLoading(true);

    try {
      const result = await chatQuery(text);
      setMessages((prev) => [
        ...prev,
        {
          type: 'assistant',
          content: result.response,
          toolsUsed: result.tools_used || [],
          contextCount: result.context_count || 0,
        },
      ]);
    } catch (err) {
      setUploadStatus({ error: err.message });
      setMessages((prev) => [
        ...prev,
        { type: 'error', content: err.message },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }, [input, loading]);

  const clearConversation = useCallback(() => {
    setMessages([]);
    setUploadStatus(null);
  }, []);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }, [sendMessage]);

  const showWelcome = messages.length === 0;

  return (
    <div className="flex flex-col h-full min-h-0 bg-whatsapp-bg">
      {/* Header */}
      <div className="flex items-center px-4 py-2.5 bg-whatsapp-panel/80 backdrop-blur-xl border-b border-white/[0.06] z-10 shrink-0">
        <button
          onClick={onBack}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-whatsapp-text-secondary/80 hover:bg-white/[0.06] hover:text-whatsapp-text transition-all duration-200 shrink-0"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="flex items-center gap-2.5 flex-1 min-w-0 ml-3">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-whatsapp-teal/30 to-whatsapp-green/20 flex items-center justify-center shrink-0">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#25D366" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 15s1.5-2 4-2 4 2 4 2" strokeLinecap="round" />
              <circle cx="9" cy="10" r="1" fill="#25D366" />
              <circle cx="15" cy="10" r="1" fill="#25D366" />
            </svg>
          </div>
          <div className="min-w-0">
            <h2 className="text-[14px] font-semibold text-whatsapp-text leading-tight">RAG Playground</h2>
            <p className="text-[10.5px] text-whatsapp-text-secondary/70">Ask questions about your chat data</p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            onClick={clearConversation}
            className="text-[11px] text-whatsapp-text-secondary/70 hover:text-whatsapp-text transition-colors shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-white/[0.06] border border-white/[0.04] hover:border-white/[0.08]"
            title="Clear conversation"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z" />
            </svg>
            Clear
          </button>
        )}
      </div>

      {/* Upload status banner */}
      {messages.length === 0 && uploadFeedback && uploadFeedback.success && (
        <div className="px-4 py-3 bg-whatsapp-green/10 border-b border-whatsapp-green/20">
          <div className="flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 text-whatsapp-green">
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
              <polyline points="5,8.5 7,10.5 11,6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="text-[12px] text-whatsapp-green/80">{uploadFeedback.message}</p>
          </div>
        </div>
      )}

      {messages.length === 0 && uploadFeedback && !uploadFeedback.done && !uploadFeedback.success && (
        <div className="px-4 py-3 bg-amber-500/10 border-b border-amber-500/20">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400/60" style={{ animation: 'bounce 1.2s infinite', animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400/60" style={{ animation: 'bounce 1.2s infinite', animationDelay: '200ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400/60" style={{ animation: 'bounce 1.2s infinite', animationDelay: '400ms' }} />
            </div>
            <p className="text-[12px] text-amber-300/80">Indexing your chat data… This may take a minute. You can start asking questions or wait for the green indicator.</p>
          </div>
        </div>
      )}

      {messages.length === 0 && uploadFeedback && !uploadFeedback.success && (
        <div className="px-4 py-3 bg-red-500/10 border-b border-red-500/20">
          <div className="flex items-start gap-2">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 mt-0.5 text-red-400">
              <path d="M8 1a7 7 0 100 14A7 7 0 008 1z" stroke="currentColor" strokeWidth="1.5" />
              <line x1="8" y1="5" x2="8" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="8" cy="11" r="0.75" fill="currentColor" />
            </svg>
            <p className="text-[12px] text-red-400 leading-relaxed">Backend upload failed: {uploadFeedback.message}. The backend may not be running — start it with `cd server && python main.py` on port 8000.</p>
          </div>
        </div>
      )}

      {/* Chat messages */}
      {showWelcome ? (
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          {/* Decorative gradient orb */}
          <div
            className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full blur-3xl opacity-5 pointer-events-none"
            style={{ background: BG_GRADIENT }}
          />

          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-whatsapp-dark/60">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="#25D366" strokeWidth="1.5" />
              <path d="M8 15s1.5-2 4-2 4 2 4 2" stroke="#25D366" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="9" cy="10" r="1" fill="#25D366" />
              <circle cx="15" cy="10" r="1" fill="#25D366" />
            </svg>
          </div>

          <h3 className="font-heading text-xl text-white mb-1">Chat with your data</h3>
          <p className="text-[13px] text-whatsapp-text-secondary text-center max-w-sm mb-8 leading-relaxed">
            Ask natural language questions about your WhatsApp conversation. The AI will analyze your chat history and return insights.
          </p>

          <div className="grid grid-cols-2 gap-2.5 w-full max-w-lg">
            {SUGGESTED_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => sendMessage(prompt.text)}
                className="group text-left px-3.5 py-3 rounded-xl bg-whatsapp-bubble-dark/50 border border-whatsapp-divider/50 hover:border-whatsapp-green/30 hover:bg-whatsapp-bubble-dark transition-all duration-200"
                style={{ animation: 'fade-up 0.3s ease-out both', animationDelay: `${i * 50}ms` }}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-sm leading-none">{prompt.icon}</span>
                  <span className="text-[11px] font-medium text-whatsapp-green/60 group-hover:text-whatsapp-green transition-colors">
                    {prompt.label}
                  </span>
                </div>
                <span className="text-[11px] text-whatsapp-text-secondary leading-relaxed line-clamp-2 block">
                  {prompt.text}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto py-4 space-y-3"
          style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'80\' height=\'80\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M10 10h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM2 18h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM10 26h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM2 34h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM10 42h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM2 50h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM10 58h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM2 66h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4z\' fill=\'%23ffffff\' fill-opacity=\'0.012\'/%3E%3C/svg%3E")' }}
        >
          {messages.map((msg, i) => (
            <MessageBubble
              key={i}
              message={msg.content}
              isUser={msg.type === 'user'}
              error={msg.type === 'error'}
              toolsUsed={msg.toolsUsed}
            />
          ))}
          {loading && <MessageBubble loading />}
        </div>
      )}

      {/* Input area */}
      <div className="px-4 py-3 bg-whatsapp-panel border-t border-whatsapp-divider shrink-0">
        <div className="flex items-end gap-2.5">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={showWelcome ? 'Type your question or select a prompt...' : 'Ask another question...'}
            rows={1}
            className="flex-1 bg-whatsapp-input/80 text-[13px] text-whatsapp-text rounded-xl px-4 py-2.5 resize-none outline-none placeholder:text-whatsapp-text-secondary focus:bg-whatsapp-input/60 transition-colors border border-whatsapp-divider focus:border-whatsapp-teal/30"
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 ${
              input.trim() && !loading
                ? 'bg-whatsapp-green text-whatsapp-dark shadow-lg shadow-whatsapp-green/20 hover:shadow-whatsapp-green/30 active:scale-95'
                : 'bg-whatsapp-input/60 text-whatsapp-text-secondary/40 cursor-not-allowed'
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 2L11 13" />
              <path d="M22 2L15 22L11 13L2 9L22 2Z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
