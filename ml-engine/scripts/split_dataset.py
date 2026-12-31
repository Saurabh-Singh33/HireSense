import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from preprocessing.dataset_splitter import group_aware_split, verify_no_group_overlap
import pandas as pd


ROOT = Path(__file__).resolve().parents[1]
MATCHING = ROOT / "datasets" / "processed" / "resume_job_matching_dataset.csv"
OUTPUT = ROOT / "datasets" / "processed"


def main() -> None:
    frame = pd.read_csv(MATCHING)
    splits = group_aware_split(frame, ["resume_id"], seed=42)
    if not verify_no_group_overlap(splits, ["resume_id"]):
        raise RuntimeError("Group overlap detected across dataset splits.")
    summary = {}
    for name, split in splits.items():
        path = OUTPUT / f"matching_{name}.csv"
        split.to_csv(path, index=False)
        summary[name] = len(split)
    print(json.dumps({"seed": 42, "sizes": summary, "group_columns": ["resume_id"], "job_id_overlap_limitation": "Synthetic job IDs may repeat across splits."}, indent=2))


if __name__ == "__main__":
    main()
