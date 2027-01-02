import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router


def validate_production_settings() -> None:
    if os.getenv("APP_ENV", "development").lower() != "production":
        return
    internal_key = os.getenv("ML_INTERNAL_SERVICE_KEY", "")
    if len(internal_key.encode("utf-8")) < 32:
        raise RuntimeError("ML_INTERNAL_SERVICE_KEY must contain at least 32 bytes in production.")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    validate_production_settings()
    yield


production = os.getenv("APP_ENV", "development").lower() == "production"
app = FastAPI(
    title="HireSense ML Service",
    description="Internal resume analysis, matching, recommendation, and interview-practice service.",
    version="0.1.0",
    docs_url=None if production else "/docs",
    redoc_url=None if production else "/redoc",
    openapi_url=None if production else "/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[],
    allow_credentials=False,
    allow_methods=["POST", "GET"],
    allow_headers=["X-Internal-Service-Key", "Content-Type"],
)

app.include_router(api_router)
