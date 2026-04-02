function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatMessage(text, highlight = null) {
  let result = escapeHtml(text)

    // Bold: *text*
    .replace(/\*([^*]+)\*/g, '<strong>$1</strong>')
    // Italic: _text_
    .replace(/_([^_]+)_/g, '<em>$1</em>')
    // Strikethrough: ~text~
    .replace(/~([^~]+)~/g, '<del>$1</del>')
    // Code: ```text```
    .replace(/```([\s\S]*?)```/g, '<code>$1</code>');

  // Highlight search matches
  if (highlight) {
    const escaped = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(escaped, 'gi');
    result = result.replace(re, '<mark class="bg-yellow-400/40 text-white rounded-sm px-0.5">$&</mark>');
  }

  // Detect links
  result = result.replace(
    /(https?:\/\/[^\s<]+)/g,
    '<a href="$1" target="_blank" rel="noopener" class="underline text-sky-400 hover:text-sky-300 transition-colors">$1</a>'
  );

  // Detect media placeholder
  result = result.replace(
    /&lt;Media omitted&gt;/g,
    '<span class="opacity-50 italic">&lt;Media omitted&gt;</span>'
  );

  return result;
}

export default function MessageBubble({ message, highlight = null, isActive = false }) {
  const { sender, message: content, time, isMine } = message;

  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`
          max-w-[75%] md:max-w-[65%] rounded-lg px-3 py-2 relative transition-all duration-150
          ${isMine
            ? 'bg-whatsapp-bubble-light rounded-tr-sm'
            : 'bg-whatsapp-bubble-dark rounded-tl-sm'}
          ${isActive ? 'ring-2 ring-yellow-400/60 ring-offset-1 ring-offset-[#081117]' : ''}
        `}
      >
        {/* Sender name */}
        {!isMine && (
          <p className="text-[13px] font-medium mb-0.5" style={{ color: stringToColor(sender) }}>
            {sender}
          </p>
        )}

        {/* Message content */}
        <div
          className="text-[14.5px] leading-snug break-words text-whatsapp-text"
          dangerouslySetInnerHTML={{ __html: formatMessage(content, highlight) }}
        />

        {/* Timestamp */}
        <div className="flex items-center justify-end gap-1 mt-1 -mb-1">
          {isMine && (
            <svg width="16" height="11" viewBox="0 0 16 11" className="shrink-0 opacity-60">
              <path
                d="M11.6 0l-7.2 7.2L4.4 7.2"
                fill="none"
                stroke="#53bdeb"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M13.6 1l-7.2 7.2L6.4 8.2"
                fill="none"
                stroke="#53bdeb"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
          <span className="text-[11px] text-whatsapp-text-secondary tabular-nums">
            {time}
          </span>
        </div>

        {/* Tail */}
        <div
          className={`absolute top-0 w-2 h-3 pointer-events-none
            ${isMine
              ? '-right-[1px] bg-whatsapp-bubble-light'
              : '-left-[1px] bg-whatsapp-bubble-dark'}
          `}
          style={{
            clipPath: isMine
              ? 'polygon(0 0, 100% 0, 0 100%)'
              : 'polygon(100% 0, 0 0, 100% 100%)',
          }}
        />
      </div>
    </div>
  );
}

/**
 * Generate a consistent pastel-ish color from a string.
 */
function stringToColor(str) {
  const hues = [
    '#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c',
    '#38d9a9', '#4dabf7', '#748ffc', '#da77f2',
    '#e599f7', '#f783ac', '#ff8787', '#74c0fc',
    '#63e6be', '#a9e34b', '#f59f00', '#e67700',
  ];
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hues[Math.abs(hash) % hues.length];
}
