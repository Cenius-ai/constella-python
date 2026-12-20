/**
 * The one runtime network call: a same-origin GET of ./data.json, validated
 * once and cached for the session. Every failure path produces an Error with a
 * human `hint` the error panel shows next to a Retry button.
 */

import { validateCatalogue } from "./validate.js";

const DATA_URL = "./data.json";

let cache = null;

function dataError(message, hint, cause) {
  const error = new Error(message);
  error.hint = hint;
  if (cause) error.cause = cause;
  return error;
}

const OFFLINE_HINT = location.protocol === "file:" || location.protocol === "blob:"
  ? "This page was opened straight from a file, so the browser blocks the data request. Serve the folder over http instead, for example: python3 -m http.server 8000"
  : "The catalogue file could not be reached. Check that data.json sits next to index.html and that the page is being served over http.";

export async function loadCatalogue({ force = false } = {}) {
  if (cache && !force) return cache;

  let response;
  try {
    response = await fetch(DATA_URL, { cache: "no-store" });
  } catch (cause) {
    throw dataError(`Could not read ${DATA_URL}`, OFFLINE_HINT, cause);
  }

  if (!response.ok) {
    throw dataError(
      `The sky catalogue returned HTTP ${response.status}`,
      response.status === 404
        ? `${DATA_URL} was not found. It must sit next to index.html at the root of the site.`
        : "The server answered but did not hand back the catalogue. Retry, or reload the page.",
    );
  }

  let raw;
  try {
    raw = await response.json();
  } catch (cause) {
    throw dataError(
      `${DATA_URL} is not valid JSON`,
      "The catalogue file looks damaged. Restore it from the repository and retry.",
      cause,
    );
  }

  const { data, problems } = validateCatalogue(raw);
  for (const problem of problems) console.warn(`[constella] ${problem}`);

  const northern = data.highlights.filter((item) => item.hemisphere === "north").length;
  console.info(
    `[constella] catalogue loaded: ${data.constellations.length} constellations, `
    + `${data.stars.length} stars, ${data.highlights.length} highlights `
    + `(${northern} northern), ${data.quiz.length} quiz questions`
    + (problems.length ? `, ${problems.length} record(s) skipped` : ""),
  );

  cache = data;
  return data;
}

