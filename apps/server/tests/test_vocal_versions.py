from api.routes import music_gen as mg


def _req(**kw):
    return mg.GenerateMusicRequest(prompt="soul", lyrics="[Verse]\nla", **kw)


def test_vocal_voices_are_cleaned():
    r = _req(singer_voice="a", singer_voices=["a", "b", "b", "", "c"])
    assert mg._vocal_voices(r) == ["b", "c"]
    assert mg._vocal_voices(_req(singer_voices=["b"], instrumental=True)) == []
    assert len(mg._vocal_voices(_req(singer_voices=[str(i) for i in range(20)]))) == 6


def test_copies_are_made_for_every_voice(tmp_path):
    f = tmp_path / "s.wav"
    f.write_bytes(b"x")
    c = mg._copy_for_voices(str(f), ["b", "c"])
    assert set(c) == {"b", "c"} and all(open(p, "rb").read() == b"x" for p in c.values())
