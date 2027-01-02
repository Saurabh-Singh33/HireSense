# HireSense Phase 4 Datasets

## Current Data Status

The generated resume/job-matching data remains fictional and is labeled `synthetic_rule_guided`. The Kaggle Resume Dataset is maintained separately for resume-category classification, text-preprocessing, and exploratory skill-extraction experiments. It is not a resume-job matching dataset and does not provide verified matching labels.

Synthetic records are fictional, contain no real personal identifiers, and use the annotation source `synthetic_rule_guided`. They must not be presented as human-labeled or real-world evidence.

The Kaggle page lists the dataset as CC0 Public Domain and says the resumes were scraped from LiveCareer. Do not assume that each record is a verified applicant submission. The downloaded files and processed resume text may contain personal information: they are excluded from Git, must remain local/private, and should only be used consistently with the source license and applicable privacy rules. Dataset metadata and aggregate quality statistics are stored separately from resume text.

## Directories

- `raw/`: place approved downloaded files here.
- `interim/`: intermediate cleaned files.
- `processed/`: generated CSV datasets and split files.
- `metadata/`: source metadata and skill taxonomy.
- `external/`: locally cached external sources.

## Generated Schemas

### Resume

`resume_id`, `resume_text`, `skills`, `education`, `experience`, `projects`, `certifications`, `job_category`, `experience_years`

### Job

`job_id`, `job_title`, `company_name`, `job_description`, `required_skills`, `preferred_skills`, `experience_required`, `education_required`, `job_category`

### Matching

`pair_id`, `resume_id`, `job_id`, `resume_text`, `job_description`, `relevance_label`, `relevance_score`, `annotation_source`, plus prepared features

## Relevance Labels

- `0`: Not Relevant
- `1`: Partially Relevant
- `2`: Relevant
- `3`: Highly Relevant

Synthetic pairs are created with deliberate skill/category relationships. The labels are not real human judgments and must not be used as a performance benchmark.

## Kaggle Resume Category Dataset

Download and prepare the dataset with KaggleHub:

```powershell
python scripts/import_kaggle_resumes.py --download
```

The command preserves the downloaded files under `raw/kaggle_resumes/`, refuses to overwrite an existing raw copy, and writes cleaned/interim data and stratified classification splits beneath their dedicated `kaggle_resumes/` directories. To rerun preparation from an existing raw copy, omit `--download`; use `--overwrite-processed` only when intentionally replacing generated outputs.

The source schema is `ID`, `Resume_str`, `Resume_html`, and `Category`. The pipeline keeps the original category, uses `Resume_html` only when plain text is empty, normalizes whitespace and HTML, excludes empty/short records and duplicate resume text, and applies the existing skill taxonomy for experiments. Train/validation/test splits are deterministic and stratified by category. This is classification preparation only; no matching labels are created.

Raw resumes, cleaned text, and processed text are private local data. Do not stage or commit the ignored raw, interim, or processed dataset directories. Aggregate quality metrics are recorded in `metadata/kaggle_resume_quality.json`; see the repository-level `reports/kaggle_resume_dataset_integration.md` for observed source files and limitations. Neither report contains resume text or identifiers.

To train the separate occupational-category classifier after preparation:

```powershell
python scripts/train_kaggle_resume_classifier.py
```

This writes a local, Git-ignored model at `models/saved/kaggle_resume_classifier.joblib`, aggregate metrics under `models/metadata/`, and an evaluation report under the repository-level `reports/`. It does not retrain the synthetic resume-job matching models or make hiring recommendations.
