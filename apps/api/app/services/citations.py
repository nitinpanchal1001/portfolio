"""Incremental parser that turns a raw model stream into typed events.

The model emits `[cite:<id>]` inline. Tokens arrive in arbitrary splits, so a
tag can straddle chunk boundaries. The parser holds back any suffix that could
be the start of a tag, emits clean text as ("token", str) and completed tags
as ("citation", id), and never lets tag markup leak to the client.
"""

import re

_TAG = re.compile(r"\[cite:([a-zA-Z0-9_-]+)\]")
# Longest suffix of the buffer that is a prefix of "[cite:<id>" and might
# still complete into a full tag with more input.
_PARTIAL = re.compile(r"\[(?:c(?:i(?:t(?:e(?::[a-zA-Z0-9_-]*)?)?)?)?)?$")

Event = tuple[str, str]


class CitationStreamParser:
    def __init__(self) -> None:
        self._buffer = ""

    def feed(self, text: str) -> list[Event]:
        self._buffer += text
        events: list[Event] = []

        # Emit everything before/between complete tags.
        pos = 0
        for match in _TAG.finditer(self._buffer):
            if match.start() > pos:
                events.append(("token", self._buffer[pos : match.start()]))
            events.append(("citation", match.group(1)))
            pos = match.end()
        self._buffer = self._buffer[pos:]

        # Hold back a possible partial tag at the tail; flush the rest.
        partial = _PARTIAL.search(self._buffer)
        cut = partial.start() if partial else len(self._buffer)
        if cut > 0:
            events.append(("token", self._buffer[:cut]))
            self._buffer = self._buffer[cut:]
        return events

    def flush(self) -> list[Event]:
        """Call after the stream ends — an unterminated partial is plain text."""
        events: list[Event] = [("token", self._buffer)] if self._buffer else []
        self._buffer = ""
        return events
