/**
 * Constellation card — the unit the library grid is built from. The whole card
 * is one link, so keyboard users get a single tab stop per constellation.
 */

import { el } from "./dom.js";
import { icon } from "./icons.js";
import { renderStarMap } from "./starmap.js";
import { MONTHS_SHORT } from "./badge.js";

function bestMonthsLabel(months) {
  if (months.length >= 12) return "All year (circumpolar)";
  const names = months.map((month) => MONTHS_SHORT[month - 1]);
  if (names.length <= 2) return names.join(" and ");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function hemisphereLabel(hemispheres) {
  const north = hemispheres.includes("north");
  const south = hemispheres.includes("south");
  if (north && south) return "Northern and southern skies";
  return north ? "Northern hemisphere only" : "Southern hemisphere only";
}

export function constellationCard(constellation, stars, { index = 0 } = {}) {
  const brightest = stars[0];
  const meta = el("ul", { class: "sig-list card__meta" });
  const rows = [
    ["spark", brightest ? `Brightest star: ${brightest.name} (mag ${brightest.magnitude.toFixed(2)})` : "Brightest star: not recorded"],
    ["globe", hemisphereLabel(constellation.hemispheres)],
    ["calendar", `Best months: ${bestMonthsLabel(constellation.bestMonths)}`],
  ];
  for (const [iconName, text] of rows) {
    meta.append(el("li", {}, [icon(iconName, { size: 16, className: "sig-icon" }), text]));
  }

  return el("a", {
    class: "card card--link pop-in",
    href: `#/constellation/${constellation.id}`,
    style: { "--i": String(Math.min(index, 8)) },
  }, [
    el("div", { class: "card__head" }, [
      el("h3", { class: "card__title", text: constellation.name }),
      el("span", { class: "badge badge--sky", text: constellation.abbreviation }),
    ]),
    el("p", { class: "card__meaning", text: constellation.meaning }),
    renderStarMap(constellation, stars, { hero: false }),
    meta,
  ]);
}
