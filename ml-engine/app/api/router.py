from fastapi import APIRouter

from app.api.routes.health import router as health_router
from app.api.routes.resume_routes import router as resume_router
from app.api.routes.match_routes import router as match_router

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(resume_router)
api_router.include_router(match_router)
