import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Brush } from 'recharts';

const COLORS = ['linear-gradient(#25D366, #128C7E)'];

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-whatsapp-panel border border-whatsapp-divider rounded-lg px-3 py-2 shadow-xl">
      <p className="text-[12px] text-whatsapp-text-secondary mb-1">{payload[0].payload.date}</p>
      <p className="text-[14px] font-semibold text-whatsapp-text">{payload[0].value} messages</p>
    </div>
  );
}

export default function ChatTimelineChart({ data }) {
  if (!data || data.length === 0) return null;

  const peakDay = data.reduce((a, b) => (b.count > a.count ? b : a));

  return (
    <div>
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
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="count" stroke="#25D366" strokeWidth={2} fill="url(#areaGrad)" dot={false} activeDot={{ r: 4, fill: '#25D366' }} />
          {peakDay && (
            <Brush dataKey="date" height={25} stroke="#8696A0" fill="transparent" />
          )}
        </AreaChart>
      </ResponsiveContainer>
      {peakDay && (
        <p className="text-[11px] text-whatsapp-text-secondary mt-2 text-center">
          Peak day: <span className="text-whatsapp-green font-medium">{peakDay.date}</span> ({peakDay.count} messages)
        </p>
      )}
    </div>
  );
}
