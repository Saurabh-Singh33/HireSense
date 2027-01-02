from fastapi import APIRouter, Header, HTTPException

from app.api.security import require_internal_service_key
from app.schemas.match_schema import MatchRequest, MatchResponse
from inference.predictor import MatchPredictor

router = APIRouter(tags=["analysis"])
predictor: MatchPredictor | None = None


def get_predictor() -> MatchPredictor:
    global predictor
    if predictor is None:
        try:
            predictor = MatchPredictor()
        except FileNotFoundError as error:
            raise HTTPException(status_code=503, detail={"message": "The selected model is not available."}) from error
    return predictor


@router.post("/analyze-match", response_model=MatchResponse)
async def analyze_match(
    request: MatchRequest,
    x_internal_service_key: str | None = Header(default=None, alias="X-Internal-Service-Key"),
) -> MatchResponse:
    require_internal_service_key(x_internal_service_key)
    try:
        result = get_predictor().predict(request.resume_text, request.job_description)
        return MatchResponse(**result)
    except ValueError as error:
        raise HTTPException(status_code=400, detail={"message": str(error)}) from error
    except Exception as error:
        raise HTTPException(status_code=500, detail={"message": "Resume analysis could not be completed."}) from error
