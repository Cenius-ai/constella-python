/**
 * Profile and progress (#/profile).
 *
 * A device-local identity that stands in for an account: validated display
 * name, an optional four-digit convenience lock, a progress summary, sign-out
 * and a confirmed reset. Nothing here is security and the copy says so.
 */

import { el, mount, formatDate } from "../ui/dom.js";
import { icon } from "../ui/icons.js";
import { NAME_RULE, validateDisplayName, validatePasscode } from "../validate.js";
import {
  createProfile, getProfile, getViewed, isSignedIn, isStoragePersistent,
  resetAllLocalData, saveProfile, signIn, signOut,
} from "../store/profile.js";
import { isDemoState } from "../store/demo.js";
import { runStats } from "../store/runs.js";
import { monthName } from "../ui/badge.js";

let unlocked = false;

function storageNotice() {
  if (isStoragePersistent()) return null;
  return el("p", { class: "notice notice--warn" }, [
    icon("alert", { size: 18, className: "notice__icon" }),
    "This browser is blocking local storage, so scores and progress will not be saved on this device. Everything else still works.",
  ]);
}

function labelledField({ id, label, hint, type = "text", value = "", inputMode, maxLength, autocomplete = "off" }) {
  const input = el("input", {
    type,
    id,
    value,
    inputmode: inputMode,
    maxlength: maxLength,
    autocomplete,
    "aria-describedby": `${id}-hint`,
  });
  const error = el("span", { class: "field__error", id: `${id}-error`, hidden: true });
  const field = el("div", { class: "field" }, [
    el("label", { class: "field__label", for: id, text: label }),
    input,
    el("span", { class: "field__hint", id: `${id}-hint`, text: hint }),
    error,
  ]);
  return { field, input, error };
}

function showError(field, message) {
  field.error.textContent = message;
  field.error.hidden = !message;
  field.input.setAttribute("aria-invalid", message ? "true" : "false");
}

/* ------------------------------------------------------------- first run */

function renderFirstRun(target, data) {
  const field = labelledField({
    id: "profile-name",
    label: "Display name",
    hint: NAME_RULE,
    value: "",
    maxLength: 24,
    autocomplete: "nickname",
  });
  const submit = el("button", {
    type: "button",
    class: "btn btn--accent",
    id: "profile-continue",
    disabled: true,
    on: { click: () => submitName() },
  }, ["Continue"]);

  function check() {
    const result = validateDisplayName(field.input.value);
    submit.disabled = !result.ok;
    showError(field, field.input.value ? (result.ok ? "" : result.message) : "");
    return result;
  }

  function submitName() {
    const result = validateDisplayName(field.input.value);
    if (!result.ok) {
      showError(field, result.message);
      field.input.focus();
      return;
    }
    createProfile(result.value);
    unlocked = true;
    renderProfile(target, data);
  }

  field.input.addEventListener("input", check);
  field.input.addEventListener("blur", check);
  field.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submitName();
    }
  });

  const page = el("div", { class: "page" }, [
    el("header", { class: "page__header" }, [
      el("p", { class: "kicker", text: "Profile" }),
      el("h1", { text: "Set up your sky profile" }),
      el("p", { class: "dek", text: "Constella has no accounts and no server. Your name, scores and progress live in this browser only, so they survive a reload but never leave your device." }),
    ]),
    storageNotice(),
    el("div", { class: "panel profile-card" }, [
      el("form", {
        on: {
          submit: (event) => {
            event.preventDefault();
            submitName();
          },
        },
      }, [
        field.field,
        el("div", { class: "dialog__actions" }, [submit],
        ),
      ]),
      el("p", { class: "field__hint", text: "You can add a four-digit convenience lock later; it keeps a curious housemate out, nothing more." }),
    ]),
  ]);

  mount(target, page);
  field.input.focus();
}

/* -------------------------------------------------------------- signed out */

function renderSignedOut(target, data, profile) {
  const page = el("div", { class: "page" }, [
    el("header", { class: "page__header" }, [
      el("p", { class: "kicker", text: "Profile" }),
      el("h1", { text: `Signed out of ${profile.name}` }),
      el("p", { class: "dek", text: "Signing out only ends the session. Your name, best score and saved runs stay on this device." }),
    ]),
    storageNotice(),
    el("div", { class: "panel" }, [
      el("ul", { class: "sig-list" }, [
        el("li", {}, [icon("user", { size: 16, className: "sig-icon" }), `Profile: ${profile.name}`]),
        el("li", {}, [icon("calendar", { size: 16, className: "sig-icon" }), `Created ${formatDate(profile.createdAt)}`]),
        el("li", {}, [icon("list", { size: 16, className: "sig-icon" }), `${getViewed().length} constellation guides viewed`]),
      ]),
      el("div", { class: "dialog__actions" }, [
        el("button", {
          type: "button",
          class: "btn btn--accent",
          on: { click: () => { signIn(); unlocked = true; renderProfile(target, data); } },
        }, ["Sign in"]),
      ]),
    ]),
  ]);
  mount(target, page);
}

/* ------------------------------------------------------------------ locked */

function renderLocked(target, data, profile) {
  const field = labelledField({
    id: "profile-passcode",
    label: "Four-digit lock",
    hint: "Enter the passcode you set on this device.",
    type: "password",
    inputMode: "numeric",
    maxLength: 4,
    autocomplete: "off",
  });
  const error = el("p", { class: "field__error", role: "alert", hidden: true, text: "That passcode doesn't match." });

  const toggle = el("button", {
    type: "button",
    class: "btn btn--small",
    "aria-pressed": "false",
    on: {
      click: () => {
        const shown = field.input.type === "text";
        field.input.type = shown ? "password" : "text";
        toggle.setAttribute("aria-pressed", String(!shown));
        toggle.textContent = shown ? "Show passcode" : "Hide passcode";
      },
    },
  }, ["Show passcode"]);

  const submit = el("button", {
    type: "button",
    class: "btn btn--accent",
    on: {
      click: () => {
        if (field.input.value === profile.passcode) {
          unlocked = true;
          renderProfile(target, data);
        } else {
          error.hidden = false;
          field.input.setAttribute("aria-invalid", "true");
          field.input.select();
        }
      },
    },
  }, ["Unlock"]);

  field.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submit.click();
    }
  });

  mount(target, el("div", { class: "page" }, [
    el("header", { class: "page__header" }, [
      el("p", { class: "kicker", text: "Profile" }),
      el("h1", { text: `${profile.name} is locked` }),
      el("p", { class: "dek", text: "This is the local convenience lock from this device. It is not an account password and it protects nothing outside this browser." }),
    ]),
    el("div", { class: "panel profile-card" }, [
      el("div", { class: "lock-icon" }, [icon("lock", { size: 24, className: "lock-icon__glyph" })]),
      field.field,
      error,
      el("div", { class: "dialog__actions" }, [submit, toggle]),
    ]),
  ]));
  field.input.focus();
}

/* ---------------------------------------------------------------- unlocked */

function progressSummary(profile) {
  const stats = runStats();
  const viewed = getViewed();
  return el("ul", { class: "stat-grid" }, [
    el("li", { class: "stat" }, [
      el("span", { class: "stat__value", text: String(stats.played) }),
      el("span", { class: "stat__label", text: "Quizzes played" }),
    ]),
    el("li", { class: "stat" }, [
      el("span", { class: "stat__value", text: stats.played ? `${stats.best}/10` : "—" }),
      el("span", { class: "stat__label", text: "Best score" }),
    ]),
    el("li", { class: "stat" }, [
      el("span", { class: "stat__value", text: String(viewed.length) }),
      el("span", { class: "stat__label", text: "Constellations viewed" }),
    ]),
    el("li", { class: "stat" }, [
      el("span", { class: "stat__value", text: profile.hemisphere === "north" ? "North" : "South" }),
      el("span", { class: "stat__label", text: "Active sky" }),
    ]),
  ]);
}

function renderUnlocked(target, data, profile) {
  const nameField = labelledField({
    id: "profile-name",
    label: "Display name",
    hint: NAME_RULE,
    value: profile.name,
    maxLength: 24,
    autocomplete: "nickname",
  });
  const nameSave = el("button", { type: "button", class: "btn btn--accent" }, ["Save name"]);

  function checkName() {
    const result = validateDisplayName(nameField.input.value);
    nameSave.disabled = !result.ok || result.value === profile.name;
    showError(nameField, nameField.input.value && !result.ok ? result.message : "");
    return result;
  }

  nameSave.addEventListener("click", () => {
    const result = validateDisplayName(nameField.input.value);
    if (!result.ok) {
      showError(nameField, result.message);
      nameField.input.focus();
      return;
    }
    saveProfile({ name: result.value });
    renderProfile(target, data);
  });
  nameField.input.addEventListener("input", checkName);
  nameField.input.addEventListener("blur", checkName);
  checkName();

  const passField = labelledField({
    id: "profile-passcode",
    label: "Four-digit lock",
    hint: profile.passcode
      ? "A lock is set. Enter a new four-digit code to replace it, or remove it below."
      : "Optional. Four digits keep a curious housemate out of your scores — nothing more.",
    type: "password",
    inputMode: "numeric",
    maxLength: 4,
    value: "",
  });
  const passToggle = el("button", {
    type: "button",
    class: "btn btn--small",
    "aria-pressed": "false",
  }, ["Show passcode"]);
  passToggle.addEventListener("click", () => {
    const shown = passField.input.type === "text";
    passField.input.type = shown ? "password" : "text";
    passToggle.setAttribute("aria-pressed", String(!shown));
    passToggle.textContent = shown ? "Show passcode" : "Hide passcode";
  });

  const passSave = el("button", { type: "button", class: "btn" }, ["Save lock"]);
  passSave.addEventListener("click", () => {
    const result = validatePasscode(passField.input.value);
    if (!result.ok) {
      showError(passField, result.message);
      return;
    }
    saveProfile({ passcode: result.value });
    renderProfile(target, data);
  });

  const actions = el("div", { class: "dialog__actions" }, [
    el("a", { class: "btn", href: "#/quiz/history" }, ["Quiz history"]),
    el("a", { class: "btn", href: "#/quiz" }, ["Take a quiz"]),
    el("a", { class: "btn", href: "#/calendar" }, [`Change active sky (${profile.hemisphere === "north" ? "North" : "South"})`]),
  ]);

  const dialog = el("dialog", { class: "confirm", "aria-label": "Reset all local data" }, [
    el("h2", { text: "Reset all local data?" }),
    el("p", { text: "This deletes your display name, lock, viewed guides and every saved score on this device, and returns Constella to its first-run state." }),
    el("div", { class: "dialog__actions" }, [
      el("button", {
        type: "button",
        class: "btn btn--danger",
        on: {
          click: () => {
            dialog.close();
            resetAllLocalData();
            unlocked = false;
            renderProfile(target, data);
          },
        },
      }, ["Delete everything"]),
      el("button", { type: "button", class: "btn", on: { click: () => dialog.close() } }, ["Cancel"]),
    ]),
  ]);

  const page = el("div", { class: "page" }, [
    el("header", { class: "page__header" }, [
      el("p", { class: "kicker", text: "Profile" }),
      el("h1", { text: `Hello, ${profile.name}` }),
      el("p", { class: "dek", text: "Your progress lives in this browser only. Nothing is uploaded, and there is no account to lose." }),
    ]),
    storageNotice(),
    isDemoState()
      ? el("p", { class: "notice" }, [
        icon("spark", { size: 18, className: "notice__icon" }),
        "This device is showing Constella's demo profile so every screen has real content. Reset all local data to start from scratch.",
      ])
      : null,
    el("section", { "aria-label": "Progress" }, [
      el("div", { class: "section-head" }, [
        el("h2", { text: "Progress" }),
        el("p", { class: "section-head__note", text: `Profile created ${formatDate(profile.createdAt)}` }),
      ]),
      progressSummary(profile),
    ]),
    el("form", { class: "profile-card", "aria-label": "Identity", on: { submit: (event) => { event.preventDefault(); nameSave.click(); } } }, [
      el("div", { class: "section-head" }, [el("h2", { text: "Identity" })]),
      nameField.field,
      el("div", { class: "dialog__actions" }, [nameSave]),
      passField.field,
      passField.error,
      el("div", { class: "dialog__actions" }, [
        passSave,
        passToggle,
        profile.passcode
          ? el("button", {
            type: "button",
            class: "btn btn--ghost",
            on: { click: () => { saveProfile({ passcode: null }); renderProfile(target, data); } },
          }, ["Remove lock"])
          : null,
      ]),
    ]),
    el("section", { class: "profile-card", "aria-label": "Session" }, [
      el("div", { class: "section-head" }, [el("h2", { text: "Session" })]),
      el("p", { text: "Signing out ends this session only; your name, best score and saved runs stay on the device." }),
      actions,
      el("div", { class: "dialog__actions" }, [
        el("button", {
          type: "button",
          class: "btn",
          on: { click: () => { signOut(); unlocked = false; renderProfile(target, data); } },
        }, ["Sign out"]),
        el("button", {
          type: "button",
          class: "btn btn--danger",
          on: {
            click: () => {
              if (typeof dialog.showModal === "function") dialog.showModal();
              else if (window.confirm("Delete every local Constella value?")) {
                resetAllLocalData();
                unlocked = false;
                renderProfile(target, data);
              }
            },
          },
        }, ["Reset all local data"]),
      ]),
      dialog,
    ]),
  ]);

  mount(target, page);
}

/* ------------------------------------------------------------------ entry */

export function renderProfile(target, params, data) {
  const profile = getProfile();
  if (!profile) {
    renderFirstRun(target, data);
    return { title: "Profile" };
  }
  if (!isSignedIn()) {
    renderSignedOut(target, data, profile);
    return { title: "Profile" };
  }
  if (profile.passcode && !unlocked) {
    renderLocked(target, data, profile);
    return { title: "Profile locked" };
  }
  renderUnlocked(target, data, profile);
  return { title: "Profile" };
}
