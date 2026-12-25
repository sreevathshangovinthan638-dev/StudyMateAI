def extract(f):
    from rest_framework.exceptions import ValidationError
    from pypdf import PdfReader

    if not f or f.size > 4000000:
        raise ValidationError("Choose a PDF or UTF-8 text up to 4 MB")
    try:
        if f.name.lower().endswith(".pdf"):
            text = " ".join(
                page.extract_text() or "" for page in PdfReader(f).pages[:80]
            )
        else:
            text = f.read().decode("utf8")
        if not text.strip() or chr(0) in text:
            raise ValueError()
        return text[:80000]
    except Exception:
        raise ValidationError("Unreadable text. Scanned PDFs require OCR.")
