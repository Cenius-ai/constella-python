#!/usr/bin/env bash
# Constella — seed step.
#
# The catalogue in ./data.json is the seed data for the whole site: every
# constellation, star, highlight and quiz question the UI renders. It is
# committed, and this script rebuilds it deterministically from the curated
# tables in tools/catalogue/.
#
# Safe to re-run. Exits when done and never starts a server.
set -eu
cd "$(dirname "$0")"

python3 tools/generate_data.py

echo "Seed complete: ./data.json rebuilt from the curated catalogue sources."
