import json
import re
from pathlib import Path


TAXONOMY_PATH = Path(__file__).resolve().parents[1] / "datasets" / "metadata" / "skills_taxonomy.json"


class SkillNormalizer:
    def __init__(self, taxonomy_path: Path | str = TAXONOMY_PATH):
        with open(taxonomy_path, "r", encoding="utf-8") as handle:
            taxonomy = json.load(handle)
        self.aliases = {}
        for category in taxonomy["categories"].values():
            for skill, aliases in category.items():
                canonical = str(skill).strip()
                names = [canonical, *aliases]
                for name in names:
                    key = self._key(name)
                    if key:
                        self.aliases[key] = canonical

    @staticmethod
    def _key(value: str) -> str:
        return re.sub(r"[^a-z0-9+#.]", "", value.lower().replace(" ", ""))

    def normalize(self, skill: object) -> str:
        if skill is None:
            return ""
        text = str(skill).strip()
        return self.aliases.get(self._key(text), text)

    def normalize_many(self, skills) -> list[str]:
        if skills is None:
            return []
        if isinstance(skills, str):
            skills = re.split(r"[,;|]", skills)
        normalized = []
        for skill in skills:
            canonical = self.normalize(skill)
            if canonical:
                normalized.append(canonical)
        return list(dict.fromkeys(normalized))

    def extract(self, text: str) -> list[str]:
        if not text:
            return []
        low = f" {text.lower().strip('.,;:!? ')} "
        found = []
        for alias, canonical in self.aliases.items():
            if len(alias) < 2:
                continue
            escaped = re.escape(alias)
            if re.search(r"(?<![a-z0-9+#.])" + escaped + r"(?![a-z0-9+#.])", low):
                found.append(canonical)
        return list(dict.fromkeys(found))
