from preprocessing.skill_normalizer import SkillNormalizer


def test_normalizes_aliases():
    normalizer = SkillNormalizer()
    assert normalizer.normalize("ReactJS") == "React"
    assert normalizer.normalize("Node") == "Node.js"
    assert normalizer.normalize("Mongo DB") == "MongoDB"
    assert normalizer.normalize("ML") == "Machine Learning"


def test_extract_uses_many_spelling_aliases():
    normalizer = SkillNormalizer()
    extracted = normalizer.extract("Built with JS, NodeJS and Mongo DB")
    assert "JavaScript" in extracted
    assert "Node.js" in extracted
    assert "MongoDB" in extracted
