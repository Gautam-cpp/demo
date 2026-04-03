function ResponseHeatmap({ data }) {
  if (!data || data.length === 0) return null;

  const users = Object.keys(data[0]).filter(k => k !== 'gap');
  const maxVal = Math.max(...data.flatMap(d => users.map(u => d[u])).filter(v => v !== 0), 1);

  function getColor(val) {
    if (val === 0) return 'rgba(255,255,255,0.02)';
    const intensity = val / maxVal;
    const r = Math.round(37 + intensity * 0);
    const g = Math.round(211 * intensity);
    const b = Math.round(102 + intensity * 30);
    return `rgba(${r},${g},${b},${0.15 + intensity * 0.85})`;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-1.5" style={{ minWidth: 200 }}>
        <thead>
          <tr>
            <td className="w-16" />
            {users.map(u => (
              <td key={u} className="text-[11px] text-whatsapp-text-secondary text-center font-medium pb-1">
                {u}
              </td>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.gap}>
              <td className="text-[11px] text-whatsapp-text-secondary py-1.5 pr-2 whitespace-nowrap">{row.gap}</td>
              {users.map(u => (
                <td
                  key={u}
                  className="rounded-md text-center text-[11px] tabular-nums py-2 font-medium"
                  style={{
                    backgroundColor: getColor(row[u]),
                    color: row[u] > 0 ? '#fff' : '#8696A0',
                  }}
                >
                  {row[u] || '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ResponseHeatmap;
