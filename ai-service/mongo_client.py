import os
from pymongo import MongoClient
from bson import ObjectId
from dotenv import load_dotenv

load_dotenv()

# ── Singleton MongoDB client ───────────────────────────────────────────────────
_client = None
_db     = None

def get_db():
    global _client, _db
    if _db is None:
        _client = MongoClient(os.getenv("MONGODB_URI"))
        _db     = _client["wele"]
    return _db


def get_room(room_id: str) -> dict | None:
    """
    Fetch a room document by its string ID.
    Returns dict with keys: topic, blocked_topics
    Returns None if not found.
    """
    try:
        db   = get_db()
        room = db["rooms"].find_one({"_id": ObjectId(room_id)})
        if not room:
            return None
        return {
            "topic":          room.get("topic", ""),
            "blocked_topics": room.get("blocked_topics", [])
        }
    except Exception as e:
        print(f"[MONGO] get_room error: {e}")
        return None


def get_enabled_boundaries() -> list[dict]:
    """
    Fetch all boundary rules where is_enabled = True.
    Returns list of dicts: { category, keywords, patterns, feedback_msg }
    """
    try:
        db   = get_db()
        docs = db["boundaries"].find({"is_enabled": True})
        return [
            {
                "category":    d.get("category", ""),
                "keywords":    d.get("keywords", []),
                "patterns":    d.get("patterns", []),
                "feedback_msg": d.get("feedback_msg", "Please keep your message respectful.")
            }
            for d in docs
        ]
    except Exception as e:
        print(f"[MONGO] get_enabled_boundaries error: {e}")
        return []
