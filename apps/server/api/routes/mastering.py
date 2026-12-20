"""Mastering: reference match (Matchering) and the export of a mastered song in many formats."""
import os
import tempfile
import uuid

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

EXAMPLES = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "data", "examples")


@router.get("/example")
async def example():
    """an unmastered example song (made with ACE-Step 1.5), to try the presets on without a song of your own"""
    f = os.path.join(EXAMPLES, "mastering-example.ogg")
    if not os.path.exists(f):
        raise HTTPException(404, "No example song in this version.")
    return {"file": f, "name": "Example song (unmastered)"}


class MasterRequest(BaseModel):
    targetPath: str
    referencePath: str
    bitDepth: int = 16          # 16 or 24
    format: str = "wav"


@router.post("/master")
async def master(req: MasterRequest):
    for p in (req.targetPath, req.referencePath):
        if not os.path.exists(p):
            raise HTTPException(400, f"File not found: {p}")
    if req.bitDepth not in (16, 24):
        raise HTTPException(400, "bitDepth must be 16 or 24")

    try:
        import matchering as mg
    except ImportError:
        raise HTTPException(501, "Matchering is not installed. Run: pip install matchering")

    out_dir = os.path.join(tempfile.gettempdir(), "ams_master")
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, f"mastered_{uuid.uuid4().hex[:8]}.wav")
    result = mg.pcm16(out) if req.bitDepth == 16 else mg.pcm24(out)
    try:
        mg.process(target=req.targetPath, reference=req.referencePath, results=[result])
    except Exception as e:
        raise HTTPException(500, f"Mastering failed: {e}")
    return {"audioFile": out}


class ExportOut(BaseModel):
    format: str                     # wav aiff flac alac mp3 aac ogg opus
    bits: int | None = 24           # 16 24 32 (PCM formats)
    sampleRate: int | None = None   # None: the rate of the source
    kbps: int | None = 320
    vbr: bool = False
    suffix: str | None = None


class ExportRequest(BaseModel):
    source: str                     # the float WAV rendered through the chain
    folder: str
    name: str
    outputs: list[ExportOut]
    dither: bool = True
    meta: dict = {}
    cover: str | None = None


@router.post("/export")
async def export_master(req: ExportRequest):
    if not os.path.exists(req.source):
        raise HTTPException(400, f"File not found: {req.source}")
    if not req.outputs:
        raise HTTPException(400, "Choose at least one format.")
    import asyncio
    from services.master_export import export
    results = await asyncio.to_thread(export, req.source, req.folder, req.name, [o.model_dump() for o in req.outputs],
                                      req.dither, req.meta, req.cover)
    return {"results": results}


class AlbumJoinRequest(BaseModel):
    sources: list[str]              # the mastered songs (float WAVs), in album order
    gapSec: float = 2.0
    folder: str
    name: str
    outputs: list[ExportOut]
    dither: bool = True
    meta: dict = {}


@router.post("/album-join")
async def album_join(req: AlbumJoinRequest):
    """the whole album as one file: the mastered songs with pauses between them, in the chosen formats"""
    missing = [s for s in req.sources if not os.path.exists(s)]
    if missing:
        raise HTTPException(400, f"File not found: {missing[0]}")
    import asyncio
    from services.master_export import export, join_album
    tmp = os.path.join(tempfile.gettempdir(), f"album-{uuid.uuid4().hex[:8]}.wav")
    try:
        await asyncio.to_thread(join_album, req.sources, max(0.0, min(10.0, req.gapSec)), tmp)
        results = await asyncio.to_thread(export, tmp, req.folder, req.name, [o.model_dump() for o in req.outputs],
                                          req.dither, req.meta, None)
    finally:
        try:
            os.unlink(tmp)
        except OSError:
            pass
    return {"results": results}


@router.get("/formats")
async def formats():
    from services.master_export import FORMATS, ffmpeg_exe
    return {"formats": {k: v[1] for k, v in FORMATS.items()}, "ffmpeg": ffmpeg_exe(install=False) is not None}


class OpenRequest(BaseModel):
    source: str


@router.post("/open")
async def open_file(req: OpenRequest):
    """start converting a compressed file (MP3, FLAC, M4A, ...) to a temporary WAV; poll GET /mastering/open/{id}"""
    if not os.path.exists(req.source):
        raise HTTPException(400, f"File not found: {req.source}")
    from services.master_export import start_open_job
    return {"id": start_open_job(req.source)}


@router.get("/open/{jid}")
async def open_state(jid: str):
    from services.master_export import open_job_state
    st = open_job_state(jid)
    if st is None:
        raise HTTPException(404, "Unknown job")
    return st


@router.delete("/open/{jid}")
async def open_close(jid: str):
    """the page has read the temporary WAV: delete it"""
    from services.master_export import close_open_job
    close_open_job(jid)
    return {"ok": True}
