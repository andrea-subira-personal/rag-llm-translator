"""Read PDF, Word, Excel and text files as an ordered list of segments."""

from pathlib import Path

from docx import Document as WordDocument
from docx.table import Table
from openpyxl import load_workbook
from pypdf import PdfReader

from backend.core.models import Segment
from backend.core.text import is_japanese, join_lines, normalize, split_long

CELL_SEPARATOR = " | "


class InvalidDocument(ValueError):
    """The file cannot be translated, so trying again would not help."""


def load_pdf(path: Path) -> list[tuple[str, str]]:
    pages = PdfReader(path).pages
    return [
        (paragraph, f"p. {number}")
        for number, page in enumerate(pages, start=1)
        for paragraph in join_lines(page.extract_text() or "")
    ]


def load_docx(path: Path) -> list[tuple[str, str]]:
    blocks = []
    paragraph_number = table_number = 0

    for item in WordDocument(str(path)).iter_inner_content():
        if isinstance(item, Table):
            table_number += 1
            for row_number, row in enumerate(item.rows, start=1):
                # a merged cell is returned once per column it spans
                cells = list({id(cell._tc): cell.text.strip() for cell in row.cells}.values())
                location = f"tabla {table_number}, fila {row_number}"
                blocks.append((CELL_SEPARATOR.join(c for c in cells if c), location))
        elif item.text.strip():
            paragraph_number += 1
            blocks.append((item.text, f"párr. {paragraph_number}"))
    return blocks


def load_xlsx(path: Path) -> list[tuple[str, str]]:
    # data_only: read the calculated value of a formula, not the formula
    workbook = load_workbook(path, data_only=True)
    return [
        (
            CELL_SEPARATOR.join(str(v).strip() for v in row if v is not None),
            f"{sheet.title}, fila {number}",
        )
        for sheet in workbook.worksheets
        for number, row in enumerate(sheet.iter_rows(values_only=True), start=1)
    ]


def load_txt(path: Path) -> list[tuple[str, str]]:
    lines = path.read_text(encoding="utf-8-sig").splitlines()
    return [(line, f"línea {number}") for number, line in enumerate(lines, start=1)]


LOADERS = {".pdf": load_pdf, ".docx": load_docx, ".xlsx": load_xlsx, ".txt": load_txt}


def load_segments(path: Path) -> list[Segment]:
    loader = LOADERS.get(path.suffix.lower())
    if loader is None:
        raise InvalidDocument(f"Formato no admitido: {path.suffix}. Usa {', '.join(LOADERS)}.")

    segments = [
        Segment(part.strip(), location)
        for text, location in loader(path)
        for part in split_long(normalize(text).replace("\n", " ").strip())
        if part.strip()
    ]
    if not segments:
        raise InvalidDocument("El archivo no contiene texto. ¿Es un documento escaneado?")
    if not is_japanese("".join(segment.text for segment in segments)):
        raise InvalidDocument("El texto no está en japonés. AS-TRA solo traduce del japonés.")
    return segments
