import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = [
  '#25D366', '#4dabf7', '#ffd43b', '#da77f2',
  '#ff6b6b', '#38d9a9', '#ffa94d', '#748ffc',
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-whatsapp-panel border border-whatsapp-divider rounded-lg px-3 py-2 shadow-xl">
      <p className="text-[12px] text-whatsapp-text-secondary mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-[12px] text-whatsapp-text" style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
}

export default function TimeOfDayChart({ data }) {
  const [enabledUsers, setEnabledUsers] = useState(() => {
    if (!data?.length) return new Set();
    const keys = Object.keys(data[0]).filter(k => k !== 'hour');
    return new Set(keys);
  });

  if (!data || data.length === 0) return null;

  const users = Object.keys(data[0]).filter(k => k !== 'hour');

  const toggleUser = (user) => {
    setEnabledUsers(prev => {
      const next = new Set(prev);
      if (next.has(user)) next.delete(user);
      else next.add(user);
      return next;
    });
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {users.map((user, idx) => (
          <button
            key={user}
            onClick={() => toggleUser(user)}
            className={`text-[11px] px-2 py-0.5 rounded-full transition-all ${
              enabledUsers.has(user)
                ? 'text-white'
                : 'opacity-40 bg-whatsapp-input text-whatsapp-text-secondary'
            }`}
            style={enabledUsers.has(user) ? { backgroundColor: COLORS[idx % COLORS.length] } : {}}
          >
            {user}
          </button>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="4,4" stroke="#222D34" />
          <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#8696A0' }} interval={2} />
          <YAxis tick={{ fontSize: 11, fill: '#8696A0' }} />
          <Tooltip content={<CustomTooltip />} />
          {[...enabledUsers].map((user) => (
            <Bar
              key={user}
              dataKey={user}
              stackId="users"
              fill={COLORS[users.indexOf(user) % COLORS.length]}
              radius={[2, 2, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
