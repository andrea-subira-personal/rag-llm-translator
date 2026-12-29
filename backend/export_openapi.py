"""Save the description of the API, used to generate the TypeScript types.

Run: uv run python -m backend.export_openapi
"""

import json
from pathlib import Path

from backend.app import app

SCHEMA_PATH = Path("bff/openapi.json")


def current_schema() -> str:
    return json.dumps(app.openapi(), ensure_ascii=False, indent=2) + "\n"


if __name__ == "__main__":
    SCHEMA_PATH.write_text(current_schema(), encoding="utf-8", newline="\n")
