# Constella — production-ready Python learning platform starter

Most open-source learning platform projects ship a skeleton. **Constella** ships the whole thing: production-ready Python source, seeded demo data, and a Constella install script that runs in minutes. Constella is a polished static-site web app (index.html at the repository root, plain HTML/CSS/vanilla-JS ES modules, no backend, no package.json, no build step) whose entire content comes from one client-fetched ./da…. Apache-2.0-licensed — [remix Constella on cenius.ai](https://cenius.ai/marketplace/p/constella?ref=gh&utm_campaign=constella-python) for your own branded build.


[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE) ![Stack](https://img.shields.io/badge/Stack-Python-3b82f6) [![Built with cenius.ai](https://img.shields.io/badge/Built%20with-cenius.ai-8b5cf6)](https://cenius.ai)

[![Open in cenius.ai](https://img.shields.io/badge/▶%20Open%20%26%20edit%20in-cenius.ai-8b5cf6?style=for-the-badge)](https://cenius.ai/marketplace/p/constella?ref=gh&utm_campaign=constella-python)

> **▶ [Open & edit in cenius.ai](https://cenius.ai/marketplace/p/constella?ref=gh&utm_campaign=constella-python)** — one click to an editable workspace: describe changes in plain English, get an instant preview, one-click deploy and host. Modifications made on the platform come with full rebrand & relicense rights.

_Local clone? See [Quick start](#quick-start) below. cenius.ai is the zero-setup path._

## Demo

![Constella — learning platform](.github/media/poster.png)

![Constella demo — learning platform built with Python](.github/media/hero_flagship.gif)

▶ **[Full demo walkthrough](https://cenius.ai/marketplace/p/constella?ref=gh&utm_campaign=constella-python)** — watch it on the project page · [download MP4](.github/media/demo.mp4)

## Screenshots

<img src=".github/media/shot-1.png" width="32%" alt="Constella learning platform screenshot 1"/> <img src=".github/media/shot-2.png" width="32%" alt="Constella learning platform screenshot 2"/> <img src=".github/media/shot-3.png" width="32%" alt="Constella learning platform screenshot 3"/>

## Usage guide

Start the site (`sh start.sh`) and open <http://localhost:8000>. Every screen is
reachable from the top bar; the address bar uses hash routes, so any screen can
be bookmarked or shared.

### Find a constellation

`/#/constellations` lists the whole catalogue.

- Type in **Search constellations** — it matches the name, the IAU
  abbreviation (`Ori`) or the meaning (`Hunter`), and the count updates live.
- Use the **Best season** and **Visible from** chips to narrow the list. An
  active chip is filled in; **Reset filters** clears everything.
- No matches? The empty state explains why and offers the reset in place.
- Every card is one link: name, abbreviation, brightest star with its
  magnitude, a star pattern drawn from the stored chart positions, and when it
  is best seen.

Press the browser Back button after opening a guide: the library returns with
your search text and chips exactly as you left them.

### Read a constellation guide

`/#/constellation/orion` is the guide for the Hunter.

_Full guide: [`USAGE.md`](USAGE.md)_

## Features

- Constellation library with search and filters
- Constellation guide page with brightest stars and star-hopping route
- Monthly night-sky highlights calendar with hemisphere toggle
- Star-hopping quiz with saved scores
- Device-local profile, validation and progress (offline stand-in for sign-in)
- Static multi-page shell, hash routing and visual system

## Quick start

```bash
./install.sh   # installs dependencies + seeds demo data
```

See [`INSTALL.md`](INSTALL.md) for full setup and usage instructions.

## Architecture

Open the repo and you'll find a complete Python application (98 files). Top-level layout: `assets/`, `css/`, `js/`, `tests/`, `tools/`. Kick off `./install.sh` to pull packages and seed the database, then the app is up. For environment-specific setup, see [`INSTALL.md`](INSTALL.md).

## FAQ

### What's the quickest way to self-host Constella?

Grab the repo and run `./install.sh` — it handles packages and seed data in one go. After that, [`INSTALL.md`](INSTALL.md) walks you through starting the server. No external accounts required.

### Is white-labeling Constella allowed?

Absolutely. [Open it on cenius.ai](https://cenius.ai/marketplace/p/constella?ref=gh&utm_campaign=constella-python) and remix it there — platform modifications come with full rebrand and relicense rights over your derivative, so the result is entirely yours.

### What license does Constella use?

It is. Apache-2.0 licensing means you can build a product on it, sell it, or use it inside a company with no fees. Details: [LICENSE](LICENSE).

### Which technology stack does Constella use?

Python. The full source in this repository is exactly what the app runs. Highlights include constellation guide page with brightest stars and star-hopping route.

### Is there a no-code way to modify Constella?

Describe what you want changed on [cenius.ai](https://cenius.ai/marketplace/p/constella?ref=gh&utm_campaign=constella-python) — no code editing needed; the platform produces a fresh build you can download and deploy.

## License & rebranding

Released under the [Apache License 2.0](LICENSE) (© 2026 Cenius AI) — free for personal and commercial use. The Cenius name/logo are trademarks (see NOTICE).

**Need a customized version?** [Remix this app on cenius.ai](https://cenius.ai/marketplace/p/constella?ref=gh&utm_campaign=constella-python) — modifications made on the platform come with **full rebrand & relicense rights** over your derivative.

## Built with cenius.ai

This entire application — code, design, seeded demo data — was generated on **[cenius.ai](https://cenius.ai)** from a plain-English description.

- 🚀 [Build your own app on cenius.ai](https://cenius.ai)
- 🎛️ [Remix Constella on the marketplace](https://cenius.ai/marketplace/p/constella?ref=gh&utm_campaign=constella-python) — open it in a workspace, prompt for changes, and ship your own version.

More open-source apps: [the Cenius-ai catalog](https://github.com/Cenius-ai) · [showcase index](https://github.com/Cenius-ai/showcase)
