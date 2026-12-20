#!/usr/bin/env python3
"""Build ./data.json, the single content file Constella fetches at boot.

Authoring tool only: the shipped site never runs this. Run it after editing
anything under tools/catalogue/:

    python3 tools/generate_data.py

The output is deterministic, so re-running it produces a byte-identical file.
It fails loudly (non-zero exit) if the catalogue is inconsistent: a malformed
star row, a duplicate id, a quiz answer pointing at a constellation that does
not exist, or a month missing from either hemisphere.
"""

from __future__ import annotations

import json
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from catalogue.constellations_a import PART_A
from catalogue.constellations_b import PART_B
from catalogue.constellations_c import PART_C
from catalogue.constellations_d import PART_D
from catalogue.constellations_e import PART_E
from catalogue.constellations_f import PART_F
from catalogue.constellations_g import PART_G
from catalogue.constellations_h import PART_H
from catalogue.highlights_n1 import NORTH_1
from catalogue.highlights_n2 import NORTH_2
from catalogue.highlights_n3 import NORTH_3
from catalogue.highlights_n4 import NORTH_4
from catalogue.highlights_s1 import SOUTH_1
from catalogue.highlights_s2 import SOUTH_2
from catalogue.highlights_s3 import SOUTH_3
from catalogue.highlights_s4 import SOUTH_4
from catalogue.highlights_s5 import SOUTH_5
from catalogue.highlights_s6 import SOUTH_6
from catalogue.quiz_1 import QUIZ_1
from catalogue.quiz_2 import QUIZ_2
from catalogue.quiz_3 import QUIZ_3

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data.json"

CONSTELLATION_PARTS = [PART_A, PART_B, PART_C, PART_D, PART_E, PART_F, PART_G, PART_H]
NORTH_PARTS = [NORTH_1, NORTH_2, NORTH_3, NORTH_4]
SOUTH_PARTS = [SOUTH_1, SOUTH_2, SOUTH_3, SOUTH_4, SOUTH_5, SOUTH_6]
QUIZ_PARTS = [QUIZ_1, QUIZ_2, QUIZ_3]

# The curated star-hopping ring. Each constellation hops to the next one round
# the sky, and the last one hops back to Orion.
HOP_ORDER = [
    "orion", "taurus", "[redacted]", "canis-major", "canis-minor", "leo", "virgo",
    "bootes", "ursa-major", "ursa-minor", "cassiopeia", "draco", "cygnus",
    "lyra", "aquila", "sagittarius", "scorpius", "centaurus", "crux",
    "carina", "pegasus", "andromeda", "perseus", "auriga",
]

PROMPTS = [
    "Which constellation contains the star {star}?",
    "You spot {star} overhead. Which constellation are you looking at?",
    "Star-hop: {star} is in view. Which constellation does it belong to?",
]

VALID_COLOURS = {"blue-white", "white", "yellow", "orange", "red"}
VALID_SEASONS = {"winter", "spring", "summer", "autumn", "circumpolar"}
VALID_TYPES = {"meteor-shower", "planet", "eclipse", "deep-sky", "conjunction"}
VALID_VISIBILITY = {"naked-eye", "binocular", "telescope"}
VALID_DIFFICULTY = {"easy", "moderate", "hard"}


def slug(text: str) -> str:
    """ASCII, lower-case, dash-separated identifier."""
    plain = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    cleaned = "".join(ch if ch.isalnum() else "-" for ch in plain.lower())
    return "-".join(part for part in cleaned.split("-") if part)


def short_name(name: str, bayer: str, abbreviation: str) -> str:
    """Catalogue line for stars with no proper name: 'Epsilon UMi'."""
    if name.strip().lower() != bayer.strip().lower():
        return name
    return f"{bayer.split()[0]} {abbreviation}"


def build_constellations() -> tuple[list[dict], list[dict]]:
    constellations: list[dict] = []
    stars: list[dict] = []
    for record in [row for part in CONSTELLATION_PARTS for row in part]:
        rows = sorted(record["stars"], key=lambda row: row[2])
        entries = []
        for index, row in enumerate(rows, start=1):
            if len(row) != 8:
                raise ValueError(f"{record['id']}: star row needs 8 fields, got {len(row)}: {row}")
            name, bayer, magnitude, distance, spectral, colour, x, y = row
            if colour not in VALID_COLOURS:
                raise ValueError(f"{record['id']}: unknown colour {colour!r}")
            entries.append({
                "id": f"{record['id']}-{slug(name)}",
                "constellationId": record["id"],
                "name": short_name(name, bayer, record["abbreviation"]),
                "bayer": bayer,
                "magnitude": magnitude,
                "distanceLy": distance,
                "spectralType": spectral,
                "color": colour,
                "x": x,
                "y": y,
                "rank": index,
            })
        if record["season"] not in VALID_SEASONS:
            raise ValueError(f"{record['id']}: unknown season {record['season']!r}")
        stars.extend(entries)
        constellations.append({
            "id": record["id"],
            "name": record["name"],
            "abbreviation": record["abbreviation"],
            "meaning": record["meaning"],
            "hemispheres": record["hemispheres"],
            "season": record["season"],
            "bestMonths": record["bestMonths"],
            "starCount": len(entries),
            "brightestStarId": entries[0]["id"],
            "description": record["description"],
            "hopPrevId": "",
            "hopNextId": "",
        })
    by_id = {item["id"]: item for item in constellations}
    if len(by_id) != len(constellations):
        raise ValueError("duplicate constellation id")
    if sorted(by_id) != sorted(HOP_ORDER):
        raise ValueError("HOP_ORDER must list every constellation exactly once")
    for index, cid in enumerate(HOP_ORDER):
        by_id[cid]["hopPrevId"] = HOP_ORDER[index - 1]
        by_id[cid]["hopNextId"] = HOP_ORDER[(index + 1) % len(HOP_ORDER)]
    return constellations, stars


def build_highlights(known: dict[str, dict]) -> list[dict]:
    highlights: list[dict] = []
    for hemisphere, parts in (("north", NORTH_PARTS), ("south", SOUTH_PARTS)):
        for row in [item for part in parts for item in part]:
            if len(row) != 12:
                raise ValueError(f"highlight needs 12 fields, got {len(row)}: {row[1]!r}")
            (month, title, kind, start, end, peak, visibility, difficulty,
             constellation_id, summary, how_to_see, best_window) = row
            if kind not in VALID_TYPES:
                raise ValueError(f"{title}: unknown type {kind!r}")
            if visibility not in VALID_VISIBILITY:
                raise ValueError(f"{title}: unknown visibility {visibility!r}")
            if difficulty not in VALID_DIFFICULTY:
                raise ValueError(f"{title}: unknown difficulty {difficulty!r}")
            if constellation_id is not None and constellation_id not in known:
                raise ValueError(f"{title}: unknown constellation {constellation_id!r}")
            highlights.append({
                "id": f"{hemisphere[:1]}-{month:02d}-{slug(title)[:28]}",
                "hemisphere": hemisphere,
                "month": month,
                "title": title,
                "type": kind,
                "windowStart": start,
                "windowEnd": end,
                "peak": peak,
                "visibility": visibility,
                "difficulty": difficulty,
                "summary": summary,
                "howToSee": how_to_see,
                "bestViewingWindow": best_window,
                "constellationId": constellation_id,
            })
    ids = [item["id"] for item in highlights]
    if len(set(ids)) != len(ids):
        raise ValueError("duplicate highlight id")
    return highlights


def build_quiz(known: dict[str, dict], stars: list[dict]) -> list[dict]:
    star_index = {star["name"].lower(): star for star in stars}
    questions: list[dict] = []
    for index, row in enumerate(item for part in QUIZ_PARTS for item in part):
        star_name, correct_id, distractors, explanation, difficulty = row
        star = star_index.get(star_name.lower())
        if star is None:
            raise ValueError(f"quiz star {star_name!r} is not in any seeded constellation")
        if correct_id not in known:
            raise ValueError(f"quiz answer {correct_id!r} is not a constellation")
        for distractor in distractors:
            if distractor not in known:
                raise ValueError(f"quiz distractor {distractor!r} is not a constellation")
        choices = [
            {"label": known[other]["name"], "constellationId": other, "correct": False}
            for other in distractors
        ]
        choices.append({
            "label": known[correct_id]["name"],
            "constellationId": correct_id,
            "correct": True,
        })
        questions.append({
            "id": f"q-{slug(star_name)}",
            "prompt": PROMPTS[index % len(PROMPTS)].format(star=star_name),
            "startConstellationId": star["constellationId"],
            "startStarName": star_name,
            "correctConstellationId": correct_id,
            "choices": choices,
            "explanation": explanation,
            "difficulty": difficulty,
        })
    return questions


def check(data: dict) -> None:
    constellations = data["constellations"]
    months = {h: sorted({item["month"] for item in data["highlights"] if item["hemisphere"] == h})
              for h in ("north", "south")}
    problems = []
    if len(constellations) < 24:
        problems.append(f"only {len(constellations)} constellations")
    thin = [c["id"] for c in constellations if c["starCount"] < 5]
    if thin:
        problems.append(f"constellations with fewer than 5 stars: {thin}")
    for hemisphere, covered in months.items():
        if covered != list(range(1, 13)):
            problems.append(f"{hemisphere} highlights miss months: {covered}")
    if len(data["highlights"]) < 36:
        problems.append(f"only {len(data['highlights'])} highlights")
    if len(data["quiz"]) < 24:
        problems.append(f"only {len(data['quiz'])} quiz questions")
    for question in data["quiz"]:
        if sum(1 for choice in question["choices"] if choice["correct"]) != 1:
            problems.append(f"{question['id']} does not have exactly one correct choice")
        if len(question["choices"]) != 4:
            problems.append(f"{question['id']} does not have four choices")
    if problems:
        raise SystemExit("catalogue check failed: " + "; ".join(problems))


def main() -> None:
    constellations, stars = build_constellations()
    known = {item["id"]: item for item in constellations}
    data = {
        "meta": {
            "product": "Constella",
            "version": "1.0.0",
            "note": (
                "Curated seed catalogue. Star positions are stylised 0-100 "
                "chart values, not real coordinates; highlight windows are "
                "annual approximations, not ephemeris output."
            ),
        },
        "constellations": constellations,
        "stars": stars,
        "highlights": build_highlights(known),
        "quiz": build_quiz(known, stars),
    }
    check(data)
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n"
    OUT.write_text(payload, encoding="utf-8")
    print(
        f"wrote {OUT.name}: {len(constellations)} constellations, {len(stars)} stars, "
        f"{len(data['highlights'])} highlights, {len(data['quiz'])} quiz questions, "
        f"{len(payload) / 1024:.1f} KB"
    )


if __name__ == "__main__":
    main()
