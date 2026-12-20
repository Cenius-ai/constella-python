#!/usr/bin/env bash
# Constella — the one command that serves the site.
#
# Binds 0.0.0.0 on $PORT (default 8000) and stays in the foreground. Every
# asset is relative, so serving the project root is all that is required.
set -eu
cd "$(dirname "$0")"

PORT="${PORT:-8000}"

if [ ! -f data.json ]; then
  echo "data.json is missing — regenerating from the curated sources"
  python3 tools/generate_data.py
fi

echo "Constella listening on 0.0.0.0:${PORT}"
exec python3 -m http.server "${PORT}" --bind 0.0.0.0
