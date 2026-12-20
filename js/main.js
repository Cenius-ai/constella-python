/**
 * Entry point shared by index.html and every sibling static page.
 *
 * The page declares its own route in <body data-route="…">; if the visitor
 * arrived without a hash (for example by opening calendar.html directly) we set
 * it before the router starts so the right screen renders on first paint.
 */

import { startApp } from "./app.js";

function boot() {
  const initial = document.body.dataset.route || "#/constellations";
  if (!location.hash) {
    location.replace(`${location.pathname}${location.search}${initial}`);
  }
  startApp();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
