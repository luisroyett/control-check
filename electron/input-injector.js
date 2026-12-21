const { spawn } = require('child_process');
const path = require('path');

/**
 * Inyector nativo de ultra-baja latencia (<1 ms) usando win-input-helper.exe (Win32 SendInput + ScanCodes).
 */
class WindowsInputInjector {
  constructor() {
    this.proc = null;
    this.enabled = false;
    this.lastStateKey = '-|-';
  }

  _getHelperPath() {
    const baseDir = __dirname.includes('app.asar')
      ? __dirname.replace('app.asar', 'app.asar.unpacked')
      : __dirname;
    return path.join(baseDir, 'win-input-helper.exe');
  }

  _ensureProcess() {
    if (this.proc && !this.proc.killed) return;
    this.proc = spawn(this._getHelperPath(), [], {
      stdio: ['pipe', 'ignore', 'ignore'],
      windowsHide: true,
    });
    this.proc.on('exit', () => {
      this.proc = null;
      this.lastStateKey = '-|-';
    });
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (!this.enabled) {
      this.releaseAll();
    } else {
      this._ensureProcess();
    }
  }

  syncState({ activeVks = [], activeMouse = [], mouseDelta = null } = {}) {
    if (!this.enabled) return;
    this._ensureProcess();
    if (!this.proc || !this.proc.stdin.writable) return;

    const vksStr = activeVks.length ? activeVks.join(',') : '-';
    const mouseStr = activeMouse.length ? activeMouse.join(',') : '-';
    const dx = mouseDelta ? Math.round(mouseDelta.dx) : 0;
    const dy = mouseDelta ? Math.round(mouseDelta.dy) : 0;
    const stateKey = `${vksStr}|${mouseStr}`;

    if (stateKey === this.lastStateKey && dx === 0 && dy === 0) {
      return;
    }

    this.lastStateKey = stateKey;
    this.proc.stdin.write(`S ${vksStr} ${mouseStr} ${dx} ${dy}\n`);
  }

  releaseAll() {
    if (this.proc && this.proc.stdin.writable && this.lastStateKey !== '-|-') {
      this.proc.stdin.write('S - - 0 0\n');
    }
    this.lastStateKey = '-|-';
  }

  dispose() {
    this.releaseAll();
    if (this.proc && !this.proc.killed) {
      try {
        this.proc.stdin.end();
        this.proc.kill();
      } catch {
        // Ignorar
      }
    }
    this.proc = null;
  }
}

module.exports = { WindowsInputInjector };
