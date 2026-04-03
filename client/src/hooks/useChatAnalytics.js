import { useMemo } from 'react';
import {
  computeDailyMessages,
  computeHourlyDistribution,
  computePerUserStats,
  computeMonthlyMessages,
  computeWeekdayDistribution,
  computeUserStats,
  computeResponseGaps,
  computeMessageLengths,
  computeActivityCalendar,
  computeWordFrequency,
  computeActiveDays,
  computeMostActiveDay,
  computeAvgPerDay,
} from '../utils/analytics';

export default function useChatAnalytics(messages) {
  return useMemo(() => {
    const isValidDate = d => d instanceof Date && !isNaN(d.getTime());
    const safeMessages = Array.isArray(messages) ? messages.filter(m => m && isValidDate(m.parsedDate)) : [];

    const activeDays = computeActiveDays(safeMessages);
    const mostActiveDay = computeMostActiveDay(safeMessages);
    const avgPerDay = computeAvgPerDay(safeMessages, activeDays);

    return {
      dailyMessages: computeDailyMessages(safeMessages),
      hourlyDist: computeHourlyDistribution(safeMessages),
      perUser: computePerUserStats(safeMessages),
      monthlyMsgs: computeMonthlyMessages(safeMessages),
      weekdayDist: computeWeekdayDistribution(safeMessages),
      userStats: computeUserStats(safeMessages),
      responseGaps: computeResponseGaps(safeMessages),
      msgLengths: computeMessageLengths(safeMessages),
      activityCal: computeActivityCalendar(safeMessages),
      wordFreq: computeWordFrequency(safeMessages),
      activeDays,
      mostActiveDay,
      avgPerDay,
    };
  }, [messages]);
}
