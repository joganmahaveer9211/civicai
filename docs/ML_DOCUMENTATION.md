# ML Documentation – Complaint Category Classifier

## What is machine learning here, and what is not
| Feature | Method |
|---|---|
| Complaint **category** | **Machine learning**: TF-IDF + Logistic Regression (scikit-learn) |
| Complaint **priority** | **Rule-based scoring** (`complaints/priority.py`) – not ML |
| **Department** | Simple dictionary mapping (`complaints/services.py`) – not ML |

## Pipeline
1. Text preprocessing (`ml_engine/text_utils.py`): lowercase, remove punctuation.
2. `TfidfVectorizer(ngram_range=(1,2), sublinear_tf=True)`.
3. `LogisticRegression(C=5, max_iter=1000)`.
4. Saved with joblib to `ml_engine/artifacts/category_model.joblib`; metrics in `artifacts/metrics.json`.
5. Django loads it once (`predictor.py`) and returns category + confidence. Confidence below 0.50 is flagged `low_confidence` so an admin can correct it.

Retrain: `cd backend && python -m ml_engine.train_model`

## Data (SYNTHETIC)
`dataset/complaints_sample.csv` has 960 rows (160 per category) **generated from hand-written phrase templates** by `generate_sample_dataset.py`. It is **not** real government complaint data and must not be described as such.
`dataset/handwritten_eval.csv` has 24 separately hand-written sentences (4 per category), used only for evaluation.

## Actual results (from the run on 2026-12-09; re-run to reproduce)
| Evaluation | Accuracy | Macro F1 |
|---|---|---|
| Synthetic 20% hold-out (192 rows) | 1.00 | 1.00 |
| Synthetic 5-fold cross-validation | 1.00 | – |
| **Hand-written test (24 sentences)** | **0.708** | **0.639** |

**How to read this honestly (important for your viva):**
- 100% on the synthetic split is **not** evidence of a good model. Test sentences come from the same templates as training sentences, so the model has effectively seen them.
- The 24-sentence hand-written test is more realistic but very small (4 per class). Treat 70.8% as a rough indicator, not a precise figure.
- Per-class on the hand-written set: Garbage and Sanitation scored 0/4 (e.g. "rubbish bags", "municipal truck", "filthy" were not in the templates' vocabulary). This shows the model's weakness is limited vocabulary in the training data, not the algorithm.
- Fix: add more varied, real or realistically written complaints per category and retrain. The admin-correction feature exists for the cases the model gets wrong.
