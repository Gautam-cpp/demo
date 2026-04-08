import { useEffect, useRef, useState } from 'react';

const TAB_ICONS = {
  Overview: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  Activity: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  People: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Words: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M4 7V4h16v3M9 20h6M12 4v16" />
    </svg>
  ),
};

function Tabs({ tabs, active, onChange }) {
  const indicatorRef = useRef(null);
  const labelRefs = useRef([]);
  const [indicatorStyle, setIndicatorStyle] = useState({});

  useEffect(() => {
    const idx = tabs.indexOf(active);
    const el = labelRefs.current[idx];
    if (el && indicatorRef.current) {
      setIndicatorStyle({
        left: el.offsetLeft,
        width: el.offsetWidth,
      });
    }
  }, [active, tabs]);

  return (
    <nav className="relative flex gap-1 bg-whatsapp-input/40 backdrop-blur-xl rounded-2xl p-1 border border-white/[0.06]">
      {/* Sliding indicator pill */}
      <div
        ref={indicatorRef}
        className="absolute top-1 bottom-1 rounded-xl bg-gradient-to-r from-whatsapp-teal/20 to-whatsapp-green/15 border border-whatsapp-green/10 shadow-lg shadow-whatsapp-green/5 transition-all duration-300 ease-out"
        style={{
          left: indicatorStyle.left ?? 0,
          width: indicatorStyle.width ?? 0,
          opacity: indicatorStyle.width ? 1 : 0,
        }}
      />

      {tabs.map((tab, idx) => (
        <button
          key={tab}
          ref={(el) => { labelRefs.current[idx] = el; }}
          onClick={() => onChange(tab)}
          className={`relative z-10 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-medium transition-colors duration-200 ${
            active === tab
              ? 'text-whatsapp-green'
              : 'text-whatsapp-text-secondary/70 hover:text-whatsapp-text/80'
          }`}
        >
          {TAB_ICONS[tab]}
          <span>{tab}</span>
        </button>
      ))}
    </nav>
  );
}

export default Tabs;
