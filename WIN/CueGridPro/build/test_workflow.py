import os
import sys
import numpy as np
import soundfile as sf
import xml.etree.ElementTree as ET

PROJ_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if PROJ_DIR not in sys.path:
    sys.path.insert(0, PROJ_DIR)

try:
    from backend.analyzer import analyze_audio_track, calculate_cue_points, fast_extract_peaks_and_duration
    from backend.rekordbox_xml import build_rekordbox_xml, path_to_rekordbox_url, parse_rekordbox_xml, rekordbox_url_to_path, mp3_gapless_offset_sec
    from backend.rekordbox_db import (
        extract_grid_from_pqtz,
        get_rekordbox_db_status,
        hot_cue_index_to_kind,
        rgb_to_rekordbox_color_index,
        write_cues_to_rekordbox,
    )
except ImportError:
    from app.analyzer import analyze_audio_track, calculate_cue_points, fast_extract_peaks_and_duration
    from app.rekordbox_xml import build_rekordbox_xml, path_to_rekordbox_url, parse_rekordbox_xml, rekordbox_url_to_path, mp3_gapless_offset_sec
    from app.rekordbox_db import (
        extract_grid_from_pqtz,
        get_rekordbox_db_status,
        hot_cue_index_to_kind,
        rgb_to_rekordbox_color_index,
        write_cues_to_rekordbox,
    )

import tempfile

def create_synthetic_beat_audio(filename="test_track_128bpm.wav", duration=16.0, bpm=128.0, sr=44100):
    """Generates a synthetic 4/4 electronic beat audio for testing."""
    filepath = os.path.join(tempfile.gettempdir(), filename)
    total_samples = int(duration * sr)
    audio = np.zeros(total_samples, dtype=np.float32)
    
    # 1 beat duration
    beat_interval = 60.0 / bpm
    beat_samples = int(beat_interval * sr)
    
    # Generate kick drums on every beat
    num_beats = int(duration / beat_interval)
    
    for b in range(num_beats):
        start_idx = b * beat_samples
        if start_idx >= total_samples:
            break
            
        # Kick sound (sine sweep)
        kick_len = min(int(0.15 * sr), total_samples - start_idx)
        t = np.linspace(0, 0.15, kick_len)
        freq_env = 150 * np.exp(-30 * t) + 40
        kick = np.sin(2 * np.pi * freq_env * t) * np.exp(-15 * t)
        
        # Make downbeats (bar 1, 5, 9...) slightly louder
        if b % 4 == 0:
            kick *= 1.2
            
        audio[start_idx:start_idx + kick_len] += kick[:kick_len]
        
    # Normalize
    audio = audio / (np.max(np.abs(audio)) + 1e-6)
    sf.write(filepath, audio, sr)
    return os.path.abspath(filepath)


def run_tests():
    print("=== 1. Testing Synthetic Audio Generation ===")
    test_wav = create_synthetic_beat_audio(duration=16.0, bpm=128.0)
    print(f"Created: {test_wav}")
    
    print("\n=== 2. Testing Audio Analyzer with Default BPM Range (60-180) ===")
    analysis = analyze_audio_track(test_wav, min_bpm=60.0, max_bpm=180.0)
    print(f"Detected BPM: {analysis['bpm']} (Expected: ~128.0)")
    print(f"Duration: {analysis['duration']}s")
    print(f"First beat offset: {analysis['first_beat_offset']}s")
    print(f"Waveform peaks count: {len(analysis['peaks'])}")
    
    assert analysis['duration'] > 15.0, "Duration check failed"
    assert len(analysis['peaks']) in [600, 800], f"Peaks check failed: {len(analysis['peaks'])}"
    assert 120.0 <= analysis['bpm'] <= 135.0, f"Expected ~128 BPM, got {analysis['bpm']}"

    print("\n=== 3. Testing BPM Range Enforcement (Halftime / Double-time) ===")
    # Force detection into 60-90 BPM range -> should halve to 64 BPM
    analysis_half = analyze_audio_track(test_wav, min_bpm=50.0, max_bpm=90.0)
    print(f"Detected BPM in 50-90 range: {analysis_half['bpm']} (Expected: ~64.0)")
    assert 55.0 <= analysis_half['bpm'] <= 70.0, f"Expected ~64 BPM, got {analysis_half['bpm']}"

    # Force detection into 170-260 BPM range -> should double to 256 BPM
    analysis_double = analyze_audio_track(test_wav, min_bpm=170.0, max_bpm=260.0)
    print(f"Detected BPM in 170-260 range: {analysis_double['bpm']} (Expected: ~256.0)")
    assert 240.0 <= analysis_double['bpm'] <= 270.0, f"Expected ~256 BPM, got {analysis_double['bpm']}"
    
    print("\n=== 4. Testing Cue Points Calculation with 8 Memory Cue Limit ===")
    # 360s track with 8-bar intervals would normally create ~23 cues
    cues_limited = calculate_cue_points(
        duration=360.0,
        bpm=128.0,
        first_beat_offset=0.0,
        bar_interval=8,
        cue_mode="both",
        naming_template="{bar} Bars",
        max_hot_cues=8,
        max_memory_cues=8,
        start_bar=0
    )
    print(f"Total cues generated for 6-minute track with max 8 hot / 8 memory: {len(cues_limited)}")
    hot_cues_count = sum(1 for c in cues_limited if c.get("is_hot_cue"))
    memory_cues_count = sum(1 for c in cues_limited if c.get("is_memory_cue"))
    print(f" - Hot Cues: {hot_cues_count} (max 8)")
    print(f" - Memory Cues: {memory_cues_count} (max 8)")
    
    assert len(cues_limited) == 8, f"Expected exactly 8 cues, got {len(cues_limited)}"
    assert cues_limited[0]["bar_index"] == 0, f"Expected Cue 0 at Bar 0 (Bar 1, Beat 1), got {cues_limited[0]['bar_index']}"
    assert cues_limited[0]["timestamp"] == 0.0, f"Expected Cue 0 at 0.0s, got {cues_limited[0]['timestamp']}"
    assert hot_cues_count == 8, f"Expected 8 hot cues, got {hot_cues_count}"
    assert memory_cues_count == 8, f"Expected 8 memory cues, got {memory_cues_count}"

    print("\n=== 5. Testing Rekordbox XML Generation ===")
    track_item = dict(analysis)
    track_item["cue_points"] = cues_limited
    
    xml_content = build_rekordbox_xml([track_item], playlist_name="Auto Cues")
    
    # Validate XML structure
    root = ET.fromstring(xml_content)
    assert root.tag == "DJ_PLAYLISTS", "Root tag mismatch"
    
    collection = root.find("COLLECTION")
    assert collection is not None, "COLLECTION missing"
    assert len(collection) == 1, "Expected 1 TRACK"
    
    track_node = collection[0]
    assert track_node.attrib["Name"] == "test_track_128bpm"
    assert track_node.attrib["AverageBpm"] == f"{analysis['bpm']:.2f}"
    # Placeholder metadata would overwrite the user's library on "Import to Collection"
    for attr in ("Artist", "Genre", "Year", "Rating", "PlayCount", "Comments", "DateAdded"):
        assert attr not in track_node.attrib, f"Export must not write placeholder {attr}"

    marks = track_node.findall("POSITION_MARK")
    # 8 hot cues + 8 memory cues = 16 position marks
    assert len(marks) == 16, f"Expected 16 marks, got {len(marks)}"
    print("[XML Export] Validated XML structure with 16 position marks (8 Hot Cues + 8 Memory Cues).")
    
    # Test individual export options
    xml_mem_only = build_rekordbox_xml(
        [track_item],
        playlist_name="Mem Cues Only",
        export_beatgrid=True,
        export_bpm=True,
        export_hot_cues=False,
        export_memory_cues=True
    )
    root_mem = ET.fromstring(xml_mem_only)
    tr_mem = root_mem.find("COLLECTION/TRACK")
    assert tr_mem.attrib["AverageBpm"] == f"{analysis['bpm']:.2f}"
    assert tr_mem.find("TEMPO") is not None, "TEMPO beatgrid should be present"
    marks_mem = tr_mem.findall("POSITION_MARK")
    assert len(marks_mem) == 8, f"Expected 8 memory cues, got {len(marks_mem)}"
    assert all(int(m.attrib["Num"]) == -1 for m in marks_mem), "All marks should be Memory Cues (Num == -1)"
    print("[XML Export Options] Tested customizable export flags (Beatgrid, BPM, Hot Cues, Memory Cues) successfully.")

    # MP3 gapless delay: a LAME tag with encoder delay 576 -> (576 + 529) / 44100 s shift
    fake_mp3 = os.path.join(tempfile.gettempdir(), "gapless_test.mp3")
    lame_tag = b"LAME3.100" + bytes(12) + bytes([576 >> 4, (576 & 0xF) << 4, 0])
    with open(fake_mp3, "wb") as f:
        f.write(b"\xff\xfb\x90\x00" + bytes(32) + b"Info" + bytes(116) + lame_tag)
    assert abs(mp3_gapless_offset_sec(fake_mp3, 44100) - 1105 / 44100) < 1e-9
    assert mp3_gapless_offset_sec(test_wav, 44100) == 0.0, "Non-MP3 files must not be shifted"
    mp3_item = dict(track_item, file_path=fake_mp3, samplerate=44100)
    tr_mp3 = ET.fromstring(build_rekordbox_xml([mp3_item])).find("COLLECTION/TRACK")
    shifted = float(tr_mp3.find("TEMPO").attrib["Inizio"]) - analysis["first_beat_offset"]
    assert abs(shifted - 0.025) < 0.001, f"MP3 grid should move ~25 ms to Rekordbox's timeline, moved {shifted}"
    imported_item = dict(mp3_item, from_rekordbox_xml=True)
    tr_imp = ET.fromstring(build_rekordbox_xml([imported_item])).find("COLLECTION/TRACK")
    assert abs(float(tr_imp.find("TEMPO").attrib["Inizio"]) - analysis["first_beat_offset"]) < 0.001, "Rekordbox-imported grids must not be shifted"
    os.remove(fake_mp3)
    print("[XML Export] MP3 gapless delay compensation verified (~25 ms, skipped for WAV and Rekordbox-imported grids).")

    print("\n=== 6. Testing Drumless Intro Beatgrid Back-Propagation ===")
    intro_wav = os.path.join(tempfile.gettempdir(), "test_track_ambient_intro.wav")
    sr = 22050
    # 15 seconds ambient pad followed by 15 seconds 128 BPM drums
    total_samples = 30 * sr
    audio_intro = np.zeros(total_samples, dtype=np.float32)
    t = np.linspace(0, 30.0, total_samples)
    audio_intro += (np.sin(2 * np.pi * 220 * t) + np.sin(2 * np.pi * 330 * t)) * 0.15
    # Drums start at 15.0s (128 BPM -> 0.46875s beat interval)
    beat_samples = int(0.46875 * sr)
    for b in range(32):
        s = int((15.0 + b * 0.46875) * sr)
        if s < total_samples:
            k_len = min(int(0.2 * sr), total_samples - s)
            t_k = np.linspace(0, 0.2, k_len)
            audio_intro[s:s + k_len] += np.sin(2 * np.pi * (150 * np.exp(-30 * t_k) + 50) * t_k) * np.exp(-15 * t_k)
    sf.write(intro_wav, audio_intro, sr)
    
    intro_analysis = analyze_audio_track(intro_wav)
    print(f"Intro track BPM: {intro_analysis['bpm']} (Expected: ~128.0)")
    print(f"Intro track first_beat_offset: {intro_analysis['first_beat_offset']:.3f}s (Expected: near 0.0s, NOT at 15.0s)")
    
    assert intro_analysis['first_beat_offset'] < 0.5, f"Expected first beat near track start, got {intro_analysis['first_beat_offset']}s"
    assert 127.0 <= intro_analysis['bpm'] <= 129.0, f"Expected ~128 BPM, got {intro_analysis['bpm']}"
    
    print("\n=== 6b. Testing Deep Drop-Anchored Grid Mode (drop_anchor_mode=True) ===")
    # Create a track with a 15.35s drumless/offbeat intro where the First Drop starts at 15.35s (128 BPM)
    # 8 bars at 128 BPM = 15.0s -> back-propagated first beat offset should be ~0.35s!
    drop_test_wav = os.path.join(tempfile.gettempdir(), "test_track_drop_anchor.wav")
    sr = 22050
    total_samples = 45 * sr
    audio_drop = np.zeros(total_samples, dtype=np.float32)
    t = np.linspace(0, 45.0, total_samples)
    # Atmospheric intro pad starting at 0.0s (which would trick a simple threshold detector into snapping to 0.000s)
    audio_drop[:int(15.35 * sr)] += (np.sin(2 * np.pi * 240 * t[:int(15.35 * sr)]) * 0.18)
    
    # Heavy Drop at 15.35s (8 bars + 0.35s offset, 128 BPM -> beat = 0.46875s, bar = 1.875s)
    drop_start_sec = 15.35
    beat_sec = 60.0 / 128.0
    for b in range(60):
        b_time = drop_start_sec + b * beat_sec
        s = int(b_time * sr)
        if s < total_samples:
            # Heavy sub-bass kick on every beat (strongest on Beat 1 of each bar)
            k_len = min(int(0.22 * sr), total_samples - s)
            t_k = np.linspace(0, 0.22, k_len)
            amp = 0.95 if (b % 4 == 0) else 0.75
            audio_drop[s:s + k_len] += amp * np.sin(2 * np.pi * (140 * np.exp(-25 * t_k) + 45) * t_k) * np.exp(-10 * t_k)
            # Snare on Beats 2 and 4
            if b % 4 in [1, 3]:
                sn_len = min(int(0.12 * sr), total_samples - s)
                t_sn = np.linspace(0, 0.12, sn_len)
                audio_drop[s:s + sn_len] += 0.45 * np.sin(2 * np.pi * 900 * t_sn) * np.exp(-20 * t_sn)

    sf.write(drop_test_wav, audio_drop, sr)

    # Analyze with drop_anchor_mode=True
    drop_analysis = analyze_audio_track(drop_test_wav, min_bpm=100.0, max_bpm=160.0, drop_anchor_mode=True)
    print(f"Drop-Anchored BPM: {drop_analysis['bpm']} (Expected: 128.0)")
    print(f"Detected Drop Time: {drop_analysis['drop_time']}s (Expected: ~15.35s)")
    print(f"Back-propagated First Beat Offset: {drop_analysis['first_beat_offset']}s (Expected: ~0.35s)")

    assert 127.5 <= drop_analysis['bpm'] <= 128.5, f"Expected 128 BPM, got {drop_analysis['bpm']}"
    assert drop_analysis['drop_time'] is not None, "drop_time should be populated in drop_anchor_mode"
    assert abs(drop_analysis['drop_time'] - 15.35) < 0.08, f"Expected drop around 15.35s, got {drop_analysis['drop_time']}s"
    assert abs(drop_analysis['first_beat_offset'] - 0.35) < 0.08, f"Expected back-propagated offset ~0.35s, got {drop_analysis['first_beat_offset']}s"

    # Verify that an 8-bar cue point lands squarely on the drop!
    drop_cues = calculate_cue_points(
        duration=drop_analysis['duration'],
        bpm=drop_analysis['bpm'],
        first_beat_offset=drop_analysis['first_beat_offset'],
        bar_interval=8,
        start_bar=0
    )
    cue_8bar = drop_cues[1]  # Bar 8 (second cue)
    print(f"8-Bar Cue Timestamp: {cue_8bar['timestamp']}s (Drop is at 15.35s)")
    assert abs(cue_8bar['timestamp'] - 15.35) < 0.08, f"8-bar cue {cue_8bar['timestamp']}s did not land on drop 15.35s!"

    if os.path.exists(drop_test_wav):
        os.remove(drop_test_wav)

    print("\n=== 6d. Testing Issue #4: Equal-Kick House / Bass House (Beat 1 vs Beat 3) ===")
    # 132 BPM: beat = 0.454545s, bar = 1.81818s. Drop starts at 14.90s (8 bars = 14.545s -> offset ~0.355s).
    # Kicks on beat 1, 2, 3, 4 are equal (beat 3 is even slightly louder to simulate bassline reinforcement),
    # claps on beats 2 and 4, and phrase synth enters at bar 8 after the drop.
    rng = np.random.default_rng(42)
    house_wav = os.path.join(tempfile.gettempdir(), "test_issue4_house_beat3.wav")
    sr = 22050
    dur_h = 52.0
    n_h = int(dur_h * sr)
    audio_h = np.zeros(n_h, dtype=np.float32)
    t_h = np.linspace(0, dur_h, n_h, endpoint=False)
    drop_h = 14.90
    beat_h = 60.0 / 132.0
    bar_h = 4.0 * beat_h
    expected_offset_h = drop_h % bar_h

    # Quiet pad intro
    intro_end_h = int(drop_h * sr)
    audio_h[:intro_end_h] += 0.14 * np.sin(2 * np.pi * 260 * t_h[:intro_end_h])

    # Post-drop: equal kicks (beat 3 slightly louder!) + claps on beats 2 & 4 + phrase synth at bar 8
    num_beats_h = int((dur_h - drop_h) / beat_h)
    for b in range(num_beats_h):
        s = int((drop_h + b * beat_h) * sr)
        if s >= n_h:
            break
        k_len = min(int(0.20 * sr), n_h - s)
        t_k = np.linspace(0, 0.20, k_len, endpoint=False)
        # Beat 3 slightly louder than Beat 1 (traps naive 2.4*k1 + 1.0*k3 formula!)
        k_amp = 0.92 if (b % 4 == 2) else 0.85
        audio_h[s:s + k_len] += k_amp * np.sin(2 * np.pi * (135 * np.exp(-28 * t_k) + 48) * t_k) * np.exp(-12 * t_k)
        # Clap/snare on beats 2 & 4 (b % 4 in {1, 3})
        if b % 4 in (1, 3):
            sn_len = min(int(0.11 * sr), n_h - s)
            t_sn = np.linspace(0, 0.11, sn_len, endpoint=False)
            noise = rng.standard_normal(sn_len).astype(np.float32)
            audio_h[s:s + sn_len] += 0.35 * (0.6 * np.sin(2 * np.pi * 1100 * t_sn) + 0.4 * noise) * np.exp(-22 * t_sn)
    # Phrase change at 8 bars and 16 bars after drop (mid pad chord entry)
    p8_s = int((drop_h + 8 * bar_h) * sr)
    p16_s = int((drop_h + 16 * bar_h) * sr)
    if p8_s < n_h:
        audio_h[p8_s:min(p16_s, n_h)] += 0.22 * np.sin(2 * np.pi * 440 * t_h[p8_s:min(p16_s, n_h)])
    if p16_s < n_h:
        audio_h[p16_s:] += 0.30 * np.sin(2 * np.pi * 660 * t_h[p16_s:])
    audio_h /= (np.max(np.abs(audio_h)) + 1e-6)
    sf.write(house_wav, audio_h, sr)

    res_h = analyze_audio_track(house_wav, min_bpm=60.0, max_bpm=180.0, drop_anchor_mode=True)
    print(f"House Equal-Kick BPM: {res_h['bpm']} (Expected: 132.0)")
    print(f"House Drop Time: {res_h['drop_time']}s (Expected: ~{drop_h:.2f}s, NOT beat 3 ~{drop_h + 2*beat_h:.2f}s)")
    print(f"House First Beat Offset: {res_h['first_beat_offset']}s (Expected: ~{expected_offset_h:.3f}s)")
    os.remove(house_wav)
    assert 131.5 <= res_h['bpm'] <= 132.5, f"Expected 132 BPM, got {res_h['bpm']}"
    assert abs(res_h['drop_time'] - drop_h) < 0.07, f"Drop landed off beat 1 (beat 3 trap?): got {res_h['drop_time']}s vs {drop_h}s"
    assert abs(res_h['first_beat_offset'] - expected_offset_h) < 0.07, f"Offset off: got {res_h['first_beat_offset']}s vs {expected_offset_h:.3f}s"

    print("\n=== 6e. Testing Issue #4: UKG 2-Step with Off-Beat 16th Hi-Hat & Bass Stab ===")
    ukg_wav = os.path.join(tempfile.gettempdir(), "test_issue4_ukg_offbeat.wav")
    dur_u = 48.0
    n_u = int(dur_u * sr)
    audio_u = np.zeros(n_u, dtype=np.float32)
    t_u = np.linspace(0, dur_u, n_u, endpoint=False)
    drop_u = 14.40
    beat_u = 60.0 / 136.0
    bar_u = 4.0 * beat_u
    expected_offset_u = drop_u % bar_u

    audio_u[:int(drop_u * sr)] += 0.12 * np.sin(2 * np.pi * 220 * t_u[:int(drop_u * sr)])
    num_bars_u = int((dur_u - drop_u) / bar_u)
    for bar_i in range(num_bars_u):
        bar_t = drop_u + bar_i * bar_u
        # 2-step UKG kick on Beat 1 (0.0) and syncopated Beat 3.5 (2.5 beats)
        for k_pos in (0.0, 2.5):
            s = int((bar_t + k_pos * beat_u) * sr)
            if s < n_u:
                k_len = min(int(0.18 * sr), n_u - s)
                t_k = np.linspace(0, 0.18, k_len, endpoint=False)
                audio_u[s:s + k_len] += 0.90 * np.sin(2 * np.pi * (140 * np.exp(-30 * t_k) + 46) * t_k) * np.exp(-12 * t_k)
        # Sharp UKG snare on Beats 2 & 4 (1.0 and 3.0 beats)
        for sn_pos in (1.0, 3.0):
            s = int((bar_t + sn_pos * beat_u) * sr)
            if s < n_u:
                sn_len = min(int(0.10 * sr), n_u - s)
                t_sn = np.linspace(0, 0.10, sn_len, endpoint=False)
                audio_u[s:s + sn_len] += 0.65 * np.sin(2 * np.pi * 950 * t_sn) * np.exp(-24 * t_sn)
        # Loud off-beat 16th hi-hats (+0.25 and +0.75 of every beat) + syncopated 16th mid stab
        for b_sub in range(4):
            for hh_off in (0.25, 0.75):
                s = int((bar_t + (b_sub + hh_off) * beat_u) * sr)
                if s < n_u:
                    hh_len = min(int(0.04 * sr), n_u - s)
                    t_hh = np.linspace(0, 0.04, hh_len, endpoint=False)
                    # High-frequency metallic hi-hat (~7-9 kHz)
                    audio_u[s:s + hh_len] += 0.50 * np.sin(2 * np.pi * 7800 * t_hh) * np.exp(-60 * t_hh)
        # Off-beat 16th bass stab at beat 1.75
        s_stab = int((bar_t + 1.75 * beat_u) * sr)
        if s_stab < n_u:
            st_len = min(int(0.12 * sr), n_u - s_stab)
            t_st = np.linspace(0, 0.12, st_len, endpoint=False)
            audio_u[s_stab:s_stab + st_len] += 0.45 * np.sin(2 * np.pi * 110 * t_st) * np.exp(-16 * t_st)

    audio_u /= (np.max(np.abs(audio_u)) + 1e-6)
    sf.write(ukg_wav, audio_u, sr)

    res_u = analyze_audio_track(ukg_wav, min_bpm=60.0, max_bpm=180.0, drop_anchor_mode=True)
    print(f"UKG 2-Step BPM: {res_u['bpm']} (Expected: 136.0)")
    print(f"UKG Drop Time: {res_u['drop_time']}s (Expected: ~{drop_u:.2f}s)")
    print(f"UKG First Beat Offset: {res_u['first_beat_offset']}s (Expected: ~{expected_offset_u:.3f}s)")
    os.remove(ukg_wav)
    assert 135.5 <= res_u['bpm'] <= 136.5, f"Expected 136 BPM, got {res_u['bpm']}"
    assert abs(res_u['drop_time'] - drop_u) < 0.07, f"UKG drop off-beat: got {res_u['drop_time']}s vs {drop_u}s"
    assert abs(res_u['first_beat_offset'] - expected_offset_u) < 0.07, f"UKG offset off: got {res_u['first_beat_offset']}s vs {expected_offset_u:.3f}s"

    print("\n=== 6f. Testing Issue #4: 145 BPM UKG with Dotted-Quarter Sub-Bass (2/3 BPM Trap: 96.6 vs 145) ===")
    trip_wav = os.path.join(tempfile.gettempdir(), "test_issue4_triplet_145bpm.wav")
    dur_tr = 40.0
    n_tr = int(dur_tr * sr)
    audio_tr = np.zeros(n_tr, dtype=np.float32)
    beat_tr = 60.0 / 145.0
    bar_tr = 4.0 * beat_tr

    # Dotted-quarter (1.5-beat = 96.67 BPM = 2/3 of 145 BPM) sub-bass pulse across the whole track
    # (reproduces the exact 96.6 BPM error from Issue #4 on the old analyzer!)
    step_2_3 = 1.5 * beat_tr
    for idx_m in range(int(dur_tr / step_2_3)):
        s = int(idx_m * step_2_3 * sr)
        if s < n_tr:
            m_len = min(int(0.18 * sr), n_tr - s)
            t_m = np.linspace(0, 0.18, m_len, endpoint=False)
            audio_tr[s:s + m_len] += 0.85 * np.sin(2 * np.pi * (90 * np.exp(-15 * t_m) + 50) * t_m) * np.exp(-10 * t_m)

    # 2-step UKG 145 BPM kick (Beat 1 and 3.5) + backbeat snare on Beats 2 & 4
    for bar_i in range(int(dur_tr / bar_tr)):
        bt = bar_i * bar_tr
        for kp in (0.0, 2.5):
            s = int((bt + kp * beat_tr) * sr)
            if s < n_tr:
                kl = min(int(0.16 * sr), n_tr - s)
                tk = np.linspace(0, 0.16, kl, endpoint=False)
                audio_tr[s:s + kl] += 0.70 * np.sin(2 * np.pi * (140 * np.exp(-30 * tk) + 46) * tk) * np.exp(-13 * tk)
        for sp in (1.0, 3.0):
            s = int((bt + sp * beat_tr) * sr)
            if s < n_tr:
                sl = min(int(0.10 * sr), n_tr - s)
                ts = np.linspace(0, 0.10, sl, endpoint=False)
                audio_tr[s:s + sl] += 0.65 * np.sin(2 * np.pi * 950 * ts) * np.exp(-22 * ts)

    audio_tr /= (np.max(np.abs(audio_tr)) + 1e-6)
    sf.write(trip_wav, audio_tr, sr)

    res_tr = analyze_audio_track(trip_wav, min_bpm=60.0, max_bpm=180.0, drop_anchor_mode=True)
    print(f"Triplet-Groove 145 BPM Detected: {res_tr['bpm']} (Expected: ~145.0, NOT 2/3 ~96.6)")
    os.remove(trip_wav)
    assert 144.0 <= res_tr['bpm'] <= 146.0, f"Fell into 2/3 BPM trap! Expected ~145 BPM, got {res_tr['bpm']}"

    print("\n=== 6g. Testing Real 96 BPM Track (Must NOT Falsely Jump x1.5 to 144 BPM) ===")
    hip_wav = os.path.join(tempfile.gettempdir(), "test_issue4_real_96bpm.wav")
    dur_hp = 36.0
    n_hp = int(dur_hp * sr)
    audio_hp = np.zeros(n_hp, dtype=np.float32)
    beat_hp = 60.0 / 96.0
    for b in range(int(dur_hp / beat_hp)):
        s = int(b * beat_hp * sr)
        if s >= n_hp:
            break
        if b % 4 in (0, 2):
            k_len = min(int(0.22 * sr), n_hp - s)
            t_k = np.linspace(0, 0.22, k_len, endpoint=False)
            audio_hp[s:s + k_len] += 0.90 * np.sin(2 * np.pi * (135 * np.exp(-25 * t_k) + 45) * t_k) * np.exp(-10 * t_k)
        if b % 4 in (1, 3):
            sn_len = min(int(0.12 * sr), n_hp - s)
            t_sn = np.linspace(0, 0.12, sn_len, endpoint=False)
            audio_hp[s:s + sn_len] += 0.65 * np.sin(2 * np.pi * 900 * t_sn) * np.exp(-20 * t_sn)
    audio_hp /= (np.max(np.abs(audio_hp)) + 1e-6)
    sf.write(hip_wav, audio_hp, sr)

    res_hp = analyze_audio_track(hip_wav, min_bpm=60.0, max_bpm=180.0, drop_anchor_mode=True)
    print(f"Real 96 BPM Detected: {res_hp['bpm']} (Expected: ~96.0, NOT 144.0)")
    os.remove(hip_wav)
    assert 95.0 <= res_hp['bpm'] <= 97.0, f"Real 96 BPM falsely jumped! Got {res_hp['bpm']}"

    print("\n=== 6c. Testing Rekordbox XML Pre-Analyzed Beatgrid Import (Cue-Only Workflow) ===")
    sample_rb_xml = """<?xml version="1.0" encoding="UTF-8"?>
<DJ_PLAYLISTS Version="1.0.0">
  <PRODUCT Name="rekordbox" Version="6.8.0" Company="AlphaTheta"/>
  <COLLECTION Entries="1">
    <TRACK TrackID="101" Name="My Analyzed DJ Track" Artist="DJ Tester" TotalTime="240"
           AverageBpm="174.00" BitRate="320" SampleRate="44100" Kind="MP3 File" Size="9600000"
           Location="file://localhost/D:/Music/DnB/My%20Analyzed%20DJ%20Track.mp3">
      <TEMPO Inizio="0.125" Bpm="174.00" Metro="4/4" Battito="1"/>
    </TRACK>
  </COLLECTION>
</DJ_PLAYLISTS>"""

    imported_tracks = parse_rekordbox_xml(sample_rb_xml, is_file_path=False)
    assert len(imported_tracks) == 1, f"Expected 1 imported track, got {len(imported_tracks)}"
    imp_t = imported_tracks[0]
    print(f"Imported Track: '{imp_t['title']}' | BPM: {imp_t['bpm']} | Inizio: {imp_t['first_beat_offset']}s | Path: {imp_t['file_path']}")
    assert imp_t["bpm"] == 174.0, f"Expected 174.0 BPM, got {imp_t['bpm']}"
    assert imp_t["first_beat_offset"] == 0.125, f"Expected 0.125s Inizio, got {imp_t['first_beat_offset']}"
    assert imp_t["from_rekordbox_xml"] is True

    # Place Hot & Memory Cues every 16 bars directly on the imported Rekordbox Beatgrid
    imp_cues = calculate_cue_points(
        duration=imp_t["duration"],
        bpm=imp_t["bpm"],
        first_beat_offset=imp_t["first_beat_offset"],
        bar_interval=16,
        cue_mode="both",
        max_hot_cues=8,
        max_memory_cues=8,
        start_bar=0
    )
    assert len(imp_cues) == 8
    assert imp_cues[0]["timestamp"] == 0.125, f"Cue 0 must start right on Rekordbox Inizio 0.125s, got {imp_cues[0]['timestamp']}s"
    print(f"Placed {len(imp_cues)} Hot/Memory Cues onto Rekordbox grid (Cue 0 at {imp_cues[0]['timestamp']}s, Cue 1 at {imp_cues[1]['timestamp']}s).")

    print("\n=== 6h. Testing Issue #5: Direct Rekordbox PQTZ Beatgrid & Drifting Tempo Cue Placement ===")
    # Simulate a 70-bar PQTZ grid where BPM drifts slightly from 128.00 to 128.15 at bar 32
    # (on a single-BPM formula, bar 64 would drift off by ~40ms; PQTZ bar_times keeps it at 0.0ms!)
    pqtz_beats = []
    pqtz_bpms = []
    pqtz_times = []
    cur_t = 0.100
    for bar_i in range(70):
        cur_bpm = 128.00 if bar_i < 32 else 128.15
        b_step = 60.0 / cur_bpm
        for b_num in (1, 2, 3, 4):
            pqtz_beats.append(b_num)
            pqtz_bpms.append(cur_bpm)
            pqtz_times.append(cur_t)
            cur_t += b_step

    pqtz_grid = extract_grid_from_pqtz(pqtz_beats, pqtz_bpms, pqtz_times)
    assert len(pqtz_grid["bar_times"]) == 70, f"Expected 70 bar downbeats, got {len(pqtz_grid['bar_times'])}"
    assert abs(pqtz_grid["first_beat_offset"] - 0.100) < 1e-6
    assert len(pqtz_grid["tempo_nodes"]) == 2, f"Expected 2 TEMPO nodes for tempo drift, got {len(pqtz_grid['tempo_nodes'])}"

    pqtz_cues = calculate_cue_points(
        duration=200.0,
        bpm=pqtz_grid["bpm"],
        first_beat_offset=pqtz_grid["first_beat_offset"],
        bar_interval=16,
        cue_mode="both",
        max_hot_cues=8,
        max_memory_cues=8,
        start_bar=0,
        bar_times=pqtz_grid["bar_times"]
    )
    # Bar 64 is cue index 4 (bars 0, 16, 32, 48, 64)
    expected_bar64 = pqtz_grid["bar_times"][64]
    actual_bar64 = pqtz_cues[4]["timestamp"]
    print(f"PQTZ Bar 64 Cue: {actual_bar64}s (Exact PQTZ downbeat: {expected_bar64}s, diff: {abs(actual_bar64 - expected_bar64)*1000:.2f} ms)")
    assert abs(actual_bar64 - expected_bar64) < 0.001, f"PQTZ cue drifted from real bar 64! {actual_bar64} vs {expected_bar64}"

    # Verify manual nudge shifts PQTZ cues cleanly by exact delta (+20ms)
    nudged_cues = calculate_cue_points(
        duration=200.0,
        bpm=pqtz_grid["bpm"],
        first_beat_offset=pqtz_grid["first_beat_offset"] + 0.020,
        bar_interval=16,
        bar_times=pqtz_grid["bar_times"]
    )
    assert abs(nudged_cues[4]["timestamp"] - (expected_bar64 + 0.020)) < 0.001, "Manual nudge delta not applied cleanly to PQTZ bars"

    # Verify from_rekordbox_db=True MP3 is NOT double-shifted by MP3 gapless delay on XML export
    fake_db_mp3 = os.path.join(tempfile.gettempdir(), "rb_db_gapless_test.mp3")
    lame_tag_db = b"LAME3.100" + bytes(12) + bytes([576 >> 4, (576 & 0xF) << 4, 0])
    with open(fake_db_mp3, "wb") as f:
        f.write(b"\xff\xfb\x90\x00" + bytes(32) + b"Info" + bytes(116) + lame_tag_db)
    db_item = {
        "file_path": fake_db_mp3,
        "title": "DB Track",
        "duration": 200.0,
        "samplerate": 44100,
        "bpm": pqtz_grid["bpm"],
        "first_beat_offset": pqtz_grid["first_beat_offset"],
        "tempo_nodes": pqtz_grid["tempo_nodes"],
        "from_rekordbox_db": True,
        "cue_points": pqtz_cues,
    }
    tr_db = ET.fromstring(build_rekordbox_xml([db_item], playlist_name="My RB Playlist")).find("COLLECTION/TRACK")
    tempos_db = tr_db.findall("TEMPO")
    assert len(tempos_db) == 2, f"Expected 2 exported TEMPO nodes for dynamic PQTZ grid, got {len(tempos_db)}"
    assert abs(float(tempos_db[0].attrib["Inizio"]) - 0.100) < 0.001, "Rekordbox DB grid must not get extra MP3 shift"
    os.remove(fake_db_mp3)

    rb_status = get_rekordbox_db_status()
    print(f"Local Rekordbox DB status check: available={rb_status['available']}, db_found={rb_status['db_found']}, version={rb_status['version']}")
    assert rb_status["available"] is True, "pyrekordbox should be importable in test environment"

    print("\n=== 6i. Testing Direct Write to Rekordbox master.db (Skip, Merge, Replace, Backup & USN) ===")
    assert hot_cue_index_to_kind(0) == 1
    assert hot_cue_index_to_kind(2) == 3
    assert hot_cue_index_to_kind(3) == 5, "Hot Cue D must skip Kind=4 (reserved for Memory Loop)"
    assert hot_cue_index_to_kind(7) == 9
    assert hot_cue_index_to_kind(15) == 17
    assert rgb_to_rekordbox_color_index({"r": 255, "g": 0, "b": 0}) == 42
    assert rgb_to_rekordbox_color_index({"r": 0, "g": 230, "b": 118}) == 21
    assert rgb_to_rekordbox_color_index({"r": 41, "g": 121, "b": 255}) == 1

    import json as _json
    import shutil as _shutil
    import sqlite3 as _sqlite3
    from pyrekordbox import MasterDatabase as _MasterDatabase
    from pyrekordbox.masterdb import models as _rb_models

    tmp_rb_dir = tempfile.mkdtemp(prefix="cuegrid_rb_test_")
    tmp_rb_db_path = os.path.join(tmp_rb_dir, "master.db")
    try:
        # Build minimal Rekordbox-compatible SQLite schema (all non-PK columns nullable as in real master.db)
        _conn = _sqlite3.connect(tmp_rb_db_path)
        for _model in (_rb_models.AgentRegistry, _rb_models.DjmdContent, _rb_models.DjmdCue, _rb_models.ContentCue):
            _cols = []
            for _c in _model.__table__.columns:
                _sql_type = "INTEGER" if "INT" in str(_c.type).upper() else "TEXT"
                _col_def = f'"{_c.name}" {_sql_type}'
                if _c.primary_key:
                    _col_def += " PRIMARY KEY"
                _cols.append(_col_def)
            _conn.execute(f'CREATE TABLE "{_model.__tablename__}" ({", ".join(_cols)})')
        _conn.commit()
        _conn.close()

        db = _MasterDatabase(path=tmp_rb_db_path, db_dir=tmp_rb_dir, unlock=False, autocommit=False)
        try:
            # Seed required localUpdateCount registry entry and 2 test tracks
            import datetime as _dt
            _now = _dt.datetime.now()
            db.session.add(_rb_models.AgentRegistry(registry_id="localUpdateCount", int_1=100, date_1=_now, date_2=_now))
            t1 = _rb_models.DjmdContent.create(
                ID="1001", Title="Track One", FolderPath="/Music/track1.mp3", UUID="uuid-track-1"
            )
            t2 = _rb_models.DjmdContent.create(
                ID="1002", Title="Track Two", FolderPath="/Music/track2.mp3", UUID="uuid-track-2"
            )
            db.session.add_all([t1, t2])
            # Give Track Two an existing Hot Cue A (Kind=1) + companion ContentCue cache row
            old_cue = _rb_models.DjmdCue.create(
                ID="5001", ContentID="1002", InMsec=1000, OutMsec=-1, Kind=1, Color=-1, ColorTableIndex=42,
                Comment="Old A", ContentUUID="uuid-track-2", UUID="uuid-cue-old"
            )
            cc_row = _rb_models.ContentCue.create(
                ID="9001", ContentID="1002", Cues=_json.dumps([{"ID": "5001", "InMsec": 1000, "Kind": 1, "Comment": "Old A"}]),
                rb_cue_count=1, UUID="uuid-cc-2"
            )
            db.session.add_all([old_cue, cc_row])
            db.session.commit()

            sample_cues = calculate_cue_points(
                duration=120.0, bpm=128.0, first_beat_offset=0.1, bar_interval=16,
                cue_mode="both", max_hot_cues=4, max_memory_cues=4
            )
            payload = [
                {"rb_content_id": "1001", "file_path": "/Music/track1.mp3", "title": "Track One", "cue_points": sample_cues},
                {"rb_content_id": "1002", "file_path": "/Music/track2.mp3", "title": "Track Two", "cue_points": sample_cues},
                {"rb_content_id": None, "file_path": "/Music/missing.mp3", "title": "Missing", "cue_points": sample_cues},
            ]

            # 1) SKIP mode: writes Track One (4 hot + 4 mem = 8 cues), skips Track Two, reports Missing as not_found
            res_skip = write_cues_to_rekordbox(payload, write_hot_cues=True, write_memory_cues=True, existing_mode="skip", create_backup=True, db_override=db)
            assert res_skip["tracks_updated"] == 1, f"Expected 1 updated in skip mode, got {res_skip}"
            assert res_skip["cues_written"] == 8, f"Expected 8 cues written, got {res_skip['cues_written']}"
            assert res_skip["skipped_existing"] == 1
            assert res_skip["not_found"] == 1
            assert res_skip["backup_path"] and os.path.isfile(res_skip["backup_path"]), "Backup master.db must be created!"
            assert db.get_local_usn() > 100, "localUpdateCount USN must increment on commit!"

            t1_cues = db.get_cue(ContentID="1001").all()
            t1_hot_kinds = sorted(c.Kind for c in t1_cues if c.Kind > 0)
            assert t1_hot_kinds == [1, 2, 3, 5], f"Expected Hot Cue kinds [1, 2, 3, 5], got {t1_hot_kinds}"
            assert all(c.OutMsec == -1 and c.Color == -1 for c in t1_cues), "OutMsec and Color must be -1"

            # 2) MERGE mode on Track Two: keeps Old A (Kind=1), fills B, C, D (Kinds 2, 3, 5) + 4 Memory Cues = 7 new cues
            res_merge = write_cues_to_rekordbox([payload[1]], write_hot_cues=True, write_memory_cues=True, existing_mode="merge", create_backup=False, db_override=db)
            assert res_merge["tracks_updated"] == 1
            assert res_merge["cues_written"] == 7, f"Merge mode should add 3 free hot + 4 mem = 7, got {res_merge}"
            t2_cues = db.get_cue(ContentID="1002").all()
            assert any(c.Comment == "Old A" and c.Kind == 1 for c in t2_cues), "Merge mode must keep existing Hot Cue A!"
            cc_after_merge = db.get_content_cue(ContentID="1002").first()
            assert cc_after_merge.rb_cue_count == len(t2_cues), "ContentCue cache count must stay in sync!"

            # 3) REPLACE mode on Track Two: removes all 8 existing cues and writes 8 fresh cues
            res_rep = write_cues_to_rekordbox([payload[1]], write_hot_cues=True, write_memory_cues=True, existing_mode="replace", create_backup=False, db_override=db)
            assert res_rep["tracks_updated"] == 1
            assert res_rep["cues_removed"] == 8
            assert res_rep["cues_written"] == 8
            t2_after_rep = db.get_cue(ContentID="1002").all()
            assert len(t2_after_rep) == 8
            assert not any(c.Comment == "Old A" for c in t2_after_rep), "Replace mode must remove old cues!"
            print(f"Direct DB Write OK: skip={res_skip['cues_written']} cues + backup, merge=+{res_merge['cues_written']}, replace=-{res_rep['cues_removed']}/+{res_rep['cues_written']}, USN={db.get_local_usn()}")
        finally:
            db.close()
    finally:
        _shutil.rmtree(tmp_rb_dir, ignore_errors=True)

    if os.path.exists(intro_wav):
        os.remove(intro_wav)
    
    # Cleanup test wav
    if os.path.exists(test_wav):
        os.remove(test_wav)

    # 7. Testing Real User Tracks (if present)
    import glob
    real_tracks = glob.glob(r"D:\музыка\электро\DnB\ыаыуа\*.mp3")
    if real_tracks:
        print(f"\n=== 7. Testing Real User Tracks ({len(real_tracks)} files) ===")
        for r_path in real_tracks[:4]:
            r_res = analyze_audio_track(r_path, min_bpm=140, max_bpm=190)
            r_cues = calculate_cue_points(r_res['duration'], r_res['bpm'], r_res['first_beat_offset'], bar_interval=16, start_bar=0)
            print(f"Real Track: {os.path.basename(r_path)}")
            print(f"  BPM: {r_res['bpm']} | FirstBeat: {r_res['first_beat_offset']}s")
            print(f"  Cue 0: {r_cues[0]['name']} at {r_cues[0]['timestamp']}s (Bar {r_cues[0]['bar_number']})")
            print(f"  Cue 1: {r_cues[1]['name']} at {r_cues[1]['timestamp']}s (Bar {r_cues[1]['bar_number']})")
            assert r_res['first_beat_offset'] < 0.05, f"Expected downbeat < 0.05s, got {r_res['first_beat_offset']}s"
            assert r_cues[0]['bar_index'] == 0, "Cue 0 must be Bar 0"
        print("[Real Tracks] Verified downbeat and Cue 0 alignment for real tracks successfully.")
        
    print("\n[SUCCESS] All unit, BPM range, Memory Cue limits, Intro Beatgrid, and XML tests passed perfectly!")

if __name__ == "__main__":
    run_tests()
