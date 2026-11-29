#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# Include common Homebrew and Python.org paths on Apple Silicon and Intel Macs
export PATH="/opt/homebrew/bin:/usr/local/bin:/Library/Frameworks/Python.framework/Versions/Current/bin:$PATH"

echo "========================================================"
echo "   CueGrid Pro — Rekordbox Auto Cue Generator (macOS)   "
echo "========================================================"
echo ""

# Find Python 3
PYTHON_BIN=""
for candidate in python3 /opt/homebrew/bin/python3 /usr/local/bin/python3; do
  if command -v "$candidate" >/dev/null 2>&1; then
    PYTHON_BIN="$(command -v "$candidate")"
    break
  fi
done

if [ -z "$PYTHON_BIN" ]; then
  echo "[ERROR] Python 3 was not found on your Mac."
  echo "Please install Python 3.10+ from https://www.python.org/downloads/ or via Homebrew:"
  echo "  brew install python"
  echo ""
  read -r -p "Press Enter to close..."
  exit 1
fi

echo "[OK] Using Python: $PYTHON_BIN ($($PYTHON_BIN --version))"

# Create virtual environment if missing
if [ ! -d ".venv" ]; then
  echo "Creating virtual environment (.venv)..."
  "$PYTHON_BIN" -m venv .venv
fi

VENV_PYTHON="$SCRIPT_DIR/.venv/bin/python3"

# Install/verify dependencies
echo "Checking Python dependencies..."
"$VENV_PYTHON" -m pip install --upgrade pip --quiet
"$VENV_PYTHON" -m pip install -r requirements.txt --quiet

echo ""
echo "Starting CueGrid Pro..."
"$VENV_PYTHON" start.py
