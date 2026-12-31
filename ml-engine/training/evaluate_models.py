import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
METADATA = ROOT / "models" / "metadata"


def main() -> None:
    test = json.loads((METADATA / "test_metrics.json").read_text(encoding="utf-8"))
    print(json.dumps(test, indent=2))


if __name__ == "__main__":
    main()
