const { spawn } = require('child_process');

/**
 * Inyector de teclado y mouse de Windows usando PowerShell persistente + user32.dll.
 * Soporta teclas (keybd_event), clicks (mouse_event) y movimiento de cámara/cursor.
 */
class WindowsInputInjector {
  constructor() {
    this.proc = null;
    this.enabled = false;
    this.heldVks = new Set();
    this.heldMouse = new Set();
  }

  _ensureProcess() {
    if (this.proc && !this.proc.killed) return;
    const initScript = `
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class WinInput {
  [DllImport("user32.dll")]
  public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);
  [DllImport("user32.dll")]
  public static extern void mouse_event(uint dwFlags, int dx, int dy, uint dwData, UIntPtr dwExtraInfo);
}
"@
while ($line = [Console]::In.ReadLine()) {
  $p = $line.Split(' ')
  if ($p[0] -eq 'D' -and $p.Length -eq 2) { [WinInput]::keybd_event([byte][int]$p[1], 0, 0, [UIntPtr]::Zero) }
  elseif ($p[0] -eq 'U' -and $p.Length -eq 2) { [WinInput]::keybd_event([byte][int]$p[1], 0, 2, [UIntPtr]::Zero) }
  elseif ($p[0] -eq 'MD' -and $p.Length -eq 2) {
    $f = switch ($p[1]) { 'left' { 2 } 'right' { 8 } 'middle' { 32 } default { 0 } }
    if ($f -gt 0) { [WinInput]::mouse_event($f, 0, 0, 0, [UIntPtr]::Zero) }
  }
  elseif ($p[0] -eq 'MU' -and $p.Length -eq 2) {
    $f = switch ($p[1]) { 'left' { 4 } 'right' { 16 } 'middle' { 64 } default { 0 } }
    if ($f -gt 0) { [WinInput]::mouse_event($f, 0, 0, 0, [UIntPtr]::Zero) }
  }
  elseif ($p[0] -eq 'MM' -and $p.Length -eq 3) {
    [WinInput]::mouse_event(1, [int]$p[1], [int]$p[2], 0, [UIntPtr]::Zero)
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
      this.heldMouse.clear();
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

    const nextVks = new Set(activeVks.filter((v) => Number.isInteger(v) && v > 0));
    for (const vk of this.heldVks) {
      if (!nextVks.has(vk)) {
        this.proc.stdin.write(`U ${vk}\n`);
        this.heldVks.delete(vk);
      }
    }
    for (const vk of nextVks) {
      if (!this.heldVks.has(vk)) {
        this.proc.stdin.write(`D ${vk}\n`);
        this.heldVks.add(vk);
      }
    }

    const nextMouse = new Set(activeMouse);
    for (const m of this.heldMouse) {
      if (!nextMouse.has(m)) {
        this.proc.stdin.write(`MU ${m}\n`);
        this.heldMouse.delete(m);
      }
    }
    for (const m of nextMouse) {
      if (!this.heldMouse.has(m)) {
        this.proc.stdin.write(`MD ${m}\n`);
        this.heldMouse.add(m);
      }
    }

    if (mouseDelta && (mouseDelta.dx !== 0 || mouseDelta.dy !== 0)) {
      this.proc.stdin.write(`MM ${Math.round(mouseDelta.dx)} ${Math.round(mouseDelta.dy)}\n`);
    }
  }

  releaseAll() {
    if (this.proc && this.proc.stdin.writable) {
      for (const vk of this.heldVks) this.proc.stdin.write(`U ${vk}\n`);
      for (const m of this.heldMouse) this.proc.stdin.write(`MU ${m}\n`);
    }
    this.heldVks.clear();
    this.heldMouse.clear();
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
