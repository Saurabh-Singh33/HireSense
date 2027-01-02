import pandas as pd
import pytest

from training.kaggle_resume_classifier import (
    create_classifier,
    evaluate_classifier,
    load_classification_splits,
)


def _splits():
    return {
        "train": pd.DataFrame({
            "resume_text": ["Python data analysis", "Python reports", "React frontend", "React components"],
            "resume_text_normalized": ["python data analysis", "python reports", "react frontend", "react components"],
            "job_category": ["DATA", "DATA", "ENGINEERING", "ENGINEERING"],
        }),
        "validation": pd.DataFrame({
            "resume_text": ["Python analytics", "React UI"],
            "resume_text_normalized": ["python analytics", "react ui"],
            "job_category": ["DATA", "ENGINEERING"],
        }),
        "test": pd.DataFrame({
            "resume_text": ["Python SQL", "React JavaScript"],
            "resume_text_normalized": ["python sql", "react javascript"],
            "job_category": ["DATA", "ENGINEERING"],
        }),
    }


def test_split_loader_rejects_text_leakage(tmp_path):
    for name, frame in _splits().items():
        frame.to_csv(tmp_path / f"{name}.csv", index=False)
    validation = pd.read_csv(tmp_path / "validation.csv")
    validation.loc[0, "resume_text_normalized"] = "python data analysis"
    validation.to_csv(tmp_path / "validation.csv", index=False)

    with pytest.raises(ValueError, match="overlaps"):
        load_classification_splits(tmp_path)


def test_classifier_fits_and_returns_category_metrics():
    splits = _splits()
    model = create_classifier().set_params(tfidf__min_df=1, tfidf__max_features=100)
    model.fit(splits["train"]["resume_text"], splits["train"]["job_category"])

    metrics = evaluate_classifier(model, splits["test"])

    assert metrics["records"] == 2
    assert metrics["category_order"] == ["DATA", "ENGINEERING"]
    assert len(metrics["confusion_matrix"]) == 2
    assert 0.0 <= metrics["f1_macro"] <= 1.0
