import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import joblib
import sklearn

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from training.kaggle_resume_classifier import (
    create_classifier,
    evaluate_classifier,
    load_classification_splits,
)


ROOT = Path(__file__).resolve().parents[1]
SPLITS_DIR = ROOT / "datasets" / "processed" / "kaggle_resumes"
MODEL_PATH = ROOT / "models" / "saved" / "kaggle_resume_classifier.joblib"
METADATA_PATH = ROOT / "models" / "metadata" / "kaggle_resume_classifier_metrics.json"
REPORT_PATH = ROOT.parent / "reports" / "kaggle_resume_classifier_evaluation.md"


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Train and evaluate a separate Kaggle occupational-category classifier."
    )
    parser.add_argument("--overwrite", action="store_true", help="Replace this classifier's model and reports.")
    args = parser.parse_args()

    output_paths = (MODEL_PATH, METADATA_PATH, REPORT_PATH)
    existing = [path for path in output_paths if path.exists()]
    if existing and not args.overwrite:
        parser.error(
            "Refusing to overwrite existing classifier outputs; pass --overwrite intentionally: "
            + ", ".join(str(path) for path in existing)
        )

    splits = load_classification_splits(SPLITS_DIR)
    model = create_classifier()
    model.fit(splits["train"]["resume_text"], splits["train"]["job_category"])
    validation_metrics = evaluate_classifier(model, splits["validation"])
    test_metrics = evaluate_classifier(model, splits["test"])

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    METADATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH, compress=3)

    metadata = {
        "model_type": "occupational_resume_category_classifier",
        "dataset_identifier": "snehaanbhawal/resume-dataset",
        "dataset_split_seed": 42,
        "trained_at_utc": datetime.now(timezone.utc).isoformat(),
        "scikit_learn_version": sklearn.__version__,
        "training_records": int(len(splits["train"])),
        "validation_records": int(len(splits["validation"])),
        "test_records": int(len(splits["test"])),
        "categories": sorted(model.classes_.tolist()),
        "training_method": "TF-IDF word unigrams/bigrams with class-balanced Logistic Regression",
        "hyperparameters": {
            "tfidf_max_features": 40000,
            "tfidf_min_df": 2,
            "tfidf_ngram_range": [1, 2],
            "logistic_regression_c": 2.0,
            "class_weight": "balanced",
            "max_iter": 2000,
            "random_state": 42,
        },
        "validation_metrics": validation_metrics,
        "test_metrics": test_metrics,
        "resume_job_matching_trained": False,
        "hiring_decision_use": False,
    }
    METADATA_PATH.write_text(json.dumps(metadata, indent=2, ensure_ascii=True) + "\n", encoding="utf-8")

    categories = metadata["categories"]
    per_category = test_metrics["per_category"]
    per_category_rows = "\n".join(
        f"| {category} | {int(per_category[category]['support'])} | "
        f"{per_category[category]['precision']:.3f} | "
        f"{per_category[category]['recall']:.3f} | "
        f"{per_category[category]['f1-score']:.3f} |"
        for category in categories
    )
    report = f"""# Kaggle Resume Category Classifier Evaluation

## Scope

This is a resume occupational-category classifier trained from the Kaggle `Category` labels. It does not predict resume-job relevance and is not integrated into a hiring decision flow.

Dataset: `snehaanbhawal/resume-dataset`, version 1. The source page states CC0 and says resumes were scraped from LiveCareer. These are source-provided categories, not verified applicant truth.

Training: {metadata['training_records']} records. Validation: {metadata['validation_records']} records. Held-out test: {metadata['test_records']} records. Train/validation/test inputs were prepared with stratified splitting (seed 42) and no normalized resume-text overlap.

## Model

TF-IDF word unigrams/bigrams (`min_df=2`, up to 40,000 features) with class-balanced Logistic Regression (`C=2.0`, `max_iter=2000`). The vectorizer and estimator are saved together as one pipeline. The serialized model is Git-ignored because its vocabulary is derived from resume text.

## Held-out test results

- Accuracy: {test_metrics['accuracy']:.4f}
- Balanced accuracy: {test_metrics['balanced_accuracy']:.4f}
- Macro precision: {test_metrics['precision_macro']:.4f}
- Macro recall: {test_metrics['recall_macro']:.4f}
- **Macro F1: {test_metrics['f1_macro']:.4f}**
- Weighted F1: {test_metrics['f1_weighted']:.4f}

### Per-category results

| Category | Test support | Precision | Recall | F1 |
|---|---:|---:|---:|---:|
{per_category_rows}

## Limitations

- The dataset is small and category counts are imbalanced; held-out metrics are not a guarantee of generalization.
- The records were scraped from a single source and may contain personal information, selection bias, or mislabeled categories.
- No human audit, fairness evaluation, cross-source validation, or resume-job relevance assessment was performed.
- Do not use this model as a hiring, rejection, ranking, or other employment decision system. Human review and further validation are required for any research use.
- No synthetic matching labels were used, and no Phase 5 matching model was retrained from these category labels.
"""
    REPORT_PATH.write_text(report, encoding="utf-8")

    print(json.dumps({
        "model_path": str(MODEL_PATH),
        "metrics_path": str(METADATA_PATH),
        "report_path": str(REPORT_PATH),
        "test_metrics": {
            key: test_metrics[key]
            for key in ("accuracy", "balanced_accuracy", "precision_macro", "recall_macro", "f1_macro", "f1_weighted")
        },
    }, indent=2))


if __name__ == "__main__":
    main()
