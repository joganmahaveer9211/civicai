"""Loads the trained TF-IDF + Logistic Regression pipeline and predicts a complaint category.

This is the ML part of CivicAI. (Priority is NOT predicted here - see complaints/priority.py.)
"""
import json
from functools import lru_cache
from pathlib import Path

import joblib

from .text_utils import preprocess

ARTIFACTS = Path(__file__).parent / "artifacts"
MODEL_PATH = ARTIFACTS / "category_model.joblib"
METRICS_PATH = ARTIFACTS / "metrics.json"

# Below this probability the prediction is flagged so an administrator can double-check it.
LOW_CONFIDENCE_THRESHOLD = 0.50


class ModelNotTrained(RuntimeError):
    pass


@lru_cache(maxsize=1)
def _load_model():
    if not MODEL_PATH.exists():
        raise ModelNotTrained("Model file not found. Run: python -m ml_engine.train_model")
    return joblib.load(MODEL_PATH)


def predict_category(description: str) -> dict:
    """Return {'category', 'confidence', 'low_confidence'} for a complaint description."""
    model = _load_model()
    clean = preprocess(description)
    probs = model.predict_proba([clean])[0]
    best = int(probs.argmax())
    confidence = float(probs[best])
    return {
        "category": str(model.classes_[best]),
        "confidence": round(confidence, 4),
        "low_confidence": confidence < LOW_CONFIDENCE_THRESHOLD,
    }


def model_info() -> dict:
    if not METRICS_PATH.exists():
        raise ModelNotTrained("metrics.json not found. Run: python -m ml_engine.train_model")
    m = json.loads(METRICS_PATH.read_text())
    return {
        "algorithm": m["algorithm"],
        "trained_at": m["trained_at"],
        "labels": m["labels"],
        "training_rows": m["training_rows"],
        "data_note": m["data_note"],
        "synthetic_holdout_accuracy": m["synthetic_holdout_test"]["accuracy"],
        "handwritten_test_accuracy": m["handwritten_test"]["accuracy"],
        "handwritten_test_samples": m["handwritten_test"]["samples"],
        "caveat": m["caveat"],
        "low_confidence_threshold": LOW_CONFIDENCE_THRESHOLD,
    }
