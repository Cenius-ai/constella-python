"""Northern-hemisphere highlights, months 1-4.

Tuple order:
(month, title, type, windowStart, windowEnd, peak, visibility, difficulty,
 constellationId, summary, howToSee, bestViewingWindow)
"""

NORTH_1 = [
    (1, "Quadrantid meteor shower", "meteor-shower", "2025-01-01", "2025-01-05", "2025-01-03",
     "naked-eye", "moderate", "bootes",
     "A sharp shower whose peak lasts only a few hours, but can still reach 40 meteors an hour.",
     "Find the handle of the Big Dipper and look just north of it: the radiant lies in northern Bootes. The peak is brief, so the hours either side of it matter.",
     "01:00-05:00, once the radiant is high"),
    (1, "The Orion Nebula", "deep-sky", "2025-01-01", "2025-02-28", "2025-01-15",
     "binocular", "easy", "orion",
     "M42, a stellar nursery 1,344 light-years away and big enough to show real shape in ordinary binoculars.",
     "Look at the middle star of Orion's sword, hanging below the belt. Binoculars turn it into a glowing cloud with a dark notch cut into one side.",
     "21:00-23:00, highest in the south"),
    (2, "Zodiacal light", "deep-sky", "2025-02-01", "2025-03-20", "2025-02-20",
     "naked-eye", "hard", None,
     "A pale pyramid of light leaning above the horizon, sunlight scattered off dust in the inner solar system.",
     "Wait for a moonless evening and a dark western horizon. The cone follows the ecliptic, leaning to the left of due west, and fades out about a third of the way up.",
     "About 90 minutes after sunset"),
    (2, "Sirius on the meridian", "deep-sky", "2025-02-01", "2025-02-28", "2025-02-10",
     "naked-eye", "easy", "canis-major",
     "The brightest star in the night sky is due south soon after 21:00, flashing through colours in the low haze.",
     "Look due south, about a third of the way up. A star that sparkles blue, white and red is Sirius; nothing else nearby comes close in brightness.",
     "21:00-23:00, due south"),
    (3, "The Pleiades in the western dusk", "deep-sky", "2025-03-01", "2025-03-31", "2025-03-15",
     "naked-eye", "easy", "taurus",
     "The Seven Sisters sink towards the horizon this month, and the extra air makes them twinkle hard.",
     "Face west after dusk and look for a small, tight knot above orange Aldebaran. Count how many stars you can see unaided; most people find six.",
     "19:30-21:00, low in the west"),
    (3, "Jupiter's four bright moons", "planet", "2025-03-01", "2025-04-30", None,
     "telescope", "moderate", None,
     "The four Galilean moons swap sides from night to night, and a small telescope shows all four as a neat line.",
     "Whenever Jupiter is clear of the horizon, steady your binoculars against a wall or post. Look for up to four tiny stars strung out either side of the planet.",
     "Whenever Jupiter is well up in the evening"),
    (4, "Lyrid meteor shower", "meteor-shower", "2025-04-16", "2025-04-25", "2025-04-22",
     "naked-eye", "easy", "lyra",
     "The oldest recorded shower, with 15 to 20 meteors an hour and the occasional bright fireball.",
     "The radiant sits near Vega in Lyra, which climbs high after midnight. Face away from streetlights and give your eyes 20 minutes to adapt.",
     "After midnight, best in the hour before dawn"),
]
