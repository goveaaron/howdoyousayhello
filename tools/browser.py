#!/usr/bin/env python3
"""Drive headless Chrome with nothing but the Python standard library.

Opens a page, optionally clicks, hovers, drags, types and scrolls, takes screenshots along the way,
and always reports JavaScript errors, console errors and failed requests at the end.

    python3 tools/browser.py URL [--size 1440x900] [--mobile] [steps...]

Steps run in the order given:
    --wait MS              wait (page keeps running)
    --shot FILE.png        screenshot of the viewport right now
    --full FILE.png        screenshot of the whole scrollable page
    --click "CSS"          real mouse click on the centre of the first matching element
    --click-at X,Y         real mouse click at viewport coordinates
    --hover "CSS"          move the mouse over an element
    --hover-at X,Y         move the mouse to coordinates
    --drag X1,Y1,X2,Y2     press, move in steps, release
    --wheel DY             mouse wheel at the centre of the viewport (positive scrolls down)
    --key NAME             press a key: Enter, Escape, ArrowRight, Tab, a, ...
    --type "TEXT"          type text into the focused element
    --eval "JS"            run JavaScript and print the result as JSON
    --hash "#JP"           change location.hash

Examples:
    python3 tools/browser.py http://127.0.0.1:8420/concepts/01-x/ --wait 2500 --shot /tmp/a.png
    python3 tools/browser.py http://127.0.0.1:8420/concepts/01-x/#JP --mobile --wait 2000 --shot /tmp/m.png
    python3 tools/browser.py URL --wait 2000 --click ".country[data-code=FR]" --wait 800 --shot /tmp/fr.png

The exit code is 0 when the page ran clean and 2 when there were JavaScript errors.
Each run starts its own throwaway Chrome, so many runs can go at once.
"""
import base64, json, os, select, shutil, socket, struct, subprocess, sys, tempfile, time, urllib.request
from urllib.parse import urlparse

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


class WS:
    def __init__(self, url):
        u = urlparse(url)
        self.sock = socket.create_connection((u.hostname, u.port), timeout=30)
        key = base64.b64encode(os.urandom(16)).decode()
        self.sock.sendall((f"GET {u.path} HTTP/1.1\r\nHost: {u.hostname}:{u.port}\r\nUpgrade: websocket\r\n"
                           f"Connection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.sock.recv(4096)
        head, self.buf = buf.split(b"\r\n\r\n", 1)
        if b" 101 " not in head.split(b"\r\n")[0]:
            raise RuntimeError("websocket handshake failed: " + head.decode("latin1"))
        self.buf = bytearray(self.buf)

    def send(self, text):
        data = text.encode()
        mask = os.urandom(4)
        n = len(data)
        if n < 126:
            head = bytes([0x81, 0x80 | n])
        elif n < 65536:
            head = bytes([0x81, 0x80 | 126]) + struct.pack(">H", n)
        else:
            head = bytes([0x81, 0x80 | 127]) + struct.pack(">Q", n)
        body = bytes(b ^ mask[i & 3] for i, b in enumerate(data))
        self.sock.sendall(head + mask + body)

    def _read(self, n):
        while len(self.buf) < n:
            chunk = self.sock.recv(1 << 20)
            if not chunk:
                raise ConnectionError("browser closed the connection")
            self.buf += chunk
        out = bytes(self.buf[:n])
        del self.buf[:n]
        return out

    def ready(self, timeout):
        if len(self.buf) >= 2:
            return True
        r, _, _ = select.select([self.sock], [], [], max(0, timeout))
        return bool(r)

    def recv(self):
        msg = b""
        while True:
            b1, b2 = self._read(2)
            op, n = b1 & 0x0F, b2 & 0x7F
            if n == 126:
                n = struct.unpack(">H", self._read(2))[0]
            elif n == 127:
                n = struct.unpack(">Q", self._read(8))[0]
            payload = self._read(n)
            if op == 8:
                raise ConnectionError("browser closed the connection")
            if op in (9, 10):
                continue
            msg += payload
            if b1 & 0x80:
                return msg.decode("utf-8", "replace")


class Page:
    def __init__(self, ws):
        self.ws, self.n, self.problems, self.loaded = ws, 0, [], False
        self.requests = {}

    def call(self, method, **params):
        self.n += 1
        mid = self.n
        self.ws.send(json.dumps({"id": mid, "method": method, "params": params}))
        while True:
            m = json.loads(self.ws.recv())
            if m.get("id") == mid:
                if "error" in m:
                    raise RuntimeError(f"{method}: {m['error'].get('message')}")
                return m.get("result", {})
            self.event(m)

    def pump(self, ms):
        end = time.time() + ms / 1000
        while True:
            left = end - time.time()
            if left <= 0:
                return
            if self.ws.ready(left):
                self.event(json.loads(self.ws.recv()))

    def event(self, m):
        meth, p = m.get("method"), m.get("params", {})
        if meth == "Page.loadEventFired":
            self.loaded = True
        elif meth == "Runtime.exceptionThrown":
            d = p.get("exceptionDetails", {})
            text = (d.get("exception", {}) or {}).get("description") or d.get("text", "")
            where = f"{d.get('url', '')}:{d.get('lineNumber', '')}"
            self.problems.append(("JS ERROR", f"{text.splitlines()[0] if text else ''}  ({where})"))
        elif meth == "Runtime.consoleAPICalled" and p.get("type") in ("error", "assert"):
            args = " ".join(str(a.get("value", a.get("description", ""))) for a in p.get("args", []))
            self.problems.append(("CONSOLE ERROR", args[:400]))
        elif meth == "Log.entryAdded" and p.get("entry", {}).get("level") == "error":
            e = p["entry"]
            self.problems.append(("LOG ERROR", f"{e.get('text', '')[:300]}  ({e.get('url', '')})"))
        elif meth == "Network.requestWillBeSent":
            self.requests[p.get("requestId")] = p.get("request", {}).get("url", "")
        elif meth == "Network.responseReceived" and p.get("response", {}).get("status", 0) >= 400:
            r = p["response"]
            self.problems.append(("HTTP " + str(r["status"]), r.get("url", "")))
        elif meth == "Network.loadingFailed" and not p.get("canceled"):
            self.problems.append(("REQUEST FAILED", f"{self.requests.get(p.get('requestId'), '?')}  {p.get('errorText', '')}"))

    def js(self, expr):
        r = self.call("Runtime.evaluate", expression=expr, returnByValue=True, awaitPromise=True, userGesture=True)
        if "exceptionDetails" in r:
            d = r["exceptionDetails"]
            return {"error": (d.get("exception", {}) or {}).get("description", d.get("text"))}
        return r.get("result", {}).get("value")

    def mouse(self, kind, x, y, **kw):
        self.call("Input.dispatchMouseEvent", type=kind, x=x, y=y, **kw)

    def centre(self, sel):
        pt = self.js("(() => { const el = document.querySelector(%s); if (!el) return null;"
                     " el.scrollIntoView({block: 'center', inline: 'center'});"
                     " const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()" % json.dumps(sel))
        if not pt:
            print(f"!! no element matches {sel}")
        return pt

    def click(self, x, y):
        self.mouse("mouseMoved", x, y)
        self.mouse("mousePressed", x, y, button="left", buttons=1, clickCount=1)
        self.mouse("mouseReleased", x, y, button="left", buttons=0, clickCount=1)

    def shot(self, path, full=False):
        params = {"format": "png"}
        if full:
            m = self.call("Page.getLayoutMetrics")["cssContentSize"]
            params.update(captureBeyondViewport=True, clip={"x": 0, "y": 0, "width": m["width"], "height": min(m["height"], 12000), "scale": 1})
        data = self.call("Page.captureScreenshot", **params)["data"]
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        with open(path, "wb") as f:
            f.write(base64.b64decode(data))
        print("shot", path)


KEYS = {"Enter": 13, "Escape": 27, "Tab": 9, "Backspace": 8, "ArrowLeft": 37, "ArrowUp": 38, "ArrowRight": 39,
        "ArrowDown": 40, "Space": 32, " ": 32, "Home": 36, "End": 35, "PageUp": 33, "PageDown": 34, "Delete": 46}


def main(argv):
    if not argv or argv[0].startswith("-"):
        print(__doc__)
        return 1
    url, rest = argv[0], argv[1:]
    w, h, mobile, steps = 1440, 900, False, []
    i = 0
    while i < len(rest):
        a = rest[i]
        if a == "--size":
            w, h = (int(v) for v in rest[i + 1].lower().split("x")); i += 2
        elif a == "--mobile":
            mobile, w, h = True, 390, 844; i += 1
        elif a.startswith("--") and i + 1 < len(rest):
            steps.append((a[2:], rest[i + 1])); i += 2
        else:
            print("bad argument", a); return 1

    sock = socket.socket(); sock.bind(("127.0.0.1", 0)); port = sock.getsockname()[1]; sock.close()
    profile = tempfile.mkdtemp(prefix="hello-chrome-")
    proc = subprocess.Popen([CHROME, "--headless=new", f"--remote-debugging-port={port}", f"--user-data-dir={profile}",
                             "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--mute-audio",
                             "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-background-timer-throttling",
                             "--disable-renderer-backgrounding", f"--window-size={w},{h}", "about:blank"],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    code = 0
    try:
        target = None
        for _ in range(100):
            try:
                tabs = json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/json", timeout=2))
                target = next((t for t in tabs if t.get("type") == "page"), None)
                if target:
                    break
            except Exception:
                pass
            time.sleep(0.1)
        if not target:
            print("could not start Chrome"); return 1
        page = Page(WS(target["webSocketDebuggerUrl"]))
        for d in ("Page", "Runtime", "Log", "Network"):
            page.call(d + ".enable")
        page.call("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=2 if mobile else 1, mobile=mobile)
        if mobile:
            page.call("Emulation.setTouchEmulationEnabled", enabled=True)
            page.call("Emulation.setUserAgentOverride", userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")
        page.call("Page.navigate", url=url)
        t0 = time.time()
        while not page.loaded and time.time() - t0 < 20:
            page.pump(100)
        if not page.loaded:
            print("!! load event did not fire within 20 s")
        page.pump(300)

        for name, val in steps:
            if name == "wait":
                page.pump(int(val))
            elif name == "shot":
                page.shot(val)
            elif name == "full":
                page.shot(val, full=True)
            elif name == "click":
                pt = page.centre(val)
                if pt:
                    page.click(*pt)
            elif name == "click-at":
                x, y = (float(v) for v in val.split(","))
                page.click(x, y)
            elif name == "hover":
                pt = page.centre(val)
                if pt:
                    page.mouse("mouseMoved", *pt)
            elif name == "hover-at":
                x, y = (float(v) for v in val.split(","))
                page.mouse("mouseMoved", x, y)
            elif name == "drag":
                x1, y1, x2, y2 = (float(v) for v in val.split(","))
                page.mouse("mouseMoved", x1, y1)
                page.mouse("mousePressed", x1, y1, button="left", buttons=1, clickCount=1)
                for s in range(1, 13):
                    page.mouse("mouseMoved", x1 + (x2 - x1) * s / 12, y1 + (y2 - y1) * s / 12, button="left", buttons=1)
                    page.pump(16)
                page.mouse("mouseReleased", x2, y2, button="left", buttons=0, clickCount=1)
            elif name == "wheel":
                page.mouse("mouseWheel", w / 2, h / 2, deltaX=0, deltaY=float(val))
            elif name == "key":
                kc = KEYS.get(val, ord(val.upper()) if len(val) == 1 else 0)
                key = " " if val == "Space" else val
                extra = {"text": key} if len(key) == 1 else ({"text": "\r"} if val == "Enter" else {})
                page.call("Input.dispatchKeyEvent", type="keyDown", key=key, code=val if len(val) > 1 else "Key" + val.upper(),
                          windowsVirtualKeyCode=kc, nativeVirtualKeyCode=kc, **extra)
                page.call("Input.dispatchKeyEvent", type="keyUp", key=key, code=val if len(val) > 1 else "Key" + val.upper(),
                          windowsVirtualKeyCode=kc, nativeVirtualKeyCode=kc)
            elif name == "type":
                page.call("Input.insertText", text=val)
            elif name == "eval":
                print("eval:", json.dumps(page.js(val), ensure_ascii=False))
            elif name == "hash":
                page.js("location.hash = %s" % json.dumps(val))
            else:
                print("unknown step --" + name)
            page.pump(60)

        page.pump(150)
        overflow = page.js("document.documentElement.scrollWidth - window.innerWidth")
        if isinstance(overflow, (int, float)) and overflow > 1:
            print(f"note: the page is {overflow}px wider than the viewport (horizontal scroll)")
        seen, out = set(), []
        for kind, text in page.problems:
            if "favicon.ico" in text:
                continue
            if (kind, text) not in seen:
                seen.add((kind, text)); out.append((kind, text))
        if out:
            print(f"{len(out)} problem(s):")
            for kind, text in out[:40]:
                print(f"  {kind}: {text}")
            if any(k in ("JS ERROR", "CONSOLE ERROR") for k, _ in out):
                code = 2
        else:
            print("clean: no JavaScript errors, console errors or failed requests")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()
        shutil.rmtree(profile, ignore_errors=True)
    return code


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
