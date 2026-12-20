/**
 * Typed badges for highlight records. Labels are written out rather than shown
 * as icons so meaning never depends on colour alone.
 */

import { el } from "./dom.js";
import { icon } from "./icons.js";

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const MONTHS_SHORT = MONTHS.map((month) => month.slice(0, 3));

export function monthName(month) {
  return MONTHS[Math.min(11, Math.max(0, Number(month) - 1))] || "";
}

const TYPE_LABELS = {
  "meteor-shower": "Meteor shower",
  planet: "Planet",
  eclipse: "Eclipse",
  "deep-sky": "Deep sky",
  conjunction: "Conjunction",
};

const TYPE_ICONS = {
  "meteor-shower": "spark",
  planet: "globe",
  eclipse: "moon",
  "deep-sky": "target",
  conjunction: "route",
};

const VISIBILITY_LABELS = {
  "naked-eye": "Naked eye",
  binocular: "Binoculars",
  telescope: "Telescope",
};

const DIFFICULTY_LABELS = { easy: "Easy", moderate: "Steady hand", hard: "Challenging" };
const DIFFICULTY_CLASS = { easy: "badge--accent", moderate: "badge--sky", hard: "badge--warn" };

export function typeBadge(type) {
  return el("span", { class: "badge badge--accent" }, [
    icon(TYPE_ICONS[type] || "spark", { size: 14, className: "badge__icon" }),
    TYPE_LABELS[type] || "Highlight",
  ]);
}

export function visibilityBadge(visibility) {
  return el("span", { class: "badge" }, [
    icon("eye", { size: 14, className: "badge__icon" }),
    VISIBILITY_LABELS[visibility] || visibility,
  ]);
}

export function difficultyBadge(difficulty) {
  return el("span", { class: `badge ${DIFFICULTY_CLASS[difficulty] || "badge--sky"}` }, [
    DIFFICULTY_LABELS[difficulty] || difficulty,
  ]);
}
