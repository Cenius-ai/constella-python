"""Constellation records, part G: Andromeda, Perseus, Auriga."""

PART_G = [
    {
        "id": "andromeda",
        "name": "Andromeda",
        "abbreviation": "And",
        "meaning": "The Chained Princess",
        "hemispheres": ["north"],
        "season": "autumn",
        "bestMonths": [9, 10, 11],
        "description": (
            "A chain of stars running north-east from the Great Square of "
            "Pegasus. Two hops along the chain from Mirach takes you to the "
            "Andromeda Galaxy, the farthest object most people ever see with "
            "the naked eye."
        ),
        "stars": [
            ("Alpheratz", "Alpha Andromedae", 2.06, 97, "B8 IVp", "blue-white", 12, 70),
            ("Mirach", "Beta Andromedae", 2.06, 197, "M0 III", "red", 44, 46),
            ("Almach", "Gamma Andromedae", 2.10, 350, "K3 IIb", "orange", 72, 22),
            ("Delta And", "Delta Andromedae", 3.27, 105, "K3 III", "orange", 30, 58),
            ("Mu And", "Mu Andromedae", 3.87, 130, "A5 V", "white", 56, 34),
            ("Upsilon And", "Upsilon Andromedae", 4.09, 44, "F8 V", "yellow", 84, 14),
        ],
    },
    {
        "id": "perseus",
        "name": "Perseus",
        "abbreviation": "Per",
        "meaning": "The Hero",
        "hemispheres": ["north"],
        "season": "autumn",
        "bestMonths": [10, 11, 12, 1],
        "description": (
            "A loose arc of stars between Cassiopeia and the Pleiades, with the "
            "winking variable star Algol at its heart and a pair of bright open "
            "clusters hanging off the eastern edge."
        ),
        "stars": [
            ("Mirfak", "Alpha Persei", 1.79, 510, "F5 Ib", "yellow", 46, 42),
            ("Algol", "Beta Persei", 2.12, 90, "B8 V", "blue-white", 58, 34),
            ("Zeta Per", "Zeta Persei", 2.85, 750, "B1 Ib", "blue-white", 66, 28),
            ("Epsilon Per", "Epsilon Persei", 2.90, 640, "B0.5 V", "blue-white", 72, 22),
            ("Gamma Per", "Gamma Persei", 2.93, 243, "G8 III", "yellow", 40, 50),
            ("Delta Per", "Delta Persei", 3.01, 520, "B5 III", "blue-white", 34, 58),
        ],
    },
    {
        "id": "auriga",
        "name": "Auriga",
        "abbreviation": "Aur",
        "meaning": "The Charioteer",
        "hemispheres": ["north"],
        "season": "winter",
        "bestMonths": [12, 1, 2, 3],
        "description": (
            "A flattened pentagon with golden Capella at one corner. The three "
            "faintest \"kids\" cluster below Capella, and the Milky Way runs "
            "through the middle of the shape."
        ),
        "stars": [
            ("Capella", "Alpha Aurigae", 0.08, 42.9, "G8 III", "yellow", 40, 18),
            ("Menkalinan", "Beta Aurigae", 1.90, 82, "A1 IV", "white", 62, 28),
            ("Theta Aur", "Theta Aurigae", 2.65, 173, "A0p Si", "white", 58, 46),
            ("Hassaleh", "Iota Aurigae", 2.69, 512, "K3 II", "orange", 34, 44),
            ("Al Anz", "Epsilon Aurigae", 2.99, 2030, "A8 Ib", "white", 46, 50),
            ("Delta Aur", "Delta Aurigae", 3.72, 140, "K0 III", "orange", 52, 56),
        ],
    },
]
