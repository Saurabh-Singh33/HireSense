from fastapi import APIRouter, Header, HTTPException

from app.api.security import require_internal_service_key
from app.schemas.interview_schema import (
    AnswerEvaluationRequest,
    AnswerEvaluationResponse,
    QuestionGenerationRequest,
    QuestionGenerationResponse,
)
from app.services.interview_answer_evaluator import evaluate_answer
from app.services.interview_question_generator import generate_questions

router = APIRouter(prefix="/interviews", tags=["interviews"])


@router.post("/generate-questions", response_model=QuestionGenerationResponse)
async def generate_interview_questions(
    request: QuestionGenerationRequest,
    x_internal_service_key: str | None = Header(default=None, alias="X-Internal-Service-Key"),
) -> QuestionGenerationResponse:
    require_internal_service_key(x_internal_service_key)
    return generate_questions(request)


@router.post("/evaluate-answer", response_model=AnswerEvaluationResponse)
async def evaluate_interview_answer(
    request: AnswerEvaluationRequest,
    x_internal_service_key: str | None = Header(default=None, alias="X-Internal-Service-Key"),
) -> AnswerEvaluationResponse:
    require_internal_service_key(x_internal_service_key)
    return evaluate_answer(request)
