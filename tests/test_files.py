from openpyxl import Workbook, load_workbook

from backend.core.models import Segment, Translation
from backend.services.export_service import to_review
from backend.services.memory_service import approve_review, load_memory
from backend.services.parsing_service import load_segments


def test_excel_rows_and_full_width_digits(tmp_path):
    workbook = Workbook()
    workbook.active.append(["ボルト", "２５", None, 3])
    workbook.save(tmp_path / "a.xlsx")
    segments = load_segments(tmp_path / "a.xlsx")
    assert segments == [Segment("ボルト | 25 | 3", "Sheet, fila 1")]


def test_only_approved_rows_reach_the_memory(tmp_path):
    review, memory = tmp_path / "r.xlsx", tmp_path / "memory.csv"
    results = [
        Translation(Segment(ja, "p. 1"), es) for ja, es in [("はい", "Sí"), ("いいえ", "No")]
    ]
    review.write_bytes(to_review(results))

    workbook = load_workbook(review)
    workbook.active["C2"] = "Sí, claro"
    workbook.active["G2"] = "x"
    workbook.save(review)

    assert approve_review(review, memory) == 1
    assert approve_review(review, memory) == 1  # approving twice does not duplicate
    assert [(p["ja"], p["es"]) for p in load_memory(memory)] == [("はい", "Sí, claro")]


def test_formula_like_text_is_exported_as_text(tmp_path):
    path = tmp_path / "r.xlsx"
    path.write_bytes(to_review([Translation(Segment("=1+1", "p. 1"), "=1+1")]))
    assert load_workbook(path).active["C2"].data_type == "s"
