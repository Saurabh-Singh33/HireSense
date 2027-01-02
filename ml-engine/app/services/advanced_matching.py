import re
from functools import lru_cache
from pathlib import Path

import joblib
import json
from sklearn.metrics.pairwise import cosine_similarity

from preprocessing.skill_normalizer import SkillNormalizer


ROOT = Path(__file__).resolve().parents[2]
WEIGHTS = {
    "skills": 0.35,
    "experience": 0.20,
    "semantic": 0.20,
    "education": 0.10,
    "projects": 0.10,
    "certifications": 0.05,
}
SCORING_VERSION = "phase6-weighted-v1"


@lru_cache(maxsize=1)
def _load_tfidf_vectorizer():
    tfidf_path = ROOT / "models" / "saved" / "tfidf_baseline.joblib"
    if not tfidf_path.exists():
        raise FileNotFoundError("The TF-IDF model artifact is unavailable.")
    return joblib.load(tfidf_path)


def _section(text: str, names: tuple[str, ...]) -> str:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    headings = tuple(name.lower() for name in names)
    all_heading_names = (
        "skills", "technical skills", "education", "experience", "work experience",
        "projects", "certifications", "preferred", "requirements", "responsibilities"
    )
    start = None
    for index, line in enumerate(lines):
        compact = re.sub(r"[^a-z ]", "", line.lower()).strip()
        if compact in headings:
            start = index + 1
            break
    if start is None:
        return ""
    collected = []
    for line in lines[start:]:
        compact = re.sub(r"[^a-z ]", "", line.lower()).strip()
        if compact in all_heading_names:
            break
        collected.append(line)
    return "\n".join(collected).strip()


def _extract_job_skills(job_text: str, normalizer: SkillNormalizer) -> tuple[list[str], list[str]]:
    preferred_text = _section(job_text, ("preferred", "preferred skills", "nice to have"))
    preferred_match = re.search(
        r"(?is)\b(?:preferred|preferred\s+skills|nice\s+to\s+have)\s*[:\-]\s*(.*?)(?=\b(?:requirements|required|required\s+skills|responsibilities)\b|$)",
        job_text
    )
    if preferred_match:
        preferred_text = preferred_match.group(1)

    required_match = re.search(
        r"(?is)\b(?:requirements?|required\s+skills)\s*[:\-]\s*(.*?)(?=\b(?:preferred|preferred\s+skills|nice\s+to\s+have|responsibilities)\b|$)",
        job_text
    )
    required_text = required_match.group(1) if required_match else job_text
    if preferred_match:
        required_text = re.sub(
            r"(?is)\b(?:preferred|preferred\s+skills|nice\s+to\s+have)\s*[:\-].*$",
            "",
            required_text
        )
    for heading in ("required", "requirements", "required skills"):
        section = _section(job_text, (heading,))
        if section:
            required_text = section
            break
    required = normalizer.extract(required_text)
    preferred = normalizer.extract(preferred_text)
    return required, preferred


def _cosine(a: str, b: str, vectorizer) -> float:
    if not a.strip() or not b.strip():
        return 0.0
    vectors = vectorizer.transform([a, b])
    return max(0.0, min(1.0, float(cosine_similarity(vectors[0], vectors[1])[0][0])))


def analyze_resume_job(resume_text: str, job_description: str) -> dict:
    resume_text = (resume_text or "").strip()
    job_description = (job_description or "").strip()
    if not resume_text or not job_description:
        raise ValueError("Resume text and job description are required.")

    normalizer = SkillNormalizer()
    required_skills, preferred_skills = _extract_job_skills(job_description, normalizer)
    resume_skills = set(normalizer.extract(resume_text))
    required = set(required_skills)
    preferred = set(preferred_skills)

    matched = sorted(resume_skills & required)
    missing_required = sorted(required - resume_skills)
    missing_preferred = sorted(preferred - resume_skills)
    matched_preferred = sorted(resume_skills & preferred)

    partial = []
    related_groups = {
        "Java": {"Java"},
        "JavaScript": {"TypeScript", "React"},
        "Python": {"Pandas", "NumPy"},
        "React": {"JavaScript", "Vue.js"},
        "Node.js": {"JavaScript", "Express.js"},
        "MongoDB": {"SQL", "PostgreSQL"},
        "AWS": {"Azure", "Google Cloud"},
    }
    for skill in missing_required:
        related = related_groups.get(skill, set())
        if related & resume_skills:
            partial.append(skill)

    skill_score = None
    if required:
        skill_score = (len(matched) / len(required)) * 100
    preferred_bonus = (len(matched_preferred) / len(preferred) * 100) if preferred else None
    if skill_score is not None and preferred_bonus is not None:
        skill_score = skill_score * 0.85 + preferred_bonus * 0.15

    vectorizer = _load_tfidf_vectorizer()
    semantic_score = _cosine(resume_text, job_description, vectorizer) * 100

    experience_text = _section(resume_text, ("experience", "work experience"))
    project_text = _section(resume_text, ("projects", "academic projects", "personal projects"))
    education_text = _section(resume_text, ("education", "academic background"))
    certification_text = _section(resume_text, ("certifications", "certificates", "licenses"))

    experience_score = _cosine(experience_text, job_description, vectorizer) * 100 if experience_text else None
    project_score = _cosine(project_text, job_description, vectorizer) * 100 if project_text else None
    education_score = _cosine(education_text, job_description, vectorizer) * 100 if education_text else None
    certification_score = _cosine(certification_text, job_description, vectorizer) * 100 if certification_text else None

    relevant_experience = []
    if experience_text:
        overlap = resume_skills & set(normalizer.extract(job_description))
        if overlap:
            relevant_experience.append(
                "Resume experience mentions overlap with job requirements: " + ", ".join(sorted(overlap))
            )
    relevant_projects = []
    if project_text:
        overlap = resume_skills & set(normalizer.extract(job_description))
        if overlap:
            relevant_projects.append(
                "Project information mentions overlap with job requirements: " + ", ".join(sorted(overlap))
            )

    component_scores = {
        "skills": round(skill_score, 2) if skill_score is not None else None,
        "experience": round(experience_score, 2) if experience_score is not None else None,
        "semantic": round(semantic_score, 2),
        "education": round(education_score, 2) if education_text else None,
        "projects": round(project_score, 2) if project_text else None,
        "certifications": round(certification_score, 2) if certification_text else None,
    }
    availability = {
        "skills": "Evaluated" if required else "No identifiable required skills in the job description",
        "experience": "Evaluated" if experience_text else "Resume experience section not identifiable",
        "semantic": "Evaluated using TF-IDF cosine similarity",
        "education": "Evaluated" if education_text else "Resume education section not identifiable",
        "projects": "Evaluated" if project_text else "Resume projects section not identifiable",
        "certifications": "Evaluated" if certification_text else "Resume certifications section not identifiable",
    }

    evaluated = [
        (WEIGHTS[name], component_scores[name])
        for name in WEIGHTS
        if component_scores[name] is not None
    ]
    if evaluated:
        overall = sum(weight * score for weight, score in evaluated) / sum(weight for weight, _ in evaluated)
    else:
        overall = 0.0

    explanations = []
    if matched:
        explanations.append("Matched required skills: " + ", ".join(matched) + ".")
    if missing_required:
        explanations.append("Missing required skills: " + ", ".join(missing_required) + ".")
    if relevant_experience:
        explanations.extend(relevant_experience)
    if relevant_projects:
        explanations.extend(relevant_projects)
    if not explanations:
        explanations.append("No clear skill or section overlap could be identified.")

    recommendations = [
        f"Document verified experience or learning evidence for {skill}." for skill in missing_required[:5]
    ]
    if missing_preferred:
        recommendations.append(
            "Consider preferred skills: " + ", ".join(missing_preferred[:5]) + "."
        )

    metadata_path = ROOT / "models" / "metadata" / "training_metadata.json"
    metadata = json.loads(metadata_path.read_text(encoding="utf-8")) if metadata_path.exists() else {}

    return {
        "success": True,
        "overallScore": round(overall, 2),
        "componentScores": component_scores,
        "componentAvailability": availability,
        "matchedSkills": matched,
        "missingRequiredSkills": missing_required,
        "missingPreferredSkills": missing_preferred,
        "partiallyMatchedSkills": partial,
        "relevantProjects": relevant_projects,
        "relevantExperience": relevant_experience,
        "explanations": explanations,
        "recommendations": recommendations,
        "modelVersion": metadata.get("model_version", "phase5-logistic-tfidf-v1"),
        "scoringVersion": SCORING_VERSION,
    }
