#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJ_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJ_DIR"

echo "========================================================"
echo "     Building CueGrid Pro .app Bundle for macOS         "
echo "========================================================"

if [ ! -d ".venv" ]; then
  python3 -m venv .venv
fi

VENV_PYTHON="$PROJ_DIR/.venv/bin/python3"
"$VENV_PYTHON" -m pip install -r requirements.txt pyinstaller --quiet
"$VENV_PYTHON" build/build_app.py
