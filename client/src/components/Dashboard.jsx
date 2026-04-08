import { useState } from 'react';
import ChatTimelineChart from './charts/ChatTimelineChart';
import TimeOfDayChart from './charts/TimeOfDayChart';
import MessagesPerUserChart from './charts/MessagesPerUserChart';
import MonthlyBarChart from './charts/MonthlyBarChart';
import WeekdayChart from './charts/WeekdayChart';
import ResponseHeatmap from './charts/ResponseHeatmap';
import MessageLengthHistogram from './charts/MessageLengthHistogram';
import ActivityCalendar from './charts/ActivityCalendar';
import StatCard from './ui/StatCard';
import SectionWrapper from './ui/SectionWrapper';
import Tabs from './ui/Tabs';

function FunStat({ user, stats }) {
  return (
    <div className="bg-whatsapp-bubble-dark/80 backdrop-blur rounded-xl px-4 py-4 panel-skeuomorphic">
      <h4 className="text-[13px] font-semibold text-whatsapp-text mb-3">{user}</h4>
      <div className="space-y-2.5">
        <div className="flex justify-between">
          <span className="text-[12px] text-whatsapp-text-secondary">Total words</span>
          <span className="text-[12px] text-whatsapp-text tabular-nums font-medium">{stats.totalWords}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[12px] text-whatsapp-text-secondary">Avg msg length</span>
          <span className="text-[12px] text-whatsapp-text tabular-nums font-medium">{stats.avgLength.toFixed(0)} chars</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[12px] text-whatsapp-text-secondary">Unique words</span>
          <span className="text-[12px] text-whatsapp-text tabular-nums font-medium">{stats.uniqueWords}</span>
        </div>
        <div>
          <span className="text-[12px] text-whatsapp-text-secondary block mb-1">Longest message</span>
          <p className="text-[11px] text-whatsapp-text-secondary italic leading-relaxed line-clamp-2">
            &ldquo;{stats.longestMsg.slice(0, 120)}{stats.longestMsg.length > 120 ? '...' : ''}&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}

function WordCloud({ data }) {
  if (!data || data.length === 0) return (
    <div className="flex items-center justify-center h-40 text-whatsapp-text-secondary text-sm">
      No words to display
    </div>
  );

  const maxFreq = data[0]?.[1] || 1;
  const totalCount = data.reduce((s, [, c]) => s + c, 0);

  return (
    <div className="p-5">
      <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-2">
        {data.map(([word, count], i) => {
          const ratio = count / maxFreq;
          const scale = 0.55 + ratio * 2.8;
          const opacity = 0.25 + ratio * 0.75;
          const hue = ratio > 0.7 ? '#25D366' : ratio > 0.4 ? '#8696A0' : '#4A5A66';

          return (
            <span
              key={word}
              className="tabular-nums hover:!text-whatsapp-green transition-colors duration-200 cursor-default"
              style={{
                fontSize: `${scale}rem`,
                lineHeight: 1.1,
                color: hue,
                opacity: Math.min(opacity + 0.15, 1),
                animationDelay: `${i * 40}ms`,
                fontWeight: ratio > 0.6 ? 600 : ratio > 0.3 ? 400 : 300,
              }}
              title={`${word}&nbsp;— used ${count} times (${((count / totalCount) * 100).toFixed(1)}% of top words)`}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
}

const TABS = ['Overview', 'Activity', 'People', 'Words'];

export default function Dashboard({ stats, rawMessages }) {
  const [activeTab, setActiveTab] = useState('Overview');
  const [dailyMessages, setDailyMessages] = useState(null);

  return (
    <div className="flex flex-col h-full min-h-0 bg-whatsapp-bg font-body text-whatsapp-text">
      {/* Tabs */}
      <div className="px-4 py-3 bg-whatsapp-panel/60 backdrop-blur-xl border-b border-white/[0.04] shrink-0">
        <div className="max-w-3xl mx-auto">
          <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="max-w-3xl mx-auto">

          {/* Overview Tab */}
          {activeTab === 'Overview' && (
            <>
              <SectionWrapper title="Overview">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <StatCard
                    icon={
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                    }
                    label="Messages"
                    value={stats.total?.toLocaleString()}
                  />
                  <StatCard
                    icon={
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                    }
                    label="Active Days"
                    value={stats.activeDays?.toLocaleString()}
                    sub={`${stats.avgPerDay} msg/day`}
                  />
                  <StatCard
                    icon={
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                    }
                    label="Participants"
                    value={stats.senders?.length + 1}
                  />
                  <StatCard
                    icon={
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    }
                    label="Most Active"
                    value={stats.mostActiveDay || '—'}
                  />
                </div>
              </SectionWrapper>

              <SectionWrapper title="Messages per Day">
                <ChatTimelineChart data={stats.dailyMessages} />
              </SectionWrapper>

              <SectionWrapper title="Messages per User">
                <MessagesPerUserChart data={stats.perUser} />
              </SectionWrapper>
            </>
          )}

          {/* Activity Tab */}
          {activeTab === 'Activity' && (
            <>
              <SectionWrapper title="Messages by Hour">
                <TimeOfDayChart data={stats.hourlyDist} />
              </SectionWrapper>

              <SectionWrapper title="Messages by Month">
                <MonthlyBarChart data={stats.monthlyMsgs} />
              </SectionWrapper>

              <SectionWrapper title="Messages by Day of Week">
                <WeekdayChart data={stats.weekdayDist} />
              </SectionWrapper>

              <SectionWrapper title="Activity Calendar">
                <ActivityCalendar data={stats.activityCal} />
              </SectionWrapper>
            </>
          )}

          {/* People Tab */}
          {activeTab === 'People' && (
            <>
              <SectionWrapper title="Messages per User">
                <MessagesPerUserChart data={stats.perUser} />
              </SectionWrapper>

              <SectionWrapper title="Response Time Analysis">
                <ResponseHeatmap data={stats.responseGaps} />
              </SectionWrapper>

              <SectionWrapper title="Message Length Distribution">
                <MessageLengthHistogram data={stats.msgLengths} />
              </SectionWrapper>

              <SectionWrapper title="Participant Details">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(stats.userStats || {}).map(([user, s]) => (
                    <FunStat key={user} user={user} stats={s} />
                  ))}
                </div>
              </SectionWrapper>
            </>
          )}

          {/* Words Tab */}
          {activeTab === 'Words' && (
            <>
              <SectionWrapper title="Most Used Words">
                <div className="bg-whatsapp-bubble-dark rounded-xl">
                  <WordCloud data={stats.wordFreq} />
                </div>
              </SectionWrapper>

              <SectionWrapper title="Top 20 Breakdown">
                <div className="space-y-1.5">
                  {stats.wordFreq?.map(([word, count], idx) => {
                    const maxCount = stats.wordFreq?.[0]?.[1] || 1;
                    const pctOfTotal = count / maxCount;
                    const rank = idx + 1;
                    // Color tier
                    const barColor = rank <= 3 ? 'bg-whatsapp-green' : rank <= 10 ? 'bg-whatsapp-teal' : 'bg-whatsapp-text-secondary/40';
                    const glow = rank <= 3 ? 'shadow-lg shadow-whatsapp-green/10' : '';

                    return (
                      <div key={word} className={`group flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-whatsapp-bubble-dark transition-colors duration-150 ${glow}`}>
                        <span className="text-[11px] text-[#4A5A66] tabular-nums w-5 text-center font-semibold shrink-0">
                          {rank}
                        </span>
                        <span className="text-[14px] text-whatsapp-text min-w-[90px] font-medium tracking-wide shrink-0 group-hover:text-whatsapp-green transition-colors duration-150">
                          {word}
                        </span>
                        <div className="flex-1 bg-whatsapp-input/60 rounded-full h-6 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${barColor} transition-all duration-300 ease-out`}
                            style={{ width: `${pctOfTotal * 100}%`, opacity: 0.2 + pctOfTotal * 0.7 }}
                          />
                        </div>
                        <span className="text-[12px] text-whatsapp-text-secondary tabular-nums w-10 text-right group-hover:text-whatsapp-text transition-colors duration-150">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </SectionWrapper>
            </>
          )}

          <div className="h-20" />
        </div>
      </div>
    </div>
  );
}
