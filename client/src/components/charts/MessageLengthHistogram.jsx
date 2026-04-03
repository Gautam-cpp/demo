import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-whatsapp-panel border border-whatsapp-divider rounded-lg px-3 py-2 shadow-xl">
      <p className="text-[12px] text-whatsapp-text-secondary mb-0.5">{payload[0].payload.range} chars</p>
      <p className="text-[14px] font-semibold text-whatsapp-text">{payload[0].value} messages</p>
    </div>
  );
}

export default function MessageLengthHistogram({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="4,4" stroke="#222D34" />
        <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#8696A0' }} />
        <YAxis tick={{ fontSize: 11, fill: '#8696A0' }} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="count" fill="#4dabf7" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
