function StatCard({ icon, label, value, sub }) {
  return (
    <div className="bg-whatsapp-bubble-dark/80 backdrop-blur rounded-xl px-4 py-4 flex items-start gap-3 panel-skeuomorphic">
      {icon && (
        <div className="w-8 h-8 rounded-lg bg-whatsapp-green/20 backdrop-blur-sm flex items-center justify-center shrink-0 mt-0.5 btn-skeuomorphic">
          <div className="text-whatsapp-green">{icon}</div>
        </div>
      )}
      <div className="min-w-0">
        <p className="text-[11px] text-whatsapp-text-secondary uppercase tracking-wider font-medium">{label}</p>
        <p className="text-xl font-semibold text-whatsapp-text mt-0.5 tabular-nums">{value}</p>
        {sub && <p className="text-[11px] text-whatsapp-text-secondary mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default StatCard;
