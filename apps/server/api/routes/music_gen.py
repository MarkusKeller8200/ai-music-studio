"""Full-song generation (ACE-Step) with LoRA support, tuned for 8 GB VRAM / 12 GB RAM."""
from __future__ import annotations

import inspect
import json
import os
import random
import re
import shutil
import subprocess
import tempfile
import threading
import time
import uuid
import wave
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from services.resource_profile import get_resources, resources
from services.precision import ace_dtype, is_dtype_error

router = APIRouter()

HOME = Path(os.environ.get("AMS_HOME", Path.home() / ".ai-music-studio"))
LORA_DIR = HOME / "loras"
LORA_INDEX = LORA_DIR / "index.json"
MODEL_DIR = Path(os.environ.get("AMS_ACESTEP_DIR", HOME / "models" / "ace-step"))
LORA_EXTS = {".safetensors", ".pt", ".bin"}

_jobs: dict[str, dict] = {}
_gen_lock = threading.Lock()
_pipeline = None


# ─── LoRA registry ────────────────────────────────────────────────────────────

def _load_index() -> list[dict]:
    if LORA_INDEX.exists():
        try:
            return json.loads(LORA_INDEX.read_text(encoding="utf-8"))
        except Exception:
            return []
    return []


def _save_index(items: list[dict]) -> None:
    LORA_DIR.mkdir(parents=True, exist_ok=True)
    LORA_INDEX.write_text(json.dumps(items, indent=2), encoding="utf-8")


def _scan_loras() -> list[dict]:
    """Merge the saved index with any LoRA files/folders dropped into LORA_DIR."""
    items = {i["id"]: i for i in _load_index() if Path(i["path"]).exists()}
    if LORA_DIR.exists():
        for p in LORA_DIR.iterdir():
            if p.name == "index.json" or p.name.startswith("."):   # ".engine" holds staged adapters
                continue
            subs = [d for d in sorted(p.iterdir()) if d.is_dir() and (d / "adapter_config.json").exists()] \
                if p.is_dir() and not (p / "adapter_config.json").exists() else []
            if subs:
                # a pack of several LoRAs (one folder each, like "...-5-LoRAs"): each one can be chosen on its own
                for d in subs:
                    lid = f"{p.name}/{d.name}"
                    items.setdefault(lid, {"id": lid, "name": f"{p.name} / {d.name}", "kind": "style",
                                           "path": str(d), "tags": [], "default_strength": 1.0})
                continue
            if p.is_dir() or p.suffix.lower() in LORA_EXTS:
                lid = p.stem if p.is_file() else p.name
                items.setdefault(lid, {
                    "id": lid, "name": lid, "kind": "style",
                    "path": str(p), "tags": [], "default_strength": 1.0,
                })
    return sorted(items.values(), key=lambda x: x["name"].lower())


def _engine_lora_dir(entry: dict) -> str:
    """ACE-Step loads a LoRA from a FOLDER that holds pytorch_lora_weights.safetensors (or a
    Hugging Face repo id), never from a single file. Stage single files into such a folder."""
    p = Path(entry["path"])
    wanted = "pytorch_lora_weights.safetensors"
    if p.is_dir():
        if (p / wanted).exists():
            return str(p)
        candidates = sorted(p.glob("*.safetensors"))
        if not candidates:
            raise RuntimeError(f"The LoRA folder '{p.name}' has no .safetensors file.")
        src = candidates[0]
    else:
        src = p
    stage = LORA_DIR / ".engine" / re.sub(r"[^\w.-]+", "_", entry["id"])
    target = stage / wanted
    stage.mkdir(parents=True, exist_ok=True)
    if not target.exists() or target.stat().st_size != src.stat().st_size:
        if target.exists():
            target.unlink()
        try:
            os.link(src, target)            # no extra disk space on the same volume
        except OSError:
            shutil.copy2(src, target)
    return str(stage)


def lora_compat(entry: dict) -> tuple[bool, str]:
    """Is this LoRA made for ACE-Step v1? Its transformer names the attention layers to_q / to_k / to_v /
    linear_q ...; LoRAs for language models (LLaMA, MusicGen, Qwen) target q_proj / k_proj / v_proj and cannot load."""
    p = Path(entry["path"])
    files = [p] if p.is_file() else sorted(p.glob("*.safetensors"))
    if not files:
        return True, ""                         # nothing to inspect: let the engine decide
    try:
        from safetensors import safe_open
        with safe_open(str(files[0]), framework="pt") as f:
            keys = list(f.keys())
    except Exception:
        return True, ""
    text = " ".join(keys)
    ace = any(t in text for t in ("to_q", "to_k", "to_v", "linear_q", "linear_k", "to_out", "speaker_embedder"))
    llm = any(t in text for t in ("q_proj", "k_proj", "v_proj", "o_proj"))
    if llm and not ace:
        return False, (f"The LoRA '{entry.get('name', p.name)}' was made for a language-model architecture "
                       "(layers q_proj, k_proj, v_proj, o_proj), not for ACE-Step. It cannot be used here, so it was skipped.")
    if not ace:
        return False, (f"The LoRA '{entry.get('name', p.name)}' does not contain ACE-Step layers, so it was skipped. "
                       "Only LoRAs trained for ACE-Step v1 work with this engine.")
    return True, ""


class LoraImport(BaseModel):
    path: str
    name: str | None = None
    kind: str = "style"                 # style | artist | sound
    tags: list[str] = []
    copyFile: bool = True


def lora_family(entry: dict) -> str:
    """Which model a LoRA is made for: "1.5" (ACE-Step 1.5, the 2B turbo used here), "xl" (ACE-Step 1.5 XL),
    "v1" (ACE-Step v1) or "unknown". The Create page shows the LoRAs that fit the chosen model and greys out the rest."""
    try:
        path, why = ace15_adapter(entry)
        if path:
            return "1.5"
        if "XL model" in why:
            return "xl"
        ok, _ = lora_compat(entry)
        return "v1" if ok else "unknown"
    except Exception:  # noqa: BLE001
        return "unknown"


@router.get("/loras")
async def list_loras():
    return {"dir": str(LORA_DIR), "loras": [{**l, "family": lora_family(l)} for l in _scan_loras()]}


@router.post("/loras/import")
async def import_lora(req: LoraImport):
    src = Path(req.path)
    if not src.exists():
        raise HTTPException(400, f"Not found: {req.path}")
    if src.is_file() and src.suffix.lower() not in LORA_EXTS:
        raise HTTPException(400, f"Unsupported LoRA file type: {src.suffix}")
    LORA_DIR.mkdir(parents=True, exist_ok=True)
    dest = LORA_DIR / src.name
    if req.copyFile and not dest.exists():
        if src.is_dir():
            shutil.copytree(src, dest)
        else:
            shutil.copy2(src, dest)
    target = dest if req.copyFile else src
    lid = target.stem if target.is_file() else target.name
    items = [i for i in _load_index() if i["id"] != lid]
    entry = {
        "id": lid, "name": req.name or lid, "kind": req.kind,
        "path": str(target), "tags": req.tags, "default_strength": 1.0,
    }
    items.append(entry)
    _save_index(items)
    return entry


@router.delete("/loras/{lora_id}")
async def remove_lora(lora_id: str):
    items = _load_index()
    kept = [i for i in items if i["id"] != lora_id]
    if len(kept) == len(items):
        raise HTTPException(404, "LoRA not in index")
    _save_index(kept)
    return {"removed": lora_id}


# ─── Generation ───────────────────────────────────────────────────────────────

class LoraUse(BaseModel):
    id: str
    strength: float = Field(1.0, ge=0.0, le=2.0)


class LoraLayers(BaseModel):
    self_attention: float = 1.0
    cross_attention: float = 1.0
    mlp: float = 1.0
    condition: float = 1.0
    time: float = 1.0
    input: float = 1.0


class Dcw(BaseModel):
    mode: str = "off"
    strength: float = 0.1
    high_band: float = 0.0


class GenerateMusicRequest(BaseModel):
    compute: str = "auto"                   # auto | gpu | cpu
    precision: str = "auto"                 # auto | bf16 | fp32 (ACE-Step; older graphics cards always fp32)
    singer_voice: str = ""                  # a voice of the Vocal Editor: the song is sung again with it (services/revoice.py)
    singer_voices: list[str] = []           # vocal versions: besides the main take, one more take per voice (same music)
    engine: str = "ace-step"                # ace-step | musicgen-small | musicgen-medium | musicgen-large
    ui_settings: dict | None = None         # all settings of Create music: saved with the song, "Open in Create" restores them
    # song
    title: str = ""
    prompt: str = ""
    lyrics: str = ""
    tags: list[str] = []                    # saved with every song and loop in the library (searchable)
    preview: bool = False                   # short voice previews: kept out of the library
    instrumental: bool = False
    acapella: bool = False                  # only the voice: sung lyrics without any instruments
    loop: bool = False                      # a loop of exactly loop_bars bars that repeats seamlessly
    loop_bars: int = Field(4, ge=1, le=32)
    language: str | None = None
    voice: str = "any"                      # any | male | female
    # song parameters (None = let the engine decide)
    duration: int | None = Field(None, ge=5, le=600)
    bpm: int | None = Field(None, ge=30, le=300)
    key: str | None = None
    time_signature: str | None = None
    # source and reference
    source_track: str | None = None
    source_task: str = "cover"              # cover | repaint | extend
    source_strength: float = Field(0.7, ge=0.0, le=1.0)
    timbre_reference: str | None = None
    # LoRA
    loras: list[LoraUse] = []
    lora_layers: LoraLayers = LoraLayers()
    # quality
    think: bool = False
    steps: int = Field(40, ge=1, le=200)
    songs: int = Field(1, ge=1, le=8)
    variations: int = Field(1, ge=1, le=8)
    queue: int = Field(1, ge=1, le=16)
    randomize_seed: bool = True
    seed: int | None = None
    # language-model stage
    rewrite_style: bool = False
    temperature: float = 0.85
    cfg_scale: float = 2.0
    top_p: float = 0.9
    top_k: int = 0
    melodic_variation: float = 1.0
    negative_prompt: str = ""
    lm_seed: int | None = None
    audio_codes: str = ""
    # rendering
    guidance: float = 15.0
    shift: float = 3.0
    solver: str = "euler"                   # euler | heun | ...
    schedule: str = "linear-quadratic"
    dcw: Dcw = Dcw()
    custom_timesteps: str = ""
    retake: float = Field(0.0, ge=0.0, le=1.0)
    latent_shift: float = 0.0
    latent_scale: float = 1.0
    # output
    output_format: str = "flac"             # flac | mp3 | wav
    mp3_bitrate: int = 320
    fade_in: float = Field(0.0, ge=0.0)
    fade_out: float = Field(0.0, ge=0.0)


DEFAULT_REQUEST = GenerateMusicRequest().model_dump()
# Advanced fields that a given engine build may or may not understand
ADVANCED_FIELDS = [
    "think", "rewrite_style", "temperature", "cfg_scale", "top_p", "top_k", "melodic_variation",
    "negative_prompt", "lm_seed", "audio_codes", "shift", "schedule", "custom_timesteps",
    "latent_shift", "latent_scale", "lora_layers", "dcw",
]


def _silent_wav(path: str, seconds: int) -> None:
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(44100)
        w.writeframes(b"\x00\x00" * 2 * 44100 * min(seconds, 30))


_pipeline_dtype = ""


def _get_pipeline(choice: str = "auto", force_fp32: bool = False):
    """The ACE-Step pipeline in the number format this PC computes (services/precision.py); loaded again when that
    format changes (Precision in Create, or the automatic switch to float32 after an error of an older card)."""
    global _pipeline, _pipeline_dtype
    import torch
    res = resources()
    on_gpu = torch.cuda.is_available()
    want = "float32" if force_fp32 else ace_dtype(on_gpu, res.half_precision, res.ram_gb, choice)
    if _pipeline is not None and _pipeline_dtype == want:
        return _pipeline
    if _pipeline is not None:
        _pipeline = None
        import gc
        gc.collect()
        if on_gpu:
            torch.cuda.empty_cache()
    import acestep.pipeline_ace_step as _mod  # type: ignore
    from acestep.pipeline_ace_step import ACEStepPipeline  # type: ignore
    from services.audio_save import patch_torchaudio_load, patch_torchaudio_save
    patch_torchaudio_save()       # torchaudio 2.9+ saves through TorchCodec: without it ACE-Step failed when saving the song
    patch_torchaudio_load()       # ... and loads through it too: a Source Track did not load ("Failed to create AudioDecoder")

    _mod.tqdm = _tracked          # live step counter for the UI

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    _pipeline_dtype = want
    _pipeline = ACEStepPipeline(
        checkpoint_dir=str(MODEL_DIR),
        # bfloat16 only where it is computed (RTX 30 and newer, or a processor with little RAM), else float32
        dtype=want,
        torch_compile=False,
        cpu_offload=res.cpu_offload and on_gpu,      # offloading means GPU <-> RAM; pointless on a CPU
        overlapped_decode=res.low_memory,
    )
    return _pipeline


ACAPELLA_TAGS = "a cappella, solo vocals only, unaccompanied voice, no instruments, no drums, no music, dry studio vocal"
ACAPELLA_NEGATIVE = "instruments, drums, percussion, bass, guitar, piano, synth, strings, beat, accompaniment"
# "Instrumental" used to switch only the lyrics off: the model still sang or added vocal chops and choirs. Now the
# prompt says it too, and the same words go into the negative prompt of the engines that read one.
INSTRUMENTAL_TAGS = "no vocals, no singing, no voice, no choir"
INSTRUMENTAL_NEGATIVE = "vocals, singing, voice, choir, vocal chops, spoken words, rap, lyrics"


_VOCAL_WORDS = re.compile(r"\b(vocals?|voices?|sing(s|er|ers|ing)?|choir|rap|rapping|a ?cappella|acapella)\b", re.I)
_SECTION_TAG = re.compile(r"^\s*\[[^\]]+\]\s*$", re.M)


def _ace_lyrics(req: GenerateMusicRequest) -> str:
    """Lyrics as ACE-Step reads them best: with at least one structure tag ([verse], [chorus])."""
    if req.instrumental:
        return "[instrumental]"
    from services.lyric_tags import convert
    text = convert(req.lyrics.strip())[0]
    if text and not _SECTION_TAG.search(text):
        text = auto_structure(text)
    return text


def auto_structure(text: str) -> str:
    """Lyrics without section tags get a structure (same rules as the Create page's "Auto structure"): stanzas between
    empty lines become sections; a stanza that comes back is the chorus, the others verses; without a repeat they
    alternate verse / chorus. One long block is cut into stanzas of four lines first."""
    clean = text.replace("\r", "").strip()
    blocks = [b.strip() for b in re.split(r"\n\s*\n", clean) if b.strip()]
    if len(blocks) == 1:
        lines = [l.strip() for l in blocks[0].split("\n") if l.strip()]
        if len(lines) > 4:
            blocks = ["\n".join(lines[i:i + 4]) for i in range(0, len(lines), 4)]
    key = lambda b: re.sub(r"[^a-z0-9\u00c0-\u024f]+", " ", b.lower()).strip()  # noqa: E731
    count: dict[str, int] = {}
    for b in blocks:
        count[key(b)] = count.get(key(b), 0) + 1
    repeated = any(v > 1 for v in count.values())
    out = []
    for i, b in enumerate(blocks):
        chorus = count[key(b)] > 1 if repeated else (len(blocks) > 1 and i % 2 == 1)
        out.append(("[Chorus]" if chorus else "[Verse]") + "\n" + b)
    return "\n\n".join(out)


LOOP_TAGS = "loop, steady tempo, consistent groove, no intro, no outro"
LOOP_DEFAULT_BPM = 120


def beats_per_bar(sig: str | None) -> int:
    try:
        n = int(str(sig or "4/4").split("/")[0])
        return n if 1 <= n <= 16 else 4
    except ValueError:
        return 4


def _prepare_loop(req: GenerateMusicRequest, warnings: list[str]) -> None:
    """A loop needs a tempo, a bit more music than its length, and a format that loops without a gap."""
    from services.loopmake import needed_seconds
    if not req.loop:
        return
    if not req.bpm:
        req.bpm = LOOP_DEFAULT_BPM
        warnings.append(f"No BPM given: the loop is made at {LOOP_DEFAULT_BPM} BPM.")
    req.duration = max(10, needed_seconds(req.loop_bars, beats_per_bar(req.time_signature), req.bpm))
    if req.output_format == "mp3":
        req.output_format = "flac"
        warnings.append("Loops are saved as FLAC: MP3 adds a short silence at the start and would not loop seamlessly.")
    if req.fade_in or req.fade_out:
        req.fade_in = req.fade_out = 0.0
        warnings.append("Fades were switched off: a loop must play at full level at its ends.")


def _compose_prompt(req: GenerateMusicRequest) -> str:
    parts = [req.prompt.strip()] if req.prompt.strip() else []
    if parts and req.engine in ("ace-step-cpp", "ace-step-cpp-xl"):
        # the fast engines: the typical features of the named genre are added (services/style_boost.py)
        from services.style_boost import boost_style
        parts = [boost_style(parts[0])]
    if req.acapella:
        parts.insert(0, ACAPELLA_TAGS)
    elif req.instrumental and req.engine in ("ace-step-cpp", "ace-step-cpp-xl"):
        # the fast engines get "[Instrumental]" as lyrics: the style stays first and clean, one word says it again
        # (four "no vocals, no singing ..." tags in front pushed the genre out of the way: techno came out as pop)
        if "instrumental" not in ", ".join(parts).lower():
            parts.append("instrumental")
    elif req.instrumental:
        head = "instrumental, " + INSTRUMENTAL_TAGS if "instrumental" not in ", ".join(parts).lower() else INSTRUMENTAL_TAGS
        parts.insert(0, head)
    if req.loop:
        parts.append(LOOP_TAGS)
    if req.lyrics.strip() and not req.instrumental:
        # Suno-style brackets ("[Powerful Underground Drop]"): the description goes into the style prompt
        from services.lyric_tags import convert
        have = ", ".join(parts).lower()
        parts += [h for h in convert(req.lyrics)[1] if h not in have]
    if req.bpm:
        parts.append(f"{req.bpm} bpm")
    if req.key:
        parts.append(f"key of {req.key}")
    if req.time_signature:
        parts.append(f"{req.time_signature} time")
    if not req.instrumental:
        if req.voice in ("male", "female"):
            parts.append(f"{req.voice} vocals")
        elif req.lyrics.strip() and not _VOCAL_WORDS.search(", ".join(parts)):
            # Without a vocal tag ACE-Step often renders lyrics as an instrumental: ask for the voice explicitly.
            parts.append("vocals")
        if req.language and req.language.lower() not in ("", "auto"):
            parts.append(f"{req.language} lyrics")
    return ", ".join(parts) or "music"


def _wav_seconds(path: str) -> float | None:
    try:
        with wave.open(path, "rb") as w:
            return w.getnframes() / float(w.getframerate())
    except Exception:
        return None


_start_info: dict[str, dict] = {}      # final file -> what the start alignment found (tempo, first beat)


def _vocal_voices(req: GenerateMusicRequest) -> list[str]:
    """The extra voices for vocal versions (not for instrumentals and previews, at most 6, no repeats, not the main voice)."""
    if req.instrumental or req.preview or req.acapella:
        return []
    seen: list[str] = []
    for v in req.singer_voices:
        if v and v != req.singer_voice and v not in seen:
            seen.append(v)
    return seen[:6]


def _copy_for_voices(wav: str, voices: list[str]) -> dict[str, str]:
    import shutil
    out: dict[str, str] = {}
    for v in voices:
        dst = f"{wav}.{len(out)}.voice.wav"
        try:
            shutil.copyfile(wav, dst)
            out[v] = dst
        except OSError:
            pass
    return out


def _vocal_versions(job: dict, req: GenerateMusicRequest, copies: dict[str, str], label: str, seed: int, secs: float,
                    engine: str, results: list[dict], warnings: list[str]) -> None:
    """Vocal versions: the same music, sung with each chosen voice, as takes of their own ("Title - Voice")."""
    if not copies:
        return
    from services import revoice
    base = (req.title or "").strip() or (req.prompt or "").split(",")[0].strip()[:60] or "Untitled"
    for v, wav in copies.items():
        name = revoice.voice_name(v)
        r2 = req.model_copy(update={"singer_voice": v, "title": f"{base} - {name}", "songs": 1, "variations": 1, "queue": 1})
        try:
            if job.get("cancel"):
                break
            before = len(warnings)
            _revoice(job, wav, r2, label, warnings)
            if job.get("cancel"):
                break                                   # cancelled while changing the voice: this version is not finished
            if len(warnings) > before:
                continue                                # the voice change failed (the warning says why): no take with the wrong voice
            final = _finalize(wav, r2, [])
            results.append({"seed": seed, "duration": round(secs, 1), "voice": name, **_keep(final, r2, seed, secs, engine)})
            job["results"] = list(results)
        except Exception as e:  # noqa: BLE001 - the other versions are still made
            warnings.append(f"The version with {name} could not be made: {e}")
        finally:
            try:
                os.remove(wav)
            except OSError:
                pass


def _revoice(job: dict, wav: str, req: GenerateMusicRequest, label: str, warnings: list[str]) -> str:
    """The song sung with a voice of the Vocal Editor (its vocals turned into that voice, services/revoice.py).
    If that fails, the song stays as the model sang it."""
    from services import revoice
    name = revoice.voice_name(req.singer_voice)
    try:
        revoice.revoice(wav, req.singer_voice, 25,
                        lambda p, t: _stage(job, "finish", f"{label}{name} sings: {t}"),
                        lambda: bool(job.get("cancel")))
    except Exception as e:  # noqa: BLE001
        warnings.append(f"The song could not be sung by {name}: {e} The song keeps the voice of the music model.")
    return wav


def _finalize(wav_path: str, req: GenerateMusicRequest, warnings: list[str]) -> str:
    """Cut the track to start on its first beat, convert to the wanted format and apply fades (ffmpeg)."""
    info: dict = {}
    if req.acapella:
        from services.vocal_isolate import isolate_vocals
        done, note = isolate_vocals(wav_path)
        if note:
            warnings.append(note)
    if req.loop:
        from services.loopmake import make_loop
        info = make_loop(wav_path, req.loop_bars, beats_per_bar(req.time_signature), float(req.bpm or LOOP_DEFAULT_BPM))
        if info.get("note"):
            warnings.append(info["note"])
        if req.bpm and abs(info["bpm"] - req.bpm) > 0.5:
            warnings.append(f"The model played at {info['bpm']:.1f} BPM instead of {req.bpm}: the loop keeps its real tempo, "
                            "the Studio stretches it to the project tempo.")
        final = _finalize_file(wav_path, req, warnings)
        _start_info[final] = info
        return final
    try:
        from services.startalign import align_start
        info = align_start(wav_path)
        if info.get("trimmed"):
            warnings.append(f"The track started {info['trimmed']} s before its first beat: that was cut off, it starts on beat 1.")
    except Exception as e:  # noqa: BLE001 - never lose a track because of this step
        print(f"[start-align] skipped: {e}", flush=True)
    final = _finalize_file(wav_path, req, warnings)
    _start_info[final] = info
    return final


def _finalize_file(wav_path: str, req: GenerateMusicRequest, warnings: list[str]) -> str:
    """Convert to the wanted format and apply fades with ffmpeg (if available)."""
    wants_convert = req.output_format != "wav"
    wants_fade = req.fade_in > 0 or req.fade_out > 0
    if not wants_convert and not wants_fade:
        return wav_path
    from services.master_export import ffmpeg_exe  # PATH first, else the ffmpeg of imageio-ffmpeg (fetched once)
    ffmpeg = ffmpeg_exe()
    if not ffmpeg:
        warnings.append("ffmpeg not found: kept the raw WAV (no format conversion or fades).")
        return wav_path

    filters = []
    if req.fade_in > 0:
        filters.append(f"afade=t=in:st=0:d={req.fade_in}")
    if req.fade_out > 0:
        total = _wav_seconds(wav_path)
        if total:
            filters.append(f"afade=t=out:st={max(total - req.fade_out, 0):.3f}:d={req.fade_out}")
        else:
            warnings.append("Could not read the track length: fade-out skipped.")
    ext = {"flac": "flac", "mp3": "mp3", "wav": "wav"}.get(req.output_format, "flac")
    out = str(Path(wav_path).with_suffix(f".{ext}"))
    if out == wav_path:
        out = str(Path(wav_path).with_name(Path(wav_path).stem + "_out.wav"))
    cmd = [ffmpeg, "-y", "-i", wav_path]
    if filters:
        cmd += ["-af", ",".join(filters)]
    if ext == "mp3":
        cmd += ["-c:a", "libmp3lame", "-b:a", f"{req.mp3_bitrate}k"]
    elif ext == "flac":
        cmd += ["-c:a", "flac"]
    cmd.append(out)
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        warnings.append(f"ffmpeg failed, kept the raw WAV: {(r.stderr or '')[-200:]}")
        return wav_path
    return out


def _engine_kwargs(pipe, req: GenerateMusicRequest, duration: int, seed: int,
                   lora_path: str, lora_weight: float, save_path: str,
                   warnings: list[str]) -> dict:
    """Build the call arguments; only pass what the installed engine accepts."""
    try:
        params = inspect.signature(pipe.__call__).parameters
    except (TypeError, ValueError):
        params = {}
    accepted = set(params)
    takes_var_kwargs = any(p.kind is inspect.Parameter.VAR_KEYWORD for p in params.values())

    kwargs: dict = {
        "audio_duration": duration,
        "prompt": _compose_prompt(req),
        "lyrics": _ace_lyrics(req),
        "infer_step": req.steps,
        "guidance_scale": req.guidance,
        "manual_seeds": str(seed),
        "save_path": save_path,
        "lora_name_or_path": lora_path,
        "lora_weight": lora_weight,
    }
    if req.solver in ("euler", "heun", "pingpong"):
        kwargs["scheduler_type"] = req.solver
    elif req.solver != DEFAULT_REQUEST["solver"]:
        warnings.append(f"Solver '{req.solver}' is not supported by this engine build, using the default.")

    ref = req.source_track or req.timbre_reference
    if ref:
        if req.source_track and req.source_task != "cover":
            warnings.append(
                f"Source task '{req.source_task}' is not supported by this engine build (cover/remix only)."
            )
        else:
            kwargs.update(audio2audio_enable=True, ref_audio_input=ref, ref_audio_strength=req.source_strength)
    if req.retake > 0:
        kwargs.update(retake_variance=req.retake, retake_seeds=str(seed + 1))

    dump = req.model_dump()
    ignored = []
    for field in ADVANCED_FIELDS:
        if dump[field] == DEFAULT_REQUEST[field]:
            continue
        if field in accepted:
            kwargs[field] = dump[field]
        else:
            ignored.append(field)
    if ignored:
        warnings.append("Not supported by the installed engine, ignored: " + ", ".join(ignored))

    if accepted and not takes_var_kwargs:
        dropped = [k for k in kwargs if k not in accepted]
        for k in dropped:
            kwargs.pop(k)
        optional_dropped = [k for k in dropped if k not in ("manual_seeds", "save_path")]
        if optional_dropped:
            warnings.append("Engine does not accept: " + ", ".join(optional_dropped))
    return kwargs



# ── live progress: what the engine is doing right now ─────────────────────────
_cur: dict = {"job": None}


def loop_title(base: str, bpm: float | None, bars: int) -> str:
    """'Deep house – Loop 124 BPM 4 bars': a loop says what it is, its tempo and its length."""
    tempo = f"{bpm:.1f}".rstrip("0").rstrip(".") + " BPM" if bpm else ""
    tag = " ".join(x for x in ("Loop", tempo, f"{bars} bar" + ("" if bars == 1 else "s")) if x)
    return f"{base} – {tag}" if base else tag


def take_title(base: str, number: int, total: int) -> str:
    """With more than one take the number stands at the end of the name: 'Deep house 1', 'Deep house 2'."""
    return f"{base} {number}" if total > 1 and base else base


def _next_take(req: "GenerateMusicRequest") -> int:
    """1 for the first finished take of this request, 2 for the second, and so on."""
    n = getattr(req, "_take_no", 0) + 1
    object.__setattr__(req, "_take_no", n)
    return n


def _keep(path: str, req: "GenerateMusicRequest", seed: int, seconds: float, engine: str) -> dict:
    """Put a finished track into the library for good. Returns what the UI needs: permanent path, id and title."""
    if req.preview:                                       # a voice preview: listen, choose, forget
        _start_info.pop(path, None)
        return {"audio_file": path, "library_id": None, "title": f"Voice preview (seed {seed})"}
    try:
        from services import library
        info = _start_info.pop(path, {})
        title = req.title
        if info.get("bars"):
            title = loop_title(req.title or (req.prompt or "").split(",")[0].strip()[:50], info.get("bpm"), info["bars"])
        total = req.songs * req.variations * req.queue
        if total > 1:
            base = (title or "").strip() or (req.prompt or "").split(",")[0].strip()[:60] or "Untitled"
            title = take_title(base, _next_take(req), total)
        entry = library.add_track(path, {
            "title": title, "prompt": req.prompt or "", "lyrics": req.lyrics, "seed": seed,
            "duration": round(seconds, 1), "engine": engine, "source": "generated",
            "bpm": info.get("bpm"), "first_beat": info.get("first_beat"), "loop_bars": info.get("bars"),
            "tags": req.tags, "settings": req.ui_settings})
        out = {"audio_file": entry["path"], "library_id": entry["id"], "title": entry["title"],
               "bpm": info.get("bpm"), "first_beat": info.get("first_beat"), "loop_bars": info.get("bars")}
        if entry.get("duration"):
            out["duration"] = entry["duration"]          # the real length, after the start was cut
        return out
    except Exception as e:  # noqa: BLE001 - the track is still usable from the temporary folder
        print(f"[library] could not save the track: {e}", flush=True)
        return {"audio_file": path, "library_id": None, "title": req.title or ""}


def _device_text(cpp: bool = False) -> str:
    """Plain words: what the computer is using for this job, and why not the graphics card.
    cpp: the fast engines (acestep.cpp) run on the graphics card through Vulkan or CUDA, not through PyTorch."""
    if cpp:
        try:
            from services.capabilities import get_report
            m = get_report()["machine"]
            gpu = next((g for g in m["gpus"] if g["vendor"] in ("amd", "nvidia", "intel")), None)
            if gpu:
                return (f"Using the graphics card: {gpu['name']} (Vulkan / CUDA, fast engine). "
                        "The planning step of a song may run on the processor.")
        except Exception:  # noqa: BLE001
            pass
        return "Using the fast engine (acestep.cpp): graphics card through Vulkan or CUDA when one is found, else the processor."
    try:
        import torch
        from services.capabilities import get_report
        m = get_report()["machine"]
        if torch.cuda.is_available():
            g = next((g for g in m["gpus"] if g.get("cuda")), None)
            return f"Using the graphics card: {g['name'] if g else 'NVIDIA GPU'} (CUDA)."
        gpu = next((g for g in m["gpus"] if g["vendor"] in ("amd", "nvidia")), None)
        ai = os.environ.get("AMS_AI_THREADS")
        cpu = f"{m['cpu'] or 'the processor'} ({m['threads']} threads{f', the AI computes on {ai}' if ai else ''})"
        if gpu and gpu["vendor"] == "amd":
            why = (f"Your {gpu['name']} is not used: PyTorch cannot use AMD cards on Windows without a special "
                   "build, and cards of this age are not supported by it.")
        elif gpu:
            why = f"{gpu['name']} was found but CUDA is not available in the AI environment."
        else:
            why = "No usable graphics card was found."
        return f"Using the CPU only: {cpu}. {why}"
    except Exception:
        return "Using the CPU."


class Cancelled(Exception):
    """The user pressed Cancel: raised at the next progress report and stops the job."""


_procs: dict[str, object] = {}         # job id -> running worker process (DiffRhythm, DirectML), killed on Cancel


def _stage(job: dict, stage: str, text: str, step: int | None = None, total: int | None = None) -> None:
    """Tell the UI what is happening. `step`/`total` give a real progress bar when known.
    Every engine reports here often, so this is also where a Cancel takes effect."""
    if job.get("cancel"):
        raise Cancelled()
    now = time.time()
    if job.get("stage") != stage:
        job["stage_started"] = now
    job.update(stage=stage, stage_text=text, step=step, step_total=total, updated=now)


def _tracked(iterable=None, total=None, **_kw):
    """Stand-in for tqdm inside ACE-Step: reports each diffusion step to the running job."""
    job = _cur["job"]
    items = list(iterable) if iterable is not None else []
    n = total or len(items)
    for i, x in enumerate(items):
        if job is not None and n >= 8:                 # the render loop, not the tiny helper loops
            _stage(job, "render", job.get("render_text", "Rendering audio"), i, n)
        yield x
    if job is not None and n >= 8:
        _stage(job, "render", job.get("render_text", "Rendering audio"), n, n)


def _dir_mb(path: str) -> float:
    total = 0
    for root, _d, files in os.walk(path):
        for f in files:
            try:
                total += os.path.getsize(os.path.join(root, f))
            except OSError:
                pass
    return total / 1024**2


def _watch_downloads(job: dict, stop: threading.Event) -> None:
    """While a model loads for the first time, report how many MB arrived on disk."""
    dirs = [d for d in (str(MODEL_DIR), os.environ.get("HF_HOME") or os.path.expanduser("~/.cache/huggingface")) if d]
    start = sum(_dir_mb(d) for d in dirs if os.path.isdir(d))
    while not stop.wait(2.0):
        if job.get("cancel"):
            return
        now_mb = sum(_dir_mb(d) for d in dirs if os.path.isdir(d))
        job["downloaded_mb"] = round(max(0.0, now_mb - start), 1)
        job["updated"] = time.time()



def _run_musicgen_batches(job: dict, job_id: str, req: GenerateMusicRequest, info, total: int, base_seed: int,
                          duration: int, out_dir: Path, results: list[dict], warnings: list[str]) -> bool:
    """Several MusicGen clips on the CPU: make them side by side, a few at a time.

    One clip keeps the processor busy only in short bursts (MusicGen writes one token after the other); clips
    in one batch share every step, so the cores are used and N clips take far less than N times as long.
    Returns False when this does not apply (one clip, another model, or the graphics card path is used)."""
    from services.music_engines import can_use_dml, generate_musicgen_batch, musicgen_batch_size
    if total <= 1 or not req.engine.startswith("musicgen") or (req.compute != "cpu" and can_use_dml(req.engine)):
        return False
    size = musicgen_batch_size(req.engine, total)
    if size <= 1:
        return False
    warnings.append(f"The {total} clips are made {size} at a time, side by side: that keeps all processor cores "
                    "busy and is much faster than one after the other.")
    guidance = max(1.0, min(req.cfg_scale + 1.0, 10.0))
    i = 0
    while i < total:
        n = min(size, total - i)
        seed = random.randint(0, 2**31 - 1) if req.randomize_seed else base_seed + i
        wavs = [str(out_dir / f"song_{job_id}_{i + k + 1}.wav") for k in range(n)]
        label = f"Clips {i + 1}–{i + n} of {total} (together): " if n > 1 else f"Clip {i + 1} of {total}: "
        _stage(job, "load", f"{label}loading {info.name}. The first time the model is downloaded.")
        try:
            secs = generate_musicgen_batch(req.engine, _compose_prompt(req), duration, seed, wavs, guidance=guidance,
                                           on_step=lambda d, t, _l=label: _stage(job, "render", f"{_l}composing", d, t))
            finals = []
            for k, w in enumerate(wavs):
                _stage(job, "finish", f"{label}saving and converting")
                finals.append(_finalize(w, req, warnings if i + k == 0 else []))
        except Exception as e:  # noqa: BLE001 - Cancel lands here too; _run_job turns it into "cancelled"
            job.update(status="error", error=_short(e), warnings=warnings, results=results)
            return True
        for k, (final, sec) in enumerate(zip(finals, secs)):
            results.append({"seed": seed, "batch_index": k, "duration": round(sec, 1),
                            **_keep(final, req, seed, sec, req.engine)})
        i += n
        job["progress"] = {"done": i, "total": total}
        job["results"] = list(results)
    job.update(status="done", engine=req.engine, audio_file=results[0]["audio_file"], results=results,
               duration=results[0]["duration"], warnings=warnings, finished=time.time(),
               stage="done", stage_text="Done", step=None, step_total=None)
    return True


def _run_clip_job(job_id: str, req: GenerateMusicRequest) -> None:
    """MusicGen: instrumental clips of up to 30 s, works on small machines."""
    from services.music_engines import ENGINES, generate_musicgen, musicgen_ready
    job = _jobs[job_id]
    warnings: list[str] = []
    info = next((e for e in ENGINES if e.id == req.engine and e.kind == "built-in"), None)
    if info is None:
        job.update(status="error", error=f"Unknown or not yet available music engine: {req.engine}")
        return
    ok, why = musicgen_ready()
    if not ok:
        job.update(status="error", error="MusicGen needs the AI engines installed: open Settings → AI Engines, "
                                         f"tick 'MusicGen' and press Install selected. ({why})")
        return
    duration = min(req.duration or 15, info.max_seconds)
    if (req.duration or 15) > info.max_seconds:
        warnings.append(f"{info.name} makes up to {info.max_seconds} s; the length was shortened.")
    if info.id.startswith("musicgen") and duration > 30:
        from services.musicgen_long import plan
        n = len(plan(duration))
        warnings.append(f"A {duration} s track is made in {n} steps (30 s first, then 20 s each, joined with a short crossfade). "
                        "It takes about as many times longer as there are steps; the progress bar shows the real pace. "
                        "The style can drift a little between steps.")
    if req.lyrics.strip() and not req.instrumental:
        warnings.append(f"{info.name} cannot sing: the lyrics are ignored. Use ACE-Step for vocals.")
    if req.loras:
        warnings.append(f"{info.name} does not use LoRA styles; they were ignored.")
    if req.source_track:
        warnings.append(f"{info.name} cannot work from a source track; it was ignored.")

    total = req.songs * req.variations * req.queue
    base_seed = req.seed if req.seed is not None else random.randint(0, 2**31 - 1)
    out_dir = Path(tempfile.gettempdir()) / "ams_music"
    out_dir.mkdir(exist_ok=True)
    results: list[dict] = []
    job["progress"] = {"done": 0, "total": total}
    with _gen_lock:
        job["status"] = "running"
        job["started"] = time.time()
        job["device"] = _device_text()
        stop_watch = threading.Event()
        threading.Thread(target=_watch_downloads, args=(job, stop_watch), daemon=True).start()
        if _run_musicgen_batches(job, job_id, req, info, total, base_seed, duration, out_dir, results, warnings):
            stop_watch.set()
            return
        for i in range(total):
            seed = random.randint(0, 2**31 - 1) if req.randomize_seed else base_seed + i
            wav = str(out_dir / f"song_{job_id}_{i + 1}.wav")
            label = f"Clip {i + 1} of {total}: " if total > 1 else ""
            _stage(job, "load", f"{label}loading {info.name}. The first time the model is downloaded.")

            def on_step(done: int, of: int, _label: str = label) -> None:
                _stage(job, "render", f"{_label}composing", done, of)

            try:
                from services.music_engines import can_use_dml, generate_dml
                use_gpu = req.compute != "cpu" and can_use_dml(req.engine)
                if req.compute == "gpu" and not can_use_dml(req.engine):
                    warnings.append("The graphics card path is not installed for this model; using the processor. "
                                    "Install it in Settings → AI Engines.")
                if use_gpu:
                    job["device"] = "Using the graphics card through DirectML. Slower parts run on the processor."
                    try:
                        seconds = generate_dml(req.engine, _compose_prompt(req), duration, seed, wav,
                                               guidance=max(1.0, min(req.cfg_scale + 1.0, 10.0)), on_step=on_step,
                                               on_stage=lambda st, tx: _stage(job, st, f"{label}{tx}"),
                                               on_proc=lambda pr: _procs.__setitem__(job_id, pr))
                    except Exception as e:  # fall back: a track on the CPU beats an error
                        if job.get("cancel"):
                            raise Cancelled() from e
                        warnings.append(f"The graphics card failed ({_short(e)}); continuing on the processor.")
                        job["device"] = _device_text()
                        use_gpu = False
                if use_gpu:
                    pass
                elif req.engine.startswith("musicgen"):
                    seconds = generate_musicgen(req.engine, _compose_prompt(req), duration, seed, wav,
                                                guidance=max(1.0, min(req.cfg_scale + 1.0, 10.0)), on_step=on_step)
                else:
                    from services.music_engines import generate_diffusers
                    seconds = generate_diffusers(req.engine, _compose_prompt(req), duration, seed, wav,
                                                 on_step=on_step, steps=min(max(req.steps, 10), 100))
                _stage(job, "finish", f"{label}saving and converting")
                final = _finalize(wav, req, warnings if i == 0 else [])
            except Exception as e:
                stop_watch.set()
                job.update(status="error", error=_short(e), warnings=warnings, results=results)
                return
            results.append({"seed": seed, "duration": round(seconds, 1), **_keep(final, req, seed, seconds, req.engine)})
            job["progress"] = {"done": i + 1, "total": total}
            job["results"] = list(results)
        stop_watch.set()
    job.update(status="done", engine=req.engine, audio_file=results[0]["audio_file"], results=results,
               duration=results[0]["duration"], warnings=warnings, finished=time.time(),
               stage="done", stage_text="Done", step=None, step_total=None)


def _run_dr_job(job_id: str, req: GenerateMusicRequest) -> None:
    """DiffRhythm: a whole song with vocals from lyrics, in one go (needs an NVIDIA card)."""
    from services.music_engines import generate_diffrhythm
    job = _jobs[job_id]
    warnings: list[str] = []
    wanted = req.duration or 95
    if wanted < 95:
        warnings.append("DiffRhythm makes songs of at least 95 s; the length was raised to 95 s.")
    if wanted > 285:
        warnings.append("DiffRhythm makes songs of up to 4 min 45 s; the length was shortened.")
    if req.loras:
        warnings.append("DiffRhythm does not use LoRA styles; they were ignored.")
    if req.source_track:
        warnings.append("DiffRhythm cannot work from a source track here; it was ignored.")
    total = req.songs * req.variations * req.queue
    out_dir = Path(tempfile.gettempdir()) / "ams_music"
    out_dir.mkdir(exist_ok=True)
    results: list[dict] = []
    job["progress"] = {"done": 0, "total": total}
    with _gen_lock:
        job["status"] = "running"
        job["started"] = time.time()
        job["device"] = _device_text()
        stop_watch = threading.Event()
        threading.Thread(target=_watch_downloads, args=(job, stop_watch), daemon=True).start()
        try:
            for i in range(total):
                wav = str(out_dir / f"song_{job_id}_{i + 1}.wav")
                label = f"Song {i + 1} of {total}: " if total > 1 else ""
                _stage(job, "load", f"{label}starting DiffRhythm")
                try:
                    secs = generate_diffrhythm(
                        _compose_prompt(req), req.lyrics, wanted, wav,
                        on_stage=lambda st, tx: _stage(job, st, f"{label}{tx}"),
                        on_step=lambda d, t: _stage(job, "render", f"{label}composing the song", d, t),
                        on_proc=lambda pr: _procs.__setitem__(job_id, pr))
                    if req.singer_voice and not req.instrumental and pipe is not None and not req.preview:
                        wav = _revoice(job, wav, req, label, warnings)
                    _stage(job, "finish", f"{label}saving and converting")
                    final = _finalize(wav, req, warnings if i == 0 else [])
                except Exception as e:
                    job.update(status="error", error=_short(e), warnings=warnings, results=results)
                    return
                results.append({"seed": 0, "duration": round(secs, 1), **_keep(final, req, 0, secs, "diffrhythm")})
                job["progress"] = {"done": i + 1, "total": total}
                job["results"] = list(results)
        finally:
            stop_watch.set()
    job.update(status="done", engine="diffrhythm", audio_file=results[0]["audio_file"], results=results,
               duration=results[0]["duration"], warnings=warnings, finished=time.time(),
               stage="done", stage_text="Done", step=None, step_total=None)


def _run_job(job_id: str, req: GenerateMusicRequest) -> None:
    job = _jobs[job_id]
    if job.get("cancel"):
        return
    try:
        _run_engine_job(job_id, req)
    except Cancelled:
        pass
    except Exception as e:  # noqa: BLE001 - a job must never stay "running" forever
        job.update(status="error", error=_short(e))
    finally:
        _procs.pop(job_id, None)
        pre = job.get("pre_warnings") or []
        job["warnings"] = pre + [w for w in (job.get("warnings") or []) if w not in pre]
        _cur["job"] = None if _cur["job"] is job else _cur["job"]
    if job.get("cancel") and job.get("status") != "done":
        done = len(job.get("results") or [])
        job.update(status="cancelled", error=None, stage="done", step=None, step_total=None, finished=time.time(),
                   stage_text="Cancelled" + (f": {done} finished song(s) kept in the library" if done else ""))


ACE15_TAIL = 5.0     # seconds rendered beyond the wanted length, so the song does not stop in the middle of the music
ACE15_FADE = 3.0     # the last seconds are faded out (unless a fade-out is set in Advanced)


def _fade_end(path: str, seconds: float) -> None:
    """End a song cleanly, in place (any WAV subtype, also 32-bit float):
    1. cut what comes after the music: the last 50 ms window that is still within 40 dB of the song's loudest part
       ends it (quiet reverb tails and noise above a fixed -48 dBFS left up to a second of "nothing" at the end);
       a tenth of a second of the decay is kept;
    2. fade out over `seconds` only if the music stops abruptly; a song that already dies away is left as it is."""
    try:
        import numpy as np
        import soundfile as sf
        info = sf.info(path)
        data, sr = sf.read(path, dtype="float32", always_2d=True)
        win = max(1, int(0.05 * sr))
        n_win = len(data) // win
        if n_win < 10:
            return
        mono = np.abs(data[:n_win * win]).mean(axis=1).reshape(n_win, win)
        rms = np.sqrt((mono ** 2).mean(axis=1)) + 1e-9
        db = 20 * np.log10(rms)
        loud = np.nonzero(db > db.max() - 40)[0]
        if len(loud):
            end = min(len(data), (int(loud[-1]) + 1) * win + int(0.1 * sr))
            if end < len(data):
                data = data[:end]
        n = min(len(data), int(seconds * sr))
        if n > 1:
            # abrupt end: the last half second is about as loud as the song itself (within 12 dB of its loud parts)
            tail = data[-int(0.5 * sr):]
            tail_db = 20 * np.log10(float(np.sqrt((tail ** 2).mean())) + 1e-9)
            body_db = float(np.percentile(db, 75))
            if tail_db > body_db - 12:
                data[-n:] *= (np.linspace(1.0, 0.0, n, dtype=np.float32) ** 2)[:, None]
        sf.write(path, data, sr, subtype=info.subtype)
    except Exception as e:  # noqa: BLE001 - never lose a song because of the ending
        print(f"[ace15] ending skipped: {e}", flush=True)


def _peft_keys(f: Path) -> tuple[int, list[str]] | None:
    """A PEFT LoRA for ACE-Step 1.5 saved as weights only (adapter_model.safetensors without adapter_config.json):
    its keys name the attention layers q_proj / k_proj / v_proj / o_proj with lora_A / lora_B. Returns the rank and
    the target modules, or None. (ACE-Step v1 LoRAs use to_q / to_k / to_v instead.)"""
    try:
        with open(f, "rb") as fh:
            n = int.from_bytes(fh.read(8), "little")
            if n <= 0 or n > 200 * 1024 * 1024:
                return None
            header = json.loads(fh.read(n))
    except Exception:  # noqa: BLE001
        return None
    keys = [k for k in header if k != "__metadata__"]
    lora_a = [k for k in keys if ".lora_A." in k]
    if not lora_a:
        return None
    targets = sorted({m for k in lora_a for m in ("q_proj", "k_proj", "v_proj", "o_proj") if f".{m}.lora_A." in k})
    if not targets or any(".to_q." in k or ".to_k." in k for k in lora_a):
        return None
    try:
        rank = int(header[lora_a[0]]["shape"][0])
    except Exception:  # noqa: BLE001
        return None
    return rank, targets


def _hf_config_for(f: Path) -> dict | None:
    """The adapter_config.json that belongs to a LoRA downloaded by the app from Hugging Face as a single file
    ("owner__repo__name.safetensors"): fetched from that repository (next to the weights)."""
    parts = f.stem.split("__")
    if len(parts) < 3:
        return None
    repo = f"{parts[0]}/{parts[1]}"
    name = "__".join(parts[2:]) + f.suffix
    try:
        import httpx
        with httpx.Client(timeout=20, follow_redirects=True, headers={"User-Agent": "AIMusicStudio"}) as c:
            files = [s["rfilename"] for s in c.get(f"https://huggingface.co/api/models/{repo}").json().get("siblings", [])]
            configs = [x for x in files if x.endswith("adapter_config.json")]
            # the weights' own folder or prefix first ("male_vocals_adapter_model" -> "male_vocals_adapter_config.json")
            prefix = name[: -len("adapter_model.safetensors")] if name.endswith("adapter_model.safetensors") else ""
            weights = next((x for x in files if x.replace("/", "_").endswith(name) or x.endswith(name)), name)
            folder = weights.rsplit("/", 1)[0] + "/" if "/" in weights else ""
            wanted = [folder + "adapter_config.json", prefix + "adapter_config.json", (folder + prefix).rstrip("_") + "_adapter_config.json"]
            pick = next((w for w in wanted if w in configs), configs[0] if len(configs) == 1 else None)
            if not pick:
                return None
            r = c.get(f"https://huggingface.co/{repo}/resolve/main/{pick}")
            return r.json() if r.status_code == 200 else None
    except Exception:  # noqa: BLE001
        return None


def _stage_peft(entry: dict, f: Path, rank: int, targets: list[str], warnings: list[str] | None) -> str:
    """A folder ACE-Step 1.5 can load: the weights (hard link) and an adapter_config.json, fetched from the LoRA's
    Hugging Face page or, if that fails, written from what the weights show (rank, layers; alpha = 2 x rank, the
    ACE-Step trainer's default)."""
    stage = LORA_DIR / ".engine" / ("peft-" + re.sub(r"[^\w-]+", "_", entry["id"]))      # no "." (ACE-Step names the adapter after it)
    stage.mkdir(parents=True, exist_ok=True)
    target = stage / "adapter_model.safetensors"
    if not target.exists() or target.stat().st_size != f.stat().st_size:
        if target.exists():
            target.unlink()
        try:
            os.link(f, target)
        except OSError:
            shutil.copy2(f, target)
    cfg_file = stage / "adapter_config.json"
    if not cfg_file.exists():
        cfg = _hf_config_for(f)
        if cfg and cfg.get("peft_type"):
            cfg["base_model_name_or_path"] = None
        else:
            cfg = {"peft_type": "LORA", "r": rank, "lora_alpha": rank * 2, "lora_dropout": 0.0, "bias": "none",
                   "target_modules": targets, "task_type": None, "base_model_name_or_path": None,
                   "inference_mode": True, "use_dora": False, "use_rslora": False}
            if warnings is not None:
                warnings.append(f"The LoRA '{entry.get('name', f.name)}' came without its adapter_config.json; the app "
                                "wrote one from the weights (rank " + str(rank) + "). If it sounds too weak or too strong, "
                                "change its strength.")
        cfg_file.write_text(json.dumps(cfg, indent=2), encoding="utf-8")
    return str(stage)


def ace15_adapter(entry: dict, warnings: list[str] | None = None, prepare: bool = False, xl: bool = False) -> tuple[str | None, str]:
    """Where ACE-Step 1.5 can load this LoRA from, or why it cannot: a folder with adapter_config.json (PEFT) or a
    LoKr .safetensors (with "lokr_config" in its metadata). LoRAs for the XL model (4B) do not fit the 2B turbo model,
    LoRAs of ACE-Step v1 (one .safetensors without a config) do not either."""
    p = Path(entry["path"])
    name = entry.get("name", p.name)
    is_xl = bool(re.search(r"(^|[^a-z])xl([^a-z]|$)|xlsft|xl-sft|xl_sft", name.lower()))
    if is_xl and not xl:
        return None, (f"The LoRA '{name}' was made for the larger ACE-Step 1.5 XL model; it does not fit the 2B turbo "
                      "model used here, so it was left out.")
    if xl and not is_xl:
        return None, (f"The LoRA '{name}' was made for the 2B turbo model; it does not fit the XL model, so it was left out.")
    if p.is_dir():
        if (p / "adapter_config.json").exists():
            return str(p), ""
        found = sorted(p.rglob("adapter_config.json"))
        if found:
            return str(found[0].parent), ""
        files = sorted(p.glob("*.safetensors"))
    else:
        files = [p] if p.suffix.lower() == ".safetensors" else []
    for f in files:
        try:
            from safetensors import safe_open
            with safe_open(str(f), framework="pt") as sf:
                if (sf.metadata() or {}).get("lokr_config"):
                    return str(f), ""
        except Exception:  # noqa: BLE001
            pass
        # PEFT weights without their adapter_config.json (how the app's Hugging Face download used to save them)
        peft = _peft_keys(f)
        if peft:
            return (_stage_peft(entry, f, peft[0], peft[1], warnings) if prepare else str(f)), ""
    return None, (f"The LoRA '{name}' is not an ACE-Step 1.5 LoRA (no adapter_config.json): it is probably made for "
                  "ACE-Step v1, so it was left out.")


def _ace15_lora(req: "GenerateMusicRequest", warnings: list[str]) -> dict | None:
    """The LoRA to use with ACE-Step 1.5 (one per song: the strongest that fits)."""
    if not req.loras:
        return None
    acecpp_engine = req.engine in ("ace-step-cpp", "ace-step-cpp-xl")
    known = {l["id"]: l for l in _scan_loras()}
    usable = []
    for u in sorted(req.loras, key=lambda u: -u.strength):
        entry = known.get(u.id)
        if not entry:
            warnings.append(f"LoRA '{u.id}' not found, skipped.")
            continue
        path, why = ace15_adapter(entry, warnings, prepare=True, xl=req.engine == "ace-step-cpp-xl")
        if path and acecpp_engine and Path(path).is_file():
            path, why = None, f"The LoRA '{entry['name']}' is a LoKr file; the fast engine can only use plain LoRA folders, so it was left out."
        if path:
            usable.append((entry, path, u.strength))
        else:
            warnings.append(why)
    if not usable:
        return None
    entry, path, strength = usable[0]
    if len(usable) > 1:
        warnings.append(f"ACE-Step 1.5 uses one LoRA per song: '{entry['name']}' (the strongest) was used, "
                        + ", ".join(f"'{e['name']}'" for e, _, _ in usable[1:]) + " not.")
    return {"lora_path": path, "lora_scale": float(strength), "lora_name": entry["name"]}


def _run_ace15_job(job_id: str, req: GenerateMusicRequest) -> None:
    """ACE-Step 1.5 turbo: songs with vocals, also on the CPU, in its own environment. With the engines
    'ace-step-cpp' / 'ace-step-cpp-xl' the same job runs on acestep.cpp (Vulkan / CUDA, fast)."""
    from services import acecpp
    from services.music_engines import generate_ace15
    cpp = acecpp.is_cpp_engine(req.engine)
    if cpp:
        generate_ace15 = lambda *a, **k: acecpp.generate(*a, engine=req.engine, cancelled=lambda: bool(_jobs[job_id].get("cancel")), **k)  # noqa: E731
    job = _jobs[job_id]
    warnings: list[str] = []
    duration = max(10, min(req.duration or 60, 600))
    if req.duration is None:
        warnings.append("Length 'Auto' uses 60 s with this engine (plus a few seconds for a clean ending).")
    lora = _ace15_lora(req, warnings)
    source: dict | None = None             # a remix / cover of a song: the Turbo models work from the source audio
    if req.source_track:
        if req.source_task != "cover":
            warnings.append(f"Source task '{req.source_task}' is not supported by this engine; only cover / remix.")
        elif not Path(req.source_track).is_file():
            warnings.append("The source song was not found; the song is made from the style text alone.")
        else:
            from services.library import _duration
            src_len = _duration(Path(req.source_track))
            source = {"source_audio": req.source_track, "source_strength": req.source_strength, "source_seconds": src_len}
            if src_len and src_len > 600 and not cpp:
                warnings.append("The source song is longer than 10 minutes: only about the first 10 minutes are used.")
    total = req.songs * req.variations * req.queue
    base_seed = req.seed if req.seed is not None else random.randint(0, 2**31 - 1)
    out_dir = Path(tempfile.gettempdir()) / "ams_music"
    out_dir.mkdir(exist_ok=True)
    results: list[dict] = []
    job["progress"] = {"done": 0, "total": total}
    with _gen_lock:
        job["status"] = "running"
        job["started"] = time.time()
        job["device"] = _device_text(cpp)
        stop_watch = threading.Event()
        threading.Thread(target=_watch_downloads, args=(job, stop_watch), daemon=True).start()
        try:
            # all takes in one run of the engine: the model (several GB) is loaded once, not once per song
            seeds = [random.randint(0, 2**31 - 1) if req.randomize_seed else base_seed + i for i in range(total)]
            wavs = [str(out_dir / f"song_{job_id}_{i + 1}.wav") for i in range(total)]
            label = lambda i: f"Song {i + 1} of {total}: " if total > 1 else ""  # noqa: E731
            current = {"i": 0}
            _stage(job, "load", f"{label(0)}starting ACE-Step 1.5")
            # ACE-Step 1.5 renders exactly the length asked for and then simply stops, often in the middle of the
            # music ("the last few seconds are missing"): it gets a few seconds more, and the end is faded below.
            # A voice preview is the voice alone (a cappella), singing the same lines in every take, at once (no intro)
            caption = _compose_prompt(req)
            if req.preview:
                caption = ("a cappella, solo lead vocal only, no instruments, no drums, no music, singing from the "
                           "first second, " + caption)
            song = {"caption": caption, "lyrics": _ace_lyrics(req) if not req.instrumental else "",
                    "instrumental": req.instrumental, "seconds": min(600, duration + (0 if req.preview else ACE15_TAIL)),
                    "bpm": req.bpm, "key": req.key,
                    "time_signature": (req.time_signature or "").split("/")[0], "language": req.language,
                    "seed": seeds[0], "steps": req.steps if req.engine in ("ace-step-cpp", "ace-step-cpp-xl") else 8,
                    "plan": req.think if req.engine in ("ace-step-cpp", "ace-step-cpp-xl") else True, **(lora or {})}
            if source:                       # the length of a remix is the length of the song it comes from
                song.update(source)
                if source.get("source_seconds"):
                    song["seconds"] = float(source["source_seconds"]) if cpp else min(600.0, float(source["source_seconds"]))

            def done(i: int, secs: float) -> None:
                wav = wavs[i]
                _stage(job, "finish", f"{label(i)}saving and converting")
                if not req.fade_out:
                    _fade_end(wav, ACE15_FADE)
                extra = _vocal_voices(req)
                raw_copies = _copy_for_voices(wav, extra)           # the music model's own take, before its voice is changed
                if req.singer_voice and not req.instrumental and not req.preview:
                    _revoice(job, wav, req, label(i), warnings)
                final = _finalize(wav, req, warnings if i == 0 else [])
                results.append({"seed": seeds[i], "duration": round(secs, 1), **_keep(final, req, seeds[i], secs, req.engine if cpp else "ace-step-1.5")})
                _vocal_versions(job, req, raw_copies, label(i), seeds[i], secs, req.engine if cpp else "ace-step-1.5", results, warnings)
                job["progress"] = {"done": len(results), "total": total * (1 + len(extra))}      # vocal versions count as takes
                job["results"] = list(results)
                current["i"] = i + 1

            try:
                generate_ace15(
                    song, wavs[0], more=[{"seed": seeds[i], "out": wavs[i]} for i in range(1, total)], on_done=done,
                    on_stage=lambda st, tx: _stage(job, st, f"{label(current['i'])}{tx}"),
                    on_step=lambda d, t: _stage(job, "render", job.get("stage_text") or f"{label(current['i'])}composing the song", d, t),
                    on_proc=lambda pr: _procs.__setitem__(job_id, pr),
                    on_warning=lambda w: None if w in warnings else warnings.append(w))
            except Exception as e:
                job.update(status="error", error=_short(e), warnings=warnings, results=results)
                return
        finally:
            stop_watch.set()
    job.update(status="done", engine=req.engine if cpp else "ace-step-1.5", audio_file=results[0]["audio_file"], results=results,
               duration=results[0]["duration"], warnings=warnings, finished=time.time(),
               stage="done", stage_text="Done", step=None, step_total=None)


def _run_acemusic_job(job_id: str, req: GenerateMusicRequest) -> None:
    """ACE Music v1 Flash: the song is made by the ACE Music program the user runs on this computer
    (services/acemusic_ext.py); here only the request, the finishing and the library entry."""
    from services import acemusic_ext
    job = _jobs[job_id]
    warnings: list[str] = []
    duration = max(10, min(req.duration or 60, 600))
    if req.duration is None:
        warnings.append("Length 'Auto' uses 60 s with this engine.")
    if req.source_track:
        warnings.append("ACE Music cannot remix a source song through this connection; the song is made from the style text.")
    if req.loras:
        warnings.append("ACE Music v1 Flash does not use LoRA styles; they were left out.")
    total = req.songs * req.variations * req.queue
    base_seed = req.seed if req.seed is not None else random.randint(0, 2**31 - 1)
    out_dir = Path(tempfile.gettempdir()) / "ams_music"
    out_dir.mkdir(exist_ok=True)
    results: list[dict] = []
    job["progress"] = {"done": 0, "total": total}
    with _gen_lock:
        job["status"] = "running"
        job["started"] = time.time()
        job["device"] = "ACE Music app"
        label = lambda i: f"Song {i + 1} of {total}: " if total > 1 else ""  # noqa: E731
        try:
            for i in range(total):
                seed = random.randint(0, 2**31 - 1) if req.randomize_seed else base_seed + i
                wav = str(out_dir / f"song_{job_id}_{i + 1}.wav")
                caption = _compose_prompt(req)
                song = {"caption": caption, "lyrics": _ace_lyrics(req) if not req.instrumental else "",
                        "instrumental": req.instrumental, "seconds": min(600, duration + (0 if req.preview else ACE15_TAIL)),
                        "bpm": req.bpm, "key": req.key, "time_signature": req.time_signature, "seed": seed}
                secs = acemusic_ext.generate(
                    song, wav, on_stage=lambda st, tx, i=i: _stage(job, st, f"{label(i)}{tx}"),
                    cancelled=lambda: bool(job.get("cancel")))
                _stage(job, "finish", f"{label(i)}saving and converting")
                if not req.fade_out:
                    _fade_end(wav, ACE15_FADE)
                final = _finalize(wav, req, warnings if i == 0 else [])
                results.append({"seed": seed, "duration": round(secs, 1), **_keep(final, req, seed, secs, "ace-music-flash")})
                job["progress"] = {"done": i + 1, "total": total}
                job["results"] = list(results)
        except Cancelled:
            raise
        except Exception as e:
            job.update(status="error", error=_short(e), warnings=warnings, results=results)
            return
    job.update(status="done", engine="ace-music-flash", audio_file=results[0]["audio_file"], results=results,
               duration=results[0]["duration"], warnings=warnings, finished=time.time(),
               stage="done", stage_text="Done", step=None, step_total=None)


def _run_engine_job(job_id: str, req: GenerateMusicRequest) -> None:
    if req.engine == "ace-music-flash":
        return _run_acemusic_job(job_id, req)
    if req.engine in ("ace-step-1.5", "ace-step-cpp", "ace-step-cpp-xl"):
        return _run_ace15_job(job_id, req)
    if req.engine == "diffrhythm":
        return _run_dr_job(job_id, req)
    if req.engine != "ace-step":
        return _run_clip_job(job_id, req)
    job = _jobs[job_id]
    res = resources()
    warnings: list[str] = []

    duration = req.duration or 60
    if req.duration is None:
        warnings.append("Length 'Auto' uses 60 s with this engine.")
    if duration > res.max_duration_s:
        warnings.append(
            f"Duration capped to {res.max_duration_s}s for this machine "
            f"({res.vram_gb} GB VRAM / {res.ram_gb} GB RAM)."
        )
        duration = res.max_duration_s

    known = {l["id"]: l for l in _scan_loras()}
    chosen = [(known[u.id], u.strength) for u in req.loras if u.id in known]
    for u in req.loras:
        if u.id not in known:
            warnings.append(f"LoRA '{u.id}' not found, skipped.")
    lora_path, lora_weight = "none", 1.0
    usable = []
    for entry, strength in chosen:
        ok, why = lora_compat(entry)
        if ok:
            usable.append((entry, strength))
        else:
            warnings.append(why)
    chosen = usable
    if chosen:
        # The engine loads one adapter at a time: use the strongest one.
        best, lora_weight = max(chosen, key=lambda c: c[1])
        try:
            lora_path = _engine_lora_dir(best)
        except (RuntimeError, OSError) as e:
            job.update(status="error", warnings=warnings, error=f"Cannot prepare the LoRA '{best['name']}': {e}")
            return
        if len(chosen) > 1:
            warnings.append(
                f"Engine applies one LoRA per render; using '{best['name']}'. "
                "Render separately and layer the stems to combine styles."
            )
    job["applied_loras"] = [lora_path] if chosen else []

    total = req.songs * req.variations * req.queue
    base_seed = req.seed if req.seed is not None else random.randint(0, 2**31 - 1)
    out_dir = Path(tempfile.gettempdir()) / "ams_music"
    out_dir.mkdir(exist_ok=True)
    results: list[dict] = []
    job["progress"] = {"done": 0, "total": total}

    with _gen_lock:
        job["status"] = "running"
        job["started"] = time.time()
        job["device"] = _device_text()
        engine_kind = "ace-step"
        _cur["job"] = job
        stop_watch = threading.Event()
        threading.Thread(target=_watch_downloads, args=(job, stop_watch), daemon=True).start()
        try:
            _stage(job, "load", "Loading the music model. The first time it is downloaded (several GB), "
                                "this can take many minutes.")
            try:
                pipe = _get_pipeline(req.precision)
            except ModuleNotFoundError as e:
                if (e.name or "").split(".")[0] != "acestep":
                    job.update(status="error", warnings=warnings,
                               error=f"ACE-Step is installed but a dependency is missing: {e.name}. "
                                     "Open Settings → AI Engines and press Install selected again.")
                    return
                pipe = None
                engine_kind = "stub"
                warnings.append(
                    "ACE-Step is not installed, wrote silent placeholders. "
                    "Install it in Settings → AI Engines."
                )
            except Exception as e:
                job.update(status="error", warnings=warnings,
                           error=f"ACE-Step is installed but cannot start: {_short(e)}")
                return

            for i in range(total):
                seed = random.randint(0, 2**31 - 1) if req.randomize_seed else base_seed + i
                wav = str(out_dir / f"song_{job_id}_{i + 1}.wav")
                label = f"Song {i + 1} of {total}: " if total > 1 else ""
                job["render_text"] = f"{label}rendering audio"
                _stage(job, "prepare", f"{label}preparing (loading weights into memory, the first step can take a while)")
                try:
                    if pipe is None:
                        _silent_wav(wav, duration)
                    else:
                        kwargs = _engine_kwargs(pipe, req, duration, seed, lora_path, lora_weight, wav,
                                                warnings if i == 0 else [])
                        try:
                            pipe(**kwargs)
                        except Exception as e:
                            # an older graphics card cannot compute bfloat16 (CUBLAS_STATUS_NOT_SUPPORTED, "unable to
                            # find an engine"): load the model in float32 and render this song again
                            if not is_dtype_error(e) or _pipeline_dtype == "float32":
                                raise
                            warnings.append("This graphics card cannot compute bfloat16: the music model now runs "
                                            "in float32 (more memory, same sound).")
                            _stage(job, "load", "Loading the music model again in float32 for this graphics card")
                            pipe = _get_pipeline(req.precision, force_fp32=True)
                            kwargs = _engine_kwargs(pipe, req, duration, seed, lora_path, lora_weight, wav, [])
                            pipe(**kwargs)
                    _stage(job, "finish", f"{label}saving and converting")
                    final = _finalize(wav, req, warnings if i == 0 else [])
                except Exception as e:  # model / out-of-memory errors
                    job.update(status="error", error=str(e), warnings=warnings, results=results)
                    return
                results.append({"seed": seed, "duration": duration, **(({"audio_file": final, "library_id": None, "title": req.title or ""}) if engine_kind == "stub" else _keep(final, req, seed, duration, "ace-step"))})
                job["progress"] = {"done": i + 1, "total": total}
                job["results"] = list(results)
        finally:
            stop_watch.set()
            _cur["job"] = None

    job.update(
        status="done", engine=engine_kind, audio_file=results[0]["audio_file"], results=results,
        duration=duration, warnings=warnings, finished=time.time(),
        stage="done", stage_text="Done", step=None, step_total=None,
    )


@router.post("/generate")
async def generate_music(req: GenerateMusicRequest):
    if req.singer_voice and not req.instrumental:
        # the model sings with a voice of the same sex as the chosen built-in voice: the voice exchange then stays
        # within one voice range (a woman turned into a man sounded artificial)
        from services.revoice import voice_gender
        req.voice = voice_gender(req.singer_voice) or req.voice
    if not req.prompt.strip() and not req.lyrics.strip() and not req.source_track:
        raise HTTPException(400, "Describe the music (style) or provide lyrics.")
    if req.acapella:
        if not req.lyrics.strip():
            raise HTTPException(400, "A cappella needs lyrics: write the text that should be sung.")
        if req.engine not in SINGING_ENGINES:
            raise HTTPException(400, "A cappella needs a model that can sing: choose ACE-Step, ACE-Step 1.5 or DiffRhythm.")
        req.instrumental = False
        req.negative_prompt = ", ".join(p for p in (req.negative_prompt.strip(), ACAPELLA_NEGATIVE) if p)
    if (not req.instrumental and not req.acapella and not req.lyrics.strip() and not req.singer_voice
            and req.engine in ("ace-step-cpp", "ace-step-cpp-xl")):
        from services.style_boost import implies_instrumental
        if implies_instrumental(req.prompt):
            # no lyrics and a style that is made without singing: the planning step would invent lyrics (babbling "robotic voice")
            req.instrumental = True
    if req.instrumental and not req.acapella and req.engine in SINGING_ENGINES:
        req.negative_prompt = ", ".join(p for p in (req.negative_prompt.strip(), INSTRUMENTAL_NEGATIVE) if p)
    pre: list[str] = []
    _prepare_loop(req, pre)
    job_id = uuid.uuid4().hex[:10]
    _jobs[job_id] = {"id": job_id, "status": "queued", "created": time.time(), "warnings": list(pre), "results": [],
                     "pre_warnings": pre}
    threading.Thread(target=_run_job, args=(job_id, req), daemon=True).start()
    return {"jobId": job_id}


SINGING_ENGINES = ("ace-step", "ace-step-1.5", "ace-step-cpp", "ace-step-cpp-xl", "diffrhythm")

HARD_CANCEL_AFTER = 8.0


def _hard_cancel(job: dict) -> None:
    """A model that runs inside this process (ACE-Step v1 on the CPU) only notices Cancel between two steps,
    and one step can take minutes. If the job is still running after a few seconds, end the whole backend:
    the desktop app starts it again at once (the model is loaded again on the next song)."""
    time.sleep(HARD_CANCEL_AFTER)
    if job.get("status") == "running" and job.get("cancel"):
        print("[cancel] the model did not stop in time: restarting the backend", flush=True)
        os._exit(3)


@router.post("/jobs/{job_id}/cancel")
async def cancel_job(job_id: str):
    """Stop a queued or running job. Songs that are already finished stay in the library."""
    job = _jobs.get(job_id)
    if not job:
        raise HTTPException(404, "Unknown job")
    if job["status"] not in ("queued", "running"):
        return {"cancelled": False, "status": job["status"]}
    job["cancel"] = True
    if job["status"] == "queued":       # still waiting for another job: it will not start at all
        job.update(status="cancelled", stage="done", stage_text="Cancelled", finished=time.time())
        return {"cancelled": True, "status": "cancelled"}
    job["stage_text"] = "Cancelling: stops at the next step"
    threading.Thread(target=_hard_cancel, args=(job,), daemon=True).start()
    proc = _procs.get(job_id)
    if proc is not None:
        try:
            proc.kill()  # type: ignore[attr-defined]
        except Exception:  # noqa: BLE001 - already gone
            pass
    return {"cancelled": True, "status": job["status"]}


class RevoiceRequest(BaseModel):
    audio_file: str
    voices: list[str] = []          # [] = every built-in voice
    mode: str = "preview"           # preview: an excerpt of about 20 s per voice (not saved) | full: the whole song (saved in the library)
    title: str = ""
    library_id: str | None = None
    steps: int = Field(25, ge=4, le=60)


def _run_revoice(job_id: str, req: RevoiceRequest, voices: list[str]) -> None:
    from services import revoice
    job = _jobs[job_id]
    results: list[dict] = []
    warnings: list[str] = []
    out_dir = Path(tempfile.gettempdir()) / "ams_music"
    out_dir.mkdir(exist_ok=True)
    try:
        with _gen_lock:
            if job.get("cancel"):
                raise Cancelled()
            job.update(status="running", started=time.time(), stage="load", stage_text="Separating the vocals from the music (once per song)")
            vocals, music, sr = revoice.separate_cached(req.audio_file)
            if not revoice._has_vocals(vocals, music):
                job.update(status="error", error="The song has no vocals to sing with another voice.")
                return
            excerpt = revoice.pick_excerpt(vocals, sr) if req.mode == "preview" else None
            meta: dict = {}
            if req.library_id:
                try:
                    from services import library
                    meta = next((t for t in library.list_tracks() if t.get("id") == req.library_id), {})
                except Exception:  # noqa: BLE001
                    meta = {}
            base = (req.title or meta.get("title") or Path(req.audio_file).stem).strip()
            import soundfile as sf
            for n, v in enumerate(voices):
                if job.get("cancel"):
                    break
                name = revoice.voice_name(v)
                job.update(stage="render", stage_text=f"{name} sings ({n + 1} of {len(voices)})", updated=time.time())
                try:
                    mixed = revoice.sing_with(v, vocals, music, sr, min(req.steps, revoice.PREVIEW_STEPS) if req.mode == "preview" else req.steps, excerpt, lambda p, t: None, lambda: bool(job.get("cancel")))
                except Exception as e:  # noqa: BLE001 - the other voices are still tried
                    if job.get("cancel"):
                        break
                    warnings.append(f"{name}: {e}")
                    continue
                wav = str(out_dir / f"revoice_{job_id}_{n + 1}.wav")
                sf.write(wav, mixed, sr, subtype="PCM_16")
                item = {"voice": v, "voice_name": name, "preview": req.mode == "preview", "duration": round(len(mixed) / sr, 1)}
                if req.mode == "preview":
                    item.update(audio_file=wav, title=f"{base} - {name} (excerpt)")
                else:
                    r2 = GenerateMusicRequest(prompt=meta.get("prompt", ""), lyrics=meta.get("lyrics", ""), title=f"{base} - {name}",
                                              tags=meta.get("tags") or [])
                    final = _finalize(wav, r2, [])
                    item.update(_keep(final, r2, int(meta.get("seed") or 0), len(mixed) / sr, "revoice"))
                results.append(item)
                job.update(results=list(results), progress={"done": len(results), "total": len(voices)})
        job.update(status="cancelled" if job.get("cancel") else "done", results=results, warnings=warnings, finished=time.time(),
                   stage="done", stage_text="Cancelled" if job.get("cancel") else "Done")
    except Cancelled:
        job.update(status="cancelled", results=results, warnings=warnings, finished=time.time(), stage="done", stage_text="Cancelled")
    except Exception as e:  # noqa: BLE001 - a job must never stay "running" forever
        job.update(status="error", error=_short(e), results=results, warnings=warnings)


@router.post("/revoice")
async def revoice_take(req: RevoiceRequest):
    """Sing a finished song with other voices: preview (an excerpt per voice, to listen through) or full (saved)."""
    from services import revoice, soulx
    problem = revoice.Converter.available()
    if problem:
        raise HTTPException(400, problem)
    if not os.path.isfile(req.audio_file):
        raise HTTPException(404, "The song file is not there any more.")
    ids = [v["id"] for v in soulx.voices()]
    voices = [v for v in req.voices if v in ids] if req.voices else list(ids)
    if not voices:
        raise HTTPException(400, "No such voice.")
    if req.mode == "full":
        voices = voices[:1]
    job_id = uuid.uuid4().hex[:10]
    _jobs[job_id] = {"id": job_id, "status": "queued", "created": time.time(), "warnings": [], "results": [], "engine": "revoice",
                     "progress": {"done": 0, "total": len(voices)}}
    threading.Thread(target=_run_revoice, args=(job_id, req, voices), daemon=True).start()
    return {"jobId": job_id}


@router.get("/engines")
async def engines():
    """Every music generator with a verdict for this computer."""
    from services.capabilities import machine_now
    from services.music_engines import catalog
    import asyncio
    m = await asyncio.to_thread(machine_now, os.environ.get("AMS_ACESTEP_DIR"))     # never waits for PyTorch
    from services.music_engines import recommend, ace15_python
    from services.music_engines import dml_engines, dml_python
    rec = recommend(m)
    import importlib.util
    if rec == "ace-step" and importlib.util.find_spec("acestep") is None and ace15_python() is not None:
        rec = "ace-step-1.5"       # ACE-Step v1 is not installed but 1.5 is: do not start the Create page on the missing one
    return {"engines": catalog(m, rec), "recommended": rec, "gpu_path": dml_python() is not None,
            "gpu_models": sorted(dml_engines())}


@router.get("/jobs")
async def active_jobs():
    """Jobs that are queued or running (newest first): the app shows them too when an AI agent started them."""
    act = [j for j in _jobs.values() if j.get("status") in ("queued", "running")]
    return {"jobs": [{"id": j["id"], "status": j["status"], "created": j.get("created")} for j in sorted(act, key=lambda j: -(j.get("created") or 0))]}


@router.get("/jobs/{job_id}")
async def job_status(job_id: str):
    job = _jobs.get(job_id)
    if not job:
        raise HTTPException(404, "Unknown job")
    return job


_engine: dict = {"state": "unknown", "error": ""}
_engine_lock = threading.Lock()


def _short(e: BaseException) -> str:
    """The root cause of a (possibly wrapped) import error, in one readable line."""
    lines = [l.strip() for l in str(e).splitlines() if l.strip()]
    msg = lines[-1] if lines else type(e).__name__
    if "numpy.core.umath" in msg or "_ARRAY_API" in msg:
        msg += (" (a package was built for NumPy 1.x, usually TensorFlow from basic-pitch; "
                "restart the app, and if it persists press Install selected again)")
    return msg[:400]


def _probe_engine() -> None:
    """Really import the pipeline once: 'installed' must mean 'usable'."""
    try:
        import acestep.pipeline_ace_step  # type: ignore  # noqa: F401
        _engine.update(state="ready", error="")
    except ModuleNotFoundError as e:
        if (e.name or "").split(".")[0] == "acestep":
            _engine.update(state="missing", error="")
        else:
            _engine.update(state="broken", error=f"a dependency is missing: {e.name}")
    except Exception as e:
        _engine.update(state="broken", error=_short(e))


@router.get("/status")
async def status():
    with _engine_lock:
        if _engine["state"] == "unknown":
            _engine["state"] = "checking"   # the first import takes ~30 s: do it in the background
            threading.Thread(target=_probe_engine, daemon=True).start()
    state = _engine["state"]
    return {
        "engine_state": state,                       # checking | ready | missing | broken
        "engine_error": _engine["error"],
        "engine_installed": state in ("checking", "ready", "broken"),
        "model_dir": str(MODEL_DIR),
        "lora_dir": str(LORA_DIR),
        "resources": get_resources(),
    }
