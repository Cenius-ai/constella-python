/**
 * Stylised constellation figure.
 *
 * Star positions are the stored 0-100 chart values (documented in the UI as
 * stylised). The figure is drawn as a minimum-spanning-tree overlay built
 * brightest-star-first, which produces a recognisable pattern for every
 * constellation without shipping hand-drawn line data.
 */

const NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function radiusFor(magnitude) {
  const size = 3.4 - 0.5 * (magnitude + 1.5);
  return Math.min(3.4, Math.max(0.9, size));
}

function links(stars) {
  const ordered = [...stars].sort((a, b) => a.magnitude - b.magnitude);
  const placed = ordered.slice(0, 1);
  const pairs = [];
  for (const star of ordered.slice(1)) {
    let best = placed[0];
    let bestDistance = Infinity;
    for (const candidate of placed) {
      const dx = candidate.x - star.x;
      const dy = candidate.y - star.y;
      const distance = dx * dx + dy * dy;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = candidate;
      }
    }
    pairs.push([best, star]);
    placed.push(star);
  }
  return pairs;
}

/**
 * @param {{name: string}} constellation
 * @param {Array} stars  star records with x, y, magnitude, name, color
 * @param {{hero?: boolean, labels?: boolean, labelCount?: number}} options
 */
export function renderStarMap(constellation, stars, options = {}) {
  const { hero = false, labels = false, labelCount = 3 } = options;
  const svg = svgEl("svg", {
    viewBox: "-6 -6 112 112",
    class: hero ? "star-map star-map--hero" : "star-map",
    role: "img",
    "aria-label": `Stylised star pattern of ${constellation.name}`,
    preserveAspectRatio: "xMidYMid meet",
  });

  for (const [from, to] of links(stars)) {
    svg.append(svgEl("line", {
      class: "star-map__line",
      x1: from.x, y1: from.y, x2: to.x, y2: to.y,
    }));
  }

  const ordered = [...stars].sort((a, b) => a.magnitude - b.magnitude);
  for (const star of ordered) {
    svg.append(svgEl("circle", {
      class: "star-map__star",
      "data-color": star.color,
      "data-bright": star.rank <= 2 ? "true" : "false",
      cx: star.x,
      cy: star.y,
      r: radiusFor(star.magnitude),
    }));
  }

  if (labels) {
    for (const star of ordered.slice(0, labelCount)) {
      const label = svgEl("text", {
        class: "star-map__label",
        x: star.x + 3.4,
        y: star.y + 1.4,
      });
      label.textContent = star.name;
      svg.append(label);
    }
  }

  return svg;
}
