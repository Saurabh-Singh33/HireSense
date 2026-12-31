import pandas as pd


VALID_LABELS = {0, 1, 2, 3}


def validate_resume_dataset(df: pd.DataFrame) -> dict:
    required = {"resume_id", "resume_text", "job_category"}
    missing_columns = sorted(required - set(df.columns))
    duplicate_ids = int(df["resume_id"].duplicated().sum()) if "resume_id" in df else 0
    empty_text = int(df["resume_text"].isna().sum() + df["resume_text"].fillna("").astype(str).str.strip().eq("").sum()) if "resume_text" in df else len(df)
    invalid_categories = int(df["job_category"].isna().sum()) if "job_category" in df else len(df)
    invalid = empty_text + duplicate_ids + invalid_categories + len(missing_columns)
    return {"dataset_type": "resume", "total": len(df), "valid": max(0, len(df) - invalid), "invalid": invalid, "missing_columns": missing_columns, "duplicate_ids": duplicate_ids, "empty_text": empty_text, "missing_categories": invalid_categories}


def validate_job_dataset(df: pd.DataFrame) -> dict:
    required = {"job_id", "job_title", "job_description", "job_category"}
    missing_columns = sorted(required - set(df.columns))
    duplicate_ids = int(df["job_id"].duplicated().sum()) if "job_id" in df else 0
    empty_text = int(df["job_description"].isna().sum() + df["job_description"].fillna("").astype(str).str.strip().eq("").sum()) if "job_description" in df else len(df)
    invalid_categories = int(df["job_category"].isna().sum()) if "job_category" in df else len(df)
    invalid = empty_text + duplicate_ids + invalid_categories + len(missing_columns)
    return {"dataset_type": "job", "total": len(df), "valid": max(0, len(df) - invalid), "invalid": invalid, "missing_columns": missing_columns, "duplicate_ids": duplicate_ids, "empty_descriptions": empty_text, "missing_categories": invalid_categories}


def validate_matching_dataset(df: pd.DataFrame) -> dict:
    required = {"pair_id", "resume_id", "job_id", "resume_text", "job_description", "relevance_label", "annotation_source"}
    missing_columns = sorted(required - set(df.columns))
    duplicate_pairs = int(df.duplicated(subset=["resume_id", "job_id"]).sum()) if {"resume_id", "job_id"}.issubset(df.columns) else len(df)
    duplicate_pair_ids = int(df["pair_id"].duplicated().sum()) if "pair_id" in df else 0
    empty_resumes = int(df["resume_text"].isna().sum() + df["resume_text"].fillna("").astype(str).str.strip().eq("").sum()) if "resume_text" in df else len(df)
    empty_jobs = int(df["job_description"].isna().sum() + df["job_description"].fillna("").astype(str).str.strip().eq("").sum()) if "job_description" in df else len(df)
    invalid_labels = int((~df["relevance_label"].isin(VALID_LABELS)).sum()) if "relevance_label" in df else len(df)
    invalid = duplicate_pairs + duplicate_pair_ids + empty_resumes + empty_jobs + invalid_labels + len(missing_columns)
    return {
        "dataset_type": "matching",
        "total": len(df),
        "valid": max(0, len(df) - invalid),
        "invalid": invalid,
        "missing_columns": missing_columns,
        "duplicate_resume_job_pairs": duplicate_pairs,
        "duplicate_pair_ids": duplicate_pair_ids,
        "empty_resumes": empty_resumes,
        "empty_job_descriptions": empty_jobs,
        "invalid_labels": invalid_labels
    }
