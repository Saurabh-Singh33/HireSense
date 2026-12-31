import pytest

from inference.predictor import MatchPredictor


def test_inference_rejects_empty_text():
    predictor = MatchPredictor()
    with pytest.raises(ValueError):
        predictor.predict("", "Python developer")


def test_inference_returns_documented_shape():
    predictor = MatchPredictor()
    result = predictor.predict(
        "Python developer with Pandas and SQL experience",
        "We need Python, SQL, Docker and data analysis"
    )
    assert result["success"] is True
    assert 0 <= result["match_score"] <= 100
    assert isinstance(result["matching_skills"], list)
    assert isinstance(result["missing_skills"], list)
    assert result["explanation"]["score_type"] == "TF-IDF cosine similarity"
