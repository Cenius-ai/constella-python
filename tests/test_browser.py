"""End-to-end smoke tests in headless Chromium.

Serves the folder over plain http exactly as the README documents, then loads
every route and asserts the rendered DOM contains the seeded content — and that
the console stays clean. Skipped automatically when Chromium is unavailable.
"""

import shutil
import socket
import subprocess
import tempfile
import time
import unittest
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CHROMIUM = shutil.which("chromium") or shutil.which("chromium-browser") or shutil.which("google-chrome")

ERROR_PATTERNS = (
    "Uncaught",
    "SyntaxError",
    "TypeError",
    "ReferenceError",
    "Failed to load resource",
    "has already been declared",
)


def free_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


@unittest.skipUnless(CHROMIUM, "headless Chromium is not available here")
class BrowserSmokeTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.port = free_port()
        cls.server = subprocess.Popen(
            ["python3", "-m", "http.server", str(cls.port), "--bind", "127.0.0.1"],
            cwd=str(ROOT), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        deadline = time.time() + 20
        while time.time() < deadline:
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{cls.port}/", timeout=2):
                    break
            except Exception:  # noqa: BLE001 - the server simply is not up yet
                time.sleep(0.3)
        else:
            cls.server.terminate()
            raise RuntimeError("static server did not start")

    @classmethod
    def tearDownClass(cls):
        cls.server.terminate()
        cls.server.wait(timeout=10)

    def render(self, path, budget=6000, extra=()):
        profile = tempfile.mkdtemp(prefix="constella-chrome-")
        result = subprocess.run(
            [
                CHROMIUM, "--headless=new", "--no-sandbox", "--disable-gpu",
                "--disable-dev-shm-usage", f"--user-data-dir={profile}",
                "--enable-logging=stderr", f"--virtual-time-budget={budget}",
                *extra,
                "--dump-dom", f"http://127.0.0.1:{self.port}{path}",
            ],
            capture_output=True, text=True, check=False, timeout=120,
        )
        self.assertEqual(result.returncode, 0, result.stderr[-2000:])
        console = [line for line in result.stderr.splitlines()
                   if "CONSOLE" in line and "[constella] catalogue loaded" not in line]
        for pattern in ERROR_PATTERNS:
            offending = [line for line in console if pattern in line]
            self.assertEqual(offending, [], f"{path}: javascript error(s): {offending}")
        return result.stdout

    def test_library_renders_the_whole_catalogue(self):
        dom = self.render("/")
        self.assertIn("12 of 24 constellations", dom)
        self.assertEqual(dom.count("card--link"), 12)
        self.assertIn("Andromeda", dom)
        self.assertIn("Alpheratz", dom)

    def test_constellation_guide_renders_stars_and_hops(self):
        dom = self.render("/#/constellation/orion")
        self.assertIn("Brightest stars", dom)
        self.assertIn("Alpha Orionis", dom)
        self.assertIn("Beta Orionis", dom)
        self.assertIn("Next hop: Taurus", dom)
        self.assertIn("Previous hop: Auriga", dom)

    def test_calendar_renders_twelve_tiles(self):
        dom = self.render("/#/calendar")
        self.assertEqual(dom.count("month-tile__name"), 12)
        self.assertIn("Northern sky", dom)
        self.assertIn("Southern sky", dom)
        self.assertIn("How to see it", dom)

    def test_quiz_start_panel_shows_the_demo_history(self):
        dom = self.render("/#/quiz")
        self.assertIn("Runs played", dom)
        self.assertIn("Personal best", dom)
        self.assertIn("Start a new run", dom)

    def test_profile_shows_the_seeded_demo_profile(self):
        dom = self.render("/#/profile")
        self.assertIn("Hello, cenius", dom)
        self.assertIn("Best score", dom)
        self.assertIn("Reset all local data", dom)

    def test_unknown_route_falls_back_to_the_library(self):
        dom = self.render("/#/this-is-not-a-route")
        self.assertIn("12 of 24 constellations", dom)

    def test_unknown_constellation_shows_a_not_found_panel(self):
        dom = self.render("/#/constellation/notreal")
        self.assertIn("We do not have that constellation", dom)
        self.assertIn("Back to the library", dom)

    def test_sibling_static_page_boots_at_its_own_route(self):
        dom = self.render("/calendar.html")
        self.assertIn("What to look for this month", dom)
        self.assertEqual(dom.count("month-tile__name"), 12)

    def test_quiz_history_page_renders_saved_runs(self):
        dom = self.render("/#/quiz/history")
        self.assertIn("Saved runs", dom)
        self.assertIn("Clear history", dom)
        self.assertIn("/10", dom)


    def test_interactive_driver_completes_the_primary_flows(self):
        dom = self.render("/tests/interactive.html", budget=200000)
        self.assertIn("<title>INTERACTIVE OK</title>", dom)

    def test_responsive_driver_finds_no_sideways_scroll(self):
        dom = self.render("/tests/responsive.html", budget=200000)
        self.assertIn("<title>RESPONSIVE OK</title>", dom)


    def test_theme_toggle_and_prepaint_persistence(self):
        dom = self.render("/tests/theme.html", budget=90000)
        self.assertIn("<title>THEME OK</title>", dom)


    def test_the_app_stays_usable_when_storage_is_blocked(self):
        quiz = self.render("/#/quiz", extra=("--disable-local-storage",))
        self.assertIn("Device storage is unavailable", quiz)
        self.assertIn("Star-hopping quiz", quiz)
        profile = self.render("/#/profile", extra=("--disable-local-storage",))
        self.assertIn("blocking local storage", profile)
        self.assertIn("Hello, cenius", profile)


if __name__ == "__main__":
    unittest.main()
