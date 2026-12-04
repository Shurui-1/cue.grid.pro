/**
 * Rekordbox Auto Cue Generator (CueGrid Pro) - Frontend Application
 */

// Application State
const state = {
  tracks: [],           // Array of analyzed track objects
  activeAudio: null,    // Currently playing HTML5 Audio element
  activeTrackId: null,  // ID of currently playing track
  currentInterval: 16,  // Selected bar interval (default 16)
  cueMode: 'both',      // 'both', 'hot_cues', 'memory_cues'
  namingTemplate: '{bar} Bars',
  maxHotCues: 8,
  maxMemoryCues: 8,
  minBpm: 60,
  maxBpm: 180,
  dropAnchorMode: false,
  exportBeatgrid: true,
  exportBpm: true,
  exportHotCues: true,
  exportMemoryCues: true,
  exportPlaylistName: 'Auto Cues',
  rbPlaylists: [],
  rbCollectionCount: 0,
  rbSelectedPlaylistId: null,
  rbSelectedPlaylistName: ''
};

// DOM Elements
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const xmlFileInput = document.getElementById('xmlFileInput');
const btnBrowseFiles = document.getElementById('btnBrowseFiles');
const btnBrowseFolder = document.getElementById('btnBrowseFolder');
const btnImportXml = document.getElementById('btnImportXml');
const btnLoadRekordboxLib = document.getElementById('btnLoadRekordboxLib');
const progressContainer = document.getElementById('progressContainer');
const progressBar = document.getElementById('progressBar');
const progressPercent = document.getElementById('progressPercent');
const progressStatus = document.getElementById('progressStatus');
const tracksList = document.getElementById('tracksList');
const emptyState = document.getElementById('emptyState');
const tracksCount = document.getElementById('tracksCount');
const exportCount = document.getElementById('exportCount');
const btnExportXml = document.getElementById('btnExportXml');
const btnWriteRekordbox = document.getElementById('btnWriteRekordbox');
const rbWriteCount = document.getElementById('rbWriteCount');
const btnClearAll = document.getElementById('btnClearAll');
const btnApplyAll = document.getElementById('btnApplyAll');
const customIntervalInput = document.getElementById('customIntervalInput');
const bpmRangeSelect = document.getElementById('bpmRangeSelect');
const customBpmRangeWrap = document.getElementById('customBpmRangeWrap');
const minBpmInput = document.getElementById('minBpmInput');
const maxBpmInput = document.getElementById('maxBpmInput');
const cueModeSelect = document.getElementById('cueModeSelect');
const namingTemplateSelect = document.getElementById('namingTemplateSelect');
const maxHotCuesSelect = document.getElementById('maxHotCuesSelect');
const maxMemoryCuesSelect = document.getElementById('maxMemoryCuesSelect');
const chkDropAnchorMode = document.getElementById('chkDropAnchorMode');
const chkExportBeatgrid = document.getElementById('chkExportBeatgrid');
const chkExportBpm = document.getElementById('chkExportBpm');
const chkExportHotCues = document.getElementById('chkExportHotCues');
const chkExportMemoryCues = document.getElementById('chkExportMemoryCues');

// Modal Elements
const guideModal = document.getElementById('guideModal');
const btnGuide = document.getElementById('btnGuide');
const btnCloseModal = document.getElementById('btnCloseModal');
const btnCloseModalBtn = document.getElementById('btnCloseModalBtn');

// Rekordbox Library Modal Elements
const rbLibraryModal = document.getElementById('rbLibraryModal');
const btnCloseRbModal = document.getElementById('btnCloseRbModal');
const btnCancelRbModal = document.getElementById('btnCancelRbModal');
const btnConfirmRbLoad = document.getElementById('btnConfirmRbLoad');
const rbStatusBox = document.getElementById('rbStatusBox');
const rbPickerSection = document.getElementById('rbPickerSection');
const rbPlaylistSearch = document.getElementById('rbPlaylistSearch');
const rbPlaylistList = document.getElementById('rbPlaylistList');
const rbRangeStart = document.getElementById('rbRangeStart');
const rbRangeEnd = document.getElementById('rbRangeEnd');
const chkRbSkipExisting = document.getElementById('chkRbSkipExisting');

// Rekordbox Direct Write Modal Elements
const rbWriteModal = document.getElementById('rbWriteModal');
const btnCloseRbWriteModal = document.getElementById('btnCloseRbWriteModal');
const btnCancelRbWriteModal = document.getElementById('btnCancelRbWriteModal');
const btnConfirmRbWrite = document.getElementById('btnConfirmRbWrite');
const btnRecheckRbStatus = document.getElementById('btnRecheckRbStatus');
const rbWriteStatusBox = document.getElementById('rbWriteStatusBox');
const rbWriteRecheckRow = document.getElementById('rbWriteRecheckRow');
const rbWriteOptionsSection = document.getElementById('rbWriteOptionsSection');
const rbWriteSummary = document.getElementById('rbWriteSummary');
const chkRbWriteHot = document.getElementById('chkRbWriteHot');
const chkRbWriteMem = document.getElementById('chkRbWriteMem');
const rbWriteResultBox = document.getElementById('rbWriteResultBox');


// -------------------------------------------------------------
// Initialization & Event Listeners
// -------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
  setupLanguageSwitcher();
  checkProtocolEnvironment();
  setupEventListeners();
  setupSettingsHandlers();
  if (typeof setLanguage === 'function') {
    setLanguage(typeof currentLang !== 'undefined' ? currentLang : 'en');
  }
});

function setupLanguageSwitcher() {
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang');
      if (lang && typeof setLanguage === 'function') {
        setLanguage(lang);
      }
    });
  });
}

function checkProtocolEnvironment() {
  if (window.location.protocol === 'file:') {
    console.warn('CueGrid Pro: running via file:// protocol.');
    const banner = document.createElement('div');
    banner.id = 'protocolWarningBanner';
    banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#ef4444;color:#fff;padding:12px 18px;text-align:center;font-weight:600;font-size:14px;box-shadow:0 4px 14px rgba(0,0,0,0.5);';
    banner.innerHTML = t('protocolBannerHtml');
    document.body.prepend(banner);
  }
}

function setupEventListeners() {
  // Modal Handlers
  btnGuide.addEventListener('click', () => guideModal.classList.remove('hidden'));
  btnCloseModal.addEventListener('click', () => guideModal.classList.add('hidden'));
  btnCloseModalBtn.addEventListener('click', () => guideModal.classList.add('hidden'));
  guideModal.querySelector('.modal-backdrop').addEventListener('click', () => guideModal.classList.add('hidden'));

  // Global Drag & Drop prevention so dragging outside dropZone doesn't navigate away
  window.addEventListener('dragover', (e) => {
    e.preventDefault();
  });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.target !== dropZone && !dropZone.contains(e.target)) {
      handleFileDrop(e);
    }
  });

  // Dedicated Drop Zone Handlers
  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add('dragover');
    });
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove('dragover');
    });
  });

  dropZone.addEventListener('drop', handleFileDrop);

  // File Browsing (Native or HTML Input)
  btnBrowseFiles.addEventListener('click', (e) => {
    e.stopPropagation();
    openFilesDialog();
  });

  btnBrowseFolder.addEventListener('click', (e) => {
    e.stopPropagation();
    openFolderDialog();
  });

  if (btnImportXml) {
    btnImportXml.addEventListener('click', (e) => {
      e.stopPropagation();
      openImportXmlDialog();
    });
  }

  if (btnLoadRekordboxLib) {
    btnLoadRekordboxLib.addEventListener('click', (e) => {
      e.stopPropagation();
      openRekordboxLibraryModal();
    });
  }

  if (rbLibraryModal) {
    const closeRb = () => rbLibraryModal.classList.add('hidden');
    btnCloseRbModal.addEventListener('click', closeRb);
    btnCancelRbModal.addEventListener('click', closeRb);
    rbLibraryModal.querySelector('.modal-backdrop').addEventListener('click', closeRb);
    rbPlaylistSearch.addEventListener('input', () => renderRekordboxPlaylistItems());
    btnConfirmRbLoad.addEventListener('click', () => loadSelectedRekordboxPlaylist());
  }

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleSelectedFilesOrXml(Array.from(e.target.files));
    }
  });

  if (xmlFileInput) {
    xmlFileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        uploadAndImportXmlFiles(Array.from(e.target.files));
      }
    });
  }

  // Export XML & Direct Rekordbox Write
  btnExportXml.addEventListener('click', handleExportXml);
  if (btnWriteRekordbox) {
    btnWriteRekordbox.addEventListener('click', openRekordboxWriteModal);
  }
  if (rbWriteModal) {
    const closeRbWrite = () => rbWriteModal.classList.add('hidden');
    btnCloseRbWriteModal.addEventListener('click', closeRbWrite);
    btnCancelRbWriteModal.addEventListener('click', closeRbWrite);
    rbWriteModal.querySelector('.modal-backdrop').addEventListener('click', closeRbWrite);
    btnRecheckRbStatus.addEventListener('click', () => refreshRekordboxWriteStatus());
    btnConfirmRbWrite.addEventListener('click', () => executeRekordboxDirectWrite());
  }

  // Clear All Tracks
  btnClearAll.addEventListener('click', () => {
    if (confirm(t('confirmClearAll'))) {
      stopActiveAudio();
      state.tracks = [];
      state.exportPlaylistName = 'Auto Cues';
      renderTracksList();
    }
  });

  // Apply to All Tracks
  btnApplyAll.addEventListener('click', () => {
    recalculateAllTracks();
  });
}

function setupSettingsHandlers() {
  // Interval Pills
  document.querySelectorAll('.btn-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.btn-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      customIntervalInput.value = '';
      state.currentInterval = parseInt(btn.getAttribute('data-interval'), 10);
      recalculateAllTracks();
    });
  });

  customIntervalInput.addEventListener('input', (e) => {
    const val = parseInt(e.target.value, 10);
    if (val && val > 0) {
      document.querySelectorAll('.btn-pill').forEach(b => b.classList.remove('active'));
      state.currentInterval = val;
      recalculateAllTracks();
    }
  });

  // BPM Range Selector
  bpmRangeSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    if (val === 'custom') {
      customBpmRangeWrap.classList.remove('hidden');
      state.minBpm = parseFloat(minBpmInput.value) || 60;
      state.maxBpm = parseFloat(maxBpmInput.value) || 180;
    } else {
      customBpmRangeWrap.classList.add('hidden');
      const parts = val.split('-');
      if (parts.length === 2) {
        state.minBpm = parseFloat(parts[0]);
        state.maxBpm = parseFloat(parts[1]);
        minBpmInput.value = state.minBpm;
        maxBpmInput.value = state.maxBpm;
      }
    }
    recalculateAllTracks();
  });

  const onCustomBpmChange = () => {
    const minVal = parseFloat(minBpmInput.value);
    const maxVal = parseFloat(maxBpmInput.value);
    if (minVal > 0 && maxVal >= minVal) {
      state.minBpm = minVal;
      state.maxBpm = maxVal;
      recalculateAllTracks();
    }
  };
  minBpmInput.addEventListener('change', onCustomBpmChange);
  maxBpmInput.addEventListener('change', onCustomBpmChange);

  cueModeSelect.addEventListener('change', (e) => {
    state.cueMode = e.target.value;
    recalculateAllTracks();
  });

  namingTemplateSelect.addEventListener('change', (e) => {
    state.namingTemplate = e.target.value;
    recalculateAllTracks();
  });

  maxHotCuesSelect.addEventListener('change', (e) => {
    state.maxHotCues = parseInt(e.target.value, 10);
    recalculateAllTracks();
  });

  maxMemoryCuesSelect.addEventListener('change', (e) => {
    state.maxMemoryCues = parseInt(e.target.value, 10);
    recalculateAllTracks();
  });

  // Deep Drop-Anchored Grid Mode Checkbox
  if (chkDropAnchorMode) {
    chkDropAnchorMode.addEventListener('change', async (e) => {
      state.dropAnchorMode = e.target.checked;
      if (state.tracks.length > 0) {
        await reanalyzeAllLoadedTracks();
      }
    });
  }

  // XML Export Checkboxes
  chkExportBeatgrid.addEventListener('change', (e) => {
    state.exportBeatgrid = e.target.checked;
  });

  chkExportBpm.addEventListener('change', (e) => {
    state.exportBpm = e.target.checked;
  });

  chkExportHotCues.addEventListener('change', (e) => {
    state.exportHotCues = e.target.checked;
  });

  chkExportMemoryCues.addEventListener('change', (e) => {
    state.exportMemoryCues = e.target.checked;
  });
}


// -------------------------------------------------------------
// File Selection & Analysis
// -------------------------------------------------------------

async function openFilesDialog() {
  try {
    const res = await fetch('/api/pick-files', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      if (data.canceled) {
        // User deliberately clicked Cancel in the native file dialog
        return;
      }
      if (data.files && data.files.length > 0) {
        analyzeLocalPaths(data.files);
        return;
      }
    }
  } catch (err) {
    console.log('Native file dialog fallback to HTML input', err);
  }
  fileInput.click();
}

async function openFolderDialog() {
  try {
    const res = await fetch('/api/pick-folder', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      if (data.canceled) {
        return;
      }
      if (data.files && data.files.length > 0) {
        analyzeLocalPaths(data.files);
        return;
      } else if (data.folder && (!data.files || data.files.length === 0)) {
        alert(t('alertNoAudioInFolder'));
        return;
      }
    }
  } catch (err) {
    console.log('Folder dialog fallback', err);
    alert(t('alertDragFolderFallback'));
  }
}

async function openImportXmlDialog() {
  try {
    const res = await fetch('/api/pick-xml', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      if (data.canceled) {
        return;
      }
      if (data.xml_path) {
        await importLocalXmlPath(data.xml_path);
        return;
      }
    }
  } catch (err) {
    console.log('Native XML dialog fallback to HTML input', err);
  }
  if (xmlFileInput) {
    xmlFileInput.click();
  }
}

async function importLocalXmlPath(xmlPath) {
  const fileName = xmlPath.split(/[/\\]/).pop();
  showProgress(t('progressImportXml', { name: fileName }), 35);
  try {
    const res = await fetch('/api/import-xml-path', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        xml_path: xmlPath,
        bar_interval: state.currentInterval,
        cue_mode: state.cueMode,
        naming_template: state.namingTemplate,
        max_hot_cues: state.maxHotCues,
        max_memory_cues: state.maxMemoryCues,
        start_bar: 0
      })
    });
    const data = await res.json();
    if (data.tracks && data.tracks.length > 0) {
      appendTracks(data.tracks);
    }
    if (data.errors && data.errors.length > 0) {
      alert(t('alertXmlImportWarn') + data.errors.map(formatServerError).join('\n• '));
    }
    showProgress(t('progressImportXmlDone'), 100);
    setTimeout(hideProgress, 700);
  } catch (err) {
    hideProgress();
    alert(t('alertXmlImportErr') + err.message);
  }
}

async function uploadAndImportXmlFiles(xmlFiles) {
  if (!xmlFiles || xmlFiles.length === 0) return;

  for (let i = 0; i < xmlFiles.length; i++) {
    const file = xmlFiles[i];
    showProgress(t('progressImportXmlUpload', { name: file.name }), 40);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('bar_interval', state.currentInterval);
    formData.append('cue_mode', state.cueMode);
    formData.append('naming_template', state.namingTemplate);
    formData.append('max_hot_cues', state.maxHotCues);
    formData.append('max_memory_cues', state.maxMemoryCues);
    formData.append('start_bar', 0);

    try {
      const res = await fetch('/api/import-xml-upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.tracks && data.tracks.length > 0) {
        appendTracks(data.tracks);
      }
      if (data.errors && data.errors.length > 0) {
        alert(t('alertXmlImportWarn') + data.errors.map(formatServerError).join('\n• '));
      }
    } catch (err) {
      alert(`${t('alertXmlImportErr')}${file.name}: ` + err.message);
    }
  }
  showProgress(t('progressDone'), 100);
  setTimeout(hideProgress, 700);
}

async function handleSelectedFilesOrXml(files) {
  const xmlFiles = files.filter(f => /\.xml$/i.test(f.name));
  const audioFiles = files.filter(f => /\.(mp3|wav|flac|aiff|aif|m4a|ogg)$/i.test(f.name));

  if (xmlFiles.length > 0) {
    await uploadAndImportXmlFiles(xmlFiles);
  }
  if (audioFiles.length > 0) {
    await uploadAndAnalyzeFiles(audioFiles);
  }
  if (xmlFiles.length === 0 && audioFiles.length === 0) {
    alert(t('alertSelectAudioOrXml'));
  }
}

async function handleFileDrop(e) {
  const dt = e.dataTransfer;
  const files = Array.from(dt.files);
  if (files.length > 0) {
    handleSelectedFilesOrXml(files);
  }
}

async function uploadAndAnalyzeFiles(files) {
  const audioFiles = files.filter(f => /\.(mp3|wav|flac|aiff|aif|m4a|ogg)$/i.test(f.name));
  if (audioFiles.length === 0) {
    alert(t('alertSelectAudioOnly'));
    return;
  }

  const total = audioFiles.length;
  let successCount = 0;
  const errors = [];

  for (let i = 0; i < total; i++) {
    const file = audioFiles[i];
    const percent = Math.max(5, Math.round((i / total) * 100));
    showProgress(t('progressAnalyzingTrack', { current: i + 1, total, name: file.name }), percent);

    const formData = new FormData();
    formData.append('files', file);
    formData.append('bar_interval', state.currentInterval);
    formData.append('cue_mode', state.cueMode);
    formData.append('naming_template', state.namingTemplate);
    formData.append('max_hot_cues', state.maxHotCues);
    formData.append('max_memory_cues', state.maxMemoryCues);
    formData.append('min_bpm', state.minBpm);
    formData.append('max_bpm', state.maxBpm);
    formData.append('start_bar', 0);
    formData.append('drop_anchor_mode', state.dropAnchorMode ? 'true' : 'false');

    try {
      const res = await fetch('/api/analyze-upload', {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        let errMsg = t('errServerHttp', { status: res.status });
        try {
          const errData = await res.json();
          if (errData.detail) errMsg = formatServerError(errData.detail);
        } catch (_) {}
        errors.push(`${file.name}: ${errMsg}`);
        continue;
      }

      const data = await res.json();
      if (data.tracks && data.tracks.length > 0) {
        appendTracks(data.tracks);
        successCount++;
      }
      if (data.errors && data.errors.length > 0) {
        errors.push(...data.errors.map(formatServerError));
      }
    } catch (err) {
      console.error('Track analysis error:', file.name, err);
      if (err.message && (err.message.includes('fetch') || err.message.includes('NetworkError') || err.message.includes('Failed'))) {
        hideProgress();
        alert(t('alertConnectionFailed'));
        return;
      }
      errors.push(`${file.name}: ${err.message}`);
    }
  }

  showProgress(t('progressDone'), 100);
  setTimeout(hideProgress, 700);

  if (errors.length > 0) {
    if (successCount === 0) {
      alert(t('alertAnalyzeFailed') + errors.join('\n• '));
    } else {
      console.warn('Some tracks could not be analyzed:', errors);
    }
  }
}

async function analyzeLocalPaths(filePaths) {
  if (!filePaths || filePaths.length === 0) return;

  const total = filePaths.length;
  let successCount = 0;
  const errors = [];
  const chunkSize = 2; // Process in small chunks for fast live rendering and smooth progress

  for (let i = 0; i < total; i += chunkSize) {
    const chunk = filePaths.slice(i, i + chunkSize);
    const percent = Math.max(5, Math.round((i / total) * 100));
    const currentName = chunk[0].split(/[/\\]/).pop();
    showProgress(t('progressAnalyzingLocal', { current: i + 1, total, name: currentName }), percent);

    try {
      const res = await fetch('/api/analyze-path', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file_paths: chunk,
          bar_interval: state.currentInterval,
          cue_mode: state.cueMode,
          naming_template: state.namingTemplate,
          max_hot_cues: state.maxHotCues,
          max_memory_cues: state.maxMemoryCues,
          min_bpm: state.minBpm,
          max_bpm: state.maxBpm,
          start_bar: 0,
          drop_anchor_mode: state.dropAnchorMode
        })
      });

      if (!res.ok) {
        let errMsg = `HTTP ${res.status}`;
        try {
          const errData = await res.json();
          if (errData.detail) errMsg = formatServerError(errData.detail);
        } catch (_) {}
        errors.push(`${currentName}: ${errMsg}`);
        continue;
      }

      const data = await res.json();
      if (data.tracks && data.tracks.length > 0) {
        appendTracks(data.tracks);
        successCount += data.tracks.length;
      }
      if (data.errors && data.errors.length > 0) {
        errors.push(...data.errors.map(formatServerError));
      }
    } catch (err) {
      console.error('Local path analysis error:', err);
      if (err.message && (err.message.includes('fetch') || err.message.includes('NetworkError') || err.message.includes('Failed'))) {
        hideProgress();
        alert(t('alertConnectionFailed'));
        return;
      }
      errors.push(`${err.message}`);
    }
  }

  showProgress(t('progressDone'), 100);
  setTimeout(hideProgress, 700);

  if (errors.length > 0) {
    if (successCount === 0) {
      alert(t('alertAnalyzeError') + errors.join('\n• '));
    } else {
      console.warn('Analysis warnings:', errors);
    }
  }
}

function appendTracks(newTracks) {
  newTracks.forEach(t => {
    t.id = 'track_' + Math.random().toString(36).substr(2, 9);
    state.tracks.push(t);
  });
  renderTracksList();
}


// -------------------------------------------------------------
// Progress Helper
// -------------------------------------------------------------

function showProgress(status, percent) {
  progressContainer.classList.remove('hidden');
  progressStatus.textContent = status;
  progressBar.style.width = percent + '%';
  progressPercent.textContent = percent + '%';
}

function hideProgress() {
  progressContainer.classList.add('hidden');
}


// -------------------------------------------------------------
// Rekordbox 6/7 Local Library Direct Reader (Issue #5)
// -------------------------------------------------------------

async function openRekordboxLibraryModal() {
  if (!rbLibraryModal) return;
  rbLibraryModal.classList.remove('hidden');
  rbPickerSection.classList.add('hidden');
  btnConfirmRbLoad.disabled = true;
  state.rbSelectedPlaylistId = null;
  state.rbSelectedPlaylistName = '';
  rbPlaylistSearch.value = '';
  rbRangeStart.value = '';
  rbRangeEnd.value = '';

  rbStatusBox.classList.remove('hidden', 'error');
  rbStatusBox.textContent = t('rbStatusConnecting');

  try {
    const res = await fetch('/api/rekordbox/playlists');
    if (!res.ok) {
      let msg = t('errServerHttp', { status: res.status });
      try {
        const errData = await res.json();
        if (errData.detail) msg = formatServerError(errData.detail);
      } catch (_) {}
      rbStatusBox.classList.add('error');
      rbStatusBox.textContent = msg;
      return;
    }

    const data = await res.json();
    state.rbPlaylists = data.playlists || [];
    state.rbCollectionCount = data.collection_count || 0;

    rbStatusBox.classList.add('hidden');
    rbPickerSection.classList.remove('hidden');
    renderRekordboxPlaylistItems();
  } catch (err) {
    rbStatusBox.classList.add('error');
    rbStatusBox.textContent = t('alertConnectionFailed');
  }
}

function renderRekordboxPlaylistItems() {
  if (!rbPlaylistList) return;
  const query = (rbPlaylistSearch.value || '').trim().toLowerCase();

  const items = [
    {
      id: '__all__',
      name: t('rbCollectionAll'),
      full_name: t('rbCollectionAll'),
      is_smart: false,
      track_count: state.rbCollectionCount
    },
    ...state.rbPlaylists
  ].filter(pl => !query || (pl.full_name || pl.name).toLowerCase().includes(query));

  if (items.length === 0) {
    rbPlaylistList.innerHTML = `<div class="rb-playlist-item" style="cursor:default;color:var(--text-dim)">${escapeHtml(t('rbNoPlaylistsMatch'))}</div>`;
    return;
  }

  rbPlaylistList.innerHTML = '';
  items.forEach(pl => {
    const row = document.createElement('div');
    row.className = 'rb-playlist-item' + (state.rbSelectedPlaylistId === pl.id ? ' selected' : '');
    const smartBadge = pl.is_smart ? `<span class="rb-smart-badge">Smart</span>` : '';
    row.innerHTML = `
      <span class="rb-playlist-name">${escapeHtml(pl.full_name || pl.name)} ${smartBadge}</span>
      <span class="rb-playlist-count">${pl.track_count} ${escapeHtml(t('rbTracksUnit'))}</span>
    `;
    row.addEventListener('click', () => {
      state.rbSelectedPlaylistId = pl.id;
      state.rbSelectedPlaylistName = pl.name;
      btnConfirmRbLoad.disabled = false;
      renderRekordboxPlaylistItems();
    });
    row.addEventListener('dblclick', () => {
      state.rbSelectedPlaylistId = pl.id;
      state.rbSelectedPlaylistName = pl.name;
      loadSelectedRekordboxPlaylist();
    });
    rbPlaylistList.appendChild(row);
  });
}

async function loadSelectedRekordboxPlaylist() {
  if (!state.rbSelectedPlaylistId) return;

  const playlistId = state.rbSelectedPlaylistId;
  const playlistLabel = state.rbSelectedPlaylistName || 'Rekordbox';
  const startVal = parseInt(rbRangeStart.value, 10);
  const endVal = parseInt(rbRangeEnd.value, 10);
  const skipExisting = Boolean(chkRbSkipExisting && chkRbSkipExisting.checked);

  rbLibraryModal.classList.add('hidden');
  showProgress(t('progressLoadingRbPlaylist', { name: playlistLabel }), 35);

  try {
    const res = await fetch('/api/rekordbox/load-playlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playlist_id: playlistId,
        range_start: (!isNaN(startVal) && startVal > 0) ? startVal : null,
        range_end: (!isNaN(endVal) && endVal > 0) ? endVal : null,
        skip_existing_hot_cues: skipExisting,
        bar_interval: state.currentInterval,
        cue_mode: state.cueMode,
        naming_template: state.namingTemplate,
        max_hot_cues: state.maxHotCues,
        max_memory_cues: state.maxMemoryCues,
        start_bar: 0
      })
    });

    if (!res.ok) {
      let msg = t('errServerHttp', { status: res.status });
      try {
        const errData = await res.json();
        if (errData.detail) msg = formatServerError(errData.detail);
      } catch (_) {}
      hideProgress();
      alert(msg);
      return;
    }

    const data = await res.json();
    const loadedTracks = data.tracks || [];
    const skipped = data.skipped_existing || 0;
    const plName = data.playlist_name || playlistLabel;

    if (loadedTracks.length > 0) {
      if (state.tracks.length === 0 && plName) {
        state.exportPlaylistName = plName;
      }
      appendTracks(loadedTracks);
      const doneMsg = skipped > 0
        ? t('progressLoadedRbSkipped', { count: loadedTracks.length, name: plName, skipped })
        : t('progressLoadedRbPlaylist', { count: loadedTracks.length, name: plName });
      showProgress(doneMsg, 100);
      setTimeout(hideProgress, 1200);
    } else {
      hideProgress();
      alert(t('alertRbEmptySelection'));
    }
  } catch (err) {
    hideProgress();
    alert(t('alertConnectionFailed'));
  }
}


// -------------------------------------------------------------
// Recalculation Engine
// -------------------------------------------------------------

async function recalculateAllTracks() {
  for (const track of state.tracks) {
    // Only auto-adjust BPM octave if it was NOT imported from a locked Rekordbox grid (XML or Library DB)
    const hasLockedGrid = Boolean(track.from_rekordbox_xml || track.from_rekordbox_db);
    if (!hasLockedGrid && state.minBpm > 0 && state.maxBpm >= state.minBpm) {
      while (track.bpm < state.minBpm && (track.bpm * 2 <= state.maxBpm * 1.05 || track.bpm * 2 <= state.minBpm + (state.maxBpm - state.minBpm) * 0.5)) {
        track.bpm = Math.round(track.bpm * 2 * 100) / 100;
      }
      while (track.bpm > state.maxBpm && (track.bpm / 2 >= state.minBpm * 0.95 || track.bpm / 2 >= state.minBpm)) {
        track.bpm = Math.round((track.bpm / 2) * 100) / 100;
      }
    }
    await recalculateTrackCues(track);
  }
  renderTracksList();
}

async function reanalyzeAllLoadedTracks() {
  if (state.tracks.length === 0) return;
  const total = state.tracks.length;
  const modeLabel = state.dropAnchorMode ? t('modeLabelDrop') : t('modeLabelFast');

  for (let i = 0; i < total; i++) {
    const track = state.tracks[i];
    if (track.from_rekordbox_xml || track.from_rekordbox_db) {
      // Track already has a pre-analyzed Rekordbox grid — only recalculate cues!
      await recalculateTrackCues(track);
      continue;
    }
    const percent = Math.max(5, Math.round((i / total) * 100));
    showProgress(t('progressReanalyzing', { mode: modeLabel, current: i + 1, total, name: track.title || track.file_name }), percent);

    try {
      const res = await fetch('/api/reanalyze-track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file_path: track.file_path,
          bar_interval: state.currentInterval,
          cue_mode: state.cueMode,
          naming_template: state.namingTemplate,
          max_hot_cues: state.maxHotCues,
          max_memory_cues: state.maxMemoryCues,
          min_bpm: state.minBpm,
          max_bpm: state.maxBpm,
          start_bar: 0,
          drop_anchor_mode: state.dropAnchorMode
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.track) {
          const updated = data.track;
          track.bpm = updated.bpm;
          track.first_beat_offset = updated.first_beat_offset;
          track.drop_time = updated.drop_time;
          track.drop_anchor_mode = updated.drop_anchor_mode;
          track.cue_points = updated.cue_points;
        }
      }
    } catch (err) {
      console.error('Track reanalysis error:', err);
    }
  }

  showProgress(t('progressDone'), 100);
  setTimeout(hideProgress, 600);
  renderTracksList();
}

async function recalculateTrackCues(track) {
  try {
    const res = await fetch('/api/recalculate-cues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        duration: track.duration,
        bpm: track.bpm,
        first_beat_offset: track.first_beat_offset,
        bar_interval: state.currentInterval,
        cue_mode: state.cueMode,
        naming_template: state.namingTemplate,
        max_hot_cues: state.maxHotCues,
        max_memory_cues: state.maxMemoryCues,
        start_bar: 0,
        bar_times: track.bar_times || null
      })
    });
    const data = await res.json();
    if (data.cue_points) {
      track.cue_points = data.cue_points;
    }
  } catch (e) {
    console.error('Error recalculating cues:', e);
  }
}


// -------------------------------------------------------------
// Rendering Tracks List
// -------------------------------------------------------------

function renderTracksList() {
  tracksCount.textContent = state.tracks.length;
  exportCount.textContent = state.tracks.length;
  btnExportXml.disabled = state.tracks.length === 0;
  if (rbWriteCount) rbWriteCount.textContent = state.tracks.length;
  if (btnWriteRekordbox) btnWriteRekordbox.disabled = state.tracks.length === 0;
  btnClearAll.style.display = state.tracks.length > 0 ? 'inline-flex' : 'none';

  if (state.tracks.length === 0) {
    tracksList.innerHTML = `
      <div class="empty-state" id="emptyState">
        <p>${escapeHtml(t('emptyState'))}</p>
      </div>
    `;
    return;
  }

  tracksList.innerHTML = '';
  state.tracks.forEach(track => {
    const card = createTrackCard(track);
    tracksList.appendChild(card);
    drawWaveform(track);
  });
}

function createTrackCard(track) {
  const card = document.createElement('div');
  card.className = 'track-card';
  card.id = `card_${track.id}`;

  const formatMinSec = (sec) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const dropBadgeHtml = (track.drop_anchor_mode && track.drop_time !== null && track.drop_time !== undefined)
    ? `<span class="badge-drop" onclick="seekTrackPosition('${track.id}', ${track.drop_time})" title="${escapeHtml(t('badgeDropTitle', { time: formatMinSec(track.drop_time) }))}">${escapeHtml(t('badgeDropLabel', { time: formatMinSec(track.drop_time), sec: track.drop_time.toFixed(2) }))}</span>`
    : '';

  let rbGridBadgeHtml = '';
  if (track.from_rekordbox_db) {
    const titleKey = track.has_pqtz ? 'badgeRbDbPqtzTitle' : 'badgeRbDbTitle';
    const labelKey = track.has_pqtz ? 'badgeRbDbPqtzLabel' : 'badgeRbDbLabel';
    rbGridBadgeHtml = `<span class="badge-rb-grid" title="${escapeHtml(t(titleKey))}">${escapeHtml(t(labelKey))}</span>`;
  } else if (track.from_rekordbox_xml) {
    rbGridBadgeHtml = `<span class="badge-rb-grid" title="${escapeHtml(t('badgeRbGridTitle'))}">${escapeHtml(t('badgeRbGridLabel'))}</span>`;
  }

  const existingCuesBadgeHtml = (track.from_rekordbox_db && ((track.existing_hot_cues || 0) > 0 || (track.existing_memory_cues || 0) > 0))
    ? `<span class="badge-existing-cues" title="${escapeHtml(t('badgeExistingCuesTitle'))}">${escapeHtml(t('badgeExistingCuesLabel', { hot: track.existing_hot_cues || 0, mem: track.existing_memory_cues || 0 }))}</span>`
    : '';

  card.innerHTML = `
    <div class="track-top-bar">
      <div class="track-info">
        <h4 class="track-title">${escapeHtml(track.title || track.file_name)}</h4>
        <div class="track-meta">
          <span>${escapeHtml(track.artist || 'Unknown Artist')}</span>
          <span class="badge-tag">${track.kind || 'MP3'}</span>
          <span>${track.bitrate} kbps</span>
          <span>${track.samplerate} Hz</span>
          <span>⏱ ${formatMinSec(track.duration)}</span>
          ${rbGridBadgeHtml}
          ${existingCuesBadgeHtml}
          ${dropBadgeHtml}
        </div>
      </div>
      <button class="track-btn-remove" title="${escapeHtml(t('btnRemoveTrackTitle'))}" onclick="removeTrack('${track.id}')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="icon-sm">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>

    <!-- Waveform with Markers -->
    <div class="waveform-container">
      <div class="waveform-canvas-wrapper" id="canvas_wrap_${track.id}">
        <canvas class="waveform-canvas" id="canvas_${track.id}"></canvas>
        <div class="playhead" id="playhead_${track.id}"></div>
      </div>
      <div class="waveform-controls">
        <div class="playback-controls">
          <button class="btn-play" id="btn_play_${track.id}" onclick="togglePlayTrack('${track.id}')">
            <svg viewBox="0 0 24 24" fill="currentColor" class="icon-sm" id="icon_play_${track.id}">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
          </button>
          <div class="time-display" id="time_${track.id}">
            0:00 / ${formatMinSec(track.duration)}
          </div>
        </div>
        <div class="track-meta">
          <span style="color: var(--accent-cyan)">${escapeHtml(t('trackCuesCount'))} <strong>${track.cue_points ? track.cue_points.length : 0}</strong></span>
          <span>${escapeHtml(t('trackStepLabel'))} <strong>${state.currentInterval} ${escapeHtml(t('trackBarsUnit'))}</strong></span>
        </div>
      </div>
    </div>

    <!-- Fine Tuning Parameters -->
    <div class="track-fine-tune">
      <div class="fine-tune-field">
        <label class="fine-tune-label">${escapeHtml(t('trackBpmLabel'))}</label>
        <div class="input-group">
          <input type="number" step="0.01" class="input-num" value="${track.bpm}" 
                 onchange="updateTrackBpm('${track.id}', this.value)">
          <button class="btn-nudge" title="${escapeHtml(t('btnHalfBpmTitle'))}" onclick="adjustBpm('${track.id}', 0.5)">/2</button>
          <button class="btn-nudge" title="${escapeHtml(t('btnDoubleBpmTitle'))}" onclick="adjustBpm('${track.id}', 2.0)">x2</button>
        </div>
      </div>

      <div class="fine-tune-field">
        <label class="fine-tune-label">${escapeHtml(t('trackOffsetLabel'))}</label>
        <div class="input-group">
          <input type="number" step="1" class="input-num" style="width: 68px;" value="${Math.round(track.first_beat_offset * 1000)}" 
                 onchange="updateTrackOffset('${track.id}', this.value / 1000)" title="${escapeHtml(t('inputOffsetTitle'))}">
          <button class="btn-nudge" title="${escapeHtml(t('btnNudgeBeatBackTitle'))}" onclick="nudgeBeats('${track.id}', -1)">${escapeHtml(t('btnNudgeBeatBack'))}</button>
          <button class="btn-nudge" title="${escapeHtml(t('btnNudgeBeatFwdTitle'))}" onclick="nudgeBeats('${track.id}', +1)">${escapeHtml(t('btnNudgeBeatFwd'))}</button>
          <button class="btn-nudge" title="${escapeHtml(t('btnNudgeHalfBackTitle'))}" onclick="nudgeBeats('${track.id}', -0.5)">-½</button>
          <button class="btn-nudge" title="${escapeHtml(t('btnNudgeHalfFwdTitle'))}" onclick="nudgeBeats('${track.id}', +0.5)">+½</button>
          <button class="btn-nudge" title="${escapeHtml(t('btnResetOffsetTitle'))}" onclick="updateTrackOffset('${track.id}', 0)">${escapeHtml(t('btnResetOffset'))}</button>
          <button class="btn-nudge" title="${escapeHtml(t('btnNudgeMsBackTitle'))}" onclick="nudgeOffset('${track.id}', -0.010)">-10ms</button>
          <button class="btn-nudge" title="${escapeHtml(t('btnNudgeMsFwdTitle'))}" onclick="nudgeOffset('${track.id}', +0.010)">+10ms</button>
        </div>
      </div>
    </div>

    <!-- Cue Points Chips List -->
    <div class="cue-chips-container">
      <div class="cue-chips-title">${escapeHtml(t('cueChipsTitle'))}</div>
      <div class="cue-chips-list">
        ${renderCueChips(track)}
      </div>
    </div>
  `;

  // Canvas Click Seeking
  setTimeout(() => {
    const wrap = card.querySelector(`#canvas_wrap_${track.id}`);
    if (wrap) {
      wrap.addEventListener('click', (e) => {
        const rect = wrap.getBoundingClientRect();
        const clickRatio = (e.clientX - rect.left) / rect.width;
        seekTrackPosition(track.id, clickRatio * track.duration);
      });
    }
  }, 50);

  return card;
}

function renderCueChips(track) {
  if (!track.cue_points || track.cue_points.length === 0) {
    return `<span style="font-size:0.75rem; color:var(--text-dim)">${escapeHtml(t('noCues'))}</span>`;
  }

  return track.cue_points.map(cue => {
    const rgb = cue.color ? `rgb(${cue.color.r}, ${cue.color.g}, ${cue.color.b})` : '#00bcd4';
    let badges = '';
    if (cue.is_hot_cue && cue.hot_cue_letter) {
      badges += `<span class="cue-chip-hot">[Hot ${cue.hot_cue_letter}]</span>`;
    }
    if (cue.is_memory_cue) {
      badges += `<span class="cue-chip-mem" style="font-size:0.7rem; color:var(--accent-orange); margin-right:4px;">[Mem]</span>`;
    }
    return `
      <div class="cue-chip" onclick="seekTrackPosition('${track.id}', ${cue.timestamp})" title="${escapeHtml(t('cueJumpTitle', { time: cue.time_formatted }))}">
        <span class="cue-color-dot" style="background: ${rgb}; box-shadow: 0 0 6px ${rgb}"></span>
        ${badges}
        <span class="cue-chip-name">${escapeHtml(cue.name)}</span>
        <span class="cue-chip-time">${cue.time_formatted}</span>
      </div>
    `;
  }).join('');
}


// -------------------------------------------------------------
// Waveform Drawing Engine
// -------------------------------------------------------------

function drawWaveform(track) {
  const canvas = document.getElementById(`canvas_${track.id}`);
  if (!canvas) return;

  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const width = rect.width || 800;
  const height = rect.height || 90;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, width, height);

  // 1. Draw Waveform Peaks
  const peaks = track.peaks || [];
  const numPeaks = peaks.length;
  const centerY = height / 2;

  const gradient = ctx.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, '#00d2ff');
  gradient.addColorStop(0.5, '#0088ff');
  gradient.addColorStop(1, '#00e676');

  ctx.fillStyle = gradient;

  if (numPeaks > 0) {
    const barWidth = Math.max(1, width / numPeaks);
    for (let i = 0; i < numPeaks; i++) {
      const peakVal = peaks[i];
      const barHeight = Math.max(2, peakVal * (height * 0.88));
      const x = i * (width / numPeaks);
      const y = centerY - barHeight / 2;
      ctx.fillRect(x, y, Math.max(1, barWidth - 0.5), barHeight);
    }
  }

  // 2. Draw Cue Markers
  const cues = track.cue_points || [];
  cues.forEach(cue => {
    if (track.duration <= 0) return;
    const xRatio = cue.timestamp / track.duration;
    if (xRatio < 0 || xRatio > 1) return;

    const x = xRatio * width;
    const rgb = cue.color ? `rgb(${cue.color.r}, ${cue.color.g}, ${cue.color.b})` : '#ff9100';

    // Vertical line
    ctx.strokeStyle = rgb;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 2]);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Cue Badge Tag at top
    ctx.fillStyle = rgb;
    let tagText = '◆';
    if (cue.is_hot_cue && cue.hot_cue_letter) {
      tagText = cue.hot_cue_letter;
    } else if (cue.is_memory_cue) {
      tagText = 'M';
    }
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    const textWidth = ctx.measureText(tagText).width;
    
    ctx.beginPath();
    ctx.roundRect(x - (textWidth + 6) / 2, 2, textWidth + 6, 14, 3);
    ctx.fill();

    ctx.fillStyle = '#000000';
    ctx.fillText(tagText, x - textWidth / 2, 12);
  });

  // 3. Draw First Drop Anchor Indicator (if Deep Drop-Anchored Mode was used)
  if (track.drop_anchor_mode && track.drop_time !== null && track.drop_time !== undefined && track.duration > 0) {
    const dropRatio = track.drop_time / track.duration;
    if (dropRatio >= 0 && dropRatio <= 1) {
      const dx = dropRatio * width;
      ctx.strokeStyle = '#ff3366';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dx, 0);
      ctx.lineTo(dx, height);
      ctx.stroke();

      const dropLabel = 'DROP';
      ctx.font = 'bold 8px "JetBrains Mono", monospace';
      const dw = ctx.measureText(dropLabel).width;
      ctx.fillStyle = '#ff3366';
      ctx.beginPath();
      ctx.roundRect(dx - (dw + 6) / 2, height - 15, dw + 6, 13, 3);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.fillText(dropLabel, dx - dw / 2, height - 6);
    }
  }
}


// -------------------------------------------------------------
// Audio Playback & Scrubber Controls
// -------------------------------------------------------------

function togglePlayTrack(trackId) {
  const track = state.tracks.find(t => t.id === trackId);
  if (!track) return;

  // If already playing this track, pause it
  if (state.activeTrackId === trackId && state.activeAudio) {
    if (state.activeAudio.paused) {
      state.activeAudio.play();
      updatePlayButton(trackId, true);
    } else {
      state.activeAudio.pause();
      updatePlayButton(trackId, false);
    }
    return;
  }

  // Stop previous track if any
  stopActiveAudio();

  // Create new Audio
  const audioUrl = `/api/audio-stream?path=${encodeURIComponent(track.file_path)}`;
  const audio = new Audio(audioUrl);
  state.activeAudio = audio;
  state.activeTrackId = trackId;

  audio.addEventListener('timeupdate', () => {
    updatePlaybackProgress(trackId, audio.currentTime, track.duration);
  });

  audio.addEventListener('ended', () => {
    updatePlayButton(trackId, false);
    resetPlayhead(trackId);
  });

  audio.play().then(() => {
    updatePlayButton(trackId, true);
  }).catch(err => {
    console.error('Audio playback error:', err);
  });
}

function stopActiveAudio() {
  if (state.activeAudio) {
    state.activeAudio.pause();
    state.activeAudio = null;
  }
  if (state.activeTrackId) {
    updatePlayButton(state.activeTrackId, false);
    state.activeTrackId = null;
  }
}

function seekTrackPosition(trackId, targetSeconds) {
  const track = state.tracks.find(t => t.id === trackId);
  if (!track) return;

  targetSeconds = Math.max(0, Math.min(track.duration, targetSeconds));

  if (state.activeTrackId === trackId && state.activeAudio) {
    state.activeAudio.currentTime = targetSeconds;
  } else {
    // If not already playing, start playing from this point
    togglePlayTrack(trackId);
    if (state.activeAudio) {
      state.activeAudio.currentTime = targetSeconds;
    }
  }

  updatePlaybackProgress(trackId, targetSeconds, track.duration);
}

function updatePlaybackProgress(trackId, currentSec, totalSec) {
  const playhead = document.getElementById(`playhead_${trackId}`);
  const timeDisplay = document.getElementById(`time_${trackId}`);
  
  if (playhead && totalSec > 0) {
    const ratio = (currentSec / totalSec) * 100;
    playhead.style.left = `${ratio}%`;
  }

  if (timeDisplay) {
    const formatMinSec = (sec) => {
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${s < 10 ? '0' : ''}${s}`;
    };
    timeDisplay.textContent = `${formatMinSec(currentSec)} / ${formatMinSec(totalSec)}`;
  }
}

function resetPlayhead(trackId) {
  const playhead = document.getElementById(`playhead_${trackId}`);
  if (playhead) playhead.style.left = '0%';
}

function updatePlayButton(trackId, isPlaying) {
  const btn = document.getElementById(`btn_play_${trackId}`);
  if (!btn) return;

  if (isPlaying) {
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="currentColor" class="icon-sm">
        <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
      </svg>
    `;
  } else {
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="currentColor" class="icon-sm">
        <polygon points="5 3 19 12 5 21 5 3"/>
      </svg>
    `;
  }
}


// -------------------------------------------------------------
// Track Adjustments (BPM & Offset Nudge)
// -------------------------------------------------------------

async function updateTrackBpm(trackId, newBpm) {
  const track = state.tracks.find(t => t.id === trackId);
  if (!track) return;
  const bpmVal = parseFloat(newBpm);
  if (bpmVal > 20 && bpmVal < 400) {
    track.bpm = bpmVal;
    await recalculateTrackCues(track);
    renderTracksList();
  }
}

async function adjustBpm(trackId, factor) {
  const track = state.tracks.find(t => t.id === trackId);
  if (!track) return;
  track.bpm = Math.round((track.bpm * factor) * 100) / 100;
  await recalculateTrackCues(track);
  renderTracksList();
}

async function updateTrackOffset(trackId, newOffsetSec) {
  const track = state.tracks.find(t => t.id === trackId);
  if (!track) return;
  track.first_beat_offset = Math.max(0, parseFloat(newOffsetSec));
  await recalculateTrackCues(track);
  renderTracksList();
}

async function nudgeOffset(trackId, deltaSec) {
  const track = state.tracks.find(t => t.id === trackId);
  if (!track) return;
  track.first_beat_offset = Math.max(0, Math.round((track.first_beat_offset + deltaSec) * 1000) / 1000);
  await recalculateTrackCues(track);
  renderTracksList();
}

async function nudgeBeats(trackId, deltaBeats) {
  const track = state.tracks.find(t => t.id === trackId);
  if (!track || !track.bpm) return;
  const beatSec = 60.0 / track.bpm;
  const deltaSec = deltaBeats * beatSec;
  track.first_beat_offset = Math.max(0, Math.round((track.first_beat_offset + deltaSec) * 1000) / 1000);
  await recalculateTrackCues(track);
  renderTracksList();
}

function removeTrack(trackId) {
  if (state.activeTrackId === trackId) {
    stopActiveAudio();
  }
  state.tracks = state.tracks.filter(t => t.id !== trackId);
  renderTracksList();
}


// -------------------------------------------------------------
// Rekordbox Direct Library Write (No Manual XML Import)
// -------------------------------------------------------------

function updateRbWriteSummary() {
  if (!rbWriteSummary) return;
  let hotTotal = 0;
  let memTotal = 0;
  state.tracks.forEach(tr => {
    (tr.cue_points || []).forEach(c => {
      if (c.is_hot_cue) hotTotal += 1;
      if (c.is_memory_cue) memTotal += 1;
    });
  });
  rbWriteSummary.textContent = t('rbWriteSummaryText', {
    tracks: state.tracks.length,
    hot: hotTotal,
    mem: memTotal
  });
}

async function openRekordboxWriteModal() {
  if (state.tracks.length === 0) {
    alert(t('alertExportNoTracks'));
    return;
  }
  if (!rbWriteModal) return;

  rbWriteModal.classList.remove('hidden');
  rbWriteResultBox.classList.add('hidden');
  rbWriteResultBox.innerHTML = '';
  btnCancelRbWriteModal.textContent = t('rbCancelBtn');
  btnConfirmRbWrite.textContent = t('rbWriteConfirmBtn');
  btnConfirmRbWrite.classList.remove('hidden');
  btnConfirmRbWrite.disabled = true;

  // Sync checkboxes from current export settings
  if (chkRbWriteHot) chkRbWriteHot.checked = Boolean(state.exportHotCues);
  if (chkRbWriteMem) chkRbWriteMem.checked = Boolean(state.exportMemoryCues);

  updateRbWriteSummary();
  await refreshRekordboxWriteStatus();
}

async function refreshRekordboxWriteStatus() {
  if (!rbWriteStatusBox) return;

  rbWriteStatusBox.className = 'rb-status-box';
  rbWriteStatusBox.textContent = t('rbWriteChecking');
  rbWriteRecheckRow.classList.add('hidden');
  rbWriteOptionsSection.classList.add('hidden');
  btnConfirmRbWrite.disabled = true;

  try {
    const res = await fetch('/api/rekordbox/status');
    const st = await res.json();

    if (!st.available || !st.db_found) {
      rbWriteStatusBox.className = 'rb-status-box error';
      rbWriteStatusBox.textContent = formatServerError({
        code: st.error_code || 'rbDbOpenFailed',
        params: { detail: st.detail || '' }
      });
      return;
    }

    if (st.rekordbox_running) {
      rbWriteStatusBox.className = 'rb-status-box warning';
      rbWriteStatusBox.textContent = t('rbWriteStatusRunning');
      rbWriteRecheckRow.classList.remove('hidden');
      rbWriteOptionsSection.classList.remove('hidden');
      btnConfirmRbWrite.disabled = true;
      return;
    }

    rbWriteStatusBox.className = 'rb-status-box success';
    rbWriteStatusBox.textContent = t('rbWriteStatusReady', { version: st.version || 'Rekordbox 6/7' });
    rbWriteOptionsSection.classList.remove('hidden');
    btnConfirmRbWrite.disabled = false;
  } catch (err) {
    rbWriteStatusBox.className = 'rb-status-box error';
    rbWriteStatusBox.textContent = t('alertConnectionFailed');
  }
}

async function executeRekordboxDirectWrite() {
  const writeHot = Boolean(chkRbWriteHot && chkRbWriteHot.checked);
  const writeMem = Boolean(chkRbWriteMem && chkRbWriteMem.checked);

  if (!writeHot && !writeMem) {
    alert(t('rbWriteNeedType'));
    return;
  }

  const modeRadio = document.querySelector('input[name="rbWriteMode"]:checked');
  const existingMode = modeRadio ? modeRadio.value : 'skip';

  if (existingMode === 'replace') {
    if (!confirm(t('rbWriteConfirmReplace'))) {
      return;
    }
  }

  btnConfirmRbWrite.disabled = true;
  btnConfirmRbWrite.textContent = t('rbWriteWritingBtn');
  rbWriteResultBox.classList.add('hidden');

  try {
    // Strip heavy waveform peak arrays before sending payload
    const payloadTracks = state.tracks.map(tr => ({
      rb_content_id: tr.rb_content_id || null,
      file_path: tr.file_path || '',
      file_name: tr.file_name || '',
      title: tr.title || '',
      cue_points: tr.cue_points || []
    }));

    const res = await fetch('/api/rekordbox/write-cues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tracks: payloadTracks,
        write_hot_cues: writeHot,
        write_memory_cues: writeMem,
        existing_mode: existingMode,
        create_backup: true
      })
    });

    if (!res.ok) {
      let msg = t('errServerHttp', { status: res.status });
      let errCode = '';
      try {
        const errData = await res.json();
        if (errData.detail) {
          errCode = errData.detail.code || '';
          msg = formatServerError(errData.detail);
        }
      } catch (_) {}

      if (errCode === 'rbIsRunning') {
        rbWriteStatusBox.className = 'rb-status-box warning';
        rbWriteStatusBox.textContent = msg;
        rbWriteRecheckRow.classList.remove('hidden');
        btnConfirmRbWrite.textContent = t('rbWriteConfirmBtn');
        btnConfirmRbWrite.disabled = true;
      } else {
        rbWriteStatusBox.className = 'rb-status-box error';
        rbWriteStatusBox.textContent = msg;
        btnConfirmRbWrite.textContent = t('rbWriteConfirmBtn');
        btnConfirmRbWrite.disabled = false;
      }
      return;
    }

    const result = await res.json();

    // Update existing cue badges on track cards
    if (result.updated_track_stats) {
      let changedAny = false;
      state.tracks.forEach(tr => {
        if (tr.rb_content_id && result.updated_track_stats[tr.rb_content_id]) {
          const st = result.updated_track_stats[tr.rb_content_id];
          tr.existing_hot_cues = st.existing_hot_cues;
          tr.existing_memory_cues = st.existing_memory_cues;
          changedAny = true;
        }
      });
      if (changedAny) {
        renderTracksList();
      }
    }

    const heading = (result.tracks_updated > 0 || result.cues_written > 0)
      ? t('rbWriteResultTitle')
      : t('rbWriteResultNoChanges');

    const pills = [
      `<span class="rb-write-stat-pill">${escapeHtml(t('rbWriteStatUpdated', { count: result.tracks_updated || 0 }))}</span>`,
      `<span class="rb-write-stat-pill">${escapeHtml(t('rbWriteStatWritten', { count: result.cues_written || 0 }))}</span>`
    ];
    if (result.cues_removed > 0) {
      pills.push(`<span class="rb-write-stat-pill">${escapeHtml(t('rbWriteStatRemoved', { count: result.cues_removed }))}</span>`);
    }
    if (result.skipped_existing > 0) {
      pills.push(`<span class="rb-write-stat-pill">${escapeHtml(t('rbWriteStatSkipped', { count: result.skipped_existing }))}</span>`);
    }
    if (result.not_found > 0) {
      pills.push(`<span class="rb-write-stat-pill">${escapeHtml(t('rbWriteStatNotFound', { count: result.not_found }))}</span>`);
    }

    const backupHtml = result.backup_path
      ? `<div><strong>${escapeHtml(t('rbWriteBackupSaved'))}</strong><div class="rb-backup-path">${escapeHtml(result.backup_path)}</div></div>`
      : '';

    const notFoundHtml = (result.not_found > 0 && result.not_found_tracks && result.not_found_tracks.length > 0)
      ? `<div style="color:#ffd08a;font-size:0.8rem;">${escapeHtml(t('rbWriteNotFoundHint', { names: result.not_found_tracks.join(', ') }))}</div>`
      : '';

    const tipHtml = result.tracks_updated > 0
      ? `<div style="font-weight:600;color:#fff;">${escapeHtml(t('rbWriteOpenTip'))}</div>`
      : '';

    rbWriteResultBox.innerHTML = `
      <h4>✓ ${escapeHtml(heading)}</h4>
      <div class="rb-write-stats">${pills.join('')}</div>
      ${backupHtml}
      ${notFoundHtml}
      ${tipHtml}
    `;
    rbWriteResultBox.classList.remove('hidden');
    rbWriteOptionsSection.classList.add('hidden');
    btnConfirmRbWrite.classList.add('hidden');
    btnCancelRbWriteModal.textContent = t('rbWriteDoneBtn');
  } catch (err) {
    rbWriteStatusBox.className = 'rb-status-box error';
    rbWriteStatusBox.textContent = t('alertConnectionFailed');
    btnConfirmRbWrite.textContent = t('rbWriteConfirmBtn');
    btnConfirmRbWrite.disabled = false;
  }
}


// -------------------------------------------------------------
// Rekordbox XML Export
// -------------------------------------------------------------

async function handleExportXml() {
  if (state.tracks.length === 0) {
    alert(t('alertExportNoTracks'));
    return;
  }

  if (!state.exportBeatgrid && !state.exportBpm && !state.exportHotCues && !state.exportMemoryCues) {
    alert(t('alertExportNoOptions'));
    return;
  }

  try {
    const res = await fetch('/api/export-xml', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tracks: state.tracks,
        playlist_name: state.exportPlaylistName || 'Auto Cues',
        export_beatgrid: state.exportBeatgrid,
        export_bpm: state.exportBpm,
        export_hot_cues: state.exportHotCues,
        export_memory_cues: state.exportMemoryCues
      })
    });

    if (!res.ok) {
      throw new Error('Export failed');
    }

    // Trigger file download
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rekordbox_auto_cues.xml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    // Open Guide modal to remind user how to import
    guideModal.classList.remove('hidden');
  } catch (err) {
    alert(t('alertExportError') + err.message);
  }
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

