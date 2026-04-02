import { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import MessageBubble from './MessageBubble';

const WA_DOODLE_BG = `url("data:image/svg+xml,%3Csvg width='80' height='80' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M10 10h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM2 18h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM10 26h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM2 34h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM10 42h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM2 50h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM10 58h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM2 66h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4z' fill='%23ffffff' fill-opacity='0.015'/%3E%3C/svg%3E")`;

function DateDivider({ label }) {
  return (
    <div className="flex justify-center my-3">
      <span className="text-[11px] font-medium px-3 py-1 rounded-md bg-whatsapp-panel/80 backdrop-blur text-whatsapp-text-secondary shadow-sm">
        {label}
      </span>
    </div>
  );
}

function SystemMessage({ text }) {
  return (
    <div className="flex justify-center">
      <span className="text-[11px] text-whatsapp-system italic text-center max-w-[80%] leading-relaxed">
        {text}
      </span>
    </div>
  );
}

export default function ChatView({ groups, systemMessages, stats, onBack, pov, onPovChange }) {
  const chatRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [atBottom, setAtBottom] = useState(true);

  // Flatten all items once
  const flatItems = useMemo(() => {
    const items = [];
    for (const sys of systemMessages) {
      items.push({ type: 'system', ...sys });
    }
    let msgIdx = 0;
    for (const group of groups) {
      if (group.label && items.filter(i => i.type === 'message').length > 0) {
        items.push({ type: 'divider', label: group.label });
      }
      for (const msg of group.messages) {
        items.push({ type: 'message', data: msg, idx: msgIdx++ });
      }
    }
    return items;
  }, [groups, systemMessages]);

  const totalMessages = flatItems.filter(i => i.type === 'message').length;

  // Prepare off-screen: scroll to bottom, then reveal
  useEffect(() => {
    requestAnimationFrame(() => {
      const el = chatRef.current;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
      requestAnimationFrame(() => setReady(true));
    });
  }, []);

  // POV change: smoothly transition alignment without re-mounting
  useEffect(() => {
    if (!ready) return;
    requestAnimationFrame(() => {
      const el = chatRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }, [pov]);

  const scrollToBottom = useCallback(() => {
    const el = chatRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  const handleScroll = useCallback((e) => {
    const el = e.target;
    setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 120);
  }, []);

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden bg-whatsapp-bg">
      {/* Chat header */}
      <div className="flex items-center gap-3 px-4 py-2.5 bg-whatsapp-panel border-b border-whatsapp-divider z-10 shrink-0">
        <button
          onClick={onBack}
          className="w-8 h-8 rounded-full flex items-center justify-center text-whatsapp-text-secondary hover:bg-white/[0.05] transition-colors shrink-0"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        {/* POV selector */}
        {onPovChange && stats.senders.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-whatsapp-text-secondary">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <select
              value={pov || ''}
              onChange={(e) => onPovChange(e.target.value)}
              className="bg-whatsapp-input text-[12px] text-whatsapp-text rounded-md px-2 py-1 border border-whatsapp-divider outline-none focus:border-whatsapp-teal/50 transition-colors cursor-pointer"
            >
              <option value="" className="bg-whatsapp-panel">All participants</option>
              {stats.senders.map((s) => (
                <option key={s} value={s} className="bg-whatsapp-panel">{s} (me)</option>
              ))}
            </select>
          </div>
        )}

        <div className="flex-1 min-w-0" />
        <span className="text-[11px] text-whatsapp-text-secondary shrink-0 tabular-nums">
          {totalMessages.toLocaleString()} messages
        </span>
      </div>

      {/* Chat body */}
      <div
        ref={chatRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-3 py-2"
        style={{
          backgroundColor: '#081117',
          backgroundImage: WA_DOODLE_BG,
          opacity: ready ? 1 : 0,
          transition: 'opacity 0.5s ease',
          pointerEvents: ready ? 'auto' : 'none',
        }}
      >
        {/* Hidden until scrolled to bottom */}

        {flatItems.length === 0 && (
          <div className="flex items-center justify-center h-40">
            <p className="text-sm text-whatsapp-text-secondary">No messages found</p>
          </div>
        )}

        {flatItems.map((item) => {
          if (item.type === 'divider') {
            return <DateDivider key={`d-${item.label}`} label={item.label} />;
          }
          if (item.type === 'system') {
            return <SystemMessage key={item.id} text={item.message} />;
          }

          return (
            <div key={item.data.id} className="mb-0.5 px-0.5">
              <MessageBubble message={item.data} />
            </div>
          );
        })}

        {flatItems.length > 0 && <div className="h-4" />}
      </div>

      {/* Scroll to bottom */}
      {!atBottom && (
        <button
          onClick={scrollToBottom}
          className="fixed bottom-6 right-6 w-10 h-10 rounded-full bg-whatsapp-bubble-dark shadow-lg flex items-center justify-center text-whatsapp-text-secondary hover:bg-whatsapp-input transition-colors z-20"
          style={{ animation: 'fade-up 0.3s ease-out both' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      )}
    </div>
  );
}
