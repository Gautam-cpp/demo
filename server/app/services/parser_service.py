import re
import logging
from typing import List

logger = logging.getLogger(__name__)

# Thread-local storage for parsed messages
import threading
_parsed = threading.local()


class parsed_messages:
    """Thread-local accessor for parsed messages."""
    @classmethod
    def set(cls, msgs):
        _parsed.data = msgs

    @classmethod
    def get(cls):
        return getattr(_parsed, "data", None)


# WhatsApp regex: supports MM/DD/YYYY, DD-MM-YYYY, with AM/PM, optional commas, seconds
WA_PATTERN = re.compile(
    r"^(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\s*[-\u2013\ufe63\u2212]\s*(.+?):\s*(.*)",
    re.MULTILINE
)

SYSTEM_KEYWORDS = [
    "messages and calls are end-to-end encrypted",
    "created this group",
    "created group",
    "added",
    "left",
    "removed",
    "changed the subject",
    "changed this group's icon",
    "joined using",
    "changed the group description",
    "changed the security code",
]

MEDIA_KEYWORDS = ["<Media omitted>", "image omitted", "video omitted", "audio omitted", "\u200e"]


def parse_whatsapp_text(text: str) -> List[dict]:
    """Parse WhatsApp chat export into structured messages.

    Handles multiline, system messages, and media placeholders.
    Exclusion is determined from the text *of the message itself*,
    not the full match line.  This prevents false positives such as
    "added" matching in the *sender* name.
    """
    matches = list(WA_PATTERN.finditer(text))
    messages = []

    for match in matches:
        date_str, time_str, sender, message_text = match.groups()
        message_text = message_text.strip()

        # Detect system messages by checking only the message content
        is_system = any(
            kw in message_text.lower() for kw in SYSTEM_KEYWORDS
        )
        is_media = any(kw in message_text for kw in MEDIA_KEYWORDS)

        if is_system or is_media:
            continue

        if not sender.strip() or not message_text:
            continue

        messages.append({
            "timestamp": f"{date_str} {time_str}",
            "date": date_str,
            "time": time_str,
            "sender": sender.strip(),
            "message": message_text.strip(),
                "message_length": len(message_text),
                "word_count": len(message_text.split()),
            })

    return messages


def handle_multiline(text: str) -> str:
    """Preserve multiline messages by merging continuation lines."""
    lines = text.split("\n")
    merged = []
    current = ""
    for line in lines:
        if WA_PATTERN.match(line):
            if current:
                merged.append(current)
            current = line
        else:
            current += " " + line if current else line
    if current:
        merged.append(current)
    return "\n".join(merged)
