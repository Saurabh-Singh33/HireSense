# Phase 6 Matching Engine Report

## Architecture

The advanced matching flow is:

1. Express verifies the candidate session and resume ownership.
2. Express retrieves the completed resume text from MongoDB.
3. FastAPI uses skill normalization and the existing TF-IDF baseline.
4. The weighted engine calculates available component scores.
5. Express saves the result and exposes history/detail/delete endpoints.

## Scoring Formula

Available components are normalized to 0–100:

- Technical skills: 35%
- Relevant experience: 20%
- Semantic TF-IDF similarity: 20%
- Education: 10%
- Projects: 10%
- Certifications: 5%

Unavailable components are excluded from the denominator. Component availability and limitations are returned for every analysis.

## Skill Matching

Only normalized aliases in the maintainable Phase 4 taxonomy are exact matches. Java and JavaScript remain separate. Related technology groups may be reported as partial matches, but are not counted as exact matches.

## Model

The semantic and text-similarity component uses the existing `tfidf_baseline.joblib` artifact. The pretrained Sentence Transformer was not available in the audited environment and is documented as not implemented.

## Evidence

Live FastAPI and Express tests returned actual matched skills, missing required/preferred skills, component scores, explanations, model version, and persisted history.
