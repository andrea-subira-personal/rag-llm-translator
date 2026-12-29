"""Translation memory: Japanese-Spanish pairs approved by the user."""

import csv
from pathlib import Path

from openpyxl import load_workbook

from backend.core.text import normalize
from backend.services.glossary_service import read_csv

FIELDS = ["ja", "es", "source"]


def load_memory(path: Path) -> list[dict[str, str]]:
    return read_csv(path)


def approve_review(review_path: Path, memory_path: Path) -> int:
    """Add the rows marked in the "OK" column of a review file to the memory.

    Approving a sentence again replaces its previous translation.
    """
    rows = load_workbook(review_path, data_only=True).active.iter_rows(values_only=True)
    header = list(next(rows))
    ja, es, ok = (header.index(name) for name in ("Original", "Traducción", "OK"))

    approved = [
        {"ja": normalize(str(row[ja])), "es": str(row[es]).strip(), "source": review_path.name}
        for row in rows
        if row[ja] and row[es] and str(row[ok] or "").strip()
    ]
    if not approved:
        return 0

    merged = {pair["ja"]: pair for pair in load_memory(memory_path) + approved}
    memory_path.parent.mkdir(parents=True, exist_ok=True)
    with memory_path.open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, FIELDS)
        writer.writeheader()
        writer.writerows(merged.values())
    return len(approved)
