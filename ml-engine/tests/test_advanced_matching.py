import pytest

from app.services.advanced_matching import analyze_resume_job


def test_exact_skill_matching():
    result = analyze_resume_job(
        "Skills\nReact\nNode.js\nMongoDB",
        "Requirements\nReact\nNode.js\nMongoDB\nDocker\nAWS"
    )
    assert "React" in result["matchedSkills"]
    assert "Docker" in result["missingRequiredSkills"]
    assert "JavaScript" not in result["matchedSkills"]


def test_aliases_normalize_skill_names():
    result = analyze_resume_job(
        "Skills\nReactJS\nNode\nMongo DB",
        "Requirements\nReact\nNode.js\nMongoDB"
    )
    assert set(result["matchedSkills"]) >= {"React", "Node.js", "MongoDB"}


def test_empty_inputs_are_rejected():
    with pytest.raises(ValueError):
        analyze_resume_job("", "Python developer")
    with pytest.raises(ValueError):
        analyze_resume_job("Python developer", "")


def test_inline_required_and_preferred_sections_remain_separate():
    result = analyze_resume_job(
        "Skills\nReact\nNode.js\nMongoDB",
        "Requirements: React, Node.js, MongoDB, Docker, AWS. Preferred: Communication, Kubernetes."
    )
    assert "Communication" in result["missingPreferredSkills"]
    assert "Docker" in result["missingRequiredSkills"]
    assert "AWS" in result["missingRequiredSkills"]
    assert "Communication" not in result["missingRequiredSkills"]


def test_component_scores_are_normalized():
    result = analyze_resume_job(
        "Education\nB.Sc. Computer Science\nExperience\nPython data analyst\nProjects\nSQL dashboard\nCertifications\nPython certification",
        "Requirements\nPython\nSQL\nDocker"
    )
    assert 0 <= result["overallScore"] <= 100
    for score in result["componentScores"].values():
        assert score is None or 0 <= score <= 100


def test_tfidf_artifact_is_loaded_once_per_process(monkeypatch):
    from app.services import advanced_matching

    advanced_matching._load_tfidf_vectorizer.cache_clear()
    original_load = advanced_matching.joblib.load
    calls = []

    def counted_load(path):
        calls.append(path)
        return original_load(path)

    monkeypatch.setattr(advanced_matching.joblib, "load", counted_load)
    analyze_resume_job("Skills\nPython", "Requirements\nPython")
    analyze_resume_job("Skills\nReact", "Requirements\nReact")
    assert len(calls) == 1
    advanced_matching._load_tfidf_vectorizer.cache_clear()
