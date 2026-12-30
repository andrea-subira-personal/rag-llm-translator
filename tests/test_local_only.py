"""Texts must stay on this computer even if the system is configured to send them elsewhere."""

import os
import subprocess
import sys

# Runs in a new process because the libraries read the environment when they are loaded.
# Every connection is recorded and refused, so the test does not need Ollama
SCRIPT = """
import socket, sys
from pathlib import Path

addresses = set()

def record(self, address):
    addresses.add(address)
    raise ConnectionRefusedError

socket.socket.connect = record

from backend.services.embedding_service import EmbeddingService
from backend.services.llm_service import LLMService
from langsmith.utils import tracing_is_enabled

for call in (
    lambda: LLMService().text([("human", "secret")]),
    lambda: EmbeddingService(Path("missing.npz")).embed(["secret"]),
):
    try:
        call()
    except Exception:
        pass

print(addresses, tracing_is_enabled())
"""

DANGEROUS = {
    "OLLAMA_HOST": "http://192.0.2.1:11434",
    "HTTP_PROXY": "http://192.0.2.2:8080",
    "ALL_PROXY": "http://192.0.2.2:8080",
    "LANGSMITH_TRACING": "true",
    "LANGCHAIN_TRACING_V2": "true",
    "LANGSMITH_API_KEY": "fake",
    "LANGSMITH_ENDPOINT": "http://192.0.2.3",
}


def test_the_environment_cannot_send_texts_elsewhere():
    result = subprocess.run(
        [sys.executable, "-c", SCRIPT],
        env={**os.environ, "NO_PROXY": "", **DANGEROUS},
        capture_output=True,
        text=True,
        timeout=60,
    )
    assert result.stdout.strip() == "{('127.0.0.1', 11434)} False", result.stderr
