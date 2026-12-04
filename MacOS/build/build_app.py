import os
import sys
import PyInstaller.__main__


def build():
    build_dir = os.path.dirname(os.path.abspath(__file__))
    proj_dir = os.path.dirname(build_dir)
    frontend_dir = os.path.join(proj_dir, "frontend")

    print("==================================================")
    print("       Building CueGrid Pro macOS .APP            ")
    print("==================================================")
    print(f"Project dir: {proj_dir}")
    print(f"Frontend assets dir: {frontend_dir}")

    import soundfile
    soundfile_dir = os.path.dirname(soundfile.__file__)

    hidden_imports = [
        "uvicorn",
        "uvicorn.logging",
        "uvicorn.loops",
        "uvicorn.loops.auto",
        "uvicorn.protocols",
        "uvicorn.protocols.http",
        "uvicorn.protocols.http.auto",
        "uvicorn.protocols.http.h11_impl",
        "uvicorn.protocols.websockets",
        "uvicorn.protocols.websockets.auto",
        "librosa",
        "librosa.beat",
        "librosa.feature",
        "librosa.onset",
        "soundfile",
        "_soundfile",
        "_soundfile_data",
        "scipy",
        "scipy.signal",
        "scipy.stats",
        "scipy.special",
        "scipy.spatial.transform._rotation_groups",
        "mutagen",
        "mutagen.easyid3",
        "mutagen.id3",
        "mutagen.mp3",
        "mutagen.flac",
        "mutagen.wave",
        "mutagen.aiff",
        "mutagen.oggvorbis",
        "multipart",
        "python_multipart",
        "backend",
        "backend.server",
        "backend.analyzer",
        "backend.rekordbox_xml",
        "backend.rekordbox_db",
        "pyrekordbox",
        "sqlcipher3",
    ]

    hidden_args = []
    for h in hidden_imports:
        hidden_args.extend(["--hidden-import", h])

    # On macOS/POSIX, PyInstaller uses ':' as the --add-data separator
    sep = ":" if os.name != "nt" else ";"
    data_args = [
        "--add-data", f"{frontend_dir}{sep}frontend",
        "--add-data", f"{frontend_dir}{sep}static",
    ]

    sf_data = os.path.join(soundfile_dir, "_soundfile_data")
    if os.path.exists(sf_data):
        data_args.extend(["--add-data", f"{sf_data}{sep}_soundfile_data"])

    icon_icns = os.path.join(proj_dir, "icon.icns")
    icon_args = ["--icon", icon_icns] if os.path.exists(icon_icns) else []

    exclude_args = [
        "--exclude-module", "matplotlib",
        "--exclude-module", "IPython",
        "--exclude-module", "unittest",
        "--exclude-module", "pytest",
    ]

    start_script = os.path.join(proj_dir, "start.py")
    dist_dir = os.path.join(proj_dir, "dist")

    pyinstaller_args = [
        start_script,
        "--name=CueGridPro",
        "--onedir",
        "--windowed",
        f"--distpath={dist_dir}",
        "--noconfirm",
        "--clean",
    ] + icon_args + exclude_args + hidden_args + data_args

    print("\nRunning PyInstaller with arguments:")
    print(" ".join(pyinstaller_args))

    PyInstaller.__main__.run(pyinstaller_args)

    app_path = os.path.join(dist_dir, "CueGridPro.app")
    if os.path.exists(app_path):
        print("\n" + "=" * 50)
        print("[SUCCESS] macOS build complete!")
        print(f"App bundle is ready at: {app_path}")
        print("=" * 50)
    else:
        print("\n[INFO] Build finished. Check dist/ directory.")


if __name__ == "__main__":
    build()
