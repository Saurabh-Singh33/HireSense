from .skill_normalizer import SkillNormalizer
from .text_cleaner import clean_text, normalize_for_matching


SECTION_HEADINGS = ("education", "experience", "work experience", "projects", "certifications", "skills")


def extract_section(text: str, heading: str) -> str:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    heading_key = heading.lower()
    start = None
    normalized_headings = {name for name in SECTION_HEADINGS}
    for index, line in enumerate(lines):
        if line.lower().strip(" :#-*").startswith(heading_key):
            start = index + 1
            break
    if start is None:
        return ""
    collected = []
    for line in lines[start:]:
        compact = line.lower().strip(" :#-*")
        if any(compact.startswith(name) for name in normalized_headings):
            break
        collected.append(line)
    return clean_text("\n".join(collected))


def preprocess_resume(record: dict, normalizer: SkillNormalizer | None = None) -> dict:
    normalizer = normalizer or SkillNormalizer()
    output = dict(record)
    output["original_resume_text"] = str(record.get("resume_text", "") or "")
    output["resume_text"] = clean_text(record.get("resume_text"))
    output["resume_text_clean"] = normalize_for_matching(output["resume_text"])
    output["skills"] = normalizer.normalize_many(record.get("skills"))
    if not output["skills"]:
        output["skills"] = normalizer.extract(output["resume_text"])
    for field, heading in (
        ("education", "education"),
        ("experience", "experience"),
        ("projects", "projects"),
        ("certifications", "certifications")
    ):
        output[field] = clean_text(record.get(field) or extract_section(output["resume_text"], heading))
    return output
