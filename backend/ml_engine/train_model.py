"""
Train the CivicAI complaint category classifier.

Pipeline: text preprocessing -> TF-IDF (1-2 grams) -> Logistic Regression.
All metrics are computed by this script on held-out data and saved to
artifacts/metrics.json. Nothing here is hard-coded or invented.

Run from the backend folder:
    python -m ml_engine.train_model
"""
import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline

from ml_engine.text_utils import preprocess

BASE = Path(__file__).parent
DATASET = BASE / "dataset" / "complaints_sample.csv"
HANDWRITTEN = BASE / "dataset" / "handwritten_eval.csv"
ARTIFACTS = BASE / "artifacts"
RANDOM_STATE = 42


def evaluate(model, df, labels):
    preds = model.predict(df["clean"])
    return {
        "samples": int(len(df)),
        "accuracy": round(float(accuracy_score(df["category"], preds)), 4),
        "macro_f1": round(float(f1_score(df["category"], preds, average="macro")), 4),
        "classification_report": classification_report(df["category"], preds, output_dict=True, zero_division=0),
        "confusion_matrix": confusion_matrix(df["category"], preds, labels=labels).tolist(),
    }


def main():
    df = pd.read_csv(DATASET)
    df["clean"] = df["description"].map(preprocess)
    labels = sorted(df["category"].unique())

    X_train, X_test, y_train, y_test = train_test_split(
        df["clean"], df["category"], test_size=0.2, stratify=df["category"], random_state=RANDOM_STATE
    )

    pipeline = make_pipeline(
        TfidfVectorizer(ngram_range=(1, 2), min_df=1, sublinear_tf=True),
        LogisticRegression(max_iter=1000, C=5.0),
    )
    pipeline.fit(X_train, y_train)

    test_df = pd.DataFrame({"clean": X_test, "category": y_test})
    synthetic_test = evaluate(pipeline, test_df, labels)
    cv_scores = cross_val_score(pipeline, df["clean"], df["category"], cv=5)

    hand = pd.read_csv(HANDWRITTEN)
    hand["clean"] = hand["description"].map(preprocess)
    handwritten = evaluate(pipeline, hand, labels)

    # Final model is refit on ALL synthetic data for deployment.
    pipeline.fit(df["clean"], df["category"])

    ARTIFACTS.mkdir(exist_ok=True)
    joblib.dump(pipeline, ARTIFACTS / "category_model.joblib")

    metrics = {
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "algorithm": "TF-IDF (1-2 grams) + Logistic Regression",
        "data_note": "Synthetic sample data generated from templates; not real government complaints.",
        "labels": labels,
        "training_rows": int(len(df)),
        "synthetic_holdout_test": synthetic_test,
        "synthetic_5fold_cv_accuracy_mean": round(float(cv_scores.mean()), 4),
        "handwritten_test": handwritten,
        "caveat": (
            "Synthetic holdout scores are optimistic because test sentences share templates with training "
            "sentences. The small handwritten test set is a harder, but still small, check."
        ),
    }
    (ARTIFACTS / "metrics.json").write_text(json.dumps(metrics, indent=2))

    print(f"Synthetic holdout accuracy : {synthetic_test['accuracy']}  (macro F1 {synthetic_test['macro_f1']})")
    print(f"Synthetic 5-fold CV accuracy: {metrics['synthetic_5fold_cv_accuracy_mean']}")
    print(f"Handwritten test accuracy  : {handwritten['accuracy']}  (macro F1 {handwritten['macro_f1']}, n={handwritten['samples']})")
    print("Saved:", ARTIFACTS / "category_model.joblib")


if __name__ == "__main__":
    main()
