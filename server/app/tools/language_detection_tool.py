from langchain.tools import tool
from app.services.parser_service import parsed_messages

@tool
def language_detection() -> str:
    """Detect languages used in the chat based on character patterns and common words."""
    try:
        msgs = parsed_messages.get()
        if not msgs:
            return "No chat data loaded."

        # Simple heuristic language detection
        lang_indicators = {
            "Hindi": ["hai", "kya", "nahi", "mein", "tum", "aap", "accha", " acha", "haan", "theek", "kaise", "kahan"],
            "Spanish": ["hola", "que", "como", "esta", "bien", "si", "no", "por", "para", "mucho", "muy", "gracias"],
            "French": ["bonjour", "est", "que", "pas", "oui", "non", "tres", "merci", "avec", "pour", "dans"],
            "German": ["ist", "nicht", "und", "oder", "auch", "sehr", "guten", "bitte", "danke", "kann", "werden"],
        }

        all_text = " ".join(m["message"].lower() for m in msgs)
        words = set(all_text.split())

        detected = {}
        for lang, indicators in lang_indicators.items():
            matches = sum(1 for ind in indicators if ind in words)
            if matches >= 2:
                detected[lang] = matches

        if not detected:
            return "Primary language: English (detected by default)"

        primary = max(detected.items(), key=lambda x: x[1])[0]
        out = f"Languages detected: {', '.join(detected.keys())}\n"
        out += f"Primary: {primary}"
        return out
    except Exception as e:
        return f"Error: {e}"
