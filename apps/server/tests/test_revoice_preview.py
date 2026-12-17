import pytest

pytest.importorskip("soundfile")
import numpy as np

from api.routes import music_gen as mg
from services import revoice


def test_excerpt_is_the_part_with_the_most_singing():
    sr = 1000
    v = np.zeros((100 * sr, 2), dtype="float32")
    v[50 * sr:70 * sr] = 0.5
    a, b = revoice.pick_excerpt(v, sr)
    assert b - a == int(revoice.EXCERPT_SECONDS * sr) and 50 * sr <= a and b <= 70 * sr
    assert revoice.pick_excerpt(v[:10 * sr], sr) == (0, 10 * sr)


def test_preview_job_makes_one_clip_per_voice_and_skips_a_failing_voice(monkeypatch, tmp_path):
    sr = 1000
    v = np.full((30 * sr, 2), 0.3, dtype="float32")
    m = np.zeros_like(v)
    src = tmp_path / "song.wav"
    src.write_bytes(b"x")
    monkeypatch.setattr(revoice, "separate_cached", lambda p: (v, m, sr))
    monkeypatch.setattr(revoice, "_has_vocals", lambda a, b: True)
    monkeypatch.setattr(revoice, "voice_name", lambda x: x.upper())

    def fake(voice, vocals, music, rate, steps, excerpt, report, cancelled):
        if voice == "bad":
            raise RuntimeError("boom")
        a, b = excerpt
        return vocals[a:b]
    monkeypatch.setattr(revoice, "sing_with", fake)
    mg._jobs["t1"] = {"id": "t1", "status": "queued", "warnings": [], "results": []}
    req = mg.RevoiceRequest(audio_file=str(src), mode="preview")
    mg._run_revoice("t1", req, ["a", "bad", "c"])
    job = mg._jobs["t1"]
    assert job["status"] == "done"
    assert [r["voice"] for r in job["results"]] == ["a", "c"]
    assert all(r["preview"] and r["audio_file"].endswith(".wav") for r in job["results"])
    assert any("BAD" in w and "boom" in w for w in job["warnings"])


def test_cancel_before_start_makes_a_cancelled_job(tmp_path):
    src = tmp_path / "s.wav"
    src.write_bytes(b"x")
    mg._jobs["t2"] = {"id": "t2", "status": "queued", "warnings": [], "results": [], "cancel": True}
    mg._run_revoice("t2", mg.RevoiceRequest(audio_file=str(src)), ["a"])
    assert mg._jobs["t2"]["status"] == "cancelled"
