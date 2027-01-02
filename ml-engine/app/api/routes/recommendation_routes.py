from fastapi import APIRouter, Header, HTTPException

from app.api.security import require_internal_service_key
from app.schemas.recommendation_schema import RecommendationRequest, RecommendationResponse
from app.services.recommendation_engine import recommend_jobs

router = APIRouter(tags=["recommendations"])


@router.post("/recommend-jobs", response_model=RecommendationResponse)
async def recommend(
    request: RecommendationRequest,
    x_internal_service_key: str | None = Header(default=None, alias="X-Internal-Service-Key"),
) -> RecommendationResponse:
    require_internal_service_key(x_internal_service_key)
    if not request.resume_text.strip():
        raise HTTPException(status_code=400, detail={"message": "Resume text is required."})
    if not request.jobs:
        return RecommendationResponse(recommendations=[], modelVersion="phase5-logistic-tfidf-v1")
    try:
        result = recommend_jobs(
            request.resume_text,
            [job.model_dump(by_alias=False) for job in request.jobs],
            request.preferences
        )
        return RecommendationResponse(**result)
    except ValueError as error:
        raise HTTPException(status_code=400, detail={"message": str(error)}) from error
    except Exception:
        raise HTTPException(status_code=500, detail={"message": "Job recommendations could not be generated."}) from None
