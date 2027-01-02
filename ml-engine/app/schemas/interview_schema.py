from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


InterviewType = Literal["technical", "hr", "behavioral", "project", "mixed"]
Difficulty = Literal["beginner", "intermediate", "advanced"]
ExperienceLevel = Literal["entry", "mid", "senior", "lead"]
QuestionCategory = Literal[
    "technical", "problem_solving", "project", "behavioral", "hr", "scenario"
]


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class CandidateProfile(StrictModel):
    skills: list[str] = Field(default_factory=list, max_length=80)
    matchingSkills: list[str] = Field(default_factory=list, max_length=80)
    missingRequiredSkills: list[str] = Field(default_factory=list, max_length=80)
    missingPreferredSkills: list[str] = Field(default_factory=list, max_length=80)
    education: str = Field(default="", max_length=4000)
    experience: str = Field(default="", max_length=6000)
    projects: str = Field(default="", max_length=6000)
    certifications: str = Field(default="", max_length=3000)
    resumeText: str = Field(default="", max_length=12000)


class QuestionGenerationRequest(StrictModel):
    targetRole: str = Field(min_length=2, max_length=160)
    company: str | None = Field(default=None, max_length=160)
    experienceLevel: ExperienceLevel
    difficulty: Difficulty
    interviewType: InterviewType
    questionCount: int = Field(ge=3, le=15)
    jobDescription: str = Field(default="", max_length=12000)
    profile: CandidateProfile


class InterviewQuestion(StrictModel):
    id: str = Field(min_length=1, max_length=40)
    category: QuestionCategory
    prompt: str = Field(min_length=10, max_length=1200)
    referenceConcepts: list[str] = Field(default_factory=list, max_length=20)


class QuestionGenerationResponse(StrictModel):
    provider: Literal["rule_based_fallback"]
    disclaimer: str
    questions: list[InterviewQuestion] = Field(min_length=3, max_length=15)


class AnswerEvaluationRequest(StrictModel):
    question: InterviewQuestion
    answer: str = Field(min_length=1, max_length=10000)
    interviewType: InterviewType

    @field_validator("answer")
    @classmethod
    def answer_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Answer cannot be blank.")
        return value


class EvaluationDimensions(StrictModel):
    technicalCorrectness: float = Field(ge=0, le=100)
    relevance: float = Field(ge=0, le=100)
    clarity: float = Field(ge=0, le=100)
    completeness: float = Field(ge=0, le=100)
    practicalReasoning: float = Field(ge=0, le=100)


class AnswerEvaluationResponse(StrictModel):
    score: float = Field(ge=0, le=100)
    dimensions: EvaluationDimensions
    strengths: list[str] = Field(max_length=8)
    weaknesses: list[str] = Field(max_length=8)
    missingConcepts: list[str] = Field(max_length=12)
    suggestedImprovements: list[str] = Field(max_length=8)
    exampleAnswer: str = Field(min_length=1, max_length=2000)
    followUpQuestion: str | None = Field(default=None, max_length=600)
    evaluationMode: Literal["rule_based_fallback"]
    disclaimer: str
