"""
RULE-BASED priority scoring (this is NOT machine learning).

How it works
------------
score = CATEGORY_BASE_SCORE[category] + sum of the weights of every keyword GROUP that matches.
Each group counts once, no matter how many of its keywords appear.

    score <= 1  -> Low
    score 2-3   -> Medium
    score 4-5   -> High
    score >= 6  -> Critical

Change the numbers/keywords below to tune the behaviour; no other code needs to change.
This file has no Django imports so it can be tested on its own.
"""
import re

CATEGORY_BASE_SCORE = {
    "Road Damage": 2,
    "Garbage and Sanitation": 2,
    "Water Supply": 2,
    "Drainage and Sewerage": 2,
    "Streetlight": 1,
    "Other Infrastructure": 0,
}

# (group name, weight, keywords)
KEYWORD_GROUPS = [
    ("public safety risk", 4, [
        "open manhole", "manhole is open", "missing manhole", "uncovered manhole", "manhole cover is missing",
        "exposed wire", "exposed wires", "live wire", "hanging wire", "wires hang", "electric shock", "short circuit",
        "accident", "accidents", "injured", "collapsed", "caved in", "fire", "dead animal", "fell in",
    ]),
    ("severe damage", 2, [
        "major", "huge", "big", "deep", "large", "burst", "overflowing", "overflow", "sewage",
        "dangerous", "crater", "highway", "flyover", "hospital", "school", "blocked traffic",
    ]),
    ("service disruption", 1, [
        "no water", "not working", "not collected", "not come", "no supply", "blocked", "choked",
        "days", "week", "weeks", "month", "whole street", "entire", "since",
    ]),
    ("minor issue", -1, ["minor", "small", "slight", "little"]),
]

LEVELS = [(6, "Critical"), (4, "High"), (2, "Medium"), (-99, "Low")]


def _contains(text: str, phrase: str) -> bool:
    return re.search(r"\b" + re.escape(phrase) + r"\b", text) is not None


def calculate_priority(description: str, category: str) -> dict:
    """Return {'priority', 'score', 'reason'} for a complaint."""
    text = (description or "").lower()
    score = CATEGORY_BASE_SCORE.get(category, 0)
    reasons = [f"category '{category}' base score {score}"]
    for name, weight, keywords in KEYWORD_GROUPS:
        hits = [k for k in keywords if _contains(text, k)]
        if hits:
            score += weight
            reasons.append(f"{name} ({weight:+d}): {', '.join(hits[:3])}")
    priority = next(label for threshold, label in LEVELS if score >= threshold)
    return {"priority": priority, "score": score, "reason": f"Score {score} -> {priority}. " + "; ".join(reasons)}
