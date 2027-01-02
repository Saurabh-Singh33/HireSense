from pathlib import Path

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.pipeline import Pipeline


REQUIRED_COLUMNS = {"resume_text", "resume_text_normalized", "job_category"}


def load_classification_splits(data_dir: Path | str) -> dict[str, pd.DataFrame]:
    root = Path(data_dir)
    splits = {
        name: pd.read_csv(root / f"{name}.csv", dtype=str, keep_default_na=False)
        for name in ("train", "validation", "test")
    }
    for name, frame in splits.items():
        missing = sorted(REQUIRED_COLUMNS - set(frame.columns))
        if missing:
            raise ValueError(f"{name} split is missing columns: {', '.join(missing)}")
        if frame.empty:
            raise ValueError(f"{name} split is empty")
        if frame[list(REQUIRED_COLUMNS)].eq("").any().any():
            raise ValueError(f"{name} split contains empty text, normalized text, or category values")

    text_sets = [set(frame["resume_text_normalized"]) for frame in splits.values()]
    for left in range(len(text_sets)):
        for right in range(left + 1, len(text_sets)):
            if text_sets[left] & text_sets[right]:
                raise ValueError("Normalized resume text overlaps between dataset splits")

    train_categories = set(splits["train"]["job_category"])
    if any(set(frame["job_category"]) != train_categories for frame in splits.values()):
        raise ValueError("Every split must contain the same occupational categories")
    return splits


def create_classifier() -> Pipeline:
    return Pipeline([
        ("tfidf", TfidfVectorizer(
            max_features=40000,
            min_df=2,
            ngram_range=(1, 2),
            sublinear_tf=True,
            token_pattern=r"(?u)\b[\w+#.]{2,}\b",
        )),
        ("classifier", LogisticRegression(
            C=2.0,
            class_weight="balanced",
            max_iter=2000,
            random_state=42,
        )),
    ])


def evaluate_classifier(model: Pipeline, frame: pd.DataFrame) -> dict:
    labels = sorted(model.classes_.tolist())
    actual = frame["job_category"]
    predicted = model.predict(frame["resume_text"])
    return {
        "records": int(len(frame)),
        "accuracy": float(accuracy_score(actual, predicted)),
        "balanced_accuracy": float(balanced_accuracy_score(actual, predicted)),
        "precision_macro": float(precision_score(actual, predicted, labels=labels, average="macro", zero_division=0)),
        "recall_macro": float(recall_score(actual, predicted, labels=labels, average="macro", zero_division=0)),
        "f1_macro": float(f1_score(actual, predicted, labels=labels, average="macro", zero_division=0)),
        "precision_weighted": float(precision_score(actual, predicted, labels=labels, average="weighted", zero_division=0)),
        "recall_weighted": float(recall_score(actual, predicted, labels=labels, average="weighted", zero_division=0)),
        "f1_weighted": float(f1_score(actual, predicted, labels=labels, average="weighted", zero_division=0)),
        "per_category": classification_report(
            actual,
            predicted,
            labels=labels,
            target_names=labels,
            zero_division=0,
            output_dict=True,
        ),
        "confusion_matrix": confusion_matrix(actual, predicted, labels=labels).tolist(),
        "category_order": labels,
    }
