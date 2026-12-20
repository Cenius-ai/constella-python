/**
 * Theme: light by default, dark persisted per device and applied before first
 * paint by js/theme-boot.js (which reads the same storage key).
 */

import { KEYS, read, write } from "../store/local.js";
import { icon } from "./icons.js";


export function prefersDark() {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

export function currentTheme() {
  const stored = read(KEYS.theme, null);
  if (stored === "dark" || stored === "light") return stored;
  return prefersDark() ? "dark" : "light";
}

export function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme === "dark" ? "dark" : "light");
}

export function setTheme(theme) {
  const value = theme === "dark" ? "dark" : "light";
  write(KEYS.theme, value);
  applyTheme(value);
  return value;
}

export function toggleTheme() {
  return setTheme(currentTheme() === "dark" ? "light" : "dark");
}

/** Wire the header toggle button and keep its label honest. */
export function initThemeToggle(button, iconNode, labelNode) {
  if (!button) return;
  const sync = () => {
    const theme = currentTheme();
    const next = theme === "dark" ? "light" : "dark";
    button.setAttribute("aria-label", `Switch to the ${next} theme (currently ${theme})`);
    button.setAttribute("aria-pressed", String(theme === "dark"));
    if (labelNode) labelNode.textContent = theme === "dark" ? "Dark theme" : "Light theme";
    if (iconNode) iconNode.replaceChildren(icon(theme === "dark" ? "moon" : "sun", { size: 18, className: "icon" }));
  };
  applyTheme(currentTheme());
  sync();
  button.addEventListener("click", () => {
    toggleTheme();
    sync();
  });
}
