/**
 * First-run demo state.
 *
 * Constella has no backend, so a fresh device would otherwise open on empty
 * progress. On the very first load we create the seeded demo profile, five
 * saved runs and a handful of viewed constellations so every screen shows real
 * content immediately. "Reset all local data" removes it and returns the app
 * to its genuine first-run state.
 */

import { KEYS, read, write } from "./local.js";
import { createProfile, getProfile, saveProfile, signIn } from "./profile.js";
import { importRuns } from "./runs.js";

export const DEMO_NAME = "cenius";

const VIEWED = ["orion", "crux", "lyra", "cassiopeia", "scorpius", "andromeda", "carina", "ursa-major"];

const RUN_BLUEPRINT = [
  { daysAgo: 2, score: 9, total: 10, durationMs: 148000, missed: ["q-mizar"] },
  { daysAgo: 9, score: 7, total: 10, durationMs: 165000, missed: ["q-shaula", "q-algol", "q-enif"] },
  { daysAgo: 16, score: 8, total: 10, durationMs: 132000, missed: ["q-gacrux", "q-mizar"] },
  { daysAgo: 27, score: 6, total: 10, durationMs: 191000, missed: ["q-crux", "q-algol", "q-enif", "q-thuban"] },
  { daysAgo: 41, score: 5, total: 10, durationMs: 204000, missed: ["q-capella", "q-canopus", "q-mirfak", "q-pu"] },
];

function daysAgo(days) {
  return new Date(Date.now() - days * 86400000).toISOString();
}

/** Idempotent: seeds once per device, and never overwrites real user data. */
export function seedDemoState() {
  if (read(KEYS.demo, false) === true) return false;
  if (getProfile()) {
    write(KEYS.demo, true);
    return false;
  }

  createProfile(DEMO_NAME);
  saveProfile({
    createdAt: daysAgo(41),
    viewedConstellationIds: VIEWED,
    hemisphere: "north",
  });
  importRuns(RUN_BLUEPRINT.map((run) => ({
    id: `demo-${run.daysAgo}`,
    profileName: DEMO_NAME,
    startedAt: daysAgo(run.daysAgo),
    finishedAt: daysAgo(run.daysAgo),
    score: run.score,
    total: run.total,
    durationMs: run.durationMs,
    missedQuestionIds: run.missed,
  })));
  signIn();
  write(KEYS.demo, true);
  return true;
}

/** True while the device still carries the untouched demo profile. */
export function isDemoState() {
  return read(KEYS.demo, false) === true;
}

