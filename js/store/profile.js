/**
 * Device-local profile: the offline stand-in for an account. It owns identity,
 * preferences and the viewed-constellation list. Nothing here is security —
 * the optional four-digit passcode is a convenience lock, and both the UI and
 * the README say so.
 */

import {
  KEYS, clearAll, isPersistent, read, readSession, remove, removeSession,
  write, writeSession,
} from "./local.js";
import { validateDisplayName, validatePasscode } from "../validate.js";

const SESSION_KEY = "signed-in";

function normalise(raw) {
  if (!raw || typeof raw !== "object") return null;
  const name = validateDisplayName(raw.name);
  if (!name.ok) return null;
  return {
    name: name.value,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : new Date().toISOString(),
    passcode: validatePasscode(raw.passcode).ok ? raw.passcode : null,
    hemisphere: raw.hemisphere === "south" ? "south" : "north",
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date().toISOString(),
    viewedConstellationIds: Array.isArray(raw.viewedConstellationIds)
      ? raw.viewedConstellationIds.filter((id) => typeof id === "string")
      : [],
  };
}

/** The stored profile, or null on a fresh device. */
export function getProfile() {
  return normalise(read(KEYS.profile, null));
}

export function saveProfile(patch) {
  const current = getProfile();
  const next = normalise({
    ...(current || {}),
    ...patch,
    updatedAt: new Date().toISOString(),
  });
  if (!next) throw new Error("Choose a display name between 2 and 24 characters.");
  if (!current && !next.createdAt) next.createdAt = new Date().toISOString();
  write(KEYS.profile, next);
  return next;
}

/** First run: create the profile and adopt any anonymous viewed list. */
export function createProfile(name, { passcode = null } = {}) {
  const checked = validateDisplayName(name);
  if (!checked.ok) throw new Error(checked.message);
  const carried = read(KEYS.viewed, []);
  const profile = saveProfile({
    name: checked.value,
    passcode: passcode === null ? null : validatePasscode(passcode).value,
    hemisphere: getHemisphere(),
    viewedConstellationIds: Array.isArray(carried) ? carried : [],
  });
  remove(KEYS.viewed);
  signIn();
  return profile;
}

export function getViewed() {
  const profile = getProfile();
  if (profile) return profile.viewedConstellationIds;
  const loose = read(KEYS.viewed, []);
  return Array.isArray(loose) ? loose.filter((id) => typeof id === "string") : [];
}

/** Record a constellation guide visit; newest first, no duplicates. */
export function recordViewed(slug) {
  if (typeof slug !== "string" || !slug) return;
  const profile = getProfile();
  const next = [slug, ...getViewed().filter((id) => id !== slug)].slice(0, 60);
  if (profile) {
    saveProfile({ viewedConstellationIds: next });
  } else {
    write(KEYS.viewed, next);
  }
}

export function getHemisphere() {
  const profile = getProfile();
  if (profile) return profile.hemisphere;
  return read("hemisphere", "north") === "south" ? "south" : "north";
}

export function setHemisphere(hemisphere) {
  const value = hemisphere === "south" ? "south" : "north";
  const profile = getProfile();
  if (profile) saveProfile({ hemisphere: value });
  else write("hemisphere", value);
  return value;
}

export function isSignedIn() {
  if (!getProfile()) return false;
  return readSession(SESSION_KEY, false) === true;
}

export function signIn() {
  writeSession(SESSION_KEY, true);
}

export function signOut() {
  removeSession(SESSION_KEY);
}

export function isStoragePersistent() {
  return isPersistent();
}

/** Back to a first-run device: profile, scores and preferences all cleared. */
export function resetAllLocalData() {
  clearAll();
  removeSession(SESSION_KEY);
}

