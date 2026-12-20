/**
 * Quiz run history: newest first, capped at 20, validated on read so a
 * corrupted or hand-edited value can never break the results or history views.
 */

import { KEYS, read, write } from "./local.js";
import { getProfile } from "./profile.js";

export const MAX_RUNS = 20;

function normaliseRun(raw) {
  if (!raw || typeof raw !== "object") return null;
  const score = Number(raw.score);
  const total = Number(raw.total);
  const durationMs = Number(raw.durationMs);
  if (!Number.isFinite(score) || !Number.isFinite(total) || total <= 0) return null;
  if (score < 0 || score > total) return null;
  if (typeof raw.finishedAt !== "string" || Number.isNaN(Date.parse(raw.finishedAt))) return null;
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : `run-${Date.parse(raw.finishedAt)}`,
    profileName: typeof raw.profileName === "string" && raw.profileName ? raw.profileName : "Guest",
    startedAt: typeof raw.startedAt === "string" ? raw.startedAt : raw.finishedAt,
    finishedAt: raw.finishedAt,
    score,
    total,
    durationMs: Number.isFinite(durationMs) ? Math.max(0, Math.round(durationMs)) : 0,
    missedQuestionIds: Array.isArray(raw.missedQuestionIds)
      ? raw.missedQuestionIds.filter((id) => typeof id === "string")
      : [],
    isPersonalBest: raw.isPersonalBest === true,
  };
}

function byNewest(a, b) {
  return Date.parse(b.finishedAt) - Date.parse(a.finishedAt);
}

/** Saved runs, newest first, capped, corrupt entries dropped. */
export function listRuns() {
  const raw = read(KEYS.runs, []);
  if (!Array.isArray(raw)) return [];
  return raw.map(normaliseRun).filter(Boolean).sort(byNewest).slice(0, MAX_RUNS);
}

export function runStats() {
  const runs = listRuns();
  const played = runs.length;
  const best = played ? Math.max(...runs.map((run) => run.score)) : 0;
  const scored = runs.reduce((sum, run) => sum + run.score, 0);
  const possible = runs.reduce((sum, run) => sum + run.total, 0);
  return {
    played,
    best,
    last: played ? runs[0] : null,
    accuracy: possible ? Math.round((scored / possible) * 100) : 0,
  };
}

function persist(runs) {
  const stored = write(KEYS.runs, runs.slice(0, MAX_RUNS));
  if (!stored) console.warn("[constella] scores will not be saved on this device");
  return stored;
}

/**
 * Append a finished run. `isPersonalBest` is decided here, against the best
 * score already on the device, so the results view only has to display it.
 */
export function saveRun(run) {
  const existing = listRuns();
  const previousBest = existing.length ? Math.max(...existing.map((item) => item.score)) : null;
  const profile = getProfile();
  const record = normaliseRun({
    ...run,
    id: run.id || `run-${Date.now().toString(36)}`,
    profileName: profile ? profile.name : "Guest",
    isPersonalBest: previousBest === null || run.score > previousBest,
  });
  if (!record) throw new Error("That run could not be saved.");
  persist([record, ...existing].sort(byNewest));
  return record;
}

export function clearRuns() {
  return persist([]);
}

/** Replace the whole history (first-run demo data). */
export function importRuns(rows) {
  const clean = (Array.isArray(rows) ? rows : []).map(normaliseRun).filter(Boolean).sort(byNewest);
  return persist(clean);
}
