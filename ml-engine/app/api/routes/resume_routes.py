from fastapi import APIRouter, Header, HTTPException, UploadFile, File
from starlette.concurrency import run_in_threadpool

from app.schemas.resume_schema import ExtractedData, ResumeExtractionResponse
from app.api.security import require_internal_service_key
from app.services.resume_file_service import MAX_RESUME_SIZE, OcrUnavailableError, extract_resume_file
from app.services.resume_parser import parse_resume

router = APIRouter(tags=["resumes"])


@router.post("/extract-resume", response_model=ResumeExtractionResponse)
async def extract_resume(
    file: UploadFile = File(...),
    x_internal_service_key: str | None = Header(default=None, alias="X-Internal-Service-Key"),
) -> ResumeExtractionResponse:
    require_internal_service_key(x_internal_service_key)
    if not file.filename:
        raise HTTPException(status_code=400, detail={"message": "A resume filename is required."})

    file_bytes = await file.read(MAX_RESUME_SIZE + 1)
    if len(file_bytes) > MAX_RESUME_SIZE:
        raise HTTPException(status_code=413, detail={"message": "The resume exceeds the 10 MB size limit."})
    try:
        text, page_count = await run_in_threadpool(extract_resume_file, file_bytes, file.filename)
    except OcrUnavailableError as error:
        raise HTTPException(status_code=503, detail={"message": str(error)}) from error
    except ValueError as error:
        status_code = 422 if "No readable resume text" in str(error) else 400
        raise HTTPException(status_code=status_code, detail={"message": str(error)}) from error

    extracted_data = ExtractedData(**parse_resume(text))
    return ResumeExtractionResponse(
        extractedText=text,
        extractedData=extracted_data,
        pageCount=page_count,
    )
