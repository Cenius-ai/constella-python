#!/usr/bin/env bash
# Constella — install step.
#
# Constella is a static site: plain HTML, CSS and vanilla ES modules with no
# package manager, no bundler and no runtime dependency. There is therefore
# nothing to download here. This script verifies the tree, regenerates the
# catalogue if it is missing, then EXITS — it never starts a server.
#
# Runs as an unprivileged user and installs no system packages.
set -eu
cd "$(dirname "$0")"

echo "Constella setup"

if ! command -v python3 >/dev/null 2>&1; then
  echo "error: python3 is required to serve the folder over http (see INSTALL.md)" >&2
  exit 1
fi
echo "  python3    : $(python3 --version 2>&1 | sed 's/^Python //')"

required="index.html constellations.html calendar.html quiz.html profile.html data.json js/main.js css/tokens.css assets/favicon.svg"
for file in $required; do
  if [ ! -f "$file" ]; then
    echo "error: $file is missing from the site tree" >&2
    exit 1
  fi
done
echo "  entry pages: $(printf '%s' "$required" | wc -w | tr -d ' ') files present"

if [ ! -f data.json ]; then
  python3 tools/generate_data.py
fi
echo "  catalogue  : $(python3 -c "import json;d=json.load(open('data.json'));print('%d constellations, %d stars, %d highlights, %d quiz questions, %.0f KB' % (len(d['constellations']),len(d['stars']),len(d['highlights']),len(d['quiz']),__import__('os').path.getsize('data.json')/1024))")"

echo
echo "Setup complete. Nothing was installed and no server was started."
echo "Start the site with:  sh start.sh          (or: python3 -m http.server 8000)"
echo "Run the test suite:   python3 -m unittest discover -s tests -t . -v"
