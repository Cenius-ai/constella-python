"""Constellation records, part B: Cassiopeia, Cygnus, Lyra."""

PART_B = [
    {
        "id": "cassiopeia",
        "name": "Cassiopeia",
        "abbreviation": "Cas",
        "meaning": "The Seated Queen",
        "hemispheres": ["north"],
        "season": "circumpolar",
        "bestMonths": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        "description": (
            "Five bright stars make a ragged W that wheels around the pole "
            "opposite the Big Dipper, which makes it one of the easiest shapes "
            "in the sky to find at any time of year."
        ),
        "stars": [
            ("Schedar", "Alpha Cassiopeiae", 2.24, 228, "K0 IIIa", "orange", 30, 54),
            ("Caph", "Beta Cassiopeiae", 2.28, 54.7, "F2 III-IV", "yellow", 12, 30),
            ("Gamma Cas", "Gamma Cassiopeiae", 2.47, 550, "B0.5 IVe", "blue-white", 50, 28),
            ("Ruchbah", "Delta Cassiopeiae", 2.68, 99.4, "A5 III-IV", "white", 70, 56),
            ("Segin", "Epsilon Cassiopeiae", 3.38, 410, "B2 III", "blue-white", 88, 30),
        ],
    },
    {
        "id": "cygnus",
        "name": "Cygnus",
        "abbreviation": "Cyg",
        "meaning": "The Swan",
        "hemispheres": ["north"],
        "season": "summer",
        "bestMonths": [6, 7, 8, 9],
        "description": (
            "The Northern Cross flies down the Milky Way between Deneb and "
            "Albireo. Star-hopping from Vega to Deneb and then south along the "
            "cross is one of the smoothest routes in the summer sky."
        ),
        "stars": [
            ("Deneb", "Alpha Cygni", 1.25, 2615, "A2 Ia", "white", 50, 10),
            ("Sadr", "Gamma Cygni", 2.23, 1800, "F8 Ib", "yellow", 50, 44),
            ("Gienah", "Epsilon Cygni", 2.48, 72.7, "K0 III", "orange", 16, 50),
            ("Delta Cyg", "Delta Cygni", 2.87, 165, "B9.5 III", "blue-white", 84, 46),
            ("Albireo", "Beta Cygni", 3.05, 430, "K3 II", "orange", 50, 88),
            ("Zeta Cyg", "Zeta Cygni", 3.21, 143, "G8 III", "yellow", 64, 62),
        ],
    },
    {
        "id": "lyra",
        "name": "Lyra",
        "abbreviation": "Lyr",
        "meaning": "The Lyre",
        "hemispheres": ["north"],
        "season": "summer",
        "bestMonths": [6, 7, 8],
        "description": (
            "A small parallelogram of stars hangs below brilliant Vega. Between "
            "Zeta and Epsilon Lyrae sits the Double Double, two pairs of stars "
            "that split apart in a small telescope."
        ),
        "stars": [
            ("Vega", "Alpha Lyrae", 0.03, 25.0, "A0 Va", "blue-white", 46, 14),
            ("Sulafat", "Gamma Lyrae", 3.25, 620, "B9 III", "blue-white", 58, 68),
            ("Sheliak", "Beta Lyrae", 3.52, 960, "B8 II", "blue-white", 36, 62),
            ("Delta Lyr", "Delta Lyrae", 4.30, 900, "M4 II", "red", 46, 52),
            ("Zeta Lyr", "Zeta Lyrae", 4.36, 154, "Am", "white", 44, 30),
            ("Epsilon Lyr", "Epsilon Lyrae", 4.59, 162, "A5 V", "white", 58, 34),
        ],
    },
]
