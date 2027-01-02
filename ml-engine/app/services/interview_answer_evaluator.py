import re

from app.schemas.interview_schema import (
    AnswerEvaluationRequest,
    AnswerEvaluationResponse,
    EvaluationDimensions,
)

EVALUATION_DISCLAIMER = (
    "This local rule-based estimate cannot verify technical correctness like a qualified "
    "interviewer. Use it for practice, not as an employer assessment."
)

WEIGHTS = {
    "technicalCorrectness": 0.35,
    "relevance": 0.25,
    "clarity": 0.15,
    "completeness": 0.15,
    "practicalReasoning": 0.10,
}

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "did", "do", "for", "from",
    "how", "i", "in", "is", "it", "me", "of", "on", "or", "that", "the", "this",
    "to", "was", "what", "when", "where", "which", "with", "would", "you", "your",
}
REASONING_CUES = {
    "because", "compare", "debug", "decide", "evaluate", "measure", "plan", "reason",
    "result", "test", "tradeoff", "trade-off", "verify", "why",
}
ACTION_CUES = {
    "built", "changed", "designed", "developed", "implemented", "improved", "led",
    "measured", "organized", "resolved", "tested", "used", "worked",
}


def _tokens(text: str) -> set[str]:
    return {
        token.casefold()
        for token in re.findall(r"[A-Za-z0-9+#.-]+", text)
        if len(token) > 1 and token.casefold() not in STOP_WORDS
    }


def _bounded(value: float) -> float:
    return round(max(0.0, min(100.0, value)), 1)


def evaluate_answer(request: AnswerEvaluationRequest) -> AnswerEvaluationResponse:
    answer = request.answer.strip()
    answer_tokens = _tokens(answer)
    question_tokens = _tokens(request.question.prompt)
    concepts = request.question.referenceConcepts
    concept_tokens = set().union(*(_tokens(concept) for concept in concepts)) if concepts else set()
    anchors = concept_tokens or question_tokens
    overlap = len(answer_tokens & anchors)
    coverage = overlap / max(1, min(len(anchors), 5))
    relevance = _bounded(22 + coverage * 68)

    words = answer.split()
    word_count = len(words)
    sentence_count = max(1, len(re.findall(r"[.!?]+", answer)))
    clarity = 38 + min(25, sentence_count * 8)
    if 8 <= word_count <= 120:
        clarity += 14
    elif word_count > 180:
        clarity -= 8
    if answer.count(",") > 12:
        clarity -= 8
    clarity = _bounded(clarity)

    completeness = 22 + min(30, word_count * 1.1)
    if any(cue in answer_tokens for cue in ACTION_CUES):
        completeness += 12
    if any(cue in answer_tokens for cue in {"result", "outcome", "improved", "learned"}):
        completeness += 12
    completeness = _bounded(completeness)

    reasoning = 36 + min(24, len(answer_tokens & REASONING_CUES) * 10)
    if any(cue in answer_tokens for cue in ACTION_CUES):
        reasoning += 12
    if any(cue in answer_tokens for cue in {"result", "outcome", "impact"}):
        reasoning += 10
    practical_reasoning = _bounded(reasoning)

    technical_category = request.question.category in {"technical", "problem_solving", "scenario"}
    if technical_category and concept_tokens:
        technical_correctness = _bounded(35 + min(30, overlap * 12) + min(15, len(answer_tokens & REASONING_CUES) * 7))
    elif technical_category:
        technical_correctness = _bounded(42 + min(18, len(answer_tokens & REASONING_CUES) * 6))
    else:
        technical_correctness = 55.0

    dimensions = EvaluationDimensions(
        technicalCorrectness=technical_correctness,
        relevance=relevance,
        clarity=clarity,
        completeness=completeness,
        practicalReasoning=practical_reasoning,
    )
    dimension_values = dimensions.model_dump()
    score = _bounded(sum(dimension_values[key] * weight for key, weight in WEIGHTS.items()))

    strengths = []
    weaknesses = []
    if relevance >= 60:
        strengths.append("The answer connects to the question's subject.")
    else:
        weaknesses.append("The answer needs a clearer connection to the question.")
    if practical_reasoning >= 60:
        strengths.append("The answer describes actions or a way to verify the result.")
    else:
        weaknesses.append("Explain the steps you would take and how you would check the outcome.")
    if clarity >= 60:
        strengths.append("The answer is reasonably easy to follow.")
    else:
        weaknesses.append("Organize the response into a few concise points.")

    missing_concepts = [
        concept for concept in concepts if not (_tokens(concept) & answer_tokens)
    ]
    improvements = []
    if missing_concepts:
        improvements.append(f"Address these profile/question concepts where relevant: {', '.join(missing_concepts[:4])}.")
    if not any(cue in answer_tokens for cue in ACTION_CUES):
        improvements.append("Describe your own actions or reasoning rather than only stating a conclusion.")
    if not any(cue in answer_tokens for cue in {"result", "outcome", "impact"}):
        improvements.append("Add the outcome or what you learned, if accurate to your experience.")
    if not improvements:
        improvements.append("Support your points with one specific example and explain the trade-offs you considered.")

    if request.interviewType in {"hr", "behavioral"}:
        example = (
            "Use a truthful Situation–Action–Result structure: briefly set the context, explain what you "
            "personally did, then share the outcome and what you learned."
        )
    else:
        example = (
            "A stronger answer would state the context, explain your specific approach and trade-offs, "
            "describe how you verified the result, and include outcomes only if they are accurate."
        )

    follow_up = None
    if relevance < 60 or missing_concepts:
        follow_up = "Could you connect your answer to the main concept and explain one concrete step you took?"

    return AnswerEvaluationResponse(
        score=score,
        dimensions=dimensions,
        strengths=strengths,
        weaknesses=weaknesses,
        missingConcepts=missing_concepts,
        suggestedImprovements=improvements,
        exampleAnswer=example,
        followUpQuestion=follow_up,
        evaluationMode="rule_based_fallback",
        disclaimer=EVALUATION_DISCLAIMER,
    )
