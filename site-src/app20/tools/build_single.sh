#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.blood/bin:$PATH"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_SRC="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO_ROOT="$(cd "$APP_SRC/../.." && pwd)"
OUT_HTML="$REPO_ROOT/site/app20/index.html"
TMP_WASM="/tmp/app20.wasm"
DB_DIR="/tmp/app20-blood-db"
SKIP_TEST="${SKIP_TEST:-0}"
OPT_LEVEL="${OPT_LEVEL:-2}"

echo "[app20] Loading workspace into $DB_DIR ..."
rm -rf "$DB_DIR"
cd "$APP_SRC"
blood --db "$DB_DIR" load .

echo "[app20] Checking workspace ..."
blood --db "$DB_DIR" check

if [[ "$SKIP_TEST" != "1" ]]; then
  echo "[app20] Running Blood Tier-1 tests ..."
  blood --db "$DB_DIR" test
else
  echo "[app20] Skipping Blood Tier-1 tests (SKIP_TEST=1)"
fi

echo "[app20] Building WASM cdylib (--opt ${OPT_LEVEL}) ..."
if [[ "$OPT_LEVEL" == "2" ]]; then
  blood --db "$DB_DIR" build app20_wasm --target wasm32-unknown-unknown --emit cdylib --opt 2 -o "$TMP_WASM"
else
  blood --db "$DB_DIR" build app20_wasm --target wasm32-unknown-unknown --emit cdylib --opt "$OPT_LEVEL" -o "$TMP_WASM"
fi

RAW_BYTES=$(wc -c < "$TMP_WASM")
GZ_BYTES=$(gzip -c -9 "$TMP_WASM" | wc -c)
echo "[app20] WASM size: ${RAW_BYTES} bytes raw / ${GZ_BYTES} bytes gzip"

mkdir -p "$(dirname "$OUT_HTML")"
python3 - "$APP_SRC/web/template.html" "$TMP_WASM" "$OUT_HTML" "$REPO_ROOT/site-src/_shared/blood3d-host" <<'PY'
import os
import sys

tpl_path, wasm_path, out_path, shared_host_dir = sys.argv[1:5]
if not os.path.isdir(shared_host_dir):
    raise FileNotFoundError(f"Missing shared host dir: {shared_host_dir}")
sys.path.insert(0, shared_host_dir)
from build_single import bundle_single_html

bundle_info = bundle_single_html(
    tpl_path,
    wasm_path,
    out_path,
    modules=[
        "drs.js",
        "webgl-bridge.js",
        "audio-bridge.js",
        "diag-hud.js",
    ],
    host_dir=shared_host_dir,
    label="app20",
)
print(f"[app20] Wrote {out_path} ({bundle_info['html_chars']} chars / {bundle_info['html_bytes']} bytes)")
PY
