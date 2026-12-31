import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pandas as pd

from preprocessing.text_cleaner import clean_text


def clean_frame(frame: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    before = len(frame)
    work = frame.copy()
    work.columns = [str(column).strip().lower().replace("-", "_").replace(" ", "_") for column in work.columns]
    for column in work.select_dtypes(include="object").columns:
        work[column] = work[column].map(clean_text)
    duplicate_count = int(work.duplicated().sum())
    work = work.drop_duplicates()
    for column in work.columns:
        if "id" in column:
            work = work.drop_duplicates(subset=[column])
            break
    return work, {"input_records": before, "output_records": len(work), "duplicate_records": duplicate_count}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    frame = pd.read_csv(args.input)
    cleaned, report = clean_frame(frame)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    cleaned.to_csv(args.output, index=False)
    print(report)


if __name__ == "__main__":
    main()
