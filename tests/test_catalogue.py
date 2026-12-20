"""Tests for the shipped catalogue (data.json).

These assert the promises the UI makes: complete star tables, every month
covered in both hemispheres, referential integrity, and a payload that stays
inside the 200 KB budget.
"""

import json
import unittest
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "data.json"

COLOURS = {"blue-white", "white", "yellow", "orange", "red"}
SEASONS = {"winter", "spring", "summer", "autumn", "circumpolar"}
TYPES = {"meteor-shower", "planet", "eclipse", "deep-sky", "conjunction"}
VISIBILITY = {"naked-eye", "binocular", "telescope"}
DIFFICULTY = {"easy", "moderate", "hard"}


def load():
    with DATA_PATH.open(encoding="utf-8") as handle:
        return json.load(handle)


class CatalogueTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = load()
        cls.constellations = cls.data["constellations"]
        cls.stars = cls.data["stars"]
        cls.highlights = cls.data["highlights"]
        cls.quiz = cls.data["quiz"]
        cls.by_id = {item["id"]: item for item in cls.constellations}

    def test_file_is_present_and_within_budget(self):
        self.assertTrue(DATA_PATH.is_file(), "data.json must ship at the project root")
        size_kb = DATA_PATH.stat().st_size / 1024
        self.assertLess(size_kb, 200, f"data.json is {size_kb:.1f} KB, over the 200 KB budget")

    def test_top_level_shape(self):
        for key in ("meta", "constellations", "stars", "highlights", "quiz"):
            self.assertIn(key, self.data)
        self.assertEqual(len(self.constellations), 24)
        self.assertGreaterEqual(len(self.stars), 144)
        self.assertGreaterEqual(len(self.highlights), 36)
        self.assertGreaterEqual(len(self.quiz), 24)

    def test_constellation_records_are_complete(self):
        seen = set()
        for item in self.constellations:
            with self.subTest(constellation=item.get("id")):
                self.assertNotIn(item["id"], seen, "duplicate constellation id")
                seen.add(item["id"])
                self.assertRegex(item["id"], r"^[a-z0-9-]+$")
                for field in ("name", "abbreviation", "meaning", "description"):
                    self.assertTrue(item[field].strip(), f"{field} is empty")
                self.assertEqual(len(item["abbreviation"]), 3)
                self.assertTrue(set(item["hemispheres"]) <= {"north", "south"})
                self.assertIn(item["season"], SEASONS)
                self.assertTrue(item["bestMonths"])
                self.assertTrue(all(1 <= month <= 12 for month in item["bestMonths"]))

    def test_every_constellation_has_a_brightest_first_star_table(self):
        grouped = {}
        for star in self.stars:
            grouped.setdefault(star["constellationId"], []).append(star)
        for constellation in self.constellations:
            stars = grouped.get(constellation["id"], [])
            with self.subTest(constellation=constellation["id"]):
                self.assertGreaterEqual(len(stars), 5)
                self.assertEqual(constellation["starCount"], len(stars))
                ordered = sorted(stars, key=lambda star: star["rank"])
                magnitudes = [star["magnitude"] for star in ordered]
                self.assertEqual(magnitudes, sorted(magnitudes), "stars must be ranked brightest first")
                self.assertEqual(ordered[0]["id"], constellation["brightestStarId"])
                self.assertEqual([star["rank"] for star in ordered], list(range(1, len(ordered) + 1)))

    def test_star_records_are_well_formed(self):
        for star in self.stars:
            with self.subTest(star=star.get("id")):
                self.assertIn(star["constellationId"], self.by_id)
                self.assertIn(star["color"], COLOURS)
                self.assertIsInstance(star["magnitude"], (int, float))
                self.assertGreater(star["distanceLy"], 0)
                self.assertTrue(star["spectralType"].strip())
                self.assertTrue(star["bayer"].strip())
                self.assertTrue(0 <= star["x"] <= 100 and 0 <= star["y"] <= 100)

    def test_highlights_cover_every_month_in_both_hemispheres(self):
        for hemisphere in ("north", "south"):
            months = {item["month"] for item in self.highlights if item["hemisphere"] == hemisphere}
            with self.subTest(hemisphere=hemisphere):
                self.assertEqual(months, set(range(1, 13)))

    def test_highlight_records_are_well_formed(self):
        for item in self.highlights:
            with self.subTest(highlight=item.get("id")):
                self.assertIn(item["hemisphere"], {"north", "south"})
                self.assertIn(item["type"], TYPES)
                self.assertIn(item["visibility"], VISIBILITY)
                self.assertIn(item["difficulty"], DIFFICULTY)
                start = date.fromisoformat(item["windowStart"])
                end = date.fromisoformat(item["windowEnd"])
                self.assertLessEqual(start, end)
                if item["peak"] is not None:
                    peak = date.fromisoformat(item["peak"])
                    self.assertTrue(start <= peak <= end, "peak must fall inside the window")
                self.assertGreater(len(item["summary"]), 40)
                self.assertGreater(len(item["howToSee"]), 40)
                self.assertTrue(item["bestViewingWindow"].strip())
                if item["constellationId"] is not None:
                    self.assertIn(item["constellationId"], self.by_id)

    def test_quiz_questions_are_answerable(self):
        star_names = {star["name"].lower(): star for star in self.stars}
        for question in self.quiz:
            with self.subTest(question=question.get("id")):
                self.assertIn(question["startStarName"].lower(), star_names)
                self.assertEqual(
                    star_names[question["startStarName"].lower()]["constellationId"],
                    question["startConstellationId"],
                )
                self.assertIn(question["correctConstellationId"], self.by_id)
                self.assertEqual(len(question["choices"]), 4)
                labels = [choice["label"] for choice in question["choices"]]
                self.assertEqual(len(set(labels)), 4, "choices must be distinct")
                correct = [choice for choice in question["choices"] if choice["correct"]]
                self.assertEqual(len(correct), 1)
                self.assertEqual(correct[0]["constellationId"], question["correctConstellationId"])
                for choice in question["choices"]:
                    self.assertIn(choice["constellationId"], self.by_id)
                self.assertIn(question["startStarName"], question["prompt"])
                self.assertGreater(len(question["explanation"]), 30)

    def test_star_hopping_route_is_one_closed_ring(self):
        hops = {item["id"]: item["hopNextId"] for item in self.constellations}
        previous = {item["id"]: item["hopPrevId"] for item in self.constellations}
        for cid, nxt in hops.items():
            self.assertIn(nxt, self.by_id, f"{cid} hops to an unknown constellation")
            self.assertEqual(previous[nxt], cid, "hop links must be symmetrical")
        visited = []
        cursor = self.constellations[0]["id"]
        for _ in range(len(self.constellations)):
            visited.append(cursor)
            cursor = hops[cursor]
        self.assertEqual(len(set(visited)), len(self.constellations))
        self.assertEqual(cursor, self.constellations[0]["id"], "the hop route must close into a ring")

    def test_content_is_real_not_placeholder(self):
        blob = json.dumps(self.data).lower()
        for forbidden in ("lorem", "ipsum", "foo@bar", "test test", "placeholder", "todo"):
            self.assertNotIn(forbidden, blob)

    def test_generator_reproduces_the_shipped_file(self):
        import subprocess
        import sys

        before = DATA_PATH.read_bytes()
        result = subprocess.run(
            [sys.executable, str(ROOT / "tools" / "generate_data.py")],
            capture_output=True, text=True, check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(DATA_PATH.read_bytes(), before, "`python3 tools/generate_data.py` must be deterministic")


if __name__ == "__main__":
    unittest.main()
