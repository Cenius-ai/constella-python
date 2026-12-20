"""Constellation records, part C: Scorpius, Sagittarius, Leo."""

PART_C = [
    {
        "id": "scorpius",
        "name": "Scorpius",
        "abbreviation": "Sco",
        "meaning": "The Scorpion",
        "hemispheres": ["north", "south"],
        "season": "summer",
        "bestMonths": [6, 7, 8],
        "description": (
            "A long hook of bright stars with red Antares at its heart. From "
            "mid-northern latitudes the tail scrapes the horizon, but from the "
            "south the whole scorpion stands clear of the Milky Way."
        ),
        "stars": [
            ("Antares", "Alpha Scorpii", 1.06, 550, "M1.5 Iab", "red", 46, 36),
            ("Shaula", "Lambda Scorpii", 1.62, 570, "B2 IV", "blue-white", 30, 82),
            ("Sargas", "Theta Scorpii", 1.86, 300, "F1 II", "yellow", 44, 56),
            ("Dschubba", "Delta Scorpii", 2.29, 443, "B0.3 IV", "blue-white", 50, 24),
            ("Acrab", "Beta Scorpii", 2.62, 400, "B1 V", "blue-white", 56, 18),
            ("Lesath", "Upsilon Scorpii", 2.70, 580, "B2 IV", "blue-white", 34, 74),
        ],
    },
    {
        "id": "sagittarius",
        "name": "Sagittarius",
        "abbreviation": "Sgr",
        "meaning": "The Archer",
        "hemispheres": ["north", "south"],
        "season": "summer",
        "bestMonths": [7, 8, 9],
        "description": (
            "The Teapot of Sagittarius sits in the thickest part of the Milky "
            "Way, and the steam rising from its spout is the centre of our "
            "galaxy, 26,000 light-years away."
        ),
        "stars": [
            ("Kaus Australis", "Epsilon Sagittarii", 1.79, 143, "B9.5 III", "blue-white", 42, 62),
            ("Nunki", "Sigma Sagittarii", 2.05, 228, "B2.5 V", "blue-white", 70, 34),
            ("Ascella", "Zeta Sagittarii", 2.60, 88, "A2 III", "white", 58, 44),
            ("Kaus Media", "Delta Sagittarii", 2.72, 306, "K3 III", "orange", 38, 48),
            ("Kaus Borealis", "Lambda Sagittarii", 2.82, 78, "K0 IV", "orange", 28, 30),
            ("Albaldah", "Pi Sagittarii", 2.88, 510, "F2 II", "yellow", 38, 18),
            ("Alnasl", "Gamma Sagittarii", 2.99, 96, "K0 III", "orange", 22, 52),
        ],
    },
    {
        "id": "leo",
        "name": "Leo",
        "abbreviation": "Leo",
        "meaning": "The Lion",
        "hemispheres": ["north", "south"],
        "season": "spring",
        "bestMonths": [3, 4, 5],
        "description": (
            "A backwards question mark, the Sickle, marks the lion's head and "
            "chest; Regulus sits at its base. A triangle of stars to the east "
            "is the hindquarters, where several bright galaxies hide."
        ),
        "stars": [
            ("Regulus", "Alpha Leonis", 1.40, 79.3, "B8 IVn", "blue-white", 24, 72),
            ("Algieba", "Gamma Leonis", 2.08, 130, "K1 III", "orange", 34, 46),
            ("Denebola", "Beta Leonis", 2.11, 35.9, "A3 Va", "white", 84, 30),
            ("Zosma", "Delta Leonis", 2.56, 58.4, "A4 V", "white", 46, 36),
            ("Ras Elased", "Epsilon Leonis", 2.98, 247, "G1 II", "yellow", 58, 24),
            ("Chertan", "Theta Leonis", 3.33, 165, "A2 V", "white", 40, 56),
            ("Adhafera", "Zeta Leonis", 3.44, 274, "F0 III", "yellow", 30, 38),
        ],
    },
]
