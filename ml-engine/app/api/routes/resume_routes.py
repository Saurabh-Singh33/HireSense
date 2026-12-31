import os

from fastapi import APIRouter, Header, HTTPException, UploadFile, File

from app.schemas.resume_schema import ExtractedData, ResumeExtractionResponse
from app.services.pdf_service import extract_pdf_text
from app.services.resume_parser import parse_resume

router = APIRouter(tags=["resumes"])


@router.post("/extract-resume", response_model=ResumeExtractionResponse)
async def extract_resume(
    file: UploadFile = File(...),
    x_internal_service_key: str | None = Header(default=None, alias="X-Internal-Service-Key"),
) -> ResumeExtractionResponse:
    configured_key = os.getenv("ML_INTERNAL_SERVICE_KEY")
    if configured_key and x_internal_service_key != configured_key:
        raise HTTPException(status_code=403, detail={"message": "Internal service access is required."})
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail={"message": "Only PDF files are accepted."})

    file_bytes = await file.read()
    try:
        text, page_count = extract_pdf_text(file_bytes)
    except ValueError as error:
        raise HTTPException(status_code=400, detail={"message": str(error)}) from error

    extracted_data = ExtractedData(**parse_resume(text))
    return ResumeExtractionResponse(
        extractedText=text,
        extractedData=extracted_data,
        pageCount=page_count,
    )
