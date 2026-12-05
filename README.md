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

**CueGrid Pro** is a fast, 100% local desktop application for DJs (**Windows** & **macOS**, UI in **EN / DE / RU**) that places **Hot Cues** (A–H / A–P) and **Memory Cues** at any configurable bar interval (every 8, 16, 32, 64, or custom bars) — either directly inside your **Rekordbox 6/7 library (`master.db`)** with zero manual XML export/import, or via classic **Rekordbox XML** for Rekordbox 5, 6, and 7.

### ✨ Key Features

- 🗄️ **Direct Rekordbox 6/7 Library Integration (Read & Write — No XML Needed)**:
  - **Load Playlists & Exact PQTZ Beatgrids**: browse and search your Rekordbox 6/7 playlists (or full Collection) directly from local `master.db`, filter by optional track range (`From–To`), and optionally skip tracks that already have Hot Cues.
  - **Zero-Drift Dynamic Beatgrids (`PQTZ`)**: reads exact per-beat `PQTZ` timestamps from Rekordbox's ANLZ files so cues stay locked to your hand-corrected grid (0.0 ms drift even on tracks with drifting BPM).
  - **Automatic Direct Write to Rekordbox**: write Hot Cues (A–H / A–P) and Memory Cues straight back into `master.db` in one click — no manual XML import required!
  - **Built-In Safety Guarantees**:
    - Refuses to write while Rekordbox is running (live status check + one-click re-check).
    - Automatically creates a timestamped backup (`cuegrid_backups/master_backup_YYYYMMDD_HHMMSS.db`) before every write.
    - 3 conflict handling modes: **Skip existing** *(recommended default)*, **Merge (fill empty slots only)**, or **Replace existing** *(with confirmation)*.
    - Maps cue colors to Pioneer's official `ColorTableIndex` palette and updates Rekordbox's sync USN counters atomically.
- 🚀 **Drag & Drop Audio or XML**: add individual tracks, batches of files, entire music folders (MP3, WAV, FLAC, AIFF, M4A, OGG), or pre-analyzed Rekordbox `.xml` files.
- 🌐 **Multi-Language Interface**: English (default), German (Deutsch), and Russian (Русский) with an instant switcher in the top bar.
- 🎵 **High-Precision DSP Analysis**:
  - Fast, accurate BPM and beatgrid phase detection powered by `Librosa` and `SciPy`, with Beat 1 vs Beat 3 downbeat distinction, off-beat 1/16 transient rejection, and 3/2 triplet/dotted-rhythm BPM trap protection.
  - **Back-propagation** algorithm for tracks with ambient or drumless intros (projects the beatgrid cleanly back to bar 1).
  - Configurable BPM analysis range (e.g., 60–180, 115–160 for House/Techno, 70–140 for Hip-Hop/Trap, 90–180 for D&B/Breaks, or custom).
- 🔥 **Deep First-Drop Beatgrid Analysis (Drop-Anchored Grid — Toggleable PRO Mode)**:
  - Detects the **first drop** (heavy sub-bass & kick entry after the intro/build-up), verifies the reference BPM on the drop, and aligns the beatgrid backwards to the start of the track (`drop_time - N * bar_sec`) so 8/16/32-bar cues land directly on the drop.
- 📥 **Pre-Analyzed Rekordbox XML Import & Export**:
  - Import existing Rekordbox XML beatgrids (`<TEMPO>`) for cue-only workflows, or export standard `rekordbox_auto_cues.xml` (compatible with Rekordbox 5, 6, and 7) with automatic MP3 LAME/Xing gapless encoder delay compensation.
- 🎛️ **Dual Cue System**:
  - **Hot Cues (A–H / A–P)**: instant performance pad markers with Pioneer DJ color presets.
  - **Memory Cues**: memory markers for accurate bar countdown on Pioneer CDJ/XDJ players (configurable limit, 8 by default).
  - Flexible modes (*Hot + Memory*, *Hot Only*, *Memory Only*) and customizable naming templates (`16 Bars`, `32 Bars` / `Bar 1`, `Bar 17` / `Intro, Build, Drop, Break`).
- 🌊 **Interactive Waveform & Built-In Player**:
  - Real-time waveform visualization with color-coded cue markers, `DROP` anchor indicator, and existing Rekordbox cue badges.
  - Built-in audio player to jump to any cue point and fine-tune grid alignment (`±1 beat`, `±½ beat`, `±10 ms`, `0.0s`, `/2`, `x2`).
- 🔒 **100% Local & Private**:
  - All audio analysis and library access happen **strictly locally on your computer** — no cloud uploads, no external API keys.

### 📁 Project Structure

The repository is organized into two independent folders for each operating system:

```text
cue.grid.pro/
├── WIN/                          # Independent Windows version
│   ├── CueGrid Pro.exe           # One-click native Windows launcher (auto-setup on first run)
│   └── CueGridPro/               # App source code, assets, and build scripts
│       ├── backend/              # FastAPI, Librosa/SciPy analyzer, Rekordbox XML & DB, launcher
│       ├── frontend/             # Web UI (EN/DE/RU), Waveform player
│       ├── build/                # Native .exe launcher source (launcher.cs), build scripts & tests
│       ├── icon.ico              # Windows app icon
│       └── requirements.txt      # Python dependencies (incl. pyrekordbox)
├── MacOS/                        # Independent macOS version (Apple Silicon & Intel)
│   ├── backend/                  # FastAPI (native macOS Finder dialogs), analyzer, Rekordbox XML & DB
│   ├── frontend/                 # Web UI (EN/DE/RU), Waveform player
│   ├── build/                    # PyInstaller (.app) build scripts & tests
│   ├── start.py                  # macOS entry point (Chrome/Edge/Brave --app or Safari)
│   ├── Launch_CueGridPro.command # Double-click launcher in Finder
│   ├── start_mac.sh              # Terminal launcher
│   ├── README.md                 # macOS setup guide
│   └── requirements.txt          # Python dependencies (incl. pyrekordbox)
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
   - Double-click **`CueGrid Pro.exe`** inside the `WIN` folder.
   - On the **first run**, it automatically creates an isolated Python virtual environment (`.venv`), installs all required libraries (including `pyrekordbox`), and opens the app.
   - On **every next launch**, **`CueGrid Pro.exe`** checks dependencies in ~80 ms (auto-installing any new packages after updates) and opens the app immediately with no black console window.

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
   - On the **first run**, it automatically creates `.venv`, installs all Python dependencies (including `pyrekordbox`), and launches CueGrid Pro in its own window (Chrome/Edge/Brave or Safari). See [`MacOS/README.md`](MacOS/README.md) for optional `.app` bundle building.

### 📖 How to Use with Pioneer Rekordbox

#### ⚡ Workflow A: Direct Rekordbox 6/7 Library Sync *(Fastest — No XML Needed)*
1. Click **“Load from Rekordbox Library”** in CueGrid Pro, pick a playlist (or optional track range), and load your tracks with their exact `PQTZ` beatgrids.
2. Adjust your bar interval, cue mode, naming template, or fine-tune any track if needed.
3. **Close Rekordbox completely** (`Cmd+Q` on macOS / exit on Windows).
4. Click **“Write to Rekordbox”** in the top bar, choose how to handle existing cues (*Skip*, *Merge*, or *Replace*), and click **“Backup & Write Cues”**.
5. **Done!** An automatic backup of `master.db` is saved in `cuegrid_backups/`, and when you reopen Rekordbox all new Hot Cues and Memory Cues are already in place.

#### 📄 Workflow B: Classic Rekordbox XML Export *(Rekordbox 5, 6 & 7)*
1. Drag your tracks (or a Rekordbox `.xml`) into CueGrid Pro, choose your bar interval, and click **“Export to rekordbox.xml”**.
2. Open **Rekordbox**:
   - Go to **Preferences** (gear icon) &rarr; **Advanced** &rarr; **Database** &rarr; **rekordbox xml**.
   - Click **Browse** and select the saved `rekordbox_auto_cues.xml` file.
3. In the left sidebar of Rekordbox, expand **rekordbox xml**:
   - Expand Playlists, find **“Auto Cues”** (or your playlist name).
   - Right-click &rarr; **Import to Collection**.

### 🔒 Privacy & Security

- **No API keys**: completely offline and autonomous, with no paid or third-party cloud services.
- **No data leaves your machine**: audio files and Rekordbox library reads/writes happen strictly locally.
- **Automatic database backups**: every direct write to Rekordbox's `master.db` saves a timestamped backup copy first.
- **Clean repository**: local configs, virtual environments, and build outputs are excluded via `.gitignore`.

### 📄 License

This project is distributed under the [MIT License](LICENSE).

---

## 🇷🇺 Русский

**CueGrid Pro** — быстрое и полностью локальное десктопное приложение для диджеев (**Windows** и **macOS**, интерфейс на **EN / DE / RU**), которое автоматически расставляет **Hot Cues** (A–H / A–P) и **Memory Cues** по заданной тактовой сетке (каждые 8, 16, 32, 64 или произвольное число тактов) — как **напрямую в локальной базе Rekordbox 6/7 (`master.db`)** без ручного экспорта и импорта XML, так и через классический **Rekordbox XML** для Rekordbox 5, 6 и 7.

### ✨ Ключевые возможности

- 🗄️ **Прямая интеграция с библиотекой Rekordbox 6/7 (чтение и запись без XML)**:
  - **Загрузка плейлистов и точных сеток `PQTZ`**: выбирайте любые плейлисты (или всю коллекцию) напрямую из локальной базы `master.db` с поиском, диапазоном треков (`С № — По №`) и фильтром «Пропускать треки, где уже есть Hot Cues».
  - **Нулевое смещение на динамических сетках (`PQTZ`)**: читает точные побитовые метки `PQTZ` из ANLZ-файлов Rekordbox, поэтому точки ложатся строго в вашу сетку (погрешность 0.0 мс даже при плавающем BPM).
  - **Автоматическая запись CUE напрямую в Rekordbox**: записывает Hot Cues (A–H / A–P) и Memory Cues сразу в `master.db` в один клик — без ручного импорта XML!
  - **Встроенная защита базы**:
    - Блокирует запись, если Rekordbox сейчас запущен (проверка в реальном времени + кнопка повторной проверки).
    - Перед каждой записью автоматически создаёт резервную копию базы (`cuegrid_backups/master_backup_YYYYMMDD_HHMMSS.db`).
    - 3 режима работы с существующими точками: **Пропустить существующие** *(рекомендуемый по умолчанию)*, **Объединить (заполнить только свободные слоты)** и **Заменить существующие** *(с подтверждением)*.
    - Автоматически подбирает цвета из официальной палитры Pioneer (`ColorTableIndex`) и корректно обновляет счётчики синхронизации USN.
- 🚀 **Drag & Drop аудио и XML**: быстрое добавление отдельных файлов, списков треков, музыкальных папок (MP3, WAV, FLAC, AIFF, M4A, OGG) или готовой сетки из Rekordbox (`.xml`).
- 🌐 **Мультиязычный интерфейс**: английский (по умолчанию), немецкий (Deutsch) и русский (Русский) с переключением в верхней панели.
- 🎵 **Точный DSP-анализ**:
  - Быстрое и точное определение темпа (BPM) и фазы сетки на базе `Librosa` и `SciPy` с различением 1-й и 3-й доли (Beat 1 vs Beat 3), отсечением офф-бит 1/16 транзиентов и защитой от триольной ловушки 3/2 BPM.
  - Алгоритм **Back-propagation** для треков с эмбиентным/инструментальным вступлением без ударных (протягивает сетку назад к 1-му такту).
  - Настраиваемый диапазон BPM (60–180, 115–160 для House/Techno, 70–140 для Hip-Hop/Trap, 90–180 для D&B/Breaks или свой диапазон).
- 🔥 **Глубокий анализ от Первого Дропа (Drop-Anchored Grid — переключаемый PRO-режим)**:
  - Находит **первый дроп** (вступление саб-баса и бочки после интро/разгона), уточняет эталонный BPM прямо на дропе и отсчитывает сетку назад к началу трека (`drop_time - N * bar_sec`), чтобы точки каждые 8/16/32 бара попадали ровно в удар дропа.
- 📥 **Импорт и экспорт Rekordbox XML**:
  - Загружайте готовые сетки (`<TEMPO>`) из Rekordbox XML для расстановки только cue-точек, либо экспортируйте стандартный `rekordbox_auto_cues.xml` (совместим с Rekordbox 5, 6, 7) с автоматической компенсацией задержки MP3 LAME/Xing.
- 🎛️ **Двойная система меток**:
  - **Hot Cues (A–H / A–P)**: пады быстрого запуска с фирменной цветовой палитрой Pioneer DJ.
  - **Memory Cues**: метки памяти для обратного отсчёта тактов на плеерах Pioneer CDJ/XDJ (настраиваемый лимит, по умолчанию 8).
  - Гибкие режимы (*Hot + Memory*, *Только Hot*, *Только Memory*) и шаблоны названий (`16 Bars`, `32 Bars` / `Bar 1`, `Bar 17` / `Intro, Build, Drop, Break`).
- 🌊 **Интерактивная вейвформа и встроенный плеер**:
  - Визуализация формы волны с цветными метками, индикатором `DROP` и бейджами уже существующих точек в Rekordbox.
  - Прослушивание с любой точки и точная подстройка сетки (`±1 уд.`, `±½ уд.`, `±10 мс`, `0.0с`, `/2`, `x2`).
- 🔒 **100% приватность и локальная работа**:
  - Вся обработка аудио и работа с базой Rekordbox происходят **исключительно локально на вашем компьютере** — без облачных сервисов и API-ключей.

### 📁 Структура проекта

Репозиторий разделён на две независимые папки под каждую операционную систему:

```text
cue.grid.pro/
├── WIN/                       # Независимая версия для Windows
│   ├── CueGrid Pro.exe        # Нативный лаунчер для запуска приложения в 1 клик
│   └── CueGridPro/            # Папка с кодом, ресурсами и скриптами сборки
│       ├── backend/           # FastAPI, Librosa/SciPy анализатор, Rekordbox XML и БД, лаунчер
│       ├── frontend/          # Веб-интерфейс (EN/DE/RU), плеер Waveform
│       ├── build/             # Исходник .exe-лаунчера (launcher.cs), скрипты сборки и тесты
│       ├── icon.ico           # Иконка приложения Windows
│       └── requirements.txt   # Зависимости Python (включая pyrekordbox)
├── MacOS/                     # Независимая версия для macOS (Apple Silicon и Intel)
│   ├── backend/               # FastAPI (нативные Finder-диалоги), анализатор, Rekordbox XML и БД
│   ├── frontend/              # Веб-интерфейс (EN/DE/RU), плеер Waveform
│   ├── build/                 # Скрипты PyInstaller (.app) и тесты
│   ├── start.py               # Точка входа macOS (Chrome/Edge/Brave --app или Safari)
│   ├── Launch_CueGridPro.command # Запуск двойным кликом в Finder
│   ├── start_mac.sh           # Запуск из терминала macOS
│   ├── README.md              # Инструкция для macOS
│   └── requirements.txt       # Зависимости Python (включая pyrekordbox)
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
   - Дважды кликните по файлу **`CueGrid Pro.exe`** внутри папки `WIN`.
   - При **первом запуске** лаунчер сам создаст локальное виртуальное окружение `.venv`, установит все нужные библиотеки (включая `pyrekordbox`) и откроет приложение.
   - При **всех следующих запусках** **`CueGrid Pro.exe`** за ~80 мс проверяет зависимости (при обновлениях сам доставляет новые пакеты) и мгновенно открывает окно программы без чёрных консольных окон.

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
   - При **первом запуске** скрипт сам создаст `.venv`, установит все зависимости (включая `pyrekordbox`) и откроет CueGrid Pro в отдельном окне (Chrome/Edge/Brave или Safari). Подробнее о сборке `.app` см. в [`MacOS/README.md`](MacOS/README.md).

### 📖 Как работать с Pioneer Rekordbox

#### ⚡ Способ А: Прямая синхронизация с базой Rekordbox 6/7 *(быстрее всего — без XML)*
1. В CueGrid Pro нажмите **«Загрузить из библиотеки Rekordbox»**, выберите нужный плейлист (и при желании диапазон треков) — треки загрузятся вместе с точными сетками `PQTZ`.
2. Настройте шаг в тактах, типы точек, шаблон названий или при необходимости подстройте сетку.
3. **Полностью закройте Rekordbox** (`Cmd+Q` на macOS / выход на Windows).
4. Нажмите **«Записать в Rekordbox»** в правом верхнем углу, выберите режим обработки существующих точек (*Пропустить*, *Объединить* или *Заменить*) и нажмите **«Создать бэкап и записать CUE»**.
5. **Готово!** Резервная копия `master.db` автоматически сохранится в `cuegrid_backups/`, а после открытия Rekordbox все новые Hot Cues и Memory Cues уже будут стоять на треках.

#### 📄 Способ Б: Классический экспорт через Rekordbox XML *(Rekordbox 5, 6 и 7)*
1. Перетащите треки (или Rekordbox `.xml`) в CueGrid Pro, выберите нужный интервал тактов и нажмите **«Экспорт в rekordbox.xml»**.
2. Откройте **Rekordbox**:
   - Перейдите в **Настройки** (*Preferences*) &rarr; **Дополнительно** (*Advanced*) &rarr; **База данных** (*Database*) &rarr; **rekordbox xml**.
   - Нажмите **Обзор** (*Browse*) и выберите сохранённый файл `rekordbox_auto_cues.xml`.
3. В левой панели Rekordbox раскройте **rekordbox xml**:
   - Раскройте плейлисты, найдите **«Auto Cues»** (или название вашего плейлиста).
   - Нажмите правой кнопкой мыши &rarr; **«Импортировать в коллекцию»** (*Import to Collection*).

### 🔒 Безопасность и конфиденциальность

- **Никаких API-ключей**: программа полностью автономна и не использует платные или облачные сервисы.
- **Никакой передачи данных**: анализ аудио и работа с базой Rekordbox выполняются строго локально на вашем компьютере.
- **Автоматические бэкапы базы**: перед каждой прямой записью в `master.db` автоматически создаётся резервная копия.
- **Чистый репозиторий**: виртуальные окружения, временные файлы и сборки исключены через `.gitignore`.

### 📄 Лицензия

Проект распространяется под открытой лицензией [MIT License](LICENSE).
