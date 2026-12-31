import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pandas as pd


def main() -> None:
    parser = argparse.ArgumentParser(description="Inspect a HireSense dataset CSV.")
    parser.add_argument("path", type=Path)
    args = parser.parse_args()
    frame = pd.read_csv(args.path)
    print(frame.info())
    print(frame.describe(include="all").transpose().to_string())


if __name__ == "__main__":
    main()
