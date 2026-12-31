from dataclasses import dataclass

import pandas as pd


@dataclass(frozen=True)
class SplitSizes:
    train: float = 0.70
    validation: float = 0.15
    test: float = 0.15


def group_aware_split(
    df: pd.DataFrame,
    group_columns: list[str],
    seed: int = 42,
    sizes: SplitSizes = SplitSizes()
) -> dict[str, pd.DataFrame]:
    if abs(sizes.train + sizes.validation + sizes.test - 1.0) > 1e-9:
        raise ValueError("Train, validation, and test proportions must sum to 1.")
    missing = [column for column in group_columns if column not in df.columns]
    if missing:
        raise ValueError(f"Missing group columns: {', '.join(missing)}")
    if df.empty:
        return {"train": df.copy(), "validation": df.copy(), "test": df.copy()}

    work = df.copy()
    work["_group_key"] = work[group_columns].astype(str).agg("|".join, axis=1)
    groups = pd.Series(work["_group_key"].drop_duplicates().tolist())
    shuffled = groups.sample(frac=1, random_state=seed).reset_index(drop=True)
    train_end = int(round(len(shuffled) * sizes.train))
    validation_end = train_end + int(round(len(shuffled) * sizes.validation))
    train_groups = set(shuffled.iloc[:train_end])
    validation_groups = set(shuffled.iloc[train_end:validation_end])
    test_groups = set(shuffled.iloc[validation_end:])

    train = work[work["_group_key"].isin(train_groups)].drop(columns="_group_key")
    validation = work[work["_group_key"].isin(validation_groups)].drop(columns="_group_key")
    test = work[work["_group_key"].isin(test_groups)].drop(columns="_group_key")
    return {"train": train, "validation": validation, "test": test}


def verify_no_group_overlap(splits: dict[str, pd.DataFrame], group_columns: list[str]) -> bool:
    sets = []
    for frame in splits.values():
        keys = set(frame[group_columns].astype(str).agg("|".join, axis=1).tolist())
        sets.append(keys)
    for index, keys in enumerate(sets):
        for other_keys in sets[index + 1:]:
            if keys & other_keys:
                return False
    return True
