from .skill_normalizer import SkillNormalizer


def extract_features(resume: dict, job: dict) -> dict:
    normalizer = SkillNormalizer()
    resume_skills = set(normalizer.normalize_many(resume.get("skills")))
    required_skills = set(normalizer.normalize_many(job.get("required_skills")))
    preferred_skills = set(normalizer.normalize_many(job.get("preferred_skills")))
    resume_text = str(resume.get("resume_text", "") or "")
    job_text = str(job.get("job_description", "") or "")
    return {
        "resume_word_count": len(resume_text.split()),
        "job_description_word_count": len(job_text.split()),
        "resume_skill_count": len(resume_skills),
        "required_skill_count": len(required_skills),
        "preferred_skill_count": len(preferred_skills),
        "matching_required_skill_count": len(resume_skills & required_skills),
        "matching_preferred_skill_count": len(resume_skills & preferred_skills),
        "job_category": job.get("job_category"),
        "resume_category": resume.get("job_category"),
    }
