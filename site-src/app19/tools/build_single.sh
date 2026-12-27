#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.blood/bin:$PATH"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_SRC="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO_ROOT="$(cd "$APP_SRC/../.." && pwd)"
OUT_HTML="$REPO_ROOT/site/app19/index.html"
OUT_DATA_DIR="$REPO_ROOT/site/app19/data"
TMP_WASM="/tmp/app19_wasm.wasm"
DB_DIR="/tmp/app19-blood-db"

echo "[app19] Loading workspace into $DB_DIR ..."
rm -rf "$DB_DIR"
cd "$APP_SRC"
blood --db "$DB_DIR" load .

echo "[app19] Checking workspace ..."
blood --db "$DB_DIR" check

echo "[app19] Running Blood Tier-1 tests ..."
blood --db "$DB_DIR" test

echo "[app19] Building WASM cdylib (--opt z) ..."
blood --db "$DB_DIR" build app19_wasm --target wasm32-unknown-unknown --emit cdylib --opt z -o "$TMP_WASM"

RAW_BYTES=$(wc -c < "$TMP_WASM")
GZ_BYTES=$(gzip -c -9 "$TMP_WASM" | wc -c)
echo "[app19] WASM size: ${RAW_BYTES} bytes raw / ${GZ_BYTES} bytes gzip"

mkdir -p "$(dirname "$OUT_HTML")" "$OUT_DATA_DIR"
python3 - "$APP_SRC/web/template.html" "$TMP_WASM" "$APP_SRC/web/gymnopedie.js" "$APP_SRC/data" "$OUT_DATA_DIR" "$OUT_HTML" <<'PY'
import base64, json, os, sys

tpl_path, wasm_path, gym_js_path, src_data_dir, out_data_dir, out_path = sys.argv[1:7]
tpl = open(tpl_path, "r", encoding="utf-8").read()
b64 = base64.b64encode(open(wasm_path, "rb").read()).decode("ascii")
if not os.path.isfile(gym_js_path):
    raise FileNotFoundError(f"Missing gymnopedie.js: {gym_js_path}")
gym_js = open(gym_js_path, "r", encoding="utf-8").read()
assert "</script" not in gym_js.lower(), "gymnopedie.js must not contain </script"

GRADE_SPECS = [
    ("5", "e5", "eiken5.json"),
    ("4", "e4", "eiken4.json"),
    ("3", "e3", "eiken3.json"),
    ("pre2", "ep2", "eiken_pre2.json"),
    ("2", "e2", "eiken2.json"),
    ("pre1", "ep1", "eiken_pre1.json"),
]
POS_KEYS = ("noun", "verb", "adj", "adv", "other")
SUBPOS_KEYS = ("noun", "verb", "adj", "adv", "prep", "conj", "pron", "aux", "num", "other")

def normalize_row(w, default_grade):
    # dict 形式とコンパクト配列形式の両方を堅牢に受容し、11番目要素として subpos を含める
    if isinstance(w, list):
        wid = str(w[0]) if len(w) > 0 else ""
        grade = str(w[1]) if len(w) > 1 and w[1] else default_grade
        part = int(w[2]) if len(w) > 2 else 1
        pos = str(w[3]) if len(w) > 3 and w[3] else "other"
        en = str(w[4]) if len(w) > 4 else ""
        ja = str(w[5]) if len(w) > 5 else ""
        raw_acc = w[6] if len(w) > 6 and isinstance(w[6], list) and w[6] else [en]
        accepts = [str(a) for a in raw_acc if str(a)]
        if not accepts and en:
            accepts = [en]
        ipa = str(w[7]) if len(w) > 7 and w[7] is not None else ""
        ex_en = str(w[8]) if len(w) > 8 and w[8] is not None else ""
        ex_ja = str(w[9]) if len(w) > 9 and w[9] is not None else ""
        subpos = str(w[10]) if len(w) > 10 and w[10] else pos
        return [wid, grade, part, pos, en, ja, accepts, ipa, ex_en, ex_ja, subpos]

    en = str(w.get("en", ""))
    pos = str(w.get("pos") or "other")
    subpos = str(w.get("subpos") or pos)
    raw_acc = w.get("accepts")
    if isinstance(raw_acc, list) and len(raw_acc) > 0:
        accepts = [str(a) for a in raw_acc if str(a)]
    else:
        accepts = [en] if en else []
    return [
        str(w["id"]),
        str(w.get("grade") or default_grade),
        int(w.get("part") or 1),
        pos,
        en,
        str(w.get("ja", "")),
        accepts,
        str(w.get("ipa") or ""),
        str(w.get("example_en") or ""),
        str(w.get("example_ja") or ""),
        subpos,
    ]

manifest_grades = []
grand_total = 0
total_pos_counts = {k: 0 for k in POS_KEYS}
total_subpos_counts = {k: 0 for k in SUBPOS_KEYS}
has_any_subpos = False

for grade, prefix, filename in GRADE_SPECS:
    src_file = os.path.join(src_data_dir, filename)
    if not os.path.isfile(src_file):
        raise FileNotFoundError(f"Missing grade JSON: {src_file}")
    raw = json.load(open(src_file, "r", encoding="utf-8"))
    if isinstance(raw, list):
        raw_words = raw
        src_subpos_counts = None
    elif isinstance(raw, dict) and isinstance(raw.get("words"), list):
        raw_words = raw["words"]
        src_subpos_counts = raw.get("subposCounts") if isinstance(raw.get("subposCounts"), dict) else None
    else:
        raise ValueError(f"Unsupported JSON shape in {src_file}")

    compact_rows = [normalize_row(w, grade) for w in raw_words]
    max_part = max((r[2] for r in compact_rows), default=0)
    part_sizes = [0] * max_part
    pos_counts = {k: 0 for k in POS_KEYS}
    subpos_counts = {k: 0 for k in SUBPOS_KEYS}
    grade_has_subpos = src_subpos_counts is not None or any(
        (isinstance(w, dict) and bool(w.get("subpos"))) or (isinstance(w, list) and len(w) > 10 and bool(w[10]))
        for w in raw_words
    )
    if grade_has_subpos:
        has_any_subpos = True
    for r in compact_rows:
        p = r[2]
        if 1 <= p <= max_part:
            part_sizes[p - 1] += 1
        pk = r[3] if r[3] in pos_counts else "other"
        pos_counts[pk] += 1
        total_pos_counts[pk] += 1
        spk = r[10] if r[10] in subpos_counts else "other"
        subpos_counts[spk] += 1
        total_subpos_counts[spk] += 1

    out_grade_path = os.path.join(out_data_dir, filename)
    grade_json = json.dumps(compact_rows, ensure_ascii=False, separators=(",", ":"))
    with open(out_grade_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(grade_json)

    grade_entry = {
        "grade": grade,
        "prefix": prefix,
        "file": filename,
        "total": len(compact_rows),
        "parts": max_part,
        "partSizes": part_sizes,
        "posCounts": pos_counts,
    }
    if grade_has_subpos:
        grade_entry["subposCounts"] = subpos_counts
    manifest_grades.append(grade_entry)
    grand_total += len(compact_rows)
    print(f"[app19] Wrote {out_grade_path} ({len(compact_rows)} words, {max_part} parts, {len(grade_json)} chars)")

manifest = {
    "version": 2,
    "total": grand_total,
    "posCounts": total_pos_counts,
    "grades": manifest_grades,
}
if has_any_subpos:
    manifest["subposCounts"] = total_subpos_counts
manifest_path = os.path.join(out_data_dir, "manifest.json")
manifest_json = json.dumps(manifest, ensure_ascii=False, separators=(",", ":"))
with open(manifest_path, "w", encoding="utf-8", newline="\n") as f:
    f.write(manifest_json)
print(f"[app19] Wrote {manifest_path} (total={grand_total}, {len(manifest_json)} chars)")

embed_manifest = manifest_json.replace("</", "<\\/")
assert "__WASM_BASE64__" in tpl, "placeholder __WASM_BASE64__ missing"
assert "__WORDS_MANIFEST__" in tpl, "placeholder __WORDS_MANIFEST__ missing"
assert "/* __GYMNOPEDIE_JS__ */" in tpl, "placeholder /* __GYMNOPEDIE_JS__ */ missing"
out = (
    tpl.replace("__WASM_BASE64__", b64, 1)
    .replace("__WORDS_MANIFEST__", embed_manifest, 1)
    .replace("/* __GYMNOPEDIE_JS__ */", gym_js, 1)
)
with open(out_path, "w", encoding="utf-8", newline="\n") as f:
    f.write(out)
print(f"[app19] Embedded manifest ({len(embed_manifest)} chars JSON, total={grand_total} words)")
print(f"[app19] Embedded gymnopedie.js ({len(gym_js)} chars)")
print(f"[app19] Wrote {out_path} ({len(out)} chars)")
PY
