"""Actions on a finished translation: download as Word or Excel, and print."""

from html import escape
from io import BytesIO

from docx import Document as WordDocument
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

from backend.core.models import Document, Translation

COLUMNS = {
    "Ubicación": 16,
    "Original": 50,
    "Traducción": 60,
    "Notas": 40,
    "Avisos": 36,
    "Origen": 12,
    "OK": 6,
}
WARNING_FILL = PatternFill("solid", fgColor="FFF2CC")


def save(file) -> bytes:
    buffer = BytesIO()
    file.save(buffer)
    return buffer.getvalue()


def to_review(results: list[Translation]) -> bytes:
    """Spreadsheet to check and correct the translation."""
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Revisión"
    sheet.append(list(COLUMNS))
    for r in results:
        sheet.append(
            [
                r.segment.location,
                r.segment.text,
                r.text,
                "\n".join(r.notes),
                "\n".join(r.warnings),
                r.origin,
                None,
            ]
        )
        for cell in sheet[sheet.max_row]:
            if isinstance(cell.value, str):
                cell.data_type = "s"  # text starting with "=" is not a formula
            cell.alignment = Alignment(wrap_text=True, vertical="top")
            if r.warnings:
                cell.fill = WARNING_FILL

    for cell, width in zip(sheet[1], COLUMNS.values(), strict=True):
        cell.font = Font(bold=True)
        sheet.column_dimensions[cell.column_letter].width = width
    sheet.freeze_panes = "A2"
    return save(workbook)


def to_word(results: list[Translation]) -> bytes:
    """Clean translation, one paragraph per segment."""
    document = WordDocument()
    for r in results:
        document.add_paragraph(r.text)
    return save(document)


def to_print_page(document: Document) -> str:
    """Page with the translation that opens the print dialog by itself."""
    paragraphs = "\n".join(f"<p>{escape(r.text)}</p>" for r in document.translations or [])
    return f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>{escape(document.filename)}</title>
<style>
body {{ font: 12pt/1.5 "Segoe UI", sans-serif; max-width: 18cm; margin: 1cm auto; }}
p {{ margin: 0 0 0.8em; }}
</style>
</head>
<body>
{paragraphs}
<script>window.print()</script>
</body>
</html>"""
