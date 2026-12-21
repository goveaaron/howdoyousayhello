#!/usr/bin/env python3
"""Local preview server for howdoyousayhello.

Like `python3 -m http.server`, but it tells the browser never to keep a copy of anything,
so a fresh page is never paired with a stale script or data file.

    python3 tools/serve.py          # http://127.0.0.1:8420/
    python3 tools/serve.py 9000     # another port
"""
import functools
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Fresh(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
                      ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json",
                      ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8"}

    def send_head(self):
        for h in ("If-Modified-Since", "If-None-Match"):
            if h in self.headers:
                del self.headers[h]
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8420
    handler = functools.partial(Fresh, directory=ROOT)
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as httpd:
        print(f"Serving {ROOT} at http://127.0.0.1:{port}/", flush=True)
        httpd.serve_forever()
