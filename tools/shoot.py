#!/usr/bin/env python3
"""Take the entry's screenshots: serve repo/app over loopback, drive Chromium with
Playwright, and write JPEGs into repo/screenshots. The views in shots.json say which state
of the site each shot is of. Run from the repository root: python3 ../tools/shoot.py
"""
import functools
import http.server
import json
import socketserver
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parent.parent / "repo"
APP = REPO / "app"
OUT = REPO / "screenshots"
PORT = 8137


def serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(APP))
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    httpd.allow_reuse_address = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def shoot(page, spec):
    vp = spec["viewport"]
    page.set_viewport_size({"width": vp["width"], "height": vp["height"]})
    page.goto(f"http://127.0.0.1:{PORT}/", wait_until="load")
    page.wait_for_function("window.__shotReady === true")

    # The filtered shot shows the filter bar actually working: the Real low chip on,
    # Audio chosen and a minimum discount set, so the count line proves it filtered.
    if spec.get("filter") == "real-lows":
        page.select_option("#minPct", "40")
        page.select_option("#sort", "saving")
        page.click(".chip-low")
        page.wait_for_timeout(250)

    if spec.get("scrollTo"):
        page.eval_on_selector(spec["scrollTo"], "el => el.scrollIntoView({block: 'start'})")
        page.wait_for_timeout(250)

    # A pixel scroll, for the phone shot: far enough down that the filter bar and real deal
    # cards are both in frame, which is what the phone layout needs to show.
    if spec.get("scrollY"):
        page.evaluate("y => window.scrollTo(0, y)", spec["scrollY"])
        page.wait_for_timeout(250)

    page.wait_for_timeout(350)
    target = OUT / spec["file"]
    page.screenshot(path=str(target), type="jpeg", quality=88)
    print(f"{spec['file']}: {vp['width']}x{vp['height']} -> {target.stat().st_size // 1024} KiB")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    specs = json.loads((REPO / "shots.json").read_text())
    httpd = serve()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(args=["--force-device-scale-factor=1"])
            page = browser.new_page()
            for spec in specs:
                shoot(page, spec)
            browser.close()
    finally:
        httpd.shutdown()
    return 0


if __name__ == "__main__":
    sys.exit(main())
