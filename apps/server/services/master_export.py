"""Writes a mastered song in the formats the user picks: WAV / AIFF / FLAC / ALAC (16, 24 or 32-bit float), MP3, AAC,
OGG Vorbis and Opus, at the chosen sample rate, with TPDF dither when the bit depth is reduced, and with metadata
(title, artist, album, year, ISRC, comment, cover picture).

The source is the float WAV the app renders through the mastering chain. PCM formats are written with soundfile,
the compressed ones with ffmpeg (from PATH, or the copy that comes with the imageio-ffmpeg package, which is
installed on first use). Tags are written with mutagen afterwards, the same way for every format."""
from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

from services.library import resample

# id -> (extension, label)
FORMATS = {
    "wav": ("wav", "WAV"), "aiff": ("aiff", "AIFF"), "flac": ("flac", "FLAC"), "alac": ("m4a", "ALAC (Apple Lossless)"),
    "mp3": ("mp3", "MP3"), "aac": ("m4a", "AAC"), "ogg": ("ogg", "OGG Vorbis"), "opus": ("opus", "Opus"),
}
LOSSY = {"mp3", "aac", "ogg", "opus"}


def ffmpeg_exe(install: bool = True) -> str | None:
    """ffmpeg from PATH, else the one of imageio-ffmpeg (installed once into the backend's Python if missing)."""
    found = shutil.which("ffmpeg")
    if found:
        return found
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:  # noqa: BLE001
        pass
    if not install:
        return None
    r = subprocess.run([sys.executable, "-m", "pip", "install", "--disable-pip-version-check", "imageio-ffmpeg"],
                       capture_output=True, text=True,
                       creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    if r.returncode != 0:
        return None
    try:
        import importlib
        importlib.invalidate_caches()
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:  # noqa: BLE001
        return None


def safe_name(name: str) -> str:
    base = re.sub(r'[<>:"/\\|?*\x00-\x1f]+', " ", name or "master")
    return re.sub(r"\s+", " ", base).strip(" .")[:120] or "master"


def unique(path: Path) -> Path:
    n, p = 2, path
    while p.exists():
        p = path.with_name(f"{path.stem} ({n}){path.suffix}")
        n += 1
    return p


def quantize(data: np.ndarray, bits: int, dither: bool) -> np.ndarray:
    """Float audio for a bit depth: TPDF dither of 1 LSB (when asked), then rounded to the grid of that depth."""
    if bits >= 32:
        return data.astype(np.float32)
    lsb = 1.0 / (2 ** (bits - 1))
    out = data.astype(np.float64)
    if dither:
        rng = np.random.default_rng()
        out = out + (rng.random(out.shape) - rng.random(out.shape)) * lsb
    out = np.round(out / lsb) * lsb
    return np.clip(out, -1.0, 1.0 - lsb).astype(np.float32)


def write_one(data: np.ndarray, sr: int, out: dict, dest: Path, dither: bool) -> None:
    import soundfile as sf
    fmt = out["format"]
    rate = int(out.get("sampleRate") or sr)
    if fmt == "opus":
        rate = 48000                                      # Opus always runs at 48 kHz
    bits = int(out.get("bits") or 24)
    audio = resample(data, sr, rate) if rate != sr else data
    if fmt in ("wav", "aiff", "flac"):
        if fmt == "flac" and bits > 24:
            bits = 24
        subtype = {16: "PCM_16", 24: "PCM_24", 32: "FLOAT"}[bits if bits in (16, 24, 32) else 24]
        sf.write(str(dest), quantize(audio, bits, dither), rate, format={"wav": "WAV", "aiff": "AIFF", "flac": "FLAC"}[fmt],
                 subtype=subtype)
        return
    ff = ffmpeg_exe()
    if not ff:
        raise RuntimeError("This format needs ffmpeg, which could not be found or installed. Choose WAV, AIFF or FLAC, "
                           "or install ffmpeg.")
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "in.wav"
        if fmt == "alac":
            b = 16 if bits == 16 else 24
            sf.write(str(src), quantize(audio, b, dither), rate, subtype="PCM_16" if b == 16 else "PCM_24")
            codec = ["-c:a", "alac", "-sample_fmt", "s16p" if b == 16 else "s32p"]
        else:
            sf.write(str(src), audio.astype(np.float32), rate, subtype="FLOAT")   # the encoder gets full resolution
            kbps = int(out.get("kbps") or 320)
            vbr = bool(out.get("vbr"))
            if fmt == "mp3":
                codec = ["-c:a", "libmp3lame"] + (["-q:a", "0"] if vbr else ["-b:a", f"{kbps}k"])
            elif fmt == "aac":
                codec = ["-c:a", "aac", "-b:a", f"{min(kbps, 320)}k"]
            elif fmt == "ogg":
                codec = ["-c:a", "libvorbis"] + (["-q:a", "8"] if vbr else ["-b:a", f"{kbps}k"])
            else:
                codec = ["-c:a", "libopus", "-b:a", f"{min(kbps, 256)}k"]
        r = subprocess.run([ff, "-y", "-loglevel", "error", "-i", str(src), "-vn", *codec, str(dest)],
                           capture_output=True, text=True, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        if r.returncode != 0:
            raise RuntimeError(f"ffmpeg failed: {(r.stderr or '')[-240:]}")


# A source above this size (a DJ set: 3 hours of float stereo is 4.7 GB) is never loaded into memory: ffmpeg converts it
# from the file, piece by piece, to every output format (resampling and dithering included).
BIG_SOURCE_BYTES = 1_200_000_000


def write_one_stream(source: str, out: dict, dest: Path, dither: bool) -> None:
    ff = ffmpeg_exe()
    if not ff:
        raise RuntimeError("Songs this long are written with ffmpeg, which could not be found or installed.")
    fmt = out["format"]
    bits = int(out.get("bits") or 24)
    rate = 48000 if fmt == "opus" else int(out.get("sampleRate") or 0)
    kbps = int(out.get("kbps") or 320)
    vbr = bool(out.get("vbr"))
    if fmt == "wav":
        codec = ["-c:a", {16: "pcm_s16le", 24: "pcm_s24le", 32: "pcm_f32le"}.get(bits, "pcm_s24le")]
    elif fmt == "aiff":
        codec = ["-c:a", {16: "pcm_s16be", 24: "pcm_s24be", 32: "pcm_s32be"}.get(bits, "pcm_s24be")]
    elif fmt == "flac":
        codec = ["-c:a", "flac"] + (["-sample_fmt", "s16"] if bits == 16 else ["-sample_fmt", "s32", "-bits_per_raw_sample", "24"])
    elif fmt == "alac":
        codec = ["-c:a", "alac", "-sample_fmt", "s16p" if bits == 16 else "s32p"]
    elif fmt == "mp3":
        codec = ["-c:a", "libmp3lame"] + (["-q:a", "0"] if vbr else ["-b:a", f"{kbps}k"])
    elif fmt == "aac":
        codec = ["-c:a", "aac", "-b:a", f"{min(kbps, 320)}k"]
    elif fmt == "ogg":
        codec = ["-c:a", "libvorbis"] + (["-q:a", "8"] if vbr else ["-b:a", f"{kbps}k"])
    else:
        codec = ["-c:a", "libopus", "-b:a", f"{min(kbps, 256)}k"]
    # TPDF dither where the bit depth is reduced (16 bit is the audible case; at 24 bit it is far below hearing)
    af = ["-af", "aresample=dither_method=triangular"] if dither and fmt in ("wav", "aiff", "flac", "alac") and bits == 16 else []
    cmd = [ff, "-y", "-loglevel", "error", "-i", source, "-vn", *(["-ar", str(rate)] if rate else []), *af, *codec, str(dest)]
    r = subprocess.run(cmd, capture_output=True, text=True, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    if r.returncode != 0:
        raise RuntimeError(f"ffmpeg failed: {(r.stderr or '')[-240:]}")


def tag(path: Path, fmt: str, meta: dict, cover: str | None) -> None:
    """Title, artist, album, year, ISRC, comment and the cover picture, in each format's own way."""
    meta = {k: str(v).strip() for k, v in (meta or {}).items() if v is not None and str(v).strip()}
    pic = Path(cover).read_bytes() if cover and Path(cover).exists() else None
    mime = "image/png" if cover and cover.lower().endswith(".png") else "image/jpeg"
    if not meta and not pic:
        return
    if fmt in ("mp3", "wav", "aiff"):
        from mutagen.id3 import APIC, COMM, ID3, TALB, TDRC, TIT2, TPE1, TRCK, TSRC
        if fmt == "mp3":
            try:
                tags = ID3(str(path))
            except Exception:  # noqa: BLE001
                tags = ID3()
        else:
            from mutagen.aiff import AIFF
            from mutagen.wave import WAVE
            f = (WAVE if fmt == "wav" else AIFF)(str(path))
            if f.tags is None:
                f.add_tags()
            tags = f.tags
        for key, frame in (("title", TIT2), ("artist", TPE1), ("album", TALB), ("year", TDRC), ("isrc", TSRC), ("track", TRCK)):
            if key in meta:
                tags.add(frame(encoding=3, text=meta[key]))
        if "comment" in meta:
            tags.add(COMM(encoding=3, lang="eng", desc="", text=meta["comment"]))
        if pic:
            tags.add(APIC(encoding=3, mime=mime, type=3, desc="Cover", data=pic))
        if fmt == "mp3":
            tags.save(str(path))
        else:
            f.save()
    elif fmt == "flac" or fmt in ("ogg", "opus"):
        from mutagen.flac import FLAC, Picture
        if fmt == "flac":
            f = FLAC(str(path))
        elif fmt == "ogg":
            from mutagen.oggvorbis import OggVorbis
            f = OggVorbis(str(path))
        else:
            from mutagen.oggopus import OggOpus
            f = OggOpus(str(path))
        names = {"title": "TITLE", "artist": "ARTIST", "album": "ALBUM", "year": "DATE", "isrc": "ISRC", "comment": "COMMENT", "track": "TRACKNUMBER"}
        for k, v in meta.items():
            if k in names:
                f[names[k]] = v
        if pic:
            p = Picture()
            p.type, p.mime, p.desc, p.data = 3, mime, "Cover", pic
            if fmt == "flac":
                f.add_picture(p)
            else:
                import base64
                f["METADATA_BLOCK_PICTURE"] = [base64.b64encode(p.write()).decode("ascii")]
        f.save()
    elif fmt in ("aac", "alac"):
        from mutagen.mp4 import MP4, MP4Cover, MP4FreeForm
        f = MP4(str(path))
        names = {"title": "\xa9nam", "artist": "\xa9ART", "album": "\xa9alb", "year": "\xa9day", "comment": "\xa9cmt"}
        for k, v in meta.items():
            if k in names:
                f[names[k]] = [v]
        if meta.get("track", "").isdigit():
            f["trkn"] = [(int(meta["track"]), 0)]
        if "isrc" in meta:
            f["----:com.apple.iTunes:ISRC"] = [MP4FreeForm(meta["isrc"].encode("utf-8"))]
        if pic:
            f["covr"] = [MP4Cover(pic, imageformat=MP4Cover.FORMAT_PNG if mime == "image/png" else MP4Cover.FORMAT_JPEG)]
        f.save()


def export(source: str, folder: str, name: str, outputs: list[dict], dither: bool = True,
           meta: dict | None = None, cover: str | None = None) -> list[dict]:
    """Writes every requested output; returns [{format, path}] or [{format, error}] per output."""
    import soundfile as sf
    big = os.path.getsize(source) > BIG_SOURCE_BYTES
    data, sr = (None, 0) if big else sf.read(source, dtype="float32", always_2d=True)
    dest_dir = Path(folder)
    dest_dir.mkdir(parents=True, exist_ok=True)
    results = []
    exts = [FORMATS[o["format"]][0] for o in outputs if o.get("format") in FORMATS]
    for out in outputs:
        fmt = out.get("format")
        if fmt not in FORMATS:
            results.append({"format": fmt, "error": f"Unknown format: {fmt}"})
            continue
        ext = FORMATS[fmt][0]
        suffix = ""
        if exts.count(ext) > 1 or out.get("suffix"):        # two files would get the same name
            suffix = " " + (out.get("suffix") or (f"{fmt.upper()} {out.get('bits') or ''}".strip()))
        dest = unique(dest_dir / f"{safe_name(name)}{suffix}.{ext}")
        try:
            if big:
                write_one_stream(source, out, dest, dither)
            else:
                write_one(data, sr, out, dest, dither)
            try:
                tag(dest, fmt, meta or {}, cover)
            except Exception as e:  # noqa: BLE001 - the audio is fine; say that the tags are missing
                results.append({"format": fmt, "path": str(dest), "warning": f"tags not written: {e}"})
                continue
            results.append({"format": fmt, "path": str(dest)})
        except Exception as e:  # noqa: BLE001
            if dest.exists() and dest.stat().st_size == 0:
                os.unlink(dest)
            results.append({"format": fmt, "error": str(e)})
    return results


def join_album(sources: list[str], gap_s: float, dest: str) -> str:
    """The songs of an album one after the other, with gap_s seconds of silence between them, as one float WAV
    (written song by song, so only one song is in memory at a time). Returns dest."""
    import numpy as np
    import soundfile as sf
    if not sources:
        raise ValueError("No songs.")
    sr = sf.info(sources[0]).samplerate
    with sf.SoundFile(dest, "w", samplerate=sr, channels=2, subtype="FLOAT") as out:
        for i, src in enumerate(sources):
            data, r = sf.read(src, dtype="float32", always_2d=True)
            if r != sr:
                raise ValueError(f"{src}: sample rate {r} differs from {sr}")
            if data.shape[1] == 1:
                data = np.repeat(data, 2, axis=1)
            out.write(data[:, :2])
            if i < len(sources) - 1 and gap_s > 0:
                out.write(np.zeros((int(round(gap_s * sr)), 2), np.float32))
    return dest


# ── opening a compressed file for Mastering: ffmpeg writes a temporary WAV, with real progress ─────────────────────────

_open_jobs: dict[str, dict] = {}


def start_open_job(source: str) -> str:
    """Converts any audio file ffmpeg reads (MP3, FLAC, M4A, ...) to a 48 kHz stereo 24-bit WAV in the background.
    The page polls open_job_state(); the temporary file is deleted by the page after it has read it."""
    import threading
    import time
    import uuid
    jid = uuid.uuid4().hex[:10]
    out = os.path.join(tempfile.gettempdir(), f"ams-open-{jid}.wav")
    job = {"state": "starting", "fraction": 0.0, "path": out, "error": None, "started": time.time(), "duration": 0.0}
    _open_jobs[jid] = job

    def run() -> None:
        try:
            exe = ffmpeg_exe()
            if not exe:
                raise RuntimeError("ffmpeg is not available and could not be installed")
            job["state"] = "converting"
            cmd = [exe, "-hide_banner", "-nostdin", "-y", "-i", source, "-vn", "-ac", "2", "-ar", "48000",
                   "-c:a", "pcm_s24le", "-progress", "pipe:1", "-nostats", out]
            p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, errors="replace",
                                 creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
            err_lines: list[str] = []

            def read_err() -> None:
                for line in p.stderr:                       # type: ignore[union-attr]
                    err_lines.append(line)
                    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", line)
                    if m and not job["duration"]:
                        job["duration"] = int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])
                    del err_lines[:-30]

            t = threading.Thread(target=read_err, daemon=True)
            t.start()
            for line in p.stdout:                           # type: ignore[union-attr]
                if line.startswith("out_time_us=") or line.startswith("out_time_ms="):
                    try:
                        sec = int(line.split("=")[1]) / 1e6
                    except ValueError:
                        continue
                    if job["duration"] > 0:
                        job["fraction"] = max(0.0, min(0.999, sec / job["duration"]))
            p.wait()
            t.join(timeout=2)
            if p.returncode != 0:
                raise RuntimeError("ffmpeg could not read this file: " + " ".join(err_lines[-3:]).strip()[:300])
            job["fraction"], job["state"] = 1.0, "done"
        except Exception as e:  # noqa: BLE001
            job["state"], job["error"] = "error", str(e)
            try:
                os.unlink(out)
            except OSError:
                pass

    threading.Thread(target=run, daemon=True).start()
    return jid


def open_job_state(jid: str) -> dict | None:
    import time
    job = _open_jobs.get(jid)
    if not job:
        return None
    el = time.time() - job["started"]
    f = job["fraction"]
    return {"state": job["state"], "fraction": f, "path": job["path"] if job["state"] == "done" else None,
            "error": job["error"], "elapsed": el, "eta": (el * (1 - f) / f) if 0.02 < f < 1 else None}


def close_open_job(jid: str) -> None:
    job = _open_jobs.pop(jid, None)
    if job:
        try:
            os.unlink(job["path"])
        except OSError:
            pass
