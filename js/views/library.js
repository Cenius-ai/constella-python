/**
 * Constellation library (#/constellations).
 *
 * Search, season and hemisphere filters are held in module state so pressing
 * Back from a guide returns to the library with the query and chips intact.
 * The grid renders twelve cards per page, so a page never exceeds the twelve
 * constellation cards the catalogue screen is specified around.
 */

import { el, mount } from "../ui/dom.js";
import { constellationCard } from "../ui/card.js";

const PAGE_SIZE = 12;

const SEASONS = [
  { value: "all", label: "All seasons" },
  { value: "winter", label: "Winter" },
  { value: "spring", label: "Spring" },
  { value: "summer", label: "Summer" },
  { value: "autumn", label: "Autumn" },
  { value: "circumpolar", label: "Circumpolar" },
];

const HEMISPHERES = [
  { value: "all", label: "Both skies" },
  { value: "north", label: "Northern" },
  { value: "south", label: "Southern" },
];

const filters = { query: "", season: "all", hemisphere: "all", page: 1 };

function matches(constellation, query, season, hemisphere) {
  if (season !== "all" && constellation.season !== season) return false;
  if (hemisphere !== "all" && !constellation.hemispheres.includes(hemisphere)) return false;
  if (!query) return true;
  const needle = query.trim().toLowerCase();
  return constellation.name.toLowerCase().includes(needle)
    || constellation.abbreviation.toLowerCase().includes(needle)
    || constellation.meaning.toLowerCase().includes(needle);
}

function chipGroup({ legend, options, active, onPick }) {
  const row = el("ul", { class: "chip-row" });
  for (const option of options) {
    row.append(el("li", {}, [
      el("button", {
        type: "button",
        class: "chip",
        "aria-pressed": String(option.value === active),
        dataset: { value: option.value },
        on: { click: () => onPick(option.value) },
      }, [option.label]),
    ]));
  }
  return el("div", { class: "filter-group", role: "group", "aria-label": legend }, [
    el("p", { class: "filter-group__legend", text: legend }),
    row,
  ]);
}

export function renderLibrary(target, params, data) {
  const total = data.constellations.length;
  const results = el("div", { class: "card-grid" });
  const count = el("p", { class: "result-count", role: "status", "aria-live": "polite" });
  const pagerStatus = el("p", { class: "pager__status", text: "" });
  const resetButton = el("button", {
    type: "button",
    class: "btn btn--small",
    on: { click: () => reset() },
  }, ["Reset filters"]);

  const previousPage = el("button", {
    type: "button",
    class: "btn btn--small",
    on: { click: () => turnPage(-1) },
  }, ["Previous page"]);
  const nextPage = el("button", {
    type: "button",
    class: "btn btn--small",
    on: { click: () => turnPage(1) },
  }, ["Next page"]);
  const pager = el("nav", { class: "pager", "aria-label": "Constellation pages" }, [
    previousPage, pagerStatus, nextPage,
  ]);

  const search = el("input", {
    type: "search",
    id: "constellation-search",
    value: filters.query,
    placeholder: "Try \u201corion\u201d or \u201cOri\u201d",
    autocomplete: "off",
    "aria-describedby": "search-hint",
    on: { input: (event) => { filters.query = event.target.value; filters.page = 1; update(); } },
  });

  const seasonGroup = chipGroup({
    legend: "Best season",
    options: SEASONS,
    active: filters.season,
    onPick: (value) => { filters.season = value; filters.page = 1; sync(); },
  });

  const hemisphereGroup = chipGroup({
    legend: "Visible from",
    options: HEMISPHERES,
    active: filters.hemisphere,
    onPick: (value) => { filters.hemisphere = value; filters.page = 1; sync(); },
  });

  function sync() {
    for (const group of [seasonGroup, hemisphereGroup]) {
      for (const button of group.querySelectorAll(".chip")) {
        button.setAttribute("aria-pressed", String(button.dataset.value === (group === seasonGroup ? filters.season : filters.hemisphere)));
      }
    }
    update();
  }

  function reset() {
    filters.query = "";
    filters.season = "all";
    filters.hemisphere = "all";
    filters.page = 1;
    search.value = "";
    sync();
    search.focus();
  }

  function turnPage(step) {
    filters.page += step;
    update();
    results.scrollIntoView({ block: "start", behavior: "auto" });
  }

  function update() {
    const matched = data.sorted.filter((item) => matches(item, filters.query, filters.season, filters.hemisphere));
    const pageCount = Math.max(1, Math.ceil(matched.length / PAGE_SIZE));
    if (filters.page > pageCount) filters.page = pageCount;
    if (filters.page < 1) filters.page = 1;
    const start = (filters.page - 1) * PAGE_SIZE;
    const shown = matched.slice(start, start + PAGE_SIZE);

    count.textContent = `${shown.length} of ${total} constellations`;
    mount(results);
    pager.hidden = pageCount < 2;

    if (!shown.length) {
      pager.hidden = true;
      results.append(el("div", { class: "panel empty" }, [
        el("p", { class: "empty__title", text: "No constellations match" }),
        el("p", {
          text: filters.query
            ? `Nothing in the catalogue matches \u201c${filters.query}\u201d with these filters.`
            : "No constellation in the catalogue fits these filters.",
        }),
        el("button", { type: "button", class: "btn btn--accent", on: { click: () => reset() } }, [
          "Reset filters",
        ]),
      ]));
      return;
    }

    for (const [index, constellation] of shown.entries()) {
      results.append(constellationCard(constellation, data.starsByConstellation[constellation.id] || [], { index }));
    }

    pagerStatus.textContent = `Page ${filters.page} of ${pageCount} — constellations ${start + 1} to ${start + shown.length} of ${matched.length}`;
    previousPage.disabled = filters.page <= 1;
    nextPage.disabled = filters.page >= pageCount;
  }

  const page = el("div", { class: "page" }, [
    el("header", { class: "page__header" }, [
      el("p", { class: "kicker", text: "Sky catalogue" }),
      el("h1", { text: "Constellations" }),
      el("p", { class: "dek", text: `${total} constellations with their brightest stars, written for both hemispheres. Star patterns are stylised.` }),
    ]),
    el("section", { class: "library-controls", "aria-label": "Filter constellations" }, [
      el("div", { class: "field library-search" }, [
        el("label", { class: "field__label", for: "constellation-search", text: "Search constellations" }),
        search,
        el("span", { class: "field__hint", id: "search-hint", text: "Matches the name, the IAU abbreviation or the meaning." }),
      ]),
      el("div", { class: "library-filters" }, [seasonGroup, hemisphereGroup]),
      el("div", { class: "library-status" }, [count, resetButton]),
    ]),
    results,
    pager,
  ]);

  mount(target, page);
  update();
  return { title: "Constellation library" };
}
