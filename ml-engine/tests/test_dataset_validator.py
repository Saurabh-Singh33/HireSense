import pandas as pd

from preprocessing.dataset_validator import validate_matching_dataset
from preprocessing.dataset_splitter import group_aware_split, verify_no_group_overlap


def test_matching_validator_rejects_invalid_label():
    frame = pd.DataFrame([{
        "pair_id": "P1",
        "resume_id": "R1",
        "job_id": "J1",
        "resume_text": "Python",
        "job_description": "Python developer",
        "relevance_label": 9,
        "annotation_source": "test",
    }])
    result = validate_matching_dataset(frame)
    assert result["invalid_labels"] == 1


def test_group_split_is_reproducible_and_leak_free():
    frame = pd.DataFrame([
        {"pair_id": f"P{i}", "resume_id": f"R{i // 2}", "job_id": f"J{i % 2}", "relevance_label": i % 4}
        for i in range(12)
    ])
    first = group_aware_split(frame, ["resume_id"], seed=42)
    second = group_aware_split(frame, ["resume_id"], seed=42)
    assert all(first[name].equals(second[name]) for name in first)
    assert verify_no_group_overlap(first, ["resume_id"])
