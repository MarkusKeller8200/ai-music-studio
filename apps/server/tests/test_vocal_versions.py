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


def test_a_cancelled_or_failed_voice_change_makes_no_take(tmp_path, monkeypatch):
    f = tmp_path / "s.wav"
    f.write_bytes(b"x")
    copies = mg._copy_for_voices(str(f), ["b", "c"])
    kept = []
    monkeypatch.setattr(mg, "_finalize", lambda w, r, wn: w)
    monkeypatch.setattr(mg, "_keep", lambda *a, **k: kept.append(1) or {"audio_file": "x"})
    from services import revoice
    monkeypatch.setattr(revoice, "voice_name", lambda v: v)
    calls = {"n": 0}

    def fake(job, wav, req, label, warnings):
        calls["n"] += 1
        if calls["n"] == 1:
            warnings.append("failed")                   # voice "b" fails
        else:
            job["cancel"] = True                        # cancelled during "c"
        return wav
    monkeypatch.setattr(mg, "_revoice", fake)
    res, warns = [], []
    mg._vocal_versions({}, _req(), copies, "", 1, 3.0, "ace-step-1.5", res, warns)
    assert res == [] and kept == []
