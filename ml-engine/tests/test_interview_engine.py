import pytest
from pydantic import ValidationError
from fastapi.testclient import TestClient

from app.main import app
from app.schemas.interview_schema import AnswerEvaluationRequest, QuestionGenerationRequest
from app.services.interview_answer_evaluator import evaluate_answer
from app.services.interview_question_generator import generate_questions

client = TestClient(app)


def build_request(**overrides):
    values = {
        "targetRole": "Frontend Developer",
        "experienceLevel": "entry",
        "difficulty": "beginner",
        "interviewType": "technical",
        "questionCount": 6,
        "profile": {
            "skills": ["React", "JavaScript"],
            "projects": "Built a task planner with React and local storage.",
            "experience": "",
            "education": "",
            "certifications": "",
            "resumeText": "Built a task planner using React and JavaScript."
        },
        "jobDescription": "Build accessible user interfaces using React."
    }
    values.update(overrides)
    return QuestionGenerationRequest(**values)


def test_generation_uses_real_skills_and_role_without_unlisted_technology():
    response = generate_questions(build_request())
    prompts = " ".join(question.prompt for question in response.questions).lower()

    assert len(response.questions) == 6
    assert "frontend developer" in prompts
    assert "react" in prompts or "javascript" in prompts
    assert "django" not in prompts
    assert response.provider == "rule_based_fallback"


def test_project_questions_reference_candidate_project():
    request = build_request(interviewType="project", questionCount=3)

    response = generate_questions(request)
    project_questions = [question for question in response.questions if question.category == "project"]

    assert project_questions
    assert any("task planner" in question.prompt.lower() for question in project_questions)


def test_empty_profile_uses_generic_role_questions_without_invented_tools():
    request = build_request(
        profile={
            "skills": [],
            "projects": "",
            "experience": "",
            "education": "",
            "certifications": "",
            "resumeText": ""
        },
        interviewType="technical",
        questionCount=3,
        jobDescription=""
    )

    response = generate_questions(request)
    prompts = " ".join(question.prompt for question in response.questions).lower()

    assert len(response.questions) == 3
    assert "frontend developer" in prompts
    assert "react" not in prompts


def test_generation_rejects_out_of_range_question_count():
    with pytest.raises(ValidationError):
        build_request(questionCount=2)


def test_answer_evaluation_returns_rubric_and_disclaimer():
    request = AnswerEvaluationRequest(
        question={
            "id": "q-1",
            "prompt": "How did you use React in the task planner project?",
            "category": "project",
            "referenceConcepts": ["React", "task planner"]
        },
        answer="In my task planner project, I used React components to separate the task list and form. I kept the UI state in the parent and updated it after each action. I would improve it by adding tests and measuring accessibility.",
        interviewType="project"
    )

    result = evaluate_answer(request)

    assert 0 <= result.score <= 100
    assert set(result.dimensions.model_dump()) == {
        "technicalCorrectness", "relevance", "clarity", "completeness", "practicalReasoning"
    }
    assert result.evaluationMode == "rule_based_fallback"
    assert result.disclaimer
    assert result.strengths
    assert result.suggestedImprovements


def test_irrelevant_answer_scores_below_relevant_answer():
    request = AnswerEvaluationRequest(
        question={
            "id": "q-1",
            "prompt": "Describe how you designed the task planner project.",
            "category": "project",
            "referenceConcepts": ["task planner", "design"]
        },
        answer="My favorite food is pasta and I enjoy watching movies.",
        interviewType="project"
    )

    result = evaluate_answer(request)

    assert result.dimensions.relevance < 40
    assert result.score < 55


def test_empty_answer_is_rejected():
    with pytest.raises(ValidationError):
        AnswerEvaluationRequest(
            question={"prompt": "Tell me about your project.", "category": "project"},
            answer="   ",
            interviewType="project"
        )


def test_question_generation_endpoint_validates_and_labels_fallback(monkeypatch):
    monkeypatch.delenv("ML_INTERNAL_SERVICE_KEY", raising=False)

    response = client.post("/interviews/generate-questions", json=build_request().model_dump())

    assert response.status_code == 200
    assert response.json()["provider"] == "rule_based_fallback"
    assert len(response.json()["questions"]) == 6


def test_interview_endpoints_enforce_internal_key_when_configured(monkeypatch):
    monkeypatch.setenv("ML_INTERNAL_SERVICE_KEY", "local-test-key")
    payload = build_request(questionCount=3).model_dump()

    denied = client.post("/interviews/generate-questions", json=payload)
    allowed = client.post(
        "/interviews/generate-questions",
        json=payload,
        headers={"X-Internal-Service-Key": "local-test-key"}
    )

    assert denied.status_code == 403
    assert allowed.status_code == 200


def test_evaluation_endpoint_rejects_empty_answers(monkeypatch):
    monkeypatch.delenv("ML_INTERNAL_SERVICE_KEY", raising=False)

    response = client.post(
        "/interviews/evaluate-answer",
        json={
            "question": {
                "id": "q-1",
                "category": "project",
                "prompt": "Describe your project contribution.",
                "referenceConcepts": []
            },
            "answer": "  ",
            "interviewType": "project"
        }
    )

    assert response.status_code == 422
