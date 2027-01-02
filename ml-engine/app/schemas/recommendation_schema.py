from pydantic import BaseModel, Field


class RecommendationJob(BaseModel):
    id: str
    title: str = ""
    description: str
    required_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)
    location: str = ""
    work_arrangement: str = ""
    employment_type: str = ""


class RecommendationRequest(BaseModel):
    resume_text: str = Field(min_length=1, max_length=50000)
    jobs: list[RecommendationJob] = Field(default_factory=list)
    preferences: dict = Field(default_factory=dict)


class RecommendationItem(BaseModel):
    jobId: str
    matchScore: float
    matchedSkills: list[str]
    missingRequiredSkills: list[str]
    missingPreferredSkills: list[str]
    reasons: list[str]
    concerns: list[str]


class RecommendationResponse(BaseModel):
    recommendations: list[RecommendationItem]
    modelVersion: str
