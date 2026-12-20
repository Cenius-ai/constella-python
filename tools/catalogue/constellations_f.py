"""Constellation records, part F: Aquila, Bo\u00f6tes, Virgo."""

PART_F = [
    {
        "id": "aquila",
        "name": "Aquila",
        "abbreviation": "Aql",
        "meaning": "The Eagle",
        "hemispheres": ["north", "south"],
        "season": "summer",
        "bestMonths": [7, 8, 9],
        "description": (
            "Altair is the southern corner of the Summer Triangle and spins so "
            "fast that it is measurably flattened. Flanking stars Tarazed and "
            "Alshain make the eagle's neck."
        ),
        "stars": [
            ("Altair", "Alpha Aquilae", 0.76, 16.7, "A7 V", "white", 44, 34),
            ("Tarazed", "Gamma Aquilae", 2.72, 395, "K3 II", "orange", 34, 28),
            ("Zeta Aql", "Zeta Aquilae", 2.99, 83, "A0 Vn", "white", 58, 20),
            ("Theta Aql", "Theta Aquilae", 3.23, 289, "B9.5 III", "blue-white", 62, 26),
            ("Delta Aql", "Delta Aquilae", 3.36, 50.5, "F0 IV", "yellow", 52, 26),
            ("Alshain", "Beta Aquilae", 3.71, 44.7, "G8 IV", "yellow", 52, 42),
        ],
    },
    {
        "id": "bootes",
        "name": "Bo\u00f6tes",
        "abbreviation": "Boo",
        "meaning": "The Herdsman",
        "hemispheres": ["north"],
        "season": "spring",
        "bestMonths": [4, 5, 6],
        "description": (
            "A kite-shaped constellation hanging from Arcturus, the brightest "
            "star in the northern sky. Follow the curve of the Big Dipper's "
            "handle and you run straight into it."
        ),
        "stars": [
            ("Arcturus", "Alpha Bo\u00f6tis", -0.05, 36.7, "K1.5 III", "orange", 42, 78),
            ("Izar", "Epsilon Bo\u00f6tis", 2.37, 203, "K0 II-III", "orange", 40, 56),
            ("Muphrid", "Eta Bo\u00f6tis", 2.68, 37.2, "G0 IV", "yellow", 50, 68),
            ("Seginus", "Gamma Bo\u00f6tis", 3.04, 85, "A7 III", "white", 36, 36),
            ("Delta Boo", "Delta Bo\u00f6tis", 3.47, 122, "G8 III", "yellow", 30, 48),
            ("Nekkar", "Beta Bo\u00f6tis", 3.49, 225, "G8 III", "yellow", 48, 12),
            ("Rho Boo", "Rho Bo\u00f6tis", 3.58, 149, "K3 III", "orange", 24, 30),
        ],
    },
    {
        "id": "virgo",
        "name": "Virgo",
        "abbreviation": "Vir",
        "meaning": "The Maiden",
        "hemispheres": ["north", "south"],
        "season": "spring",
        "bestMonths": [4, 5, 6],
        "description": (
            "Spica is the anchor of the constellation; the rest of Virgo holds "
            "the Virgo Cluster, a swarm of more than a thousand galaxies far "
            "beyond the Milky Way."
        ),
        "stars": [
            ("Spica", "Alpha Virginis", 0.98, 250, "B1 V", "blue-white", 44, 74),
            ("Porrima", "Gamma Virginis", 2.74, 38.6, "F0 V", "yellow", 44, 46),
            ("Vindemiatrix", "Epsilon Virginis", 2.83, 110, "G8 III", "yellow", 62, 30),
            ("Heze", "Zeta Virginis", 3.38, 74, "A3 V", "white", 70, 44),
            ("Auva", "Delta Virginis", 3.38, 202, "M3 III", "red", 56, 62),
            ("Zavijava", "Beta Virginis", 3.61, 35.7, "F9 V", "yellow", 30, 24),
            ("Zaniah", "Eta Virginis", 3.89, 250, "A2 V", "white", 34, 38),
        ],
    },
]
