from fastapi import APIRouter, Header, HTTPException

from app.api.security import require_internal_service_key
from app.schemas.matching_schema import AdvancedMatchRequest, AdvancedMatchResponse
from app.services.advanced_matching import analyze_resume_job

router = APIRouter(tags=["matching"])


@router.post("/api/matching/analyze", response_model=AdvancedMatchResponse)
@router.post("/matching/analyze", response_model=AdvancedMatchResponse)
async def analyze_matching(
    request: AdvancedMatchRequest,
    x_internal_service_key: str | None = Header(default=None, alias="X-Internal-Service-Key"),
) -> AdvancedMatchResponse:
    require_internal_service_key(x_internal_service_key)
    try:
        return AdvancedMatchResponse(**analyze_resume_job(request.resume_text, request.job_description))
    except ValueError as error:
        raise HTTPException(status_code=400, detail={"message": str(error)}) from error
    except FileNotFoundError:
        raise HTTPException(status_code=503, detail={"message": "The matching model artifact is unavailable."}) from None
    except Exception:
        raise HTTPException(status_code=500, detail={"message": "Advanced matching could not be completed."}) from None
