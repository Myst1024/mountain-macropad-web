import {
  MACROPAD_KEYS,
  MODIFIERS,
  KEYBOARD_KEYS,
  MEDIA_KEYS,
  MOUSE_KEYS,
  PROFILE_KEYS,
  SYSTEM_KEYS,
  DOM_CODE_TO_KEY,
  formatShortcutLabel,
} from './keycodes.js';

import {
  MacroPadDevice,
  KEY_COUNT,
  PROFILE_COUNT,
  MENU_INDEX,
} from './protocol.js';

const STORAGE_KEY = 'mountain_macropad_web_state_v1';

const SWATCHES = [
  '#FF2E4C', '#FF7A00', '#FFD600', '#22C55E',
  '#06B6D4', '#00A8FF', '#6366F1', '#C026D3',
  '#FF66B2', '#FFFFFF', '#94A3B8', '#38BDF8',
  '#4ADE80', '#FACC15', '#FB923C', '#000000',
];

function createDefaultProfile() {
  return {
    brightness: 100,
    colors: Array.from({ length: KEY_COUNT }, () => ({ r: 0, g: 168, b: 255 })),
    // Local label cache (hardware does not expose a simple key-label readback command)
    bindings: Array.from({ length: KEY_COUNT }, () => null),
  };
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.profiles) || parsed.profiles.length !== PROFILE_COUNT) {
      throw new Error('invalid');
    }
    return parsed;
  } catch {
    return {
      activeProfile: 0,
      profiles: Array.from({ length: PROFILE_COUNT }, createDefaultProfile),
    };
  }
}

function rgbToHex({ r, g, b }) {
  const h = (n) => Math.max(0, Math.min(255, n | 0)).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
}

function hexToRgb(hex) {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

// App State
const state = loadSavedState();
let selectedIndices = new Set([0]);
let primaryIndex = 0;
let selectedMods = 0;
let selectedKeyCode = 31; // 'A'
let capturingKey = false;
let isDirty = false;
let toastTimer = null;

// DOM Refs
const el = {
  statusPill: document.getElementById('statusPill'),
  statusText: document.getElementById('statusText'),
  fwBadge: document.getElementById('fwBadge'),
  btnConnect: document.getElementById('btnConnect'),
  btnSaveFlash: document.getElementById('btnSaveFlash'),
  browserWarning: document.getElementById('browserWarning'),
  tipBanner: document.getElementById('tipBanner'),
  btnDismissTip: document.getElementById('btnDismissTip'),
  profileTabs: document.querySelectorAll('.profile-tab'),
  btnReadColors: document.getElementById('btnReadColors'),
  btnExport: document.getElementById('btnExport'),
  inputImport: document.getElementById('inputImport'),
  btnResetKeys: document.getElementById('btnResetKeys'),
  btnSelectAll: document.getElementById('btnSelectAll'),
  btnSelectSingle: document.getElementById('btnSelectSingle'),
  keyGrid: document.getElementById('keyGrid'),
  dirtyBadge: document.getElementById('dirtyBadge'),
  keyMapTargetDesc: document.getElementById('keyMapTargetDesc'),
  currentBindingPill: document.getElementById('currentBindingPill'),
  catTabs: document.querySelectorAll('.cat-tab'),
  catPanels: document.querySelectorAll('.cat-panel'),
  btnCaptureKey: document.getElementById('btnCaptureKey'),
  modPills: document.querySelectorAll('.mod-pill'),
  selectKey: document.getElementById('selectKey'),
  btnApplyKey: document.getElementById('btnApplyKey'),
  keyApplyPreview: document.getElementById('keyApplyPreview'),
  rgbTargetDesc: document.getElementById('rgbTargetDesc'),
  rgbHexBadge: document.getElementById('rgbHexBadge'),
  colorPicker: document.getElementById('colorPicker'),
  colorHex: document.getElementById('colorHex'),
  btnKeyOff: document.getElementById('btnKeyOff'),
  swatchRow: document.getElementById('swatchRow'),
  brightnessSlider: document.getElementById('brightnessSlider'),
  brightnessVal: document.getElementById('brightnessVal'),
  btnApplyRgb: document.getElementById('btnApplyRgb'),
  btnApplyRgbAll: document.getElementById('btnApplyRgbAll'),
  btnClearLog: document.getElementById('btnClearLog'),
  logOutput: document.getElementById('logOutput'),
  toast: document.getElementById('toast'),
};

function currentProfile() {
  return state.profiles[state.activeProfile];
}

function persistLocalState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota issues
  }
}

function showToast(msg, kind = 'info') {
  el.toast.textContent = msg;
  el.toast.className = `toast ${kind}`;
  el.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.hidden = true;
  }, 3200);
}

function appendLog(kind, message) {
  const ts = new Date().toLocaleTimeString('en-US', { hour12: false });
  const div = document.createElement('div');
  div.className = `log-line log-${kind}`;
  div.textContent = `[${ts}] [${kind.toUpperCase()}] ${message}`;
  el.logOutput.appendChild(div);
  while (el.logOutput.children.length > 200) {
    el.logOutput.removeChild(el.logOutput.firstChild);
  }
  el.logOutput.scrollTop = el.logOutput.scrollHeight;
}

function setDirty(dirty) {
  isDirty = dirty;
  el.dirtyBadge.hidden = !dirty;
  el.btnSaveFlash.classList.toggle('has-dirty', dirty && pad.isConnected);
}

const pad = new MacroPadDevice(appendLog, () => {
  updateConnectionUI();
  showToast('MacroPad disconnected', 'error');
});

function updateConnectionUI() {
  const connected = pad.isConnected;
  el.statusPill.classList.toggle('connected', connected);
  el.statusPill.classList.toggle('disconnected', !connected);
  el.statusText.textContent = connected ? 'Connected' : 'Disconnected';
  el.btnConnect.textContent = connected ? 'Disconnect' : 'Connect MacroPad';
  if (!connected) {
    el.fwBadge.hidden = true;
  }

  const hwButtons = [
    el.btnSaveFlash,
    el.btnReadColors,
    el.btnResetKeys,
    el.btnApplyKey,
    el.btnApplyRgb,
    el.btnApplyRgbAll,
  ];
  for (const b of hwButtons) {
    b.disabled = !connected;
  }
  document.querySelectorAll('.quick-btn').forEach((b) => {
    b.disabled = !connected;
  });
  el.btnSaveFlash.classList.toggle('has-dirty', isDirty && connected);
}

function renderKeyGrid() {
  const prof = currentProfile();
  el.keyGrid.innerHTML = '';

  for (const key of MACROPAD_KEYS) {
    const color = prof.colors[key.index] || { r: 0, g: 0, b: 0 };
    const hex = rgbToHex(color);
    const isOff = color.r === 0 && color.g === 0 && color.b === 0;
    const binding = prof.bindings[key.index];

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'keycap';
    if (selectedIndices.has(key.index)) btn.classList.add('selected');
    if (isOff) btn.classList.add('led-off');
    btn.style.setProperty('--rgb', isOff ? '#334155' : hex);
    btn.dataset.index = String(key.index);

    btn.innerHTML = `
      <span class="keycap-top">
        <span class="keycap-name">${key.label}</span>
        <span class="keycap-swatch" title="${hex}"></span>
      </span>
      <span class="keycap-binding ${binding ? '' : 'empty'}">
        ${binding ? escapeHtml(binding.label) : 'Not set'}
      </span>
    `;

    btn.addEventListener('click', (e) => handleKeyClick(key.index, e));
    el.keyGrid.appendChild(btn);
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function handleKeyClick(index, event) {
  if (event.ctrlKey || event.metaKey) {
    if (selectedIndices.has(index) && selectedIndices.size > 1) {
      selectedIndices.delete(index);
      if (primaryIndex === index) {
        primaryIndex = Array.from(selectedIndices)[0];
      }
    } else {
      selectedIndices.add(index);
      primaryIndex = index;
    }
  } else if (event.shiftKey) {
    const start = Math.min(primaryIndex, index);
    const end = Math.max(primaryIndex, index);
    for (let i = start; i <= end; i++) selectedIndices.add(i);
    primaryIndex = index;
  } else {
    selectedIndices = new Set([index]);
    primaryIndex = index;
  }
  syncInspectorToSelection();
  renderKeyGrid();
}

function syncInspectorToSelection() {
  const prof = currentProfile();
  const key = MACROPAD_KEYS[primaryIndex];
  const binding = prof.bindings[primaryIndex];

  // Key mapping target
  el.keyMapTargetDesc.innerHTML = `Editing <strong>${key.label}</strong> (Hardware ID ${key.dllKeyId})`;
  el.currentBindingPill.textContent = binding ? binding.label : 'Unassigned';

  if (binding && (binding.kind === 'key' || binding.kind === 'shortcut')) {
    if (KEYBOARD_KEYS.some((k) => k.code === binding.code)) {
      selectedKeyCode = binding.code;
      el.selectKey.value = String(selectedKeyCode);
      selectedMods = binding.mods || 0;
      renderModPills();
    }
  }
  updateKeyPreview();

  // RGB target
  const count = selectedIndices.size;
  if (count === 1) {
    el.rgbTargetDesc.innerHTML = `Painting <strong>${key.label}</strong>`;
  } else if (count === KEY_COUNT) {
    el.rgbTargetDesc.innerHTML = `Painting <strong>All 12 Keys</strong>`;
  } else {
    const names = Array.from(selectedIndices)
      .sort((a, b) => a - b)
      .map((i) => MACROPAD_KEYS[i].label)
      .join(', ');
    el.rgbTargetDesc.innerHTML = `Painting <strong>${count} keys</strong> (${names})`;
  }

  const c = prof.colors[primaryIndex] || { r: 0, g: 0, b: 0 };
  const hex = rgbToHex(c);
  el.colorPicker.value = hex.toLowerCase();
  el.colorHex.value = hex;
  el.rgbHexBadge.textContent = hex;

  el.brightnessSlider.value = String(prof.brightness);
  el.brightnessVal.textContent = `${prof.brightness}%`;
}

function renderModPills() {
  el.modPills.forEach((p) => {
    const bit = Number(p.dataset.mod);
    p.classList.toggle('active', Boolean(selectedMods & bit));
  });
}

function updateKeyPreview() {
  const label = formatShortcutLabel(selectedKeyCode, selectedMods);
  el.keyApplyPreview.textContent = `Will send: ${label}`;
}

function populateKeyDropdown() {
  const groups = new Map();
  for (const k of KEYBOARD_KEYS) {
    if (!groups.has(k.group)) groups.set(k.group, []);
    groups.get(k.group).push(k);
  }
  el.selectKey.innerHTML = '';
  for (const [groupName, items] of groups.entries()) {
    const optgroup = document.createElement('optgroup');
    optgroup.label = groupName;
    for (const item of items) {
      const opt = document.createElement('option');
      opt.value = String(item.code);
      opt.textContent = item.name;
      optgroup.appendChild(opt);
    }
    el.selectKey.appendChild(optgroup);
  }
  el.selectKey.value = String(selectedKeyCode);
}

function populateQuickPanels() {
  const buildGrid = (containerId, items, onPick) => {
    const grid = document.getElementById(containerId);
    grid.innerHTML = '';
    for (const item of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quick-btn';
      btn.textContent = item.name;
      btn.disabled = !pad.isConnected;
      btn.addEventListener('click', () => onPick(item));
      grid.appendChild(btn);
    }
  };

  const fkeys = KEYBOARD_KEYS.filter((k) => k.group === 'Extended F-Keys').map((k) => ({
    name: k.name,
    short: k.name,
    code: k.code,
    kind: 'key',
  }));

  buildGrid('grid-fkeys', fkeys, (item) => applyBindingToPrimary({ kind: 'key', code: item.code, mods: 0, label: item.short }));
  buildGrid('grid-media', MEDIA_KEYS, (item) => applyBindingToPrimary({ kind: 'key', code: item.code, mods: 0, label: item.short }));
  buildGrid('grid-mouse', MOUSE_KEYS, (item) => applyBindingToPrimary({ kind: 'key', code: item.code, mods: 0, label: item.short }));
  buildGrid('grid-profile', PROFILE_KEYS, (item) => applyBindingToPrimary({ kind: 'key', code: item.code, mods: 0, label: item.short }));
  buildGrid('grid-system', SYSTEM_KEYS, (item) =>
    applyBindingToPrimary({
      kind: item.kind || 'key',
      code: item.code,
      mods: item.mods || 0,
      label: item.short,
    })
  );
}

function populateSwatches() {
  el.swatchRow.innerHTML = '';
  for (const hex of SWATCHES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch';
    btn.style.background = hex;
    btn.title = hex === '#000000' ? 'Off (#000000)' : hex;
    btn.addEventListener('click', () => {
      setPickedHex(hex);
      if (pad.isConnected) {
        applyRgbToIndices(selectedIndices);
      }
    });
    el.swatchRow.appendChild(btn);
  }
}

function setPickedHex(hex) {
  const upper = hex.toUpperCase();
  el.colorPicker.value = upper.toLowerCase();
  el.colorHex.value = upper;
  el.rgbHexBadge.textContent = upper;
}

// Hardware Operations

async function handleConnectToggle() {
  if (pad.isConnected) {
    await pad.disconnect();
    updateConnectionUI();
    return;
  }
  try {
    const ok = await pad.connect();
    if (!ok) return;
    await syncFromDevice();
    updateConnectionUI();
    showToast('Connected to Mountain MacroPad', 'success');
  } catch (err) {
    appendLog('err', err.message);
    showToast(err.message, 'error');
  }
}

async function syncFromDevice() {
  try {
    const info = await pad.getFWInfo();
    el.fwBadge.textContent = `FW v${info.fwVersion}`;
    el.fwBadge.hidden = false;
    appendLog('info', `FW v${info.fwVersion} | Profiles=${info.profileCount} | ActiveProfile=${info.currentProfileIndex + 1} | MenuIndex=${info.effectMenuIndex}`);

    if (info.currentProfileIndex >= 0 && info.currentProfileIndex < PROFILE_COUNT) {
      state.activeProfile = info.currentProfileIndex;
      renderProfileTabs();
    }
    await readColorsFromDevice(state.activeProfile);
  } catch (err) {
    appendLog('warn', `Initial device read partial: ${err.message}`);
  }
}

async function readColorsFromDevice(profileIdx) {
  if (!pad.isConnected) return;
  try {
    const colors = await pad.getCustomizeStatic(profileIdx);
    state.profiles[profileIdx].colors = colors;
    persistLocalState();
    renderKeyGrid();
    syncInspectorToSelection();
    appendLog('info', `Loaded per-key RGB for Profile ${profileIdx + 1}`);
  } catch (err) {
    appendLog('warn', `Could not read RGB for Profile ${profileIdx + 1}: ${err.message}`);
  }
}

async function handleSwitchProfile(profileIdx) {
  if (profileIdx === state.activeProfile && !pad.isConnected) return;
  state.activeProfile = profileIdx;
  renderProfileTabs();
  renderKeyGrid();
  syncInspectorToSelection();
  persistLocalState();

  if (!pad.isConnected) return;
  try {
    await pad.switchProfile(profileIdx, MENU_INDEX.CUSTOM);
    await readColorsFromDevice(profileIdx);
    setDirty(false);
    showToast(`Switched to Profile ${profileIdx + 1}`, 'success');
  } catch (err) {
    appendLog('err', `Switch profile failed: ${err.message}`);
    showToast(`Switch profile failed: ${err.message}`, 'error');
  }
}

async function applyBindingToPrimary(binding) {
  if (!pad.isConnected) {
    showToast('Connect MacroPad first', 'error');
    return;
  }
  const key = MACROPAD_KEYS[primaryIndex];
  try {
    if (binding.kind === 'shortcut' && binding.mods > 0) {
      await pad.changeShortcutKey(key.dllKeyId, binding.code, binding.mods);
    } else {
      await pad.changeKey(key.dllKeyId, binding.code);
    }
    currentProfile().bindings[primaryIndex] = binding;
    persistLocalState();
    setDirty(true);
    renderKeyGrid();
    syncInspectorToSelection();
    showToast(`${key.label} → ${binding.label}`, 'success');
  } catch (err) {
    appendLog('err', `Key map failed: ${err.message}`);
    showToast(`Key map failed: ${err.message}`, 'error');
  }
}

async function applyRgbToIndices(indicesSet) {
  const rgb = hexToRgb(el.colorHex.value);
  if (!rgb) {
    showToast('Invalid hex color (use #RRGGBB)', 'error');
    return;
  }
  const prof = currentProfile();
  for (const idx of indicesSet) {
    prof.colors[idx] = { ...rgb };
  }
  persistLocalState();
  renderKeyGrid();
  syncInspectorToSelection();

  if (!pad.isConnected) return;
  try {
    await pad.applyPerKeyStaticColors(prof.colors, prof.brightness);
    setDirty(true);
  } catch (err) {
    appendLog('err', `RGB update failed: ${err.message}`);
    showToast(`RGB update failed: ${err.message}`, 'error');
  }
}

let brightnessDebounce = null;
function handleBrightnessInput() {
  const val = Number(el.brightnessSlider.value);
  currentProfile().brightness = val;
  el.brightnessVal.textContent = `${val}%`;
  persistLocalState();

  if (!pad.isConnected) return;
  clearTimeout(brightnessDebounce);
  brightnessDebounce = setTimeout(async () => {
    try {
      await pad.switchToCustomizeEffect(val);
      setDirty(true);
    } catch (err) {
      appendLog('err', `Brightness update failed: ${err.message}`);
    }
  }, 120);
}

async function handleSaveFlash() {
  if (!pad.isConnected) return;
  try {
    el.btnSaveFlash.disabled = true;
    await pad.saveFlash(MENU_INDEX.CUSTOM);
    setDirty(false);
    showToast(`Saved Profile ${state.activeProfile + 1} to onboard flash`, 'success');
  } catch (err) {
    appendLog('err', `Save flash failed: ${err.message}`);
    showToast(`Save flash failed: ${err.message}`, 'error');
  } finally {
    el.btnSaveFlash.disabled = !pad.isConnected;
  }
}

async function handleResetKeys() {
  if (!pad.isConnected) return;
  if (!confirm(`Reset all key bindings on Profile ${state.activeProfile + 1} to factory defaults?`)) {
    return;
  }
  try {
    await pad.resetKeys();
    currentProfile().bindings = Array.from({ length: KEY_COUNT }, () => null);
    persistLocalState();
    renderKeyGrid();
    syncInspectorToSelection();
    showToast('Keys reset to factory defaults', 'success');
  } catch (err) {
    appendLog('err', `Reset keys failed: ${err.message}`);
    showToast(`Reset keys failed: ${err.message}`, 'error');
  }
}

function renderProfileTabs() {
  el.profileTabs.forEach((tab) => {
    tab.classList.toggle('active', Number(tab.dataset.profile) === state.activeProfile);
  });
}

// Export / Import JSON
function handleExport() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mountain-macropad-profiles.json`;
  a.click();
  URL.revokeObjectURL(url);
}

async function handleImport(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!Array.isArray(parsed.profiles) || parsed.profiles.length !== PROFILE_COUNT) {
      throw new Error('Invalid profile backup format.');
    }
    state.profiles = parsed.profiles;
    state.activeProfile = Math.min(PROFILE_COUNT - 1, Math.max(0, parsed.activeProfile || 0));
    persistLocalState();
    renderProfileTabs();
    renderKeyGrid();
    syncInspectorToSelection();
    showToast('Imported JSON backup. Connect & apply/save to push to hardware.', 'success');
  } catch (err) {
    showToast(`Import failed: ${err.message}`, 'error');
  } finally {
    event.target.value = '';
  }
}

// Key Capture Listener
function stopCapture() {
  capturingKey = false;
  el.btnCaptureKey.classList.remove('listening');
  el.btnCaptureKey.textContent = 'Click here, then press any key or shortcut on your keyboard...';
}

window.addEventListener('keydown', (e) => {
  if (!capturingKey) return;
  e.preventDefault();
  e.stopPropagation();

  // Ignore pure modifier presses until a main key is pressed (unless user wants standalone modifier from dropdown)
  if (['ControlLeft', 'ControlRight', 'ShiftLeft', 'ShiftRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight'].includes(e.code)) {
    return;
  }

  const mapped = DOM_CODE_TO_KEY.get(e.code);
  if (!mapped) {
    showToast(`Unrecognized key (${e.code}) — pick it from the dropdown instead.`, 'error');
    stopCapture();
    return;
  }

  let mods = 0;
  if (e.ctrlKey) mods |= MODIFIERS.CTRL;
  if (e.shiftKey) mods |= MODIFIERS.SHIFT;
  if (e.altKey) mods |= MODIFIERS.ALT;
  if (e.metaKey) mods |= MODIFIERS.WIN;

  selectedKeyCode = mapped.code;
  selectedMods = mods;
  el.selectKey.value = String(selectedKeyCode);
  renderModPills();
  updateKeyPreview();
  stopCapture();
});

// Wire up events
function init() {
  if (!MacroPadDevice.isSupported()) {
    el.browserWarning.hidden = false;
    el.btnConnect.disabled = true;
  }

  populateKeyDropdown();
  populateQuickPanels();
  populateSwatches();
  renderProfileTabs();
  renderKeyGrid();
  syncInspectorToSelection();
  updateConnectionUI();

  el.btnConnect.addEventListener('click', handleConnectToggle);
  el.btnSaveFlash.addEventListener('click', handleSaveFlash);
  el.btnReadColors.addEventListener('click', () => readColorsFromDevice(state.activeProfile));
  el.btnResetKeys.addEventListener('click', handleResetKeys);
  el.btnExport.addEventListener('click', handleExport);
  el.inputImport.addEventListener('change', handleImport);
  el.btnDismissTip.addEventListener('click', () => { el.tipBanner.hidden = true; });

  el.profileTabs.forEach((tab) => {
    tab.addEventListener('click', () => handleSwitchProfile(Number(tab.dataset.profile)));
  });

  el.btnSelectAll.addEventListener('click', () => {
    selectedIndices = new Set(MACROPAD_KEYS.map((k) => k.index));
    renderKeyGrid();
    syncInspectorToSelection();
  });

  el.btnSelectSingle.addEventListener('click', () => {
    selectedIndices = new Set([primaryIndex]);
    renderKeyGrid();
    syncInspectorToSelection();
  });

  el.catTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      stopCapture();
      const cat = tab.dataset.cat;
      el.catTabs.forEach((t) => t.classList.toggle('active', t === tab));
      el.catPanels.forEach((p) => { p.hidden = p.id !== `panel-${cat}`; });
    });
  });

  el.btnCaptureKey.addEventListener('click', () => {
    if (capturingKey) {
      stopCapture();
    } else {
      capturingKey = true;
      el.btnCaptureKey.classList.add('listening');
      el.btnCaptureKey.textContent = 'Listening... press any key (with optional Ctrl/Shift/Alt/Win)';
    }
  });

  el.modPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const bit = Number(pill.dataset.mod);
      selectedMods ^= bit;
      renderModPills();
      updateKeyPreview();
    });
  });

  el.selectKey.addEventListener('change', () => {
    selectedKeyCode = Number(el.selectKey.value);
    updateKeyPreview();
  });

  el.btnApplyKey.addEventListener('click', () => {
    const label = formatShortcutLabel(selectedKeyCode, selectedMods);
    applyBindingToPrimary({
      kind: selectedMods > 0 ? 'shortcut' : 'key',
      code: selectedKeyCode,
      mods: selectedMods,
      label,
    });
  });

  el.colorPicker.addEventListener('input', () => {
    setPickedHex(el.colorPicker.value);
  });

  el.colorHex.addEventListener('input', () => {
    const rgb = hexToRgb(el.colorHex.value);
    if (rgb) {
      const hex = rgbToHex(rgb);
      el.colorPicker.value = hex.toLowerCase();
      el.rgbHexBadge.textContent = hex;
    }
  });

  el.btnKeyOff.addEventListener('click', () => {
    setPickedHex('#000000');
    if (pad.isConnected) {
      applyRgbToIndices(selectedIndices);
    }
  });

  el.brightnessSlider.addEventListener('input', handleBrightnessInput);

  el.btnApplyRgb.addEventListener('click', () => applyRgbToIndices(selectedIndices));
  el.btnApplyRgbAll.addEventListener('click', () =>
    applyRgbToIndices(new Set(MACROPAD_KEYS.map((k) => k.index)))
  );

  el.btnClearLog.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    el.logOutput.innerHTML = '';
  });

  // Try silent reconnect if the user previously granted WebHID permission
  pad.tryReconnectAuthorized().then(async (ok) => {
    if (ok) {
      await syncFromDevice();
      updateConnectionUI();
    }
  });
}

init();
