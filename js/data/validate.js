/**
 * Catalogue validation — the single boundary where untrusted JSON becomes the
 * shape every view relies on. Records that fail are skipped and reported by
 * the caller instead of throwing, so one bad row can never blank the app.
 * Pure module: no DOM, no fetch, safe to unit test under Node.
 */

const COLOURS = ["blue-white", "white", "yellow", "orange", "red"];
const SEASONS = ["winter", "spring", "summer", "autumn", "circumpolar"];
const TYPES = ["meteor-shower", "planet", "eclipse", "deep-sky", "conjunction"];
const VISIBILITY = ["naked-eye", "binocular", "telescope"];
const DIFFICULTY = ["easy", "moderate", "hard"];

const isText = (value) => typeof value === "string" && value.trim().length > 0;
const isNumber = (value) => typeof value === "number" && Number.isFinite(value);
const isMonth = (value) => Number.isInteger(value) && value >= 1 && value <= 12;
const oneOf = (list, value) => list.includes(value);

/** Returns a problem string, or null when the record is usable. */
function constellationProblem(item, seen) {
  if (!item || typeof item !== "object") return "not an object";
  if (!isText(item.id)) return "missing id";
  if (seen.has(item.id)) return "duplicate id";
  if (!isText(item.name)) return "missing name";
  if (!isText(item.abbreviation)) return "missing IAU abbreviation";
  if (!isText(item.meaning)) return "missing meaning";
  if (!isText(item.description)) return "missing description";
  if (!Array.isArray(item.hemispheres) || !item.hemispheres.length) return "missing hemispheres";
  if (item.hemispheres.some((h) => !oneOf(["north", "south"], h))) return "unknown hemisphere value";
  if (!oneOf(SEASONS, item.season)) return `unknown season ${JSON.stringify(item.season)}`;
  if (!Array.isArray(item.bestMonths) || item.bestMonths.some((m) => !isMonth(m))) {
    return "bestMonths must be a list of month numbers";
  }
  if (!isNumber(item.starCount) || item.starCount < 1) return "missing starCount";
  if (!isText(item.brightestStarId)) return "missing brightestStarId";
  return null;
}

function starProblem(item, constellationIds, seen) {
  if (!item || typeof item !== "object") return "not an object";
  if (!isText(item.id)) return "missing id";
  if (seen.has(item.id)) return "duplicate id";
  if (!isText(item.constellationId)) return "missing constellationId";
  if (!constellationIds.has(item.constellationId)) return `unknown constellation ${item.constellationId}`;
  if (!isText(item.name)) return "missing name";
  if (!isText(item.bayer)) return "missing Bayer designation";
  if (!isNumber(item.magnitude)) return "missing magnitude";
  if (!isNumber(item.distanceLy) || item.distanceLy <= 0) return "missing distance";
  if (!isText(item.spectralType)) return "missing spectral type";
  if (!oneOf(COLOURS, item.color)) return `unknown colour ${JSON.stringify(item.color)}`;
  if (!isNumber(item.x) || !isNumber(item.y)) return "missing chart position";
  if (!Number.isInteger(item.rank) || item.rank < 1) return "missing rank";
  return null;
}

function highlightProblem(item, constellationIds, seen) {
  if (!item || typeof item !== "object") return "not an object";
  if (!isText(item.id)) return "missing id";
  if (seen.has(item.id)) return "duplicate id";
  if (!oneOf(["north", "south"], item.hemisphere)) return "unknown hemisphere";
  if (!isMonth(item.month)) return "unknown month";
  if (!isText(item.title)) return "missing title";
  if (!oneOf(TYPES, item.type)) return `unknown type ${JSON.stringify(item.type)}`;
  if (!isText(item.windowStart) || !isText(item.windowEnd)) return "missing window dates";
  if (item.peak !== null && !isText(item.peak)) return "peak must be a date or null";
  if (!oneOf(VISIBILITY, item.visibility)) return "unknown visibility";
  if (!oneOf(DIFFICULTY, item.difficulty)) return "unknown difficulty";
  if (!isText(item.summary) || !isText(item.howToSee)) return "missing description text";
  if (item.constellationId !== null && !constellationIds.has(item.constellationId)) {
    return `unknown constellation ${item.constellationId}`;
  }
  return null;
}

function quizProblem(item, constellationIds, seen) {
  if (!item || typeof item !== "object") return "not an object";
  if (!isText(item.id)) return "missing id";
  if (seen.has(item.id)) return "duplicate id";
  if (!isText(item.prompt)) return "missing prompt";
  if (!isText(item.startStarName)) return "missing start star";
  if (!constellationIds.has(item.correctConstellationId)) return "correct answer is not a constellation";
  if (!constellationIds.has(item.startConstellationId)) return "start constellation is unknown";
  if (!Array.isArray(item.choices) || item.choices.length !== 4) return "needs exactly four choices";
  if (item.choices.filter((choice) => choice && choice.correct === true).length !== 1) {
    return "needs exactly one correct choice";
  }
  if (item.choices.some((choice) => !choice || !isText(choice.label)
    || !constellationIds.has(choice.constellationId))) {
    return "a choice points at an unknown constellation";
  }
  if (!isText(item.explanation)) return "missing explanation";
  return null;
}

/** Keep the records that pass `check`, reporting the rest. */
function keep(rows, check, problems, label) {
  const seen = new Set();
  const kept = [];
  for (const row of rows) {
    const problem = check(row, seen);
    if (problem) {
      problems.push(`skipped ${label} ${row && row.id ? row.id : "(no id)"}: ${problem}`);
      continue;
    }
    seen.add(row.id);
    kept.push(row);
  }
  return kept;
}

/**
 * @returns {{data: object, problems: string[]}}
 * @throws {Error} when the payload is not an object or has no usable catalogue
 */
export function validateCatalogue(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("data.json did not contain a JSON object");
  }
  if (!Array.isArray(raw.constellations)) {
    throw new Error("data.json is missing its constellations list");
  }

  const problems = [];
  const constellations = keep(raw.constellations, (item, seen) => constellationProblem(item, seen),
    problems, "constellation").map((item) => ({
    id: item.id,
    name: item.name,
    abbreviation: item.abbreviation,
    meaning: item.meaning,
    hemispheres: [...item.hemispheres],
    season: item.season,
    bestMonths: [...item.bestMonths].sort((a, b) => a - b),
    starCount: item.starCount,
    brightestStarId: item.brightestStarId,
    description: item.description,
    hopPrevId: isText(item.hopPrevId) ? item.hopPrevId : null,
    hopNextId: isText(item.hopNextId) ? item.hopNextId : null,
  }));

  if (!constellations.length) {
    throw new Error("data.json contains no usable constellation records");
  }
  const ids = new Set(constellations.map((item) => item.id));

  const usableStars = keep(raw.stars || [], (row, seen) => starProblem(row, ids, seen), problems, "star")
    .map((row) => ({
      id: row.id,
      constellationId: row.constellationId,
      name: row.name,
      bayer: row.bayer,
      magnitude: row.magnitude,
      distanceLy: row.distanceLy,
      spectralType: row.spectralType,
      color: row.color,
      x: row.x,
      y: row.y,
      rank: row.rank,
    }));

  const highlights = keep(raw.highlights || [],
    (row, seen) => highlightProblem(row, ids, seen), problems, "highlight");
  const quiz = keep(raw.quiz || [], (row, seen) => quizProblem(row, ids, seen), problems, "quiz question");

  const starsByConstellation = {};
  for (const constellation of constellations) starsByConstellation[constellation.id] = [];
  for (const star of usableStars) starsByConstellation[star.constellationId].push(star);
  for (const list of Object.values(starsByConstellation)) list.sort((a, b) => a.rank - b.rank);

  const byId = {};
  for (const constellation of constellations) byId[constellation.id] = constellation;

  return {
    data: {
      meta: raw.meta && typeof raw.meta === "object" ? raw.meta : {},
      constellations,
      stars: usableStars,
      highlights,
      quiz,
      byId,
      starsByConstellation,
      sorted: [...constellations].sort((a, b) => a.name.localeCompare(b.name)),
    },
    problems,
  };
}
