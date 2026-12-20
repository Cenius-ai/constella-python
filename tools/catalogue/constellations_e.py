"""Constellation records, part E: Canis Minor, Crux, Centaurus."""

PART_E = [
    {
        "id": "canis-minor",
        "name": "Canis Minor",
        "abbreviation": "CMi",
        "meaning": "The Lesser Dog",
        "hemispheres": ["north", "south"],
        "season": "winter",
        "bestMonths": [12, 1, 2, 3],
        "description": (
            "A small constellation with only one brilliant star, but that star "
            "is Procyon, the eighth brightest in the sky. Procyon, Sirius and "
            "Betelgeuse form the Winter Triangle."
        ),
        "stars": [
            ("Procyon", "Alpha Canis Minoris", 0.34, 11.46, "F5 IV-V", "yellow", 40, 30),
            ("Gomeisa", "Beta Canis Minoris", 2.89, 162, "B8 Ve", "blue-white", 62, 38),
            ("Gamma CMi", "Gamma Canis Minoris", 4.33, 398, "K3 III", "orange", 30, 56),
            ("Epsilon CMi", "Epsilon Canis Minoris", 4.99, 183, "G6 III", "yellow", 44, 44),
            ("Zeta CMi", "Zeta Canis Minoris", 5.14, 625, "B8 II", "blue-white", 56, 50),
            ("Delta CMi", "Delta Canis Minoris", 5.25, 780, "F0 III", "yellow", 50, 62),
        ],
    },
    {
        "id": "crux",
        "name": "Crux",
        "abbreviation": "Cru",
        "meaning": "The Southern Cross",
        "hemispheres": ["south"],
        "season": "autumn",
        "bestMonths": [4, 5, 6],
        "description": (
            "The smallest constellation of all and the one that points south. "
            "Its long axis extended four and a half times leads to the south "
            "celestial pole, and beside it the dark Coalsack blots the Milky "
            "Way."
        ),
        "stars": [
            ("Acrux", "Alpha Crucis", 0.76, 321, "B0.5 IV", "blue-white", 50, 84),
            ("Mimosa", "Beta Crucis", 1.25, 279, "B1 IV", "blue-white", 74, 44),
            ("Gacrux", "Gamma Crucis", 1.63, 88.6, "M3.5 III", "red", 50, 12),
            ("Imai", "Delta Crucis", 2.79, 345, "B2 IV", "blue-white", 28, 50),
            ("Ginan", "Epsilon Crucis", 3.59, 230, "K3 III", "orange", 56, 58),
        ],
    },
    {
        "id": "centaurus",
        "name": "Centaurus",
        "abbreviation": "Cen",
        "meaning": "The Centaur",
        "hemispheres": ["south"],
        "season": "autumn",
        "bestMonths": [4, 5, 6],
        "description": (
            "Home to Alpha Centauri, the nearest bright star system to the Sun "
            "at 4.4 light-years, and to Omega Centauri, the finest globular "
            "cluster in the sky."
        ),
        "stars": [
            ("Rigil Kentaurus", "Alpha Centauri", -0.27, 4.4, "G2 V", "yellow", 36, 82),
            ("Hadar", "Beta Centauri", 0.61, 392, "B1 III", "blue-white", 30, 70),
            ("Menkent", "Theta Centauri", 2.06, 58.8, "K0 III", "orange", 52, 40),
            ("Muhlifain", "Gamma Centauri", 2.20, 130, "A1 IV", "white", 46, 54),
            ("Epsilon Cen", "Epsilon Centauri", 2.29, 380, "B1 III", "blue-white", 58, 60),
            ("Zeta Cen", "Zeta Centauri", 2.55, 382, "B2.5 IV", "blue-white", 58, 52),
            ("Delta Cen", "Delta Centauri", 2.58, 400, "B2 IV", "blue-white", 66, 36),
        ],
    },
]
