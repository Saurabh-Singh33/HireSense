import re
import unicodedata


def normalize_whitespace(text: object) -> str:
    if text is None:
        return ""
    value = unicodedata.normalize("NFKC", str(text))
    value = value.replace("\r\n", "\n").replace("\r", "\n")
    value = re.sub(r"[^\S\n]+", " ", value)
    value = re.sub(r"\n[ \t]+", "\n", value)
    value = re.sub(r"[ \t]+\n", "\n", value)
    return value.strip()


def clean_text(text: object) -> str:
    value = normalize_whitespace(text)
    value = re.sub(r"\n{3,}", "\n\n", value)
    value = re.sub(r"[ \t]{2,}", " ", value)
    return value.strip()


def normalize_for_matching(text: object) -> str:
    value = clean_text(text).lower()
    value = re.sub(r"\s+", " ", value)
    return value.strip()
