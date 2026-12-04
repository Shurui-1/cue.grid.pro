import os
import sys
import tempfile
import shutil
import asyncio
import subprocess
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Query
from fastapi.responses import HTMLResponse, FileResponse, Response, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

try:
    from .analyzer import analyze_audio_track, calculate_cue_points, fast_extract_peaks_and_duration
    from .rekordbox_xml import build_rekordbox_xml, save_rekordbox_xml, parse_rekordbox_xml
    from .rekordbox_db import (
        get_rekordbox_db_status,
        list_rekordbox_playlists,
        load_rekordbox_playlist_tracks,
        write_cues_to_rekordbox,
    )
except (ImportError, ModuleNotFoundError, ValueError):
    try:
        from backend.analyzer import analyze_audio_track, calculate_cue_points, fast_extract_peaks_and_duration
        from backend.rekordbox_xml import build_rekordbox_xml, save_rekordbox_xml, parse_rekordbox_xml
        from backend.rekordbox_db import (
            get_rekordbox_db_status,
            list_rekordbox_playlists,
            load_rekordbox_playlist_tracks,
            write_cues_to_rekordbox,
        )
    except (ImportError, ModuleNotFoundError, ValueError):
        from analyzer import analyze_audio_track, calculate_cue_points, fast_extract_peaks_and_duration
        from rekordbox_xml import build_rekordbox_xml, save_rekordbox_xml, parse_rekordbox_xml
        from rekordbox_db import (
            get_rekordbox_db_status,
            list_rekordbox_playlists,
            load_rekordbox_playlist_tracks,
            write_cues_to_rekordbox,
        )

app = FastAPI(title="Rekordbox Auto Cue Generator", version="1.0.0")

# No CORS middleware: the UI is served from this same origin. Allowing "*" let any
# website open in the browser read and write local files through the API.

def get_bundle_dir():
    if getattr(sys, 'frozen', False) and hasattr(sys, '_MEIPASS'):
        return sys._MEIPASS
    return os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

BUNDLE_DIR = get_bundle_dir()
STATIC_DIR = os.path.join(BUNDLE_DIR, "frontend")
if not os.path.exists(STATIC_DIR):
    STATIC_DIR = os.path.join(BUNDLE_DIR, "app", "static")
if not os.path.exists(STATIC_DIR):
    STATIC_DIR = os.path.join(BUNDLE_DIR, "static")
if not os.path.exists(STATIC_DIR):
    STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")

TEMP_DIR = os.path.join(tempfile.gettempdir(), "rekordbox_auto_cues")
os.makedirs(TEMP_DIR, exist_ok=True)


def _err(code: str, file: str = "", detail: str = "") -> dict:
    """Error payload the UI translates via i18n.js (key srvErr_<code>), so messages follow the language switcher."""
    return {"code": code, "file": file, "detail": detail}


class RecalculateRequest(BaseModel):
    duration: float
    bpm: float
    first_beat_offset: float = 0.0
    bar_interval: int = 16
    cue_mode: str = "both"
    naming_template: str = "{bar} Bars"
    max_hot_cues: int = 8
    max_memory_cues: int = 8
    color_scheme: str = "default"
    start_bar: int = 0
    bar_times: Optional[List[float]] = None


class PathAnalysisRequest(BaseModel):
    file_paths: List[str]
    bar_interval: int = 16
    cue_mode: str = "both"
    naming_template: str = "{bar} Bars"
    max_hot_cues: int = 8
    max_memory_cues: int = 8
    min_bpm: float = 60.0
    max_bpm: float = 180.0
    start_bar: int = 0
    drop_anchor_mode: bool = False


class ExportXmlRequest(BaseModel):
    tracks: List[dict]
    playlist_name: str = "Auto Cues"
    export_beatgrid: bool = True
    export_bpm: bool = True
    export_hot_cues: bool = True
    export_memory_cues: bool = True


class ImportXmlPathRequest(BaseModel):
    xml_path: str
    bar_interval: int = 16
    cue_mode: str = "both"
    naming_template: str = "{bar} Bars"
    max_hot_cues: int = 8
    max_memory_cues: int = 8
    start_bar: int = 0


def _process_imported_xml_tracks(
    parsed_tracks: List[dict],
    bar_interval: int = 16,
    cue_mode: str = "both",
    naming_template: str = "{bar} Bars",
    max_hot_cues: int = 8,
    max_memory_cues: int = 8,
    start_bar: int = 0
) -> List[dict]:
    """
    Takes tracks parsed from Rekordbox XML (with pre-analyzed BPM and Beatgrid),
    fast-loads waveform peaks if local audio exists, and places Hot Cues & Memory Cues.
    """
    results = []
    for item in parsed_tracks:
        wave_info = fast_extract_peaks_and_duration(
            file_path=item.get("file_path", ""),
            fallback_duration=item.get("duration", 0.0),
            bpm=item.get("bpm", 128.0),
            first_beat_offset=item.get("first_beat_offset", 0.0),
            num_peaks=800
        )
        duration = wave_info["duration"] if wave_info["duration"] > 0 else item.get("duration", 180.0)
        item["duration"] = duration
        item["peaks"] = wave_info["peaks"]
        item["audio_available"] = wave_info["audio_available"]

        cues = calculate_cue_points(
            duration=duration,
            bpm=item["bpm"],
            first_beat_offset=item["first_beat_offset"],
            bar_interval=bar_interval,
            cue_mode=cue_mode,
            naming_template=naming_template,
            max_hot_cues=max_hot_cues,
            max_memory_cues=max_memory_cues,
            start_bar=start_bar,
            bar_times=item.get("bar_times")
        )
        item["cue_points"] = cues
        results.append(item)
    return results


def _analyze_single_track(
    file_path: str,
    min_bpm: float = 60.0,
    max_bpm: float = 180.0,
    bar_interval: int = 16,
    cue_mode: str = "both",
    naming_template: str = "{bar} Bars",
    max_hot_cues: int = 8,
    max_memory_cues: int = 8,
    start_bar: int = 0,
    drop_anchor_mode: bool = False
) -> dict:
    """Synchronous worker function to analyze a single track and calculate its cue points."""
    analysis = analyze_audio_track(
        file_path,
        min_bpm=min_bpm,
        max_bpm=max_bpm,
        drop_anchor_mode=drop_anchor_mode
    )
    cues = calculate_cue_points(
        duration=analysis["duration"],
        bpm=analysis["bpm"],
        first_beat_offset=analysis["first_beat_offset"],
        bar_interval=bar_interval,
        cue_mode=cue_mode,
        naming_template=naming_template,
        max_hot_cues=max_hot_cues,
        max_memory_cues=max_memory_cues,
        start_bar=start_bar
    )
    analysis["cue_points"] = cues
    return analysis


@app.get("/", response_class=HTMLResponse)
async def serve_index():
    index_path = os.path.join(STATIC_DIR, "index.html")
    if os.path.exists(index_path):
        with open(index_path, "r", encoding="utf-8") as f:
            return f.read()
    return "<h1>Rekordbox Auto Cue Generator is running</h1>"


@app.post("/api/analyze-path")
async def analyze_paths_endpoint(req: PathAnalysisRequest):
    """Analyzes a list of local file paths without uploading, running non-blocking in a thread pool."""
    results = []
    errors = []
    
    for path in req.file_paths:
        if not os.path.exists(path):
            errors.append(_err("fileNotFound", file=path))
            continue
            
        try:
            # Offload heavy CPU audio analysis to thread pool so event loop stays responsive
            analysis = await asyncio.to_thread(
                _analyze_single_track,
                path,
                req.min_bpm,
                req.max_bpm,
                req.bar_interval,
                req.cue_mode,
                req.naming_template,
                req.max_hot_cues,
                req.max_memory_cues,
                req.start_bar,
                req.drop_anchor_mode
            )
            results.append(analysis)
        except Exception as e:
            errors.append(_err("analyzeFailed", file=os.path.basename(path), detail=str(e)))
            
    return {"tracks": results, "errors": errors}


@app.post("/api/analyze-upload")
async def analyze_upload_endpoint(
    files: List[UploadFile] = File(...),
    bar_interval: int = Form(16),
    cue_mode: str = Form("both"),
    naming_template: str = Form("{bar} Bars"),
    max_hot_cues: int = Form(8),
    max_memory_cues: int = Form(8),
    min_bpm: float = Form(60.0),
    max_bpm: float = Form(180.0),
    start_bar: int = Form(0),
    drop_anchor_mode: bool = Form(False)
):
    """Handles browser file uploads, stores stream in temp folder, and analyzes non-blocking."""
    results = []
    errors = []
    
    for file in files:
        safe_filename = file.filename or "uploaded_audio.mp3"
        temp_ext = os.path.splitext(safe_filename)[1]
        if not temp_ext:
            temp_ext = ".mp3"
            
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=temp_ext, dir=TEMP_DIR)
        temp_path = temp_file.name
        
        try:
            # Stream directly to disk to prevent huge RAM spikes
            shutil.copyfileobj(file.file, temp_file)
            temp_file.close()
            
            # Run heavy CPU-bound Librosa analysis in worker thread
            analysis = await asyncio.to_thread(
                _analyze_single_track,
                temp_path,
                min_bpm,
                max_bpm,
                bar_interval,
                cue_mode,
                naming_template,
                max_hot_cues,
                max_memory_cues,
                start_bar,
                drop_anchor_mode
            )
            
            analysis["file_name"] = safe_filename
            # Restore original track title if extracted title is missing or equals temp filename
            temp_basename = os.path.splitext(os.path.basename(temp_path))[0]
            if not analysis.get("title") or analysis.get("title") == temp_basename:
                analysis["title"] = os.path.splitext(safe_filename)[0]
                
            results.append(analysis)
        except Exception as e:
            errors.append(_err("uploadFailed", file=safe_filename, detail=str(e)))
        finally:
            try:
                temp_file.close()
            except Exception:
                pass
            
    return {"tracks": results, "errors": errors}


@app.post("/api/recalculate-cues")
async def recalculate_cues_endpoint(req: RecalculateRequest):
    """Fast recalculation of cue points when settings change."""
    cues = calculate_cue_points(
        duration=req.duration,
        bpm=req.bpm,
        first_beat_offset=req.first_beat_offset,
        bar_interval=req.bar_interval,
        cue_mode=req.cue_mode,
        naming_template=req.naming_template,
        max_hot_cues=req.max_hot_cues,
        max_memory_cues=req.max_memory_cues,
        start_bar=req.start_bar,
        bar_times=req.bar_times
    )
    return {"cue_points": cues}


class ReanalyzeSingleRequest(BaseModel):
    file_path: str
    bar_interval: int = 16
    cue_mode: str = "both"
    naming_template: str = "{bar} Bars"
    max_hot_cues: int = 8
    max_memory_cues: int = 8
    min_bpm: float = 60.0
    max_bpm: float = 180.0
    start_bar: int = 0
    drop_anchor_mode: bool = False


@app.post("/api/reanalyze-track")
async def reanalyze_track_endpoint(req: ReanalyzeSingleRequest):
    """Re-runs full audio analysis (standard or Deep Drop-Anchored mode) on an already loaded track."""
    if not os.path.exists(req.file_path):
        raise HTTPException(status_code=404, detail=_err("fileNotFound", file=req.file_path))
    try:
        analysis = await asyncio.to_thread(
            _analyze_single_track,
            req.file_path,
            req.min_bpm,
            req.max_bpm,
            req.bar_interval,
            req.cue_mode,
            req.naming_template,
            req.max_hot_cues,
            req.max_memory_cues,
            req.start_bar,
            req.drop_anchor_mode
        )
        return {"track": analysis}
    except Exception as e:
        raise HTTPException(status_code=500, detail=_err("reanalyzeFailed", detail=str(e)))


@app.post("/api/import-xml-path")
async def import_xml_path_endpoint(req: ImportXmlPathRequest):
    """Imports pre-analyzed Beatgrid and BPM from a local Rekordbox XML file and calculates cues."""
    if not os.path.exists(req.xml_path):
        raise HTTPException(status_code=404, detail=_err("xmlNotFound", file=req.xml_path))
    try:
        parsed = await asyncio.to_thread(parse_rekordbox_xml, req.xml_path, True)
        if not parsed:
            return {"tracks": [], "errors": [_err("xmlNoTracks")]}
        tracks = await asyncio.to_thread(
            _process_imported_xml_tracks,
            parsed,
            req.bar_interval,
            req.cue_mode,
            req.naming_template,
            req.max_hot_cues,
            req.max_memory_cues,
            req.start_bar
        )
        return {"tracks": tracks, "errors": []}
    except Exception as e:
        return {"tracks": [], "errors": [_err("xmlReadFailed", detail=str(e))]}


@app.post("/api/import-xml-upload")
async def import_xml_upload_endpoint(
    file: UploadFile = File(...),
    bar_interval: int = Form(16),
    cue_mode: str = Form("both"),
    naming_template: str = Form("{bar} Bars"),
    max_hot_cues: int = Form(8),
    max_memory_cues: int = Form(8),
    start_bar: int = Form(0)
):
    """Imports pre-analyzed Beatgrid and BPM from an uploaded Rekordbox XML file and calculates cues."""
    try:
        raw_bytes = await file.read()
        xml_str = raw_bytes.decode("utf-8", errors="replace")
        parsed = await asyncio.to_thread(parse_rekordbox_xml, xml_str, False)
        if not parsed:
            return {"tracks": [], "errors": [_err("xmlNoTracks")]}
        tracks = await asyncio.to_thread(
            _process_imported_xml_tracks,
            parsed,
            bar_interval,
            cue_mode,
            naming_template,
            max_hot_cues,
            max_memory_cues,
            start_bar
        )
        return {"tracks": tracks, "errors": []}
    except Exception as e:
        return {"tracks": [], "errors": [_err("xmlReadFailed", detail=str(e))]}


class LoadRekordboxPlaylistRequest(BaseModel):
    playlist_id: str
    range_start: Optional[int] = None
    range_end: Optional[int] = None
    skip_existing_hot_cues: bool = False
    bar_interval: int = 16
    cue_mode: str = "both"
    naming_template: str = "{bar} Bars"
    max_hot_cues: int = 8
    max_memory_cues: int = 8
    start_bar: int = 0


@app.get("/api/rekordbox/status")
async def rekordbox_status_endpoint():
    """Checks whether pyrekordbox is available and local Rekordbox 6/7 master.db exists."""
    return await asyncio.to_thread(get_rekordbox_db_status)


@app.get("/api/rekordbox/playlists")
async def rekordbox_playlists_endpoint():
    """Lists playlists from local Rekordbox 6/7 master.db (read-only)."""
    try:
        return await asyncio.to_thread(list_rekordbox_playlists)
    except ImportError as e:
        raise HTTPException(status_code=503, detail=_err("rbLibNotInstalled", detail=str(e)))
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=_err("rbDbNotFound", detail=str(e)))
    except Exception as e:
        raise HTTPException(status_code=500, detail=_err("rbDbOpenFailed", detail=str(e)))


@app.post("/api/rekordbox/load-playlist")
async def rekordbox_load_playlist_endpoint(req: LoadRekordboxPlaylistRequest):
    """Loads tracks and exact PQTZ beatgrids from a Rekordbox 6/7 playlist and places cues."""
    try:
        db_result = await asyncio.to_thread(
            load_rekordbox_playlist_tracks,
            req.playlist_id,
            req.range_start,
            req.range_end,
            req.skip_existing_hot_cues,
        )
        raw_tracks = db_result["tracks"]
        tracks = await asyncio.to_thread(
            _process_imported_xml_tracks,
            raw_tracks,
            req.bar_interval,
            req.cue_mode,
            req.naming_template,
            req.max_hot_cues,
            req.max_memory_cues,
            req.start_bar,
        )
        return {
            "playlist_name": db_result["playlist_name"],
            "total_in_playlist": db_result["total_in_playlist"],
            "skipped_existing": db_result["skipped_existing"],
            "tracks": tracks,
            "errors": [],
        }
    except ImportError as e:
        raise HTTPException(status_code=503, detail=_err("rbLibNotInstalled", detail=str(e)))
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=_err("rbDbNotFound", detail=str(e)))
    except LookupError as e:
        raise HTTPException(status_code=404, detail=_err("rbPlaylistNotFound", detail=str(e)))
    except Exception as e:
        raise HTTPException(status_code=500, detail=_err("rbDbReadFailed", detail=str(e)))


class WriteRekordboxCuesRequest(BaseModel):
    tracks: List[dict]
    write_hot_cues: bool = True
    write_memory_cues: bool = True
    existing_mode: str = "skip"  # "skip" | "merge" | "replace"
    create_backup: bool = True


@app.post("/api/rekordbox/write-cues")
async def rekordbox_write_cues_endpoint(req: WriteRekordboxCuesRequest):
    """Writes calculated Hot Cues & Memory Cues directly into Rekordbox 6/7 master.db."""
    if not req.tracks:
        raise HTTPException(status_code=400, detail=_err("rbWriteInvalid", detail="No tracks provided"))
    try:
        result = await asyncio.to_thread(
            write_cues_to_rekordbox,
            req.tracks,
            req.write_hot_cues,
            req.write_memory_cues,
            req.existing_mode,
            req.create_backup,
        )
        return result
    except ImportError as e:
        raise HTTPException(status_code=503, detail=_err("rbLibNotInstalled", detail=str(e)))
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=_err("rbDbNotFound", detail=str(e)))
    except RuntimeError as e:
        msg = str(e)
        if "REKORDBOX_RUNNING" in msg or "Rekordbox is running" in msg:
            raise HTTPException(status_code=409, detail=_err("rbIsRunning"))
        raise HTTPException(status_code=500, detail=_err("rbWriteFailed", detail=msg))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=_err("rbWriteInvalid", detail=str(e)))
    except Exception as e:
        raise HTTPException(status_code=500, detail=_err("rbWriteFailed", detail=str(e)))


@app.post("/api/export-xml")
async def export_xml_endpoint(req: ExportXmlRequest):
    """Generates Pioneer Rekordbox XML."""
    if not req.tracks:
        raise HTTPException(status_code=400, detail="No tracks provided for XML export")
        
    xml_content = build_rekordbox_xml(
        req.tracks,
        playlist_name=req.playlist_name,
        export_beatgrid=req.export_beatgrid,
        export_bpm=req.export_bpm,
        export_hot_cues=req.export_hot_cues,
        export_memory_cues=req.export_memory_cues
    )
    
    # Return as downloadable file
    return Response(
        content=xml_content,
        media_type="application/xml",
        headers={
            "Content-Disposition": f"attachment; filename=rekordbox_auto_cues.xml"
        }
    )


@app.get("/api/audio-stream")
async def audio_stream_endpoint(path: str = Query(...)):
    """Streams local audio file for in-browser playback."""
    ext = os.path.splitext(path)[1].lower()
    media_types = {
        ".mp3": "audio/mpeg",
        ".wav": "audio/wav",
        ".flac": "audio/flac",
        ".ogg": "audio/ogg",
        ".m4a": "audio/mp4",
        ".aiff": "audio/aiff",
        ".aif": "audio/aiff"
    }
    # Only audio: this endpoint takes any path, so it must not serve arbitrary files
    if ext not in media_types:
        raise HTTPException(status_code=403, detail="Only audio files can be streamed")
    if not os.path.isfile(path):
        raise HTTPException(status_code=404, detail="Audio file not found")
    return FileResponse(path, media_type=media_types[ext])


def _run_osascript(script: str) -> tuple[bool, str, bool]:
    """
    Runs an AppleScript via macOS `osascript`.
    Returns (success, stdout, canceled).
    """
    try:
        res = subprocess.run(
            ["osascript", "-e", script],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace"
        )
        if res.returncode == 0:
            return True, res.stdout.strip(), False
        # AppleScript error -128 means the user clicked Cancel
        if "-128" in (res.stderr or ""):
            return False, "", True
        print(f"[WARN] osascript returned code {res.returncode}: {res.stderr.strip()}")
        return False, "", False
    except Exception as e:
        print(f"[ERROR] osascript execution failed: {e}")
        return False, "", False


def _native_pick_files_worker() -> tuple[List[str], bool]:
    """Runs native macOS Finder file selection dialog via AppleScript (osascript)."""
    script = (
        'set chosenFiles to choose file with prompt "Select Audio Files for CueGrid Pro" '
        'of type {"mp3", "wav", "flac", "aiff", "aif", "m4a", "ogg", "public.audio"} '
        'with multiple selections allowed\n'
        'set outPaths to ""\n'
        'repeat with f in chosenFiles\n'
        '  set outPaths to outPaths & (POSIX path of f) & linefeed\n'
        'end repeat\n'
        'return outPaths'
    )
    ok, out, canceled = _run_osascript(script)
    if ok and out:
        paths = [p.strip() for p in out.splitlines() if p.strip() and os.path.exists(p.strip())]
        return paths, False
    return [], canceled


def _native_pick_folder_worker() -> tuple[str, bool]:
    """Runs native macOS Finder folder selection dialog via AppleScript (osascript)."""
    script = 'return POSIX path of (choose folder with prompt "Select Music Folder for CueGrid Pro")'
    ok, out, canceled = _run_osascript(script)
    if ok and out:
        selected = out.strip()
        if os.path.exists(selected):
            return selected, False
    return "", canceled


@app.post("/api/pick-files")
async def pick_files_dialog():
    """Opens native macOS Finder file dialog in non-blocking thread to select audio tracks."""
    try:
        file_paths, canceled = await asyncio.to_thread(_native_pick_files_worker)
        return {"files": file_paths, "canceled": canceled}
    except Exception as e:
        return {"files": [], "error": str(e), "canceled": False}


def _native_pick_xml_worker() -> tuple[str, bool]:
    """Runs native macOS Finder file selection dialog to select a Rekordbox .xml file."""
    script = (
        'return POSIX path of (choose file with prompt "Select Rekordbox XML File" '
        'of type {"public.xml", "xml"})'
    )
    ok, out, canceled = _run_osascript(script)
    if ok and out:
        selected = out.strip()
        if os.path.exists(selected):
            return selected, False
    return "", canceled


@app.post("/api/pick-xml")
async def pick_xml_dialog():
    """Opens native macOS Finder file dialog to pick a Rekordbox XML file."""
    try:
        xml_path, canceled = await asyncio.to_thread(_native_pick_xml_worker)
        return {"xml_path": xml_path, "canceled": canceled}
    except Exception as e:
        return {"xml_path": "", "error": str(e), "canceled": False}


@app.post("/api/pick-folder")
async def pick_folder_dialog():
    """Opens native macOS Finder folder dialog in non-blocking thread to select audio tracks folder."""
    try:
        folder, canceled = await asyncio.to_thread(_native_pick_folder_worker)
        if not folder:
            return {"files": [], "folder": "", "canceled": canceled}

        supported_exts = {".mp3", ".wav", ".flac", ".aiff", ".aif", ".m4a", ".ogg"}
        found_files = []

        for root_dir, _, filenames in os.walk(folder):
            for filename in filenames:
                if filename.startswith("._"):
                    continue  # Skip macOS AppleDouble resource fork files
                ext = os.path.splitext(filename)[1].lower()
                if ext in supported_exts:
                    found_files.append(os.path.join(root_dir, filename))

        found_files.sort()
        return {"files": found_files, "folder": folder, "canceled": False}
    except Exception as e:
        return {"files": [], "folder": "", "error": str(e), "canceled": False}


@app.get("/api/heartbeat")
async def heartbeat():
    return {"status": "ok", "app": "CueGridPro"}


@app.post("/api/shutdown")
async def shutdown(confirm: bool = Query(False)):
    """Cleanly exits the application only when explicitly confirmed."""
    if confirm:
        def _delayed_exit():
            import time
            time.sleep(0.5)
            os._exit(0)
        import threading
        threading.Thread(target=_delayed_exit, daemon=True).start()
        return {"status": "shutting down"}
    return {"status": "ignored", "message": "Confirmation required for shutdown"}


# Mount static assets
if os.path.exists(STATIC_DIR):
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
