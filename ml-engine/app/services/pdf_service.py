import fitz


MAX_PDF_SIZE = 10 * 1024 * 1024
MAX_PAGES = 100


def extract_pdf_text(file_bytes: bytes) -> tuple[str, int]:
    if not file_bytes:
        raise ValueError("The PDF file is empty.")
    if len(file_bytes) > MAX_PDF_SIZE:
        raise ValueError("The PDF exceeds the 10 MB size limit.")
    if not file_bytes.startswith(b"%PDF-"):
        raise ValueError("The uploaded file is not a valid PDF.")

    try:
        document = fitz.open(stream=file_bytes, filetype="pdf")
    except Exception as error:
        raise ValueError("The PDF is corrupted or could not be opened.") from error

    try:
        if document.needs_pass:
            raise ValueError("Password-protected PDFs cannot be processed.")
        if document.page_count > MAX_PAGES:
            raise ValueError("The PDF exceeds the 100 page processing limit.")

        text_parts = []
        for page in document:
            text_parts.append(page.get_text("text"))
        text = "\n".join(text_parts).strip()
        if not text:
            raise ValueError("No readable text was found. Scanned or image-only PDFs are not supported.")
        return text, document.page_count
    finally:
        document.close()
