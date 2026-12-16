"""Suno-style bracket lines in lyrics, made readable for ACE-Step.

Lyrics from Suno (or from an AI assistant that writes for it) carry free descriptions in the brackets:
"[Instrumental Underground Groove]", "[Powerful Underground Drop]", "[Outro - Intimate]", "[Whispered vocals]".
ACE-Step only knows the plain section words and may sing the rest. So the section word stays in the lyrics
("[Instrumental]", "[Drop]", "[Outro]") and the description moves into the style prompt.
"""
from __future__ import annotations

import re

SECTIONS = (
    "pre-chorus", "post-chorus", "prechorus", "verse", "chorus", "bridge", "intro", "outro", "hook", "refrain",
    "interlude", "instrumental", "solo", "drop", "build", "breakdown", "break", "inst",
)
_SECTION_RE = re.compile(r"\b(" + "|".join(re.escape(s) for s in SECTIONS) + r")\b(?:\s*(\d{1,2}))?", re.I)
_LINE_RE = re.compile(r"^\s*[\[\(]\s*([^\]\)\n]{1,80}?)\s*[\]\)]\s*$")
_FILLER = {"the", "a", "an", "and", "of", "with", "to", "in", "on", "-", "–", "—", ":", "|", "/"}
MAX_HINTS = 6


def _words(text: str) -> str:
    return " ".join(w for w in re.split(r"[\s\-–—:|/,]+", text.lower()) if w and w not in _FILLER).strip()


def convert(lyrics: str) -> tuple[str, list[str]]:
    """Returns (lyrics for ACE-Step, style hints taken out of the brackets)."""
    out: list[str] = []
    hints: list[str] = []
    for line in (lyrics or "").replace("\r", "").split("\n"):
        m = _LINE_RE.match(line) if line.strip().startswith("[") else None
        if not m:
            out.append(line)
            continue
        inner = m.group(1)
        sec = _SECTION_RE.search(inner)
        if sec:
            name = sec.group(1).lower()
            name = {"inst": "instrumental", "prechorus": "pre-chorus"}.get(name, name)
            tag = f"[{name.capitalize() if '-' not in name else 'Pre-Chorus' if name == 'pre-chorus' else 'Post-Chorus'}{' ' + sec.group(2) if sec.group(2) else ''}]"
            rest = _words(inner[:sec.start()] + " " + inner[sec.end():])
            out.append(tag)
        else:
            rest = _words(inner)          # "[Whispered vocals]": a description only, not a section
        if rest and rest not in hints and len(rest) <= 40:
            hints.append(rest)
    text = re.sub(r"\n{3,}", "\n\n", "\n".join(out)).strip()
    return text, hints[:MAX_HINTS]
