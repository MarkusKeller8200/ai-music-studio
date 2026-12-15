"""ACE Music v1 Flash through its local service (services/acemusic_ext.py).

The real service needs a GPU and several GB of models, so a small stand-in speaks the same HTTP API (docs/API.md of the
ACE Music repository): /api/identity, /api/info, POST /api/sessions, GET /api/sessions/{id}, .../wav, .../stop.
"""
import json
import os
import struct
import sys
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services import acemusic_ext as ace  # noqa: E402


def _wav(seconds: float = 1.0, rate: int = 48000) -> bytes:
    n = int(seconds * rate)
    data = b"\x00\x00" * 2 * n
    return (b"RIFF" + struct.pack("<I", 36 + len(data)) + b"WAVEfmt " + struct.pack("<IHHIIHH", 16, 1, 2, rate, rate * 4, 4, 16)
            + b"data" + struct.pack("<I", len(data)) + data)


class Fake(BaseHTTPRequestHandler):
    seen: list = []
    polls = 0
    fail = False
    stopped = False

    def log_message(self, *a):  # noqa: D102
        pass

    def _send(self, obj, code=200, raw=None):
        body = raw if raw is not None else json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):  # noqa: N802
        if self.path == "/api/identity":
            return self._send({"service": "acemusic", "version": "1.2.3"})
        if self.path == "/api/info":
            return self._send({"version": "1.2.3", "readiness": "ready", "busy": False})
        if self.path == "/api/sessions/abc":
            Fake.polls += 1
            st = "failed" if Fake.fail else ("running" if Fake.polls < 2 else "complete")
            return self._send({"id": "abc", "status": st})
        if self.path == "/api/sessions/abc/wav":
            return self._send(None, raw=_wav(1.5))
        self._send({"error": "no"}, 404)

    def do_POST(self):  # noqa: N802
        n = int(self.headers.get("Content-Length") or 0)
        body = json.loads(self.rfile.read(n) or b"{}")
        if self.path == "/api/sessions":
            Fake.seen.append(body)
            return self._send({"id": "abc", "status": "queued", "options": body})
        if self.path == "/api/sessions/abc/stop":
            Fake.stopped = True
            return self._send({"id": "abc", "status": "stopped"})
        self._send({"error": "no"}, 404)


@pytest.fixture()
def service(monkeypatch):
    Fake.seen, Fake.polls, Fake.fail, Fake.stopped = [], 0, False, False
    srv = HTTPServer(("127.0.0.1", 0), Fake)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    monkeypatch.setenv("ACEMUSIC_URL", f"http://127.0.0.1:{srv.server_port}")
    yield srv
    srv.shutdown()


def test_no_service_found(monkeypatch):
    monkeypatch.setenv("ACEMUSIC_URL", "http://127.0.0.1:9")      # nothing listens there
    assert ace.find_service() is None
    assert ace.status()["running"] is False
    with pytest.raises(ace.AceMusicError, match="not running"):
        ace.generate({"caption": "x"}, "unused.wav")


def test_status_and_identity(service):
    assert ace.find_service().startswith("http://127.0.0.1:")
    st = ace.status()
    assert st["running"] and st["version"] == "1.2.3" and st["readiness"] == "ready"


def test_other_program_is_not_taken_for_acemusic(monkeypatch):
    class Other(Fake):
        def do_GET(self):  # noqa: N802
            self._send({"service": "something else"})
    srv = HTTPServer(("127.0.0.1", 0), Other)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    monkeypatch.setenv("ACEMUSIC_URL", f"http://127.0.0.1:{srv.server_port}")
    assert ace.find_service() is None
    srv.shutdown()


def test_request_body():
    b = ace._request_body({"caption": " jazz ", "lyrics": "[Verse]\nhi", "instrumental": False, "seconds": 90, "seed": 5,
                           "bpm": 120, "key": "C major", "time_signature": "4/4"})
    assert b == {"caption": "jazz", "streaming": False, "lyrics": "[Verse]\nhi", "duration": 90.0, "seed": 5, "bpm": 120,
                 "keyscale": "C major", "timesignature": 4}
    assert "lyrics" not in ace._request_body({"caption": "x", "lyrics": "la", "instrumental": True})
    assert ace._request_body({})["caption"] == "music"


def test_whole_chain(service, tmp_path):
    stages = []
    out = tmp_path / "song.wav"
    secs = ace.generate({"caption": "piano", "seconds": 30, "seed": 7}, str(out), on_stage=lambda s, t: stages.append(t), poll=0.01)
    assert secs == 1.5 and out.read_bytes()[:4] == b"RIFF"
    assert Fake.seen[0]["caption"] == "piano" and Fake.seen[0]["duration"] == 30.0 and Fake.seen[0]["seed"] == 7
    assert any("composing" in t or "queue" in t for t in stages) and stages[-1].endswith("fetching the song")


def test_failed_song(service, tmp_path):
    Fake.fail = True
    with pytest.raises(ace.AceMusicError, match="could not make"):
        ace.generate({"caption": "x"}, str(tmp_path / "a.wav"), poll=0.01)


def test_cancel_stops_the_song(service, tmp_path):
    with pytest.raises(ace.AceMusicError, match="Cancelled"):
        ace.generate({"caption": "x"}, str(tmp_path / "a.wav"), cancelled=lambda: True, poll=0.01)
    assert Fake.stopped


def test_wav_seconds():
    assert ace._wav_seconds(_wav(2.0)) == 2.0
    assert ace._wav_seconds(b"junk") == 0.0


def test_ports_are_asked_at_the_same_time(monkeypatch):
    """A closed port can take a second on Windows: 20 ports one after the other made the model list wait 15 s."""
    import time
    monkeypatch.delenv("ACEMUSIC_URL", raising=False)

    def slow(url, timeout=3.0):
        time.sleep(0.3)
        raise OSError("closed")
    monkeypatch.setattr(ace, "_get", slow)
    t = time.time()
    assert ace.find_service() is None
    assert time.time() - t < 1.5
