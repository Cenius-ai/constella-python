"""Constellation records, part D: Taurus, [redacted], Canis Major."""

PART_D = [
    {
        "id": "taurus",
        "name": "Taurus",
        "abbreviation": "Tau",
        "meaning": "The Bull",
        "hemispheres": ["north", "south"],
        "season": "winter",
        "bestMonths": [11, 12, 1, 2],
        "description": (
            "Orange Aldebaran is the bull's eye, with the V-shaped Hyades "
            "cluster as its face. Further along the horns lies the Pleiades, "
            "the most famous open cluster in the sky."
        ),
        "stars": [
            ("Aldebaran", "Alpha Tauri", 0.85, 65.3, "K5 III", "orange", 44, 58),
            ("Elnath", "Beta Tauri", 1.65, 134, "B7 III", "blue-white", 52, 14),
            ("Alcyone", "Eta Tauri", 2.85, 444, "B7 IIIe", "blue-white", 30, 34),
            ("Tianguan", "Zeta Tauri", 3.01, 417, "B2 III", "blue-white", 58, 26),
            ("Lambda Tau", "Lambda Tauri", 3.47, 370, "B3 V", "blue-white", 40, 24),
            ("Gamma Tau", "Gamma Tauri", 3.65, 154, "G9 III", "yellow", 64, 42),
        ],
    },
    {
        "id": "[redacted]",
        "name": "[redacted]",
        "abbreviation": "Gem",
        "meaning": "The Twins",
        "hemispheres": ["north", "south"],
        "season": "winter",
        "bestMonths": [12, 1, 2],
        "description": (
            "Castor and Pollux stand side by side at the heads of two lines of "
            "stars. Pollux is the brighter and the warmer of the pair; Castor "
            "is itself a family of six stars."
        ),
        "stars": [
            ("Pollux", "Beta Geminorum", 1.14, 33.8, "K0 III", "orange", 50, 18),
            ("Castor", "Alpha Geminorum", 1.58, 51.0, "A1 V", "white", 36, 16),
            ("Alhena", "Gamma Geminorum", 1.90, 109, "A1.5 IV", "white", 64, 74),
            ("Tejat", "Mu Geminorum", 2.87, 230, "M3 III", "red", 26, 50),
            ("Mebsuta", "Epsilon Geminorum", 2.98, 840, "G8 Ib", "yellow", 30, 36),
            ("Alzirr", "Xi Geminorum", 3.35, 57, "F5 IV", "yellow", 54, 58),
            ("Wasat", "Delta Geminorum", 3.53, 60.5, "F0 IV", "yellow", 44, 44),
        ],
    },
    {
        "id": "canis-major",
        "name": "Canis Major",
        "abbreviation": "CMa",
        "meaning": "The Greater Dog",
        "hemispheres": ["north", "south"],
        "season": "winter",
        "bestMonths": [12, 1, 2],
        "description": (
            "Sirius, the brightest star in the night sky, sits at the dog's "
            "collar and is only 8.6 light-years away. The rest of the "
            "constellation trails south through four more second-magnitude "
            "stars."
        ),
        "stars": [
            ("Sirius", "Alpha Canis Majoris", -1.46, 8.6, "A1 V", "blue-white", 34, 28),
            ("Adhara", "Epsilon Canis Majoris", 1.50, 430, "B2 II", "blue-white", 40, 66),
            ("Wezen", "Delta Canis Majoris", 1.83, 1600, "F8 Ia", "yellow", 50, 58),
            ("Mirzam", "Beta Canis Majoris", 1.98, 500, "B1 II-III", "blue-white", 26, 40),
            ("Aludra", "Eta Canis Majoris", 2.45, 2000, "B5 Ia", "blue-white", 62, 62),
            ("Furud", "Zeta Canis Majoris", 3.02, 336, "B2.5 V", "blue-white", 46, 82),
        ],
    },
]
