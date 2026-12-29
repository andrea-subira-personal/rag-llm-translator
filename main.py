import argparse
import sys
from pathlib import Path

from backend.core import config
from backend.core.models import Resources
from backend.services.embedding_service import EmbeddingService
from backend.services.export_service import to_review, to_word
from backend.services.glossary_service import load_glossary, load_grammar
from backend.services.llm_service import LLMService
from backend.services.memory_service import approve_review, load_memory
from backend.services.parsing_service import load_segments
from backend.services.question_service import QuestionService
from backend.services.translation_service import TranslationService


def translate_command(path: Path) -> None:
    review_path = config.OUTPUT_DIR / f"{path.stem}{path.suffix.replace('.', '_')}_revision.xlsx"
    docx_path = review_path.with_name(review_path.name.replace("_revision.xlsx", "_es.docx"))
    if review_path.exists():
        # it may hold corrections that are not in the memory yet
        raise ValueError(f"Ya existe {review_path}. Muévelo o bórralo para volver a traducir.")

    resources = Resources(
        load_glossary(config.GLOSSARY_PATH),
        load_grammar(config.GRAMMAR_PATH),
        load_memory(config.MEMORY_PATH),
    )
    results = TranslationService(LLMService()).translate(
        load_segments(path),
        resources,
        EmbeddingService(),
        lambda done, total: print(f"\r  {done}/{total} segmentos", end="", flush=True),
    )
    config.OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    review_path.write_bytes(to_review(results))
    docx_path.write_bytes(to_word(results))
    print(f"\nRevisión:   {review_path}\nTraducción: {docx_path}")
    print(f"Segmentos con avisos: {sum(bool(r.warnings) for r in results)} de {len(results)}")


def ask_command(path: Path, question: str) -> None:
    segments = load_segments(path)
    result = QuestionService(LLMService()).answer(
        question, segments, load_glossary(config.GLOSSARY_PATH), EmbeddingService()
    )
    print(result.text)
    for i in result.cited:
        print(f"  [{i + 1}] {segments[i].location}: {segments[i].text}")
    if result.invalid:
        print(f"  AVISO: cita fragmentos que no se le han dado: {result.invalid}")


def approve_command(path: Path) -> None:
    count = approve_review(path, config.MEMORY_PATH)
    print(f"{count} traducciones guardadas en {config.MEMORY_PATH}")


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description="AS-TRA: traductor local de japonés a español")
    commands = parser.add_subparsers(dest="command", required=True)

    translate = commands.add_parser("translate", help="traducir un documento")
    translate.add_argument("path", type=Path)
    ask = commands.add_parser("ask", help="preguntar sobre un documento")
    ask.add_argument("path", type=Path)
    ask.add_argument("question")
    approve = commands.add_parser("approve", help="guardar en la memoria una revisión")
    approve.add_argument("path", type=Path)

    args = parser.parse_args()
    try:
        if args.command == "translate":
            translate_command(args.path)
        elif args.command == "ask":
            ask_command(args.path, args.question)
        else:
            approve_command(args.path)
    except (ValueError, OSError) as error:
        sys.exit(f"Error: {error}")


if __name__ == "__main__":
    main()
