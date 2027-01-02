from fastapi import APIRouter

from app.api.routes.health import router as health_router
from app.api.routes.resume_routes import router as resume_router
from app.api.routes.match_routes import router as match_router
from app.api.routes.matching_routes import router as matching_router
from app.api.routes.recommendation_routes import router as recommendation_router
from app.api.routes.interview_routes import router as interview_router

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(resume_router)
api_router.include_router(match_router)
api_router.include_router(matching_router)
api_router.include_router(recommendation_router)
api_router.include_router(interview_router)
