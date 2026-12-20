/**
 * Loading skeletons shaped like the layout that follows, so a slow fetch never
 * leaves a blank area. Pure DOM, no data required.
 */

import { el } from "./dom.js";

function lines(count, widths = []) {
  return Array.from({ length: count }, (_, index) => el("div", {
    class: "skeleton skeleton-line",
    style: { width: widths[index % widths.length] || "100%" },
  }));
}

function block(height) {
  return el("div", { class: "skeleton skeleton-block", style: { height } });
}

/** @param {"grid"|"article"|"calendar"|"quiz"|"stats"} kind */
export function skeletonView(kind) {
  const wrap = el("div", { class: "page", "aria-busy": "true" });
  wrap.append(
    el("p", { class: "kicker", text: "Loading sky data…" }),
    el("div", { class: "skeleton skeleton-title" }),
    el("div", { class: "skeleton skeleton-line", style: { width: "48ch" } }),
  );

  if (kind === "grid") {
    const grid = el("div", { class: "card-grid" });
    for (let i = 0; i < 6; i += 1) grid.append(block("16rem"));
    wrap.append(grid);
  } else if (kind === "calendar") {
    const strip = el("div", { class: "month-strip" });
    for (let i = 0; i < 12; i += 1) strip.append(block("4.5rem"));
    wrap.append(strip, block("14rem"));
  } else if (kind === "quiz") {
    wrap.append(el("div", { class: "panel" }, [block("3rem"), ...lines(3), block("6rem")]));
  } else if (kind === "stats") {
    const stats = el("div", { class: "stat-grid" });
    for (let i = 0; i < 4; i += 1) stats.append(block("4rem"));
    wrap.append(stats, ...lines(3));
  } else {
    wrap.append(
      el("div", { class: "panel" }, [
        el("div", { class: "skeleton skeleton-line", style: { width: "30%" } }),
        ...lines(4),
        block("9rem"),
      ]),
    );
  }

  wrap.append(el("span", { class: "visually-hidden", text: "Loading sky data" }));
  return wrap;
}
