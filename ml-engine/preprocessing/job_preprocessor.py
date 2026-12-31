from .skill_normalizer import SkillNormalizer
from .text_cleaner import clean_text, normalize_for_matching


def preprocess_job(record: dict, normalizer: SkillNormalizer | None = None) -> dict:
    normalizer = normalizer or SkillNormalizer()
    output = dict(record)
    output["original_job_description"] = str(record.get("job_description", "") or "")
    output["job_description"] = clean_text(record.get("job_description"))
    output["job_description_clean"] = normalize_for_matching(output["job_description"])
    output["required_skills"] = normalizer.normalize_many(record.get("required_skills"))
    output["preferred_skills"] = normalizer.normalize_many(record.get("preferred_skills"))
    return output
