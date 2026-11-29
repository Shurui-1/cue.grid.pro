import os
import sys
import time
import socket
import urllib.request
import webbrowser
import threading
import multiprocessing
import subprocess
import tempfile
import shutil

# Force UTF-8 encoding
os.environ["PYTHONIOENCODING"] = "utf-8"
try:
    if sys.stdout and hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if sys.stderr and hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass


def get_base_dir():
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return sys._MEIPASS
    return os.path.dirname(os.path.abspath(__file__))


SCRIPT_DIR = get_base_dir()
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)


def is_port_available(port: int) -> bool:
    """Checks if a local port is free to bind."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        return s.connect_ex(("127.0.0.1", port)) != 0


def find_free_port(start_port: int = 8765, max_attempts: int = 20) -> int:
    """Finds an available port starting from start_port."""
    for p in range(start_port, start_port + max_attempts):
        if is_port_available(p):
            return p
    return start_port


def get_macos_app_window_runner():
    """Finds a Chromium-based browser on macOS that supports --app standalone window mode."""
    home_apps = os.path.expanduser("~/Applications")
    candidates = [
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        os.path.join(home_apps, "Google Chrome.app/Contents/MacOS/Google Chrome"),
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
        os.path.join(home_apps, "Microsoft Edge.app/Contents/MacOS/Microsoft Edge"),
        "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
        os.path.join(home_apps, "Brave Browser.app/Contents/MacOS/Brave Browser"),
        "/Applications/Chromium.app/Contents/MacOS/Chromium",
        os.path.join(home_apps, "Chromium.app/Contents/MacOS/Chromium"),
        shutil.which("google-chrome"),
        shutil.which("chromium"),
    ]
    for path in candidates:
        if path and os.path.exists(path):
            return path
    return None


def launch_desktop_window(url: str, max_wait: float = 15.0):
    """
    Waits for the local server to be ready, then opens CueGrid Pro
    in a standalone macOS app window (or default browser such as Safari).
    """
    start_time = time.time()
    server_ready = False

    while time.time() - start_time < max_wait:
        try:
            with urllib.request.urlopen(url, timeout=1.0) as resp:
                if resp.status == 200:
                    server_ready = True
                    break
        except Exception:
            time.sleep(0.25)

    if not server_ready:
        time.sleep(0.5)

    runner = get_macos_app_window_runner()
    if runner:
        profile_dir = os.path.join(tempfile.gettempdir(), "CueGridPro_Profile")
        os.makedirs(profile_dir, exist_ok=True)

        cmd = [
            runner,
            f"--app={url}",
            f"--user-data-dir={profile_dir}",
            "--window-size=1320,880",
            "--no-first-run",
            "--no-default-browser-check",
            "--disable-extensions",
        ]
        try:
            subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return
        except Exception as e:
            print(f"[WARN] Could not launch standalone app window: {e}")

    # Fallback to macOS `open` command (Safari / default browser)
    try:
        subprocess.Popen(["open", url])
    except Exception:
        webbrowser.open(url)


if __name__ == "__main__":
    multiprocessing.freeze_support()

    try:
        import uvicorn
        from backend.server import app

        port = find_free_port(8765)
        app_url = f"http://127.0.0.1:{port}"

        print("=====================================================")
        print("   CueGrid Pro — Rekordbox Auto Cue Generator (Mac)  ")
        print("=====================================================")
        print(f" Server running at: {app_url}")
        print(" Opening CueGrid Pro window...")
        print(" Press Ctrl + C in this window to stop the server.")
        print("=====================================================\n")

        opener_thread = threading.Thread(target=launch_desktop_window, args=(app_url,), daemon=True)
        opener_thread.start()

        uvicorn.run(app, host="127.0.0.1", port=port, log_level="info")
    except KeyboardInterrupt:
        print("\nShutting down CueGrid Pro...")
        os._exit(0)
    except Exception as e:
        print(f"\n[FATAL ERROR] {e}")
        import traceback
        traceback.print_exc()
        try:
            input("\nPress Enter to exit...")
        except Exception:
            time.sleep(10)
