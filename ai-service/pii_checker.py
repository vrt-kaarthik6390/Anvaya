"""
Layer 1 — PII & Regex Checker
Blocks: Indian phone numbers, emails, URLs, Aadhaar, PAN, password hints
Primary defence: compiled regex (~5ms). spaCy NER is optional — skipped if not installed.
"""
import re

def get_spacy():
    """Safely load spaCy — returns None if not installed/downloadable."""
    try:
        import spacy
        return spacy.load("en_core_web_sm")
    except Exception:
        return None

_spacy_nlp = None
_spacy_tried = False

def _get_spacy_singleton():
    global _spacy_nlp, _spacy_tried
    if not _spacy_tried:
        _spacy_tried = True
        _spacy_nlp = get_spacy()
    return _spacy_nlp

# ── Compile all patterns at module load (once) ────────────────────────────────
_PATTERNS = {
    "phone":    re.compile(r'\b[6-9]\d{9}\b'),
    "email":    re.compile(r'[\w\.\-]+@[\w\.\-]+\.\w+'),
    "url":      re.compile(r'https?://\S+|www\.\S+', re.IGNORECASE),
    "aadhaar":  re.compile(r'\b\d{4}\s?\d{4}\s?\d{4}\b'),
    "pan":      re.compile(r'\b[A-Z]{5}[0-9]{4}[A-Z]\b'),
    "password": re.compile(r'(?i)(password|passwd|pwd)\s*[:=]\s*\S+'),
}

_FEEDBACK = {
    "phone":    "🔒 Please do not share phone numbers in the chat. Keep your personal information private!",
    "email":    "🔒 Please avoid sharing email addresses here. Use the platform's messaging features instead.",
    "url":      "🔗 External links are not allowed in this learning community. Please describe the resource instead.",
    "aadhaar":  "🔒 Never share your Aadhaar number online! This is sensitive personal information.",
    "pan":      "🔒 Please do not share your PAN card details in public chat.",
    "password": "🔒 Never share passwords in chat — not even as examples!",
    "pii":      "🔒 Please do not share personal information in the chat."
}


def check(message: str) -> dict:
    """
    Check message for PII patterns.
    Returns { blocked: bool, category: str, feedback: str }
    """
    text = message.strip()

    # 1. Fast regex pass
    for name, pattern in _PATTERNS.items():
        if pattern.search(text):
            return {
                "blocked":  True,
                "category": "pii",
                "feedback": _FEEDBACK.get(name, _FEEDBACK["pii"])
            }

    # 2. spaCy NER — catch PERSON names shared with phone context
    try:
        nlp = _get_spacy_singleton()
        if nlp is None:
            return {"blocked": False, "category": None, "feedback": None}
        doc = nlp(text[:500])  # limit to 500 chars for speed
        for ent in doc.ents:
            if ent.label_ in ("PERSON", "GPE") and len(text) < 120:
                # Only flag if short message with name (likely sharing contact info)
                lower = text.lower()
                triggers = ["contact", "call me", "reach me", "whatsapp", "dm me", "message me"]
                if any(t in lower for t in triggers):
                    return {
                        "blocked":  True,
                        "category": "pii",
                        "feedback": "🔒 Please avoid sharing personal contact information in the chat."
                    }
    except Exception as e:
        print(f"[PII] spaCy error (non-critical): {e}")

    return {"blocked": False, "category": None, "feedback": None}
