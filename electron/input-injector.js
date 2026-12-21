const { spawn } = require('child_process');

/**
 * Inyector ligero de teclas de Windows usando un proceso PowerShell persistente
 * con user32.dll::keybd_event (sin dependencias nativas C++).
 */
class WindowsInputInjector {
  constructor() {
    this.proc = null;
    this.enabled = false;
    this.heldVks = new Set();
  }

  _ensureProcess() {
    if (this.proc && !this.proc.killed) return;
    const initScript = `
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class WinKey {
  [DllImport("user32.dll")]
  public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);
}
"@
while ($line = [Console]::In.ReadLine()) {
  $parts = $line.Split(' ')
  if ($parts.Length -eq 2) {
    $vk = [byte][int]$parts[1]
    if ($parts[0] -eq 'D') { [WinKey]::keybd_event($vk, 0, 0, [UIntPtr]::Zero) }
    elseif ($parts[0] -eq 'U') { [WinKey]::keybd_event($vk, 0, 2, [UIntPtr]::Zero) }
  }
}
`;
    this.proc = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', '-'], {
      stdio: ['pipe', 'ignore', 'ignore'],
      windowsHide: true,
    });
    this.proc.stdin.write(initScript + '\n');
    this.proc.on('exit', () => {
      this.proc = null;
      this.heldVks.clear();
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

  syncPressedVks(activeVks = []) {
    if (!this.enabled) return;
    this._ensureProcess();
    if (!this.proc || !this.proc.stdin.writable) return;

    const nextSet = new Set(activeVks.filter((v) => Number.isInteger(v) && v > 0));

    // Soltar teclas que ya no están presionadas
    for (const vk of this.heldVks) {
      if (!nextSet.has(vk)) {
        this.proc.stdin.write(`U ${vk}\n`);
        this.heldVks.delete(vk);
      }
    }

    // Presionar teclas nuevas
    for (const vk of nextSet) {
      if (!this.heldVks.has(vk)) {
        this.proc.stdin.write(`D ${vk}\n`);
        this.heldVks.add(vk);
      }
    }
  }

  releaseAll() {
    if (this.proc && this.proc.stdin.writable) {
      for (const vk of this.heldVks) {
        this.proc.stdin.write(`U ${vk}\n`);
      }
    }
    this.heldVks.clear();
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
