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

echo "[app19] Building WASM cdylib (--opt 2) ..."
blood --db "$DB_DIR" build app19_wasm --target wasm32-unknown-unknown --emit cdylib --opt 2 -o "$TMP_WASM"

RAW_BYTES=$(wc -c < "$TMP_WASM")
GZ_BYTES=$(gzip -c -9 "$TMP_WASM" | wc -c)
echo "[app19] WASM size: ${RAW_BYTES} bytes raw / ${GZ_BYTES} bytes gzip"

mkdir -p "$(dirname "$OUT_HTML")" "$OUT_DATA_DIR"
python3 - "$APP_SRC/web/template.html" "$TMP_WASM" "$APP_SRC/web/gymnopedie.js" "$APP_SRC/data" "$OUT_DATA_DIR" "$OUT_HTML" "$REPO_ROOT/site-src/_shared/blood3d-host" <<'PY'
import json, os, sys

tpl_path, wasm_path, gym_js_path, src_data_dir, out_data_dir, out_path, shared_host_dir = sys.argv[1:8]
if not os.path.isdir(shared_host_dir):
    raise FileNotFoundError(f"Missing shared host dir: {shared_host_dir}")
sys.path.insert(0, shared_host_dir)
from build_single import bundle_single_html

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
    # dict 形式とコンパクト配列形式の両方を安全に受容し、
    # 11番目要素として subpos、12番目要素として tier ('core' / 'extra') を含める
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
        tier = "extra" if (len(w) > 11 and str(w[11]) == "extra") else "core"
        return [wid, grade, part, pos, en, ja, accepts, ipa, ex_en, ex_ja, subpos, tier]

    en = str(w.get("en", ""))
    pos = str(w.get("pos") or "other")
    subpos = str(w.get("subpos") or pos)
    tier = "extra" if str(w.get("tier") or "") == "extra" else "core"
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
        tier,
    ]

manifest_grades = []
grand_total = 0
total_pos_counts = {k: 0 for k in POS_KEYS}
total_subpos_counts = {k: 0 for k in SUBPOS_KEYS}
total_tier_counts = {"core": 0, "extra": 0}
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
    core_count = 0
    extra_count = 0
    core_parts = 0
    extra_max_part = 0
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
        # tier 別の基本語数・発展語数とパート境界を集計（基本が Part 1〜coreParts、発展がその後に連番）
        if r[11] == "extra":
            extra_count += 1
            if p > extra_max_part:
                extra_max_part = p
        else:
            core_count += 1
            if p > core_parts:
                core_parts = p
    extra_parts = (max_part - core_parts) if extra_max_part > 0 else 0
    total_tier_counts["core"] += core_count
    total_tier_counts["extra"] += extra_count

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
        "coreCount": core_count,
        "coreParts": core_parts,
        "extraCount": extra_count,
        "extraParts": extra_parts,
    }
    if grade_has_subpos:
        grade_entry["subposCounts"] = subpos_counts
    manifest_grades.append(grade_entry)
    grand_total += len(compact_rows)
    print(f"[app19] Wrote {out_grade_path} ({len(compact_rows)} words, {max_part} parts, core {core_count}/{core_parts}P, extra {extra_count}/{extra_parts}P, {len(grade_json)} chars)")

manifest = {
    "version": 2,
    "total": grand_total,
    "tierCounts": total_tier_counts,
    "posCounts": total_pos_counts,
    "grades": manifest_grades,
}
if has_any_subpos:
    manifest["subposCounts"] = total_subpos_counts
manifest_path = os.path.join(out_data_dir, "manifest.json")
manifest_json = json.dumps(manifest, ensure_ascii=False, separators=(",", ":"))
with open(manifest_path, "w", encoding="utf-8", newline="\n") as f:
    f.write(manifest_json)
print(f"[app19] Wrote {manifest_path} (total={grand_total}, tierCounts={total_tier_counts}, {len(manifest_json)} chars)")

# 旧 ID → 新 ID 移行マップをインライン埋め込み用と静的配信先の両方へ出力
migration_src = os.path.join(src_data_dir, "word_id_migration.json")
if not os.path.isfile(migration_src):
    raise FileNotFoundError(f"Missing word_id_migration.json: {migration_src}")
migration_obj = json.load(open(migration_src, "r", encoding="utf-8"))
if not isinstance(migration_obj.get("map"), dict) or not isinstance(migration_obj.get("removed"), list):
    raise ValueError("word_id_migration.json の形式が不正です")
migration_json = json.dumps(migration_obj, ensure_ascii=False, separators=(",", ":"))
migration_out_path = os.path.join(out_data_dir, "word_id_migration.json")
with open(migration_out_path, "w", encoding="utf-8", newline="\n") as f:
    f.write(migration_json)
print(f"[app19] Wrote {migration_out_path} (map={len(migration_obj['map'])}, removed={len(migration_obj['removed'])})")

embed_manifest = manifest_json.replace("</", "<\\/")
embed_migration = migration_json.replace("</", "<\\/")
bundle_info = bundle_single_html(
    tpl_path,
    wasm_path,
    out_path,
    modules=[
        "drs.js",
        "webgl-bridge.js",
        "audio-bridge.js",
        "diag-hud.js",
        "optional/gyro-bridge.js",
    ],
    host_dir=shared_host_dir,
    extra_replacements={
        "__WORDS_MANIFEST__": embed_manifest,
        "__WORD_ID_MIGRATION__": embed_migration,
        "/* __GYMNOPEDIE_JS__ */": gym_js,
    },
    label="app19",
)
print(f"[app19] Embedded manifest ({len(embed_manifest)} chars JSON, total={grand_total} words)")
print(f"[app19] Embedded word_id_migration ({len(embed_migration)} chars JSON)")
print(f"[app19] Embedded gymnopedie.js ({len(gym_js)} chars)")
print(f"[app19] Wrote {out_path} ({bundle_info['html_chars']} chars / {bundle_info['html_bytes']} bytes)")
PY
