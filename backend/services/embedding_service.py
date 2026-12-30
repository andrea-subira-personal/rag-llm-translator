"""Embeddings with an on-disk cache, so the same text is never embedded twice."""

import hashlib
from collections.abc import Set
from pathlib import Path

import numpy as np
from langchain_ollama import OllamaEmbeddings

from backend.core.config import CACHE_PATH, EMBEDDING_MODEL
from backend.core.local_only import LOCAL_OLLAMA

BATCH_SIZE = 64


class EmbeddingService:
    def __init__(self, cache_path: Path = CACHE_PATH) -> None:
        self.cache_path = cache_path
        self.model = OllamaEmbeddings(model=EMBEDDING_MODEL, **LOCAL_OLLAMA)
        self.cache: dict[str, np.ndarray] = {}
        if cache_path.exists():
            with np.load(cache_path) as data:
                self.cache = dict(zip(data["keys"].tolist(), data["vectors"], strict=True))

    def embed(self, texts: list[str]) -> np.ndarray:
        """Return one normalized vector per text."""
        keys = [hashlib.sha256(f"{EMBEDDING_MODEL}\n{t}".encode()).hexdigest() for t in texts]
        missing = {k: t for k, t in zip(keys, texts, strict=True) if k not in self.cache}
        items = list(missing.items())

        for i in range(0, len(items), BATCH_SIZE):
            batch = items[i : i + BATCH_SIZE]
            vectors = self.model.embed_documents([text for _, text in batch])
            for (key, _), vector in zip(batch, vectors, strict=True):
                array = np.asarray(vector, dtype=np.float32)
                self.cache[key] = array / np.linalg.norm(array)

        if missing:
            self.cache_path.parent.mkdir(parents=True, exist_ok=True)
            np.savez(
                self.cache_path,
                keys=np.array(list(self.cache)),
                vectors=np.stack(list(self.cache.values())),
            )
        return np.stack([self.cache[key] for key in keys])


def as_query(question: str) -> str:
    """Qwen3-Embedding expects an instruction on the query side only."""
    return (
        "Instruct: Given a question in Spanish, retrieve Japanese passages "
        f"that answer it\nQuery: {question}"
    )


def top_matches(
    scores: np.ndarray, k: int, minimum: float = -1.0, exclude: Set[int] = frozenset()
) -> list[int]:
    ranked = [int(i) for i in np.argsort(-scores) if int(i) not in exclude]
    return [i for i in ranked if scores[i] >= minimum][:k]
