/**
 * In-memory quiz session: the run in progress and the result of the run just
 * finished. Session state is deliberately not persisted — a reload starts a
 * fresh run, while the saved score history lives in device storage.
 */

import { saveRun } from "../store/runs.js";
import { isPersistent } from "../store/local.js";

let active = null;
let last = null;

export function beginRun(run) {
  active = { run, startedAt: Date.now() };
  last = null;
  return active;
}

export function getActiveRun() {
  return active;
}

export function getLastResult() {
  return last;
}

/** Grade and save the run in progress; returns the results payload. */
export function completeRun() {
  if (!active || !active.run.finished) return null;
  const finishedAt = Date.now();
  const summary = active.run.summarise({ startedAt: active.startedAt, finishedAt });
  const record = saveRun(summary);
  last = {
    record,
    questions: active.run.questions,
    answers: active.run.answers,
    missed: active.run.missed(),
    saved: isPersistent(),
  };
  active = null;
  return last;
}

