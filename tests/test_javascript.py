"""Tests for the shipped JavaScript.

Every delivered module must parse, must not bind the same identifier twice
(a load-time SyntaxError that blanks the whole app), and the dependency-free
modules are executed for real by tests/js/harness.mjs.
"""

import re
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NODE = shutil.which("node")

IMPORT_NAMED = re.compile(r"import\s*\{([^}]*)\}\s*from")
IMPORT_NAMESPACE = re.compile(r"import\s*\*\s*as\s+([A-Za-z0-9_$]+)")
IMPORT_DEFAULT = re.compile(r"import\s+([A-Za-z0-9_$]+)\s*(?:,\s*\{[^}]*\})?\s*from")


def js_files():
    return sorted(ROOT.glob("js/**/*.js")) + sorted((ROOT / "tests" / "js").glob("*.mjs"))


@unittest.skipUnless(NODE, "node is not installed in this environment")
class JavaScriptTest(unittest.TestCase):
    def test_every_module_parses(self):
        failures = []
        for script in js_files():
            result = subprocess.run(
                [NODE, "--check", str(script)], capture_output=True, text=True, check=False,
            )
            if result.returncode != 0:
                failures.append(f"{script.relative_to(ROOT)}: {result.stderr.strip()}")
        self.assertEqual(failures, [], "syntax errors:\n" + "\n".join(failures))

    def test_no_module_binds_an_identifier_twice(self):
        problems = []
        for script in js_files():
            text = script.read_text(encoding="utf-8")
            names = []
            for block in IMPORT_NAMED.findall(text):
                for entry in block.split(","):
                    entry = entry.strip()
                    if not entry:
                        continue
                    names.append(entry.split(" as ")[-1].strip())
            names.extend(IMPORT_NAMESPACE.findall(text))
            names.extend(IMPORT_DEFAULT.findall(text))
            seen = set()
            for name in names:
                if name in seen:
                    problems.append(f"{script.relative_to(ROOT)}: '{name}' bound twice")
                seen.add(name)
        self.assertEqual(problems, [], "\n".join(problems))

    def test_pure_modules_behave(self):
        harness = ROOT / "tests" / "js" / "harness.mjs"
        self.assertTrue(harness.is_file())
        result = subprocess.run([NODE, str(harness)], capture_output=True, text=True, check=False)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertRegex(result.stdout, r"\d+ javascript checks passed")

    def test_pages_load_each_script_once(self):
        for page in sorted(ROOT.glob("*.html")):
            srcs = re.findall(r'<script[^>]*src="([^"]+)"', page.read_text(encoding="utf-8"))
            with self.subTest(page=page.name):
                self.assertEqual(len(srcs), len(set(srcs)), "a script is included twice")

    def test_modules_do_not_reach_for_innerHTML_with_data(self):
        offenders = []
        for script in js_files():
            for number, line in enumerate(script.read_text(encoding="utf-8").splitlines(), start=1):
                if re.search(r"\.innerHTML\s*=", line) or "insertAdjacentHTML" in line or "document.write" in line:
                    offenders.append(f"{script.relative_to(ROOT)}:{number}")
        self.assertEqual(offenders, [], f"untrusted markup sinks: {offenders}")


if __name__ == "__main__":
    unittest.main()
