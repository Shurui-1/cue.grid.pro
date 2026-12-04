/**
 * CueGrid Pro - Internationalization (i18n) Module
 * Supported languages: English (en - default), German (de), Russian (ru)
 */

const TRANSLATIONS = {
  en: {
    pageTitle: 'CueGrid Pro — Rekordbox Auto Cue Generator',
    logoSubtitle: 'Automatic Hot Cues & Memory Cues placement by bars',
    btnGuide: 'Rekordbox Guide',
    btnExportXmlPrefix: 'Export to rekordbox.xml',

    // Settings card
    settingsTitle: 'Cue Placement Settings',
    btnApplyAll: '⚡ Recalculate All Tracks',
    btnApplyAllTitle: 'Apply current settings to all loaded tracks',

    // Bar Interval
    barIntervalLabel: 'Bar Interval',
    barIntervalTooltip: 'Step size for placing cue points. For example, 16 or 32 bars is standard phrasing in EDM / House / Techno.',
    bars8: '8 bars',
    bars16: '16 bars',
    bars32: '32 bars',
    bars64: '64 bars',
    customIntervalPlaceholder: 'Custom',
    customIntervalUnit: 'b',

    // BPM Range
    bpmRangeLabel: 'BPM Analysis Range',
    bpmRangeTooltip: 'Constrains tempo detection to prevent double-time (x2) or half-time (/2) errors.',
    bpmRangeAuto: '60 — 180 BPM (Auto / Standard)',
    bpmRangeHouse: '115 — 160 BPM (House / Techno)',
    bpmRangeHipHop: '70 — 140 BPM (Hip-Hop / Trap / Dubstep)',
    bpmRangeDnb: '90 — 180 BPM (D&B / Bass / Breaks)',
    bpmRangeHard: '130 — 190 BPM (Hardstyle / Psy / Rave)',
    bpmRangeCustom: 'Custom range...',
    minBpmTitle: 'Minimum BPM',
    maxBpmTitle: 'Maximum BPM',

    // Cue Mode
    cueModeLabel: 'Rekordbox Cue Type',
    cueModeTooltip: 'Hot Cues: colored A-H performance pads. Memory Cues: memory markers for bar countdown on CDJ/XDJ.',
    cueModeBoth: 'Hot Cues + Memory Cues (Recommended)',
    cueModeHot: 'Hot Cues Only (A-H pads)',
    cueModeMemory: 'Memory Cues Only',

    // Naming Template
    namingLabel: 'Cue Naming Template',
    namingTooltip: 'Text format shown on cue points in Rekordbox and CDJ displays',
    namingBars: '0 Bars, 16 Bars, 32 Bars...',
    namingBarNum: 'Bar 1, Bar 17, Bar 33...',
    namingStructure: 'Intro, Build, Drop, Break...',
    namingLetter: 'A - 0b, B - 16b, C - 32b...',

    // Max Hot Cues
    maxHotLabel: 'Max Hot Cues (A-H)',
    maxHotTooltip: 'Number of Hot Cues. Rekordbox supports 8 (A-H) or 16 (A-P)',
    maxHot8: '8 cues (Bank 1: A-H)',
    maxHot16: '16 cues (Banks 1 & 2: A-P)',
    maxHot4: '4 cues (A-D)',
    maxUnlimited: 'Unlimited',

    // Max Memory Cues
    maxMemLabel: 'Max Memory Cues',
    maxMemTooltip: 'Maximum number of Memory Cues. Rekordbox standard is up to 8 points.',
    maxMem8: '8 cues (Rekordbox Standard)',
    maxMem16: '16 cues',
    maxMem4: '4 cues',

    // Drop-Anchored Mode
    dropModeSectionLabel: 'Beatgrid Analysis Precision (Beatgrid & Drop Analysis)',
    dropModeTooltip: 'When enabled, analyzes tracks more deeply: detects the first heavy drop (sub-bass & kick entry), verifies reference BPM on the drop, and back-propagates the grid from the first drop to the track start.',
    dropModeCardTitleAttr: 'Deep analysis: detects the first drop and anchors the entire beatgrid and cue points to the first beat of the drop',
    dropModeTitleHtml: '🔥 Deep First-Drop Beatgrid Analysis (Drop-Anchored Grid) <span class="badge-pro">PRO Precision</span>',
    dropModeDesc: 'Takes longer to analyze: detects the first drop (sub-bass & kick entry), verifies BPM on the drop, and aligns the grid backwards to the start of the track so 8/16/32-bar cues hit the drop accurately even after drumless intros.',

    // XML Export Options
    xmlExportLabel: '.XML Export Options',
    xmlExportTooltip: 'Choose which data to include in the generated Rekordbox XML file',
    exportBeatgridTitleAttr: 'Export TEMPO tags and beatgrid bar markers',
    exportBeatgridTitle: 'Track Beatgrid',
    exportBeatgridDesc: '<TEMPO> tags and beat positions',
    exportBpmTitleAttr: 'Export BPM value in track metadata',
    exportBpmTitle: 'Track Tempo (BPM)',
    exportBpmDesc: 'Track AverageBpm attribute',
    exportHotTitleAttr: 'Export A-H Hot Cues (performance pads)',
    exportHotTitle: 'Hot Cues (A-H Pads)',
    exportHotDesc: 'Instant trigger markers (Num 0..7)',
    exportMemTitleAttr: 'Export Memory Cues for bar countdown',
    exportMemTitle: 'Memory Cues',
    exportMemDesc: 'Memory markers (Num -1)',

    // Drop Zone
    dropZoneTitle: 'Drag & drop audio tracks or Rekordbox .XML here',
    dropZoneSubtitleHtml: 'Supports audio (MP3, WAV, FLAC, AIFF, M4A, OGG) and pre-analyzed Rekordbox grids (<strong>.xml</strong>)',
    btnBrowseFiles: 'Select Audio Files',
    btnBrowseFolder: 'Select Music Folder',
    btnImportXml: 'Import Grid from Rekordbox XML',
    btnImportXmlTitle: 'Load tracks with pre-analyzed Beatgrid & BPM from Rekordbox XML to place Hot & Memory Cues only',

    // Progress & Tracks
    progressDefault: 'Analyzing audio tracks (BPM, Beatgrid, cue placement)...',
    tracksHeadingPrefix: 'Loaded Tracks',
    btnClearAll: 'Clear List',
    emptyState: 'No tracks added yet. Drop audio files or a Rekordbox XML into the area above to begin.',

    // Modal Guide
    guideModalTitle: 'How to Import Cue Points into Rekordbox',
    guideStep1Title: 'Export XML:',
    guideStep1TextHtml: 'Click the blue <strong>“Export to rekordbox.xml”</strong> button in the top-right corner of CueGrid Pro and save the file to your computer (e.g., Downloads or your music folder).',
    guideStep2Title: 'Select the file in Rekordbox:',
    guideStep2Text1Html: 'In Rekordbox, open: <strong>Preferences (Gear icon) &rarr; Advanced &rarr; Database &rarr; rekordbox xml</strong>.',
    guideStep2Text2Html: 'Click <strong>Browse</strong> and select the saved file <code>rekordbox_auto_cues.xml</code>.',
    guideStep3Title: 'Import cues into your Collection:',
    guideStep3TextHtml: 'In the left sidebar of Rekordbox, expand <strong>rekordbox xml</strong>, right-click the <strong>“Auto Cues”</strong> playlist (or specific tracks), and choose <strong>“Import to Collection”</strong>.',
    guideTipHtml: '💡 <strong>Done!</strong> All Hot Cues (A-H) and Memory Cues will appear immediately on your tracks with an accurate beatgrid.',
    guideCloseBtn: 'Got it, Close',

    // Dynamic JS strings
    protocolBannerHtml: '⚠️ CueGrid Pro was opened as a local file (file://). The web UI cannot connect to the audio analyzer. Please launch the app via <strong>Launch_CueGridPro.command</strong> or the desktop shortcut!',
    confirmClearAll: 'Clear the entire track list?',
    alertNoAudioInFolder: 'No supported audio files (MP3, WAV, FLAC, AIFF, M4A, OGG) were found in the selected folder.',
    alertDragFolderFallback: 'To add a folder, drag and drop it directly into the application window.',
    progressImportXml: 'Importing beatgrid from Rekordbox XML ({name}) and placing cues...',
    progressImportXmlDone: 'Done! Beatgrid imported and cue points placed.',
    alertXmlImportWarn: 'XML import warning:\n• ',
    alertXmlImportErr: 'Error importing Rekordbox XML: ',
    progressImportXmlUpload: 'Importing beatgrid from {name} and placing Hot/Memory Cues...',
    progressDone: 'Done!',
    alertSelectAudioOrXml: 'Please select audio files (MP3, WAV, FLAC, AIFF, M4A, OGG) or a Rekordbox (.xml) file.',
    alertSelectAudioOnly: 'Please select audio files (MP3, WAV, FLAC, AIFF, M4A, OGG).',
    progressAnalyzingTrack: 'Analyzing track ({current} of {total}): {name}...',
    errServerHttp: 'Server error (HTTP {status})',
    alertConnectionFailed: 'Failed to connect to CueGrid Pro server (Failed to fetch).\n\nThe backend server is not responding. Make sure CueGrid Pro was started via Launch_CueGridPro.command or the desktop shortcut.',
    alertAnalyzeFailed: 'Failed to analyze selected files:\n• ',
    progressAnalyzingLocal: 'Analyzing local tracks ({current} of {total}): {name}...',
    alertAnalyzeError: 'Analysis error:\n• ',
    srvErr_fileNotFound: 'File not found: {file}',
    srvErr_analyzeFailed: "Analysis failed for '{file}': {detail}",
    srvErr_uploadFailed: "Processing failed for '{file}': {detail}",
    srvErr_reanalyzeFailed: 'Re-analysis failed: {detail}',
    srvErr_xmlNotFound: 'XML file not found: {file}',
    srvErr_xmlNoTracks: 'No tracks found in the <COLLECTION> of this XML file.',
    srvErr_xmlReadFailed: 'Could not read Rekordbox XML: {detail}',
    srvErr_rbLibNotInstalled: 'pyrekordbox is not installed. Run Launch_CueGridPro.command or execute: .venv/bin/python3 -m pip install pyrekordbox',
    srvErr_rbDbNotFound: 'Local Rekordbox 6/7 library (master.db) was not found on this computer.',
    srvErr_rbDbOpenFailed: 'Could not open Rekordbox library: {detail}',
    srvErr_rbPlaylistNotFound: 'Selected Rekordbox playlist was not found.',
    srvErr_rbDbReadFailed: 'Error reading Rekordbox playlist: {detail}',
    srvErr_rbIsRunning: 'Rekordbox is currently running. Please close Rekordbox completely before writing cues directly to its database.',
    srvErr_rbWriteInvalid: 'Invalid direct write request: {detail}',
    srvErr_rbWriteFailed: 'Failed to write cues to Rekordbox database: {detail}',

    // Rekordbox Direct Write Modal
    btnWriteRekordboxPrefix: 'Write to Rekordbox',
    btnWriteRekordboxTitle: 'Write calculated cues directly into your local Rekordbox 6/7 library (requires Rekordbox to be closed; creates an automatic backup)',
    rbWriteModalTitle: 'Write Cues Directly to Rekordbox Library',
    rbWriteModalNote: 'Writes your calculated Hot Cues and Memory Cues directly into Rekordbox 6/7 (master.db) with no XML import needed. Rekordbox must be completely closed, and an automatic backup of master.db is created first.',
    rbWriteChecking: 'Checking Rekordbox 6/7 library status...',
    rbWriteStatusRunning: 'Rekordbox is currently running! Please close Rekordbox completely, then click "Re-check Rekordbox Status".',
    rbWriteStatusReady: '{version} library is ready (Rekordbox is closed). An automatic backup of master.db will be saved before writing.',
    rbWriteRecheckBtn: 'Re-check Rekordbox Status',
    rbWriteSummaryText: 'Ready to process {tracks} loaded track(s): {hot} Hot Cues and {mem} Memory Cues prepared.',
    rbWriteTypesLabel: 'Cue types to write:',
    rbWriteHotLabel: 'Hot Cues (A–H / A–P)',
    rbWriteMemLabel: 'Memory Cues',
    rbWriteModeLabel: 'If a track already has cues in Rekordbox:',
    rbWriteModeSkipTitle: 'Skip tracks with existing cues (Recommended)',
    rbWriteModeSkipDesc: 'Leaves tracks that already have cues completely untouched.',
    rbWriteModeMergeTitle: 'Fill empty slots only (Merge)',
    rbWriteModeMergeDesc: 'Keeps all existing cues and only adds new cues to unused pads / timestamps.',
    rbWriteModeReplaceTitle: 'Replace existing cues',
    rbWriteModeReplaceDesc: 'Deletes existing cues of the selected types on matched tracks and writes the new cues.',
    rbWriteConfirmBtn: 'Backup & Write Cues',
    rbWriteWritingBtn: 'Writing to Rekordbox...',
    rbWriteDoneBtn: 'Done',
    rbWriteNeedType: 'Select at least one cue type (Hot Cues or Memory Cues) to write.',
    rbWriteConfirmReplace: 'Replace mode will overwrite existing cues of the selected types on matched tracks in Rekordbox (an automatic backup of master.db will be created first). Continue?',
    rbWriteResultTitle: 'Cues written directly to Rekordbox!',
    rbWriteResultNoChanges: 'Finished — no tracks were modified.',
    rbWriteStatUpdated: 'Tracks updated: {count}',
    rbWriteStatWritten: 'Cues written: {count}',
    rbWriteStatRemoved: 'Old cues replaced: {count}',
    rbWriteStatSkipped: 'Skipped (existing): {count}',
    rbWriteStatNotFound: 'Not in Rekordbox DB: {count}',
    rbWriteBackupSaved: 'Automatic backup saved to:',
    rbWriteNotFoundHint: 'Tracks not found in Rekordbox library (import those files into Rekordbox first): {names}',
    rbWriteOpenTip: 'You can now launch Rekordbox — your new cues are already in place!',

    // Rekordbox Library Modal
    btnLoadRbLib: 'Load from Rekordbox Library',
    btnLoadRbLibTitle: 'Read playlists and exact PQTZ beatgrids directly from your local Rekordbox 6/7 library (read-only)',
    rbModalTitle: 'Load Playlist from Rekordbox Library',
    rbModalNote: 'Read-only access to your local Rekordbox 6/7 database. Exact PQTZ beatgrids are preserved (even with drifting tempo), and results export safely to rekordbox.xml.',
    rbSearchPlaceholder: 'Filter playlists by name...',
    rbRangeLabel: 'Track range (optional):',
    rbRangeFrom: 'From',
    rbRangeTo: 'To',
    rbSkipExistingLabel: 'Skip tracks that already have Hot Cues',
    rbCancelBtn: 'Cancel',
    rbLoadBtn: 'Load Selected Playlist',
    rbStatusConnecting: 'Reading playlists from local Rekordbox 6/7 library...',
    rbCollectionAll: 'All Collection Tracks',
    rbTracksUnit: 'tracks',
    rbNoPlaylistsMatch: 'No playlists match your filter.',
    progressLoadingRbPlaylist: 'Loading playlist "{name}" and reading PQTZ beatgrids...',
    progressLoadedRbPlaylist: 'Loaded {count} tracks from "{name}"!',
    progressLoadedRbSkipped: 'Loaded {count} tracks from "{name}" (skipped {skipped} with existing Hot Cues).',
    alertRbEmptySelection: 'No tracks were loaded from the selected range / filter.',
    badgeRbDbPqtzTitle: 'Exact per-beat PQTZ beatgrid loaded directly from Rekordbox 6/7 library',
    badgeRbDbPqtzLabel: '✓ Rekordbox Library (PQTZ)',
    badgeRbDbTitle: 'Loaded directly from Rekordbox 6/7 library',
    badgeRbDbLabel: '✓ Rekordbox Library',
    badgeExistingCuesTitle: 'Existing cues already saved in Rekordbox for this track',
    badgeExistingCuesLabel: 'Existing: {hot} Hot / {mem} Mem',
    modeLabelDrop: 'Deep First-Drop Analysis',
    modeLabelFast: 'Standard Fast Analysis',
    progressReanalyzing: '{mode} ({current} of {total}): {name}...',

    // Track Card
    badgeDropTitle: 'Click to jump to the detected First Drop ({time})',
    badgeDropLabel: '🔥 Drop: {time} ({sec}s)',
    badgeRbGridTitle: 'Beatgrid and BPM loaded from pre-analyzed Rekordbox XML — only Hot & Memory Cues placed',
    badgeRbGridLabel: '✓ Rekordbox XML Grid',
    btnRemoveTrackTitle: 'Remove track',
    trackCuesCount: 'Cues:',
    trackStepLabel: 'Step:',
    trackBarsUnit: 'bars',
    trackBpmLabel: 'Tempo (BPM)',
    btnHalfBpmTitle: 'Halve BPM',
    btnDoubleBpmTitle: 'Double BPM',
    trackOffsetLabel: 'First Beat / Downbeat Offset',
    inputOffsetTitle: 'First beat offset in milliseconds',
    btnNudgeBeatBackTitle: 'Shift grid 1 beat backward',
    btnNudgeBeatBack: '◀ -1 beat',
    btnNudgeBeatFwdTitle: 'Shift grid 1 beat forward',
    btnNudgeBeatFwd: '+1 beat ▶',
    btnNudgeHalfBackTitle: 'Shift grid 0.5 beat backward',
    btnNudgeHalfFwdTitle: 'Shift grid 0.5 beat forward',
    btnResetOffsetTitle: 'Reset offset to 0.0s (start of track)',
    btnResetOffset: '0.0s',
    btnNudgeMsBackTitle: 'Fine-tune -10 ms',
    btnNudgeMsFwdTitle: 'Fine-tune +10 ms',
    cueChipsTitle: 'Placed cue points (click any cue to jump):',
    noCues: 'No cue points',
    cueJumpTitle: 'Jump to {time}',
    alertExportNoTracks: 'Please add at least one track first.',
    alertExportNoOptions: 'Please select at least one XML export option (Beatgrid, BPM, Hot Cues, or Memory Cues).',
    alertExportError: 'XML export error: '
  },

  de: {
    pageTitle: 'CueGrid Pro — Rekordbox Auto-Cue-Generator',
    logoSubtitle: 'Automatische Hot Cues & Memory Cues nach Takten',
    btnGuide: 'Rekordbox-Anleitung',
    btnExportXmlPrefix: 'Export als rekordbox.xml',

    // Settings card
    settingsTitle: 'Cue-Punkt-Einstellungen',
    btnApplyAll: '⚡ Alle Tracks neu berechnen',
    btnApplyAllTitle: 'Aktuelle Einstellungen auf alle geladenen Tracks anwenden',

    // Bar Interval
    barIntervalLabel: 'Takt-Intervall (Bars)',
    barIntervalTooltip: 'Abstand zwischen den Cue-Punkten. 16 oder 32 Takte sind Standard-Phrasen in EDM / House / Techno.',
    bars8: '8 Takte',
    bars16: '16 Takte',
    bars32: '32 Takte',
    bars64: '64 Takte',
    customIntervalPlaceholder: 'Eig.',
    customIntervalUnit: 'T',

    // BPM Range
    bpmRangeLabel: 'BPM-Analysebereich',
    bpmRangeTooltip: 'Begrenzt die Tempoerkennung, um doppelte (x2) oder halbe (/2) BPM-Fehler zu vermeiden.',
    bpmRangeAuto: '60 — 180 BPM (Auto / Standard)',
    bpmRangeHouse: '115 — 160 BPM (House / Techno)',
    bpmRangeHipHop: '70 — 140 BPM (Hip-Hop / Trap / Dubstep)',
    bpmRangeDnb: '90 — 180 BPM (D&B / Bass / Breaks)',
    bpmRangeHard: '130 — 190 BPM (Hardstyle / Psy / Rave)',
    bpmRangeCustom: 'Eigener Bereich...',
    minBpmTitle: 'Minimaler BPM-Wert',
    maxBpmTitle: 'Maximaler BPM-Wert',

    // Cue Mode
    cueModeLabel: 'Rekordbox Cue-Typ',
    cueModeTooltip: 'Hot Cues: farbige A-H Performance-Pads. Memory Cues: Speicherpunkte für den Takt-Countdown auf CDJ/XDJ.',
    cueModeBoth: 'Hot Cues + Memory Cues (Empfohlen)',
    cueModeHot: 'Nur Hot Cues (A-H Pads)',
    cueModeMemory: 'Nur Memory Cues (Speicherpunkte)',

    // Naming Template
    namingLabel: 'Cue-Benennungsvorlage',
    namingTooltip: 'Textformat für Cue-Punkte in Rekordbox und auf CDJ-Displays',
    namingBars: '0 Bars, 16 Bars, 32 Bars...',
    namingBarNum: 'Bar 1, Bar 17, Bar 33...',
    namingStructure: 'Intro, Build, Drop, Break...',
    namingLetter: 'A - 0b, B - 16b, C - 32b...',

    // Max Hot Cues
    maxHotLabel: 'Max. Hot Cues (A-H)',
    maxHotTooltip: 'Anzahl der Hot Cues. Rekordbox unterstützt 8 (A-H) oder 16 (A-P)',
    maxHot8: '8 Punkte (Bank 1: A-H)',
    maxHot16: '16 Punkte (Bank 1 & 2: A-P)',
    maxHot4: '4 Punkte (A-D)',
    maxUnlimited: 'Unbegrenzt',

    // Max Memory Cues
    maxMemLabel: 'Max. Memory Cues',
    maxMemTooltip: 'Maximale Anzahl an Memory Cues. Rekordbox-Standard sind bis zu 8 Punkte.',
    maxMem8: '8 Punkte (Rekordbox-Standard)',
    maxMem16: '16 Punkte',
    maxMem4: '4 Punkte',

    // Drop-Anchored Mode
    dropModeSectionLabel: 'Beatgrid-Analysegenauigkeit (Beatgrid & Drop Analysis)',
    dropModeTooltip: 'Analysiert Tracks gründlicher und länger: erkennt den ersten Drop (Sub-Bass & Kick-Einsatz), prüft den Referenz-BPM im Drop und richtet das Grid rückwärts zum Track-Anfang aus.',
    dropModeCardTitleAttr: 'Tiefenanalyse: findet den ersten Drop und richtet das gesamte Beatgrid sowie die Cue-Punkte exakt am ersten Schlag des Drops aus',
    dropModeTitleHtml: '🔥 Tiefenanalyse ab dem ersten Drop (Drop-Anchored Grid) <span class="badge-pro">PRO Präzision</span>',
    dropModeDesc: 'Analysiert länger: erkennt den ersten Drop (Sub-Bass & Kick), verifiziert den BPM im Drop und berechnet das Beatgrid rückwärts bis zum Track-Anfang, damit 8/16/32-Takt-Cues auch nach Intros ohne Kick exakt sitzen.',

    // XML Export Options
    xmlExportLabel: '.XML-Exportoptionen',
    xmlExportTooltip: 'Wählen Sie aus, welche Daten in die generierte Rekordbox-XML-Datei aufgenommen werden',
    exportBeatgridTitleAttr: 'TEMPO-Tags und Beatgrid-Markierungen exportieren',
    exportBeatgridTitle: 'Track-Beatgrid',
    exportBeatgridDesc: '<TEMPO>-Tags und Taktpositionen',
    exportBpmTitleAttr: 'BPM-Wert in den Track-Metadaten exportieren',
    exportBpmTitle: 'Track-Tempo (BPM)',
    exportBpmDesc: 'AverageBpm-Attribut des Tracks',
    exportHotTitleAttr: 'A-H Hot Cues (Performance-Pads) exportieren',
    exportHotTitle: 'Hot Cues (A-H Pads)',
    exportHotDesc: 'Schnellstart-Marker (Num 0..7)',
    exportMemTitleAttr: 'Memory Cues für den Takt-Countdown exportieren',
    exportMemTitle: 'Memory Cues',
    exportMemDesc: 'Speicher-Marker (Num -1)',

    // Drop Zone
    dropZoneTitle: 'Musik-Tracks oder Rekordbox-.XML hierher ziehen',
    dropZoneSubtitleHtml: 'Unterstützt Audio (MP3, WAV, FLAC, AIFF, M4A, OGG) und fertige Rekordbox-Grids (<strong>.xml</strong>)',
    btnBrowseFiles: 'Audiodateien auswählen',
    btnBrowseFolder: 'Musikordner auswählen',
    btnImportXml: 'Fertiges Grid aus Rekordbox XML importieren',
    btnImportXmlTitle: 'Bereits analysierte Tracks mit fertigem Beatgrid & BPM aus Rekordbox XML laden, um nur Hot & Memory Cues zu setzen',

    // Progress & Tracks
    progressDefault: 'Analysiere Audiotracks (BPM, Beatgrid, Cue-Punkte)...',
    tracksHeadingPrefix: 'Geladene Tracks',
    btnClearAll: 'Liste leeren',
    emptyState: 'Noch keine Tracks hinzugefügt. Ziehen Sie Audiodateien oder eine Rekordbox-XML in den Bereich oben.',

    // Modal Guide
    guideModalTitle: 'So importieren Sie Cue-Punkte in Rekordbox',
    guideStep1Title: 'XML exportieren:',
    guideStep1TextHtml: 'Klicken Sie oben rechts in CueGrid Pro auf <strong>„Export als rekordbox.xml“</strong> und speichern Sie die Datei auf Ihrem Computer (z. B. unter Downloads oder im Musikordner).',
    guideStep2Title: 'Datei in Rekordbox auswählen:',
    guideStep2Text1Html: 'Öffnen Sie in Rekordbox: <strong>Voreinstellungen (Zahnrad) &rarr; Erweitert (Advanced) &rarr; Datenbank (Database) &rarr; rekordbox xml</strong>.',
    guideStep2Text2Html: 'Klicken Sie auf <strong>Durchsuchen (Browse)</strong> und wählen Sie die gespeicherte Datei <code>rekordbox_auto_cues.xml</code>.',
    guideStep3Title: 'Cue-Punkte in die Sammlung importieren:',
    guideStep3TextHtml: 'Öffnen Sie in der linken Seitenleiste von Rekordbox <strong>rekordbox xml</strong>, klicken Sie mit der rechten Maustaste auf die Playlist <strong>„Auto Cues“</strong> (oder einzelne Tracks) und wählen Sie <strong>„In Sammlung importieren“ (Import to Collection)</strong>.',
    guideTipHtml: '💡 <strong>Fertig!</strong> Alle Hot Cues (A-H) und Memory Cues erscheinen sofort mit perfektem Beatgrid in Ihren Tracks.',
    guideCloseBtn: 'Verstanden, schließen',

    // Dynamic JS strings
    protocolBannerHtml: '⚠️ CueGrid Pro wurde als lokale Datei (file://) geöffnet. Die Weboberfläche kann keine Verbindung zum Audio-Analyzer herstellen. Bitte starten Sie das Programm über <strong>Launch_CueGridPro.command</strong> oder die Desktop-Verknüpfung!',
    confirmClearAll: 'Gesamte Trackliste leeren?',
    alertNoAudioInFolder: 'Im ausgewählten Ordner wurden keine unterstützten Audiodateien (MP3, WAV, FLAC, AIFF, M4A, OGG) gefunden.',
    alertDragFolderFallback: 'Ziehen Sie den Ordner einfach direkt in das Programmfenster.',
    progressImportXml: 'Importiere Beatgrid aus Rekordbox XML ({name}) und setze Cue-Punkte...',
    progressImportXmlDone: 'Fertig! Beatgrid importiert und Cue-Punkte gesetzt.',
    alertXmlImportWarn: 'Hinweis beim XML-Import:\n• ',
    alertXmlImportErr: 'Fehler beim Importieren der Rekordbox-XML: ',
    progressImportXmlUpload: 'Importiere Beatgrid aus {name} und setze Hot/Memory Cues...',
    progressDone: 'Fertig!',
    alertSelectAudioOrXml: 'Bitte wählen Sie Audiodateien (MP3, WAV, FLAC, AIFF, M4A, OGG) oder eine Rekordbox-Datei (.xml).',
    alertSelectAudioOnly: 'Bitte wählen Sie Audiodateien (MP3, WAV, FLAC, AIFF, M4A, OGG).',
    progressAnalyzingTrack: 'Analysiere Track ({current} von {total}): {name}...',
    errServerHttp: 'Serverfehler (HTTP {status})',
    alertConnectionFailed: 'Verbindung zum CueGrid Pro Server fehlgeschlagen (Failed to fetch).\n\nDer Server antwortet nicht. Stellen Sie sicher, dass CueGrid Pro über Launch_CueGridPro.command oder die Verknüpfung gestartet wurde.',
    alertAnalyzeFailed: 'Ausgewählte Dateien konnten nicht analysiert werden:\n• ',
    progressAnalyzingLocal: 'Analysiere lokale Tracks ({current} von {total}): {name}...',
    alertAnalyzeError: 'Analysefehler:\n• ',
    srvErr_fileNotFound: 'Datei nicht gefunden: {file}',
    srvErr_analyzeFailed: "Analyse fehlgeschlagen für '{file}': {detail}",
    srvErr_uploadFailed: "Verarbeitung fehlgeschlagen für '{file}': {detail}",
    srvErr_reanalyzeFailed: 'Neuanalyse fehlgeschlagen: {detail}',
    srvErr_xmlNotFound: 'XML-Datei nicht gefunden: {file}',
    srvErr_xmlNoTracks: 'In der <COLLECTION> dieser XML-Datei wurden keine Tracks gefunden.',
    srvErr_xmlReadFailed: 'Rekordbox-XML konnte nicht gelesen werden: {detail}',
    srvErr_rbLibNotInstalled: 'pyrekordbox ist nicht installiert. Starten Sie Launch_CueGridPro.command oder führen Sie aus: .venv/bin/python3 -m pip install pyrekordbox',
    srvErr_rbDbNotFound: 'Lokale Rekordbox 6/7 Bibliothek (master.db) wurde auf diesem Computer nicht gefunden.',
    srvErr_rbDbOpenFailed: 'Rekordbox-Bibliothek konnte nicht geöffnet werden: {detail}',
    srvErr_rbPlaylistNotFound: 'Ausgewählte Rekordbox-Playlist wurde nicht gefunden.',
    srvErr_rbDbReadFailed: 'Fehler beim Lesen der Rekordbox-Playlist: {detail}',
    srvErr_rbIsRunning: 'Rekordbox läuft derzeit. Bitte schließen Sie Rekordbox vollständig, bevor Sie Cues direkt in die Datenbank schreiben.',
    srvErr_rbWriteInvalid: 'Ungültige Schreibanforderung: {detail}',
    srvErr_rbWriteFailed: 'Fehler beim Schreiben der Cues in die Rekordbox-Datenbank: {detail}',

    // Rekordbox Direct Write Modal
    btnWriteRekordboxPrefix: 'In Rekordbox schreiben',
    btnWriteRekordboxTitle: 'Berechnete Cues direkt in die lokale Rekordbox 6/7 Bibliothek schreiben (Rekordbox muss geschlossen sein; automatisches Backup)',
    rbWriteModalTitle: 'Cues direkt in die Rekordbox-Bibliothek schreiben',
    rbWriteModalNote: 'Schreibt Ihre berechneten Hot Cues und Memory Cues direkt in Rekordbox 6/7 (master.db) ohne manuellen XML-Import. Rekordbox muss vollständig geschlossen sein; vorher wird automatisch ein Backup von master.db erstellt.',
    rbWriteChecking: 'Prüfe Status der Rekordbox 6/7 Bibliothek...',
    rbWriteStatusRunning: 'Rekordbox läuft derzeit! Bitte schließen Sie Rekordbox vollständig und klicken Sie dann auf „Rekordbox-Status erneut prüfen“.',
    rbWriteStatusReady: '{version}-Bibliothek ist bereit (Rekordbox ist geschlossen). Vor dem Schreiben wird automatisch ein Backup von master.db gespeichert.',
    rbWriteRecheckBtn: 'Rekordbox-Status erneut prüfen',
    rbWriteSummaryText: 'Bereit für {tracks} geladene Track(s): {hot} Hot Cues und {mem} Memory Cues vorbereitet.',
    rbWriteTypesLabel: 'Zu schreibende Cue-Typen:',
    rbWriteHotLabel: 'Hot Cues (A–H / A–P)',
    rbWriteMemLabel: 'Memory Cues',
    rbWriteModeLabel: 'Falls ein Track bereits Cues in Rekordbox besitzt:',
    rbWriteModeSkipTitle: 'Tracks mit vorhandenen Cues überspringen (Empfohlen)',
    rbWriteModeSkipDesc: 'Lässt Tracks mit bestehenden Cues vollständig unverändert.',
    rbWriteModeMergeTitle: 'Nur freie Plätze auffüllen (Zusammenführen)',
    rbWriteModeMergeDesc: 'Behält alle vorhandenen Cues und fügt neue Cues nur auf freien Pads / Positionen hinzu.',
    rbWriteModeReplaceTitle: 'Vorhandene Cues ersetzen',
    rbWriteModeReplaceDesc: 'Löscht vorhandene Cues der gewählten Typen bei gefundenen Tracks und schreibt die neuen Cues.',
    rbWriteConfirmBtn: 'Backup erstellen & Cues schreiben',
    rbWriteWritingBtn: 'Schreibe in Rekordbox...',
    rbWriteDoneBtn: 'Fertig',
    rbWriteNeedType: 'Bitte wählen Sie mindestens einen Cue-Typ (Hot Cues oder Memory Cues).',
    rbWriteConfirmReplace: 'Der Ersetzen-Modus überschreibt vorhandene Cues der gewählten Typen in Rekordbox (zuvor wird automatisch ein Backup von master.db erstellt). Fortfahren?',
    rbWriteResultTitle: 'Cues erfolgreich direkt in Rekordbox geschrieben!',
    rbWriteResultNoChanges: 'Abgeschlossen — keine Tracks wurden geändert.',
    rbWriteStatUpdated: 'Aktualisierte Tracks: {count}',
    rbWriteStatWritten: 'Geschriebene Cues: {count}',
    rbWriteStatRemoved: 'Ersetzte alte Cues: {count}',
    rbWriteStatSkipped: 'Übersprungen (vorhanden): {count}',
    rbWriteStatNotFound: 'Nicht in Rekordbox-DB: {count}',
    rbWriteBackupSaved: 'Automatisches Backup gespeichert unter:',
    rbWriteNotFoundHint: 'Nicht in der Rekordbox-Bibliothek gefunden (importieren Sie diese Dateien zuerst in Rekordbox): {names}',
    rbWriteOpenTip: 'Sie können Rekordbox jetzt starten — Ihre neuen Cues sind bereits vorhanden!',

    // Rekordbox Library Modal
    btnLoadRbLib: 'Aus Rekordbox-Bibliothek laden',
    btnLoadRbLibTitle: 'Playlists und exakte PQTZ-Beatgrids direkt aus der lokalen Rekordbox 6/7 Bibliothek lesen (nur Lesen)',
    rbModalTitle: 'Playlist aus Rekordbox-Bibliothek laden',
    rbModalNote: 'Schreibgeschützter Zugriff auf Ihre lokale Rekordbox 6/7 Datenbank. Exakte PQTZ-Beatgrids bleiben erhalten (auch bei leicht driftendem Tempo) und werden sicher als rekordbox.xml exportiert.',
    rbSearchPlaceholder: 'Playlists nach Namen filtern...',
    rbRangeLabel: 'Track-Bereich (optional):',
    rbRangeFrom: 'Von',
    rbRangeTo: 'Bis',
    rbSkipExistingLabel: 'Tracks mit vorhandenen Hot Cues überspringen',
    rbCancelBtn: 'Abbrechen',
    rbLoadBtn: 'Ausgewählte Playlist laden',
    rbStatusConnecting: 'Lese Playlists aus der lokalen Rekordbox 6/7 Bibliothek...',
    rbCollectionAll: 'Alle Tracks der Sammlung',
    rbTracksUnit: 'Tracks',
    rbNoPlaylistsMatch: 'Keine Playlists entsprechen dem Filter.',
    progressLoadingRbPlaylist: 'Lade Playlist „{name}“ und lese PQTZ-Beatgrids...',
    progressLoadedRbPlaylist: '{count} Tracks aus „{name}“ geladen!',
    progressLoadedRbSkipped: '{count} Tracks aus „{name}“ geladen ({skipped} mit vorhandenen Hot Cues übersprungen).',
    alertRbEmptySelection: 'Aus dem gewählten Bereich/Filter wurden keine Tracks geladen.',
    badgeRbDbPqtzTitle: 'Exaktes PQTZ-Beatgrid direkt aus der Rekordbox 6/7 Bibliothek geladen',
    badgeRbDbPqtzLabel: '✓ Rekordbox-Bibliothek (PQTZ)',
    badgeRbDbTitle: 'Direkt aus der Rekordbox 6/7 Bibliothek geladen',
    badgeRbDbLabel: '✓ Rekordbox-Bibliothek',
    badgeExistingCuesTitle: 'Bereits in Rekordbox gespeicherte Cue-Punkte für diesen Track',
    badgeExistingCuesLabel: 'Vorhanden: {hot} Hot / {mem} Mem',
    modeLabelDrop: 'Tiefenanalyse ab erstem Drop',
    modeLabelFast: 'Standard-Schnellanalyse',
    progressReanalyzing: '{mode} ({current} von {total}): {name}...',

    // Track Card
    badgeDropTitle: 'Klicken, um zum erkannten ersten Drop zu springen ({time})',
    badgeDropLabel: '🔥 Drop: {time} ({sec}s)',
    badgeRbGridTitle: 'Beatgrid und BPM aus Rekordbox XML geladen — nur Hot & Memory Cues gesetzt',
    badgeRbGridLabel: '✓ Rekordbox XML Grid',
    btnRemoveTrackTitle: 'Track entfernen',
    trackCuesCount: 'Cues:',
    trackStepLabel: 'Schritt:',
    trackBarsUnit: 'Takte',
    trackBpmLabel: 'Tempo (BPM)',
    btnHalfBpmTitle: 'BPM halbieren',
    btnDoubleBpmTitle: 'BPM verdoppeln',
    trackOffsetLabel: 'Versatz 1. Takt / Beat',
    inputOffsetTitle: 'Versatz des 1. Beats in Millisekunden',
    btnNudgeBeatBackTitle: 'Grid um 1 Beat zurück verschieben',
    btnNudgeBeatBack: '◀ -1 Beat',
    btnNudgeBeatFwdTitle: 'Grid um 1 Beat vor verschieben',
    btnNudgeBeatFwd: '+1 Beat ▶',
    btnNudgeHalfBackTitle: 'Grid um 0,5 Beat zurück verschieben',
    btnNudgeHalfFwdTitle: 'Grid um 0,5 Beat vor verschieben',
    btnResetOffsetTitle: 'Versatz auf 0.0s zurücksetzen (Track-Anfang)',
    btnResetOffset: '0.0s',
    btnNudgeMsBackTitle: 'Feinabstimmung -10 ms',
    btnNudgeMsFwdTitle: 'Feinabstimmung +10 ms',
    cueChipsTitle: 'Gesetzte Cue-Punkte (zum Springen anklicken):',
    noCues: 'Keine Cue-Punkte',
    cueJumpTitle: 'Springen zu {time}',
    alertExportNoTracks: 'Bitte fügen Sie zuerst mindestens einen Track hinzu.',
    alertExportNoOptions: 'Bitte wählen Sie mindestens eine XML-Exportoption (Beatgrid, BPM, Hot Cues oder Memory Cues).',
    alertExportError: 'Fehler beim XML-Export: '
  },

  ru: {
    pageTitle: 'CueGrid Pro — Rekordbox Auto Cue Generator',
    logoSubtitle: 'Автоматическая расстановка Hot Cues и Memory Cues по барам',
    btnGuide: 'Инструкция для Rekordbox',
    btnExportXmlPrefix: 'Экспорт в rekordbox.xml',

    // Settings card
    settingsTitle: 'Параметры расстановки точек',
    btnApplyAll: '⚡ Пересчитать для всех треков',
    btnApplyAllTitle: 'Применить текущие настройки ко всем загруженным трекам',

    // Bar Interval
    barIntervalLabel: 'Интервал баров (тактов)',
    barIntervalTooltip: 'Шаг расстановки точек. Например, 16 или 32 бара — стандартная структура треков в EDM / House / Techno.',
    bars8: '8 баров',
    bars16: '16 баров',
    bars32: '32 бара',
    bars64: '64 бара',
    customIntervalPlaceholder: 'Свой',
    customIntervalUnit: 'б',

    // BPM Range
    bpmRangeLabel: 'Диапазон анализа BPM',
    bpmRangeTooltip: 'Ограничивает темп при анализе, предотвращая ошибки определения вдвое (x2) или вполовину (/2).',
    bpmRangeAuto: '60 — 180 BPM (Авто / Стандарт)',
    bpmRangeHouse: '115 — 160 BPM (House / Techno)',
    bpmRangeHipHop: '70 — 140 BPM (Hip-Hop / Trap / Dubstep)',
    bpmRangeDnb: '90 — 180 BPM (D&B / Bass / Breaks)',
    bpmRangeHard: '130 — 190 BPM (Hardstyle / Psy / Rave)',
    bpmRangeCustom: 'Свой диапазон...',
    minBpmTitle: 'Минимальный BPM',
    maxBpmTitle: 'Максимальный BPM',

    // Cue Mode
    cueModeLabel: 'Тип меток в Rekordbox',
    cueModeTooltip: 'Hot Cues: цветные кнопки A-H на пэдах. Memory Cues: точки памяти для обратного отсчета баров.',
    cueModeBoth: 'Hot Cues + Memory Cues (Рекомендуется)',
    cueModeHot: 'Только Hot Cues (A-H кнопки)',
    cueModeMemory: 'Только Memory Cues (Точки памяти)',

    // Naming Template
    namingLabel: 'Название меток',
    namingTooltip: 'Шаблон текста для отображения в Rekordbox и на экранах CDJ',
    namingBars: '0 Bars, 16 Bars, 32 Bars...',
    namingBarNum: 'Bar 1, Bar 17, Bar 33...',
    namingStructure: 'Intro, Build, Drop, Break...',
    namingLetter: 'A - 0b, B - 16b, C - 32b...',

    // Max Hot Cues
    maxHotLabel: 'Макс. Hot Cues (A-H)',
    maxHotTooltip: 'Количество Hot Cues. Rekordbox поддерживает 8 (A-H) или 16 (A-P)',
    maxHot8: '8 точек (Банк 1: A-H)',
    maxHot16: '16 точек (Банки 1 и 2: A-P)',
    maxHot4: '4 точки (A-D)',
    maxUnlimited: 'Без ограничений',

    // Max Memory Cues
    maxMemLabel: 'Макс. Memory Cues',
    maxMemTooltip: 'Лимит количества точек памяти (Memory Cue). Стандарт Rekordbox — до 8 точек.',
    maxMem8: '8 точек (Стандарт Rekordbox)',
    maxMem16: '16 точек',
    maxMem4: '4 точки',

    // Drop-Anchored Mode
    dropModeSectionLabel: 'Режим точности анализа сетки (Beatgrid & Drop Analysis)',
    dropModeTooltip: 'При включении анализирует трек глубже и дольше: находит первый мощный дроп (вступление баса и бочки), вычисляет эталонный BPM на дропе и отсчитывает сетку от первого дропа к началу трека.',
    dropModeCardTitleAttr: 'Глубокий анализ: находит первый дроп в треке и выстраивает всю тактовую сетку и точки, отталкиваясь ровно от первого удара дропа',
    dropModeTitleHtml: '🔥 Глубокий анализ сетки от Первого Дропа (Drop-Anchored Grid) <span class="badge-pro">PRO Точность</span>',
    dropModeDesc: 'Анализирует трек дольше: ищет первый дроп (вход саб-баса и бочки), проверяет BPM по дропу и отсчитывает сетку назад к началу трека, чтобы точки (8/16/32 бара) попадали ровно в дроп даже после сложных интро без бочки.',

    // XML Export Options
    xmlExportLabel: 'Параметры экспорта .XML файла',
    xmlExportTooltip: 'Выберите, какие именно данные будут включены в сгенерированный файл для Rekordbox',
    exportBeatgridTitleAttr: 'Экспортировать теги TEMPO и разметку тактовой сетки',
    exportBeatgridTitle: 'Сетка трека (Beatgrid)',
    exportBeatgridDesc: 'Теги <TEMPO> и доли такта',
    exportBpmTitleAttr: 'Экспортировать значение BPM в метаданных трека',
    exportBpmTitle: 'Темп трека (BPM)',
    exportBpmDesc: 'Атрибут AverageBpm трека',
    exportHotTitleAttr: 'Экспортировать горячие точки A-H (кнопки на пэдах)',
    exportHotTitle: 'Hot Cues (Кнопки A-H)',
    exportHotDesc: 'Метки быстрого запуска (Num 0..7)',
    exportMemTitleAttr: 'Экспортировать точки памяти для обратного отсчета баров',
    exportMemTitle: 'Memory Cues (Точки памяти)',
    exportMemDesc: 'Метки памяти (Num -1)',

    // Drop Zone
    dropZoneTitle: 'Перетащите музыкальные треки или Rekordbox .XML сюда',
    dropZoneSubtitleHtml: 'Поддерживаются аудио (MP3, WAV, FLAC, AIFF, M4A, OGG) и готовая сетка из Rekordbox (<strong>.xml</strong>)',
    btnBrowseFiles: 'Выбрать файлы треков',
    btnBrowseFolder: 'Выбрать папку с музыкой',
    btnImportXml: 'Импорт готовой сетки из Rekordbox XML',
    btnImportXmlTitle: 'Загрузить уже проанализированные треки с готовой сеткой и BPM из Rekordbox XML, чтобы сразу расставить Hot и Memory Cues',

    // Progress & Tracks
    progressDefault: 'Анализ аудио треков (BPM, Beatgrid, расстановка точек)...',
    tracksHeadingPrefix: 'Загруженные треки',
    btnClearAll: 'Очистить список',
    emptyState: 'Треки еще не добавлены. Закиньте аудиофайлы или Rekordbox XML в область выше, чтобы начать анализ.',

    // Modal Guide
    guideModalTitle: 'Как импортировать точки в Rekordbox',
    guideStep1Title: 'Экспортируйте XML:',
    guideStep1TextHtml: 'Нажмите кнопку <strong>«Экспорт в rekordbox.xml»</strong> в верхнем правом углу CueGrid Pro и сохраните файл на компьютере (например, в Загрузки или в папку с музыкой).',
    guideStep2Title: 'Укажите файл в Rekordbox:',
    guideStep2Text1Html: 'В Rekordbox откройте меню: <strong>Настройки (Preferences / Шестерёнка) &rarr; Вкладка «Дополнительно» (Advanced) &rarr; Вкладка «База данных» (Database) &rarr; Раздел «rekordbox xml»</strong>.',
    guideStep2Text2Html: 'Нажмите <strong>«Обзор» (Browse)</strong> и выберите сохраненный файл <code>rekordbox_auto_cues.xml</code>.',
    guideStep3Title: 'Импортируйте точки в коллекцию:',
    guideStep3TextHtml: 'В левой панели Rekordbox найдите пункт <strong>rekordbox xml</strong> (в дереве слева). Раскройте его, нажмите правой кнопкой мыши по плейлисту <strong>«Auto Cues»</strong> (или по нужным трекам) и выберите <strong>«Импортировать в коллекцию» (Import to Collection)</strong>.',
    guideTipHtml: '💡 <strong>Готово!</strong> Все Hot Cues (A-H) и Memory Cues мгновенно появятся на ваших треках с идеальной тактовой сеткой.',
    guideCloseBtn: 'Понятно, закрыть',

    // Dynamic JS strings
    protocolBannerHtml: '⚠️ CueGrid Pro открыт как локальный файл (file://). Веб-интерфейс не сможет подключиться к аудио-анализатору. Пожалуйста, запустите программу через <strong>Launch_CueGridPro.command</strong> или ярлык программы!',
    confirmClearAll: 'Очистить весь список треков?',
    alertNoAudioInFolder: 'В выбранной папке не найдено подходящих аудиофайлов (MP3, WAV, FLAC, AIFF, M4A, OGG).',
    alertDragFolderFallback: 'Для выбора папки перетащите ее напрямую в окно программы.',
    progressImportXml: 'Импорт готовой сетки из Rekordbox XML ({name}) и расстановка точек...',
    progressImportXmlDone: 'Готово! Сетка импортирована, точки расставлены.',
    alertXmlImportWarn: 'Предупреждение при импорте XML:\n• ',
    alertXmlImportErr: 'Ошибка импорта Rekordbox XML: ',
    progressImportXmlUpload: 'Импорт готовой сетки из {name} и расстановка Hot/Memory Cues...',
    progressDone: 'Готово!',
    alertSelectAudioOrXml: 'Пожалуйста, выберите аудиофайлы (MP3, WAV, FLAC, AIFF, M4A, OGG) или файл Rekordbox (.xml).',
    alertSelectAudioOnly: 'Пожалуйста, выберите аудиофайлы (MP3, WAV, FLAC, AIFF, M4A, OGG).',
    progressAnalyzingTrack: 'Анализ трека ({current} из {total}): {name}...',
    errServerHttp: 'Ошибка сервера (HTTP {status})',
    alertConnectionFailed: 'Ошибка подключения к серверу CueGrid Pro (Failed to fetch).\n\nСервер программы не отвечает. Убедитесь, что приложение CueGrid Pro запущено через Launch_CueGridPro.command или ярлык программы на рабочем столе.',
    alertAnalyzeFailed: 'Не удалось проанализировать выбранные файлы:\n• ',
    progressAnalyzingLocal: 'Анализ локальных треков ({current} из {total}): {name}...',
    alertAnalyzeError: 'Ошибка анализа:\n• ',
    srvErr_fileNotFound: 'Файл не найден: {file}',
    srvErr_analyzeFailed: "Ошибка при анализе '{file}': {detail}",
    srvErr_uploadFailed: "Ошибка при обработке '{file}': {detail}",
    srvErr_reanalyzeFailed: 'Ошибка переанализа: {detail}',
    srvErr_xmlNotFound: 'XML файл не найден: {file}',
    srvErr_xmlNoTracks: 'В XML-файле не найдено треков в <COLLECTION>.',
    srvErr_xmlReadFailed: 'Ошибка чтения Rekordbox XML: {detail}',
    srvErr_rbLibNotInstalled: 'Библиотека pyrekordbox не установлена. Запустите Launch_CueGridPro.command или выполните: .venv/bin/python3 -m pip install pyrekordbox',
    srvErr_rbDbNotFound: 'Локальная база Rekordbox 6/7 (master.db) не найдена на этом компьютере.',
    srvErr_rbDbOpenFailed: 'Не удалось открыть базу Rekordbox: {detail}',
    srvErr_rbPlaylistNotFound: 'Выбранный плейлист Rekordbox не найден.',
    srvErr_rbDbReadFailed: 'Ошибка чтения плейлиста Rekordbox: {detail}',
    srvErr_rbIsRunning: 'Rekordbox сейчас запущен. Полностью закройте Rekordbox перед записью cue-точек напрямую в базу.',
    srvErr_rbWriteInvalid: 'Некорректные параметры записи: {detail}',
    srvErr_rbWriteFailed: 'Не удалось записать cue-точки в базу Rekordbox: {detail}',

    // Rekordbox Direct Write Modal
    btnWriteRekordboxPrefix: 'Записать в Rekordbox',
    btnWriteRekordboxTitle: 'Автоматически записать рассчитанные cue-точки напрямую в локальную базу Rekordbox 6/7 (без ручного XML-экспорта; создаётся резервная копия)',
    rbWriteModalTitle: 'Автоматическая запись CUE в Rekordbox',
    rbWriteModalNote: 'Записывает рассчитанные Hot Cues и Memory Cues напрямую в базу Rekordbox 6/7 (master.db) без ручного импорта XML. Rekordbox должен быть полностью закрыт; перед записью автоматически создаётся резервная копия master.db.',
    rbWriteChecking: 'Проверка состояния базы Rekordbox 6/7...',
    rbWriteStatusRunning: 'Rekordbox сейчас запущен! Полностью закройте Rekordbox (Cmd+Q / выход), затем нажмите «Проверить статус снова».',
    rbWriteStatusReady: 'База {version} готова к записи (Rekordbox закрыт). Перед изменениями автоматически сохранится резервная копия master.db.',
    rbWriteRecheckBtn: 'Проверить статус снова',
    rbWriteSummaryText: 'Готово к обработке треков: {tracks} (подготовлено {hot} Hot Cues и {mem} Memory Cues).',
    rbWriteTypesLabel: 'Какие типы точек записать:',
    rbWriteHotLabel: 'Hot Cues (A–H / A–P)',
    rbWriteMemLabel: 'Memory Cues',
    rbWriteModeLabel: 'Если у трека в Rekordbox уже есть точки:',
    rbWriteModeSkipTitle: 'Пропустить треки с существующими точками (Рекомендуется)',
    rbWriteModeSkipDesc: 'Треки, на которых уже стоят точки, останутся полностью нетронутыми.',
    rbWriteModeMergeTitle: 'Заполнить только свободные слоты (Объединить)',
    rbWriteModeMergeDesc: 'Сохранит все старые точки и добавит новые только на свободные пады и позиции.',
    rbWriteModeReplaceTitle: 'Заменить существующие точки',
    rbWriteModeReplaceDesc: 'Удалит старые точки выбранных типов у найденных треков и запишет новые.',
    rbWriteConfirmBtn: 'Создать бэкап и записать CUE',
    rbWriteWritingBtn: 'Запись в Rekordbox...',
    rbWriteDoneBtn: 'Готово',
    rbWriteNeedType: 'Выберите хотя бы один тип точек (Hot Cues или Memory Cues).',
    rbWriteConfirmReplace: 'Режим замены перезапишет существующие точки выбранных типов у найденных треков в Rekordbox (перед этим автоматически создастся бэкап master.db). Продолжить?',
    rbWriteResultTitle: 'Точки CUE успешно записаны в Rekordbox!',
    rbWriteResultNoChanges: 'Готово — ни один трек не был изменён.',
    rbWriteStatUpdated: 'Обновлено треков: {count}',
    rbWriteStatWritten: 'Записано точек: {count}',
    rbWriteStatRemoved: 'Заменено старых: {count}',
    rbWriteStatSkipped: 'Пропущено (уже были): {count}',
    rbWriteStatNotFound: 'Не найдено в базе RB: {count}',
    rbWriteBackupSaved: 'Резервная копия сохранена в:',
    rbWriteNotFoundHint: 'Не найдены в базе Rekordbox (сначала добавьте эти файлы в коллекцию Rekordbox): {names}',
    rbWriteOpenTip: 'Теперь можно открывать Rekordbox — новые cue-точки уже на месте!',

    // Rekordbox Library Modal
    btnLoadRbLib: 'Загрузить из библиотеки Rekordbox',
    btnLoadRbLibTitle: 'Прочитать плейлисты и точные побитовые сетки PQTZ напрямую из локальной базы Rekordbox 6/7 (только чтение)',
    rbModalTitle: 'Выбор плейлиста из библиотеки Rekordbox',
    rbModalNote: 'Безопасный режим (только чтение локальной базы Rekordbox 6/7). Сохраняются точные побитовые сетки PQTZ (даже при плавающем BPM), а результат выгружается в rekordbox.xml.',
    rbSearchPlaceholder: 'Поиск плейлиста по названию...',
    rbRangeLabel: 'Диапазон треков (необязательно):',
    rbRangeFrom: 'С №',
    rbRangeTo: 'По №',
    rbSkipExistingLabel: 'Пропускать треки, где уже есть Hot Cues',
    rbCancelBtn: 'Отмена',
    rbLoadBtn: 'Загрузить выбранный плейлист',
    rbStatusConnecting: 'Чтение плейлистов из локальной базы Rekordbox 6/7...',
    rbCollectionAll: 'Вся коллекция Rekordbox',
    rbTracksUnit: 'тр.',
    rbNoPlaylistsMatch: 'Плейлисты по вашему запросу не найдены.',
    progressLoadingRbPlaylist: 'Загрузка плейлиста «{name}» и чтение сеток PQTZ...',
    progressLoadedRbPlaylist: 'Загружено треков из «{name}»: {count}!',
    progressLoadedRbSkipped: 'Загружено треков из «{name}»: {count} (пропущено с Hot Cues: {skipped}).',
    alertRbEmptySelection: 'В выбранном диапазоне или с учётом фильтра треки не найдены.',
    badgeRbDbPqtzTitle: 'Точная побитовая сетка PQTZ загружена напрямую из библиотеки Rekordbox 6/7',
    badgeRbDbPqtzLabel: '✓ Библиотека Rekordbox (PQTZ)',
    badgeRbDbTitle: 'Загружено напрямую из библиотеки Rekordbox 6/7',
    badgeRbDbLabel: '✓ Библиотека Rekordbox',
    badgeExistingCuesTitle: 'Точки, уже сохранённые для этого трека в Rekordbox',
    badgeExistingCuesLabel: 'В Rekordbox: {hot} Hot / {mem} Mem',
    modeLabelDrop: 'Глубокий анализ от Первого Дропа',
    modeLabelFast: 'Стандартный быстрый анализ',
    progressReanalyzing: '{mode} ({current} из {total}): {name}...',

    // Track Card
    badgeDropTitle: 'Нажмите, чтобы перейти к обнаруженному Первому Дропу ({time})',
    badgeDropLabel: '🔥 Дроп: {time} ({sec}с)',
    badgeRbGridTitle: 'Сетка (Beatgrid) и BPM загружены из готового Rekordbox XML — расставлены только Hot и Memory Cues',
    badgeRbGridLabel: '✓ Сетка Rekordbox XML',
    btnRemoveTrackTitle: 'Удалить трек',
    trackCuesCount: 'Точек:',
    trackStepLabel: 'Шаг:',
    trackBarsUnit: 'бар.',
    trackBpmLabel: 'Темп (BPM)',
    btnHalfBpmTitle: 'Вдвое меньше',
    btnDoubleBpmTitle: 'Вдвое больше',
    trackOffsetLabel: 'Смещение 1-го такта / доли',
    inputOffsetTitle: 'Смещение 1-й доли в миллисекундах',
    btnNudgeBeatBackTitle: 'Сдвинуть сетку на 1 четверть (долю) назад',
    btnNudgeBeatBack: '◀ -1 уд.',
    btnNudgeBeatFwdTitle: 'Сдвинуть сетку на 1 четверть (долю) вперед',
    btnNudgeBeatFwd: '+1 уд. ▶',
    btnNudgeHalfBackTitle: 'Сдвинуть сетку на 0.5 доли назад',
    btnNudgeHalfFwdTitle: 'Сдвинуть сетку на 0.5 доли вперед',
    btnResetOffsetTitle: 'Сбросить смещение на 0.0с (начало трека)',
    btnResetOffset: '0.0с',
    btnNudgeMsBackTitle: 'Тонкая подстройка -10 мс',
    btnNudgeMsFwdTitle: 'Тонкая подстройка +10 мс',
    cueChipsTitle: 'Расставленные точки (нажмите на точку для перехода):',
    noCues: 'Нет точек',
    cueJumpTitle: 'Перейти к {time}',
    alertExportNoTracks: 'Сначала добавьте хотя бы один трек.',
    alertExportNoOptions: 'Пожалуйста, выберите хотя бы один параметр для экспорта в XML (сетка, BPM, Hot Cues или Memory Cues).',
    alertExportError: 'Ошибка при экспорте XML: '
  }
};

const SUPPORTED_LANGS = ['en', 'de', 'ru'];
const LANG_STORAGE_KEY = 'cuegrid_lang';

let currentLang = (() => {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) {
      return saved;
    }
  } catch (_) {}
  return 'en';
})();

/**
 * Translates a key in the active language with optional placeholder interpolation.
 */
function t(key, params = {}) {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  let str = dict[key] !== undefined ? dict[key] : (TRANSLATIONS.en[key] !== undefined ? TRANSLATIONS.en[key] : key);
  for (const [k, v] of Object.entries(params)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

/**
 * Formats an error from the server: either a plain string or {code, file, detail},
 * which is translated via the srvErr_<code> key so it follows the language switcher.
 */
function formatServerError(err) {
  if (!err || typeof err !== 'object') return String(err ?? '');
  return t(`srvErr_${err.code}`, { file: err.file || '', detail: err.detail || '' });
}

/**
 * Applies the selected language across all static DOM elements and triggers a UI refresh.
 */
function setLanguage(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) {
    lang = 'en';
  }
  currentLang = lang;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch (_) {}

  document.documentElement.lang = lang;
  document.title = t('pageTitle');

  // Update active state on language switcher buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    const isActive = btn.getAttribute('data-lang') === lang;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  // Plain text elements
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });

  // Rich HTML elements
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const key = el.getAttribute('data-i18n-html');
    el.innerHTML = t(key);
  });

  // Title / tooltip attributes
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.getAttribute('data-i18n-title');
    el.setAttribute('title', t(key));
  });

  // Placeholder attributes
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.setAttribute('placeholder', t(key));
  });

  // Update protocol warning banner if present
  const protoBanner = document.getElementById('protocolWarningBanner');
  if (protoBanner) {
    protoBanner.innerHTML = t('protocolBannerHtml');
  }

  // Re-render dynamic tracks list so cards and empty state update immediately
  if (typeof renderTracksList === 'function') {
    renderTracksList();
  }
}
