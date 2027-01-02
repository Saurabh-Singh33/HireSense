import fitz
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.resume_file_service import (
    OcrUnavailableError,
    extract_resume_file,
)

client = TestClient(app)
PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"


def create_pdf(text="Candidate experience"):
    document = fitz.open()
    page = document.new_page()
    if text:
        page.insert_text((72, 72), text)
    content = document.tobytes()
    document.close()
    return content


def test_extracts_text_from_pdf_without_requiring_ocr():
    text, page_count = extract_resume_file(create_pdf(), "resume.pdf")

    assert "Candidate experience" in text
    assert page_count == 1


def test_rejects_mismatched_extension_and_file_signature():
    with pytest.raises(ValueError, match="does not match"):
        extract_resume_file(create_pdf(), "resume.png")


def test_image_extraction_reports_when_local_ocr_is_unavailable(monkeypatch):
    monkeypatch.setattr("app.services.resume_file_service.shutil.which", lambda _name: None)

    with pytest.raises(OcrUnavailableError, match="Local OCR is unavailable"):
        extract_resume_file(PNG_SIGNATURE + b"placeholder", "resume.png")


def test_image_upload_endpoint_surfaces_ocr_unavailable_as_service_error(monkeypatch):
    monkeypatch.delenv("ML_INTERNAL_SERVICE_KEY", raising=False)
    monkeypatch.setattr("app.services.resume_file_service.shutil.which", lambda _name: None)

    response = client.post(
        "/extract-resume",
        files={"file": ("resume.jpg", b"\xff\xd8\xffplaceholder", "image/jpeg")},
    )

    assert response.status_code == 503
    assert "Local OCR is unavailable" in response.json()["detail"]["message"]


def test_scanned_pdf_uses_ocr_instead_of_reporting_unsupported(monkeypatch):
    monkeypatch.setattr("app.services.resume_file_service.shutil.which", lambda _name: None)

    with pytest.raises(OcrUnavailableError, match="Local OCR is unavailable"):
        extract_resume_file(create_pdf(text=""), "resume.pdf")
