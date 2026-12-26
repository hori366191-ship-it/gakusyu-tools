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

echo "[app18] Building WASM cdylib (--opt z) ..."
blood --db "$DB_DIR" build app18_wasm --target wasm32-unknown-unknown --emit cdylib --opt z -o "$TMP_WASM"

RAW_BYTES=$(wc -c < "$TMP_WASM")
GZ_BYTES=$(gzip -c -9 "$TMP_WASM" | wc -c)
echo "[app18] WASM size: ${RAW_BYTES} bytes raw / ${GZ_BYTES} bytes gzip"

mkdir -p "$(dirname "$OUT_HTML")"
python3 - "$APP_SRC/web/template.html" "$TMP_WASM" "$OUT_HTML" <<'PY'
import base64, sys
tpl_path, wasm_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
tpl = open(tpl_path, "r", encoding="utf-8").read()
b64 = base64.b64encode(open(wasm_path, "rb").read()).decode("ascii")
assert "__WASM_BASE64__" in tpl, "placeholder __WASM_BASE64__ missing"
out = tpl.replace("__WASM_BASE64__", b64, 1)
with open(out_path, "w", encoding="utf-8", newline="\n") as f:
    f.write(out)
print(f"[app18] Wrote {out_path} ({len(out)} chars)")
PY
