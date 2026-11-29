# CueGrid Pro 🎧
### Automatic Hot Cues & Memory Cues Generator for Pioneer Rekordbox

[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/downloads/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg)](https://fastapi.tiangolo.com)
[![Rekordbox](https://img.shields.io/badge/Rekordbox-5%20%7C%206%20%7C%207-black.svg)](https://rekordbox.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Platform Windows & macOS](https://img.shields.io/badge/platform-Windows%20%7C%20macOS-blue.svg)](https://github.com/Shurui-1/cue.grid.pro)

**Language:** [🇬🇧 English](#-english) | [🇷🇺 Русский](#-русский)

---

## 🇬🇧 English

**CueGrid Pro** is a powerful and lightweight desktop application for DJs (**Windows** & **macOS**, UI in **EN / DE / RU**) that automatically analyzes audio tracks, detects tempo (BPM), aligns the beatgrid, finds the first downbeat, and places **Hot Cues** (A–H) and **Memory Cues** at a configurable bar interval (every 8, 16, 32, 64, or custom bars) with one-click export to **Pioneer Rekordbox XML**.

### ✨ Key Features

- 🚀 **Drag & Drop**: quickly add individual tracks, batches of files, entire music folders (MP3, WAV, FLAC, AIFF, M4A, OGG), or pre-analyzed Rekordbox grids (`.xml`).
- 🌐 **Multi-Language Interface**: English (default), German (Deutsch), and Russian (Русский) with an instant switcher in the top bar.
- 🎵 **High-Precision DSP Analysis**:
  - Fast, accurate BPM and beatgrid phase detection powered by `Librosa` and `SciPy`.
  - **Back-propagation** algorithm for tracks with ambient or drumless intros (projects the beatgrid cleanly back to bar 1).
  - Configurable BPM analysis range (e.g., 60–180, 115–160 for House/Techno, 70–140 for Hip-Hop/Trap, 90–180 for D&B/Breaks, or custom).
- 🔥 **Deep First-Drop Beatgrid Analysis (Drop-Anchored Grid — Toggleable PRO Mode)**:
  - When enabled, performs a deeper analysis: detects the **first drop** (heavy sub-bass & kick entry after the intro/build-up), verifies the reference BPM on the drop, and aligns the beatgrid backwards to the start of the track (`drop_time - N * bar_sec`).
  - Ensures that 8/16/32-bar cue points land **directly on the first beat of the drop**, even after complex drumless intros.
- 📥 **Pre-Analyzed Rekordbox XML Import (Cue-Only Mode)**:
  - Load tracks that already have a Beatgrid (`<TEMPO>`) and BPM analyzed in Rekordbox XML, so CueGrid Pro skips tempo re-analysis and immediately places **Hot Cues** and **Memory Cues** onto your existing grid.
- 🎛️ **Dual Cue System**:
  - **Hot Cues (A–H)**: instant performance pad markers with Pioneer DJ color presets.
  - **Memory Cues**: memory markers for accurate bar countdown on Pioneer CDJ/XDJ players (configurable limit, 8 by default).
  - Flexible modes: *Hot Cues + Memory Cues*, *Hot Cues Only*, or *Memory Cues Only*.
  - Customizable naming templates (`16 Bars`, `32 Bars` / `Bar 1`, `Bar 17`, `Bar 33` / `Intro, Build, Drop, Break`).
- 🌊 **Interactive Waveform & Built-In Player**:
  - Real-time waveform visualization with color-coded cue markers and `DROP` anchor indicator.
  - Built-in audio player to click any cue point and verify beat alignment immediately.
  - Fine-tuning controls: shift grid by `±1 beat`, `±½ beat`, `±10 ms`, reset to `0.0s`, or halve/double BPM (`/2`, `x2`).
- 🔒 **100% Local & Private**:
  - All audio processing happens **locally on your computer**.
  - No cloud uploads, no external API keys required.
- 📥 **Compatibility**:
  - Exports standard `rekordbox.xml` compatible with Rekordbox 5, 6, and 7.

### 📁 Project Structure

The repository is organized into two independent folders for each operating system:

```text
cue.grid.pro/
├── WIN/                          # Independent Windows version
│   ├── backend/                  # FastAPI, Librosa/SciPy analyzer, Rekordbox XML
│   ├── frontend/                 # Web UI (EN/DE/RU), Waveform player
│   ├── build/                    # PyInstaller (.exe) build scripts & tests
│   ├── start.py                  # Windows entry point
│   ├── start.bat                 # Console launcher with logs
│   ├── Launch_CueGridPro.vbs     # Silent launcher (no console window)
│   ├── Launch_CueGridPro.bat     # BAT launcher
│   ├── setup_shortcut.bat        # Creates a Windows shortcut
│   └── requirements.txt          # Python dependencies
├── MacOS/                        # Independent macOS version (Apple Silicon & Intel)
│   ├── backend/                  # FastAPI (native macOS Finder dialogs via osascript)
│   ├── frontend/                 # Web UI (EN/DE/RU), Waveform player
│   ├── build/                    # PyInstaller (.app) build scripts & tests
│   ├── start.py                  # macOS entry point (Chrome/Edge/Brave --app or Safari)
│   ├── Launch_CueGridPro.command # Double-click launcher in Finder
│   ├── start_mac.sh              # Terminal launcher
│   ├── README.md                 # macOS setup guide
│   └── requirements.txt          # Python dependencies
├── LICENSE                       # MIT License
├── README.md                     # Project documentation (EN / RU)
├── .gitignore                    # Git ignore rules
└── .gitattributes                # Line ending rules (CRLF for .bat, LF for .sh/.command)
```

### 🚀 Installation & Quick Start

#### Windows (`WIN/`)
1. Clone the repository:
   ```bash
   git clone https://github.com/Shurui-1/cue.grid.pro.git
   cd cue.grid.pro/WIN
   ```
2. Create a virtual environment and install dependencies (or simply run `start.bat`):
   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   python start.py
   ```
   You can also run `setup_shortcut.bat` to create a `CueGrid Pro.lnk` shortcut.

#### macOS (`MacOS/`)
1. Clone the repository and open the `MacOS` folder:
   ```bash
   git clone https://github.com/Shurui-1/cue.grid.pro.git
   cd cue.grid.pro/MacOS
   ```
2. Double-click **`Launch_CueGridPro.command`** in Finder (or run `./start_mac.sh` in Terminal):
   ```bash
   chmod +x Launch_CueGridPro.command start_mac.sh
   ./Launch_CueGridPro.command
   ```
   On first run, the script automatically creates `.venv`, installs dependencies, and launches CueGrid Pro. See [`MacOS/README.md`](MacOS/README.md) for details.

### 📖 How to Import into Pioneer Rekordbox

1. Drag your tracks (or a Rekordbox `.xml`) into CueGrid Pro, choose your bar interval, and click **“Export to rekordbox.xml”**.
2. Open **Rekordbox**:
   - Go to **Preferences** (gear icon) &rarr; **Advanced** &rarr; **Database** &rarr; **rekordbox xml**.
   - Click **Browse** and select the saved `rekordbox_auto_cues.xml` file.
3. In the left sidebar of Rekordbox, expand **rekordbox xml**:
   - Expand Playlists, find **“Auto Cues”** (or select individual tracks).
   - Right-click &rarr; **Import to Collection**.
4. **Done!** Your tracks in Rekordbox will immediately receive all Hot Cues and Memory Cues aligned to the beatgrid.

### 🔒 Privacy & Security

- **No API keys**: completely offline and autonomous, with no paid or third-party cloud services.
- **No data leaves your machine**: audio files are processed strictly locally via DSP libraries.
- **Clean repository**: local configs, virtual environments, and build outputs are excluded via `.gitignore`.

### 📄 License

This project is distributed under the [MIT License](LICENSE).

---

## 🇷🇺 Русский

**CueGrid Pro** — мощное и простое десктопное приложение для диджеев (для **Windows** и **macOS**, интерфейс на **EN / DE / RU**), позволяющее автоматически анализировать музыкальные треки, определять темп (BPM), сетку тактов (Beatgrid), находить первый сильный бит (Downbeat) и расставлять точки **Hot Cues** (A-H) и **Memory Cues** по заданной тактовой сетке (каждые 8, 16, 32, 64 бара) с экспортом в **Pioneer Rekordbox XML**.

### ✨ Ключевые возможности

- 🚀 **Drag & Drop**: быстрое добавление отдельных файлов, списков треков, музыкальных папок (MP3, WAV, FLAC, AIFF, M4A, OGG) или готовой сетки из Rekordbox (`.xml`).
- 🌐 **Мультиязычный интерфейс**: английский (по умолчанию), немецкий (Deutsch) и русский (Русский) с переключением в верхней панели.
- 🎵 **Точный DSP-анализ**:
  - Быстрое и прецизионное определение темпа трека (BPM) и фазы сетки на базе `Librosa` и `SciPy`.
  - Алгоритм **Back-propagation** для треков с эмбиентным/инструментальным вступлением без ударных (протягивает идеальную сетку назад к началу трека).
  - Поддержка настройки диапазона BPM (например, 60–180, 115–160 для House/Techno, 70–140 для Hip-Hop/Trap, 90–180 для D&B/Breaks и др.).
- 🔥 **Глубокий анализ от Первого Дропа (Drop-Anchored Grid — переключаемая PRO-функция)**:
  - При включении анализирует трек глубже и детальнее: находит **первый дроп** (мощное вступление саб-баса и бочки после разгона/интро), уточняет эталонный BPM прямо на дропе и отсчитывает тактовую сетку назад к началу трека (`drop_time - N * bar_sec`).
  - Гарантирует, что сетка и точки каждые 8/16/32 бара попадут **ровно в первый удар дропа**, даже если у трека атмосферное интро без ударных или нестандартное вступление.
- 📥 **Импорт готовой сетки из Rekordbox XML (Cue-Only режим)**:
  - Возможность загрузить уже проанализированные треки с готовой сеткой (`<TEMPO>`) и BPM из Rekordbox XML, чтобы без повторного анализа темпа мгновенно расставить только **Hot Cues** и **Memory Cues** строго по вашей сетке.
- 🎛️ **Двойная система меток**:
  - **Hot Cues (A–H)**: кнопки быстрого запуска на контроллерах и плеерах с фирменной цветовой гаммой Pioneer DJ.
  - **Memory Cues**: метки памяти для точного обратного отсчета тактов на экранах Pioneer CDJ/XDJ (с настраиваемым лимитом, по умолчанию до 8 меток).
  - Возможность выбора: *Только Hot Cues*, *Только Memory Cues* или *Оба типа одновременно*.
  - Гибкие шаблоны названий меток (`16 Bars`, `32 Bars` / `Bar 1`, `Bar 17`, `Bar 33` / `Intro, Drop, Break`).
- 🌊 **Интерактивная вейвформа (Waveform)**:
  - Визуализация формы волны и цветных меток в реальном времени.
  - Встроенный аудиопроигрыватель для моментальной проверки попадания точки в бит.
  - Кнопки точной подстройки сетки: сдвиг на `±1 удар`, `±½ удара`, `±10 мс`, сброс на `0.0с` и коррекция темпа (`/2`, `x2`).
- 🔒 **100% приватность и безопасность**:
  - Вся обработка происходит **локально на вашем компьютере**.
  - Программа не отправляет аудиоданные в облако и не требует внешних API-ключей.
- 📥 **Совместимость**:
  - Генерация стандартного файла `rekordbox.xml`, совместимого со всеми версиями Rekordbox (5, 6, 7).

### 📁 Структура проекта

Репозиторий разделён на две независимые папки под каждую операционную систему:

```text
cue.grid.pro/
├── WIN/                       # Независимая версия для Windows
│   ├── backend/               # FastAPI, Librosa/SciPy анализатор, Rekordbox XML
│   ├── frontend/              # Веб-интерфейс (EN/DE/RU), плеер Waveform
│   ├── build/                 # Скрипты PyInstaller (.exe) и тесты
│   ├── start.py               # Точка входа Windows
│   ├── start.bat              # Консольный лаунчер с выводом логов
│   ├── Launch_CueGridPro.vbs  # Тихий запуск без черного окна консоли
│   ├── Launch_CueGridPro.bat  # BAT-лаунчер
│   ├── setup_shortcut.bat     # Скрипт создания ярлыка Windows
│   └── requirements.txt       # Зависимости Python
├── MacOS/                     # Независимая версия для macOS (Apple Silicon & Intel)
│   ├── backend/               # FastAPI (нативные Finder-диалоги через osascript)
│   ├── frontend/              # Веб-интерфейс (EN/DE/RU), плеер Waveform
│   ├── build/                 # Скрипты PyInstaller (.app) и тесты
│   ├── start.py               # Точка входа macOS (Chrome/Edge/Brave --app или Safari)
│   ├── Launch_CueGridPro.command # Запуск двойным кликом в Finder
│   ├── start_mac.sh           # Запуск из терминала macOS
│   ├── README.md              # Инструкция для macOS
│   └── requirements.txt       # Зависимости Python
├── LICENSE                    # Лицензия MIT
├── README.md                  # Документация проекта (EN / RU)
├── .gitignore                 # Исключения Git
└── .gitattributes             # Настройки окончаний строк (CRLF для .bat, LF для .sh/.command)
```

### 🚀 Установка и запуск

#### Windows (`WIN/`)
1. Клонируйте репозиторий:
   ```bash
   git clone https://github.com/Shurui-1/cue.grid.pro.git
   cd cue.grid.pro/WIN
   ```
2. Создайте окружение и установите зависимости (или просто запустите `start.bat`):
   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   python start.py
   ```
   Также можно запустить `setup_shortcut.bat` для создания ярлыка `CueGrid Pro.lnk`.

#### macOS (`MacOS/`)
1. Клонируйте репозиторий и перейдите в папку `MacOS`:
   ```bash
   git clone https://github.com/Shurui-1/cue.grid.pro.git
   cd cue.grid.pro/MacOS
   ```
2. Запустите программу двойным кликом по **`Launch_CueGridPro.command`** в Finder (или выполните `./start_mac.sh` в терминале):
   ```bash
   chmod +x Launch_CueGridPro.command start_mac.sh
   ./Launch_CueGridPro.command
   ```
   При первом запуске скрипт автоматически создаст `.venv`, установит зависимости и откроет CueGrid Pro. Подробнее см. в [`MacOS/README.md`](MacOS/README.md).

### 📖 Как импортировать результат в Pioneer Rekordbox

1. В программе перетащите треки, выберите нужный интервал баров и нажмите **«Экспорт в rekordbox.xml»**.
2. Откройте **Rekordbox**:
   - Перейдите в меню: **Настройки** (*Preferences* / значок шестеренки) &rarr; вкладка **«Дополнительно»** (*Advanced*) &rarr; вкладка **«База данных»** (*Database*).
   - В поле **rekordbox xml** нажмите **«Обзор»** (*Browse*) и выберите сохраненный файл `rekordbox_auto_cues.xml`.
3. В левой боковой панели Rekordbox раскройте пункт **rekordbox xml**:
   - Раскройте плейлисты, найдите **«Auto Cues»** (или выделите нужные треки).
   - Нажмите правой кнопкой мыши &rarr; **«Импортировать в коллекцию»** (*Import to Collection*).
4. **Готово!** Ваши треки в коллекции Rekordbox мгновенно получат расставленные Hot Cues и Memory Cues с идеальной тактовой сеткой.

### 🔒 Безопасность и конфиденциальность

- **Никаких API-ключей**: программа полностью автономна и не использует платные или закрытые облачные сервисы.
- **Никакой передачи данных**: аудиофайлы обрабатываются исключительно локально на вашем компьютере через DSP-библиотеки.
- **Безопасность репозитория**: все локальные конфигурации, виртуальные окружения и пути исключены через `.gitignore`.

### 📄 Лицензия

Проект распространяется под открытой лицензией [MIT License](LICENSE).
