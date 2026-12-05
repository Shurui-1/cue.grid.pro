# CueGrid Pro for macOS 🎧

Standalone **macOS** version of **CueGrid Pro** — automatic Hot Cues & Memory Cues generator for **Pioneer Rekordbox** (Apple Silicon M1/M2/M3/M4 & Intel Macs).

---

## ✨ Features

- 🌐 **Multi-language UI**: English (default), Deutsch (German), and Русский (Russian) with a header switcher.
- 🍎 **Native macOS Integration**:
  - Native macOS Finder dialogs (`osascript` / AppleScript) for selecting audio files, folders, and Rekordbox XML files.
  - Automatically skips macOS `._*` AppleDouble metadata files on external USB DJ drives.
  - Opens in a standalone app window (Chrome / Edge / Brave) or Safari automatically.
- 🗄️ **Direct Rekordbox 6/7 Library Sync (Read & Write)**: load playlists and exact per-beat `PQTZ` beatgrids directly from `master.db`, and write Hot Cues & Memory Cues back into Rekordbox in one click (requires Rekordbox to be closed; creates an automatic timestamped backup of `master.db`).
- 🔥 **Deep First-Drop Beatgrid Analysis (Drop-Anchored Grid — PRO Mode)**: detects the first drop, refines BPM on the drop, and back-propagates the beatgrid to bar 1.
- 📥 **Pre-Analyzed Rekordbox XML Import**: import tracks with an existing Rekordbox Beatgrid & BPM to place Hot Cues and Memory Cues only.
- 🌊 **Interactive Waveform & Built-in Player**: inspect cues, nudge grid offset, and export to `rekordbox_auto_cues.xml`.

---

## 🚀 Quick Start on macOS

1. **Make the launcher executable** (one-time step after cloning/downloading):
   ```bash
   chmod +x Launch_CueGridPro.command start_mac.sh build/build_mac.sh
   ```
2. **Double-click `Launch_CueGridPro.command`** in Finder (or run `./start_mac.sh` in Terminal).
   - On first run, it automatically creates a local `.venv` and installs all Python dependencies from `requirements.txt`.
   - CueGrid Pro will launch automatically in its own window (`http://127.0.0.1:8765`).

> **Note for `.m4a` / AAC files on macOS**: If you work with `.m4a` files, installing `ffmpeg` via Homebrew (`brew install ffmpeg`) ensures seamless decoding alongside MP3, WAV, FLAC, AIFF, and OGG.

---

## 📦 Optional: Build a Native `CueGridPro.app` Bundle

To build a standalone macOS `.app` bundle locally on your Mac:

```bash
chmod +x build/build_mac.sh
./build/build_mac.sh
```

The compiled app will be created at `MacOS/dist/CueGridPro.app`.
