/**
 * Namespaced, defensive storage. Every access is wrapped: private mode and
 * full quotas fall back to an in-memory map so the app stays fully playable,
 * and a corrupted value is discarded and rebuilt rather than crashing a view.
 */

export const PREFIX = "constella:v1:";

export const KEYS = {
  profile: "profile",
  runs: "runs",
  viewed: "viewed",
  theme: "theme",
  demo: "demo-seeded",
  session: "session",
};

const memory = new Map();
let localStorageRef = null;
let sessionStorageRef = null;
let persistent = null;
let sessionOk = null;

function localStore() {
  if (localStorageRef === null) {
    try {
      localStorageRef = window.localStorage || null;
    } catch {
      localStorageRef = null;
    }
  }
  return localStorageRef;
}

function sessionStore() {
  if (sessionStorageRef === null) {
    try {
      sessionStorageRef = window.sessionStorage || null;
    } catch {
      sessionStorageRef = null;
    }
  }
  return sessionStorageRef;
}

/** True when device storage accepts writes; false means memory-only. */
export function isPersistent() {
  if (persistent !== null) return persistent;
  const store = localStore();
  if (!store) {
    persistent = false;
    return persistent;
  }
  try {
    const probe = `${PREFIX}probe`;
    store.setItem(probe, "1");
    store.removeItem(probe);
    persistent = true;
  } catch {
    console.warn("[constella] device storage is unavailable; progress will not be saved");
    persistent = false;
  }
  return persistent;
}

export function isSessionAvailable() {
  if (sessionOk !== null) return sessionOk;
  const store = sessionStore();
  if (!store) {
    sessionOk = false;
    return sessionOk;
  }
  try {
    const probe = `${PREFIX}probe`;
    store.setItem(probe, "1");
    store.removeItem(probe);
    sessionOk = true;
  } catch {
    sessionOk = false;
  }
  return sessionOk;
}

/** Read and parse a value; a corrupt entry is dropped and the fallback wins. */
export function read(key, fallback = null) {
  const full = PREFIX + key;
  let raw = null;
  try {
    raw = isPersistent() ? localStore().getItem(full) : memory.get(full);
  } catch (error) {
    console.warn(`[constella] could not read ${full}`, error);
    return fallback;
  }
  if (raw === null || raw === undefined) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch {
    console.warn(`[constella] discarding corrupt value for ${full}`);
    remove(key);
    return fallback;
  }
}

/** Write a JSON value. Returns false when it could not be persisted. */
export function write(key, value) {
  const full = PREFIX + key;
  let raw;
  try {
    raw = JSON.stringify(value);
  } catch (error) {
    console.warn(`[constella] could not serialise ${full}`, error);
    return false;
  }
  if (!isPersistent()) {
    memory.set(full, raw);
    return false;
  }
  try {
    localStore().setItem(full, raw);
    return true;
  } catch (error) {
    console.warn(`[constella] could not write ${full}; keeping it in memory only`, error);
    memory.set(full, raw);
    return false;
  }
}

export function remove(key) {
  const full = PREFIX + key;
  memory.delete(full);
  if (!isPersistent()) return;
  try {
    localStore().removeItem(full);
  } catch (error) {
    console.warn(`[constella] could not remove ${full}`, error);
  }
}

/** Session-scoped flag (sign-in state) kept out of the persistent store. */
export function readSession(key, fallback = null) {
  if (!isSessionAvailable()) return memory.get(`session:${key}`) ?? fallback;
  try {
    const raw = sessionStore().getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    console.warn(`[constella] discarding unreadable session value ${key}`, error);
    removeSession(key);
    return fallback;
  }
}

export function writeSession(key, value) {
  memory.set(`session:${key}`, value);
  if (!isSessionAvailable()) return false;
  try {
    sessionStore().setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`[constella] could not write the session flag`, error);
    return false;
  }
}

export function removeSession(key) {
  memory.delete(`session:${key}`);
  if (!isSessionAvailable()) return;
  try {
    sessionStore().removeItem(PREFIX + key);
  } catch (error) {
    console.warn(`[constella] could not clear the session flag`, error);
  }
}

/** Drop every Constella key — used by "Reset all local data". */
export function clearAll() {
  const keys = Object.values(KEYS).concat("probe");
  for (const key of keys) remove(key);
  for (const key of keys) removeSession(key);
}
