import re

SECTION_HEADINGS = {
    "skills": ("skills", "technical skills", "core competencies"),
    "education": ("education", "academic background", "academics"),
    "experience": ("experience", "work experience", "employment", "professional experience"),
    "projects": ("projects", "academic projects", "personal projects"),
    "certifications": ("certifications", "certificates", "licenses"),
}


def _section_lines(text: str, names: tuple[str, ...]) -> str:
    lines = [line.strip() for line in text.splitlines()]
    headings = set(names)
    start = None
    for index, line in enumerate(lines):
        normalized = re.sub(r"[^a-z ]", "", line.lower()).strip()
        if normalized in headings:
            start = index + 1
            break
    if start is None:
        return ""

    all_heading_patterns = tuple(
        re.sub(r"[^a-z ]", "", heading.lower()).strip()
        for section_names in SECTION_HEADINGS.values()
        for heading in section_names
    )
    collected = []
    for line in lines[start:]:
        normalized = re.sub(r"[^a-z ]", "", line.lower()).strip()
        if normalized and normalized in all_heading_patterns:
            break
        if normalized:
            collected.append(line)
        if len(collected) >= 60:
            break
    return "\n".join(collected).strip()


def parse_resume(text: str) -> dict:
    email_match = re.search(r"(?<![\w.-])[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}", text, re.I)
    phone_match = re.search(r"(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)\d{3,4}[\s.-]?\d{3,4}", text)

    lines = [line.strip() for line in text.splitlines() if line.strip()]
    full_name = None
    if lines:
        candidate = lines[0][:80].strip()
        if len(candidate.split()) <= 5 and re.fullmatch(r"[A-Za-z][A-Za-z .'-]*", candidate):
            full_name = candidate

    skills_text = _section_lines(text, SECTION_HEADINGS["skills"])
    skills = []
    if skills_text:
        for item in re.split(r"[,;|\n]", skills_text):
            clean = re.sub(r"^[\s•\-*]+", "", item).strip()
            if clean:
                skills.extend(part.strip() for part in clean.split("  ") if part.strip())
    skills = list(dict.fromkeys(skills))[:40]

    return {
        "fullName": full_name,
        "email": email_match.group(0) if email_match else None,
        "phone": phone_match.group(0).strip() if phone_match else None,
        "skills": skills,
        "education": _section_lines(text, SECTION_HEADINGS["education"]),
        "experience": _section_lines(text, SECTION_HEADINGS["experience"]),
        "projects": _section_lines(text, SECTION_HEADINGS["projects"]),
        "certifications": _section_lines(text, SECTION_HEADINGS["certifications"]),
    }
