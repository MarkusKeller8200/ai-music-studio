from services.lyric_tags import convert


def test_suno_brackets_become_plain_sections_and_style_hints():
    text = "[Verse 1]\nHello\n\n[Instrumental Underground Groove]\n\n[Whispered vocals]\nLet them talk\n\n[Powerful Underground Drop]\n[Outro – Intimate]\nbye"
    out, hints = convert(text)
    assert "[Verse 1]" in out and "[Instrumental]" in out and "[Drop]" in out and "[Outro]" in out
    assert "Underground" not in out and "Whispered" not in out and "Intimate" not in out
    assert "Let them talk" in out
    assert "underground groove" in hints and "whispered vocals" in hints and "intimate" in hints


def test_plain_lyrics_and_parentheses_stay():
    out, hints = convert("[Chorus]\nla la (oh oh)\n[Pre-Chorus 2]\nx")
    assert out == "[Chorus]\nla la (oh oh)\n[Pre-Chorus 2]\nx" and hints == []
