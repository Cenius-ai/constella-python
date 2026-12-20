"""Star-hopping quiz bank, part 1.

Tuple order:
(star, correct_constellation_id, [three distractor ids], explanation, difficulty)
"""

QUIZ_1 = [
    ("Rigel", "orion", ["taurus", "canis-major", "[redacted]"],
     "Rigel is the blue-white star marking Orion's foot, and the brightest star in the constellation.", "easy"),
    ("Betelgeuse", "orion", ["leo", "[redacted]", "taurus"],
     "Betelgeuse is the orange shoulder of Orion and a red supergiant near the end of its life.", "easy"),
    ("Vega", "lyra", ["cygnus", "aquila", "bootes"],
     "Vega is the brightest star of Lyra and one corner of the Summer Triangle.", "easy"),
    ("Sirius", "canis-major", ["canis-minor", "orion", "[redacted]"],
     "Sirius sits at the collar of Canis Major and is the brightest star in the night sky.", "easy"),
    ("Procyon", "canis-minor", ["canis-major", "[redacted]", "orion"],
     "Procyon leads the Lesser Dog and completes the Winter Triangle with Sirius and Betelgeuse.", "easy"),
    ("Antares", "scorpius", ["sagittarius", "leo", "centaurus"],
     "Antares is the red heart of Scorpius, a supergiant about 550 light-years away.", "easy"),
    ("Aldebaran", "taurus", ["orion", "[redacted]", "auriga"],
     "Aldebaran is the orange eye of Taurus, at the tip of the V-shaped Hyades cluster.", "easy"),
    ("Polaris", "ursa-minor", ["ursa-major", "cassiopeia", "draco"],
     "Polaris ends the handle of the Little Dipper and marks the north celestial pole.", "easy"),
    ("Dubhe", "ursa-major", ["ursa-minor", "cassiopeia", "draco"],
     "Dubhe sits at the outer edge of the Big Dipper's bowl and, with Merak, points at Polaris.", "easy"),
    ("Arcturus", "bootes", ["virgo", "leo", "ursa-major"],
     "Arcturus is the bright orange star at the base of the kite-shaped Bootes.", "easy"),
]
