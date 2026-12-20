/**
 * Hand-written hash router. Paths are declared as templates ("/calendar/:month?")
 * and matched by segment, so an unknown hash falls through to the configured
 * fallback route instead of rendering nothing.
 */

export function compile(path) {
  const parts = path.split("/").filter(Boolean);
  return {
    segments: parts.length,
    match(segments) {
      const params = {};
      for (let index = 0; index < parts.length; index += 1) {
        const part = parts[index];
        const optional = part.endsWith("?");
        const value = segments[index];
        if (part.startsWith(":")) {
          if (value === undefined) {
            if (optional) return params;
            return null;
          }
          params[part.slice(1).replace(/\?$/, "")] = value;
        } else if (part !== value) {
          return null;
        }
      }
      if (segments.length > parts.length && !parts[parts.length - 1].endsWith("?")) return null;
      return params;
    },
  };
}

function readHash() {
  let raw = location.hash.replace(/^#/, "");
  try {
    raw = decodeURI(raw);
  } catch {
    // A malformed escape sequence keeps the raw hash; routing still works.
  }
  if (!raw.startsWith("/")) raw = `/${raw}`;
  if (raw.length > 1) raw = raw.replace(/\/+$/, "");
  return raw;
}

/**
 * @param {{routes: Array, aliases?: object, fallback: object, onRoute: Function}} config
 */
export function createRouter({ routes, aliases = {}, fallback, onRoute }) {
  const compiled = routes
    .map((route) => ({ route, matcher: compile(route.path) }))
    .sort((a, b) => b.matcher.segments - a.matcher.segments);

  function resolve() {
    const path = readHash();
    const segments = path.split("/").filter(Boolean);
    const target = aliases[path] || path;
    const targetSegments = target === path ? segments : target.split("/").filter(Boolean);

    for (const { route, matcher } of compiled) {
      const params = matcher.match(targetSegments);
      if (params) {
        onRoute({ route, params, path: target, unknown: target !== path });
        return;
      }
    }
    onRoute({ route: fallback, params: {}, path, unknown: true });
  }

  window.addEventListener("hashchange", resolve);

  return {
    resolve,
    start() {
      resolve();
    },
  };
}
