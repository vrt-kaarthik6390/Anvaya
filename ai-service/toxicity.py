"""
Layer 3 — Toxicity Checker
Uses Detoxify 'multilingual' model — loaded ONCE at module level.
Blocks if any toxicity score > 0.7
"""

_model = None

def _get_model():
    global _model
    if _model is None:
        try:
            from detoxify import Detoxify
            print("[TOXICITY] Loading Detoxify multilingual model...")
            _model = Detoxify("multilingual")
            print("[TOXICITY] ✅ Detoxify model loaded")
        except Exception as e:
            print(f"[TOXICITY] ⚠️ Could not load Detoxify: {e}")
            _model = None
    return _model


THRESHOLD = 0.7

SCORE_KEYS = [
    "toxicity",
    "severe_toxicity",
    "obscene",
    "threat",
    "insult",
    "identity_attack"
]


def check(message: str) -> dict:
    """
    Run toxicity detection on the message.
    Returns { blocked: bool, score: float, feedback: str }
    """
    model = _get_model()

    # If model failed to load, fail open (allow message)
    if model is None:
        return {"blocked": False, "score": 0.0, "feedback": None}

    try:
        results = model.predict(message)
        max_score = 0.0
        triggered_key = None

        for key in SCORE_KEYS:
            score = float(results.get(key, 0))
            if score > max_score:
                max_score = score
                triggered_key = key

        if max_score >= THRESHOLD:
            return {
                "blocked":  True,
                "score":    round(max_score, 3),
                "category": "toxicity",
                "feedback": "😊 Let's keep this space respectful and professional! Please rephrase your message in a constructive way."
            }

        return {"blocked": False, "score": round(max_score, 3), "feedback": None}

    except Exception as e:
        print(f"[TOXICITY] Prediction error: {e}")
        return {"blocked": False, "score": 0.0, "feedback": None}
