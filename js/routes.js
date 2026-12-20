/**
 * The route table: one entry per screen. Sibling static pages
 * (constellations.html, calendar.html, quiz.html, profile.html) boot the same
 * bundle straight at their own path, so deep links work on a plain static host.
 */

import { renderLibrary } from "./views/library.js";
import { renderConstellation } from "./views/constellation.js";
import { renderCalendar } from "./views/calendar.js";
import { renderQuiz, renderQuizResults } from "./views/quiz.js";
import { renderQuizHistory } from "./views/quiz-history.js";
import { renderProfile } from "./views/profile.js";

export const ROUTES = [
  {
    name: "library",
    path: "/constellations",
    title: "Constellation library",
    skeleton: "grid",
    nav: "constellations",
    render: renderLibrary,
  },
  {
    name: "constellation",
    path: "/constellation/:slug",
    title: "Constellation guide",
    skeleton: "article",
    nav: "constellations",
    render: renderConstellation,
  },
  {
    name: "calendar",
    path: "/calendar/:month?",
    title: "Night sky calendar",
    skeleton: "calendar",
    nav: "calendar",
    render: renderCalendar,
  },
  {
    name: "quiz-results",
    path: "/quiz/results",
    title: "Quiz results",
    skeleton: "stats",
    nav: "quiz",
    render: renderQuizResults,
  },
  {
    name: "quiz-history",
    path: "/quiz/history",
    title: "Quiz history",
    skeleton: "stats",
    nav: "quiz",
    render: renderQuizHistory,
  },
  {
    name: "quiz",
    path: "/quiz",
    title: "Star-hopping quiz",
    skeleton: "quiz",
    nav: "quiz",
    render: renderQuiz,
  },
  {
    name: "profile",
    path: "/profile",
    title: "Profile and progress",
    skeleton: "stats",
    nav: "profile",
    render: renderProfile,
  },
];

export const FALLBACK_ROUTE = ROUTES[0];

/** Friendly addresses that mean the same screen. */
export const ALIASES = {
  "/": "/constellations",
  "/home": "/constellations",
  "/library": "/constellations",
  "/constellations.html": "/constellations",
  "/calendar.html": "/calendar",
  "/quiz.html": "/quiz",
  "/profile.html": "/profile",
  "/index.html": "/constellations",
};

export const NAV_ITEMS = [
  { id: "constellations", href: "#/constellations", label: "Constellations" },
  { id: "calendar", href: "#/calendar", label: "Calendar" },
  { id: "quiz", href: "#/quiz", label: "Quiz" },
  { id: "profile", href: "#/profile", label: "Profile" },
];

