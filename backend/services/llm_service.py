"""The only place that talks to the language model. Change the provider here."""

from typing import TypeVar

from langchain_core.messages import BaseMessage
from langchain_ollama import ChatOllama
from pydantic import BaseModel

from backend.core import config
from backend.core.local_only import LOCAL_OLLAMA

T = TypeVar("T", bound=BaseModel)
Messages = list[BaseMessage] | list[tuple[str, str]]


class InvalidOutput(Exception):
    """The model answered with incomplete or invalid JSON."""


class LLMService:
    def __init__(self) -> None:
        self.model = ChatOllama(
            model=config.LLM_MODEL,
            temperature=0,
            reasoning=False,
            num_ctx=config.NUM_CTX,
            num_predict=config.MAX_OUTPUT_TOKENS,
            **LOCAL_OLLAMA,
        )

    def text(self, messages: Messages) -> str:
        return self.model.invoke(messages).content

    def structured(self, messages: Messages, schema: type[T]) -> T:
        try:
            return self.model.with_structured_output(schema, method="json_schema").invoke(messages)
        except ValueError as error:
            raise InvalidOutput from error
