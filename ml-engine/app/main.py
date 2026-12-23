from fastapi import FastAPI

from app.api.router import api_router

app = FastAPI(
    title="HireSense ML Service",
    description="Service foundation for future resume processing and analysis.",
    version="0.1.0",
)

app.include_router(api_router)
