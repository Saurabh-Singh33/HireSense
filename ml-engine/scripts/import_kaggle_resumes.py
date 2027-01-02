import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from preprocessing.kaggle_resume_dataset import (
    RANDOM_STATE,
    discover_resume_csv,
    download_kaggle_dataset,
    prepare_classification_data,
    split_classification_data,
)


PROJECT_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_RAW_DIR = PROJECT_ROOT / "datasets" / "raw" / "kaggle_resumes"
DEFAULT_INTERIM_DIR = PROJECT_ROOT / "datasets" / "interim" / "kaggle_resumes"
DEFAULT_PROCESSED_DIR = PROJECT_ROOT / "datasets" / "processed" / "kaggle_resumes"
DEFAULT_QUALITY_REPORT = PROJECT_ROOT / "datasets" / "metadata" / "kaggle_resume_quality.json"


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Prepare the Kaggle resume dataset for category classification only."
    )
    parser.add_argument("--download", action="store_true", help="Download and preserve the source under datasets/raw.")
    parser.add_argument("--source-dir", type=Path, help="Existing downloaded dataset directory.")
    parser.add_argument("--raw-dir", type=Path, default=DEFAULT_RAW_DIR)
    parser.add_argument("--interim-dir", type=Path, default=DEFAULT_INTERIM_DIR)
    parser.add_argument("--processed-dir", type=Path, default=DEFAULT_PROCESSED_DIR)
    parser.add_argument("--quality-report", type=Path, default=DEFAULT_QUALITY_REPORT)
    parser.add_argument(
        "--overwrite-processed",
        action="store_true",
        help="Allow replacing this dataset's generated interim and processed files.",
    )
    args = parser.parse_args()

    if args.download and args.source_dir:
        parser.error("--download and --source-dir cannot be used together")
    source_dir = (
        download_kaggle_dataset(args.raw_dir)
        if args.download
        else (args.source_dir or args.raw_dir)
    )
    source_csv = discover_resume_csv(source_dir)
    source_frame = pd.read_csv(source_csv, dtype=str, keep_default_na=False)
    interim, processed, quality_report = prepare_classification_data(source_frame)
    splits = split_classification_data(processed, random_state=RANDOM_STATE)

    output_files = [
        args.interim_dir / "cleaned_resumes.csv",
        args.processed_dir / "classification.csv",
        *(args.processed_dir / f"{name}.csv" for name in splits),
        args.quality_report,
    ]
    if not args.overwrite_processed:
        existing = [path for path in output_files if path.exists()]
        if existing:
            parser.error(
                "Refusing to overwrite generated files; use --overwrite-processed to replace: "
                + ", ".join(str(path) for path in existing)
            )

    args.interim_dir.mkdir(parents=True, exist_ok=True)
    args.processed_dir.mkdir(parents=True, exist_ok=True)
    args.quality_report.parent.mkdir(parents=True, exist_ok=True)
    interim.to_csv(args.interim_dir / "cleaned_resumes.csv", index=False)
    processed.to_csv(args.processed_dir / "classification.csv", index=False)
    for name, split in splits.items():
        split.to_csv(args.processed_dir / f"{name}.csv", index=False)

    quality_report.update({
        "source_file": str(source_csv.relative_to(source_dir)),
        "source_format": "CSV",
        "split_random_state": RANDOM_STATE,
        "split_records": {name: int(len(frame)) for name, frame in splits.items()},
        "downloaded_at_utc": datetime.now(timezone.utc).isoformat(),
    })
    args.quality_report.write_text(
        json.dumps(quality_report, indent=2, ensure_ascii=True) + "\n",
        encoding="utf-8",
    )
    print(json.dumps({
        "source_file": str(source_csv),
        "records_before_cleaning": quality_report["records_before_cleaning"],
        "records_after_cleaning": quality_report["records_after_cleaning"],
        "split_records": quality_report["split_records"],
        "quality_report": str(args.quality_report),
    }, indent=2))


if __name__ == "__main__":
    main()
