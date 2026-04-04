function Tabs({ tabs, active, onChange }) {
  return (
    <div className="flex gap-1 bg-whatsapp-input/50 backdrop-blur-sm rounded-xl p-1.5 btn-skeuomorphic">
      {tabs.map(tab => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-200 ${
            active === tab
              ? 'bg-whatsapp-bubble-dark/80 text-whatsapp-text shadow-md'
              : 'text-whatsapp-text-secondary hover:bg-white/[0.03] hover:text-whatsapp-text'
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

export default Tabs;
