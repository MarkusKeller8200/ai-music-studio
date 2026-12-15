"""ACE Music v1 Flash, through the ACE Music program the user installed themselves (https://acemusic.ai).

ACE Music runs a small service on this computer (127.0.0.1, port 23765 or the next free one up to 23784). It is
not part of AI Music Studio: this module only finds it and talks to its HTTP API (docs/API.md of the ACE Music
repository): POST /api/sessions starts a song, GET /api/sessions/{id} gives its status, GET /api/sessions/{id}/wav
the audio. Nothing is downloaded or installed here. The licence of the model asks that "ACE Music" with a link to
https://acemusic.ai is shown where the music is made (Create) and on the About page.
"""
from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.request

PORTS = range(23765, 23785)
HOME = "https://acemusic.ai"
DOWNLOAD = "https://github.com/ACE-Music/ACE-Music-V1-Flash/releases/latest"
ENGINE_ID = "ace-music-flash"


class AceMusicError(RuntimeError):
    pass


def _get(url: str, timeout: float = 3.0) -> bytes:
    with urllib.request.urlopen(url, timeout=timeout) as r:
        return r.read()


def _json(url: str, body: dict | None = None, timeout: float = 15.0) -> dict:
    data = None if body is None else json.dumps(body).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"} if data is not None else {})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8") or "{}")
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read().decode("utf-8")).get("error") or ""
        except Exception:  # noqa: BLE001
            msg = ""
        raise AceMusicError(f"ACE Music answered {e.code}" + (f": {msg}" if msg else "")) from e


def _identify(base: str, timeout: float) -> str | None:
    try:
        ident = json.loads(_get(base + "/api/identity", timeout).decode("utf-8"))
    except Exception:  # noqa: BLE001
        return None
    return base if isinstance(ident, dict) and ident.get("service") == "acemusic" else None


def find_service(timeout: float = 0.6) -> str | None:
    """The address of the running ACE Music service (http://127.0.0.1:PORT), or None.
    All ports are asked at the same time: one after the other, a closed port can take up to a second on Windows,
    which made the model list wait about 15 seconds when ACE Music was not running (the lowest port still wins)."""
    env = os.environ.get("ACEMUSIC_URL", "").strip().rstrip("/")
    ports = [env] if env else [f"http://127.0.0.1:{p}" for p in PORTS]
    if len(ports) == 1:
        return _identify(ports[0], timeout)
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(max_workers=len(ports)) as ex:
        for found in ex.map(lambda b: _identify(b, timeout), ports):
            if found:
                return found
    return None


def status() -> dict:
    """{running, url, version, readiness, busy}: what the Create page shows."""
    base = find_service()
    if not base:
        return {"running": False, "url": "", "version": "", "readiness": "", "busy": False}
    try:
        info = json.loads(_get(base + "/api/info", 3.0).decode("utf-8"))
    except Exception:  # noqa: BLE001
        info = {}
    return {"running": True, "url": base, "version": str(info.get("version", "")),
            "readiness": str(info.get("readiness", "")), "busy": bool(info.get("busy"))}


def _request_body(song: dict) -> dict:
    body: dict = {"caption": (song.get("caption") or "").strip() or "music", "streaming": False}
    if song.get("lyrics") and not song.get("instrumental"):
        body["lyrics"] = song["lyrics"]
    if song.get("seconds"):
        body["duration"] = float(song["seconds"])
    if song.get("seed") is not None:
        body["seed"] = int(song["seed"])
    if song.get("bpm"):
        body["bpm"] = int(song["bpm"])
    if song.get("key"):
        body["keyscale"] = str(song["key"])
    ts = str(song.get("time_signature") or "").split("/")[0].strip()
    if ts.isdigit():
        body["timesignature"] = int(ts)
    return body


def generate(song: dict, out_wav: str, on_stage=None, cancelled=None, poll: float = 2.0, limit_s: float = 3600.0) -> float:
    """Make one song and save it as a WAV file. Returns its length in seconds."""
    base = find_service()
    if not base:
        raise AceMusicError("ACE Music is not running. This model works only with an NVIDIA graphics card and the ACE Music app (https://acemusic.ai): start that app (it starts its service), then try again. On AMD or Intel cards use the other models.")
    say = on_stage or (lambda st, tx: None)
    say("render", "ACE Music: starting the song")
    made = _json(base + "/api/sessions", _request_body(song))
    sid = made.get("id")
    if not sid:
        raise AceMusicError("ACE Music did not start the song (no id in its answer).")
    t0 = time.time()
    state = str(made.get("status", ""))
    try:
        while state not in ("complete", "stopped", "failed"):
            if cancelled and cancelled():
                try:
                    _json(f"{base}/api/sessions/{sid}/stop", {})
                except AceMusicError:
                    pass
                raise AceMusicError("Cancelled.")
            if time.time() - t0 > limit_s:
                raise AceMusicError("ACE Music took too long (over an hour); the song was stopped.")
            time.sleep(poll)
            state = str(_json(f"{base}/api/sessions/{sid}").get("status", ""))
            say("render", "ACE Music: " + ("waiting in its queue" if state in ("created", "queued") else "composing the song"))
    except AceMusicError:
        raise
    if state == "failed":
        raise AceMusicError("ACE Music could not make the song (see its own window or log for the reason).")
    say("finish", "ACE Music: fetching the song")
    try:
        data = _get(f"{base}/api/sessions/{sid}/wav", 600.0)
    except urllib.error.HTTPError as e:
        raise AceMusicError(f"ACE Music has no audio for this song ({e.code}).") from e
    if len(data) < 64:
        raise AceMusicError("ACE Music returned an empty audio file.")
    with open(out_wav, "wb") as f:
        f.write(data)
    return _wav_seconds(data)


def _wav_seconds(data: bytes) -> float:
    """Length of a WAV from its header (PCM or float); 0 if it cannot be read."""
    try:
        if data[:4] != b"RIFF" or data[8:12] != b"WAVE":
            return 0.0
        pos, rate, block = 12, 0, 0
        while pos + 8 <= len(data):
            cid, size = data[pos:pos + 4], int.from_bytes(data[pos + 4:pos + 8], "little")
            if cid == b"fmt ":
                rate = int.from_bytes(data[pos + 12:pos + 16], "little")
                block = int.from_bytes(data[pos + 20:pos + 22], "little")
            elif cid == b"data":
                n = size if pos + 8 + size <= len(data) else len(data) - pos - 8
                return round(n / block / rate, 2) if rate and block else 0.0
            pos += 8 + size + (size & 1)
    except Exception:  # noqa: BLE001
        pass
    return 0.0
