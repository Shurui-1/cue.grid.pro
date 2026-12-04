"""
Rekordbox 6/7 Local Library Reader & Direct Cue Writer (via pyrekordbox).

Reads playlists, track metadata, existing cue counts, and exact per-beat PQTZ
beatgrids from Rekordbox's encrypted master.db and ANLZ files, and optionally
writes generated Hot Cues / Memory Cues directly back into master.db with
mandatory Rekordbox-closed verification and automatic timestamped backup.
"""

import datetime
import json
import os
import shutil
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Set, Tuple
from uuid import uuid4


# Rekordbox DjmdCue.Kind values:
#   0      = Memory Cue
#   1..3   = Hot Cues A..C
#   4      = Memory Loop / Reserved (skipped for Hot Cues)
#   5..9   = Hot Cues D..H
#   10..17 = Hot Cues I..P (Rekordbox 7 16-pad bank 2)
HOT_CUE_KINDS = {1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17}
MEMORY_CUE_KIND = 0


# Verified Pioneer Rekordbox DjmdCue.ColorTableIndex palette
# (from Deep Symmetry Beat Link / PCO2 specification).
REKORDBOX_CUE_COLOR_TABLE: List[Tuple[int, int, int, int]] = [
    # (ColorTableIndex, R, G, B)
    (1,  0x30, 0x5A, 0xFF),  # Blue
    (2,  0x50, 0x73, 0xFF),  # Light Blue
    (8,  0x45, 0xAC, 0xDB),  # Sky / Cyan
    (13, 0x20, 0xAA, 0xA0),  # Teal / Cyan
    (21, 0x3C, 0xEB, 0x50),  # Green (standard hot cue green)
    (30, 0xB4, 0xBE, 0x04),  # Lime
    (32, 0xC3, 0xAF, 0x04),  # Yellow
    (33, 0xE1, 0xAA, 0x00),  # Gold / Yellow
    (34, 0xFF, 0xA0, 0x00),  # Amber
    (36, 0xFF, 0x8C, 0x00),  # Orange
    (37, 0xFF, 0x75, 0x00),  # Deep Orange
    (42, 0xE6, 0x28, 0x28),  # Red
    (45, 0xFF, 0x12, 0x7B),  # Pink / Crimson
    (49, 0xDE, 0x44, 0xCF),  # Orchid / Magenta
    (53, 0xE6, 0x00, 0xFF),  # Purple / Violet
    (62, 0x64, 0x73, 0xFF),  # Indigo
]


def hot_cue_index_to_kind(slot_index: int) -> int:
    """Maps 0-based hot cue slot (0=A .. 7=H .. 15=P) to Rekordbox DjmdCue.Kind."""
    if slot_index < 0:
        return MEMORY_CUE_KIND
    if slot_index <= 2:
        return slot_index + 1  # A=1, B=2, C=3
    return slot_index + 2      # D=5, E=6, F=7, G=8, H=9, I=10 .. P=17


def rgb_to_rekordbox_color_index(color: Optional[Dict[str, Any]]) -> int:
    """Maps an {r, g, b} dict to the closest Pioneer Rekordbox ColorTableIndex."""
    if not isinstance(color, dict):
        return 21  # Standard Rekordbox green
    try:
        r = int(color.get("r", 60))
        g = int(color.get("g", 235))
        b = int(color.get("b", 80))
    except (TypeError, ValueError):
        return 21

    best_idx = 21
    best_dist = float("inf")
    for idx, cr, cg, cb in REKORDBOX_CUE_COLOR_TABLE:
        dist = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2
        if dist < best_dist:
            best_dist = dist
            best_idx = idx
    return best_idx


def _try_import_pyrekordbox():
    """Returns (pyrekordbox_module, error_message)."""
    try:
        import pyrekordbox  # type: ignore
        return pyrekordbox, None
    except Exception as e:
        return None, str(e)


def is_rekordbox_running() -> bool:
    """Returns True if the Rekordbox desktop application process is currently running."""
    prb, _ = _try_import_pyrekordbox()
    if prb is not None:
        try:
            from pyrekordbox.utils import get_rekordbox_pid  # type: ignore
            if get_rekordbox_pid():
                return True
        except Exception:
            pass

    try:
        import psutil  # type: ignore
        for proc in psutil.process_iter(["name"]):
            try:
                name = (proc.info.get("name") or "").strip().lower()
                base = os.path.splitext(name)[0]
                if base == "rekordbox":
                    return True
            except (psutil.AccessDenied, psutil.NoSuchProcess):
                continue
    except Exception:
        pass
    return False


def extract_grid_from_pqtz(
    beats: Sequence[int],
    bpms: Sequence[float],
    times: Sequence[float],
) -> Dict[str, Any]:
    """
    Converts raw PQTZ beatgrid arrays (beat number 1..4, bpm, timestamp in seconds)
    into:
      - bar_times: exact timestamp (sec) of every Bar Downbeat (beat == 1),
                   starting from the first beat numbered 1.
      - first_beat_offset: timestamp of Bar 1, Beat 1 in seconds.
      - bpm: primary BPM (rounded to 2 decimals).
      - tempo_nodes: Rekordbox XML <TEMPO> definitions preserving dynamic BPM changes.
    """
    n = min(len(beats), len(bpms), len(times))
    if n == 0:
        return {
            "bar_times": [],
            "first_beat_offset": 0.0,
            "bpm": 0.0,
            "tempo_nodes": [],
        }

    bar_times: List[float] = []
    tempo_nodes: List[Dict[str, Any]] = []
    last_bpm: Optional[float] = None

    for i in range(n):
        b_num = int(beats[i])
        b_bpm = round(float(bpms[i]), 2)
        b_time = round(float(times[i]), 3)

        if b_num == 1:
            bar_times.append(b_time)

        # Record initial tempo node and any point where BPM drifts/changes (> 0.01 BPM)
        if b_bpm > 0 and (last_bpm is None or abs(b_bpm - last_bpm) > 0.01):
            tempo_nodes.append({
                "inizio": b_time,
                "bpm": b_bpm,
                "metro": "4/4",
                "battito": b_num if b_num in (1, 2, 3, 4) else 1,
            })
            last_bpm = b_bpm

    # If no beat was explicitly numbered 1, fall back to every 4th entry from index 0
    if not bar_times:
        bar_times = [round(float(times[i]), 3) for i in range(0, n, 4)]

    first_beat_offset = bar_times[0] if bar_times else round(float(times[0]), 3)

    valid_bpms = [float(bpms[i]) for i in range(n) if float(bpms[i]) > 0]
    primary_bpm = round(sum(valid_bpms) / len(valid_bpms), 2) if valid_bpms else 0.0

    # If all tempo entries share the same BPM, keep a single clean TEMPO anchored at Bar 1 Beat 1
    if len(tempo_nodes) == 1:
        tempo_nodes[0]["inizio"] = first_beat_offset
        tempo_nodes[0]["battito"] = 1

    return {
        "bar_times": bar_times,
        "first_beat_offset": first_beat_offset,
        "bpm": primary_bpm,
        "tempo_nodes": tempo_nodes,
    }


def _open_master_db():
    """Opens pyrekordbox.MasterDatabase with autocommit=False."""
    prb, err = _try_import_pyrekordbox()
    if prb is None:
        raise ImportError(f"pyrekordbox is not installed: {err}")
    db_cls = getattr(prb, "MasterDatabase", None) or getattr(prb, "Rekordbox6Database", None)
    if db_cls is None:
        raise ImportError("Installed pyrekordbox version does not expose MasterDatabase")
    return db_cls(autocommit=False)


def backup_rekordbox_db(db_path: Path) -> str:
    """
    Creates a timestamped backup of master.db (plus -wal/-shm sidecars if present)
    inside `<db_directory>/cuegrid_backups/`.
    """
    backup_dir = db_path.parent / "cuegrid_backups"
    backup_dir.mkdir(parents=True, exist_ok=True)
    ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_file = backup_dir / f"master_backup_{ts}.db"

    # Ensure unique filename if two writes happen within the same second
    counter = 1
    while backup_file.exists():
        backup_file = backup_dir / f"master_backup_{ts}_{counter}.db"
        counter += 1

    shutil.copy2(str(db_path), str(backup_file))
    for suffix in ("-wal", "-shm"):
        aux = Path(str(db_path) + suffix)
        if aux.exists():
            shutil.copy2(str(aux), str(backup_file) + suffix)

    return str(backup_file)


def get_rekordbox_db_status() -> Dict[str, Any]:
    """Checks whether pyrekordbox is installed, master.db exists, and Rekordbox is running."""
    running = is_rekordbox_running()
    prb, err = _try_import_pyrekordbox()
    if prb is None:
        return {
            "available": False,
            "db_found": False,
            "rekordbox_running": running,
            "version": None,
            "error_code": "rbLibNotInstalled",
            "detail": err or "pyrekordbox not installed",
        }

    version = None
    try:
        cfg7 = prb.get_config("rekordbox7")
        cfg6 = prb.get_config("rekordbox6")
        if cfg7 and cfg7.get("db_path") and os.path.exists(str(cfg7.get("db_path"))):
            version = "Rekordbox 7"
        elif cfg6 and cfg6.get("db_path") and os.path.exists(str(cfg6.get("db_path"))):
            version = "Rekordbox 6"
    except Exception:
        pass

    db = None
    try:
        db = _open_master_db()
        return {
            "available": True,
            "db_found": True,
            "rekordbox_running": running,
            "version": version or "Rekordbox 6/7",
            "error_code": None,
            "detail": "",
        }
    except FileNotFoundError as e:
        return {
            "available": True,
            "db_found": False,
            "rekordbox_running": running,
            "version": None,
            "error_code": "rbDbNotFound",
            "detail": str(e),
        }
    except Exception as e:
        return {
            "available": True,
            "db_found": False,
            "rekordbox_running": running,
            "version": version,
            "error_code": "rbDbOpenFailed",
            "detail": str(e),
        }
    finally:
        if db is not None:
            try:
                db.close()
            except Exception:
                pass


def list_rekordbox_playlists() -> Dict[str, Any]:
    """
    Lists all non-deleted regular and smart playlists from Rekordbox 6/7 master.db
    (including folder path prefixes) plus an 'All Collection' entry.
    """
    db = _open_master_db()
    try:
        all_pls = db.get_playlist().all()
        by_id: Dict[str, Any] = {}
        for pl in all_pls:
            if getattr(pl, "rb_local_deleted", 0):
                continue
            by_id[str(pl.ID)] = pl

        def build_full_name(pl) -> str:
            parts = [str(pl.Name or "Untitled")]
            seen = {str(pl.ID)}
            parent_id = str(pl.ParentID) if pl.ParentID and str(pl.ParentID) != "root" else ""
            while parent_id and parent_id in by_id and parent_id not in seen:
                seen.add(parent_id)
                parent = by_id[parent_id]
                if parent.Name:
                    parts.append(str(parent.Name))
                parent_id = str(parent.ParentID) if parent.ParentID and str(parent.ParentID) != "root" else ""
            parts.reverse()
            return " / ".join(parts)

        playlists_out: List[Dict[str, Any]] = []

        # Count total non-deleted tracks in Collection
        all_contents = [
            c for c in db.get_content().all()
            if not getattr(c, "rb_local_deleted", 0) and getattr(c, "FolderPath", None)
        ]
        collection_count = len(all_contents)

        for pl in sorted(by_id.values(), key=lambda p: (build_full_name(p).lower(), int(getattr(p, "Seq", 0) or 0))):
            if getattr(pl, "is_folder", False):
                continue

            is_smart = bool(getattr(pl, "is_smart_playlist", False))
            track_count = 0
            try:
                if is_smart:
                    track_count = len(db.get_playlist_contents(pl).all())
                else:
                    songs = db.get_playlist_songs(PlaylistID=pl.ID).all()
                    track_count = sum(
                        1 for s in songs
                        if not getattr(s, "rb_local_deleted", 0)
                        and s.Content is not None
                        and not getattr(s.Content, "rb_local_deleted", 0)
                    )
            except Exception:
                track_count = 0

            playlists_out.append({
                "id": str(pl.ID),
                "name": str(pl.Name or "Untitled"),
                "full_name": build_full_name(pl),
                "is_smart": is_smart,
                "track_count": track_count,
            })

        return {
            "collection_count": collection_count,
            "playlists": playlists_out,
        }
    finally:
        try:
            db.close()
        except Exception:
            pass


def _read_pqtz_for_content(db, content) -> Dict[str, Any]:
    """Reads PQTZ beatgrid from a track's ANLZ files (.DAT / .EXT / .2EX)."""
    try:
        anlz_files = db.read_anlz_files(content)
    except Exception:
        return {"bar_times": [], "first_beat_offset": 0.0, "bpm": 0.0, "tempo_nodes": []}

    for anlz_file in anlz_files.values():
        try:
            if "PQTZ" in anlz_file:
                beats, bpms, times = anlz_file.get("PQTZ")
                grid = extract_grid_from_pqtz(beats, bpms, times)
                if grid["bar_times"]:
                    return grid
        except Exception:
            continue

    return {"bar_times": [], "first_beat_offset": 0.0, "bpm": 0.0, "tempo_nodes": []}


def _count_existing_cues(content) -> Tuple[int, int]:
    """Returns (existing_hot_cues, existing_memory_cues) for a DjmdContent row."""
    hot = 0
    mem = 0
    try:
        cues = getattr(content, "Cues", None) or []
        for c in cues:
            if getattr(c, "rb_local_deleted", 0):
                continue
            kind = getattr(c, "Kind", None)
            if kind in HOT_CUE_KINDS:
                hot += 1
            elif kind == MEMORY_CUE_KIND:
                mem += 1
    except Exception:
        pass
    return hot, mem


def load_rekordbox_playlist_tracks(
    playlist_id: str,
    range_start: Optional[int] = None,
    range_end: Optional[int] = None,
    skip_existing_hot_cues: bool = False,
) -> Dict[str, Any]:
    """
    Loads tracks and their exact PQTZ beatgrids from a Rekordbox 6/7 playlist
    (or '__all__' for the full Collection).

    Parameters:
    - playlist_id: DjmdPlaylist.ID as string, or '__all__' for full collection.
    - range_start: Optional 1-based start index (inclusive).
    - range_end: Optional 1-based end index (inclusive).
    - skip_existing_hot_cues: If True, skips tracks that already have Hot Cues in Rekordbox.
    """
    db = _open_master_db()
    try:
        playlist_name = "Collection"
        ordered_contents: List[Any] = []

        if playlist_id == "__all__":
            ordered_contents = [
                c for c in db.get_content().all()
                if not getattr(c, "rb_local_deleted", 0) and getattr(c, "FolderPath", None)
            ]
        else:
            pl = db.get_playlist(ID=playlist_id)
            if pl is None:
                raise LookupError(f"Playlist not found: {playlist_id}")
            if getattr(pl, "is_folder", False):
                raise ValueError(f"Selected item is a folder, not a playlist: {pl.Name}")
            playlist_name = str(pl.Name or "Rekordbox Playlist")

            if getattr(pl, "is_smart_playlist", False):
                ordered_contents = [
                    c for c in db.get_playlist_contents(pl).all()
                    if not getattr(c, "rb_local_deleted", 0)
                ]
            else:
                songs = db.get_playlist_songs(PlaylistID=pl.ID).all()
                songs = [
                    s for s in songs
                    if not getattr(s, "rb_local_deleted", 0)
                    and s.Content is not None
                    and not getattr(s.Content, "rb_local_deleted", 0)
                ]
                songs.sort(key=lambda s: int(getattr(s, "TrackNo", 0) or 0))
                ordered_contents = [s.Content for s in songs]

        total_in_playlist = len(ordered_contents)

        # Apply 1-based inclusive range slice if specified
        start_idx = max(0, (range_start - 1)) if (range_start is not None and range_start > 0) else 0
        end_idx = min(total_in_playlist, range_end) if (range_end is not None and range_end > 0) else total_in_playlist
        if start_idx > end_idx:
            selected_contents = []
        else:
            selected_contents = ordered_contents[start_idx:end_idx]

        tracks: List[Dict[str, Any]] = []
        skipped_existing = 0

        for content in selected_contents:
            existing_hot, existing_mem = _count_existing_cues(content)
            if skip_existing_hot_cues and existing_hot > 0:
                skipped_existing += 1
                continue

            raw_path = str(getattr(content, "FolderPath", "") or "")
            local_path = os.path.normpath(raw_path) if raw_path else ""
            file_name = (
                str(getattr(content, "FileNameL", "") or "")
                or (os.path.basename(local_path) if local_path else "")
                or str(getattr(content, "Title", "") or "Track")
            )
            title = str(getattr(content, "Title", "") or "") or os.path.splitext(file_name)[0]

            artist_obj = getattr(content, "Artist", None)
            album_obj = getattr(content, "Album", None)
            genre_obj = getattr(content, "Genre", None)
            artist = str(getattr(artist_obj, "Name", "") or "") if artist_obj else ""
            album = str(getattr(album_obj, "Name", "") or "") if album_obj else ""
            genre = str(getattr(genre_obj, "Name", "") or "") if genre_obj else ""

            # Rekordbox stores DjmdContent.BPM as integer * 100 (e.g., 12800 -> 128.00)
            raw_bpm = getattr(content, "BPM", 0) or 0
            db_bpm = round(float(raw_bpm) / 100.0, 2) if raw_bpm > 500 else round(float(raw_bpm), 2)
            duration = round(float(getattr(content, "Length", 0) or 0.0), 2)
            bitrate = int(getattr(content, "BitRate", 320) or 320)
            samplerate = int(getattr(content, "SampleRate", 44100) or 44100)
            size = int(getattr(content, "FileSize", 0) or 0)
            ext = os.path.splitext(file_name)[1].upper().replace(".", "")
            kind = f"{ext} File" if ext else "Audio File"

            pqtz_grid = _read_pqtz_for_content(db, content)
            has_pqtz = len(pqtz_grid["bar_times"]) > 0
            bpm = pqtz_grid["bpm"] if pqtz_grid["bpm"] > 0 else (db_bpm if db_bpm > 0 else 128.0)
            first_beat_offset = pqtz_grid["first_beat_offset"] if has_pqtz else 0.0

            tracks.append({
                "rb_content_id": str(content.ID),
                "file_path": local_path,
                "file_name": file_name,
                "title": title,
                "artist": artist,
                "album": album,
                "genre": genre,
                "kind": kind,
                "size": size,
                "duration": duration,
                "bitrate": bitrate,
                "samplerate": samplerate,
                "bpm": bpm,
                "first_beat_offset": first_beat_offset,
                "bar_times": pqtz_grid["bar_times"],
                "tempo_nodes": pqtz_grid["tempo_nodes"],
                "has_pqtz": has_pqtz,
                "from_rekordbox_db": True,
                "existing_hot_cues": existing_hot,
                "existing_memory_cues": existing_mem,
            })

        return {
            "playlist_name": playlist_name,
            "total_in_playlist": total_in_playlist,
            "skipped_existing": skipped_existing,
            "tracks": tracks,
        }
    finally:
        try:
            db.close()
        except Exception:
            pass


def _generate_unique_cue_id(db, model_cls, used_ids: Set[str]) -> str:
    """Generates a unique 28-bit string ID not present in the table or current batch."""
    for _ in range(10000):
        cand = str(db.generate_unused_id(model_cls))
        if cand not in used_ids:
            # Double-check string match in DB as well
            exists = db.query(model_cls.ID).filter(model_cls.ID == cand).first()
            if exists is None:
                used_ids.add(cand)
                return cand
    raise ValueError("Could not generate unique DjmdCue ID")


def _sync_content_cue_cache(db, content_id: str, active_cues: List[Any], now: datetime.datetime) -> None:
    """
    If Rekordbox's companion `contentCue` table already has a row for this track,
    synchronizes its JSON `Cues` array and `rb_cue_count` to match the updated
    `djmdCue` rows without changing the existing JSON key schema.
    """
    try:
        cc_rows = db.get_content_cue(ContentID=content_id).all()
    except Exception:
        return

    if not cc_rows:
        return

    cc = cc_rows[0]
    if getattr(cc, "rb_local_deleted", 0):
        return

    # Inspect existing JSON key names if present
    template_keys: Optional[List[str]] = None
    raw_cues = getattr(cc, "Cues", None)
    if raw_cues:
        try:
            parsed = json.loads(raw_cues)
            if isinstance(parsed, list) and parsed and isinstance(parsed[0], dict):
                template_keys = list(parsed[0].keys())
        except Exception:
            template_keys = None

    if template_keys is None:
        template_keys = [
            "ID", "ContentID", "InMsec", "InFrame", "InMpegFrame", "InMpegAbs",
            "OutMsec", "OutFrame", "OutMpegFrame", "OutMpegAbs", "Kind",
            "Color", "ColorTableIndex", "ActiveLoop", "Comment", "BeatLoopSize",
            "CueMicrosec", "InPointSeekInfo", "OutPointSeekInfo", "ContentUUID",
            "UUID",
        ]

    # Case-insensitive attribute lookup on DjmdCue
    attr_map = {k.lower(): k for k in [
        "ID", "ContentID", "InMsec", "InFrame", "InMpegFrame", "InMpegAbs",
        "OutMsec", "OutFrame", "OutMpegFrame", "OutMpegAbs", "Kind",
        "Color", "ColorTableIndex", "ActiveLoop", "Comment", "BeatLoopSize",
        "CueMicrosec", "InPointSeekInfo", "OutPointSeekInfo", "ContentUUID",
        "UUID",
    ]}

    serialized: List[Dict[str, Any]] = []
    for cue in active_cues:
        entry: Dict[str, Any] = {}
        for key in template_keys:
            attr_name = attr_map.get(key.lower(), key)
            entry[key] = getattr(cue, attr_name, None)
        serialized.append(entry)

    cc.Cues = json.dumps(serialized, ensure_ascii=False)
    cc.rb_cue_count = len(serialized)
    cc.updated_at = now


def write_cues_to_rekordbox(
    tracks: List[Dict[str, Any]],
    write_hot_cues: bool = True,
    write_memory_cues: bool = True,
    existing_mode: str = "skip",
    create_backup: bool = True,
    db_override=None,
) -> Dict[str, Any]:
    """
    Writes generated Hot Cues and/or Memory Cues directly into Rekordbox 6/7's
    local encrypted `master.db` (`djmdCue` table).

    Safety guarantees:
    1. Refuses to write if Rekordbox is currently running (unless `db_override` is used in tests).
    2. Creates a timestamped backup of `master.db` in `<db_dir>/cuegrid_backups/` before any edits.
    3. Executes all changes inside a single transaction with automatic `rb_local_usn` /
       `localUpdateCount` increment via `db.commit(autoinc=True)`, rolling back on any error.

    Parameters:
    - tracks: List of track dicts (containing `cue_points` and `rb_content_id` and/or `file_path`).
    - write_hot_cues: Whether to write Hot Cues (A–H / A–P).
    - write_memory_cues: Whether to write Memory Cues (Kind=0).
    - existing_mode:
        * "skip"    — Skip any track that already has cues of the selected type(s) (safest).
        * "merge"   — Keep existing cues; only fill unoccupied Hot Cue slots and non-overlapping Memory Cue times.
        * "replace" — Delete existing cues of the selected type(s) on matched tracks and write new ones.
    - create_backup: Create a timestamped backup of `master.db` before modifying.
    - db_override: Optional open `MasterDatabase` instance (used by automated tests).
    """
    if not write_hot_cues and not write_memory_cues:
        raise ValueError("At least one of write_hot_cues or write_memory_cues must be enabled.")
    if existing_mode not in ("skip", "merge", "replace"):
        raise ValueError(f"Unsupported existing_mode: {existing_mode}")
    if not tracks:
        raise ValueError("No tracks provided to write.")

    if db_override is None and is_rekordbox_running():
        raise RuntimeError("REKORDBOX_RUNNING")

    prb, err = _try_import_pyrekordbox()
    if prb is None:
        raise ImportError(f"pyrekordbox is not installed: {err}")

    from pyrekordbox.masterdb import models as rb_models  # type: ignore
    DjmdCue = rb_models.DjmdCue

    owns_db = db_override is None
    db = db_override if db_override is not None else _open_master_db()

    backup_path: Optional[str] = None
    try:
        # 1. Create a timestamped backup of master.db BEFORE any database writes
        if create_backup:
            db_file = getattr(db.engine.url, "database", None)
            if db_file and os.path.isfile(str(db_file)):
                backup_path = backup_rekordbox_db(Path(str(db_file)))

        used_cue_ids: Set[str] = set()
        tracks_updated = 0
        cues_written = 0
        cues_removed = 0
        skipped_existing = 0
        not_found = 0
        not_found_tracks: List[str] = []
        updated_track_stats: Dict[str, Dict[str, int]] = {}
        now = datetime.datetime.now()

        for track in tracks:
            rb_id = track.get("rb_content_id")
            file_path = str(track.get("file_path") or "")
            title = str(track.get("title") or track.get("file_name") or os.path.basename(file_path) or "Track")

            # Match track in master.db strictly by ID first, then exact path
            content = None
            if rb_id:
                content = db.get_content(ID=str(rb_id))
            if content is None and file_path:
                try:
                    content = db.get_content(FolderPath=file_path).first()
                except Exception:
                    content = None

            if content is None or getattr(content, "rb_local_deleted", 0):
                not_found += 1
                if len(not_found_tracks) < 10:
                    not_found_tracks.append(title)
                continue

            # Build desired cue rows from the track's current cue_points
            desired_hot: List[Tuple[int, int, str, int]] = []
            desired_mem: List[Tuple[int, int, str, int]] = []
            seen_hot_kinds: Set[int] = set()

            for cue in (track.get("cue_points") or []):
                try:
                    ts = float(cue.get("timestamp", 0.0))
                except (TypeError, ValueError):
                    continue
                in_msec = max(0, int(round(ts * 1000.0)))
                comment = str(cue.get("name", "") or "")

                if write_hot_cues and cue.get("is_hot_cue"):
                    try:
                        slot = int(cue.get("hot_cue_num", -1))
                    except (TypeError, ValueError):
                        slot = -1
                    if 0 <= slot <= 15:
                        kind = hot_cue_index_to_kind(slot)
                        if kind not in seen_hot_kinds:
                            seen_hot_kinds.add(kind)
                            cti = rgb_to_rekordbox_color_index(cue.get("color"))
                            desired_hot.append((kind, in_msec, comment, cti))

                if write_memory_cues and cue.get("is_memory_cue"):
                    desired_mem.append((MEMORY_CUE_KIND, in_msec, comment, 0))

            if not desired_hot and not desired_mem:
                continue

            # Query existing non-deleted cues for this content row
            existing_cues = [
                c for c in db.get_cue(ContentID=content.ID).all()
                if not getattr(c, "rb_local_deleted", 0)
            ]
            existing_hot = [c for c in existing_cues if getattr(c, "Kind", None) in HOT_CUE_KINDS]
            existing_mem = [c for c in existing_cues if getattr(c, "Kind", None) == MEMORY_CUE_KIND]
            other_cues = [
                c for c in existing_cues
                if getattr(c, "Kind", None) not in HOT_CUE_KINDS
                and getattr(c, "Kind", None) != MEMORY_CUE_KIND
            ]

            if existing_mode == "skip":
                has_conflict = (write_hot_cues and len(existing_hot) > 0) or (
                    write_memory_cues and len(existing_mem) > 0
                )
                if has_conflict:
                    skipped_existing += 1
                    continue

            kept_hot = list(existing_hot)
            kept_mem = list(existing_mem)
            removed_here = 0

            if existing_mode == "replace":
                if write_hot_cues and existing_hot:
                    for old_c in existing_hot:
                        db.delete(old_c)
                        removed_here += 1
                    kept_hot = []
                if write_memory_cues and existing_mem:
                    for old_c in existing_mem:
                        db.delete(old_c)
                        removed_here += 1
                    kept_mem = []
            elif existing_mode == "merge":
                occupied_kinds = {int(c.Kind) for c in existing_hot if c.Kind is not None}
                desired_hot = [item for item in desired_hot if item[0] not in occupied_kinds]
                existing_mem_ms = [int(c.InMsec or 0) for c in existing_mem]
                desired_mem = [
                    item for item in desired_mem
                    if all(abs(item[1] - em) > 100 for em in existing_mem_ms)
                ]

            to_insert = desired_hot + desired_mem
            if not to_insert and removed_here == 0:
                skipped_existing += 1
                continue

            newly_added: List[Any] = []
            for kind, in_msec, comment, color_table_index in to_insert:
                cue_id = _generate_unique_cue_id(db, DjmdCue, used_cue_ids)
                cue_row = DjmdCue.create(
                    ID=cue_id,
                    ContentID=str(content.ID),
                    InMsec=in_msec,
                    InFrame=None,
                    InMpegFrame=None,
                    InMpegAbs=None,
                    OutMsec=-1,
                    OutFrame=None,
                    OutMpegFrame=None,
                    OutMpegAbs=None,
                    Kind=kind,
                    Color=-1,
                    ColorTableIndex=color_table_index,
                    ActiveLoop=0,
                    Comment=comment,
                    BeatLoopSize=0,
                    CueMicrosec=0,
                    InPointSeekInfo=None,
                    OutPointSeekInfo=None,
                    ContentUUID=getattr(content, "UUID", None),
                    UUID=str(uuid4()),
                    rb_data_status=0,
                    rb_local_data_status=0,
                    rb_local_deleted=0,
                    rb_local_synced=0,
                    created_at=now,
                    updated_at=now,
                )
                db.add(cue_row)
                newly_added.append(cue_row)

            cues_written += len(newly_added)
            cues_removed += removed_here
            tracks_updated += 1

            # Update parent content timestamp & optional contentCue mirror
            content.updated_at = now
            final_active_cues = other_cues + kept_hot + kept_mem + newly_added
            _sync_content_cue_cache(db, str(content.ID), final_active_cues, now)

            final_hot = sum(1 for c in final_active_cues if getattr(c, "Kind", None) in HOT_CUE_KINDS)
            final_mem = sum(1 for c in final_active_cues if getattr(c, "Kind", None) == MEMORY_CUE_KIND)
            updated_track_stats[str(content.ID)] = {
                "existing_hot_cues": final_hot,
                "existing_memory_cues": final_mem,
            }

        if tracks_updated > 0 or cues_removed > 0:
            db.commit(autoinc=True)

        return {
            "tracks_updated": tracks_updated,
            "cues_written": cues_written,
            "cues_removed": cues_removed,
            "skipped_existing": skipped_existing,
            "not_found": not_found,
            "not_found_tracks": not_found_tracks,
            "backup_path": backup_path,
            "updated_track_stats": updated_track_stats,
        }
    except Exception:
        try:
            db.rollback()
        except Exception:
            pass
        raise
    finally:
        if owns_db:
            try:
                db.close()
            except Exception:
                pass
