"""
Rekordbox 6/7 Local Library Reader (Read-Only via pyrekordbox).

Reads playlists, track metadata, existing cue counts, and exact per-beat PQTZ
beatgrids from Rekordbox's encrypted master.db and ANLZ files without requiring
a manual XML export first.
"""

import os
from typing import Any, Dict, List, Optional, Sequence, Tuple


# Rekordbox DjmdCue.Kind values: 0 = Memory Cue, 1..3 and 5..9 = Hot Cues A..H (4 is skipped)
HOT_CUE_KINDS = {1, 2, 3, 5, 6, 7, 8, 9}
MEMORY_CUE_KIND = 0


def _try_import_pyrekordbox():
    """Returns (pyrekordbox_module, error_message)."""
    try:
        import pyrekordbox  # type: ignore
        return pyrekordbox, None
    except Exception as e:
        return None, str(e)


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
    """Opens pyrekordbox.MasterDatabase in read-only fashion (autocommit=False)."""
    prb, err = _try_import_pyrekordbox()
    if prb is None:
        raise ImportError(f"pyrekordbox is not installed: {err}")
    db_cls = getattr(prb, "MasterDatabase", None) or getattr(prb, "Rekordbox6Database", None)
    if db_cls is None:
        raise ImportError("Installed pyrekordbox version does not expose MasterDatabase")
    return db_cls(autocommit=False)


def get_rekordbox_db_status() -> Dict[str, Any]:
    """Checks whether pyrekordbox is installed and a local Rekordbox 6/7 master.db exists."""
    prb, err = _try_import_pyrekordbox()
    if prb is None:
        return {
            "available": False,
            "db_found": False,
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
            "version": version or "Rekordbox 6/7",
            "error_code": None,
            "detail": "",
        }
    except FileNotFoundError as e:
        return {
            "available": True,
            "db_found": False,
            "version": None,
            "error_code": "rbDbNotFound",
            "detail": str(e),
        }
    except Exception as e:
        return {
            "available": True,
            "db_found": False,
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
