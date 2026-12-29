import os
from pathlib import Path

# Shared with the BFF, the only client of the API. Created by "npm run setup"
INTERNAL_API_KEY = os.environ.get("INTERNAL_API_KEY", "")

LLM_MODEL = "qwen3.5:9b"
EMBEDDING_MODEL = "qwen3-embedding"
NUM_CTX = 6144
MAX_OUTPUT_TOKENS = 1500

GLOSSARY_PATH = Path("data/glossary/glossary.csv")
GRAMMAR_PATH = Path("data/glossary/grammar.csv")
READINGS_PATH = Path("data/glossary/readings.csv")
MEMORY_PATH = Path("data/memory/memory.csv")
CACHE_PATH = Path("data/index/embeddings.npz")
OUTPUT_DIR = Path("data/output")
DOCUMENTS_DIR = Path("data/documents")  # one folder per text uploaded from the web
MAX_UPLOAD_MB = 50

MAX_SEGMENT_CHARS = 400
PREVIOUS_SEGMENTS = 2  # segments just before the current one, with their translation
RELATED_PASSAGES = 2  # similar passages from the rest of the document
MEMORY_EXAMPLES = 2  # approved translations of similar sentences
MIN_RELATED_SCORE = 0.55
MIN_MEMORY_SCORE = 0.65
ASK_TOP_K = 6

CONSISTENCY_MIN_SEGMENTS = 3  # a term is analysed if it appears in at least 3 segments
CONSISTENCY_MAX_TERMS = 60  # the most repeated ones, to limit the time in a long text
CONSISTENCY_SAMPLES = 6  # segments examined per term
