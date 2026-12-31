# Preprocessing Report

## Operations

- Unicode normalized with NFKC.
- Line endings standardized.
- Excessive whitespace removed.
- Meaningful punctuation, numbers, and technical terms preserved.
- Skills normalized through a maintainable alias taxonomy.
- Original text columns retained alongside cleaned text columns.
- Synthetic resume/job records are preprocessed before feature generation.

## Features

- Resume word count
- Job-description word count
- Resume skill count
- Required skill count
- Preferred skill count
- Matching required skill count
- Matching preferred skill count
- Resume category
- Job category

## Leakage Control

- Fixed seed: `42`
- Matching split performed with `resume_id` groups.
- No resume ID is shared across train, validation, and test sets.
- Job IDs may repeat because the synthetic dataset has few job records.

This pipeline does not train TF-IDF, sentence transformers, or any classifier.
