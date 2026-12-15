// Mountain MacroPad WebHID Protocol Implementation
// Hardware: VID 0x3282, PID 0x0008, UsagePage 0xFF00, Usage 0x01
// Transport: 64-byte HID Output Reports -> 64-byte HID Input Reports

export const VID = 0x3282;
export const PID = 0x0008;
export const USAGE_PAGE = 0xFF00;
export const USAGE = 0x01;
export const PACKET_SIZE = 64;
export const KEY_COUNT = 12;
export const PROFILE_COUNT = 5;

// BaseCamp.Data MenuIndex enum
export const MENU_INDEX = {
  STATIC: 0,
  COLORWAVE: 1,
  TORNADO: 2,
  BREATHING: 3,
  REACTIVE: 4,
  MATRIX: 5,
  CUSTOM: 6,
  YETI: 7,
  OFF: 8,
};

// BaseCamp.Data EffectIndex enum
export const EFFECT_INDEX = {
  STATIC: 0,
  CUSTOM: 10,
  OFF: 12,
};

// Pure packet builders (exported separately so they can be unit-tested offline)

export function buildGetFWInfoPacket() {
  const buf = new Uint8Array(PACKET_SIZE);
  buf[0] = 0x11;
  buf[1] = 0x00;
  return buf;
}

export function buildSwitchProfilePacket(profileIndex, effMenuIndex = MENU_INDEX.CUSTOM) {
  // Firmware profiles are 1-based (1..5); profileIndex is 0-based (0..4)
  const buf = new Uint8Array(PACKET_SIZE);
  buf[0] = 0x14;
  buf[1] = 0x00;
  buf[2] = 0x00;
  buf[3] = 0x00;
  buf[4] = (profileIndex + 1) & 0xFF;
  buf[5] = effMenuIndex & 0xFF;
  return buf;
}

export function buildSaveFlashPacket(effMenuIndex = MENU_INDEX.CUSTOM) {
  const buf = new Uint8Array(PACKET_SIZE);
  buf[0] = 0x13;
  buf[1] = 0x55;
  buf[2] = 0x00;
  buf[3] = 0x00;
  buf[4] = effMenuIndex & 0xFF;
  return buf;
}

export function buildResetKeysPacket() {
  const buf = new Uint8Array(PACKET_SIZE);
  buf[0] = 0x13;
  buf[1] = 0x60;
  return buf;
}

export function buildResetEffectsPacket() {
  const buf = new Uint8Array(PACKET_SIZE);
  buf[0] = 0x13;
  buf[1] = 0x61;
  return buf;
}

export function buildChangeKeyPacket(sourceDllKeyId, targetKeyCode) {
  const buf = new Uint8Array(PACKET_SIZE);
  buf[0] = 0x14;
  buf[1] = 0x20;
  buf[2] = sourceDllKeyId & 0xFF;
  buf[3] = 0x00;
  buf[4] = targetKeyCode & 0xFF;
  buf[5] = (targetKeyCode >> 8) & 0xFF;
  return buf;
}

export function buildChangeShortcutKeyPacket(sourceDllKeyId, targetKeyCode, modifierMask) {
  const buf = new Uint8Array(PACKET_SIZE);
  buf[0] = 0x14;
  buf[1] = 0x21;
  buf[2] = sourceDllKeyId & 0xFF;
  buf[3] = 0x00;
  buf[4] = targetKeyCode & 0xFF;
  buf[5] = modifierMask & 0xFF;
  return buf;
}

export function buildSwitchToCustomizeEffectPacket(brightness = 100) {
  const buf = new Uint8Array(PACKET_SIZE);
  buf.fill(0xFF);
  buf[0] = 0x14;
  buf[1] = 0x2C;
  buf[2] = EFFECT_INDEX.CUSTOM; // 0x0A
  buf[3] = 0x00;
  buf[4] = 0xFF;
  buf[5] = Math.max(0, Math.min(100, Math.round(brightness))) & 0xFF;
  return buf;
}

export function buildSetCustomizeTablePacket(effectValues = new Array(KEY_COUNT).fill(EFFECT_INDEX.STATIC)) {
  const buf = new Uint8Array(PACKET_SIZE);
  buf[0] = 0x14;
  buf[1] = 0xA0;
  buf[2] = 0x00;
  buf[3] = 0x01;
  for (let i = 0; i < KEY_COUNT; i++) {
    buf[4 + i] = (effectValues[i] ?? 0) & 0xFF;
  }
  return buf;
}

export function buildChangeCustomizeStaticPacket(rgbColors) {
  // rgbColors: array of 12 { r, g, b } objects
  const buf = new Uint8Array(PACKET_SIZE);
  buf[0] = 0x14;
  buf[1] = 0x2C;
  buf[2] = 0x00;
  buf[3] = 0x01;
  buf[4] = 0x00; // packet index 0 (36 bytes fits in single packet <= 57)
  buf[5] = 0x4B; // SDK constant (75)
  buf[6] = 0x00;
  for (let i = 0; i < KEY_COUNT; i++) {
    const c = rgbColors[i] || { r: 0, g: 0, b: 0 };
    buf[7 + i * 3 + 0] = c.r & 0xFF;
    buf[7 + i * 3 + 1] = c.g & 0xFF;
    buf[7 + i * 3 + 2] = c.b & 0xFF;
  }
  return buf;
}

export function buildGetCustomizeStaticPacket(profileIndex) {
  // Firmware profiles are 1-based (1..5); profileIndex is 0-based (0..4)
  const buf = new Uint8Array(PACKET_SIZE);
  buf[0] = 0x11;
  buf[1] = 0x01;
  buf[2] = 0x00;
  buf[3] = 0x02;
  buf[4] = (profileIndex + 1) & 0xFF;
  buf[5] = 0x02;
  return buf;
}

export function buildGetCustomizeTablePacket(profileIndex) {
  // Firmware profiles are 1-based (1..5); profileIndex is 0-based (0..4)
  const buf = new Uint8Array(PACKET_SIZE);
  buf[0] = 0x11;
  buf[1] = 0x01;
  buf[2] = 0x00;
  buf[3] = 0x03;
  buf[4] = (profileIndex + 1) & 0xFF;
  buf[5] = 0x02;
  return buf;
}

export function parseFWInfoReply(bytes) {
  // Payload starts at offset 4 after echoed header [0x11, 0x00, 0x00, 0x00]
  const rawVer = bytes[4] | (bytes[5] << 8);
  const fwVersionHex = rawVer.toString(16);
  const fwVersion =
    rawVer < 0x100
      ? fwVersionHex
      : `${parseInt(fwVersionHex.slice(0, -2), 16)}.${fwVersionHex.slice(-2)}`;
  const rawProfileCount = bytes[8];
  // Firmware currentlyProfileIndex is 1-based (1..5) -> normalize to 0-based (0..4)
  const rawProfile = bytes[10];
  return {
    rawVer,
    fwVersion,
    profileCount: rawProfileCount > 0 ? rawProfileCount - 1 : PROFILE_COUNT,
    effectModeIndex: bytes[9],
    currentProfileIndex: rawProfile > 0 ? rawProfile - 1 : 0,
    effectMenuIndex: bytes[11],
  };
}

export function parseCustomizeStaticReply(bytes) {
  // Header [0x11, 0x01, 0x00, 0x02], remaining packets at [4], RGB triples start at [5]
  const colors = [];
  for (let i = 0; i < KEY_COUNT; i++) {
    colors.push({
      r: bytes[5 + i * 3 + 0] ?? 0,
      g: bytes[5 + i * 3 + 1] ?? 0,
      b: bytes[5 + i * 3 + 2] ?? 0,
    });
  }
  return colors;
}

export function formatHex(bytes, maxLen = 24) {
  const slice = Array.from(bytes.slice(0, maxLen));
  const hex = slice.map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
  return bytes.length > maxLen ? `${hex} ...` : hex;
}

export class MacroPadDevice {
  constructor(onLog = () => {}, onDisconnect = () => {}) {
    this.device = null;
    this.reportId = 0;
    this.onLog = onLog;
    this.onDisconnect = onDisconnect;
    this._pending = null;
    this._queue = Promise.resolve();
    this._boundInputReport = this._handleInputReport.bind(this);
    this._boundDisconnect = this._handleDisconnect.bind(this);
  }

  get isConnected() {
    return Boolean(this.device && this.device.opened);
  }

  static isSupported() {
    return typeof navigator !== 'undefined' && 'hid' in navigator;
  }

  async connect() {
    if (!MacroPadDevice.isSupported()) {
      throw new Error('WebHID is not supported in this browser. Use Chrome, Edge, or Brave.');
    }

    const devices = await navigator.hid.requestDevice({
      filters: [{ vendorId: VID, productId: PID, usagePage: USAGE_PAGE, usage: USAGE }],
    });

    if (!devices || devices.length === 0) {
      return false; // User cancelled picker
    }

    const dev = devices[0];
    if (!dev.opened) {
      await dev.open();
    }

    this.device = dev;
    this.reportId = this._detectOutputReportId(dev);
    dev.addEventListener('inputreport', this._boundInputReport);
    navigator.hid.addEventListener('disconnect', this._boundDisconnect);

    this.onLog('info', `Connected: ${dev.productName || 'Mountain MacroPad'} (VID 0x${dev.vendorId.toString(16)} PID 0x${dev.productId.toString(16)}, ReportID=${this.reportId})`);
    return true;
  }

  async tryReconnectAuthorized() {
    if (!MacroPadDevice.isSupported()) return false;
    const devices = await navigator.hid.getDevices();
    const match = devices.find(
      (d) =>
        d.vendorId === VID &&
        d.productId === PID &&
        d.collections.some((c) => c.usagePage === USAGE_PAGE && c.usage === USAGE)
    );
    if (!match) return false;
    if (!match.opened) {
      await match.open();
    }
    this.device = match;
    this.reportId = this._detectOutputReportId(match);
    match.addEventListener('inputreport', this._boundInputReport);
    navigator.hid.addEventListener('disconnect', this._boundDisconnect);
    this.onLog('info', `Auto-reconnected: ${match.productName || 'Mountain MacroPad'} (ReportID=${this.reportId})`);
    return true;
  }

  async disconnect() {
    if (!this.device) return;
    const dev = this.device;
    this.device = null;
    dev.removeEventListener('inputreport', this._boundInputReport);
    navigator.hid.removeEventListener('disconnect', this._boundDisconnect);
    if (this._pending) {
      this._pending.reject(new Error('Disconnected'));
      this._pending = null;
    }
    try {
      if (dev.opened) await dev.close();
    } catch {
      // Ignore close errors
    }
    this.onLog('info', 'Disconnected from MacroPad.');
  }

  _detectOutputReportId(dev) {
    for (const col of dev.collections || []) {
      if (col.usagePage === USAGE_PAGE && col.outputReports && col.outputReports.length > 0) {
        return col.outputReports[0].reportId || 0;
      }
    }
    return 0;
  }

  _handleDisconnect(event) {
    if (this.device && event.device === this.device) {
      this.device = null;
      if (this._pending) {
        this._pending.reject(new Error('Device unplugged'));
        this._pending = null;
      }
      this.onLog('warn', 'MacroPad disconnected.');
      this.onDisconnect();
    }
  }

  _handleInputReport(event) {
    const bytes = new Uint8Array(event.data.buffer, event.data.byteOffset, event.data.byteLength);
    // Ignore asynchronous key-matrix status packets (byte 0 == 0x01) while waiting for command replies
    if (bytes[0] === 0x01) {
      return;
    }
    this.onLog('rx', formatHex(bytes, 20));
    if (!this._pending) return;

    // Firmware NAK check: [0xFF, 0xAA]
    if (bytes[0] === 0xFF && bytes[1] === 0xAA) {
      const p = this._pending;
      this._pending = null;
      clearTimeout(p.timer);
      p.reject(new Error('Device rejected command (NAK 0xFF 0xAA)'));
      return;
    }

    if (this._pending.match(bytes)) {
      const p = this._pending;
      this._pending = null;
      clearTimeout(p.timer);
      p.resolve(bytes);
    }
  }

  // Serialized command queue so overlapping UI interactions never collide on HID reports
  sendCommand(packet, { timeoutMs = 800, match = null } = {}) {
    const run = async () => {
      if (!this.isConnected) {
        throw new Error('MacroPad is not connected.');
      }
      const matcher =
        match ||
        ((reply) =>
          reply[0] === packet[0] &&
          reply[1] === packet[1] &&
          reply[2] === packet[2] &&
          reply[3] === packet[3]);

      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          if (this._pending && this._pending.timer === timer) {
            this._pending = null;
            reject(new Error(`Command 0x${packet[0].toString(16)} 0x${packet[1].toString(16)} timed out`));
          }
        }, timeoutMs);

        this._pending = { resolve, reject, timer, match: matcher };
        this.onLog('tx', formatHex(packet, 20));

        this.device.sendReport(this.reportId, packet).catch((err) => {
          if (this._pending && this._pending.timer === timer) {
            clearTimeout(timer);
            this._pending = null;
            reject(err);
          }
        });
      });
    };

    const next = this._queue.then(run, run);
    this._queue = next.catch(() => {});
    return next;
  }

  async getFWInfo() {
    const pkt = buildGetFWInfoPacket();
    const reply = await this.sendCommand(pkt, { timeoutMs: 1000 });
    return parseFWInfoReply(reply);
  }

  async switchProfile(profileIndex, effMenuIndex = MENU_INDEX.CUSTOM) {
    const pkt = buildSwitchProfilePacket(profileIndex, effMenuIndex);
    const reply = await this.sendCommand(pkt, { timeoutMs: 1200 });
    return {
      profileIndex: reply[4] > 0 ? reply[4] - 1 : 0,
      effMenuIndex: reply[5],
    };
  }

  async saveFlash(effMenuIndex = MENU_INDEX.CUSTOM) {
    const pkt = buildSaveFlashPacket(effMenuIndex);
    await this.sendCommand(pkt, { timeoutMs: 1800 });
  }

  async resetKeys() {
    const pkt = buildResetKeysPacket();
    await this.sendCommand(pkt, { timeoutMs: 3500 });
  }

  async resetEffects() {
    const pkt = buildResetEffectsPacket();
    await this.sendCommand(pkt, { timeoutMs: 3500 });
  }

  async changeKey(sourceDllKeyId, targetKeyCode) {
    const pkt = buildChangeKeyPacket(sourceDllKeyId, targetKeyCode);
    await this.sendCommand(pkt, { timeoutMs: 1000 });
  }

  async changeShortcutKey(sourceDllKeyId, targetKeyCode, modifierMask) {
    const pkt = buildChangeShortcutKeyPacket(sourceDllKeyId, targetKeyCode, modifierMask);
    await this.sendCommand(pkt, { timeoutMs: 1000 });
  }

  async switchToCustomizeEffect(brightness = 100) {
    const pkt = buildSwitchToCustomizeEffectPacket(brightness);
    await this.sendCommand(pkt, { timeoutMs: 1000 });
  }

  async setCustomizeTable(effectValues) {
    const pkt = buildSetCustomizeTablePacket(effectValues);
    await this.sendCommand(pkt, { timeoutMs: 1000 });
  }

  async changeCustomizeStatic(rgbColors) {
    const pkt = buildChangeCustomizeStaticPacket(rgbColors);
    await this.sendCommand(pkt, { timeoutMs: 1000 });
  }

  async getCustomizeStatic(profileIndex) {
    const pkt = buildGetCustomizeStaticPacket(profileIndex);
    const reply = await this.sendCommand(pkt, { timeoutMs: 1200 });
    return parseCustomizeStaticReply(reply);
  }

  // Convenience helper: puts pad into per-key static custom mode & pushes all 12 RGB colors
  async applyPerKeyStaticColors(rgbColors, brightness = 100) {
    await this.switchToCustomizeEffect(brightness);
    await this.setCustomizeTable(new Array(KEY_COUNT).fill(EFFECT_INDEX.STATIC));
    await this.changeCustomizeStatic(rgbColors);
  }
}
