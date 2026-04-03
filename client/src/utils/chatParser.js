const MESSAGE_RE = /^(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\s*-\s*(.+?):\s*(.*)/;
const SYSTEM_RE = /^(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\s*-\s*(.+)$/;

function parseDate(raw) {
  // WhatsApp uses dd/mm/yyyy (or dd-mm-yyyy)
  // JS Date parses mm/dd/yyyy, so we must split manually
  const cleaned = raw.trim().replace(/-/g, '/');
  const parts = cleaned.split('/');
  if (parts.length !== 3) return new Date(cleaned); // fallback

  let day = parseInt(parts[0], 10);
  let month = parseInt(parts[1], 10) - 1; // JS months are 0-indexed
  let year = parseInt(parts[2], 10);

  // Handle 2-digit years
  if (year < 100) year += year < 70 ? 2000 : 1900;

  const date = new Date(year, month, day);
  // If still invalid (e.g. month out of range), return as-is
  if (isNaN(date.getTime())) return new Date(cleaned);
  return date;
}

function parseTimestamp(dateRaw, timeRaw) {
  const date = parseDate(dateRaw.trim());
  let time = timeRaw.trim();
  const hasAMPM = /[APap][Mm]/.test(time);
  let [hours, minutes, seconds = 0] = time.replace(/\s*[APap][Mm]/g, '').split(':').map(Number);
  if (hours === 12) hours = 0;
  if (hasAMPM && /[Pp][Mm]/.test(timeRaw)) hours += 12;
  date.setHours(hours || 0, minutes || 0, seconds, 0);
  return date;
}

function dateLabel(date, ref) {
  const today = new Date(ref);
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  if (d.getTime() === today.getTime()) return 'Today';
  if (d.getTime() === yesterday.getTime()) return 'Yesterday';
  return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

const SYSTEM_PATTERNS = [
  /messages? and calls? are end[- ]to[- ]end encrypted/i,
  /this person uses a business version of whatsapp/i,
  /you joined using this group'?s invite link/i,
  /you were added/i,
  /was added/i,
  /were added/i,
  /created group/i,
  /changed the subject to/i,
  /changed the group description/i,
  /left/i,
  /removed/i,
  /\bjoined\b/i,
];

function isSystemMessage(text) {
  return SYSTEM_PATTERNS.some(p => p.test(text));
}

export function parseChat(raw) {
  if (!raw || typeof raw !== 'string') {
    return { messages: [], systemMessages: [], senders: [], dates: [] };
  }

  const lines = raw.split(/\r?\n/);
  const messages = [];
  const systemMessages = [];
  const senders = new Set();
  let current = null;
  const dateMap = new Map();

  function getDateKey(d) {
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  }

  function flushCurrent() {
    if (current) {
      messages.push(current);
      const dk = getDateKey(current.parsedDate);
      if (!dateMap.has(dk)) dateMap.set(dk, current.parsedDate);
      current = null;
    }
  }

  for (const line of lines) {
    if (!line.trim()) continue;

    const msgMatch = line.match(MESSAGE_RE);

    if (msgMatch) {
      const [, dateRaw, timeRaw, sender, content] = msgMatch;

      if (isSystemMessage(content || sender)) {
        flushCurrent();
        systemMessages.push({
          id: `${Date.now()}-${systemMessages.length}`,
          message: content ? `${sender}: ${content}` : sender,
          timestamp: timeRaw,
          parsedDate: parseTimestamp(dateRaw, timeRaw),
        });
        continue;
      }

      if (content !== '' && content != null) {
        flushCurrent();
        current = {
          id: `${Date.now()}-${messages.length}`,
          timestamp: dateRaw,
          time: timeRaw,
          sender,
          message: content,
          parsedDate: parseTimestamp(dateRaw, timeRaw),
          isMine: false,
        };
        senders.add(sender);
      } else if (current) {
        // Multi-line continuation
        current.message += '\n' + (content || sender);
      } else {
        // No current message, treat as continuation or system
        systemMessages.push({
          id: `${Date.now()}-${systemMessages.length}`,
          message: sender,
        });
      }
    } else if (current) {
      current.message += '\n' + line;
    } else {
      systemMessages.push({
        id: `${Date.now()}-${systemMessages.length}`,
        message: line,
      });
    }
  }

  flushCurrent();

  // Mark "mine" — the sender with the most messages
  const counts = {};
  for (const m of messages) {
    counts[m.sender] = (counts[m.sender] || 0) + 1;
  }
  const topSender = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (topSender) {
    for (const m of messages) {
      if (m.sender === topSender[0]) m.isMine = true;
    }
  }

  const dates = [...dateMap.entries()]
    .map(([key, d]) => ({ key, label: dateLabel(d, new Date()), date: d }))
    .sort((a, b) => a.date - b.date);

  const senderList = [...senders];

  return { messages, systemMessages, senders: senderList, dates };
}

export function groupByDate(messages, dates) {
  if (!dates.length) return [{ label: null, messages }];

  const groups = [];
  for (const dateInfo of dates) {
    const msgsForDate = messages.filter(m => {
      const d = m.parsedDate;
      if (!d) return false;
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` === dateInfo.key;
    });
    if (msgsForDate.length) {
      groups.push({ label: dateInfo.label, messages: msgsForDate });
    }
  }
  return groups;
}
