from app.models.schemas import ChatMessage
from app.services.model_router import choose_model

SIMPLE = "claude-haiku-4-5"
DEEP = "claude-sonnet-5"


def route(*contents: str):
    messages = []
    for i, content in enumerate(contents):
        messages.append(ChatMessage(role="user" if i % 2 == 0 else "assistant", content=content))
    return choose_model(messages, model_simple=SIMPLE, model_deep=DEEP)


def test_simple_lookup_goes_to_haiku():
    choice = route("Where is Nitin based?")
    assert choice.model == SIMPLE
    assert choice.tier == "simple"


def test_reasoning_question_goes_to_sonnet():
    choice = route("How did he cut inference costs by 40%?")
    assert choice.model == DEEP


def test_multi_part_question_goes_to_sonnet():
    assert route("What is Themis? What stack does it use?").model == DEEP


def test_long_question_goes_to_sonnet():
    assert route("tell me about the voice agent " * 10).model == DEEP


def test_deep_conversation_goes_to_sonnet():
    choice = route("hi", "a", "ok", "b", "more", "c", "again", "d", "last one")
    assert choice.model == DEEP
    assert "conversation" in choice.reason
