import json
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score, precision_score, recall_score
import sklearn

from .train_config import TrainingConfig


ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "datasets" / "processed"
MODELS = ROOT / "models" / "saved"
METADATA = ROOT / "models" / "metadata"
REPORTS = ROOT / "reports"
CONFIG = TrainingConfig()

TEXT_COLUMN = "combined_text"
STRUCTURED_COLUMNS = [
    "resume_word_count",
    "job_description_word_count",
    "resume_skill_count",
    "required_skill_count",
    "preferred_skill_count",
    "matching_required_skill_count",
    "matching_preferred_skill_count",
]


def prepare(frame: pd.DataFrame) -> pd.DataFrame:
    work = frame.copy()
    work[TEXT_COLUMN] = (
        "Resume: " + work["resume_text"].fillna("").astype(str)
        + " Job: " + work["job_description"].fillna("").astype(str)
    )
    for column in STRUCTURED_COLUMNS:
        work[column] = pd.to_numeric(work[column], errors="coerce").fillna(0)
    return work


def train_tfidf(train: pd.DataFrame) -> TfidfVectorizer:
    vectorizer = TfidfVectorizer(
        max_features=CONFIG.tfidf_max_features,
        ngram_range=CONFIG.tfidf_ngram_range,
        lowercase=True,
        sublinear_tf=True,
        token_pattern=r"(?u)\b[\w+#.]{2,}\b",
    )
    vectorizer.fit(train["combined_text"])
    return vectorizer


def train_logistic(train: pd.DataFrame) -> Pipeline:
    preprocessor = ColumnTransformer([
        ("text", TfidfVectorizer(
            max_features=CONFIG.tfidf_max_features,
            ngram_range=CONFIG.tfidf_ngram_range,
            sublinear_tf=True,
            token_pattern=r"(?u)\b[\w+#.]{2,}\b",
        ), TEXT_COLUMN),
        ("numeric", Pipeline([
            ("imputer", SimpleImputer(strategy="median")),
            ("scale", StandardScaler()),
        ]), STRUCTURED_COLUMNS),
    ])
    model = Pipeline([
        ("features", preprocessor),
        ("classifier", LogisticRegression(
            C=CONFIG.logistic_regression_c,
            class_weight="balanced",
            max_iter=1000,
            random_state=CONFIG.seed,
        )),
    ])
    model.fit(train, train["relevance_label"])
    return model


def train_random_forest(train: pd.DataFrame) -> Pipeline:
    model = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("classifier", RandomForestClassifier(
            n_estimators=CONFIG.random_forest_estimators,
            class_weight="balanced",
            random_state=CONFIG.seed,
            n_jobs=-1,
        )),
    ])
    model.fit(train[STRUCTURED_COLUMNS], train["relevance_label"])
    return model


def classification_metrics(model_name: str, y_true, y_pred) -> dict:
    labels = [0, 1, 2, 3]
    return {
        "model": model_name,
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "precision_macro": float(precision_score(y_true, y_pred, labels=labels, average="macro", zero_division=0)),
        "recall_macro": float(recall_score(y_true, y_pred, labels=labels, average="macro", zero_division=0)),
        "f1_macro": float(f1_score(y_true, y_pred, labels=labels, average="macro", zero_division=0)),
        "precision_weighted": float(precision_score(y_true, y_pred, labels=labels, average="weighted", zero_division=0)),
        "recall_weighted": float(recall_score(y_true, y_pred, labels=labels, average="weighted", zero_division=0)),
        "f1_weighted": float(f1_score(y_true, y_pred, labels=labels, average="weighted", zero_division=0)),
        "confusion_matrix": confusion_matrix(y_true, y_pred, labels=labels).tolist(),
        "classification_report": classification_report(y_true, y_pred, labels=labels, zero_division=0, output_dict=True),
    }


def main() -> None:
    MODELS.mkdir(parents=True, exist_ok=True)
    METADATA.mkdir(parents=True, exist_ok=True)
    REPORTS.mkdir(parents=True, exist_ok=True)

    train = prepare(pd.read_csv(DATA / "matching_train.csv"))
    validation = prepare(pd.read_csv(DATA / "matching_validation.csv"))
    test = prepare(pd.read_csv(DATA / "matching_test.csv"))

    tfidf = train_tfidf(train)
    logistic = train_logistic(train)
    random_forest = train_random_forest(train)

    joblib.dump(tfidf, MODELS / "tfidf_baseline.joblib")
    joblib.dump(logistic, MODELS / "logistic_regression.joblib")
    joblib.dump(random_forest, MODELS / "random_forest.joblib")

    metrics = []
    for name, model, features in (
        ("logistic_regression", logistic, validation),
        ("random_forest", random_forest, validation[STRUCTURED_COLUMNS]),
    ):
        y_pred = model.predict(features)
        metrics.append(classification_metrics(name, validation["relevance_label"], y_pred))

    test_metrics = {}
    logistic_test_pred = logistic.predict(test)
    rf_test_pred = random_forest.predict(test[STRUCTURED_COLUMNS])
    test_metrics["logistic_regression"] = classification_metrics(
        "logistic_regression", test["relevance_label"], logistic_test_pred
    )
    test_metrics["random_forest"] = classification_metrics(
        "random_forest", test["relevance_label"], rf_test_pred
    )

    tfidf_metadata = {
        "model_version": "phase5-logistic-tfidf-v1",
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "dataset_version": "phase4-synthetic-v1",
        "annotation_source": "synthetic_rule_guided",
        "scikit_learn_version": sklearn.__version__,
        "training_records": len(train),
        "validation_records": len(validation),
        "test_records": len(test),
        "seed": CONFIG.seed,
        "labels_present": sorted(set(train["relevance_label"]) | set(validation["relevance_label"]) | set(test["relevance_label"])),
        "label_2_present": False,
        "real_world_status": "synthetic benchmark only",
    }
    (METADATA / "training_metadata.json").write_text(json.dumps(tfidf_metadata, indent=2), encoding="utf-8")
    (METADATA / "validation_metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    (METADATA / "test_metrics.json").write_text(json.dumps(test_metrics, indent=2), encoding="utf-8")

    report = f"""# Phase 5 Model Evaluation

## Dataset

This evaluation uses 60 synthetic matching records generated by the Phase 4 pipeline.
Training: {len(train)}, validation: {len(validation)}, test: {len(test)}.
Annotation source: `synthetic_rule_guided`.
Labels present: 0, 1, and 3. Label 2 is absent.

## Results

```json
{json.dumps(test_metrics, indent=2)}
```

## Limitations

- Synthetic rule-guided labels are not real ground truth.
- The test set is too small for reliable real-world generalization claims.
- Label 2 was never observed.
- No pretrained Sentence Transformer was trained or loaded.
- Results demonstrate pipeline execution only, not hiring effectiveness.
"""
    (REPORTS / "phase5_model_evaluation.md").write_text(report, encoding="utf-8")

    print(json.dumps({
        "trained": ["tfidf_baseline", "logistic_regression", "random_forest"],
        "validation_metrics": metrics,
        "test_metrics": test_metrics,
        "sentence_transformer": "not trained or loaded: optional dependency; synthetic-only data insufficient",
    }, indent=2))


if __name__ == "__main__":
    main()
