import logging
from app.services.parser_service import parse_whatsapp_text, handle_multiline, parsed_messages

logger = logging.getLogger(__name__)


def read_and_parse(file_path: str, file_name: str) -> list:
    """Read .txt file, handle multiline, parse into messages."""
    with open(file_path, "r", encoding="utf-8") as f:
        raw = f.read()

    raw = handle_multiline(raw)
    msgs = parse_whatsapp_text(raw)
    for m in msgs:
        m["file_name"] = file_name
        
    parsed_messages.set(msgs)
    logger.info(f"Parsed {len(msgs)} messages from {file_name}")
    return msgs
