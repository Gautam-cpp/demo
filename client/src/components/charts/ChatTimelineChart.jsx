import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea, Brush } from 'recharts';

function CustomTooltip({ active, payload, data }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const avg = data.reduce((s, x) => s + x.count, 0) / data.length;

  return (
    <div className="bg-whatsapp-panel border border-whatsapp-divider rounded-lg px-3.5 py-2.5 shadow-xl">
      <p className="text-[12px] text-whatsapp-text-secondary mb-1.5">{d.date}</p>
      <p className="text-[16px] font-semibold text-whatsapp-text tabular-nums">{d.count} <span className="text-[11px] text-whatsapp-text-secondary font-normal">messages</span></p>
      {d.count > avg && (
        <p className="text-[11px] text-whatsapp-green mt-1">
          ↑ {((d.count / avg - 1) * 100).toFixed(0)}% above average
        </p>
      )}
      {d.count < avg && d.count > 0 && (
        <p className="text-[11px] text-whatsapp-text-secondary mt-1">
          ↓ {((1 - d.count / avg) * 100).toFixed(0)}% below average
        </p>
      )}
    </div>
  );
}

function CustomDot({ cx, cy, payload, isPeak }) {
  if (!isPeak) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={6} fill="#25D366" opacity={0.3} />
      <circle cx={cx} cy={cy} r={3.5} fill="#25D366" />
    </g>
  );
}

export default function ChatTimelineChart({ data }) {
  if (!data || data.length === 0) return (
    <div className="flex flex-col items-center justify-center py-8 text-whatsapp-text-secondary">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="mb-3 opacity-40">
        <polyline points="20 6 9 17 4 12" />
      </svg>
      <p className="text-sm">No message data to display</p>
    </div>
  );

  const total = data.reduce((s, d) => s + d.count, 0);
  const avg = total / data.length;
  const peak = data.reduce((a, b) => (b.count > a.count ? b : a));
  const minDay = data.reduce((a, b) => (b.count < a.count ? b : a));
  const last = data[data.length - 1];
  const recent7 = data.slice(-7).reduce((s, d) => s + d.count, 0);

  const first = data[0]?.date || '';
  const dateRange = `${first} → ${last?.date || first}`;

  return (
    <div>
      {/* Summary strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
        <div className="col-span-2 md:col-span-1 bg-whatsapp-bubble-dark rounded-xl px-3.5 py-3">
          <p className="text-[10px] text-whatsapp-text-secondary uppercase tracking-wider font-medium">Period</p>
          <p className="text-[11px] text-whatsapp-text mt-1 tabular-nums leading-tight">{dateRange}</p>
        </div>
        <div className="bg-whatsapp-bubble-dark rounded-xl px-3.5 py-3">
          <p className="text-[10px] text-whatsapp-text-secondary uppercase tracking-wider font-medium">Total</p>
          <p className="text-lg font-semibold text-whatsapp-text mt-0.5 tabular-nums">{total.toLocaleString()}</p>
          <p className="text-[10px] text-whatsapp-text-secondary">over {data.length} days</p>
        </div>
        <div className="bg-whatsapp-bubble-dark rounded-xl px-3.5 py-3">
          <p className="text-[10px] text-whatsapp-text-secondary uppercase tracking-wider font-medium">Average</p>
          <p className="text-lg font-semibold text-whatsapp-text mt-0.5 tabular-nums">{avg.toFixed(1)}</p>
          <p className="text-[10px] text-whatsapp-text-secondary">msg/day</p>
        </div>
        <div className="bg-whatsapp-bubble-dark rounded-xl px-3.5 py-3">
          <p className="text-[10px] text-whatsapp-text-secondary uppercase tracking-wider font-medium">Peak</p>
          <p className="text-lg font-semibold text-whatsapp-green mt-0.5 tabular-nums">{peak.count}</p>
          <p className="text-[10px] text-whatsapp-text-secondary truncate">{peak.date}</p>
        </div>
        <div className="bg-whatsapp-bubble-dark rounded-xl px-3.5 py-3">
          <p className="text-[10px] text-whatsapp-text-secondary uppercase tracking-wider font-medium">Last 7 days</p>
          <p className="text-lg font-semibold text-whatsapp-text mt-0.5 tabular-nums">{recent7}</p>
          <p className="text-[10px] text-whatsapp-text-secondary">{recent7 > avg * 7 ? 'above avg' : 'below avg'}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-whatsapp-bubble-dark rounded-xl p-4 outline-none">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#25D366" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#25D366" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4,4" stroke="#222D34" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8696A0' }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 11, fill: '#8696A0' }} />
            <Tooltip content={<CustomTooltip data={data} />} />
            <ReferenceArea y1={avg} y2={avg} strokeDasharray="3,3" stroke="#25D36660" />
            <Area type="monotone" dataKey="count" stroke="#25D366" strokeWidth={2} fill="url(#areaGrad)" dot={false} activeDot={false} />
            <CustomDot />
            {data.length > 30 && (
              <Brush dataKey="date" height={25} stroke="#8696A0" fill="transparent" />
            )}
          </AreaChart>
        </ResponsiveContainer>

        {/* Average line label */}
        <div className="flex items-center gap-2 mt-3 text-[11px] text-whatsapp-text-secondary">
          <div className="w-6 h-0 border-t border-dashed border-whatsapp-green/40" />
          <span>Average ({avg.toFixed(1)} msg/day)</span>
        </div>
      </div>
    </div>
  );
}
