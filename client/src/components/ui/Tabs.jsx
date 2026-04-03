function Tabs({ tabs, active, onChange }) {
  return (
    <div className="flex gap-1 bg-whatsapp-input rounded-lg p-1">
      {tabs.map(tab => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
            active === tab
              ? 'bg-whatsapp-bubble-dark text-whatsapp-text shadow-sm'
              : 'text-whatsapp-text-secondary hover:text-whatsapp-text'
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

export default Tabs;
