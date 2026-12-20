/**
 * Pre-paint theme. Loaded as a classic script in <head> so the stored theme is
 * on <html> before the first paint — no light flash for dark-theme users.
 * Reads the same storage key as js/ui/theme.js.
 */
(function applyStoredTheme() {
  var KEY = "constella:v1:theme";
  var theme = null;
  try {
    var raw = window.localStorage.getItem(KEY);
    if (raw) theme = JSON.parse(raw);
  } catch (error) {
    theme = null;
  }
  if (theme !== "dark" && theme !== "light") {
    try {
      theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch (error) {
      theme = "light";
    }
  }
  document.documentElement.setAttribute("data-theme", theme);
}());
