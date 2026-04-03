import { useState, useMemo } from 'react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const LEVEL_COLORS = ['#161B22', '#0E4429', '#006D32', '#26A641', '#39D353'];

function ActivityCalendar({ data }) {
  const [hovered, setHovered] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [year, setYear] = useState(() => {
    if (!data?.length) return new Date().getFullYear();
    const lastDate = new Date(data[data.length - 1].date);
    return lastDate.getFullYear();
  });

  const grid = useMemo(() => {
    if (!data?.length) return null;

    const dateMap = new Map();
    const allDates = [];
    for (const d of data) {
      dateMap.set(d.date, d.count);
      allDates.push(d.date);
    }

    const yearData = data.filter(d => {
      const y = new Date(d.date).getFullYear();
      return y === year;
    });

    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31);

    // First Sunday on or before Jan 1
    const firstSunday = new Date(yearStart);
    firstSunday.setDate(firstSunday.getDate() - firstSunday.getDay());

    // Build 53 weekly columns (covers full year)
    const weeks = [];
    const current = new Date(firstSunday);
    for (let w = 0; w < 53; w++) {
      const week = [];
      for (let d = 0; d < 7; d++) {
        const iso = current.toISOString().slice(0, 10);
        const inYear = current >= yearStart && current <= yearEnd;
        week.push({
          iso,
          count: dateMap.get(iso) || 0,
          inYear,
        });
        current.setDate(current.getDate() + 1);
      }
      weeks.push(week);
    }

    // Month label positions
    const monthLabels = [];
    let lastMonth = -1;
    const monthStart = new Date(firstSunday);
    const monthEnd = new Date(yearEnd);
    monthEnd.setDate(monthEnd.getDate() + 7);

    let weekIndex = 0;
    let checkDate = new Date(firstSunday);

    while (checkDate <= monthEnd && weekIndex < 53) {
      const m = checkDate.getMonth();
      if (m !== lastMonth) {
        monthLabels.push({ label: MONTHS[m], week: weekIndex + 1 });
        lastMonth = m;
      }
      checkDate.setDate(checkDate.getDate() + 7);
      weekIndex++;
    }

    // Stats
    const activeDays = yearData.filter(d => d.count > 0).length;
    const total = yearData.reduce((s, d) => s + d.count, 0);
    const maxDay = yearData.length > 0 ? yearData.reduce((a, b) => (b.count > a.count ? b : a)) : { count: 0 };

    // Longest streak
    let longestStreak = 0, currentStreak = 0, lastIso = null;
    const sortedDays = yearData.filter(d => d.count > 0).map(d => d.date).sort();
    for (const d of sortedDays) {
      if (lastIso) {
        const prev = new Date(lastIso);
        const curr = new Date(d);
        const diff = Math.round((curr - prev) / 86400000);
        if (diff === 1) {
          currentStreak++;
        } else {
          currentStreak = 1;
        }
      } else {
        currentStreak = 1;
      }
      longestStreak = Math.max(longestStreak, currentStreak);
      lastIso = d;
    }

    return { weeks, monthLabels, total, activeDays, longestStreak, maxDay, dateMap };
  }, [data, year]);

  if (!grid) return (
    <div className="flex items-center justify-center h-32 text-whatsapp-text-secondary text-sm">No activity data</div>
  );

  const { weeks, monthLabels, total, activeDays, longestStreak, maxDay, dateMap } = grid;

  const years = [...new Set(data.map(d => new Date(d.date).getFullYear()))].sort((a, b) => b - a);

  function level(count) {
    if (!count) return 0;
    const max = grid.maxDay.count || 1;
    const r = count / max;
    return r <= 0.25 ? 1 : r <= 0.5 ? 2 : r <= 0.75 ? 3 : 4;
  }

  function dayOfWeekLabel(i) {
    return ['Sun', '', 'Tue', '', 'Thu', ''][i] || '';
  }

  function fmtDate(iso) {
    const [y, m, d] = iso.split('-');
    const day = parseInt(d);
    const suffix = ['th', 'st', 'nd', 'rd'][day % 10 > 3 ? 0 : day % 10] || 'th';
    return `${MONTHS[parseInt(m) - 1]} ${day}${suffix}, ${y}`;
  }

  function fmtDay(iso) {
    const [, , d] = iso.split('-');
    return parseInt(d) + ' ';
  }

  return (
    <div>
      {/* Year selector */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3 text-xs text-whatsapp-text-secondary">
          <span>
            <strong className="text-whatsapp-text">{total.toLocaleString()}</strong> messages
          </span>
          <span>
            <strong className="text-whatsapp-text">{activeDays}</strong> active days
          </span>
          <span className="hidden sm:inline">
            <strong className="text-whatsapp-text">{longestStreak}</strong> day streak
          </span>
          <span className="hidden sm:inline">
            <strong className="text-whatsapp-text">{maxDay.count}</strong> max/day
          </span>
        </div>

        {years.length > 1 && (
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="bg-whatsapp-input border border-whatsapp-divider rounded-md px-2.5 py-1 text-[12px] text-whatsapp-text outline-none focus:border-whatsapp-green/50 cursor-pointer appearance-none pr-6"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238696A0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center' }}
          >
            {years.map(y => (
              <option key={y} value={y} className="bg-whatsapp-panel">{y}</option>
            ))}
          </select>
        )}
      </div>

      {/* Calendar */}
      <div className="overflow-x-auto pb-2 -mx-1 px-1">
        <div className="inline-flex flex-col">
          {/* Month labels */}
          <div className="relative mb-1" style={{ marginLeft: 28, height: 14 }}>
            {monthLabels.map((m) => (
              <span
                key={m.label + m.week}
                className="absolute text-[11px] text-whatsapp-text-secondary/50 select-none"
                style={{ left: `${m.week * 15}px` }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="inline-flex" style={{ gap: 2 }}>
            {/* Day labels */}
            <div className="flex flex-col shrink-0" style={{ gap: 2 }}>
              {Array.from({ length: 7 }, (_, i) => (
                <div key={i} className="flex items-center" style={{ height: 13 }}>
                  <span className="text-[10px] text-whatsapp-text-secondary/50 select-none" style={{ fontSize: 10 }}>
                    {dayOfWeekLabel(i)}
                  </span>
                </div>
              ))}
            </div>

            {/* Grid */}
            <div className="flex" style={{ gap: 2 }}>
              {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col" style={{ gap: 2 }}>
                  {week.map((cell, di) => {
                    const l = level(cell.count);
                    const isHov = hovered === cell.iso;

                    return (
                      <div
                        key={`${wi}-${di}`}
                        className="rounded-sm cursor-pointer"
                        style={{
                          width: 13,
                          height: 13,
                          backgroundColor: !cell.inYear ? 'transparent' : LEVEL_COLORS[l],
                          transition: 'transform 0.05s',
                          transform: isHov ? 'scale(1.15)' : 'scale(1)',
                          zIndex: isHov ? 10 : 0,
                        }}
                        onMouseEnter={(e) => {
                          if (cell.inYear) {
                            setHovered(cell.iso);
                            setMousePos({ x: e.clientX, y: e.clientY });
                          }
                        }}
                        onMouseMove={(e) => setMousePos({ x: e.clientX, y: e.clientY })}
                        onMouseLeave={() => setHovered(null)}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-1 mt-3 ml-7 select-none">
        <span className="text-[10px] text-whatsapp-text-secondary/50">Less</span>
        {LEVEL_COLORS.map((color, i) => (
          <div key={i} className="rounded-sm" style={{ width: 13, height: 13, backgroundColor: color }} />
        ))}
        <span className="text-[10px] text-whatsapp-text-secondary/50">More</span>
      </div>

      {/* Tooltip */}
      {hovered && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            left: mousePos.x + 14,
            top: mousePos.y - 28,
          }}
        >
          <div className="bg-[#1C1C1C] border border-white/10 rounded px-2 py-1.5 shadow-lg">
            <p className="text-[11px] text-white font-medium whitespace-nowrap">
              <span className="text-white/60">{dateMap.get(hovered) || 0} messages</span>{' '}
              on {fmtDate(hovered)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default ActivityCalendar;
