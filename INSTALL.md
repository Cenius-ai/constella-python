# Install and run Constella

Constella is a static site. Setup installs **nothing**: there is no package
manager, no bundler, no dependency manifest and no build step. Everything the
browser needs — HTML, CSS, JavaScript modules, the vendored font files and the
catalogue — is committed in this repository.

## Prerequisites

One thing only, and it is normally already present:

- **Python 3.8 or newer** (`python3 --version`) — used purely as the static file
  server. Nothing is installed into it: Constella uses only the standard
  library.

Optional, for the developer test suites (the app does not need them):

- **Node.js 18+** — runs `tests/js/harness.mjs`, the unit tests for the
  dependency-free modules. The Python suite skips those tests when Node is
  absent.
- **Chromium or Chrome** — runs the headless browser tests. Skipped when absent.

No system packages, no services, no database engine, no environment variables
and no `.env` file are required. Do not install anything system-wide for this
project.

## 1. Set up

```sh
sh install.sh
```

It checks the tree, rebuilds `data.json` if it is missing, prints a summary and
exits. It never starts a server. Safe to run repeatedly.

## 2. Seed the catalogue

```sh
sh seed.sh
```

`data.json` **is** the seed data: the 24 constellations, 151 stars, 62 monthly
highlights and 30 quiz questions that every screen renders. It ships committed,
and this step rebuilds it deterministically from the curated tables under
`tools/catalogue/`, so re-running it produces a byte-identical file. The script
exits when done and never starts a server.

The same step runs automatically on first boot: `start.sh` regenerates
`data.json` if it is missing, and the app seeds its device-local demo profile
the first time a browser opens it.

## 3. Run it in dev

```sh
sh start.sh
# Constella listening on 0.0.0.0:8000
```

Open <http://localhost:8000>. `start.sh` honours `$PORT` and binds `0.0.0.0`:

```sh
PORT=9000 sh start.sh
```

Any static file server is equivalent, for example:

```sh
python3 -m http.server 8000
```

The folder **must** be served over http(s). Opened from a `file://` path the
browser blocks the `data.json` request; the app then shows its error panel with
a Retry button and a hint explaining exactly that, rather than a blank page.

## 4. Test

```sh
python3 -m unittest discover -s tests -t . -v
```

The browser tests start their own static server on a free port and stop it
again, so nothing is left running.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| "Sky data unavailable" panel with a Retry button | The page was opened from a file path, or `data.json` is missing. Serve the folder over http and retry. |
| The library is empty | `data.json` was not served. Check `curl -i http://localhost:8000/data.json` returns 200. |
| Fonts look like the system default | The `assets/fonts/*.woff2` files were not copied. `install.sh` fails loudly if `assets/favicon.svg` is missing; re-copy the tree. |
| Scores do not persist | The browser is blocking storage (private mode, or cookies/site data disabled). The app stays fully playable and shows a notice saying so. |
| Nothing renders at all | The page is being served with a `Content-Security-Policy` that forbids same-origin scripts. Constella ships no inline script, so `default-src 'self'` is enough. |
