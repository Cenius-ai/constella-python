/**
 * Constellation guide (#/constellation/:slug).
 *
 * Brightest-star table, stylised star pattern and the curated star-hopping
 * route. Viewing a guide records it in device-local progress; an unknown slug
 * gets a not-found panel rather than an error.
 */

import { el, mount } from "../ui/dom.js";
import { icon } from "../ui/icons.js";
import { renderStarMap } from "../ui/starmap.js";
import { hemisphereLabel } from "../ui/card.js";
import { MONTHS_SHORT } from "../ui/badge.js";
import { getViewed, recordViewed } from "../store/profile.js";

function magnitudeBar(magnitude) {
  const width = Math.max(8, Math.min(100, (1 - magnitude / 6) * 100));
  return el("span", { class: "mag-bar", style: { width: `${width}%` }, "aria-hidden": "true" });
}

function starTable(constellation, stars) {
  const body = el("tbody");
  for (const star of stars) {
    body.append(el("tr", {}, [
      el("th", { scope: "row", "data-label": "Rank", text: String(star.rank) }),
      el("td", { "data-label": "Star" }, [
        el("span", { class: "star-dot", "data-color": star.color, "aria-hidden": "true" }),
        star.name,
      ]),
      el("td", { "data-label": "Bayer", text: star.bayer }),
      el("td", { "data-label": "Magnitude", class: "num" }, [
        el("span", { text: star.magnitude.toFixed(2) }),
        magnitudeBar(star.magnitude),
      ]),
      el("td", { "data-label": "Distance", class: "num", text: `${star.distanceLy.toLocaleString("en-GB")} ly` }),
      el("td", { "data-label": "Spectral type", text: star.spectralType }),
    ]));
  }

  return el("div", { class: "table-wrap" }, [
    el("table", { class: "data star-table" }, [
      el("caption", { text: `Stars of ${constellation.name}, brightest first. Apparent magnitude, distance and spectral type are real catalogue values.` }),
      el("thead", {}, [
        el("tr", {}, [
          el("th", { scope: "col", text: "Rank" }),
          el("th", { scope: "col", text: "Star" }),
          el("th", { scope: "col", text: "Bayer" }),
          el("th", { scope: "col", text: "Magnitude" }),
          el("th", { scope: "col", text: "Distance" }),
          el("th", { scope: "col", text: "Spectral type" }),
        ]),
      ]),
      body,
    ]),
  ]);
}

function hopRoute(constellation, data) {
  const chain = [];
  let cursor = constellation;
  for (let step = 0; step < 2; step += 1) {
    const previous = data.byId[cursor.hopPrevId];
    if (!previous) break;
    chain.unshift(previous);
    cursor = previous;
  }
  chain.push(constellation);
  cursor = constellation;
  for (let step = 0; step < 2; step += 1) {
    const next = data.byId[cursor.hopNextId];
    if (!next) break;
    chain.push(next);
    cursor = next;
  }

  const previous = data.byId[constellation.hopPrevId];
  const next = data.byId[constellation.hopNextId];

  const trail = el("ol", { class: "hop-trail" });
  for (const item of chain) {
    const isCurrent = item.id === constellation.id;
    trail.append(el("li", { class: isCurrent ? "hop-trail__item hop-trail__item--current" : "hop-trail__item" }, [
      isCurrent
        ? el("span", { "aria-current": "true", text: item.name })
        : el("a", { href: `#/constellation/${item.id}`, text: item.name }),
    ]));
  }

  return el("section", { class: "hop", "aria-label": "Star-hopping route" }, [
    el("h2", { text: "Star-hopping route" }),
    el("p", {
      class: "hop__note",
      text: "A curated chain of constellations to hop between. Each step is a short sweep of the sky, not a jump.",
    }),
    el("div", { class: "hop__nav" }, [
      previous
        ? el("a", { class: "btn", href: `#/constellation/${previous.id}` }, [
          icon("back", { size: 18, className: "btn__icon" }),
          `Previous hop: ${previous.name}`,
        ])
        : null,
      next
        ? el("a", { class: "btn btn--accent", href: `#/constellation/${next.id}` }, [
          `Next hop: ${next.name}`,
          icon("forward", { size: 18, className: "btn__icon" }),
        ])
        : null,
    ]),
    trail,
  ]);
}

function notFound(slug, total) {
  return el("div", { class: "page" }, [
    el("div", { class: "panel empty" }, [
      el("p", { class: "kicker", text: "Constellation guide" }),
      el("h1", { text: "We do not have that constellation" }),
      el("p", { text: `Nothing in the catalogue matches the address “${slug}”. It may have been mistyped, or the constellation is not one of the ${total} seeded here.` }),
      el("a", { class: "btn btn--accent", href: "#/constellations" }, ["Back to the library"]),
    ]),
  ]);
}

export function renderConstellation(target, params, data) {
  const slug = String(params.slug || "").toLowerCase();
  const constellation = data.byId[slug];
  if (!constellation) {
    mount(target, notFound(slug, data.constellations.length));
    return { title: "Constellation not found" };
  }

  recordViewed(constellation.id);
  const stars = data.starsByConstellation[constellation.id] || [];
  const viewed = getViewed();

  const months = constellation.bestMonths.map((month) => MONTHS_SHORT[month - 1]).join(", ");
  const meta = el("ul", { class: "meta-line" }, [
    el("li", { text: `IAU abbreviation ${constellation.abbreviation}` }),
    el("li", { text: hemisphereLabel(constellation.hemispheres) }),
    el("li", { text: `${stars.length} charted stars` }),
    el("li", { text: `Best months: ${months}` }),
  ]);

  const page = el("div", { class: "page" }, [
    el("header", { class: "page__header" }, [
      el("p", { class: "kicker", text: "Constellation guide" }),
      el("h1", { text: constellation.name }),
      el("p", { class: "dek", text: `${constellation.meaning}. ${constellation.description}` }),
      meta,
    ]),
    el("div", { class: "guide-hero" }, [
      renderStarMap(constellation, stars, { hero: true, labels: true, labelCount: 3 }),
      el("p", { class: "guide-hero__note", text: "Pattern drawn from stylised chart positions, not real coordinates. Labels mark the three brightest stars." }),
    ]),
    el("section", { class: "guide-section", "aria-label": "Brightest stars" }, [
      el("h2", { text: "Brightest stars" }),
      starTable(constellation, stars),
    ]),
    hopRoute(constellation, data),
    el("p", { class: "guide-progress" }, [
      icon("list", { size: 16, className: "sig-icon" }),
      ` Guides viewed on this device: ${viewed.length} of ${data.constellations.length}.`,
    ]),
    el("p", {}, [
      el("a", { class: "btn", href: "#/constellations" }, ["Back to the library"]),
    ]),
  ]);

  mount(target, page);
  return { title: `${constellation.name} guide` };
}
