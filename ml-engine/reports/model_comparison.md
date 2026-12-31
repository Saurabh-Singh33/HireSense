# Model Comparison

## Implemented Synthetic Benchmark Models

| Model | Test Accuracy | Test Macro F1 | Test Weighted F1 | Synthetic Status |
|---|---:|---:|---:|---|
| Logistic Regression | 0.90 | 0.4722 | 0.8556 | Trained |
| Random Forest | 0.90 | 0.4722 | 0.8556 | Trained |

Held-out labels included only 0, 1, and 3; label 2 had no support. All metrics are synthetic-benchmark metrics.

TF-IDF cosine similarity was implemented as a similarity baseline. It does not produce a supervised classification metric table.

A pretrained Sentence Transformer was not trained or loaded because the available labelled data is synthetic and insufficient for meaningful model selection.

## Selection

Logistic Regression is selected as the Phase 5 prototype because it uses text plus structured overlap features and the same held-out accuracy as Random Forest on this benchmark. This is still not real-world production validation.

The public match score is the actual TF-IDF cosine similarity scaled to 0–100, not a calibrated hiring probability.
