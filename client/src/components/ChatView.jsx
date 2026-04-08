import { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import MessageBubble from './MessageBubble';

const WA_DOODLE_BG = `url("data:image/svg+xml,%3Csvg width='80' height='80' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M10 10h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM2 18h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM10 26h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM2 34h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM10 42h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM2 50h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM10 58h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM2 66h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4z' fill='%23ffffff' fill-opacity='0.015'/%3E%3C/svg%3E")`;

// Escape regex special chars for user input
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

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
  const [atTop, setAtTop] = useState(true);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeResult, setActiveResult] = useState(0);
  const searchInputRef = useRef(null);
  const highlightRefs = useRef([]);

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

  // Search: flatten message list with match indices
  const searchResults = useMemo(() => {
    if (!query.trim()) return null;
    const pattern = new RegExp(escapeRegex(query.trim()), 'gi');
    const results = [];
    let globalIdx = 0;
    for (const item of flatItems) {
      if (item.type === 'message') {
        const text = `${item.data.sender}: ${item.data.message}`;
        const matches = [...text.matchAll(pattern)];
        if (matches.length > 0) {
          results.push({ idx: globalIdx, item, preview: text.slice(0, 120) });
        }
        globalIdx++;
      }
    }
    return results.length > 0 ? results : [];
  }, [query, flatItems]);

  // Reset active result index when query changes
  useEffect(() => { setActiveResult(0); }, [query]);

  // Scroll to active search result after re-render
  useEffect(() => {
    if (!searchOpen || !searchResults?.length || activeResult < 0) return;
    // Refs are already populated from the render cycle above
    requestAnimationFrame(() => {
      const el = highlightRefs.current[activeResult];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }, [activeResult, searchOpen, searchResults, query]);

  const goToResult = useCallback((dir) => {
    if (!searchResults?.length) return;
    setActiveResult(prev => {
      const next = prev + dir;
      if (next < 0) return searchResults.length - 1;
      if (next >= searchResults.length) return 0;
      return next;
    });
  }, [searchResults]);

  const openSearch = useCallback(() => {
    setSearchOpen(true);
    setTimeout(() => searchInputRef.current?.focus(), 50);
  }, []);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    setQuery('');
    setActiveResult(0);
  }, []);

  // Keyboard shortcut: Ctrl/Cmd+F to open search
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        openSearch();
      }
      if (e.key === 'Escape' && searchOpen) {
        closeSearch();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [searchOpen, openSearch, closeSearch]);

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

  const scrollToTop = useCallback(() => {
    const el = chatRef.current;
    if (el) el.scrollTop = 0;
  }, []);

  const handleScroll = useCallback((e) => {
    const el = e.target;
    setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 120);
    setAtTop(el.scrollTop < 120);
  }, []);

  return (
    <div className="flex flex-col h-full min-h-0 bg-whatsapp-bg">
      {/* Chat header */}
      <div className="flex items-center gap-3 px-4 py-2.5 bg-whatsapp-panel/80 backdrop-blur-xl border-b border-white/[0.06] z-10 shrink-0">
        <button
          onClick={onBack}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-whatsapp-text-secondary/80 hover:bg-white/[0.06] hover:text-whatsapp-text transition-all duration-200 shrink-0"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        {/* POV selector */}
        {onPovChange && stats.senders.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-whatsapp-teal/30 to-whatsapp-green/20 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <select
              value={pov || ''}
              onChange={(e) => onPovChange(e.target.value)}
              className="bg-white/[0.04] text-[12px] text-whatsapp-text rounded-lg px-2 py-1.5 border border-white/[0.08] outline-none focus:border-whatsapp-teal/40 transition-colors cursor-pointer appearance-none pr-6"
            >
              <option value="" className="bg-whatsapp-panel">All participants</option>
              {stats.senders.map((s) => (
                <option key={s} value={s} className="bg-whatsapp-panel">{s} (me)</option>
              ))}
            </select>
          </div>
        )}

        <div className="flex-1 min-w-0" />

        <span className="text-[11px] text-whatsapp-text-secondary/60 shrink-0 tabular-nums hidden sm:flex items-center gap-1 bg-white/[0.03] px-2 py-0.5 rounded-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-whatsapp-green/60" />
          {totalMessages.toLocaleString()}
        </span>

        {/* Search toggle */}
        <button
          onClick={searchOpen ? () => searchInputRef.current?.focus() : openSearch}
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 ${searchOpen ? 'bg-whatsapp-green/15 text-whatsapp-green border border-whatsapp-green/20' : 'text-whatsapp-text-secondary/80 hover:bg-white/[0.06] hover:text-whatsapp-text'}`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
        </button>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div className="flex items-center gap-2 px-4 py-2 bg-whatsapp-panel/60 backdrop-blur-xl border-b border-white/[0.04] shrink-0 animate-fade-up">
          <div className="flex-1 flex items-center gap-2 bg-white/[0.04] rounded-xl px-3 py-1.5 border border-white/[0.06] focus-within:border-whatsapp-teal/40 focus-within:bg-white/[0.06] transition-all duration-200">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-whatsapp-text-secondary/60">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search in chat..."
              className="flex-1 bg-transparent text-[13px] text-whatsapp-text outline-none placeholder:text-whatsapp-text-secondary/50"
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); goToResult(1); }
                if (e.key === 'ArrowUp') { e.preventDefault(); goToResult(-1); }
              }}
            />
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            {query.trim() && searchResults !== null && (
              <span className="text-[11px] text-whatsapp-text-secondary/60 tabular-nums pr-2 tabular-nums">
                {searchResults.length === 0 ? 'No results' : `${activeResult + 1} / ${searchResults.length}`}
              </span>
            )}
            <button
              onClick={() => goToResult(-1)}
              disabled={!searchResults?.length}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/[0.06] text-whatsapp-text-secondary/60 transition-colors disabled:opacity-30 disabled:cursor-default"
            >
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M3 9L7 5L11 9" /></svg>
            </button>
            <button
              onClick={() => goToResult(1)}
              disabled={!searchResults?.length}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/[0.06] text-whatsapp-text-secondary/60 transition-colors disabled:opacity-30 disabled:cursor-default"
            >
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M3 5L7 9L11 5" /></svg>
            </button>
          </div>
          <div className="w-px h-4 bg-white/[0.06] mx-1 shrink-0" />
          <button
            onClick={closeSearch}
            className="w-7 h-7 flex items-center justify-center rounded-xl hover:bg-white/[0.08] text-whatsapp-text-secondary/60 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>
      )}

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

        {(() => {
          highlightRefs.current = [];
          let resultCounter = 0;

          return flatItems.map((item) => {
            if (item.type === 'divider') {
              return <DateDivider key={`d-${item.label}`} label={item.label} />;
            }
            if (item.type === 'system') {
              return <SystemMessage key={item.id} text={item.message} />;
            }

            const msgIdx = item.idx;
            const isSearchActive = searchOpen && query.trim() && searchResults;
            const resultIdx = searchResults?.findIndex(r => r.idx === msgIdx) ?? -1;
            const isMatch = resultIdx >= 0;

            // Dim non-matching messages during search
            const dimmed = isSearchActive && !isMatch;

            // Collect highlight ref
            if (isMatch) {
              const thisResult = resultCounter;
              resultCounter++;
              return (
                <div
                  key={item.data.id}
                  className={`mb-0.5 px-0.5 transition-opacity duration-150 ${dimmed ? 'opacity-15' : ''}`}
                  ref={el => { highlightRefs.current[thisResult] = el; }}
                >
                  <MessageBubble message={item.data} highlight={isMatch ? query : null} isActive={resultIdx === activeResult} />
                </div>
              );
            }

            return (
              <div key={item.data.id} className={`mb-0.5 px-0.5 transition-opacity duration-150 ${dimmed ? 'opacity-15' : ''}`}>
                <MessageBubble message={item.data} />
              </div>
            );
          });
        })()}

        {flatItems.length > 0 && <div className="h-4" />}
      </div>

      {/* Scroll to top */}
      {!atTop && (
        <button
          onClick={scrollToTop}
          className="fixed top-24 right-6 w-10 h-10 rounded-full bg-whatsapp-bubble-dark shadow-lg flex items-center justify-center text-whatsapp-text-secondary hover:bg-whatsapp-input transition-colors z-20"
          style={{ animation: 'fade-up 0.3s ease-out both' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 15l-6-6-6 6" />
          </svg>
        </button>
      )}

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
