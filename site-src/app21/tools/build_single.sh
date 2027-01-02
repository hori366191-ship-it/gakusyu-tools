#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.blood/bin:$PATH"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_SRC="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO_ROOT="$(cd "$APP_SRC/../.." && pwd)"
OUT_HTML="$REPO_ROOT/site/app21/index.html"
TMP_WASM="/tmp/app21.wasm"
DB_DIR="/tmp/app21-blood-db"
SKIP_TEST="${SKIP_TEST:-0}"
OPT_LEVEL="${OPT_LEVEL:-2}"

echo "[app21] Loading workspace into $DB_DIR ..."
rm -rf "$DB_DIR"
cd "$APP_SRC"
blood --db "$DB_DIR" load .

echo "[app21] Checking workspace ..."
blood --db "$DB_DIR" check

if [[ "$SKIP_TEST" != "1" ]]; then
  echo "[app21] Running Blood Tier-1 tests ..."
  blood --db "$DB_DIR" test
else
  echo "[app21] Skipping Blood Tier-1 tests (SKIP_TEST=1)"
fi

echo "[app21] Building WASM cdylib (--opt ${OPT_LEVEL}) ..."
if [[ "$OPT_LEVEL" == "2" ]]; then
  blood --db "$DB_DIR" build app21_wasm --target wasm32-unknown-unknown --emit cdylib --opt 2 -o "$TMP_WASM"
else
  blood --db "$DB_DIR" build app21_wasm --target wasm32-unknown-unknown --emit cdylib --opt "$OPT_LEVEL" -o "$TMP_WASM"
fi

RAW_BYTES=$(wc -c < "$TMP_WASM")
GZ_BYTES=$(gzip -c -9 "$TMP_WASM" | wc -c)
echo "[app21] WASM size: ${RAW_BYTES} bytes raw / ${GZ_BYTES} bytes gzip"

mkdir -p "$(dirname "$OUT_HTML")"
python3 - "$APP_SRC/web/template.html" "$TMP_WASM" "$OUT_HTML" "$REPO_ROOT/site-src/_shared/blood3d-host" "$APP_SRC/data" <<'PY'
import json
import os
import sys
from pathlib import Path

tpl_path, wasm_path, out_path, shared_host_dir, data_dir = sys.argv[1:6]
if not os.path.isdir(shared_host_dir):
    raise FileNotFoundError(f"Missing shared host dir: {shared_host_dir}")
sys.path.insert(0, shared_host_dir)
from build_single import bundle_single_html

tpl_text = Path(tpl_path).read_text(encoding="utf-8")
extra_replacements = {}

# 都道府県カルテ JSON 展開（テンプレートにプレースホルダーがある場合のみ注入）
cards_path = Path(data_dir) / "pref_cards.json"
if cards_path.is_file():
    cards_obj = json.loads(cards_path.read_text(encoding="utf-8"))
    cards_json = json.dumps(cards_obj, ensure_ascii=False, separators=(",", ":"))
    for key in ("/* __PREF_CARDS_JSON__ */", "__PREF_CARDS_JSON__"):
        if key in tpl_text:
            extra_replacements[key] = cards_json
            break

# 世界 6 州カルテ JSON ＆ gzip+base64 ボードバイナリ JSON 展開
for filename, candidates in (
    ("world_cards.json", ("/* __WORLD_CARDS_JSON__ */", "__WORLD_CARDS_JSON__")),
    ("world_boards_b64.json", ("/* __WORLD_BOARDS_B64_JSON__ */", "__WORLD_BOARDS_B64_JSON__")),
):
    placeholder = next((k for k in candidates if k in tpl_text), None)
    if placeholder is None:
        continue
    data_path = Path(data_dir) / filename
    if not data_path.is_file():
        raise FileNotFoundError(f"Missing world data file for placeholder '{placeholder}': {data_path}")
    data_obj = json.loads(data_path.read_text(encoding="utf-8"))
    extra_replacements[placeholder] = json.dumps(data_obj, ensure_ascii=False, separators=(",", ":"))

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
    extra_replacements=extra_replacements or None,
    label="app21",
)
print(f"[app21] Wrote {out_path} ({bundle_info['html_chars']} chars / {bundle_info['html_bytes']} bytes)")
PY
