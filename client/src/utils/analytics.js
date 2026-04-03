const STOP_WORDS = new Set([
  'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'you', 'your', 'he',
  'him', 'his', 'she', 'her', 'it', 'its', 'they', 'them', 'their',
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through', 'during',
  'before', 'after', 'above', 'below', 'between', 'under', 'again',
  'then', 'once', 'here', 'there', 'when', 'where', 'how', 'all',
  'each', 'few', 'more', 'most', 'some', 'any', 'no', 'not', 'only',
  'own', 'same', 'so', 'than', 'too', 'very', 'just', 'do', 'does',
  'did', 'don', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'that', 'this', 'these', 'those', 'which',
  'who', 'whom', 'what', 'will', 'shall', 'would', 'could', 'should',
  // Noise words from WhatsApp artifacts / chat-specific noise
  'can', 'media', 'omitted', 'need', 'cooper', 'as', 'okay', 'work',
  'user', 'notification', 'message', 'if', 'vijaysinh', 'hai', 'hackathon',
  'webinar', 'pull', 'ill', 'now', 'okey',
]);

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const RESPONSE_BUCKETS = [
  { label: '< 1m', max: 60 },
  { label: '1–5m', max: 300 },
  { label: '5–15m', max: 900 },
  { label: '15–30m', max: 1800 },
  { label: '30m–1h', max: 3600 },
  { label: '1–3h', max: 10800 },
  { label: '3h+', max: Infinity },
];

const MSG_LEN_BUCKETS = [
  '1–10', '11–25', '26–50', '51–100', '101–200', '200–500', '500+'
];

function safeDate(d) {
  return d instanceof Date && !isNaN(d.getTime()) ? d : null;
}

function getDayKey(d) {
  return d.toISOString().slice(0, 10);
}

/**
 * Messages per day over the entire chat.
 */
export function computeDailyMessages(messages) {
  const map = new Map();
  for (const m of messages) {
    if (!m.parsedDate) continue;
    const key = getDayKey(m.parsedDate);
    map.set(key, (map.get(key) || 0) + 1);
  }
  return [...map.entries()]
    .filter(([k, v]) => v > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));
}

/**
 * Messages per hour (0-23), stacked by user.
 */
export function computeHourlyDistribution(messages) {
  const senders = [...new Set(messages.map(m => m.sender))];
  const hours = Array.from({ length: 24 }, (_, h) => {
    const entry = { hour: `${h.toString().padStart(2, '0')}:00` };
    senders.forEach(s => { entry[s] = 0; });
    return entry;
  });

  for (const m of messages) {
    if (!m.parsedDate) continue;
    const h = m.parsedDate.getHours();
    hours[h][m.sender] = (hours[h][m.sender] || 0) + 1;
  }

  return hours;
}

/**
 * Percentage share of messages per user.
 */
export function computePerUserStats(messages) {
  const total = messages.length;
  const counts = {};
  for (const m of messages) {
    counts[m.sender] = (counts[m.sender] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count, percentage: ((count / total) * 100).toFixed(1) }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Messages per month, grouped by user for comparison.
 */
export function computeMonthlyMessages(messages) {
  const map = new Map();
  const senders = [...new Set(messages.map(m => m.sender))];

  // Initialize order
  const monthOrder = new Set();

  for (const m of messages) {
    if (!m.parsedDate) continue;
    const key = m.parsedDate.getFullYear() * 100 + m.parsedDate.getMonth();
    const label = m.parsedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    if (!map.has(key)) {
      map.set(key, { month: label, order: key });
      senders.forEach(s => { map.get(key)[s] = 0; });
    }
    map.get(key)[m.sender] = (map.get(key)[m.sender] || 0) + 1;
  }

  return [...map.values()].sort((a, b) => a.order - b.order);
}

/**
 * Messages per day of week, by user.
 */
export function computeWeekdayDistribution(messages) {
  const senders = [...new Set(messages.map(m => m.sender))];
  const data = DAY_NAMES.map((day, idx) => {
    const entry = { day, order: idx };
    senders.forEach(s => { entry[s] = 0; });
    return entry;
  });

  for (const m of messages) {
    if (!m.parsedDate) continue;
    const dow = m.parsedDate.getDay();
    data[dow][m.sender] = (data[dow][m.sender] || 0) + 1;
  }

  return data.sort((a, b) => b.order - a.order);
}

/**
 * Per-user fun stats: total, avg length, unique words, longest message.
 */
export function computeUserStats(messages) {
  const stats = {};

  for (const m of messages) {
    const sender = m.sender;
    if (!stats[sender]) {
      stats[sender] = {
        total: 0,
        totalChars: 0,
        words: new Set(),
        wordCount: 0,
        longestMsg: '',
      };
    }
    const s = stats[sender];
    s.total++;
    s.totalChars += m.message.length;
    const msg = m.message.replace(/[^\w\s]/g, '').trim();
    const words = msg.split(/\s+/).filter(w => w.length > 0);
    words.forEach(w => s.words.add(w.toLowerCase()));
    s.wordCount += words.length;
    if (m.message.length > s.longestMsg.length) {
      s.longestMsg = m.message;
    }
  }

  const output = {};
  for (const [sender, s] of Object.entries(stats)) {
    output[sender] = {
      total: s.total,
      avgLength: s.totalChars / s.total,
      uniqueWords: s.words.size,
      totalWords: s.wordCount,
      longestMsg: s.longestMsg,
    };
  }
  return output;
}

/**
 * Response time gaps: when user B responds after user A.
 */
export function computeResponseGaps(messages) {
  if (messages.length < 2) return [];

  const senders = [...new Set(messages.map(m => m.sender))];
  const gapCounts = {};
  senders.forEach(s => { gapCounts[s] = {}; RESPONSE_BUCKETS.forEach(b => { gapCounts[s][b.label] = 0; }); });

  for (let i = 1; i < messages.length; i++) {
    const prev = messages[i - 1];
    const curr = messages[i];
    if (prev.sender !== curr.sender && prev.parsedDate && curr.parsedDate) {
      const gapSec = (curr.parsedDate.getTime() - prev.parsedDate.getTime()) / 1000;
      if (gapSec < 0) continue;
      const bucket = RESPONSE_BUCKETS.find(b => gapSec <= b.max);
      if (bucket) {
        gapCounts[curr.sender][bucket.label]++;
      }
    }
  }

  return RESPONSE_BUCKETS.map(b => {
    const entry = { gap: b.label };
    senders.forEach(s => { entry[s] = gapCounts[s][b.label]; });
    return entry;
  });
}

/**
 * Message length distribution histogram.
 */
export function computeMessageLengths(messages) {
  const buckets = MSG_LEN_BUCKETS.map(b => ({ range: b, count: 0 }));

  for (const m of messages) {
    const len = m.message.length;
    if (len <= 10) buckets[0].count++;
    else if (len <= 25) buckets[1].count++;
    else if (len <= 50) buckets[2].count++;
    else if (len <= 100) buckets[3].count++;
    else if (len <= 200) buckets[4].count++;
    else if (len <= 500) buckets[5].count++;
    else buckets[6].count++;
  }

  return buckets;
}

/**
 * Activity calendar: date → count for GitHub-style heatmap.
 */
export function computeActivityCalendar(messages) {
  const map = new Map();
  for (const m of messages) {
    if (!m.parsedDate) continue;
    const key = getDayKey(m.parsedDate);
    map.set(key, (map.get(key) || 0) + 1);
  }

  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));
}

/**
 * Top 20 most used words across all messages.
 */
export function computeWordFrequency(messages, limit = 20) {
  const counts = new Map();

  for (const m of messages) {
    // Keep Unicode letters and numbers; remove punctuation/emojis
    const msg = m.message.replace(/[^\p{L}\p{N}\s]/gu, '').toLowerCase();
    // Split on whitespace, filter out short words and stopwords
    const words = msg.split(/\s+/).filter(w => w.length > 1 && !isNaN(w.charCodeAt(0)) && !STOP_WORDS.has(w));
    for (const w of words) {
      counts.set(w, (counts.get(w) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

/**
 * Total active days (days with at least one message).
 */
export function computeActiveDays(messages) {
  const set = new Set();
  for (const m of messages) {
    if (!m.parsedDate) continue;
    set.add(getDayKey(m.parsedDate));
  }
  return set.size;
}

/**
 * Most active day of week.
 */
export function computeMostActiveDay(messages) {
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const m of messages) {
    if (!m.parsedDate) continue;
    counts[m.parsedDate.getDay()]++;
  }
  const maxIdx = counts.indexOf(Math.max(...counts));
  return DAY_NAMES[maxIdx];
}

/**
 * Average messages per day.
 */
export function computeAvgPerDay(messages, activeDays) {
  return activeDays > 0 ? (messages.length / activeDays).toFixed(1) : 0;
}
