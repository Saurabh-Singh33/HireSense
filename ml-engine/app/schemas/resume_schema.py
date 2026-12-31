from typing import Optional

from pydantic import BaseModel, Field


class ExtractedData(BaseModel):
    fullName: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    skills: list[str] = Field(default_factory=list)
    education: str = ""
    experience: str = ""
    projects: str = ""
    certifications: str = ""


class ResumeExtractionResponse(BaseModel):
    extractedText: str
    extractedData: ExtractedData
    pageCount: int
