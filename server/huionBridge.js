import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BRIDGE_PATH = path.resolve(process.cwd(), 'native/huion-bridge/huion-bridge');
const INITIAL_PHASES = () => ({
  running: false,
  bleState: 'unknown',
  scanning: false,
  connected: false, // BLE link only, never proof of an ink channel
  gattReady: false,
  channelVerified: false,
  inkLive: false,
  connectionPhase: 'disconnected',
  connectionDetail: 'No connected Huion notebook',
  deviceName: null,
  deviceId: null,
  devices: new Map(),
  characteristics: [],
  notificationsEnabled: new Set(),
  writeChannel: null,
  battery: null,
  experimentalInkDecoder: false,
  lastError: null,
  packetCount: 0,
  strokePointCount: 0,
  packetHistory: [],
  startedAt: null,
  lastPacketAt: null,
  lastHandshakeAt: null
});

/** Local-only native BLE bridge lifecycle, state reporting, and diagnostics. */
export class HuionBridgeManager {
  constructor() {
    this.child = null;
    this.clients = new Set();
    this.state = INITIAL_PHASES();
  }

  get available() {
    return fs.existsSync(BRIDGE_PATH);
  }

  broadcast(eventObj) {
    const line = `data: ${JSON.stringify(eventObj)}\n\n`;
    for (const res of this.clients) {
      try {
        res.write(line);
      } catch {
        this.clients.delete(res);
      }
    }
  }

  addClient(res) {
    this.clients.add(res);
    res.write(`data: ${JSON.stringify({ event: 'snapshot', ...this.snapshot() })}\n\n`);
  }

  removeClient(res) {
    this.clients.delete(res);
  }

  snapshot() {
    return {
      available: this.available,
      running: this.state.running,
      bleState: this.state.bleState,
      scanning: this.state.scanning,
      connected: this.state.connected,
      gattReady: this.state.gattReady,
      channelVerified: this.state.channelVerified,
      inkLive: this.state.inkLive,
      connectionPhase: this.state.connectionPhase,
      connectionDetail: this.state.connectionDetail,
      deviceName: this.state.deviceName,
      deviceId: this.state.deviceId,
      devices: [...this.state.devices.values()],
      characteristics: this.state.characteristics,
      notificationsEnabled: [...this.state.notificationsEnabled],
      writeChannel: this.state.writeChannel,
      battery: this.state.battery,
      experimentalInkDecoder: this.state.experimentalInkDecoder,
      lastError: this.state.lastError,
      packetCount: this.state.packetCount,
      strokePointCount: this.state.strokePointCount,
      startedAt: this.state.startedAt,
      lastPacketAt: this.state.lastPacketAt,
      lastHandshakeAt: this.state.lastHandshakeAt,
      diagnosticPacketCount: this.state.packetHistory.length,
      // "Ready" is deliberately separate from connected for honest UI state.
      syncReady: this.state.gattReady && this.state.channelVerified
    };
  }

  resetForStart() {
    const devices = this.state.devices;
    this.state = INITIAL_PHASES();
    this.state.devices = devices;
  }

  start() {
    if (this.child) return { ok: true, message: 'Bridge already running' };
    if (!this.available) {
      return { ok: false, error: `Native bridge binary not found at ${BRIDGE_PATH}` };
    }

    this.resetForStart();
    this.child = spawn(BRIDGE_PATH, [], { stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env } });
    this.state.running = true;
    this.state.startedAt = new Date().toISOString();

    let stdoutBuffer = '';
    this.child.stdout.on('data', (data) => {
      stdoutBuffer += data.toString('utf-8');
      const lines = stdoutBuffer.split('\n');
      stdoutBuffer = lines.pop() || '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          this.handleEvent(JSON.parse(trimmed));
        } catch {
          this.broadcast({ event: 'invalid-bridge-line', line: trimmed.slice(0, 200) });
        }
      }
    });

    this.child.stderr.on('data', (data) => {
      const msg = data.toString('utf-8').trim();
      if (msg) {
        this.state.lastError = msg.slice(0, 400);
        this.broadcast({ event: 'bridge-stderr', message: this.state.lastError });
      }
    });

    this.child.on('exit', (code, signal) => {
      this.state.running = false;
      this.state.connected = false;
      this.state.gattReady = false;
      this.state.channelVerified = false;
      this.state.inkLive = false;
      this.state.scanning = false;
      this.state.connectionPhase = 'disconnected';
      this.broadcast({ event: 'bridge-exit', code, signal });
      this.child = null;
    });

    this.child.on('error', (err) => {
      this.state.lastError = err.message;
      this.state.running = false;
      this.broadcast({ event: 'bridge-error', error: err.message });
    });

    this.broadcast({ event: 'bridge-started' });
    return { ok: true };
  }

  handleEvent(evt) {
    switch (evt.event) {
      case 'ble-state':
        this.state.bleState = evt.state;
        break;
      case 'scan-start':
        this.state.scanning = true;
        break;
      case 'scan-stop':
        this.state.scanning = false;
        break;
      case 'device-found': {
        const previous = this.state.devices.get(evt.id) || {};
        this.state.devices.set(evt.id, {
          ...previous,
          id: evt.id,
          name: evt.name || previous.name || '',
          rssi: evt.rssi,
          isHuion: evt.isHuion || previous.isHuion || false,
          knownService: evt.knownService || previous.knownService || false,
          services: [...new Set([...(previous.services || []), ...(evt.services || [])])],
          lastSeen: new Date().toISOString()
        });
        break;
      }
      case 'connecting':
        this.state.deviceName = evt.name;
        this.state.deviceId = evt.id;
        break;
      case 'link-connected':
        this.state.connected = true;
        this.state.deviceName = evt.name;
        this.state.connectionDetail = 'BLE link connected; waiting for GATT and app-level sync';
        break;
      case 'connection-state':
        this.state.connectionPhase = evt.phase;
        this.state.connectionDetail = evt.detail || this.state.connectionDetail;
        if (evt.phase === 'disconnected' || evt.phase === 'link-only' || evt.phase === 'handshake-unverified') {
          this.state.channelVerified = false;
          this.state.inkLive = false;
        }
        if (evt.phase === 'disconnected') {
          this.state.connected = false;
          this.state.gattReady = false;
          this.state.deviceName = null;
          this.state.deviceId = null;
          this.state.notificationsEnabled.clear();
        }
        if (evt.phase === 'handshake-pending') {
          this.state.lastHandshakeAt = new Date().toISOString();
        }
        if (evt.phase === 'experimental-ink') {
          this.state.experimentalInkDecoder = true;
        }
        break;
      case 'gatt-ready':
        this.state.gattReady = true;
        this.state.writeChannel = evt.writeChannel || null;
        break;
      case 'handshake-response':
        this.state.channelVerified = true;
        this.state.lastHandshakeAt = new Date().toISOString();
        break;
      case 'characteristic': {
        if (!this.state.characteristics.find((c) => c.uuid === evt.uuid && c.service === evt.service)) {
          this.state.characteristics.push(evt);
        }
        break;
      }
      case 'notify-state': {
        if (evt.enabled) this.state.notificationsEnabled.add(evt.uuid);
        else this.state.notificationsEnabled.delete(evt.uuid);
        break;
      }
      case 'battery':
        this.state.battery = evt.percent;
        break;
      case 'raw-packet': {
        this.state.packetCount += 1;
        this.state.lastPacketAt = new Date().toISOString();
        this.state.packetHistory.push({
          timestamp: evt.timestamp || Date.now(),
          uuid: evt.uuid,
          bytes: evt.bytes,
          hex: evt.hex
        });
        if (this.state.packetHistory.length > 500) this.state.packetHistory.shift();
        break;
      }
      case 'stroke-point': {
        this.state.strokePointCount += 1;
        this.state.inkLive = true;
        break;
      }
      case 'disconnected': {
        this.state.connected = false;
        this.state.gattReady = false;
        this.state.channelVerified = false;
        this.state.inkLive = false;
        this.state.connectionPhase = 'disconnected';
        this.state.deviceName = null;
        this.state.deviceId = null;
        break;
      }
      case 'connect-error':
      case 'service-error':
      case 'write-error':
      case 'notify-error':
      case 'read-error':
      case 'sync-timeout':
      case 'scan-error':
      case 'bridge-error':
        this.state.lastError = evt.error;
        break;
      default:
        break;
    }
    this.broadcast(evt);
  }

  sendCommand(cmd) {
    if (!this.child || !this.child.stdin.writable) {
      return { ok: false, error: 'Bridge process is not running' };
    }
    try {
      this.child.stdin.write(`${JSON.stringify(cmd)}\n`);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  getPacketHistory() {
    return this.state.packetHistory;
  }

  stop() {
    if (this.child) {
      try {
        this.child.stdin.end();
        this.child.kill('SIGTERM');
      } catch {
        // no-op
      }
      this.child = null;
    }
    this.state.running = false;
    this.state.connected = false;
    this.state.gattReady = false;
    this.state.channelVerified = false;
    this.state.inkLive = false;
    this.state.scanning = false;
    this.state.connectionPhase = 'disconnected';
    this.broadcast({ event: 'bridge-stopped' });
    return { ok: true };
  }
}
