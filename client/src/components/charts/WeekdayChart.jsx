import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = [
  '#25D366', '#4dabf7', '#ffd43b', '#da77f2',
  '#ff6b6b', '#38d9a9', '#ffa94d',
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-whatsapp-panel border border-whatsapp-divider rounded-lg px-3 py-2 shadow-xl">
      <p className="text-[12px] text-whatsapp-text-secondary mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-[12px]" style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
}

export default function WeekdayChart({ data }) {
  if (!data || data.length === 0) return null;

  const users = Object.keys(data[0]).filter(k => k !== 'day' && k !== 'order');

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="4,4" stroke="#222D34" />
        <XAxis type="number" tick={{ fontSize: 11, fill: '#8696A0' }} />
        <YAxis dataKey="day" type="category" tick={{ fontSize: 12, fill: '#E9EDEF', fontWeight: 400 }} width={36} />
        <Tooltip content={<CustomTooltip />} />
        {users.map((user, i) => (
          <Bar key={user} dataKey={user} fill={COLORS[i % COLORS.length]} radius={[0, 3, 3, 0]} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
