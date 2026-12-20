"""Tests for the static site itself.

Everything the browser is asked for must exist at the exact path it is asked
for, every reference must be relative (the sandbox has no internet), and no
page may rely on an inline script that a strict CSP would block.
"""

import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = ["index.html", "constellations.html", "calendar.html", "quiz.html", "profile.html"]

ATTR_REF = re.compile(r'(?:src|href)\s*=\s*"([^"]+)"')
CSS_URL = re.compile(r'url\(([^)]+)\)')
JS_IMPORT = re.compile(r'(?:from|import)\s+"([^"]+)"')
HASH_ROUTE = re.compile(r'["\'(]#(/[A-Za-z0-9/:_-]*)')

EXTERNAL = re.compile(r'^(?:[a-z]+:)?//', re.IGNORECASE)
SKIP_SCHEMES = ("data:", "mailto:", "tel:", "blob:")
# SVG/XML namespaces are not network requests.
XML_NAMESPACES = ("http://www.w3.org/", "http://www.w3.org/2000/svg", "http://www.w3.org/1999/xhtml")

ROUTE_TEMPLATES = []


def css_files():
    return sorted(ROOT.glob("css/**/*.css"))


def js_files():
    return sorted(ROOT.glob("js/**/*.js"))


def local_ref(value):
    """Return the on-disk target for a relative reference, or None to skip."""
    value = value.strip()
    if not value or value.startswith("#"):
        return None
    if value.startswith(SKIP_SCHEMES):
        return None
    if EXTERNAL.match(value):
        return None
    return value.split("?")[0].split("#")[0]


def discover_routes():
    routes = []
    source = (ROOT / "js" / "routes.js").read_text(encoding="utf-8")
    for path in re.findall(r'path:\s*"(/[^"]*)"', source):
        routes.append(path)
    return routes


def route_matches(path, template):
    parts = [part for part in template.split("/") if part]
    segments = [segment for segment in path.split("/") if segment]
    for index, part in enumerate(parts):
        optional = part.endswith("?")
        if part.startswith(":"):
            if index >= len(segments):
                return optional
            continue
        if index >= len(segments) or part != segments[index]:
            return False
    return len(segments) <= len(parts) or parts[-1].endswith("?")


class StaticSiteTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.routes = discover_routes()

    def test_entry_pages_exist_at_the_root(self):
        for page in PAGES:
            with self.subTest(page=page):
                self.assertTrue((ROOT / page).is_file(), f"{page} must sit at the project root")

    def test_pages_declare_their_own_route(self):
        for page in PAGES:
            html = (ROOT / page).read_text(encoding="utf-8")
            match = re.search(r'<body[^>]*data-route="([^"]+)"', html)
            with self.subTest(page=page):
                self.assertIsNotNone(match, "every entry page declares data-route")
                path = match.group(1).lstrip("#")
                self.assertTrue(
                    any(route_matches(path, template) for template in self.routes),
                    f"{page} points at {path}, which is not in the route table",
                )

    def test_pages_have_the_accessibility_scaffolding(self):
        for page in PAGES:
            html = (ROOT / page).read_text(encoding="utf-8")
            with self.subTest(page=page):
                self.assertIn('<html lang="en"', html)
                self.assertIn('name="viewport"', html)
                self.assertIn("width=device-width", html)
                self.assertNotIn("user-scalable=no", html)
                self.assertRegex(html, r"<title>[^<]+</title>")
                self.assertIn('class="skip-link"', html)
                self.assertIn('id="main"', html)
                self.assertIn('id="route-announcer"', html)
                self.assertEqual(len(re.findall(r"<h1[\s>]", html)), 1, "exactly one h1 per page shell")

    def test_no_inline_script_or_event_handlers(self):
        for page in PAGES:
            html = (ROOT / page).read_text(encoding="utf-8")
            with self.subTest(page=page):
                self.assertIsNone(re.search(r"<script(?![^>]*\bsrc=)[^>]*>", html),
                                  "inline scripts break under a strict CSP")
                self.assertIsNone(re.search(r"\son[a-z]+\s*=", html),
                                  "inline event handlers break under a strict CSP")

    def test_every_referenced_asset_exists_where_it_is_asked_for(self):
        missing = []
        for page in PAGES:
            html = (ROOT / page).read_text(encoding="utf-8")
            for raw in ATTR_REF.findall(html):
                target = local_ref(raw)
                if target is None:
                    continue
                resolved = (ROOT / target.lstrip("./")).resolve()
                if not resolved.exists():
                    missing.append(f"{page} -> {raw}")
        self.assertEqual(missing, [], f"referenced files that do not exist: {missing}")

    def test_css_url_references_exist(self):
        missing = []
        for sheet in css_files():
            for raw in CSS_URL.findall(sheet.read_text(encoding="utf-8")):
                target = local_ref(raw.strip("'\""))
                if target is None:
                    continue
                resolved = (sheet.parent / target).resolve()
                if not resolved.exists():
                    missing.append(f"{sheet.relative_to(ROOT)} -> {raw}")
        self.assertEqual(missing, [], f"css assets that do not exist: {missing}")

    def test_no_page_css_or_script_talks_to_another_host(self):
        offenders = []
        for path in list(ROOT.glob("*.html")) + css_files() + js_files():
            text = path.read_text(encoding="utf-8")
            for match in EXTERNAL.finditer(text):
                start = max(0, match.start() - 40)
                snippet = text[start:match.end() + 40]
                if any(namespace in text[match.start():match.end() + 30] for namespace in XML_NAMESPACES):
                    continue
                offenders.append(f"{path.relative_to(ROOT)}: {snippet.strip()}")
        self.assertEqual(offenders, [], f"the sandbox has no internet: {offenders}")

    def test_every_javascript_import_resolves(self):
        missing = []
        for script in js_files():
            for raw in JS_IMPORT.findall(script.read_text(encoding="utf-8")):
                if not raw.startswith("."):
                    missing.append(f"{script.relative_to(ROOT)} -> {raw} (bare specifier, no bundler shipped)")
                    continue
                resolved = (script.parent / raw).resolve()
                if not resolved.is_file():
                    missing.append(f"{script.relative_to(ROOT)} -> {raw}")
        self.assertEqual(missing, [], f"unresolvable imports: {missing}")

    def test_every_hash_route_in_the_ui_is_a_real_route(self):
        unknown = []
        for path in list(ROOT.glob("*.html")) + js_files():
            text = path.read_text(encoding="utf-8")
            for route in set(HASH_ROUTE.findall(text)):
                if route in ("/",):
                    continue
                if not any(route_matches(route, template) for template in self.routes):
                    unknown.append(f"{path.relative_to(ROOT)} -> #{route}")
        self.assertEqual(unknown, [], f"links that no view handles: {unknown}")

    def test_fonts_are_vendored_and_declared_locally(self):
        fonts = sorted((ROOT / "assets" / "fonts").glob("*.woff2"))
        self.assertGreaterEqual(len(fonts), 2, "the committed display and body faces must be vendored")
        tokens = (ROOT / "css" / "tokens.css").read_text(encoding="utf-8")
        self.assertIn("Patrick Hand", tokens)
        self.assertIn("Nunito", tokens)
        for font in fonts:
            with self.subTest(font=font.name):
                self.assertIn(f'../assets/fonts/{font.name}', tokens)

    def test_nothing_ships_from_the_authoring_tools(self):
        self.assertTrue((ROOT / "tools" / "generate_data.py").is_file())
        for page in PAGES:
            self.assertNotIn("tools/", (ROOT / page).read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
