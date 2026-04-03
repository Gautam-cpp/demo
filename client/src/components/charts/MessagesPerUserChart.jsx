import { useState } from 'react';
import { PieChart, Pie, Tooltip, Cell, ResponsiveContainer } from 'recharts';

const COLORS = [
  '#25D366', '#4dabf7', '#ffd43b', '#da77f2',
  '#ff6b6b', '#38d9a9', '#ffa94d', '#748ffc',
];

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-whatsapp-panel border border-whatsapp-divider rounded-lg px-3 py-2 shadow-xl">
      <p className="text-[13px] font-medium text-whatsapp-text">{d.name}</p>
      <p className="text-[12px] text-whatsapp-text-secondary">{d.count.toLocaleString()} messages ({d.percentage}%)</p>
    </div>
  );
}

export default function MessagesPerUserChart({ data }) {
  const [highlighted, setHighlighted] = useState(null);

  if (!data || data.length === 0) return null;

  return (
    <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
      {/* Donut card */}
      <div className="relative shrink-0">
        <ResponsiveContainer width={200} height={200}>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              strokeWidth={2}
              stroke="#111B21"
              style={{ transition: 'opacity 0.2s' }}
            >
              {data.map((entry, i) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[i % COLORS.length]}
                  style={{
                    opacity: highlighted !== null && highlighted !== i ? 0.3 : 1,
                    transition: 'opacity 0.2s',
                  }}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[20px] font-bold text-whatsapp-text tabular-nums">
            {data.reduce((s, d) => s + d.count, 0).toLocaleString()}
          </span>
          <span className="text-[10px] text-whatsapp-text-secondary uppercase tracking-wider">total</span>
        </div>
      </div>

      {/* Legend cards */}
      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
        {data.map((d, i) => (
          <div
            key={d.name}
            className="flex items-center gap-2.5 bg-whatsapp-bubble-dark rounded-lg px-3 py-2.5 cursor-pointer hover:bg-white/[0.06] transition-all"
            onMouseEnter={() => setHighlighted(i)}
            onMouseLeave={() => setHighlighted(null)}
          >
            <div
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: COLORS[i % COLORS.length] }}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] text-whatsapp-text font-medium truncate">{d.name}</p>
              <p className="text-[11px] text-whatsapp-text-secondary tabular-nums">
                {d.count.toLocaleString()} msgs
              </p>
            </div>
            <div className="text-[14px] font-semibold text-whatsapp-text tabular-nums">
              {d.percentage}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
