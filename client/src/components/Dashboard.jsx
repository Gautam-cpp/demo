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
    <div className="bg-whatsapp-bubble-dark rounded-xl px-4 py-4">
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

  return (
    <div className="flex flex-wrap gap-2 items-center justify-center p-4">
      {data.map(([word, count]) => {
        const size = 0.7 + (count / maxFreq) * 1.6;
        return (
          <span
            key={word}
            className="text-whatsapp-text tabular-nums hover:text-whatsapp-green transition-colors cursor-default"
            style={{ fontSize: `${size}em` }}
            title={`${word} (${count})`}
          >
            {word}
          </span>
        );
      })}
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
      <div className="px-4 py-2 bg-whatsapp-panel border-b border-whatsapp-divider shrink-0">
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

              <SectionWrapper title="Top 10 Breakdown">
                <div className="space-y-2">
                  {stats.wordFreq?.slice(0, 10).map(([word, count], idx) => {
                    const maxCount = stats.wordFreq?.[0]?.[1] || 1;
                    return (
                      <div key={word} className="flex items-center gap-3">
                        <span className="text-[13px] text-whatsapp-text/60 tabular-nums w-5 text-right">{idx + 1}</span>
                        <span className="text-[14px] text-whatsapp-text min-w-[80px] font-medium">{word}</span>
                        <div className="flex-1 bg-whatsapp-input rounded-full h-5 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-whatsapp-green/30"
                            style={{ width: `${(count / maxCount) * 100}%` }}
                          />
                        </div>
                        <span className="text-[12px] text-whatsapp-text-secondary tabular-nums w-8 text-right">{count}</span>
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
