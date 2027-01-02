from app.services.advanced_matching import analyze_resume_job
from preprocessing.skill_normalizer import SkillNormalizer


def recommend_jobs(resume_text: str, jobs: list[dict], preferences: dict | None = None) -> dict:
    preferences = preferences or {}
    normalizer = SkillNormalizer()
    ranked = []

    for job in jobs:
        result = analyze_resume_job(resume_text, job["description"])
        score = float(result["overallScore"])
        reasons = list(result["explanations"][:3])
        concerns = list(result["missingRequiredSkills"][:5])

        preferred_location = str(preferences.get("preferredLocation", "")).strip().lower()
        job_location = str(job.get("location", "")).strip().lower()
        work_arrangement = str(job.get("work_arrangement", "")).strip()
        preferred_arrangement = str(preferences.get("workArrangement", "")).strip()
        employment_type = str(job.get("employment_type", "")).strip()
        preferred_employment = str(preferences.get("employmentType", "")).strip()

        preference_bonus = 0.0
        if preferred_location and preferred_location in job_location:
            preference_bonus += 5.0
            reasons.append("Location preference matches the listing.")
        if preferred_arrangement and preferred_arrangement == work_arrangement:
            preference_bonus += 5.0
            reasons.append("Work-arrangement preference matches.")
        if preferred_employment and preferred_employment == employment_type:
            preference_bonus += 3.0
            reasons.append("Employment-type preference matches.")

        preferred_role = str(preferences.get("preferredRole", "")).strip().lower()
        if preferred_role:
            job_title = str(job.get("title", "")).strip().lower()
            if preferred_role in job_title:
                preference_bonus += 4.0
                reasons.append("Preferred role appears in the job title.")

        final_score = round(min(100.0, score + preference_bonus), 2)
        ranked.append({
            "jobId": job["id"],
            "matchScore": final_score,
            "matchedSkills": result["matchedSkills"],
            "missingRequiredSkills": result["missingRequiredSkills"],
            "missingPreferredSkills": result["missingPreferredSkills"],
            "reasons": reasons,
            "concerns": concerns,
        })

    ranked.sort(key=lambda item: (-item["matchScore"], item["jobId"]))
    return {
        "recommendations": ranked,
        "modelVersion": "phase5-logistic-tfidf-v1",
    }
