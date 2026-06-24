"""
Shared model singletons — load ONCE at startup, import everywhere.
Loading each model takes 2-5 seconds and ~200MB RAM.
Never import these inside request handlers.
"""
from sentence_transformers import SentenceTransformer

print("[MODELS] Loading SentenceTransformer (all-MiniLM-L6-v2)...")
sbert_model = SentenceTransformer("all-MiniLM-L6-v2")
print("[MODELS] ✅ SentenceTransformer loaded")

