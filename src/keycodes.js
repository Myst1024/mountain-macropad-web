// Mountain MacroPad (VID 0x3282, PID 0x0008) key matrix & target keycodes
// Extracted directly from Mountain Base Camp (BaseCamp.Service.exe & MacroPadSDK.dll)

export const MACROPAD_KEYS = [
  // Row 1 (top, left to right)
  { index: 0,  label: 'M1',  dllKeyId: 170, row: 0, col: 0 },
  { index: 1,  label: 'M2',  dllKeyId: 171, row: 0, col: 1 },
  { index: 2,  label: 'M3',  dllKeyId: 172, row: 0, col: 2 },
  { index: 3,  label: 'M4',  dllKeyId: 173, row: 0, col: 3 },
  { index: 4,  label: 'M5',  dllKeyId: 174, row: 0, col: 4 },
  { index: 5,  label: 'M6',  dllKeyId: 175, row: 0, col: 5 },
  // Row 2 (bottom, left to right)
  { index: 6,  label: 'M7',  dllKeyId: 176, row: 1, col: 0 },
  { index: 7,  label: 'M8',  dllKeyId: 177, row: 1, col: 1 },
  { index: 8,  label: 'M9',  dllKeyId: 178, row: 1, col: 2 },
  { index: 9,  label: 'M10', dllKeyId: 179, row: 1, col: 3 },
  { index: 10, label: 'M11', dllKeyId: 220, row: 1, col: 4 },
  { index: 11, label: 'M12', dllKeyId: 221, row: 1, col: 5 },
];

// Modifier bitmask for ChangeShortcutKey (buf[5])
export const MODIFIERS = {
  CTRL:  0x01,
  SHIFT: 0x02,
  ALT:   0x04,
  WIN:   0x08,
};

// Keyboard keys: code = Mountain DLLKeyId (used as iTarget in ChangeKey / ChangeShortcutKey)
// domCode = KeyboardEvent.code for live key capture
export const KEYBOARD_KEYS = [
  // Letters
  { name: 'A', code: 31, domCode: 'KeyA', group: 'Letters' },
  { name: 'B', code: 50, domCode: 'KeyB', group: 'Letters' },
  { name: 'C', code: 48, domCode: 'KeyC', group: 'Letters' },
  { name: 'D', code: 33, domCode: 'KeyD', group: 'Letters' },
  { name: 'E', code: 19, domCode: 'KeyE', group: 'Letters' },
  { name: 'F', code: 34, domCode: 'KeyF', group: 'Letters' },
  { name: 'G', code: 35, domCode: 'KeyG', group: 'Letters' },
  { name: 'H', code: 36, domCode: 'KeyH', group: 'Letters' },
  { name: 'I', code: 24, domCode: 'KeyI', group: 'Letters' },
  { name: 'J', code: 37, domCode: 'KeyJ', group: 'Letters' },
  { name: 'K', code: 38, domCode: 'KeyK', group: 'Letters' },
  { name: 'L', code: 39, domCode: 'KeyL', group: 'Letters' },
  { name: 'M', code: 52, domCode: 'KeyM', group: 'Letters' },
  { name: 'N', code: 51, domCode: 'KeyN', group: 'Letters' },
  { name: 'O', code: 25, domCode: 'KeyO', group: 'Letters' },
  { name: 'P', code: 26, domCode: 'KeyP', group: 'Letters' },
  { name: 'Q', code: 17, domCode: 'KeyQ', group: 'Letters' },
  { name: 'R', code: 20, domCode: 'KeyR', group: 'Letters' },
  { name: 'S', code: 32, domCode: 'KeyS', group: 'Letters' },
  { name: 'T', code: 21, domCode: 'KeyT', group: 'Letters' },
  { name: 'U', code: 23, domCode: 'KeyU', group: 'Letters' },
  { name: 'V', code: 49, domCode: 'KeyV', group: 'Letters' },
  { name: 'W', code: 18, domCode: 'KeyW', group: 'Letters' },
  { name: 'X', code: 47, domCode: 'KeyX', group: 'Letters' },
  { name: 'Y', code: 22, domCode: 'KeyY', group: 'Letters' },
  { name: 'Z', code: 46, domCode: 'KeyZ', group: 'Letters' },

  // Numbers
  { name: '1', code: 2,  domCode: 'Digit1', group: 'Numbers' },
  { name: '2', code: 3,  domCode: 'Digit2', group: 'Numbers' },
  { name: '3', code: 4,  domCode: 'Digit3', group: 'Numbers' },
  { name: '4', code: 5,  domCode: 'Digit4', group: 'Numbers' },
  { name: '5', code: 6,  domCode: 'Digit5', group: 'Numbers' },
  { name: '6', code: 7,  domCode: 'Digit6', group: 'Numbers' },
  { name: '7', code: 8,  domCode: 'Digit7', group: 'Numbers' },
  { name: '8', code: 9,  domCode: 'Digit8', group: 'Numbers' },
  { name: '9', code: 10, domCode: 'Digit9', group: 'Numbers' },
  { name: '0', code: 11, domCode: 'Digit0', group: 'Numbers' },

  // Function Keys F1-F12
  { name: 'F1',  code: 112, domCode: 'F1',  group: 'Function' },
  { name: 'F2',  code: 113, domCode: 'F2',  group: 'Function' },
  { name: 'F3',  code: 114, domCode: 'F3',  group: 'Function' },
  { name: 'F4',  code: 115, domCode: 'F4',  group: 'Function' },
  { name: 'F5',  code: 116, domCode: 'F5',  group: 'Function' },
  { name: 'F6',  code: 117, domCode: 'F6',  group: 'Function' },
  { name: 'F7',  code: 118, domCode: 'F7',  group: 'Function' },
  { name: 'F8',  code: 119, domCode: 'F8',  group: 'Function' },
  { name: 'F9',  code: 120, domCode: 'F9',  group: 'Function' },
  { name: 'F10', code: 121, domCode: 'F10', group: 'Function' },
  { name: 'F11', code: 122, domCode: 'F11', group: 'Function' },
  { name: 'F12', code: 123, domCode: 'F12', group: 'Function' },

  // Extended Function Keys F13-F24
  { name: 'F13', code: 230, domCode: 'F13', group: 'Extended F-Keys' },
  { name: 'F14', code: 231, domCode: 'F14', group: 'Extended F-Keys' },
  { name: 'F15', code: 232, domCode: 'F15', group: 'Extended F-Keys' },
  { name: 'F16', code: 233, domCode: 'F16', group: 'Extended F-Keys' },
  { name: 'F17', code: 234, domCode: 'F17', group: 'Extended F-Keys' },
  { name: 'F18', code: 235, domCode: 'F18', group: 'Extended F-Keys' },
  { name: 'F19', code: 236, domCode: 'F19', group: 'Extended F-Keys' },
  { name: 'F20', code: 237, domCode: 'F20', group: 'Extended F-Keys' },
  { name: 'F21', code: 238, domCode: 'F21', group: 'Extended F-Keys' },
  { name: 'F22', code: 239, domCode: 'F22', group: 'Extended F-Keys' },
  { name: 'F23', code: 240, domCode: 'F23', group: 'Extended F-Keys' },
  { name: 'F24', code: 241, domCode: 'F24', group: 'Extended F-Keys' },

  // Editing & Navigation
  { name: 'Escape',       code: 110, domCode: 'Escape',       group: 'Navigation' },
  { name: 'Tab',          code: 16,  domCode: 'Tab',          group: 'Navigation' },
  { name: 'Space',        code: 61,  domCode: 'Space',        group: 'Navigation' },
  { name: 'Enter',        code: 43,  domCode: 'Enter',        group: 'Navigation' },
  { name: 'Backspace',    code: 15,  domCode: 'Backspace',    group: 'Navigation' },
  { name: 'Delete',       code: 76,  domCode: 'Delete',       group: 'Navigation' },
  { name: 'Insert',       code: 75,  domCode: 'Insert',       group: 'Navigation' },
  { name: 'Home',         code: 80,  domCode: 'Home',         group: 'Navigation' },
  { name: 'End',          code: 81,  domCode: 'End',          group: 'Navigation' },
  { name: 'Page Up',      code: 85,  domCode: 'PageUp',       group: 'Navigation' },
  { name: 'Page Down',    code: 86,  domCode: 'PageDown',     group: 'Navigation' },
  { name: 'Up Arrow',     code: 83,  domCode: 'ArrowUp',      group: 'Navigation' },
  { name: 'Down Arrow',   code: 84,  domCode: 'ArrowDown',    group: 'Navigation' },
  { name: 'Left Arrow',   code: 79,  domCode: 'ArrowLeft',    group: 'Navigation' },
  { name: 'Right Arrow',  code: 89,  domCode: 'ArrowRight',   group: 'Navigation' },
  { name: 'Caps Lock',    code: 30,  domCode: 'CapsLock',     group: 'Navigation' },
  { name: 'Print Screen', code: 124, domCode: 'PrintScreen',  group: 'Navigation' },
  { name: 'Scroll Lock',  code: 125, domCode: 'ScrollLock',   group: 'Navigation' },
  { name: 'Pause',        code: 126, domCode: 'Pause',        group: 'Navigation' },

  // Punctuation
  { name: '` ~',  code: 1,  domCode: 'Backquote',    group: 'Symbols' },
  { name: '- _',  code: 12, domCode: 'Minus',        group: 'Symbols' },
  { name: '= +',  code: 13, domCode: 'Equal',        group: 'Symbols' },
  { name: '[ {',  code: 27, domCode: 'BracketLeft',  group: 'Symbols' },
  { name: '] }',  code: 28, domCode: 'BracketRight', group: 'Symbols' },
  { name: '\\ |', code: 29, domCode: 'Backslash',    group: 'Symbols' },
  { name: '; :',  code: 40, domCode: 'Semicolon',    group: 'Symbols' },
  { name: "' \"", code: 41, domCode: 'Quote',        group: 'Symbols' },
  { name: ', <',  code: 53, domCode: 'Comma',        group: 'Symbols' },
  { name: '. >',  code: 54, domCode: 'Period',       group: 'Symbols' },
  { name: '/ ?',  code: 55, domCode: 'Slash',        group: 'Symbols' },

  // Modifiers (as standalone keys)
  { name: 'Left Ctrl',   code: 58, domCode: 'ControlLeft',  group: 'Modifiers' },
  { name: 'Right Ctrl',  code: 64, domCode: 'ControlRight', group: 'Modifiers' },
  { name: 'Left Shift',  code: 44, domCode: 'ShiftLeft',    group: 'Modifiers' },
  { name: 'Right Shift', code: 57, domCode: 'ShiftRight',   group: 'Modifiers' },
  { name: 'Left Alt',    code: 60, domCode: 'AltLeft',      group: 'Modifiers' },
  { name: 'Right Alt',   code: 62, domCode: 'AltRight',     group: 'Modifiers' },
  { name: 'Left Win',    code: 59, domCode: 'MetaLeft',     group: 'Modifiers' },
  { name: 'Right Win',   code: 63, domCode: 'MetaRight',    group: 'Modifiers' },

  // Numpad
  { name: 'Num Lock',  code: 90,  domCode: 'NumLock',        group: 'Numpad' },
  { name: 'Num 0',     code: 99,  domCode: 'Numpad0',        group: 'Numpad' },
  { name: 'Num 1',     code: 93,  domCode: 'Numpad1',        group: 'Numpad' },
  { name: 'Num 2',     code: 98,  domCode: 'Numpad2',        group: 'Numpad' },
  { name: 'Num 3',     code: 103, domCode: 'Numpad3',        group: 'Numpad' },
  { name: 'Num 4',     code: 92,  domCode: 'Numpad4',        group: 'Numpad' },
  { name: 'Num 5',     code: 97,  domCode: 'Numpad5',        group: 'Numpad' },
  { name: 'Num 6',     code: 102, domCode: 'Numpad6',        group: 'Numpad' },
  { name: 'Num 7',     code: 91,  domCode: 'Numpad7',        group: 'Numpad' },
  { name: 'Num 8',     code: 96,  domCode: 'Numpad8',        group: 'Numpad' },
  { name: 'Num 9',     code: 101, domCode: 'Numpad9',        group: 'Numpad' },
  { name: 'Num /',     code: 95,  domCode: 'NumpadDivide',   group: 'Numpad' },
  { name: 'Num *',     code: 100, domCode: 'NumpadMultiply', group: 'Numpad' },
  { name: 'Num -',     code: 105, domCode: 'NumpadSubtract', group: 'Numpad' },
  { name: 'Num +',     code: 106, domCode: 'NumpadAdd',      group: 'Numpad' },
  { name: 'Num .',     code: 104, domCode: 'NumpadDecimal',  group: 'Numpad' },
  { name: 'Num Enter', code: 108, domCode: 'NumpadEnter',    group: 'Numpad' },
];

export const MEDIA_KEYS = [
  { name: 'Play / Pause',   code: 183, short: 'Play/Pause' },
  { name: 'Stop',           code: 182, short: 'Stop' },
  { name: 'Previous Track', code: 181, short: 'Prev Track' },
  { name: 'Next Track',     code: 180, short: 'Next Track' },
  { name: 'Volume Up',      code: 187, short: 'Vol +' },
  { name: 'Volume Down',    code: 188, short: 'Vol -' },
  { name: 'Mute',           code: 184, short: 'Mute' },
];

export const MOUSE_KEYS = [
  { name: 'Left Click',   code: 257, short: 'L-Click' },
  { name: 'Right Click',  code: 258, short: 'R-Click' },
  { name: 'Middle Click', code: 259, short: 'M-Click' },
  { name: 'Mouse Forward',  code: 260, short: 'Forward' },
  { name: 'Mouse Backward', code: 261, short: 'Back' },
  { name: 'Scroll Up',    code: 304, short: 'Scroll Up' },
  { name: 'Scroll Down',  code: 305, short: 'Scroll Dn' },
];

export const PROFILE_KEYS = [
  { name: 'Profile 1',        code: 160, short: 'Profile 1' },
  { name: 'Profile 2',        code: 161, short: 'Profile 2' },
  { name: 'Profile 3',        code: 162, short: 'Profile 3' },
  { name: 'Profile 4',        code: 163, short: 'Profile 4' },
  { name: 'Profile 5',        code: 164, short: 'Profile 5' },
  { name: 'Profile Cycle',    code: 210, short: 'Cycle Prof' },
  { name: 'Previous Profile', code: 211, short: 'Prev Prof' },
  { name: 'Next Profile',     code: 212, short: 'Next Prof' },
];

export const SYSTEM_KEYS = [
  { name: 'Disabled (None)', code: 0,   kind: 'key',      short: 'Disabled' },
  { name: 'Calculator',      code: 195, kind: 'key',      short: 'Calc' },
  { name: 'Lock PC (Win+L)', code: 39,  kind: 'shortcut', mods: MODIFIERS.WIN, short: 'Win+L' },
  { name: 'Explorer (Win+E)',code: 19,  kind: 'shortcut', mods: MODIFIERS.WIN, short: 'Win+E' },
  { name: 'Sleep',           code: 129, kind: 'key',      short: 'Sleep' },
  { name: 'Shutdown',        code: 128, kind: 'key',      short: 'Shutdown' },
];

export const DOM_CODE_TO_KEY = new Map(
  KEYBOARD_KEYS.map((k) => [k.domCode, k])
);

export const CODE_TO_KEYBOARD_KEY = new Map(
  KEYBOARD_KEYS.map((k) => [k.code, k])
);

export function formatShortcutLabel(keyCode, mods = 0) {
  const parts = [];
  if (mods & MODIFIERS.CTRL) parts.push('Ctrl');
  if (mods & MODIFIERS.SHIFT) parts.push('Shift');
  if (mods & MODIFIERS.ALT) parts.push('Alt');
  if (mods & MODIFIERS.WIN) parts.push('Win');
  const key = CODE_TO_KEYBOARD_KEY.get(keyCode);
  parts.push(key ? key.name : `Key#${keyCode}`);
  return parts.join(' + ');
}
