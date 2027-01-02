import sys
from pathlib import Path
from types import SimpleNamespace

import pandas as pd
import pytest

from preprocessing.kaggle_resume_dataset import (
    DATASET_IDENTIFIER,
    discover_resume_csv,
    download_kaggle_dataset,
    prepare_classification_data,
    split_classification_data,
)


def _row(identifier, text, category, html_text=""):
    return {
        "ID": str(identifier),
        "Resume_str": text,
        "Resume_html": html_text,
        "Category": category,
    }


def test_preparation_falls_back_to_html_and_removes_duplicate_text():
    long_text = "C C++ C# Go Node.js React.js Java JavaScript " + ("experience " * 12)
    html_fallback = "Python data analyst " + ("analysis " * 12)
    source = pd.DataFrame([
        _row(1, long_text, "INFORMATION-TECHNOLOGY"),
        _row(2, "  " + long_text.replace("experience ", "experience  "), "INFORMATION-TECHNOLOGY"),
        _row(3, "", "DATA", f"<p>{html_fallback}</p>"),
        _row(4, "", "EMPTY"),
    ])

    interim, processed, report = prepare_classification_data(
        source,
        minimum_text_characters=20,
    )
    repeat_interim, repeat_processed, repeat_report = prepare_classification_data(
        source,
        minimum_text_characters=20,
    )

    assert interim.equals(repeat_interim)
    assert processed.equals(repeat_processed)
    assert report == repeat_report
    assert len(interim) == 4
    assert len(processed) == 2
    assert processed["job_category"].tolist() == ["INFORMATION-TECHNOLOGY", "DATA"]
    assert report["missing_or_empty_by_source_column"]["Resume_str"] == 2
    assert report["empty_resume_texts_after_html_fallback"] == 1
    assert report["duplicate_resume_text_rows_removed"] == 1
    assert report["resume_job_relevance_labels_created"] is False
    assert all(term in processed.iloc[0]["resume_text"] for term in ("C", "C++", "C#", "Go", "Node.js", "React.js", "JavaScript"))
    assert '"Node.js"' in processed.iloc[0]["skills"]
    assert '"React"' in processed.iloc[0]["skills"]
    assert '"Java"' in processed.iloc[0]["skills"]
    assert '"JavaScript"' in processed.iloc[0]["skills"]


def test_preparation_excludes_duplicate_text_with_conflicting_categories():
    duplicate = "One resume text with enough content " * 5
    source = pd.DataFrame([
        _row(1, duplicate, "CATEGORY-A"),
        _row(2, duplicate, "CATEGORY-B"),
    ])

    _, processed, report = prepare_classification_data(source)

    assert processed.empty
    assert report["duplicate_text_groups_with_conflicting_categories_excluded"] == 1
    assert report["conflicting_category_rows_excluded"] == 2


def test_preparation_requires_actual_kaggle_columns():
    with pytest.raises(ValueError, match="Resume_html"):
        prepare_classification_data(pd.DataFrame([{"ID": "1", "Resume_str": "x", "Category": "A"}]))


def test_stratified_splits_are_reproducible_and_have_no_text_leakage():
    records = []
    for category in ("A", "B", "C"):
        for index in range(20):
            records.append({
                "resume_text": f"{category} resume {index}",
                "resume_text_normalized": f"{category.lower()} resume {index}",
                "job_category": category,
                "skills": "[]",
                "source_dataset": DATASET_IDENTIFIER,
                "annotation_source": "kaggle_category_label",
            })
    dataset = pd.DataFrame(records)

    first = split_classification_data(dataset, random_state=17)
    second = split_classification_data(dataset, random_state=17)

    assert all(first[name].equals(second[name]) for name in first)
    assert set(first) == {"train", "validation", "test"}
    texts = [set(frame["resume_text_normalized"]) for frame in first.values()]
    assert all(not (texts[left] & texts[right]) for left in range(3) for right in range(left + 1, 3))
    assert all(set(frame["job_category"]) == {"A", "B", "C"} for frame in first.values())


def test_discovery_requires_a_single_resume_csv(tmp_path):
    with pytest.raises(FileNotFoundError):
        discover_resume_csv(tmp_path)

    first = tmp_path / "Resume" / "Resume.csv"
    first.parent.mkdir()
    first.write_text("ID,Resume_str,Resume_html,Category\n", encoding="utf-8")
    assert discover_resume_csv(tmp_path) == first

    second = tmp_path / "duplicate" / "Resume.csv"
    second.parent.mkdir()
    second.write_text("ID,Resume_str,Resume_html,Category\n", encoding="utf-8")
    with pytest.raises(ValueError, match="found 2"):
        discover_resume_csv(tmp_path)


def test_download_uses_official_dataset_and_refuses_to_overwrite(tmp_path, monkeypatch):
    source = tmp_path / "cache"
    source.mkdir()
    (source / "Resume.csv").write_text("unchanged", encoding="utf-8")
    calls = []
    monkeypatch.setitem(
        sys.modules,
        "kagglehub",
        SimpleNamespace(dataset_download=lambda identifier: calls.append(identifier) or str(source)),
    )
    destination = tmp_path / "raw" / "kaggle_resumes"

    assert download_kaggle_dataset(destination) == destination
    assert calls == [DATASET_IDENTIFIER]
    assert (destination / "Resume.csv").read_text(encoding="utf-8") == "unchanged"
    with pytest.raises(FileExistsError, match="Refusing to overwrite"):
        download_kaggle_dataset(destination)
