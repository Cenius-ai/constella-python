/**
 * Night-sky highlights calendar (#/calendar/:month?).
 *
 * Twelve month tiles for the active hemisphere, a Northern/Southern toggle
 * persisted on the device (Northern by default) and the detail for one month.
 */

import { el, mount, formatWindow, formatDate } from "../ui/dom.js";
import { icon } from "../ui/icons.js";
import { difficultyBadge, monthName, typeBadge, visibilityBadge, MONTHS_SHORT } from "../ui/badge.js";
import { getHemisphere, setHemisphere } from "../store/profile.js";

const HEMISPHERES = [
  { value: "north", label: "Northern sky" },
  { value: "south", label: "Southern sky" },
];

function highlightsFor(data, hemisphere, month) {
  return data.highlights
    .filter((item) => item.hemisphere === hemisphere && item.month === month)
    .sort((a, b) => a.windowStart.localeCompare(b.windowStart));
}

function nextMonthWithHighlights(data, hemisphere, from) {
  for (let step = 1; step <= 12; step += 1) {
    const month = ((from - 1 + step) % 12) + 1;
    if (highlightsFor(data, hemisphere, month).length) return month;
  }
  return null;
}

function highlightCard(item, data) {
  const constellation = item.constellationId ? data.byId[item.constellationId] : null;
  const meta = el("ul", { class: "sig-list highlight__meta" });

  meta.append(el("li", {}, [
    icon("calendar", { size: 16, className: "sig-icon" }),
    item.peak
      ? `Window ${formatWindow(item.windowStart, item.windowEnd)} · peaks ${formatDate(item.peak)}`
      : `Window ${formatWindow(item.windowStart, item.windowEnd)} (annual approximation)`,
  ]));
  meta.append(el("li", {}, [
    icon("clock", { size: 16, className: "sig-icon" }),
    `Best viewing window: ${item.bestViewingWindow}`,
  ]));
  if (constellation) {
    meta.append(el("li", {}, [
      icon("compass", { size: 16, className: "sig-icon" }),
      el("a", { href: `#/constellation/${constellation.id}`, text: `Open ${constellation.name}'s guide` }),
    ]));
  }

  return el("article", { class: "card highlight", id: item.id }, [
    el("h3", { class: "highlight__title", text: item.title }),
    el("div", { class: "badge-row" }, [
      typeBadge(item.type),
      visibilityBadge(item.visibility),
      difficultyBadge(item.difficulty),
    ]),
    el("p", { class: "highlight__summary", text: item.summary }),
    el("h4", { class: "highlight__subhead", text: "How to see it" }),
    el("p", { class: "highlight__how", text: item.howToSee }),
    meta,
  ]);
}

export function renderCalendar(target, params, data) {
  const hemisphere = getHemisphere();
  const requested = Number(params.month);
  const selected = Number.isInteger(requested) && requested >= 1 && requested <= 12
    ? requested
    : new Date().getMonth() + 1;

  const toggle = el("div", { class: "hemisphere-toggle", role: "group", "aria-label": "Hemisphere" });
  for (const option of HEMISPHERES) {
    toggle.append(el("button", {
      type: "button",
      class: "btn hemisphere-toggle__button",
      "aria-pressed": String(option.value === hemisphere),
      dataset: { value: option.value },
      on: {
        click: () => {
          setHemisphere(option.value);
          renderCalendar(target, params, data);
        },
      },
    }, [option.label]));
  }

  const strip = el("nav", { class: "month-strip", "aria-label": "Months" });
  for (let month = 1; month <= 12; month += 1) {
    const count = highlightsFor(data, hemisphere, month).length;
    const isCurrent = month === selected;
    strip.append(el("a", {
      class: isCurrent ? "month-tile month-tile--current" : "month-tile",
      href: `#/calendar/${month}`,
      "aria-current": isCurrent ? "page" : null,
      dataset: { month: String(month) },
    }, [
      el("span", { class: "month-tile__name", text: MONTHS_SHORT[month - 1] }),
      el("span", { class: "month-tile__count", text: count === 1 ? "1 highlight" : `${count} highlights` }),
    ]));
  }

  const items = highlightsFor(data, hemisphere, selected);
  const detail = el("section", { class: "month-detail", "aria-label": `${monthName(selected)} highlights` });
  detail.append(el("div", { class: "section-head" }, [
    el("h2", { text: monthName(selected) }),
    el("p", { class: "section-head__note", text: `${items.length} ${items.length === 1 ? "highlight" : "highlights"} for the ${hemisphere === "north" ? "northern" : "southern"} sky` }),
  ]));

  if (!items.length) {
    const jump = nextMonthWithHighlights(data, hemisphere, selected);
    detail.append(el("div", { class: "panel empty" }, [
      el("p", { class: "empty__title", text: "No highlights this month" }),
      el("p", { text: `${monthName(selected)} has nothing scheduled for the ${hemisphere === "north" ? "northern" : "southern"} sky in this catalogue.` }),
      jump
        ? el("a", { class: "btn btn--accent", href: `#/calendar/${jump}` }, [`Jump to ${monthName(jump)}`])
        : null,
    ]));
  } else {
    const grid = el("div", { class: "highlight-grid" });
    for (const [index, item] of items.entries()) {
      const card = highlightCard(item, data);
      card.classList.add("pop-in");
      card.style.setProperty("--i", String(Math.min(index, 6)));
      grid.append(card);
    }
    detail.append(grid);
  }

  const page = el("div", { class: "page" }, [
    el("header", { class: "page__header" }, [
      el("p", { class: "kicker", text: "Night-sky planner" }),
      el("h1", { text: "What to look for this month" }),
      el("p", { class: "dek", text: "Curated highlights for every month of the year, written for the northern sky by default. Windows are annual approximations, not ephemeris output." }),
      toggle,
    ]),
    strip,
    detail,
  ]);

  mount(target, page);
  return { title: `Night sky in ${monthName(selected)}` };
}
