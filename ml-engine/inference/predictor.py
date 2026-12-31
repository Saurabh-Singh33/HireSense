import json
from pathlib import Path

import joblib
from sklearn.metrics.pairwise import cosine_similarity

from preprocessing.skill_normalizer import SkillNormalizer


ROOT = Path(__file__).resolve().parents[1]
MODELS = ROOT / "models" / "saved"
METADATA = ROOT / "models" / "metadata"


class MatchPredictor:
    def __init__(self):
        tfidf_path = MODELS / "tfidf_baseline.joblib"
        logistic_path = MODELS / "logistic_regression.joblib"
        if not tfidf_path.exists() or not logistic_path.exists():
            raise FileNotFoundError("Trained Phase 5 model artifacts are unavailable.")
        self.tfidf = joblib.load(tfidf_path)
        self.logistic = joblib.load(logistic_path)
        self.normalizer = SkillNormalizer()
        metadata_path = METADATA / "training_metadata.json"
        self.metadata = json.loads(metadata_path.read_text(encoding="utf-8")) if metadata_path.exists() else {}

    def predict(self, resume_text: str, job_description: str) -> dict:
        resume_text = (resume_text or "").strip()
        job_description = (job_description or "").strip()
        if not resume_text or not job_description:
            raise ValueError("Resume text and job description are required.")

        combined = "Resume: " + resume_text + " Job: " + job_description
        vectors = self.tfidf.transform([combined])
        resume_vector = self.tfidf.transform(["Resume: " + resume_text])
        job_vector = self.tfidf.transform(["Job: " + job_description])
        similarity = float(cosine_similarity(resume_vector, job_vector)[0][0])
        similarity = max(0.0, min(1.0, similarity))

        features = {
            "combined_text": combined,
            "resume_word_count": len(resume_text.split()),
            "job_description_word_count": len(job_description.split()),
        }
        resume_skills = set(self.normalizer.extract(resume_text))
        job_skills = set(self.normalizer.extract(job_description))
        features.update({
            "resume_skill_count": len(resume_skills),
            "required_skill_count": len(job_skills),
            "preferred_skill_count": 0,
            "matching_required_skill_count": len(resume_skills & job_skills),
            "matching_preferred_skill_count": 0,
        })

        import pandas as pd
        frame = pd.DataFrame([features])
        predicted_label = int(self.logistic.predict(frame)[0])
        probabilities = self.logistic.predict_proba(frame)[0]
        classes = [int(value) for value in self.logistic.classes_]
        class_probabilities = {str(label): float(prob) for label, prob in zip(classes, probabilities)}

        missing = sorted(job_skills - resume_skills)
        matching = sorted(resume_skills & job_skills)
        recommendations = [
            f"Consider adding documented experience with {skill}." for skill in missing[:5]
        ]

        return {
            "success": True,
            "model_version": self.metadata.get("model_version", "phase5-logistic-tfidf-v1"),
            "match_score": round(similarity * 100, 2),
            "matching_skills": matching,
            "missing_skills": missing,
            "recommendations": recommendations,
            "explanation": {
                "score_type": "TF-IDF cosine similarity",
                "similarity_score": round(similarity, 6),
                "predicted_relevance_label": predicted_label,
                "class_probabilities": class_probabilities,
                "label_note": "Probabilities are synthetic-dataset model outputs, not real-world calibrated hiring probabilities.",
                "synthetic_benchmark": True,
            },
        }
