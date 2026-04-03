function ResponseHeatmap({ data }) {
  if (!data || data.length === 0) return (
    <div className="flex flex-col items-center justify-center py-8 text-whatsapp-text-secondary">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="mb-3 opacity-40">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
      <p className="text-sm">Not enough data to analyze response times</p>
      <p className="text-xs text-whatsapp-text-secondary/60 mt-1">Need at least 2 messages from different senders</p>
    </div>
  );

  const users = Object.keys(data[0]).filter(k => k !== 'gap');
  const maxVal = Math.max(...data.flatMap(d => users.map(u => d[u])).filter(v => v !== 0), 1);

  const userTotals = {};
  users.forEach(u => { userTotals[u] = data.reduce((s, r) => s + (r[u] || 0), 0); });
  const grandTotal = Object.values(userTotals).reduce((s, v) => s + v, 0);

  const userAvgPct = {};
  users.forEach(u => {
    let weightedSum = 0;
    let total = 0;
    data.forEach(row => {
      const bucketSec = bucketToSeconds(row.gap);
      weightedSum += row[u] * bucketSec;
      total += row[u];
    });
    userAvgPct[u] = total > 0 ? weightedSum / total : 0;
  });

  function mostCommonBucket(user) {
    let maxCount = 0;
    let label = '—';
    data.forEach(row => {
      if (row[user] > maxCount) { maxCount = row[user]; label = row.gap; }
    });
    return label;
  }

  function bucketToSeconds(label) {
    const map = {
      '< 1m': 30, '1–5m': 180, '5–15m': 600, '15–30m': 1350,
      '30m–1h': 2700, '1–3h': 7200, '3h+': 21600,
    };
    return map[label] || 0;
  }

  function formatAvgResponse(seconds) {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
    return `${Math.round(seconds / 3600)}h ${Math.round((seconds % 3600) / 60)}m`;
  }

  function getColor(val) {
    if (val === 0) return 'rgba(255,255,255,0.015)';
    const intensity = Math.sqrt(val / maxVal);
    const r = Math.round(37 + intensity * 0);
    const g = Math.round(211 * intensity);
    const b = Math.round(102 + intensity * 30);
    return `rgba(${r},${g},${b},${0.1 + intensity * 0.85})`;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-5">
        <p className="text-[13px] text-whatsapp-text-secondary leading-relaxed">
          When one person sends a message, how long does the other take to respond?
          <span className="hidden sm:inline"> This measures the gap between their messages — a window into conversational rhythm.</span>
        </p>
      </div>

      {/* Key metric cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {users.map(u => (
          <div key={u} className="col-span-1 bg-whatsapp-bubble-dark rounded-xl px-3.5 py-3.5">
            <p className="text-[11px] text-whatsapp-text-secondary uppercase tracking-wider font-medium">{u}</p>
            <p className="text-lg font-semibold text-whatsapp-text mt-1 tabular-nums">{userTotals[u]}</p>
            <p className="text-[11px] text-whatsapp-text-secondary mt-0.5">responses</p>
          </div>
        ))}
        <div className="col-span-2 bg-gradient-to-br from-whatsapp-dark/40 to-whatsapp-bubble-dark rounded-xl px-3.5 py-3.5 flex items-center gap-4">
          <div className="flex-1">
            <p className="text-[11px] text-whatsapp-text-secondary uppercase tracking-wider font-medium">Avg response time</p>
            <div className="flex items-baseline gap-3 mt-1">
              {users.map(u => (
                <div key={u}>
                  <p className="text-lg font-semibold text-whatsapp-text tabular-nums">{formatAvgResponse(userAvgPct[u])}</p>
                  <p className="text-[10px] text-whatsapp-text-secondary">{u}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Heatmap */}
      <div className="bg-whatsapp-bubble-dark rounded-xl p-4">
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-[3px]">
            <thead>
              <tr>
                <th className="w-24 text-left" />
                {users.map(u => (
                  <th key={u} className="text-[11px] text-whatsapp-text text-center font-semibold pb-2">
                    {u}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.gap}>
                  <td className="text-[12px] text-whatsapp-text-secondary py-2 pr-3 whitespace-nowrap font-medium">{row.gap}</td>
                  {users.map(u => (
                    <td
                      key={u}
                      className="rounded-lg text-center text-[12px] tabular-nums py-2.5 font-semibold cursor-default transition-all duration-150 hover:scale-105 hover:ring-1 hover:ring-whatsapp-green/30"
                      style={{
                        backgroundColor: getColor(row[u]),
                        color: row[u] > 0 ? '#fff' : '#8696A040',
                      }}
                    >
                      {row[u] > 0 ? row[u] : '·'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

          <div className="flex items-center gap-2 mt-4 text-[11px] text-whatsapp-text-secondary">
          <span>Less frequent</span>
          <div className="flex gap-0.5 items-center">
            {[0, 1, 2, 3, 4].map(i => {
              const intensity = i / 4;
              const g = Math.round(211 * intensity);
              const b = Math.round(102 + intensity * 30);
              const alpha = 0.1 + intensity * 0.85;
              return (
                <div
                  key={i}
                  className="w-6 h-3 rounded-sm"
                  style={{ backgroundColor: `rgba(37,${g},${b},${alpha})` }}
                />
              );
            })}
          </div>
          <span>More frequent</span>
        </div>
      </div>

      {/* Footer context */}
      <div className="mt-3 text-[11px] text-whatsapp-text-secondary/70 leading-relaxed">
        A response is counted when {users.length > 1 ? users[0] : 'someone'} sends a message after the other person — not when replying to their own messages.
      </div>
    </div>
  );
}

export default ResponseHeatmap;
