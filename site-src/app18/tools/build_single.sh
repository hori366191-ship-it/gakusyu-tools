#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.blood/bin:$PATH"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_SRC="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO_ROOT="$(cd "$APP_SRC/../.." && pwd)"
OUT_HTML="$REPO_ROOT/site/app18/index.html"
TMP_WASM="/tmp/app18_wasm.wasm"
DB_DIR="/tmp/app18-blood-db"

echo "[app18] Loading workspace into $DB_DIR ..."
rm -rf "$DB_DIR"
cd "$APP_SRC"
blood --db "$DB_DIR" load .

echo "[app18] Checking workspace ..."
blood --db "$DB_DIR" check

echo "[app18] Running Blood Tier-1 tests ..."
blood --db "$DB_DIR" test

echo "[app18] Building WASM cdylib (--opt 2) ..."
blood --db "$DB_DIR" build app18_wasm --target wasm32-unknown-unknown --emit cdylib --opt 2 -o "$TMP_WASM"

HOST_BUNDLER="$REPO_ROOT/site-src/_shared/blood3d-host/build_single.py"
python3 "$HOST_BUNDLER" \
  --template "$APP_SRC/web/template.html" \
  --wasm "$TMP_WASM" \
  --output "$OUT_HTML" \
  --modules "drs.js,webgl-bridge.js,audio-bridge.js,diag-hud.js" \
  --label "app18"
