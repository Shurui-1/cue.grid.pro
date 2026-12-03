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
│   ├── CueGrid Pro.vbs           # One-click app launcher (auto-setup on first run)
│   └── CueGridPro/               # All source code, assets, and build scripts
│       ├── backend/              # FastAPI, Librosa/SciPy analyzer, Rekordbox XML
│       ├── frontend/             # Web UI (EN/DE/RU), Waveform player
│       ├── build/                # PyInstaller (.exe) build scripts & tests
│       ├── start.py              # Windows entry point
│       ├── start.bat             # Setup & console launcher with logs
│       ├── Launch_CueGridPro.vbs # Silent launcher
│       ├── Launch_CueGridPro.bat # BAT launcher
│       ├── setup_shortcut.bat    # Creates "CueGrid Pro" icon shortcut in WIN/
│       └── requirements.txt      # Python dependencies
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
└── .gitattributes                # Line ending rules (CRLF for .bat/.vbs, LF for .sh/.command)
```

### ⬇️ Download & Installation

Choose the guide for your operating system:

#### 🪟 Method 1: Windows (`WIN/`)

**Prerequisites:** Install **Python 3.10+** from [python.org/downloads](https://www.python.org/downloads/) *(be sure to check **"Add Python to PATH"** during installation)*.

1. **Download the application** (choose either option):
   - **Option A — Direct ZIP Download (no Git required):**
     - Click the green **`<> Code`** button at the top of this page &rarr; **Download ZIP** (or use the [direct ZIP link](https://github.com/Shurui-1/cue.grid.pro/archive/refs/heads/main.zip)).
     - Extract the ZIP archive anywhere on your computer and open the **`WIN`** folder.
   - **Option B — Clone with Git:**
     ```bash
     git clone https://github.com/Shurui-1/cue.grid.pro.git
     cd cue.grid.pro/WIN
     ```
2. **Install & Launch (One Click):**
   - Double-click **`CueGrid Pro.vbs`** inside the `WIN` folder.
   - On the **first run**, it automatically creates an isolated Python virtual environment (`.venv`), installs all required libraries, generates a **`CueGrid Pro`** shortcut with the app icon right inside `WIN/`, and opens the app.
   - On **every next launch**, double-clicking `CueGrid Pro` (or `CueGrid Pro.vbs`) opens the app immediately without any black console window.

---

#### 🍎 Method 2: macOS (`MacOS/`) — Apple Silicon & Intel

**Prerequisites:** Install **Python 3.10+** from [python.org/downloads](https://www.python.org/downloads/) or via Homebrew (`brew install python`). *(Optional: run `brew install ffmpeg` if you work with `.m4a` files.)*

1. **Download the application** (choose either option):
   - **Option A — Direct ZIP Download (no Git required):**
     - Click the green **`<> Code`** button at the top of this page &rarr; **Download ZIP** (or use the [direct ZIP link](https://github.com/Shurui-1/cue.grid.pro/archive/refs/heads/main.zip)).
     - Extract the archive and open the **`MacOS`** folder.
     - Open **Terminal** in the `MacOS` folder once and make the launcher executable:
       ```bash
       chmod +x Launch_CueGridPro.command start_mac.sh
       ```
   - **Option B — Clone with Git (Terminal):**
     ```bash
     git clone https://github.com/Shurui-1/cue.grid.pro.git
     cd cue.grid.pro/MacOS
     chmod +x Launch_CueGridPro.command start_mac.sh
     ```
2. **Install & Launch:**
   - Double-click **`Launch_CueGridPro.command`** in Finder (or run `./Launch_CueGridPro.command` in Terminal).
   - *Note:* If macOS Gatekeeper shows a security prompt on first launch, right-click `Launch_CueGridPro.command` &rarr; **Open**.
   - On the **first run**, it automatically creates `.venv`, installs all Python dependencies, and launches CueGrid Pro in its own window (Chrome/Edge/Brave or Safari). See [`MacOS/README.md`](MacOS/README.md) for optional `.app` bundle building.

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
│   ├── CueGrid Pro.vbs        # Ссылка-лаунчер для запуска приложения в 1 клик
│   └── CueGridPro/            # Папка со всем кодом, ресурсами и скриптами
│       ├── backend/           # FastAPI, Librosa/SciPy анализатор, Rekordbox XML
│       ├── frontend/          # Веб-интерфейс (EN/DE/RU), плеер Waveform
│       ├── build/             # Скрипты PyInstaller (.exe) и тесты
│       ├── start.py           # Точка входа Windows
│       ├── start.bat          # Первичная установка и консольный запуск
│       ├── Launch_CueGridPro.vbs # Тихий запуск без окна консоли
│       ├── Launch_CueGridPro.bat # BAT-лаунчер
│       ├── setup_shortcut.bat # Создаёт ярлык «CueGrid Pro» с иконкой в WIN/
│       └── requirements.txt   # Зависимости Python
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
└── .gitattributes             # Настройки окончаний строк (CRLF для .bat/.vbs, LF для .sh/.command)
```

### ⬇️ Скачивание и установка

Выберите способ для вашей операционной системы:

#### 🪟 Способ 1: Для Windows (`WIN/`)

**Требования:** установите **Python 3.10+** с [python.org/downloads](https://www.python.org/downloads/) *(при установке обязательно поставьте галочку **«Add Python to PATH»**)*.

1. **Скачайте программу** (любым удобным способом):
   - **Вариант А — Скачать ZIP-архив (без Git, самый простой):**
     - Нажмите зелёную кнопку **`<> Code`** вверху страницы &rarr; **Download ZIP** (или перейдите по [прямой ссылке на ZIP](https://github.com/Shurui-1/cue.grid.pro/archive/refs/heads/main.zip)).
     - Распакуйте архив в любую удобную папку и откройте папку **`WIN`**.
   - **Вариант Б — Через Git:**
     ```bash
     git clone https://github.com/Shurui-1/cue.grid.pro.git
     cd cue.grid.pro/WIN
     ```
2. **Установка и запуск (в 1 клик):**
   - Дважды кликните по файлу **`CueGrid Pro.vbs`** внутри папки `WIN`.
   - При **первом запуске** программа сама создаст локальное виртуальное окружение `.venv`, установит все нужные библиотеки, создаст красивый ярлык **`CueGrid Pro`** с иконкой прямо в папке `WIN` и откроет приложение.
   - При **всех следующих запусках** программа будет открываться мгновенно и без чёрных окон консоли.

---

#### 🍎 Способ 2: Для macOS (`MacOS/`) — Apple Silicon и Intel

**Требования:** установите **Python 3.10+** с [python.org/downloads](https://www.python.org/downloads/) или через Homebrew (`brew install python`). *(Опционально: `brew install ffmpeg`, если планируете работать с `.m4a` файлами.)*

1. **Скачайте программу** (любым удобным способом):
   - **Вариант А — Скачать ZIP-архив (без Git):**
     - Нажмите зелёную кнопку **`<> Code`** вверху страницы &rarr; **Download ZIP** (или перейдите по [прямой ссылке на ZIP](https://github.com/Shurui-1/cue.grid.pro/archive/refs/heads/main.zip)).
     - Распакуйте архив и откройте папку **`MacOS`**.
     - Один раз откройте **Терминал** в папке `MacOS` и выдайте права на запуск:
       ```bash
       chmod +x Launch_CueGridPro.command start_mac.sh
       ```
   - **Вариант Б — Через Git (в Терминале):**
     ```bash
     git clone https://github.com/Shurui-1/cue.grid.pro.git
     cd cue.grid.pro/MacOS
     chmod +x Launch_CueGridPro.command start_mac.sh
     ```
2. **Установка и запуск:**
   - Дважды кликните по **`Launch_CueGridPro.command`** в Finder (или выполните `./Launch_CueGridPro.command` в Терминале).
   - *Примечание:* если macOS покажет предупреждение безопасности при первом запуске, нажмите правой кнопкой мыши по `Launch_CueGridPro.command` &rarr; **Открыть**.
   - При **первом запуске** скрипт сам создаст `.venv`, установит все зависимости и откроет CueGrid Pro в отдельном окне (Chrome/Edge/Brave или Safari). Подробнее о сборке `.app` см. в [`MacOS/README.md`](MacOS/README.md).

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
