from pydantic import BaseModel, Field


class AdvancedMatchRequest(BaseModel):
    resume_text: str = Field(min_length=1, max_length=50000)
    job_description: str = Field(min_length=1, max_length=50000)


class AdvancedMatchResponse(BaseModel):
    success: bool
    overallScore: float
    componentScores: dict[str, float | None]
    componentAvailability: dict[str, str]
    matchedSkills: list[str]
    missingRequiredSkills: list[str]
    missingPreferredSkills: list[str]
    partiallyMatchedSkills: list[str]
    relevantProjects: list[str]
    relevantExperience: list[str]
    explanations: list[str]
    recommendations: list[str]
    modelVersion: str
    scoringVersion: str
