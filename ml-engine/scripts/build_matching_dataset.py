import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pandas as pd

from preprocessing.feature_extractor import extract_features
from preprocessing.job_preprocessor import preprocess_job
from preprocessing.resume_preprocessor import preprocess_resume
from preprocessing.skill_normalizer import SkillNormalizer


ROOT = Path(__file__).resolve().parents[1]
PROCESSED = ROOT / "datasets" / "processed"


RESUME_ROLES = [
    ("Software Engineer", "JavaScript", "React", "Node.js", "MongoDB"),
    ("Data Scientist", "Python", "Pandas", "Scikit-learn", "Statistics"),
    ("Cloud Engineer", "AWS", "Docker", "Kubernetes", "Linux"),
    ("Backend Developer", "Java", "Spring Boot", "PostgreSQL", "Docker"),
    ("Frontend Developer", "TypeScript", "React", "Vue.js", "JavaScript"),
]


def build_synthetic_datasets(count_per_role: int = 6) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    normalizer = SkillNormalizer()
    resumes = []
    jobs = []
    pairs = []

    for role_index, (role, *skills) in enumerate(RESUME_ROLES):
        category = role
        for sample_index in range(count_per_role):
            resume_id = f"SYN-R-{role_index + 1:02d}-{sample_index + 1:02d}"
            resume_text = (
                f"Synthetic Candidate Profile\nTarget Role: {role}\nSkills: {', '.join(skills)}\n"
                f"Education: Bachelor of Science in Computer Science\n"
                f"Experience: {2 + sample_index} years in {role.lower()} work\n"
                f"Projects: Built fictional portfolio projects using {', '.join(skills[:3])}\n"
                f"Certifications: Synthetic training certification"
            )
            resumes.append(preprocess_resume({
                "resume_id": resume_id,
                "resume_text": resume_text,
                "skills": skills,
                "education": "Bachelor of Science in Computer Science",
                "experience": f"{2 + sample_index} years",
                "projects": f"Fictional projects using {', '.join(skills[:3])}",
                "certifications": "Synthetic training certification",
                "job_category": category,
                "experience_years": 2 + sample_index,
            }, normalizer))

            job_id = f"SYN-J-{role_index + 1:02d}"
            job_description = (
                f"We seek a fictional {role} with experience in {', '.join(skills)}.\n"
                f"Required Skills: {', '.join(skills)}\n"
                f"Preferred Skills: Communication, Git\n"
                f"Education: Bachelor degree in Computer Science or related field"
            )
            jobs.append(preprocess_job({
                "job_id": job_id,
                "job_title": role,
                "company_name": "Fictional Company",
                "job_description": job_description,
                "required_skills": skills,
                "preferred_skills": ["Communication", "Git"],
                "experience_required": f"{1 + sample_index % 3} years",
                "education_required": "Bachelor degree",
                "job_category": category,
                "annotation_source": "synthetic_rule_guided",
            }, normalizer))

    resume_frame = pd.DataFrame(resumes)
    job_frame = pd.DataFrame(jobs).drop_duplicates(subset=["job_id"])

    jobs_by_category = {row["job_category"]: row for row in job_frame.to_dict("records")}
    for resume in resumes:
        exact_job = jobs_by_category[resume["job_category"]]
        exact = extract_features(resume, exact_job)
        pairs.append({
            "pair_id": f"SYN-P-{resume['resume_id']}-{exact_job['job_id']}",
            "resume_id": resume["resume_id"],
            "job_id": exact_job["job_id"],
            "resume_text": resume["resume_text"],
            "job_description": exact_job["job_description"],
            "relevance_label": 3 if exact["matching_required_skill_count"] >= len(exact_job["required_skills"]) else 2,
            "relevance_score": None,
            "annotation_source": "synthetic_rule_guided",
            **exact,
        })

        categories = [category for category in jobs_by_category if category != resume["job_category"]]
        mismatched_category = categories[(int(resume["resume_id"][-2:]) - 1) % len(categories)]
        mismatched_job = jobs_by_category[mismatched_category]
        mismatched = extract_features(resume, mismatched_job)
        pairs.append({
            "pair_id": f"SYN-P-{resume['resume_id']}-{mismatched_job['job_id']}",
            "resume_id": resume["resume_id"],
            "job_id": mismatched_job["job_id"],
            "resume_text": resume["resume_text"],
            "job_description": mismatched_job["job_description"],
            "relevance_label": 0 if mismatched["matching_required_skill_count"] == 0 else 1,
            "relevance_score": None,
            "annotation_source": "synthetic_rule_guided",
            **mismatched,
        })

    matching_frame = pd.DataFrame(pairs).drop_duplicates(subset=["resume_id", "job_id"])
    return resume_frame, job_frame, matching_frame


def main() -> None:
    PROCESSED.mkdir(parents=True, exist_ok=True)
    resumes, jobs, matching = build_synthetic_datasets()
    resumes.to_csv(PROCESSED / "resume_dataset.csv", index=False)
    jobs.to_csv(PROCESSED / "job_dataset.csv", index=False)
    matching.to_csv(PROCESSED / "resume_job_matching_dataset.csv", index=False)
    print(json.dumps({
        "synthetic": True,
        "resume_records": len(resumes),
        "job_records": len(jobs),
        "matching_records": len(matching),
        "outputs": [str(PROCESSED / name) for name in ("resume_dataset.csv", "job_dataset.csv", "resume_job_matching_dataset.csv")]
    }, indent=2))


if __name__ == "__main__":
    main()
