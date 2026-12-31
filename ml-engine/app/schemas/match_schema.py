from pydantic import BaseModel, Field


class MatchRequest(BaseModel):
    resume_text: str = Field(min_length=1, max_length=50000)
    job_description: str = Field(min_length=1, max_length=50000)


class MatchResponse(BaseModel):
    success: bool
    model_version: str
    match_score: float
    matching_skills: list[str]
    missing_skills: list[str]
    recommendations: list[str]
    explanation: dict
