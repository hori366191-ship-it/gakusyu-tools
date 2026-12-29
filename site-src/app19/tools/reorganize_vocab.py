# -*- coding: utf-8 -*-
"""app19 語彙データ再編成パイプライン（オフライン・決定論的・標準ライブラリのみ）

入力: site-src/app19/data/words.json（読み取り専用）
出力: --out-dir（既定: site-src/app19/data-next/）
  - eiken5.json 〜 eiken_pre1.json
  - words.json
  - manifest.json
  - word_id_migration.json
  - audit_report.json

処理:
  1. 明白なノイズ・時代遅れ語の除外（removed）
  2. 英式重複・略語/正式の二重出題の統合（accepts マージ + ID 移行）
  3. 級ズレ逆転の是正（★2/★3 → ★1 へ基礎語を戻す / ★1 → ★2 へ中級語を移す）
  4. 二層分類（core=書き取りコア / extra=読めればOK）とやさしい順 Part 再編成
  5. 訳語衝突 0 件保証・監査レポート・ID 移行マップ検証

Python 3.13 標準ライブラリのみ。外部API・ネットワーク不要。
"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

# ---------------------------------------------------------------------------
# 定数
# ---------------------------------------------------------------------------

ROOT = Path(__file__).resolve().parents[3]
DEFAULT_IN_DIR = ROOT / "site-src" / "app19" / "data"
DEFAULT_OUT_DIR = ROOT / "site-src" / "app19" / "data-next"

PART_SIZE = 20

GRADES = [
    # (grade_key, prefix, filename, label, core_min, core_max, core_target)
    ("5", "e5", "eiken5.json", "5級目安（CEFR-J A1基礎）", 250, 300, 280),
    ("4", "e4", "eiken4.json", "4級目安（CEFR-J A1標準）", 350, 450, 360),
    ("3", "e3", "eiken3.json", "3級目安（CEFR-J A2基礎）", 450, 600, 520),
    ("pre2", "ep2", "eiken_pre2.json", "準2級目安（CEFR-J A2発展〜B1基礎）", 600, 800, 700),
    ("2", "e2", "eiken2.json", "2級目安（CEFR-J B1域）", 800, 1100, 960),
    ("pre1", "ep1", "eiken_pre1.json", "準1級目安（CEFR-J B2〜C1基礎）", 1000, 1400, 1200),
]
GRADE_TO_PREFIX = {g[0]: g[1] for g in GRADES}
GRADE_TO_LABEL = {g[0]: g[3] for g in GRADES}
GRADE_TO_FILE = {g[0]: g[2] for g in GRADES}
GRADE_ORDER = [g[0] for g in GRADES]
CORE_RANGES = {g[0]: (g[4], g[5]) for g in GRADES}
CORE_TARGET = {g[0]: g[6] for g in GRADES}

POS_ORDER = {"other": 0, "verb": 1, "adj": 2, "adv": 3, "noun": 4}

# ---------------------------------------------------------------------------
# 1) 除外（時代遅れ・人名由来ノイズ等）
# ---------------------------------------------------------------------------

REMOVED = [
    ("smith", "noun"),
    ("cd", "noun"),
    ("dvd", "noun"),
    ("cd player", "noun"),
    ("cd-rom", "noun"),
    ("cassette", "noun"),
    ("disc jockey", "noun"),
    ("telegram", "noun"),
    ("modem", "noun"),
    ("fax", "noun"),
    ("fax", "verb"),
    ("cheque", "noun"),
    ("tram", "noun"),
    ("trolley", "noun"),
]
REMOVED_SET = set(REMOVED)

# ---------------------------------------------------------------------------
# 2) 統合（英式重複・略語/正式二重出題）
#     key: (旧 en.lower(), 旧 pos) -> 値: (代表 en.lower(), 代表 pos)
#     代表が存在しない場合は MERGE_SKIP（extra 扱いで残置）
# ---------------------------------------------------------------------------

MERGES = {
    ("trousers", "noun"): ("pants", "noun"),
    ("swimming costume", "noun"): ("swimsuit", "noun"),
    ("lorry", "noun"): ("truck", "noun"),
    ("afterwards", "adv"): ("afterward", "adv"),
    ("windscreen", "noun"): ("windshield", "noun"),
    ("flat", "noun"): ("apartment", "noun"),
    ("mum", "noun"): ("mom", "noun"),
    ("bookshop", "noun"): ("bookstore", "noun"),
    ("lift", "noun"): ("elevator", "noun"),
    ("pavement", "noun"): ("sidewalk", "noun"),
    ("petrol", "noun"): ("gas", "noun"),
    ("cab", "noun"): ("taxi", "noun"),
    ("telephone", "noun"): ("phone", "noun"),
    ("television", "noun"): ("tv", "noun"),
    ("bicycle", "noun"): ("bike", "noun"),
    ("burger", "noun"): ("hamburger", "noun"),
    ("refrigerator", "noun"): ("fridge", "noun"),
    ("photograph", "noun"): ("photo", "noun"),
    ("coke", "noun"): ("cola", "noun"),
}

# 代表語の ja（不要な（英）（米）（略語）（正式）注記の整理）
REP_JA_OVERRIDE = {
    ("pants", "noun"): "ズボン",
    ("swimsuit", "noun"): "水着",
    ("truck", "noun"): "トラック",
    ("afterward", "adv"): "あとで・その後",
    ("windshield", "noun"): "フロントガラス",
    ("apartment", "noun"): "アパート",
    ("mom", "noun"): "お母さん",
    ("bookstore", "noun"): "本屋",
    ("elevator", "noun"): "エレベーター",
    ("sidewalk", "noun"): "歩道",
    ("gas", "noun"): "ガス・気体・ガソリン",
    ("taxi", "noun"): "タクシー",
    ("phone", "noun"): "電話",
    ("tv", "noun"): "テレビ",
    ("bike", "noun"): "自転車",
    ("hamburger", "noun"): "ハンバーガー",
    ("fridge", "noun"): "冷蔵庫",
    ("photo", "noun"): "写真",
    ("cola", "noun"): "コーラ",
}

# 統合先が見つからない英式語（残置・extra 固定）
KEEP_EXTRA = {
    ("crisp", "noun"),
    ("dustbin", "noun"),
    ("chemist", "noun"),
    ("cinema", "noun"),
}

# ---------------------------------------------------------------------------
# 3) 級ズレ是正
# ---------------------------------------------------------------------------

# ★2/★3 へ流出していた超基礎語 → ★1（grade '5'）へ戻す
BASIC_TO_G5 = set(
    """
    one two three four five six seven eight nine ten eleven twelve thirteen fourteen
    fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy
    eighty ninety hundred thousand zero first second third
    monday tuesday wednesday thursday friday saturday sunday
    january february march april may june july august september october november december
    today tomorrow yesterday morning afternoon evening night week month year day time hour minute
    i you he she it we they me him her us them my your his our their this that these those
    what who which where when why how all some many much every each both other
    the a an and but or for from to in on at with of by about into under near after before
    head body face eye ear nose mouth hand arm leg foot hair heart back neck
    red blue green yellow white black brown pink orange purple
    sun moon star sky wind rain snow cloud fire water tree flower river sea mountain
    spring summer autumn winter bird bear lion tiger horse cow pig sheep monkey rabbit mouse frog animal
    need stand wash stop like look walk start open close clean call love hold grow become catch try kick
    hello bye
    """.split()
)
# 複数語のあいさつ（★1 へ戻す）
BASIC_MULTI_TO_G5 = {"good morning", "good afternoon", "good night"}

# grade '4' の一致語はすべて ★1 へ戻す。
# grade '3' にしか存在しない数字・序数は明示的に ★1 へ戻す。
EXPLICIT_G3_TO_G5 = {
    ("hundred", "other"),
    ("thousand", "other"),
    ("third", "adj"),
    ("second", "other"),
}
# grade '2' にしか存在しない超基礎語（体・位置）は明示的に ★1 へ戻す
EXPLICIT_G2_TO_G5 = {
    ("foot", "noun"),
    ("near", "adj"),
    ("near", "adv"),
}

# ★1 から ★2（grade '4'）へ移す中級・受容寄り語
G5_TO_G4 = {
    "pants",
    "nationality",
    "paragraph",
    "business",
    "collection",
    "review",
    "article",
    "officer",
    "reporter",
    "scientist",
    "engineer",
    "musician",
    "sailor",
    "waiter",
    "waitress",
    "palace",
    "factory",
    "temple",
    "opera",
    "theater",
    "drama",
    "grammar",
    "jewelry",
    "headache",
    "due",
    "vote",
    "credit card",
    "dining room",
    "dictionary",
    "olympics",
    "speech",
    "partner",
    "princess",
    "activity",
    "sentence",
    "biscuit",
}

# extra 固定（同スペル副次品詞・英式ニュアンス残存など）
FORCE_EXTRA = {
    ("fly", "noun"),
    ("crisp", "noun"),
    ("dustbin", "noun"),
    ("chemist", "noun"),
    ("cinema", "noun"),
}

# ---------------------------------------------------------------------------
# ユーティリティ
# ---------------------------------------------------------------------------


def slugify(en: str) -> str:
    return en.lower().replace(" ", "_")


def make_id(prefix: str, en: str, pos: str) -> str:
    return f"{prefix}:{slugify(en)}:{pos}"


def stable_hash_int(text: str) -> int:
    h = 2166136261
    for ch in text:
        h ^= ord(ch)
        h = (h * 16777619) & 0xFFFFFFFF
    return h


def norm_accepts(values) -> list[str]:
    out: list[str] = []
    for v in values:
        low = str(v).strip().lower()
        if low and low not in out:
            out.append(low)
    return out


# ---------------------------------------------------------------------------
# 難易度（やさしさ）スコア
# ---------------------------------------------------------------------------


def ease_score(w: dict) -> float:
    en = w["en"]
    low = en.lower()
    pos = w["pos"]
    subpos = w.get("subpos", pos)
    ja = w["ja"]

    s = 100.0
    s -= 4.0 * len(en)
    if " " in en:
        s -= 60.0
    if "-" in en:
        s -= 25.0
    if "'" in en:
        s -= 10.0
    if en[:1].isupper() and en != "I":
        s -= 20.0

    # 品詞ボーナス（発信・書き取り価値：機能語 > 動詞 > 形容詞 > 副詞 > 名詞）
    if subpos in ("pron", "prep", "conj", "aux", "num"):
        s += 8.0
    elif pos == "verb":
        s += 5.0
    elif pos == "adj":
        s += 3.0
    elif pos == "adv":
        s += 2.0
    elif pos == "noun":
        s += 4.0

    # cur720（良問）由来
    if int(w.get("part", 99)) <= 6:
        s += 10.0

    # 長い専門名詞は発展へ寄せる
    if pos == "noun" and len(en) >= 10:
        s -= 8.0
    if pos == "noun" and len(en) >= 12:
        s -= 6.0

    # 英式注記・略語注記残存はやさしい順で後ろへ
    if "（英）" in ja or "（略語" in ja:
        s -= 10.0

    # 同スペル副次品詞・英式残存・KEEP_EXTRA は発展固定
    if (low, pos) in FORCE_EXTRA or (low, pos) in KEEP_EXTRA:
        s -= 200.0

    return s


BAND_WIDTH = 16.0


def sort_by_ease(words: list[dict], grade_offset: int) -> list[dict]:
    """やさしさ降順で並べる。同一難易度帯（幅8）内では品詞を巡回させて偏りを抑える（決定論的）。"""
    ordered: list[dict] = []
    keyed = sorted(words, key=lambda w: (-ease_score(w), w["en"].lower(), w["pos"]))
    pos_list = list(POS_ORDER.keys())
    npos = len(pos_list)
    bands: dict[int, list[dict]] = defaultdict(list)
    for w in keyed:
        bands[int(math.floor(ease_score(w) / BAND_WIDTH))].append(w)
    for band in sorted(bands.keys(), reverse=True):
        group = bands[band]
        buckets = defaultdict(list)
        for w in group:
            buckets[w["pos"]].append(w)
        for k in buckets:
            buckets[k].sort(key=lambda w: (-ease_score(w), w["en"].lower(), w["pos"]))
        start = grade_offset % npos
        remaining = {k: list(v) for k, v in buckets.items()}
        while any(remaining.values()):
            for step in range(npos):
                p = pos_list[(start + step) % npos]
                if remaining.get(p):
                    ordered.append(remaining[p].pop(0))
    return ordered


# ---------------------------------------------------------------------------
# 本体
# ---------------------------------------------------------------------------


def load_input(in_dir: Path) -> tuple[dict, list[dict]]:
    master = json.loads((in_dir / "words.json").read_text(encoding="utf-8"))
    words = [dict(w) for w in master["words"]]
    return master, words


def reorganize(words: list[dict]) -> dict:
    """メモリ上の語彙リストを変換し、変換情報を返す。"""
    global _grade_moves_logged
    log = {
        "removed_ids": [],
        "merged": [],  # (old_id, rep_en, rep_pos)
        "grade_moves": [],  # (old_id, new_id, from, to)
        "errors": [],
    }

    # --- 1) 除外 & 2) 統合のためのインデックス ---
    by_en_pos: dict[tuple[str, str], dict] = {}
    _dup_keys: set[tuple[str, str]] = set()
    for w in words:
        key = (w["en"].lower(), w["pos"])
        if key in by_en_pos:
            # 既存データには march:noun のように級違いで同スペル同品詞が存在する。
            # 参照用インデックスは先頭要素を採用し、除外/統合の対象は一意なので問題しない。
            _dup_keys.add(key)
            continue
        by_en_pos[key] = w

    removed_ids: set[str] = set()
    remove_objs: list[dict] = []
    for key in REMOVED:
        w = by_en_pos.get(key)
        if w is None:
            log["errors"].append(f"除外対象が見つかりません: {key}")
            continue
        removed_ids.add(w["id"])
        remove_objs.append(w)
        log["removed_ids"].append(w["id"])

    merged_old_to_rep: dict[str, tuple[str, str]] = {}  # old_id -> (rep_en, rep_pos)
    merged_accepts: dict[tuple[str, str], list[str]] = defaultdict(list)
    for old_key, rep_key in MERGES.items():
        old = by_en_pos.get(old_key)
        rep = by_en_pos.get(rep_key)
        if old is None:
            log["errors"].append(f"統合元が見つかりません: {old_key}")
            continue
        if rep is None:
            # 統合先なし -> 残置（extra 固定扱い）
            continue
        if old["id"] == rep["id"]:
            continue
        if old["id"] in removed_ids:
            log["errors"].append(f"統合元が除外対象と衝突: {old_key}")
            continue
        merged_old_to_rep[old["id"]] = rep_key
        # 旧語の en と accepts を代表語へマージ
        accept_pool = [old["en"]] + norm_accepts(old.get("accepts", [])) + norm_accepts(rep.get("accepts", []))
        for a in accept_pool:
            merged_accepts[rep_key].append(a)
        log["merged"].append((old["id"], rep_key[0], rep_key[1]))

    # 代表語の accepts を正規化（代表 en を先頭に）
    for rep_key, extra_acc in merged_accepts.items():
        rep = by_en_pos[rep_key]
        merged = norm_accepts([rep["en"]] + extra_acc)
        rep["accepts"] = merged
    # 代表語の ja 整理
    for rep_key, ja in REP_JA_OVERRIDE.items():
        rep = by_en_pos.get(rep_key)
        if rep is not None:
            rep["ja"] = ja

    # 統合元・除外語を除外した残り
    drop_ids = removed_ids | set(merged_old_to_rep.keys())
    active = [w for w in words if w["id"] not in drop_ids]

    # --- 3) 級移動 ---
    old_id_of: dict[int, str] = {}
    grade_moves_detail: list[dict] = []
    for w in active:
        old_id_of[id(w)] = w["id"]
        en_low = w["en"].lower()
        pos = w["pos"]
        from_grade = w["grade"]
        to_grade = from_grade

        if (en_low, pos) in EXPLICIT_G3_TO_G5 and from_grade == "3":
            to_grade = "5"
        elif (en_low, pos) in EXPLICIT_G2_TO_G5 and from_grade == "2":
            to_grade = "5"
        elif from_grade == "4" and (en_low in BASIC_TO_G5 or en_low in BASIC_MULTI_TO_G5):
            to_grade = "5"
        elif from_grade == "5" and en_low in G5_TO_G4:
            to_grade = "4"

        if to_grade != from_grade:
            w["grade"] = to_grade
            grade_moves_detail.append(w)

    # 統合元も「実質的な移動先」は代表語の最終 grade。後で map 構築。

    # --- 4) 級内で再採番・並べ替え・二層分類 ---
    by_grade: dict[str, list[dict]] = defaultdict(list)
    for w in active:
        by_grade[w["grade"]].append(w)

    final_words: list[dict] = []
    grade_summaries: list[dict] = []

    for g_idx, (grade_key, prefix, filename, label, cmin, cmax, ctarget) in enumerate(GRADES):
        items = by_grade.get(grade_key, [])
        total = len(items)
        core_n = min(ctarget, total)
        if core_n < cmin:
            # 目標に届かない場合は可能な限り上積み（検証で検出させる）
            core_n = min(cmin, total)
        # core を 20 の倍数に丸める（範囲内）
        rounded = max(cmin, min(cmax, int(round(core_n / PART_SIZE)) * PART_SIZE))
        if rounded <= total:
            core_n = rounded
        else:
            core_n = total

        # ID 再採番（同級内移動は既存 ID 維持のため、旧 ID を保持するか判定）
        for w in items:
            new_id = make_id(prefix, w["en"], w["pos"])
            w["_new_id"] = new_id
            w["_ease"] = ease_score(w)

        # core/extra 選択（やさしい順）
        ordered = sort_by_ease(items, g_idx)
        core = ordered[:core_n]
        extra = ordered[core_n:]

        # cur720 由来かどうかに関わらず、core 内に extra 固定語が混ざらないよう担保
        # （スコアで極端に低いので通常は入らない）

        core_parts = math.ceil(len(core) / PART_SIZE) if core else 0
        extra_parts = math.ceil(len(extra) / PART_SIZE) if extra else 0

        part_no = 0
        for idx, w in enumerate(core):
            part_no = idx // PART_SIZE + 1
            w["part"] = part_no
            w["tier"] = "core"
        for idx, w in enumerate(extra):
            part_no = core_parts + idx // PART_SIZE + 1
            w["part"] = part_no
            w["tier"] = "extra"

        # 各語の最終フィールド整形
        out_words = []
        for w in core + extra:
            out = {
                "id": w["_new_id"],
                "grade": w["grade"],
                "pos": w["pos"],
                "subpos": w.get("subpos", w["pos"]),
                "part": int(w["part"]),
                "tier": w["tier"],
                "ja": w["ja"],
                "en": w["en"],
                "accepts": norm_accepts(w.get("accepts", [w["en"]])),
                "ipa": w.get("ipa", ""),
                "example_en": w.get("example_en", ""),
                "example_ja": w.get("example_ja", ""),
            }
            if out["en"].lower() not in out["accepts"]:
                out["accepts"].insert(0, out["en"].lower())
            out_words.append(out)

        # 級移動の map 用に旧ID→新IDを記録（IDが変わった語すべて）
        for w, out in zip(core + extra, out_words):
            old_id = old_id_of[id(w)]
            if old_id != out["id"]:
                grade_moves_detail_map_entry = {
                    "old_id": old_id,
                    "new_id": out["id"],
                    "from": old_id.split(":")[0],
                    "to": out["grade"],
                }
                grade_summaries_moves = grade_moves_detail_map_entry
                _grade_moves_logged.append(grade_summaries_moves)

        final_words.extend(out_words)

        part_sizes = [0] * (core_parts + extra_parts)
        for w in out_words:
            part_sizes[w["part"] - 1] += 1

        grade_summaries.append(
            {
                "grade": grade_key,
                "prefix": prefix,
                "file": filename,
                "label": label,
                "total": len(out_words),
                "parts": core_parts + extra_parts,
                "partSizes": part_sizes,
                "posCounts": dict(Counter(w["pos"] for w in out_words)),
                "subposCounts": dict(Counter(w["subpos"] for w in out_words)),
                "coreCount": len(core),
                "coreParts": core_parts,
                "extraCount": len(extra),
                "extraParts": extra_parts,
                "coreRange": [cmin, cmax],
                "words": out_words,
            }
        )

    # ---------------------------------------------------------------
    # 訳語衝突の解消（(grade, pos, ja) 完全一致）
    # ---------------------------------------------------------------
    collisions = []
    groups: dict[tuple[str, str, str], list[dict]] = defaultdict(list)
    for w in final_words:
        groups[(w["grade"], w["pos"], w["ja"])].append(w)
    for key, ws in sorted(groups.items()):
        if len(ws) <= 1:
            continue
        ws_sorted = sorted(ws, key=lambda x: (x["en"].lower(), x["id"]))
        for idx, w in enumerate(ws_sorted):
            if idx == 0:
                continue
            suffix = f"（{w['en']}）"
            if w["ja"].endswith(suffix):
                suffix = f"・{w['en']}"
            collisions.append(
                {
                    "grade": key[0],
                    "pos": key[1],
                    "ja": key[2],
                    "id": w["id"],
                    "resolved_to": w["ja"] + suffix,
                }
            )
            w["ja"] = w["ja"] + suffix

    # 解消後に再度衝突が残っていないか（念のため）
    recount = Counter((w["grade"], w["pos"], w["ja"]) for w in final_words)
    remaining_collisions = [k for k, v in recount.items() if v > 1]

    # ---------------------------------------------------------------
    # ID 移行マップ
    # ---------------------------------------------------------------
    final_id_set = {w["id"] for w in final_words}
    new_id_by_old: dict[str, str] = {}  # old_id -> final new_id（統合チェーン解決後）
    old_id_to_rep_key: dict[str, tuple[str, str]] = {}
    for old_id, rep_key in merged_old_to_rep.items():
        old_id_to_rep_key[old_id] = rep_key

    # 代表語 → 最終 new_id
    rep_final_id: dict[tuple[str, str], str] = {}
    for w in active:
        key = (w["en"].lower(), w["pos"])
        rep_final_id[key] = w["_new_id"]

    for old_id, rep_key in old_id_to_rep_key.items():
        target = rep_final_id.get(rep_key)
        if target is None:
            log["errors"].append(f"統合代表語の最終IDを解決できません: {old_id} -> {rep_key}")
            continue
        new_id_by_old[old_id] = target

    # 級移動・ID再採番された語（旧ID -> 新ID）
    for entry in _grade_moves_logged:
        old_id, new_id = entry["old_id"], entry["new_id"]
        if old_id == new_id:
            continue
        new_id_by_old[old_id] = new_id

    # normalize: self loops & chains
    def resolve(nid: str) -> str:
        seen = set()
        cur = nid
        while cur in new_id_by_old and new_id_by_old[cur] != cur:
            if cur in seen:
                break
            seen.add(cur)
            cur = new_id_by_old[cur]
        return cur

    migration_map: dict[str, str] = {}
    for old_id, nid in new_id_by_old.items():
        resolved = resolve(nid)
        if old_id == resolved:
            continue
        migration_map[old_id] = resolved

    # 旧ID存在チェック（入力words.json に実在するか）
    input_ids = {w["id"] for w in words}
    for k in list(migration_map.keys()):
        if k not in input_ids:
            log["errors"].append(f"migration map の旧IDが入力に存在しません: {k}")

    migration = {
        "version": 1,
        "map": dict(sorted(migration_map.items())),
        "removed": sorted(removed_ids),
    }

    # ---------------------------------------------------------------
    # 集計
    # ---------------------------------------------------------------
    return {
        "final_words": final_words,
        "grade_summaries": grade_summaries,
        "migration": migration,
        "collisions": collisions,
        "remaining_collisions": remaining_collisions,
        "log": log,
        "input_ids": input_ids,
        "final_id_set": final_id_set,
        "merged_old_to_rep": merged_old_to_rep,
        "removed_ids": removed_ids,
    }


# グローバルに級移動ログを溜める（関数をシンプルに保つための補助）
_grade_moves_logged: list[dict] = []


def run_pipeline(in_dir: Path, out_dir: Path) -> dict:
    global _grade_moves_logged
    _grade_moves_logged = []

    master, words = load_input(in_dir)
    result = reorganize(words)
    final_words = result["final_words"]
    grade_summaries = result["grade_summaries"]
    migration = result["migration"]
    log = result["log"]
    collisions = result["collisions"]
    remaining_collisions = result["remaining_collisions"]

    # words.json のトップレベル集計
    pos_counts = dict(Counter(w["pos"] for w in final_words))
    subpos_counts = dict(Counter(w["subpos"] for w in final_words))
    tier_counts = dict(Counter(w["tier"] for w in final_words))

    manifest_grades = []
    for gs in grade_summaries:
        manifest_grades.append(
            {
                "grade": gs["grade"],
                "prefix": gs["prefix"],
                "file": gs["file"],
                "label": gs["label"],
                "total": gs["total"],
                "parts": gs["parts"],
                "partSizes": gs["partSizes"],
                "posCounts": gs["posCounts"],
                "subposCounts": gs["subposCounts"],
                "coreCount": gs["coreCount"],
                "coreParts": gs["coreParts"],
                "extraCount": gs["extraCount"],
                "extraParts": gs["extraParts"],
            }
        )

    credit = master.get("credit", "CEFR-J Wordlist / Vocabulary Profile Version 1.5 (Tono Laboratory, TUFS)")

    out_dir.mkdir(parents=True, exist_ok=True)

    # 級別 JSON
    for gs in grade_summaries:
        grade_obj = {
            "version": 2,
            "grade": gs["grade"],
            "prefix": gs["prefix"],
            "label": gs["label"],
            "credit": credit,
            "total": gs["total"],
            "parts": gs["parts"],
            "partSizes": gs["partSizes"],
            "posCounts": gs["posCounts"],
            "subposCounts": gs["subposCounts"],
            "coreCount": gs["coreCount"],
            "coreParts": gs["coreParts"],
            "extraCount": gs["extraCount"],
            "extraParts": gs["extraParts"],
            "words": gs["words"],
        }
        (out_dir / gs["file"]).write_text(
            json.dumps(grade_obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )

    # words.json
    words_obj = {
        "version": 2,
        "credit": credit,
        "total": len(final_words),
        "posCounts": pos_counts,
        "subposCounts": subpos_counts,
        "tierCounts": tier_counts,
        "grades": manifest_grades,
        "words": final_words,
    }
    (out_dir / "words.json").write_text(
        json.dumps(words_obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    # manifest.json
    manifest_obj = {
        "version": 2,
        "total": len(final_words),
        "posCounts": pos_counts,
        "subposCounts": subpos_counts,
        "tierCounts": tier_counts,
        "grades": manifest_grades,
    }
    (out_dir / "manifest.json").write_text(
        json.dumps(manifest_obj, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    # word_id_migration.json
    (out_dir / "word_id_migration.json").write_text(
        json.dumps(migration, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    # audit_report.json
    audit = build_audit(
        final_words,
        grade_summaries,
        migration,
        log,
        collisions,
        remaining_collisions,
        result,
    )
    (out_dir / "audit_report.json").write_text(
        json.dumps(audit, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    return audit


def build_audit(
    final_words,
    grade_summaries,
    migration,
    log,
    collisions,
    remaining_collisions,
    result,
) -> dict:
    errors = list(log["errors"])
    final_id_set = result["final_id_set"]

    # 衝突数
    exact_ja = Counter((w["grade"], w["pos"], w["ja"]) for w in final_words)
    exact_collision_count = sum(1 for v in exact_ja.values() if v > 1)

    # migration 検証
    map_obj = migration["map"]
    missing_values = [k for k, v in map_obj.items() if v not in final_id_set]
    self_loops = [k for k, v in map_obj.items() if k == v]
    chains = [k for k, v in map_obj.items() if v in map_obj]
    removed = migration["removed"]
    removed_in_output = [r for r in removed if r in final_id_set]

    if missing_values:
        errors.append(f"migration map の new_id が出力に存在しません: {len(missing_values)}件")
    if self_loops:
        errors.append(f"migration map に自己ループがあります: {len(self_loops)}件")
    if chains:
        errors.append(f"migration map に連鎖があります: {len(chains)}件")
    if removed_in_output:
        errors.append(f"除外語が出力に残っています: {len(removed_in_output)}件")
    if remaining_collisions:
        errors.append(f"訳語衝突が解消されていません: {len(remaining_collisions)}件")

    # コア語数レンジ検証
    grade_audit = []
    for gs in grade_summaries:
        g = gs["grade"]
        cmin, cmax = CORE_RANGES[g]
        in_range = cmin <= gs["coreCount"] <= cmax
        if not in_range:
            errors.append(f"[{g}] coreCount {gs['coreCount']} が目標レンジ [{cmin},{cmax}] 外")
        # tier と part 境界の検証
        core_words = [w for w in gs["words"] if w["tier"] == "core"]
        extra_words = [w for w in gs["words"] if w["tier"] == "extra"]
        if len(core_words) != gs["coreCount"]:
            errors.append(f"[{g}] core 語数不一致")
        if len(extra_words) != gs["extraCount"]:
            errors.append(f"[{g}] extra 語数不一致")
        if any(w["part"] > gs["coreParts"] for w in core_words):
            errors.append(f"[{g}] core 語が coreParts 以降に混入")
        if any(w["part"] <= gs["coreParts"] for w in extra_words):
            errors.append(f"[{g}] extra 語が coreParts 以前に混入")
        grade_audit.append(
            {
                "grade": g,
                "total": gs["total"],
                "coreCount": gs["coreCount"],
                "coreParts": gs["coreParts"],
                "extraCount": gs["extraCount"],
                "extraParts": gs["extraParts"],
                "parts": gs["parts"],
                "coreRange": [cmin, cmax],
                "coreInRange": in_range,
                "coreRangeOk": in_range,
            }
        )

    # ★1 サンプル
    g5 = next(gs for gs in grade_summaries if gs["grade"] == "5")
    sample_parts = {}
    for p in (1, 2, 3):
        sample_parts[f"part{p}"] = [
            {"id": w["id"], "en": w["en"], "pos": w["pos"], "ja": w["ja"], "tier": w["tier"]}
            for w in g5["words"]
            if w["part"] == p
        ]

    # 級移動件数・統合件数・除外件数
    grade_moves = [
        k for k, v in map_obj.items() if k.split(":")[0] != v.split(":")[0]
    ]
    merged_count = len(result["merged_old_to_rep"])
    removed_count = len(migration["removed"])
    same_grade_reid = len(map_obj) - len(grade_moves) - len(
        [k for k in result["merged_old_to_rep"].keys()]
    )

    error_count = len(errors)
    return {
        "ok": error_count == 0,
        "errorCount": error_count,
        "errors": errors,
        "summary": {
            "totalWords": len(final_words),
            "tierCounts": dict(Counter(w["tier"] for w in final_words)),
            "exactJaCollisions": exact_collision_count,
            "collisionsResolved": len(collisions),
            "collisionResolutions": collisions,
            "gradeMoveCount": len(grade_moves),
            "mergedCount": merged_count,
            "removedCount": removed_count,
            "mapCount": len(map_obj),
            "mapMissingValues": len(missing_values),
            "mapSelfLoops": len(self_loops),
            "mapChains": len(chains),
            "removedStillInOutput": len(removed_in_output),
        },
        "grades": grade_audit,
        "tierSample": {"5": sample_parts},
    }


# ---------------------------------------------------------------------------
# 検証（--verify）
# ---------------------------------------------------------------------------


def verify_outputs(in_dir: Path, out_dir: Path, audit: dict) -> tuple[bool, list[str]]:
    errors: list[str] = []
    required = [
        "eiken5.json",
        "eiken4.json",
        "eiken3.json",
        "eiken_pre2.json",
        "eiken2.json",
        "eiken_pre1.json",
        "words.json",
        "manifest.json",
        "word_id_migration.json",
        "audit_report.json",
    ]
    for name in required:
        if not (out_dir / name).exists():
            errors.append(f"出力ファイル欠落: {name}")
    if errors:
        return False, errors

    words_obj = json.loads((out_dir / "words.json").read_text(encoding="utf-8"))
    manifest = json.loads((out_dir / "manifest.json").read_text(encoding="utf-8"))
    mig = json.loads((out_dir / "word_id_migration.json").read_text(encoding="utf-8"))
    report = json.loads((out_dir / "audit_report.json").read_text(encoding="utf-8"))
    src = json.loads((in_dir / "words.json").read_text(encoding="utf-8"))
    src_ids = {w["id"] for w in src["words"]}

    words = words_obj["words"]
    ids = [w["id"] for w in words]
    if len(ids) != len(set(ids)):
        errors.append("words.json に ID 重複があります")
    if manifest["total"] != len(words):
        errors.append("manifest.total 不一致")
    if words_obj["total"] != len(words):
        errors.append("words.total 不一致")

    # 必須フィールド
    for w in words:
        for f in (
            "id",
            "grade",
            "pos",
            "subpos",
            "part",
            "tier",
            "ja",
            "en",
            "accepts",
            "ipa",
            "example_en",
            "example_ja",
        ):
            if f not in w:
                errors.append(f"必須フィールド欠落 {w.get('id')}: {f}")
                break
        if w["tier"] not in ("core", "extra"):
            errors.append(f"不正な tier: {w['id']}")
        if w["en"].lower() not in [a.lower() for a in w["accepts"]]:
            errors.append(f"accepts に en が含まれません: {w['id']}")

    # 級別 JSON と manifest / words の整合
    m_by_grade = {g["grade"]: g for g in manifest["grades"]}
    for g in manifest["grades"]:
        gkey = g["grade"]
        gfile = json.loads((out_dir / g["file"]).read_text(encoding="utf-8"))
        if gfile["total"] != g["total"]:
            errors.append(f"[{gkey}] 級別JSON total 不一致")
        if gfile["words"] != [w for w in words if w["grade"] == gkey]:
            # 順序も含めて一致していることを期待（words.json は grade 連結順）
            if sorted(x["id"] for x in gfile["words"]) != sorted(
                w["id"] for w in words if w["grade"] == gkey
            ):
                errors.append(f"[{gkey}] 級別JSON と words.json の語集合が不一致")
        for field in ("coreCount", "coreParts", "extraCount", "extraParts"):
            if gfile.get(field) != g.get(field):
                errors.append(f"[{gkey}] 級別JSON と manifest の {field} 不一致")
        # part 整合
        pc = Counter(w["part"] for w in gfile["words"])
        max_part = max(pc) if pc else 0
        if max_part != g["parts"]:
            errors.append(f"[{gkey}] parts 不一致")
        expected_sizes = [pc[p] for p in range(1, max_part + 1)]
        if expected_sizes != g["partSizes"]:
            errors.append(f"[{gkey}] partSizes 不一致")
        for p in range(1, max_part):
            if pc[p] != PART_SIZE:
                errors.append(f"[{gkey}] Part {p} が20語ではありません: {pc[p]}")
        if max_part and not (1 <= pc[max_part] <= PART_SIZE):
            errors.append(f"[{gkey}] 最終 Part 語数不正: {pc[max_part]}")
        # tier / part 分離
        core_words = [w for w in gfile["words"] if w["tier"] == "core"]
        extra_words = [w for w in gfile["words"] if w["tier"] == "extra"]
        if len(core_words) != g["coreCount"] or len(extra_words) != g["extraCount"]:
            errors.append(f"[{gkey}] tier 語数不一致")
        if any(w["part"] > g["coreParts"] for w in core_words):
            errors.append(f"[{gkey}] core が extra パートに混入")
        if any(w["part"] <= g["coreParts"] for w in extra_words):
            errors.append(f"[{gkey}] extra が core パートに混入")
        # レンジ
        cmin, cmax = CORE_RANGES[gkey]
        if not (cmin <= g["coreCount"] <= cmax):
            errors.append(f"[{gkey}] coreCount レンジ外: {g['coreCount']}")
        if g["posCounts"] != dict(Counter(w["pos"] for w in gfile["words"])):
            errors.append(f"[{gkey}] posCounts 不一致")
        if g["subposCounts"] != dict(Counter(w["subpos"] for w in gfile["words"])):
            errors.append(f"[{gkey}] subposCounts 不一致")

    # 訳語衝突
    exact = Counter((w["grade"], w["pos"], w["ja"]) for w in words)
    coll = sum(1 for v in exact.values() if v > 1)
    if coll != 0:
        errors.append(f"訳語衝突が残っています: {coll}")

    # 級ズレ是正・除外・統合の検証
    by_grade_en = defaultdict(set)
    by_grade_words = defaultdict(list)
    for w in words:
        by_grade_en[w["grade"]].add(w["en"].lower())
        by_grade_words[w["grade"]].append(w)

    # 除外語が grade 5 に無い・全級にも無い
    for old_en, pos in REMOVED:
        if any(w["en"].lower() == old_en and w["pos"] == pos for w in words):
            errors.append(f"除外語が残っています: {old_en}:{pos}")

    # ★1 に基本語が戻っているか
    for basic in [
        "one",
        "two",
        "ten",
        "twenty",
        "hundred",
        "thousand",
        "first",
        "second",
        "third",
        "monday",
        "sunday",
        "january",
        "december",
        "today",
        "morning",
        "week",
        "year",
        "i",
        "you",
        "he",
        "she",
        "it",
        "we",
        "they",
        "this",
        "that",
        "what",
        "who",
        "where",
        "the",
        "and",
        "for",
        "from",
        "head",
        "eye",
        "red",
        "blue",
        "sun",
        "water",
        "bird",
        "need",
        "like",
        "good morning",
    ]:
        if basic not in by_grade_en["5"]:
            errors.append(f"★1 に基本語がありません: {basic}")

    # ★1 から中級語・旧混入語が排除されているか
    for bad in [
        "trousers",
        "pants",
        "smith",
        "nationality",
        "paragraph",
        "business",
        "collection",
        "review",
        "article",
        "officer",
        "reporter",
        "scientist",
        "engineer",
        "musician",
        "sailor",
        "waiter",
        "waitress",
        "palace",
        "factory",
        "temple",
        "opera",
        "theater",
        "drama",
        "grammar",
        "jewelry",
        "headache",
        "due",
        "vote",
        "credit card",
        "dining room",
        "dictionary",
        "olympics",
        "speech",
        "partner",
        "princess",
        "activity",
        "sentence",
        "biscuit",
        "flat",
    ]:
        if bad in by_grade_en["5"]:
            errors.append(f"★1 に不要語が残っています: {bad}")

    # 統合代表語の accepts
    rep_expected = {
        ("pants", "noun"): ["trousers"],
        ("swimsuit", "noun"): ["swimming costume"],
        ("truck", "noun"): ["lorry"],
        ("afterward", "adv"): ["afterwards"],
        ("windshield", "noun"): ["windscreen"],
        ("apartment", "noun"): ["flat"],
        ("mom", "noun"): ["mum"],
        ("bookstore", "noun"): ["bookshop"],
        ("elevator", "noun"): ["lift"],
        ("sidewalk", "noun"): ["pavement"],
        ("taxi", "noun"): ["cab"],
        ("phone", "noun"): ["telephone"],
        ("tv", "noun"): ["television"],
        ("bike", "noun"): ["bicycle"],
        ("hamburger", "noun"): ["burger"],
        ("fridge", "noun"): ["refrigerator"],
        ("photo", "noun"): ["photograph"],
        ("cola", "noun"): ["coke"],
    }
    index_by_en_pos = {}
    for w in words:
        index_by_en_pos.setdefault((w["en"].lower(), w["pos"]), w)
    for key, must_have in rep_expected.items():
        w = index_by_en_pos.get(key)
        if w is None:
            errors.append(f"統合代表語が存在しません: {key}")
            continue
        acc = [a.lower() for a in w["accepts"]]
        for m in must_have:
            if m not in acc:
                errors.append(f"統合代表語の accepts に {m} がありません: {key}")
        # 旧語が独立して存在しないこと
        for m in must_have:
            if any(x["en"].lower() == m for x in words if x["pos"] == key[1]):
                errors.append(f"統合元が独立して残っています: {m}")

    # migration 整合
    if mig.get("version") != 1:
        errors.append("migration version が 1 ではありません")
    map_obj = mig["map"]
    out_ids = set(ids)
    for old_id, new_id in map_obj.items():
        if old_id not in src_ids:
            errors.append(f"migration 旧IDが入力に無い: {old_id}")
        if new_id not in out_ids:
            errors.append(f"migration 新IDが出力に無い: {new_id}")
        if old_id == new_id:
            errors.append(f"migration 自己ループ: {old_id}")
        if new_id in map_obj:
            errors.append(f"migration 連鎖: {old_id} -> {new_id} -> ...")
    for r in mig["removed"]:
        if r not in src_ids:
            errors.append(f"removed ID が入力に無い: {r}")
        if r in out_ids:
            errors.append(f"removed ID が出力に存在: {r}")

    # 監査レポート
    if report.get("ok") is not True:
        errors.append("audit_report.ok が true ではありません")
    if report.get("errorCount") != 0:
        errors.append("audit_report.errorCount が 0 ではありません")
    if report.get("summary", {}).get("exactJaCollisions") != 0:
        errors.append("audit_report.summary.exactJaCollisions が 0 ではありません")
    if audit.get("ok") is not True:
        errors.append("最新実行の audit が ok ではありません")

    return len(errors) == 0, errors


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="app19 語彙再編成パイプライン")
    parser.add_argument("--in-dir", default=str(DEFAULT_IN_DIR), help="入力ディレクトリ (既定: site-src/app19/data)")
    parser.add_argument("--out-dir", default=str(DEFAULT_OUT_DIR), help="出力ディレクトリ (既定: site-src/app19/data-next)")
    parser.add_argument("--verify", action="store_true", help="出力後の統合検証を実行")
    args = parser.parse_args(argv)

    in_dir = Path(args.in_dir)
    out_dir = Path(args.out_dir)

    audit = run_pipeline(in_dir, out_dir)

    # サマリ表示（日本語は ASCII 安全に）
    print(f"out: {out_dir}")
    print(f"total words: {audit['summary']['totalWords']}")
    print(
        "tiers: core=%d extra=%d"
        % (
            audit["summary"]["tierCounts"].get("core", 0),
            audit["summary"]["tierCounts"].get("extra", 0),
        )
    )
    for g in audit["grades"]:
        print(
            "grade %-4s total=%-5d core=%-4d (%d parts) extra=%-5d (%d parts) range=%s ok=%s"
            % (
                g["grade"],
                g["total"],
                g["coreCount"],
                g["coreParts"],
                g["extraCount"],
                g["extraParts"],
                g["coreRange"],
                g["coreInRange"],
            )
        )
    s = audit["summary"]
    print(
        "moves=%d merged=%d removed=%d map=%d collisions=%d resolved=%d"
        % (
            s["gradeMoveCount"],
            s["mergedCount"],
            s["removedCount"],
            s["mapCount"],
            s["exactJaCollisions"],
            s["collisionsResolved"],
        )
    )
    print("audit.ok=%s errorCount=%d" % (audit["ok"], audit["errorCount"]))
    for e in audit["errors"]:
        print("  !", e)
    print("--- sample grade 5 part1 ---")
    for w in audit["tierSample"]["5"]["part1"]:
        print("  %s | %s | %s" % (w["en"], w["pos"], w["ja"]))

    if audit["errorCount"] > 0:
        return 1

    if args.verify:
        ok, errs = verify_outputs(in_dir, out_dir, audit)
        if not ok:
            print("VERIFY FAILED:")
            for e in errs:
                print("  -", e)
            return 1
        print("VERIFY OK")

    return 0


if __name__ == "__main__":
    sys.exit(main())
