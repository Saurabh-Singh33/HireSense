import html
import json
import shutil
from html.parser import HTMLParser
from pathlib import Path

import pandas as pd
from sklearn.model_selection import train_test_split

from .skill_normalizer import SkillNormalizer
from .text_cleaner import clean_text, normalize_for_matching


DATASET_IDENTIFIER = "snehaanbhawal/resume-dataset"
REQUIRED_COLUMNS = {"ID", "Resume_str", "Resume_html", "Category"}
MINIMUM_RESUME_CHARACTERS = 100
RANDOM_STATE = 42


class _TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []

    def handle_data(self, data: str) -> None:
        self.parts.append(data)


def _cell_text(value: object) -> str:
    if value is None or pd.isna(value):
        return ""
    return str(value).strip()


def _text_from_html(value: object) -> str:
    parser = _TextExtractor()
    parser.feed(html.unescape(_cell_text(value)))
    parser.close()
    return clean_text(" ".join(parser.parts))


def discover_resume_csv(source_dir: Path | str) -> Path:
    root = Path(source_dir)
    if not root.is_dir():
        raise FileNotFoundError(f"Dataset directory does not exist: {root}")
    matches = sorted(path for path in root.rglob("Resume.csv") if path.is_file())
    if not matches:
        raise FileNotFoundError(f"No Resume.csv found under {root}")
    if len(matches) != 1:
        raise ValueError(f"Expected one Resume.csv under {root}; found {len(matches)}")
    return matches[0]


def download_kaggle_dataset(destination: Path | str) -> Path:
    import kagglehub

    source = Path(kagglehub.dataset_download(DATASET_IDENTIFIER))
    if not source.is_dir():
        raise FileNotFoundError(f"KaggleHub returned a missing dataset directory: {source}")

    target = Path(destination)
    if target.exists():
        if not target.is_dir() or any(target.iterdir()):
            raise FileExistsError(f"Refusing to overwrite non-empty raw dataset path: {target}")
        target.rmdir()
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(source, target, copy_function=shutil.copy2)
    return target


def prepare_classification_data(
    source: pd.DataFrame,
    normalizer: SkillNormalizer | None = None,
    minimum_text_characters: int = MINIMUM_RESUME_CHARACTERS,
) -> tuple[pd.DataFrame, pd.DataFrame, dict]:
    missing_columns = sorted(REQUIRED_COLUMNS - set(source.columns))
    if missing_columns:
        raise ValueError(f"Missing required Kaggle columns: {', '.join(missing_columns)}")
    if minimum_text_characters < 1:
        raise ValueError("minimum_text_characters must be at least 1")

    normalizer = normalizer or SkillNormalizer()
    missing_values = {
        column: int((
            source[column].isna()
            | source[column].fillna("").astype(str).str.strip().eq("")
        ).sum())
        for column in sorted(REQUIRED_COLUMNS)
    }

    interim_rows = []
    for _, row in source.iterrows():
        text = _text_from_html(row["Resume_str"])
        if not text:
            text = _text_from_html(row["Resume_html"])
        category = _cell_text(row["Category"])
        normalized = normalize_for_matching(text)
        if not category:
            quality_status = "missing_category"
        elif not text:
            quality_status = "empty_resume_text"
        elif len(text) < minimum_text_characters:
            quality_status = "unusually_short"
        else:
            quality_status = "valid"
        interim_rows.append({
            "job_category": category,
            "resume_text": text,
            "resume_text_normalized": normalized,
            "quality_status": quality_status,
        })

    interim = pd.DataFrame(interim_rows)
    category_distribution_before = (
        source["Category"].fillna("").astype(str).str.strip().value_counts().sort_index()
    )
    valid = interim[interim["quality_status"].eq("valid")].copy()

    duplicate_groups = valid.groupby("resume_text_normalized", sort=False)
    conflicting_texts = {
        text for text, group in duplicate_groups
        if group["job_category"].nunique() > 1
    }
    conflicting_rows = int(valid["resume_text_normalized"].isin(conflicting_texts).sum())
    valid = valid[~valid["resume_text_normalized"].isin(conflicting_texts)].copy()

    duplicate_mask = valid["resume_text_normalized"].duplicated(keep="first")
    duplicates_removed = int(duplicate_mask.sum())
    valid = valid[~duplicate_mask].copy().reset_index(drop=True)

    valid["skills"] = valid["resume_text"].map(
        lambda text: json.dumps(normalizer.extract(text), ensure_ascii=True)
    )
    valid["source_dataset"] = DATASET_IDENTIFIER
    valid["annotation_source"] = "kaggle_category_label"
    processed_columns = [
        "resume_text",
        "resume_text_normalized",
        "job_category",
        "skills",
        "source_dataset",
        "annotation_source",
    ]
    processed = valid[processed_columns]
    quality_report = {
        "dataset_identifier": DATASET_IDENTIFIER,
        "records_before_cleaning": int(len(source)),
        "missing_or_empty_by_source_column": missing_values,
        "empty_resume_texts_after_html_fallback": int(
            interim["quality_status"].eq("empty_resume_text").sum()
        ),
        "missing_category_records": int(
            interim["quality_status"].eq("missing_category").sum()
        ),
        "unusually_short_records_excluded": int(
            interim["quality_status"].eq("unusually_short").sum()
        ),
        "minimum_text_characters": minimum_text_characters,
        "duplicate_text_groups_with_conflicting_categories_excluded": len(conflicting_texts),
        "conflicting_category_rows_excluded": conflicting_rows,
        "duplicate_resume_text_rows_removed": duplicates_removed,
        "records_after_cleaning": int(len(processed)),
        "category_distribution_before_cleaning": {
            str(category): int(count)
            for category, count in category_distribution_before.items()
            if category
        },
        "category_distribution_after_cleaning": {
            str(category): int(count)
            for category, count in processed["job_category"].value_counts().sort_index().items()
        },
        "classification_records_only": True,
        "resume_job_relevance_labels_created": False,
    }
    return interim, processed, quality_report


def split_classification_data(
    dataset: pd.DataFrame,
    random_state: int = RANDOM_STATE,
) -> dict[str, pd.DataFrame]:
    if dataset.empty:
        raise ValueError("Cannot split an empty classification dataset")
    counts = dataset["job_category"].value_counts()
    if counts.min() < 3:
        raise ValueError("Every category needs at least three records for stratified splits")

    train_and_validation, test = train_test_split(
        dataset,
        test_size=0.15,
        random_state=random_state,
        stratify=dataset["job_category"],
    )
    validation_fraction_of_remainder = 0.15 / 0.85
    train, validation = train_test_split(
        train_and_validation,
        test_size=validation_fraction_of_remainder,
        random_state=random_state,
        stratify=train_and_validation["job_category"],
    )
    splits = {
        "train": train.reset_index(drop=True),
        "validation": validation.reset_index(drop=True),
        "test": test.reset_index(drop=True),
    }
    text_sets = [
        set(frame["resume_text_normalized"])
        for frame in splits.values()
    ]
    if any(
        text_sets[left] & text_sets[right]
        for left in range(len(text_sets))
        for right in range(left + 1, len(text_sets))
    ):
        raise ValueError("Normalized resume text leaked across classification splits")
    return splits
