from app.services.citations import CitationStreamParser


def collect(parser: CitationStreamParser, pieces: list[str]) -> list[tuple[str, str]]:
    events: list[tuple[str, str]] = []
    for piece in pieces:
        events.extend(parser.feed(piece))
    events.extend(parser.flush())
    return events


def text_of(events: list[tuple[str, str]]) -> str:
    return "".join(v for k, v in events if k == "token")


def cites_of(events: list[tuple[str, str]]) -> list[str]:
    return [v for k, v in events if k == "citation"]


def test_complete_tag_single_chunk():
    events = collect(CitationStreamParser(), ["Built on Qdrant. [cite:themis-rag-engine] Done."])
    assert text_of(events) == "Built on Qdrant.  Done."
    assert cites_of(events) == ["themis-rag-engine"]


def test_tag_split_across_chunks():
    events = collect(
        CitationStreamParser(),
        ["latency was ~800ms [ci", "te:m37-voi", "ce-agent] in production"],
    )
    assert cites_of(events) == ["m37-voice-agent"]
    assert "[" not in text_of(events)


def test_unterminated_partial_flushes_as_text():
    events = collect(CitationStreamParser(), ["trailing [cite:incomple"])
    assert text_of(events) == "trailing [cite:incomple"
    assert cites_of(events) == []


def test_plain_brackets_pass_through():
    events = collect(CitationStreamParser(), ["array[0] and [note] survive"])
    assert text_of(events) == "array[0] and [note] survive"
    assert cites_of(events) == []


def test_multiple_tags_one_chunk():
    events = collect(CitationStreamParser(), ["a [cite:x] b [cite:y] c"])
    assert cites_of(events) == ["x", "y"]
    assert text_of(events) == "a  b  c"
