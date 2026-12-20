/**
 * Inline SVG icon set. One stroke family, no icon font and no remote asset —
 * icons are built in the DOM with createElementNS so the app works offline.
 */

const PATHS = {
  compass: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1 5.1-2.1Z"],
  calendar: ["M4 6h16v14H4z", "M8 3v4", "M16 3v4", "M4 11h16", "M8 15h3"],
  target: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z", "M12 11.5v1"],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M5 20a7 7 0 0 1 14 0"],
  sun: [
    "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z",
    "M12 2v2", "M12 20v2", "M2 12h2", "M20 12h2",
    "M5 5l1.5 1.5", "M17.5 17.5 19 19", "M19 5l-1.5 1.5", "M6.5 17.5 5 19",
  ],
  moon: ["M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"],
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  close: ["M6 6l12 12", "M18 6 6 18"],
  check: ["M5 13l4 4L19 7"],
  cross: ["M7 7l10 10", "M17 7 7 17"],
  back: ["M14 6l-6 6 6 6"],
  forward: ["M10 6l6 6-6 6"],
  search: ["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z", "M16.2 16.2 20 20"],
  alert: ["M12 4l9 16H3L12 4Z", "M12 10v4", "M12 17.2v.2"],
  trophy: [
    "M8 4h8v5a4 4 0 0 1-8 0V4Z",
    "M8 6H5v2a3 3 0 0 0 3 3",
    "M16 6h3v2a3 3 0 0 1-3 3",
    "M10 20h4", "M12 13v7",
  ],
  clock: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "M12 7.5V12l3 2"],
  spark: ["M12 3l2.5 5.3 5.8.8-4.2 4 1 5.8L12 16.2 6.9 18.9l1-5.8-4.2-4 5.8-.8L12 3Z"],
  eye: ["M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z", "M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z"],
  eyeoff: [
    "M3 3l18 18",
    "M10.6 6.2A10 10 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.2 3.8",
    "M6.7 7.9A17 17 0 0 0 2 12s3.6 6 10 6a10 10 0 0 0 4-.8",
    "M9.9 9.9a3 3 0 0 0 4.2 4.2",
  ],
  globe: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "M3.2 12h17.6", "M12 3c3 3.6 3 14.4 0 18", "M12 3c-3 3.6-3 14.4 0 18"],
  lock: ["M6 11h12v9H6z", "M9 11V8a3 3 0 0 1 6 0v3"],
  refresh: ["M20 11a8 8 0 1 0-2.4 5.9", "M20 5v6h-6"],
  route: ["M6 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", "M18 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", "M6 14V9a3 3 0 0 1 3-3h6"],
  list: ["M4 6h3", "M4 12h3", "M4 18h3", "M10 6h10", "M10 12h10", "M10 18h10"],
};

/**
 * Build an inline SVG icon. Decorative by default (aria-hidden); pass a label
 * when the icon is the only content of a control.
 */
export function icon(name, { size = 20, className = "sig-icon", label = null } = {}) {
  const paths = PATHS[name] || PATHS.spark;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.7");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("class", className);
  if (label) {
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
  } else {
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
  }
  for (const d of paths) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    svg.append(path);
  }
  return svg;
}

