import re

from app.schemas.interview_schema import (
    InterviewQuestion,
    QuestionGenerationRequest,
    QuestionGenerationResponse,
)

FALLBACK_DISCLAIMER = (
    "Practice questions use a local rule-based fallback. They are not equivalent to "
    "LLM-generated interview questions or a real employer interview."
)

KNOWN_TECHNOLOGIES = (
    "JavaScript",
    "TypeScript",
    "React",
    "Node.js",
    "Python",
    "Java",
    "C#",
    "C++",
    "SQL",
    "MongoDB",
    "PostgreSQL",
    "FastAPI",
    "Express",
    "Django",
    "Spring Boot",
    "Docker",
    "Kubernetes",
    "AWS",
    "Azure",
    "Git",
)

MODE_CATEGORIES = {
    "technical": ("technical", "problem_solving", "scenario"),
    "hr": ("hr", "behavioral"),
    "behavioral": ("behavioral", "hr"),
    "project": ("project",),
    "mixed": ("technical", "project", "behavioral", "problem_solving", "hr", "scenario"),
}


def _present_technologies(text: str) -> list[str]:
    found = []
    for technology in KNOWN_TECHNOLOGIES:
        pattern = rf"(?<![A-Za-z0-9]){re.escape(technology)}(?![A-Za-z0-9])"
        if re.search(pattern, text, flags=re.IGNORECASE):
            found.append(technology)
    return found


def _candidate_skills(request: QuestionGenerationRequest) -> list[str]:
    profile = request.profile
    source = " ".join(
        [
            *profile.skills,
            *profile.matchingSkills,
            *profile.missingRequiredSkills,
            *profile.missingPreferredSkills,
            profile.resumeText,
            profile.experience,
            profile.projects,
        ]
    )
    job_skills = _present_technologies(request.jobDescription)
    skills = []
    seen = set()
    for skill in [*profile.skills, *_present_technologies(source), *job_skills]:
        cleaned = skill.strip()
        key = cleaned.casefold()
        if cleaned and key not in seen:
            skills.append(cleaned)
            seen.add(key)
    return skills


def _project_excerpt(projects: str) -> str:
    if not projects.strip():
        return ""
    excerpt = re.split(r"[\r\n]+|(?<=[.!?])\s+", projects.strip(), maxsplit=1)[0]
    return excerpt[:180].strip(" -:;.")


def _experience_excerpt(experience: str) -> str:
    if not experience.strip():
        return ""
    excerpt = re.split(r"[\r\n]+|(?<=[.!?])\s+", experience.strip(), maxsplit=1)[0]
    return excerpt[:150].strip(" -:;.")


def _prompt_for(
    category: str,
    request: QuestionGenerationRequest,
    skill: str,
    skill_gap: str,
    project: str,
    index: int,
) -> str:
    role = request.targetRole
    difficulty = request.difficulty
    level = {
        "entry": "entry-level",
        "mid": "mid-level",
        "senior": "senior-level",
        "lead": "lead-level",
    }[request.experienceLevel]

    if category == "technical":
        if skill and difficulty == "beginner":
            prompts = (
                f"Your profile lists {skill}. Explain what it does and give a truthful example of using it in {role} work.",
                f"Your profile lists {skill}. What problem does it help solve in a {role} task, and what is one limitation?",
            )
            return prompts[index % len(prompts)]
        if skill and difficulty == "intermediate":
            prompts = (
                f"Your profile lists {skill}. Describe a trade-off you would consider when using it in a {role} task.",
                f"For a {level} {role} task using {skill}, how would you investigate an unexpected result and verify the fix?",
            )
            return prompts[index % len(prompts)]
        if skill:
            prompts = (
                f"For a {level} {role} system using {skill}, how would you evaluate a design choice for reliability and maintainability?",
                f"Using {skill} in a {role} system, how would you compare alternatives under performance and failure constraints?",
            )
            return prompts[index % len(prompts)]
        if request.profile.education.strip():
            education = _experience_excerpt(request.profile.education)
            return f"Your education includes “{education}”. Explain a technical concept from it that is useful for {role} work."
        return f"What technical concepts are most important for a {role}, and how would you apply one in practice?"

    if category == "problem_solving":
        if skill_gap:
            return (
                f"A saved job match identified {skill_gap} as a gap. As an {level} {role} candidate, "
                "how would you assess your current level and build practical evidence in this area?"
            )
        if skill:
            prompts = (
                f"Using {skill}, how would you break down, test, and verify a change requested for a {role} task?",
                f"For a {level} {role} task using {skill}, how would you handle an edge case and explain the trade-off?",
            )
            return prompts[index % len(prompts)]
        return f"How would you break down an unfamiliar {role} problem, choose an approach, and verify the result?"

    if category == "project":
        if project:
            prompts = (
                f"Your resume mentions “{project}”. What was your contribution, an important decision, and the outcome?",
                f"Your resume mentions “{project}”. What challenge did you face, what options did you consider, and what changed?",
                f"Your resume mentions “{project}”. How did you test or validate your work, and what would you improve?",
            )
            return prompts[index % len(prompts)]
        experience = _experience_excerpt(request.profile.experience)
        if experience:
            prompts = (
                f"Your resume describes “{experience}”. What was your contribution and how did you measure the result?",
                f"Your resume describes “{experience}”. What challenge did you handle and what would you improve?",
                f"Your resume describes “{experience}”. Which decision did you make and what alternatives did you consider?",
            )
            return prompts[index % len(prompts)]
        return "Describe a project or assignment you personally worked on. What was your contribution and what would you improve?"

    if category == "behavioral":
        if request.profile.experience.strip() and index % 3 == 0:
            experience = _experience_excerpt(request.profile.experience)
            return f"Your resume describes “{experience}”. What challenge did you encounter and how did you respond?"
        prompts = (
            "Tell me about a time you received difficult feedback. How did you respond and what changed afterward?",
            "Describe a disagreement in a team. How did you work toward a constructive outcome?",
            "Tell me about a time you had to learn something quickly to meet a goal.",
        )
        return prompts[index % len(prompts)]

    if category == "hr":
        if request.company and index % 3 == 0:
            return f"What interests you about pursuing a {role} role at {request.company}, and what would you want to learn there?"
        if request.profile.certifications.strip() and index % 3 == 2:
            certification = _experience_excerpt(request.profile.certifications)
            return f"Your resume lists “{certification}”. What did you learn from it that is useful for a {role} role?"
        if request.profile.education.strip() and index % 3 == 1:
            education = _experience_excerpt(request.profile.education)
            return f"Your education includes “{education}”. Which part has been most useful in preparing for {role} work?"
        prompts = (
            f"What kind of work motivates you in a {role} role, and why?",
            "What is one professional strength you rely on, and how have you demonstrated it?",
            "What is one skill you are actively improving, and what steps are you taking?",
        )
        return prompts[index % len(prompts)]

    prompts = (
        f"As a {level} {role}, how would you investigate a core user workflow that suddenly stops working? Describe your steps and how you would verify a fix.",
        f"A user reports that a {role} workflow is unreliable. How would you gather evidence, prioritize causes, and communicate progress?",
        f"How would you decide whether a proposed {role} solution is safe to release? Include checks and trade-offs.",
    )
    return prompts[index % len(prompts)]


def generate_questions(request: QuestionGenerationRequest) -> QuestionGenerationResponse:
    skills = _candidate_skills(request)
    skill_gaps = request.profile.missingRequiredSkills + request.profile.missingPreferredSkills
    project = _project_excerpt(request.profile.projects)
    categories = MODE_CATEGORIES[request.interviewType]
    questions = []

    for index in range(request.questionCount):
        category = categories[index % len(categories)]
        skill = skills[index % len(skills)] if skills and category in {"technical", "problem_solving"} else ""
        skill_gap = skill_gaps[index % len(skill_gaps)] if skill_gaps and category == "problem_solving" else ""
        concepts = [skill] if skill else []
        if skill_gap:
            concepts.append(skill_gap)
        if category == "project" and project:
            concepts.append(project.split()[0].strip(".,;:"))
        questions.append(
            InterviewQuestion(
                id=f"q-{index + 1}",
                category=category,
                prompt=_prompt_for(category, request, skill, skill_gap, project, index),
                referenceConcepts=concepts,
            )
        )

    return QuestionGenerationResponse(
        provider="rule_based_fallback",
        disclaimer=FALLBACK_DISCLAIMER,
        questions=questions,
    )
