using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;

class WinInputHelper {
    [StructLayout(LayoutKind.Sequential)]
    struct INPUT {
        public uint type;
        public InputUnion u;
    }

    [StructLayout(LayoutKind.Explicit)]
    struct InputUnion {
        [FieldOffset(0)] public MOUSEINPUT mi;
        [FieldOffset(0)] public KEYBDINPUT ki;
    }

    [StructLayout(LayoutKind.Sequential)]
    struct MOUSEINPUT {
        public int dx;
        public int dy;
        public uint mouseData;
        public uint dwFlags;
        public uint time;
        public IntPtr dwExtraInfo;
    }

    [StructLayout(LayoutKind.Sequential)]
    struct KEYBDINPUT {
        public ushort wVk;
        public ushort wScan;
        public uint dwFlags;
        public uint time;
        public IntPtr dwExtraInfo;
    }

    [DllImport("user32.dll", SetLastError = true)]
    static extern uint SendInput(uint nInputs, INPUT[] pInputs, int cbSize);

    [DllImport("user32.dll")]
    static extern uint MapVirtualKey(uint uCode, uint uMapType);

    const uint INPUT_MOUSE = 0;
    const uint INPUT_KEYBOARD = 1;
    const uint KEYEVENTF_EXTENDEDKEY = 0x0001;
    const uint KEYEVENTF_KEYUP = 0x0002;
    const uint KEYEVENTF_SCANCODE = 0x0008;

    const uint MOUSEEVENTF_MOVE = 0x0001;
    const uint MOUSEEVENTF_LEFTDOWN = 0x0002;
    const uint MOUSEEVENTF_LEFTUP = 0x0004;
    const uint MOUSEEVENTF_RIGHTDOWN = 0x0008;
    const uint MOUSEEVENTF_RIGHTUP = 0x0010;
    const uint MOUSEEVENTF_MIDDLEDOWN = 0x0020;
    const uint MOUSEEVENTF_MIDDLEUP = 0x0040;

    static bool IsExtendedKey(int vk) {
        return (vk >= 0x21 && vk <= 0x2E) || vk == 0x5B || vk == 0x5C || vk == 0x6F || vk == 0xA3 || vk == 0xA5;
    }

    static INPUT MakeKey(int vk, bool up) {
        uint scan = MapVirtualKey((uint)vk, 0);
        uint flags = KEYEVENTF_SCANCODE;
        if (IsExtendedKey(vk)) flags |= KEYEVENTF_EXTENDEDKEY;
        if (up) flags |= KEYEVENTF_KEYUP;
        INPUT inp = new INPUT();
        inp.type = INPUT_KEYBOARD;
        inp.u.ki.wVk = (ushort)vk;
        inp.u.ki.wScan = (ushort)scan;
        inp.u.ki.dwFlags = flags;
        return inp;
    }

    static INPUT MakeMouse(uint flags, int dx = 0, int dy = 0) {
        INPUT inp = new INPUT();
        inp.type = INPUT_MOUSE;
        inp.u.mi.dx = dx;
        inp.u.mi.dy = dy;
        inp.u.mi.dwFlags = flags;
        return inp;
    }

    static void Main() {
        var heldVks = new HashSet<int>();
        var heldMouse = new HashSet<string>();
        int inputSize = Marshal.SizeOf(typeof(INPUT));

        string line;
        while ((line = Console.ReadLine()) != null) {
            if (line.Length == 0) continue;
            var parts = line.Split(' ');
            if (parts.Length < 5 || parts[0] != "S") continue;

            var nextVks = new HashSet<int>();
            if (parts[1] != "-") {
                foreach (var s in parts[1].Split(',')) {
                    int vk;
                    if (int.TryParse(s, out vk) && vk > 0) nextVks.Add(vk);
                }
            }

            var nextMouse = new HashSet<string>();
            if (parts[2] != "-") {
                foreach (var m in parts[2].Split(',')) {
                    if (m.Length > 0) nextMouse.Add(m);
                }
            }

            int dx = 0, dy = 0;
            int.TryParse(parts[3], out dx);
            int.TryParse(parts[4], out dy);

            var batch = new List<INPUT>(16);

            foreach (var vk in heldVks) {
                if (!nextVks.Contains(vk)) batch.Add(MakeKey(vk, true));
            }
            foreach (var vk in nextVks) {
                if (!heldVks.Contains(vk)) batch.Add(MakeKey(vk, false));
            }

            foreach (var m in heldMouse) {
                if (!nextMouse.Contains(m)) {
                    if (m == "left") batch.Add(MakeMouse(MOUSEEVENTF_LEFTUP));
                    else if (m == "right") batch.Add(MakeMouse(MOUSEEVENTF_RIGHTUP));
                    else if (m == "middle") batch.Add(MakeMouse(MOUSEEVENTF_MIDDLEUP));
                }
            }
            foreach (var m in nextMouse) {
                if (!heldMouse.Contains(m)) {
                    if (m == "left") batch.Add(MakeMouse(MOUSEEVENTF_LEFTDOWN));
                    else if (m == "right") batch.Add(MakeMouse(MOUSEEVENTF_RIGHTDOWN));
                    else if (m == "middle") batch.Add(MakeMouse(MOUSEEVENTF_MIDDLEDOWN));
                }
            }

            if (dx != 0 || dy != 0) {
                batch.Add(MakeMouse(MOUSEEVENTF_MOVE, dx, dy));
            }

            if (batch.Count > 0) {
                SendInput((uint)batch.Count, batch.ToArray(), inputSize);
            }

            heldVks = nextVks;
            heldMouse = nextMouse;
        }
    }
}
