/**
 * Application shell: boots the demo state, wires the header, and drives the
 * router. The shell (nav, headings, footer) paints from static markup, so a
 * failing data fetch still leaves a navigable, readable page.
 */

import { loadCatalogue } from "./data/loader.js";
import { createRouter } from "./router.js";
import { ALIASES, FALLBACK_ROUTE, ROUTES } from "./routes.js";
import { seedDemoState } from "./store/demo.js";
import { el, mount } from "./ui/dom.js";
import { icon } from "./ui/icons.js";
import { skeletonView } from "./ui/skeleton.js";
import { initThemeToggle } from "./ui/theme.js";
import { disposeQuiz } from "./views/quiz.js";

let renderToken = 0;
let announced = false;

function errorPanel(error, onRetry) {
  return el("div", { class: "page" }, [
    el("div", { class: "panel error-panel" }, [
      el("p", { class: "kicker", text: "Sky data unavailable" }),
      el("h1", { class: "error-panel__title", text: error.message || "The catalogue could not be loaded" }),
      el("p", { text: error.hint || "Retry, or reload the page." }),
      el("div", { class: "dialog__actions" }, [
        el("button", { type: "button", class: "btn btn--accent", on: { click: () => onRetry() } }, [
          icon("refresh", { size: 18, className: "btn__icon" }),
          "Retry",
        ]),
        el("a", { class: "btn", href: "#/constellations" }, ["Go to the library"]),
      ]),
    ]),
  ]);
}

function wireHeader() {
  const navToggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("primary-nav");

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!open));
      nav.dataset.open = open ? "false" : "true";
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        nav.dataset.open = "false";
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  const themeButton = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-toggle-icon");
  const themeLabel = document.getElementById("theme-toggle-label");
  initThemeToggle(themeButton, themeIcon, themeLabel);

}

function setActiveNav(navId) {
  for (const link of document.querySelectorAll("[data-nav]")) {
    if (link.dataset.nav === navId) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

export function startApp() {
  const main = document.getElementById("main");
  const announcer = document.getElementById("route-announcer");

  try {
    seedDemoState();
  } catch (error) {
    console.warn("[constella] demo seed skipped", error);
  }

  wireHeader();

  async function show(match) {
    const token = (renderToken += 1);
    disposeQuiz();
    setActiveNav(match.route.nav);
    mount(main, skeletonView(match.route.skeleton));
    main.setAttribute("aria-busy", "true");

    let data;
    try {
      data = await loadCatalogue();
    } catch (error) {
      if (token !== renderToken) return;
      console.error("[constella] catalogue failed to load", error);
      mount(main, errorPanel(error, () => show(match)));
      main.removeAttribute("aria-busy");
      document.title = "Constella — sky data unavailable";
      return;
    }
    if (token !== renderToken) return;

    const meta = match.route.render(main, match.params, data) || {};
    const title = meta.title || match.route.title;
    document.title = `${title} · Constella`;
    main.removeAttribute("aria-busy");
    if (announcer) announcer.textContent = `${title} ready`;

    if (announced) {
      main.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    announced = true;
  }

  const router = createRouter({
    routes: ROUTES,
    aliases: ALIASES,
    fallback: FALLBACK_ROUTE,
    onRoute: show,
  });
  router.start();
}
