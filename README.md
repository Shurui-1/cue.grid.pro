# CueGrid Pro 🎧
### Автоматическая расстановка Hot Cues и Memory Cues для Pioneer Rekordbox

[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/downloads/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg)](https://fastapi.tiangolo.com)
[![Rekordbox](https://img.shields.io/badge/Rekordbox-5%20%7C%206%20%7C%207-black.svg)](https://rekordbox.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Platform Windows & macOS](https://img.shields.io/badge/platform-Windows%20%7C%20macOS-blue.svg)](https://github.com/Shurui-1/cue.grid.pro)

**CueGrid Pro** — мощное и простое десктопное приложение для диджеев (для **Windows** и **macOS**, интерфейс на **EN / DE / RU**), позволяющее автоматически анализировать музыкальные треки, определять темп (BPM), сетку тактов (Beatgrid), находить первый сильный бит (Downbeat) и расставлять точки **Hot Cues** (A-H) и **Memory Cues** по заданной тактовой сетке (каждые 8, 16, 32, 64 бара) с экспортом в **Pioneer Rekordbox XML**.

---

## ✨ Ключевые возможности

- 🚀 **Drag & Drop**: быстрое добавление отдельных файлов, списков треков, музыкальных папок (MP3, WAV, FLAC, AIFF, M4A, OGG) или готовой сетки из Rekordbox (`.xml`).
- 🎵 **Точный DSP-анализ**:
  - Быстрое и прецизионное определение темпа трека (BPM) и фазы сетки на базе `Librosa` и `SciPy`.
  - Алгоритм **Back-propagation** для треков с эмбиентным/инструментальным вступлением без ударных (протягивает идеальную сетку назад к началу трека).
  - Поддержка настройки диапазона BPM (например, 60–180, 50–90 для halftime/drum&bass, 140–200).
- 🔥 **Глубокий анализ от Первого Дропа (Drop-Anchored Grid — переключаемая PRO-функция)**:
  - При включении анализирует трек глубже и детальнее: находит **первый дроп** (мощное вступление саб-баса и бочки после разгона/интро), уточняет эталонный BPM прямо на дропе и отсчитывает тактовую сетку назад к началу трека (`drop_time - N * bar_sec`).
  - Гарантирует, что сетка и точки каждые 8/16/32 бара попадут **ровно в первый удар дропа**, даже если у трека атмосферное интро без ударных или нестандартное вступление.
- 📥 **Импорт готовой сетки из Rekordbox XML (Cue-Only режим)**:
  - Возможность загрузить уже проанализированные треки с готовой сеткой (`<TEMPO>`) и BPM из Rekordbox XML, чтобы без повторного анализа темпа мгновенно расставить только **Hot Cues** и **Memory Cues** строго по вашей сетке.
- 🎛️ **Двойная система меток**:
  - **Hot Cues (A–H)**: кнопки быстрого запуска на контроллерах и плеерах с фирменной цветовой гаммой Pioneer DJ.
  - **Memory Cues**: метки памяти для точного обратного отсчета тактов на экранах Pioneer CDJ/XDJ (с защитой от превышения лимита до 8 меток).
  - Возможность выбора: *Только Hot Cues*, *Только Memory Cues* или *Оба типа одновременно*.
  - Гибкие шаблоны названий меток (`16 Bars`, `32 Bars` / `Bar 1`, `Bar 17`, `Bar 33` / `Intro, Drop, Break`).
- 🌊 **Интерактивная вейвформа (Waveform)**:
  - Визуализация формы волны и цветных меток в реальном времени.
  - Встроенный аудиопроигрыватель для моментальной проверки попадания точки в бит.
  - Кнопки точной подстройки сетки: сдвиг на `±10 мс`, `±50 мс` и коррекция темпа в 2 клика.
- 🔒 **100% приватность и безопасность**:
  - Вся обработка происходит **локально на вашем компьютере**.
  - Программа не отправляет аудиоданные в облако и не требует внешних API-ключей.
- 📥 **Совместимость**:
  - Генерация стандартного файла `rekordbox.xml`, совместимого со всеми версиями Rekordbox (5, 6, 7).

---

## 📁 Структура проекта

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
├── README.md                  # Документация проекта
├── .gitignore                 # Исключения Git
└── .gitattributes             # Настройки окончаний строк (CRLF для .bat, LF для .sh/.command)
```

---

## 🚀 Установка и запуск

### Windows (`WIN/`)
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

### macOS (`MacOS/`)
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

---

## 📖 Как импортировать результат в Pioneer Rekordbox

1. В программе перетащите треки, выберите нужный интервал баров и нажмите **«Экспорт в rekordbox.xml»**.
2. Откройте **Rekordbox**:
   - Перейдите в меню: **Настройки** (*Preferences* / значок шестеренки) &rarr; вкладка **«Дополнительно»** (*Advanced*) &rarr; вкладка **«База данных»** (*Database*).
   - В поле **rekordbox xml** нажмите **«Обзор»** (*Browse*) и выберите сохраненный файл `rekordbox_auto_cues.xml`.
3. В левой боковой панели Rekordbox раскройте пункт **rekordbox xml**:
   - Раскройте плейлисты, найдите **«Auto Cues»** (или выделите нужные треки).
   - Нажмите правой кнопкой мыши &rarr; **«Импортировать в коллекцию»** (*Import to Collection*).
4. **Готово!** Ваши треки в коллекции Rekordbox мгновенно получат расставленные Hot Cues и Memory Cues с идеальной тактовой сеткой.

---

## 🔒 Безопасность и конфиденциальность

- **Никаких API-ключей**: программа полностью автономна и не использует платные или закрытые облачные сервисы.
- **Никакой передачи данных**: аудиофайлы обрабатываются исключительно локально на вашем компьютере через DSP-библиотеки.
- **Безопасность репозитория**: все локальные конфигурации, виртуальные окружения и пути исключены через `.gitignore`.

---

## 📄 Лицензия

Проект распространяется под открытой лицензией [MIT License](LICENSE).
