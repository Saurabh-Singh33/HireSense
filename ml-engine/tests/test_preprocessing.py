from preprocessing.text_cleaner import clean_text, normalize_for_matching
from preprocessing.resume_preprocessor import preprocess_resume
from preprocessing.feature_extractor import extract_features


def test_clean_text_preserves_technical_terms():
    text = "  Python   3.12\r\nReact.js  "
    assert clean_text(text) == "Python 3.12\nReact.js"


def test_normalize_for_matching_is_lowercase():
    assert normalize_for_matching("  React.js   MongoDB  ") == "react.js mongodb"


def test_resume_preprocessor_keeps_original_text():
    record = {"resume_id": "R1", "resume_text": "  Skills\nNodeJS, Mongo DB\n", "job_category": "Backend"}
    output = preprocess_resume(record)
    assert output["original_resume_text"] == "  Skills\nNodeJS, Mongo DB\n"
    assert "Node.js" in output["skills"]
    assert "MongoDB" in output["skills"]


def test_feature_extractor_calculates_skill_overlap():
    resume = {"resume_text": "Built REST services", "skills": ["Python", "Pandas"]}
    job = {"job_description": "Python data role", "required_skills": ["Python", "SQL"], "preferred_skills": ["Pandas"]}
    features = extract_features(resume, job)
    assert features["resume_word_count"] == 3
    assert features["required_skill_count"] == 2
    assert features["matching_required_skill_count"] == 1
    assert features["matching_preferred_skill_count"] == 1
