"""Text preprocessing shared by training and prediction (must stay identical in both)."""
import re


def preprocess(text: str) -> str:
    """Lowercase, keep letters/digits only, collapse spaces."""
    text = (text or "").lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()
