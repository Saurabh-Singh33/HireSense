import shutil

import fitz

from app.services.pdf_service import MAX_PAGES, extract_pdf_text

MAX_RESUME_SIZE = 10 * 1024 * 1024
MAX_IMAGE_PIXELS = 40_000_000
PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
JPEG_SIGNATURE = b"\xff\xd8\xff"


class OcrUnavailableError(RuntimeError):
    pass


def _validate_signature(file_bytes: bytes, extension: str) -> None:
    if extension == ".pdf" and file_bytes.startswith(b"%PDF-"):
        return
    if extension == ".png" and file_bytes.startswith(PNG_SIGNATURE):
        return
    if extension in {".jpg", ".jpeg"} and file_bytes.startswith(JPEG_SIGNATURE):
        return
    raise ValueError("The file content does not match its PDF, PNG, or JPG extension.")


def _ocr_document(file_bytes: bytes, file_type: str) -> tuple[str, int]:
    if not shutil.which("tesseract"):
        raise OcrUnavailableError(
            "Local OCR is unavailable. Image and scanned-PDF text extraction is disabled; upload a text-based PDF instead."
        )

    try:
        document = fitz.open(stream=file_bytes, filetype=file_type)
    except (fitz.FileDataError, RuntimeError) as error:
        raise ValueError("The image or scanned PDF could not be opened.") from error

    try:
        if document.needs_pass:
            raise ValueError("Password-protected PDFs cannot be processed.")
        if document.page_count > MAX_PAGES:
            raise ValueError("The PDF exceeds the 100 page processing limit.")
        if document.page_count == 0:
            raise ValueError("The selected resume contains no pages.")

        text_parts = []
        for page in document:
            rendered_pixels = page.rect.width * page.rect.height * (180 / 72) ** 2
            if rendered_pixels > MAX_IMAGE_PIXELS:
                raise ValueError("The resume image exceeds the 40-megapixel processing limit.")
            try:
                text_page = page.get_textpage_ocr(language="eng", dpi=180, full=True)
            except RuntimeError as error:
                raise OcrUnavailableError(
                    "Local OCR could not start. Install Tesseract OCR with English language data."
                ) from error
            text_parts.append(page.get_text("text", textpage=text_page))

        extracted_text = "\n".join(text_parts).strip()
        if not extracted_text:
            raise ValueError("No readable resume text was found. Try a clearer image or text-based PDF.")
        return extracted_text, document.page_count
    finally:
        document.close()


def extract_resume_file(file_bytes: bytes, filename: str) -> tuple[str, int]:
    if not file_bytes:
        raise ValueError("The resume file is empty.")
    if len(file_bytes) > MAX_RESUME_SIZE:
        raise ValueError("The resume exceeds the 10 MB size limit.")

    extension = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if extension not in {".pdf", ".png", ".jpg", ".jpeg"}:
        raise ValueError("Only PDF, PNG, JPG, or JPEG resume files are accepted.")
    _validate_signature(file_bytes, extension)

    if extension != ".pdf":
        return _ocr_document(file_bytes, extension[1:])

    try:
        return extract_pdf_text(file_bytes)
    except ValueError as error:
        if "No readable text was found" not in str(error):
            raise
        return _ocr_document(file_bytes, "pdf")
