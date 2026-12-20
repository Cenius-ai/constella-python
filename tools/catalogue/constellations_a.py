"""Constellation records, part A: Orion, Ursa Major, Ursa Minor.

Star tuples are always exactly:
    (name, bayer, magnitude, distance_ly, spectral, colour, x, y)
x/y are stylised 0-100 sky-chart positions, never real coordinates.
"""

PART_A = [
    {
        "id": "orion",
        "name": "Orion",
        "abbreviation": "Ori",
        "meaning": "The Hunter",
        "hemispheres": ["north", "south"],
        "season": "winter",
        "bestMonths": [12, 1, 2, 3],
        "description": (
            "Orion straddles the celestial equator, so almost everyone on Earth "
            "can see it. Its three evenly spaced belt stars point one way to "
            "Sirius and the other to Aldebaran, and the sword below the belt "
            "hides the Orion Nebula."
        ),
        "stars": [
            ("Rigel", "Beta Orionis", 0.13, 860, "B8 Ia", "blue-white", 74, 84),
            ("Betelgeuse", "Alpha Orionis", 0.42, 548, "M1-2 Ia-ab", "red", 72, 20),
            ("Saiph", "Kappa Orionis", 1.19, 650, "B0.5 Ia", "blue-white", 28, 82),
            ("Bellatrix", "Gamma Orionis", 1.64, 250, "B2 III", "blue-white", 28, 22),
            ("Alnilam", "Epsilon Orionis", 1.69, 2000, "B0 Ia", "blue-white", 50, 50),
            ("Alnitak", "Zeta Orionis", 1.77, 1260, "O9.7 Ib", "blue-white", 62, 52),
            ("Mintaka", "Delta Orionis", 2.23, 1200, "O9.5 II", "blue-white", 38, 48),
        ],
    },
    {
        "id": "ursa-major",
        "name": "Ursa Major",
        "abbreviation": "UMa",
        "meaning": "The Great Bear",
        "hemispheres": ["north"],
        "season": "circumpolar",
        "bestMonths": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        "description": (
            "The seven bright stars of the Big Dipper are the rump and tail of "
            "a much larger bear. Merak and Dubhe, at the outer edge of the bowl, "
            "point straight at Polaris."
        ),
        "stars": [
            ("Alioth", "Epsilon Ursae Majoris", 1.77, 82.6, "A1 III-IVp", "white", 62, 38),
            ("Dubhe", "Alpha Ursae Majoris", 1.79, 123, "K0 III", "orange", 24, 36),
            ("Alkaid", "Eta Ursae Majoris", 1.86, 103.9, "B3 V", "blue-white", 88, 54),
            ("Mizar", "Zeta Ursae Majoris", 2.23, 82.9, "A2 Vp", "white", 74, 44),
            ("Merak", "Beta Ursae Majoris", 2.37, 79.7, "A1 V", "white", 26, 54),
            ("Phecda", "Gamma Ursae Majoris", 2.44, 83.2, "A0 Ve", "white", 42, 58),
            ("Megrez", "Delta Ursae Majoris", 3.31, 58.4, "A3 V", "white", 46, 40),
        ],
    },
    {
        "id": "ursa-minor",
        "name": "Ursa Minor",
        "abbreviation": "UMi",
        "meaning": "The Little Bear",
        "hemispheres": ["north"],
        "season": "circumpolar",
        "bestMonths": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        "description": (
            "The Little Dipper is faint except for Polaris at the tip of its "
            "handle. Because Polaris sits almost exactly above the north "
            "celestial pole, the whole sky appears to wheel around it."
        ),
        "stars": [
            ("Polaris", "Alpha Ursae Minoris", 1.98, 447, "F7 Ib", "yellow", 50, 8),
            ("Kochab", "Beta Ursae Minoris", 2.08, 130.9, "K4 III", "orange", 74, 66),
            ("Pherkad", "Gamma Ursae Minoris", 3.05, 487, "A3 II-III", "white", 66, 54),
            ("Epsilon Ursae Minoris", "Epsilon Ursae Minoris", 4.22, 347, "G5 III", "yellow", 52, 30),
            ("Zeta Ursae Minoris", "Zeta Ursae Minoris", 4.29, 369, "A3 Vn", "white", 64, 36),
            ("Yildun", "Delta Ursae Minoris", 4.35, 183, "A1 V", "white", 44, 20),
            ("Eta Ursae Minoris", "Eta Ursae Minoris", 4.95, 97, "F5 V", "white", 50, 52),
        ],
    },
]
