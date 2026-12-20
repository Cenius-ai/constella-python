/**
 * Pure input validation shared by the profile view and the store. Kept free of
 * DOM access so the rules can be unit tested directly.
 */

export const NAME_RULE = "Use 2 to 24 characters: letters, numbers, spaces, dots or dashes.";
export const PASSCODE_RULE = "The lock is four digits, or leave it blank.";

const ALLOWED = /^[A-Za-z0-9 .-]+$/;
const HAS_LETTER_OR_DIGIT = /[A-Za-z0-9]/;
const PASSCODE = /^\d{4}$/;

/**
 * @returns {{ok: boolean, value: string, message: string}}
 */
export function validateDisplayName(raw) {
  if (typeof raw !== "string") return { ok: false, value: "", message: NAME_RULE };
  const value = raw.trim().replace(/\s+/g, " ");
  if (!value) return { ok: false, value, message: "Enter the name scores should be saved under." };
  if (value.length < 2 || value.length > 24) {
    return {
      ok: false,
      value,
      message: `A display name needs 2 to 24 characters — this one is ${value.length}.`,
    };
  }
  if (!ALLOWED.test(value) || !HAS_LETTER_OR_DIGIT.test(value)) {
    return { ok: false, value, message: NAME_RULE };
  }
  return { ok: true, value, message: "" };
}

/**
 * The optional local lock. An empty value is valid and means "no lock".
 * @returns {{ok: boolean, value: string|null, message: string}}
 */
export function validatePasscode(raw) {
  if (raw === null || raw === undefined || raw === "") {
    return { ok: true, value: null, message: "" };
  }
  const value = String(raw).trim();
  if (!PASSCODE.test(value)) {
    return { ok: false, value: null, message: PASSCODE_RULE };
  }
  return { ok: true, value, message: "" };
}
