# Phase 4 Dataset Preparation Pipeline

## Scope

Phase 4 prepares reusable data structures for later matching model development. It does not train or predict a matching model.

## Commands

From the repository root:

```powershell
ml-engine\.venv\Scripts\python.exe ml-engine\scripts\build_matching_dataset.py
ml-engine\.venv\Scripts\python.exe ml-engine\scripts\split_dataset.py
ml-engine\.venv\Scripts\python.exe ml-engine\scripts\generate_reports.py
ml-engine\.venv\Scripts\python.exe -m pytest ml-engine\tests
```

Run scripts from the `ml-engine` directory if imports use project-relative modules:

```powershell
Set-Location ml-engine
.venv\Scripts\python.exe scripts\build_matching_dataset.py
...
```

## Pipeline

1. Synthetic or externally supplied data enters `datasets/raw/`.
2. Cleaning preserves original text and writes cleaned columns.
3. `SkillNormalizer` applies the maintainable taxonomy in `datasets/metadata/skills_taxonomy.json`.
4. Resume/job preprocessors identify sections and normalize text.
5. `FeatureExtractor` produces counts and overlap features only.
6. Matching data is validated and split with a fixed seed.

## Splitting

The synthetic matching data uses a fixed seed of `42` and splits on `resume_id` groups. This prevents a resume from appearing across all three partitions. Job-ID leakage may remain because the synthetic set contains few repeated job records. Real datasets should use the strictest applicable `resume_id` and `job_id` group split.

## Data Safety

- Do not add private resume files or personal identifiers.
- Strip names, addresses, phone numbers, and email addresses before training.
- Keep synthetic and real records separate.
- Record every external source URL and license.
- Synthetic labels are not ground truth.
