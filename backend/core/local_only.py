"""Keep every text on this computer, whatever the environment variables of the system say."""

import langsmith

# LangChain can send each prompt to LangSmith, an external service, if LANGSMITH_TRACING is set
langsmith.configure(enabled=False)

# A fixed address ignores OLLAMA_HOST, and trust_env ignores a proxy such as HTTP_PROXY
LOCAL_OLLAMA = {
    "base_url": "http://127.0.0.1:11434",
    "client_kwargs": {"trust_env": False},
}
