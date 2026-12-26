# -*- coding: utf-8 -*-
"""CEFR-J Vocabulary Profile 1.5 全語彙＋現行720語から app19 用データセットを生成・検証するパイプライン。

出力先: site-src/app19/data-next/
  - words.json（全級統合マスタ）
  - eiken5.json, eiken4.json, eiken3.json, eiken_pre2.json, eiken2.json, eiken_pre1.json
  - manifest.json
  - audit_report.json
"""

from __future__ import annotations

import argparse
from collections import Counter, defaultdict
import concurrent.futures
import csv
import hashlib
import json
import os
from pathlib import Path
import random
import re
import string
import sys
import threading
import time
import urllib.error
import urllib.request

# ==============================================================================
# 定数・パス定義
# ==============================================================================

ROOT = Path(__file__).resolve().parents[3]
CUR_WORDS_PATH = ROOT / "site-src" / "app19" / "data" / "words.json"
OUT_DIR = ROOT / "site-src" / "app19" / "data-next"

CEFRJ_CSV_PATH = Path(
    r"C:\Users\hori3\.gemini\antigravity-cli\brain\6089998a-cae8-415b-921e-c26750c39d5c\scratch\cefrj\cefrj-1.5.csv"
)
SCRATCH_DIR = Path(
    r"C:\Users\hori3\.gemini\antigravity-cli\brain\84108de5-7c64-482c-974f-015e650d26ec\scratch"
)
EJDICT_DIR = SCRATCH_DIR / "ejdict"
CACHE_PASS1_PATH = SCRATCH_DIR / "translations_pass1.jsonl"
CACHE_PASS2_PATH = SCRATCH_DIR / "disambig_pass2.jsonl"

GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1/interactions"
PRIMARY_MODEL = "gemini-helium"
FALLBACK_MODEL = "gemini-3.5-flash-lite"

CREDIT_TEXT = (
    "CEFR-J Wordlist / Vocabulary Profile Version 1.5 (Tono Laboratory, TUFS) 準拠レベル・品詞基準 "
    "+ 独自学習用日本語訳（EJDict 参照）"
)

GRADES_META = [
    ("5", "e5", "eiken5.json", "5級目安（CEFR-J A1基礎）"),
    ("4", "e4", "eiken4.json", "4級目安（CEFR-J A1標準）"),
    ("3", "e3", "eiken3.json", "3級目安（CEFR-J A2基礎）"),
    ("pre2", "ep2", "eiken_pre2.json", "準2級目安（CEFR-J A2発展〜B1基礎）"),
    ("2", "e2", "eiken2.json", "2級目安（CEFR-J B1標準）"),
    ("pre1", "ep1", "eiken_pre1.json", "準1級目安（CEFR-J B2全域）"),
]
GRADE_PREFIX = {g: p for g, p, _, _ in GRADES_META}
GRADE_FILE = {g: fn for g, _, fn, _ in GRADES_META}
GRADE_LABEL = {g: lb for g, _, _, lb in GRADES_META}
GRADE_ORDER = [g for g, _, _, _ in GRADES_META]

# CEFR-J 14品詞（infinitive-to は除外）→ 現行5区分マッピング
POS_MAP = {
    "noun": "noun",
    "verb": "verb",
    "be-verb": "verb",
    "do-verb": "verb",
    "have-verb": "verb",
    "modal auxiliary": "verb",
    "adjective": "adj",
    "adverb": "adv",
    "pronoun": "other",
    "preposition": "other",
    "determiner": "other",
    "conjunction": "other",
    "number": "other",
    "interjection": "other",
}
VALID_POS = ("noun", "verb", "adj", "adv", "other")

# CEFR-J 14品詞 → 詳細10区分 (subpos) マッピング
SUBPOS_MAP = {
    "noun": "noun",
    "verb": "verb",
    "be-verb": "verb",
    "do-verb": "verb",
    "have-verb": "verb",
    "modal auxiliary": "aux",
    "adjective": "adj",
    "adverb": "adv",
    "preposition": "prep",
    "conjunction": "conj",
    "pronoun": "pron",
    "number": "num",
    "determiner": "other",
    "interjection": "other",
}
VALID_SUBPOS = ("noun", "verb", "adj", "adv", "prep", "conj", "pron", "aux", "num", "other")

# 現行720語のうち pos == "other" 全48語の正確な subpos 定義
# （CEFR-J原表・英語実品詞・現行日本語訳に基づき確定）
CUR720_OTHER_SUBPOS = {
    # 5級 (8語)
    "e5:under:other": "prep",
    "e5:near:other": "prep",
    "e5:with:other": "prep",
    "e5:after:other": "prep",
    "e5:before:other": "prep",
    "e5:because:other": "conj",
    "e5:when:other": "adv",
    "e5:where:other": "adv",
    # 4級 (8語)
    "e4:during:other": "prep",
    "e4:between:other": "prep",
    "e4:behind:other": "prep",
    "e4:without:other": "prep",
    "e4:through:other": "prep",
    "e4:until:other": "prep",
    "e4:while:other": "conj",
    "e4:though:other": "conj",
    # 3級 (8語)
    "e3:across:other": "prep",
    "e3:along:other": "prep",
    "e3:among:other": "prep",
    "e3:toward:other": "prep",
    "e3:since:other": "prep",
    "e3:unless:other": "conj",
    "e3:whether:other": "conj",
    "e3:besides:other": "prep",
    # 準2級 (8語)
    "ep2:despite:other": "prep",
    "ep2:beyond:other": "prep",
    "ep2:within:other": "prep",
    "ep2:throughout:other": "prep",
    "ep2:meanwhile:other": "adv",
    "ep2:moreover:other": "adv",
    "ep2:otherwise:other": "adv",
    "ep2:whereas:other": "conj",
    # 2級 (8語)
    "e2:furthermore:other": "adv",
    "e2:nevertheless:other": "adv",
    "e2:consequently:other": "adv",
    "e2:regardless:other": "adv",
    "e2:concerning:other": "prep",
    "e2:provided:other": "conj",
    "e2:nonetheless:other": "adv",
    "e2:altogether:other": "adv",
    # 準1級 (8語)
    "ep1:notwithstanding:other": "prep",
    "ep1:albeit:other": "conj",
    "ep1:hence:other": "adv",
    "ep1:thereby:other": "adv",
    "ep1:conversely:other": "adv",
    "ep1:likewise:other": "adv",
    "ep1:amid:other": "prep",
    "ep1:whereby:other": "adv",
}

MODAL_AUX_WORDS = {
    "can",
    "could",
    "will",
    "would",
    "shall",
    "should",
    "may",
    "might",
    "must",
    "ought",
    "ought to",
    "have to",
    "used to",
}

POS_JA_GUIDE = {
    "noun": "名詞（体言止め）",
    "verb": "動詞（〜する等の終止形）",
    "adj": "形容詞（〜な／〜い等）",
    "adv": "副詞（〜に／〜く／〜して等）",
    "other": "その他（前置詞・接続詞・代名詞・限定詞・数詞・感嘆詞など元の品詞に厳密一致）",
}

CEFR_ORDER = {"A1": 0, "A2": 1, "B1": 2, "B2": 3}

# 除外対象の定義
EXCLUDE_DOT_HEADWORDS = {
    "a.m./A.M./am/AM",
    "p.m./P.M./pm/PM",
    "Mr./Mr",
    "Mrs./Mrs",
    "Ms./Ms",
}
EXCLUDE_INFLECTIONS = {
    "am",
    "is",
    "are",
    "was",
    "were",
    "been",
    "did",
    "does",
    "doing",
    "done",
    "has",
    "had",
}

# パート編成・決定論的シード
SHUFFLE_SEED = 20261227
PART_SIZE = 20
MAX_EN_LEN = 22
MAX_JA_LEN = 21

# 級別目標新規語数（現行各級120語を加算した目安範囲に適合させる）
# A1新規=868 -> 5級:428(計548), 4級:440(計560)
# A2新規=1222 -> 3級:640(計760), pre2へA2残り:582
# B1新規=2306 -> pre2へB1基礎:448(pre2計1150), 2級へB1残り:1858(計1978)
# B2新規=2704 -> pre1全域:2704(計2824)
TARGET_NEW_E5 = 428
TARGET_NEW_E3 = 640
TARGET_NEW_EP2_FROM_B1 = 448

ID_REGEX = re.compile(r"^[a-z0-9:_-]{3,64}$", re.IGNORECASE)
EN_REGEX = re.compile(r"^[A-Za-z0-9 -]+$")
ACCEPT_REGEX = re.compile(r"^[a-z0-9 -]+$")
JP_CHAR_REGEX = re.compile(r"[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF\u3400-\u4DBF]")

# 衝突判定用の正規化（括弧注釈や区切り記号を取り除いた核文字列）
BRACKET_RE = re.compile(r"（[^）]*）|\([^)]*\)")
NORM_STRIP_RE = re.compile(r"[\s・、，,。．.〜～/／・\-−―「」『』]")

# スレッドセーフ用ロック
_CACHE_LOCK = threading.Lock()
_PRINT_LOCK = threading.Lock()


def log(msg: str) -> None:
    with _PRINT_LOCK:
        print(msg, flush=True)


def stable_hash_int(text: str) -> int:
    """プラットフォーム非依存の決定論的ハッシュ整数を返す。"""
    return int(hashlib.sha256(text.encode("utf-8")).hexdigest()[:12], 16)


def normalize_spaces(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip()


def normalize_ja_core(ja: str) -> str:
    """括弧補足と区切り記号を除いた核となる日本語訳文字列を返す。"""
    s = BRACKET_RE.sub("", ja)
    s = NORM_STRIP_RE.sub("", s)
    return s.strip()


def has_japanese(s: str) -> bool:
    return bool(JP_CHAR_REGEX.search(s))


def sanitize_ja(ja: str) -> str:
    """訳文字列の前後空白・改行・不要記号を軽く整形する。"""
    s = ja.replace("\r", "").replace("\n", " ").strip()
    s = re.sub(r"\s+", " ", s)
    # 末尾の句点のみ除去
    s = s.rstrip("。.")
    return s.strip()


def validate_ja(ja: str, en: str = "") -> tuple[bool, str]:
    """日本語訳が規則を満たすか検査する。"""
    if not ja:
        return False, "空文字"
    if len(ja) > MAX_JA_LEN:
        return False, f"文字数超過({len(ja)}>{MAX_JA_LEN})"
    if not has_japanese(ja):
        return False, "日本語文字を含まない(ASCIIのみ等)"
    # 3文字以上の英単語スペルそのものが日本語訳にネタバレ混入するのを防ぐ（略称除く）
    if en and len(en) >= 4 and re.fullmatch(r"[a-z]+", en) and en.lower() in ja.lower():
        return False, f"答えの英単語ネタバレ({en})"
    return True, ""


def sanitize_accept(raw: str) -> str | None:
    """accepts 用の許容入力文字列を検証・正規化する。"""
    s = normalize_spaces(raw).lower()
    if not s or len(s) > MAX_EN_LEN:
        return None
    if not ACCEPT_REGEX.fullmatch(s):
        return None
    if not re.search(r"[a-z0-9]", s):
        return None
    return s


# ==============================================================================
# EJDict 取得・読み込み
# ==============================================================================


def ensure_ejdict() -> dict[str, str]:
    """EJDict (a..z.txt) をキャッシュから読み込み、無ければダウンロードする。"""
    EJDICT_DIR.mkdir(parents=True, exist_ok=True)

    def fetch_letter(ch: str) -> Path:
        p = EJDICT_DIR / f"{ch}.txt"
        if p.exists() and p.stat().st_size > 0:
            return p
        url = f"https://raw.githubusercontent.com/kujirahand/EJDict/master/src/{ch}.txt"
        req = urllib.request.Request(url, headers={"User-Agent": "app19-cefrj-builder/1.0"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = resp.read()
        p.write_bytes(data)
        return p

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        paths = list(ex.map(fetch_letter, string.ascii_lowercase))

    ejdict: dict[str, str] = {}
    for p in paths:
        with p.open("r", encoding="utf-8", errors="replace") as f:
            for line in f:
                line = line.rstrip("\r\n")
                if "\t" not in line:
                    continue
                head_raw, meaning = line.split("\t", 1)
                meaning = meaning.strip()
                if not meaning:
                    continue
                for h in head_raw.split(","):
                    key = normalize_spaces(h).lower()
                    if key and key not in ejdict:
                        ejdict[key] = meaning
    return ejdict


def lookup_ejdict(ejdict: dict[str, str], en: str, variants: list[str]) -> str:
    """EJDict から参照訳を引く（プロンプト用に簡潔にトリム）。"""
    cands = [en.lower()] + [v.lower() for v in variants]
    if "-" in en:
        cands.append(en.lower().replace("-", " "))
        cands.append(en.lower().replace("-", ""))
    for c in cands:
        m = ejdict.get(c)
        if m:
            # 発音記号【...】を除去してプロンプトを簡潔化
            m = re.sub(r"【[^】]*】", "", m)
            m = re.sub(r"\s+", " ", m).strip()
            if len(m) > 90:
                m = m[:90] + "…"
            return m
    return ""


# ==============================================================================
# CEFR-J クレンジング・級配分・パート編成
# ==============================================================================


def load_cur720() -> list[dict]:
    """現行720語マスタを読み込む（読み取り専用）。"""
    with CUR_WORDS_PATH.open("r", encoding="utf-8") as f:
        data = json.load(f)
    words = data["words"]
    if len(words) != 720:
        raise RuntimeError(f"現行 words.json の語数が 720 ではありません: {len(words)}")
    return words


def resolve_cur720_subpos(word: dict) -> str:
    """現行720語1件の詳細品詞 subpos（10区分）を確定する。"""
    wid = word["id"]
    pos = word["pos"]
    if pos == "other":
        if wid not in CUR720_OTHER_SUBPOS:
            raise RuntimeError(f"現行720語 other の subpos が未定義です: {wid} ({word['en']})")
        return CUR720_OTHER_SUBPOS[wid]
    if pos == "verb" and word["en"].lower() in MODAL_AUX_WORDS:
        return "aux"
    if pos in VALID_SUBPOS:
        return pos
    raise RuntimeError(f"現行720語の品詞が不正です: {wid} ({pos})")


def resolve_merged_subpos(en: str, orig_pos_list: list[str], primary_orig_pos: str) -> str:
    """CEFR-J 原品詞（統合後複数品詞を含む）から代表 subpos（10区分）を決定する。"""
    pos_set = set(orig_pos_list)
    if len(pos_set) == 1:
        return SUBPOS_MAP[primary_orig_pos]
    # 数詞を含む場合（one: determiner/number/pronoun）は数詞を優先
    if "number" in pos_set:
        return "num"
    # 一般動詞と助動詞の統合（need: modal auxiliary/verb）は主たる用法・訳に合わせて動詞を優先
    if "verb" in pos_set and "modal auxiliary" in pos_set:
        return "verb"
    # 前置詞と接続詞の統合は語の実態・低CEFR優先で確定
    if "preposition" in pos_set and "conjunction" in pos_set:
        if en.lower() in ("but", "than"):
            return "conj"
        if en.lower() in ("except", "considering"):
            return "prep"
        return SUBPOS_MAP[primary_orig_pos]
    # 代名詞と限定詞（＋接続詞）の統合は学校文法での代表品詞として代名詞を優先
    if "pronoun" in pos_set:
        return "pron"
    return SUBPOS_MAP[primary_orig_pos]


def build_candidates_and_allocate(cur_words: list[dict]) -> tuple[list[dict], list[dict], dict]:
    """現行720語＋CEFR-J 1.5 をクレンジング・重複解消・級配分・ID採番する。

    Returns:
        cur_cloned: 現行720語（acceptsのみ安全追記の可能性あり、他フィールドは完全保持＋subpos付与）
        new_records: 新規 CEFR-J 語リスト（未翻訳、grade/part/id/accepts/subpos 確定済み）
        cleanse_stats: 除外内訳・重複内訳の統計
    """
    # 現行720語のディープコピー（元辞書を汚さない）
    cur_cloned = [
        {
            "id": w["id"],
            "grade": w["grade"],
            "pos": w["pos"],
            "subpos": resolve_cur720_subpos(w),
            "part": int(w["part"]),
            "ja": w["ja"],
            "en": w["en"],
            "accepts": list(w["accepts"]),
            "ipa": w["ipa"],
            "example_en": w["example_en"],
            "example_ja": w["example_ja"],
        }
        for w in cur_words
    ]
    cur_map = {(w["en"].lower(), w["pos"]): w for w in cur_cloned}

    with CEFRJ_CSV_PATH.open("r", encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))

    excluded = Counter()
    raw_valid: list[dict] = []

    for r in rows:
        hw = r["headword"].strip()
        orig_pos = r["pos"].strip()
        # 不定詞マーカー infinitive-to の to は除外（前置詞 to のみ収録）
        if orig_pos == "infinitive-to":
            excluded["infinitive_to"] += 1
            continue
        if orig_pos not in POS_MAP:
            excluded["unknown_pos"] += 1
            continue
        mpos = POS_MAP[orig_pos]

        # アポストロフィ入りは除外（3Dキーに ' が無いため）
        if "'" in hw:
            excluded["apostrophe"] += 1
            continue

        # ドット略号の除外（doctor/Dr./Dr のみ doctor を採用）
        if hw in EXCLUDE_DOT_HEADWORDS:
            excluded["dot_abbrev"] += 1
            continue

        if hw == "doctor/Dr./Dr":
            parts = ["doctor"]
        else:
            parts = [normalize_spaces(p) for p in hw.split("/") if p.strip()]

        # ASCII 準拠かつドット無し・22文字以内の別表記のみ抽出
        ascii_parts: list[str] = []
        for p in parts:
            if any(ord(c) >= 128 for c in p):
                continue
            if "." in p:
                continue
            if not EN_REGEX.fullmatch(p):
                continue
            if p not in ascii_parts:
                ascii_parts.append(p)

        if not ascii_parts:
            excluded["non_ascii_or_invalid"] += 1
            continue

        en = ascii_parts[0]

        # be/do/have の単なる活用形を除外
        if orig_pos in ("be-verb", "do-verb", "have-verb") and en.lower() in EXCLUDE_INFLECTIONS:
            excluded["be_do_have_inflection"] += 1
            continue

        # 22文字超えを除外
        if len(en) > MAX_EN_LEN:
            excluded["over_22_chars"] += 1
            continue

        # 別表記も22文字以内のみ保持
        valid_variants = [p for p in ascii_parts if len(p) <= MAX_EN_LEN]

        raw_valid.append(
            {
                "en": en,
                "orig_hw": hw,
                "orig_pos": orig_pos,
                "orig_pos_list": [orig_pos],
                "pos": mpos,
                "cefr": r["CEFR"].strip(),
                "c1": r["CoreInventory 1"].strip(),
                "c2": r["CoreInventory 2"].strip(),
                "thr": r["Threshold"].strip(),
                "variants": valid_variants,
            }
        )

    # 5区分マッピング後の重複統合
    # ただし March (A1: 3月) と march (B1: 行進) は意味・級が異なるため両方活かす
    dedup: dict[tuple[str, str], dict] = {}
    for item in raw_valid:
        if item["en"] == "March" and item["pos"] == "noun":
            dkey = ("March", "noun")
        elif item["en"] == "march" and item["pos"] == "noun":
            dkey = ("march", "noun")
        else:
            dkey = (item["en"].lower(), item["pos"])

        if dkey in dedup:
            excluded["duplicate_after_pos_map"] += 1
            prev = dedup[dkey]
            # より低い CEFR レベルを優先しつつ、別表記・メタ情報を統合
            if CEFR_ORDER[item["cefr"]] < CEFR_ORDER[prev["cefr"]]:
                item["variants"] = list(dict.fromkeys(item["variants"] + prev["variants"]))
                item["orig_pos_list"] = list(dict.fromkeys(item["orig_pos_list"] + prev["orig_pos_list"]))
                item["c1"] = item["c1"] or prev["c1"]
                item["c2"] = item["c2"] or prev["c2"]
                item["thr"] = item["thr"] or prev["thr"]
                dedup[dkey] = item
            else:
                prev["variants"] = list(dict.fromkeys(prev["variants"] + item["variants"]))
                prev["orig_pos_list"] = list(dict.fromkeys(prev["orig_pos_list"] + item["orig_pos_list"]))
                prev["c1"] = prev["c1"] or item["c1"]
                prev["c2"] = prev["c2"] or item["c2"]
                prev["thr"] = prev["thr"] or item["thr"]
        else:
            dedup[dkey] = item

    # 現行720語との重複チェック（CEFR-J 側の米英別表記があれば既存 accepts へ安全追記）
    new_pool: list[dict] = []
    cur_accepts_augmented = 0
    for dkey, item in dedup.items():
        ck = (item["en"].lower(), item["pos"])
        if ck in cur_map:
            existing = cur_map[ck]
            # 万一 March が既存720語にあっても march (B1) は別語扱い
            if dkey == ("march", "noun") and existing["en"] == "March":
                new_pool.append(item)
                continue
            excluded["existing_720_overlap"] += 1
            # 米英スラッシュ別表記を安全に追記
            added = False
            for v in item["variants"]:
                sv = sanitize_accept(v)
                if sv and sv not in existing["accepts"]:
                    existing["accepts"].append(sv)
                    added = True
            if added:
                cur_accepts_augmented += 1
            continue
        new_pool.append(item)

    # 級配分
    a1_items = [x for x in new_pool if x["cefr"] == "A1"]
    a2_items = [x for x in new_pool if x["cefr"] == "A2"]
    b1_items = [x for x in new_pool if x["cefr"] == "B1"]
    b2_items = [x for x in new_pool if x["cefr"] == "B2"]

    def pick_balanced_supplement(pool: list[dict], need: int, tag: str) -> tuple[list[dict], list[dict]]:
        """CoreInventory等は名詞比率が高いため、補充枠は動詞・形容詞・副詞・その他を優先して均等に選ぶ。"""
        if need <= 0 or not pool:
            return [], list(pool)

        # 品詞別に「Thresholdあり → 語長が短い基礎語 → 決定論的ハッシュ」で並べる
        by_p: dict[str, list[dict]] = defaultdict(list)
        for x in pool:
            by_p[x["pos"]].append(x)
        for p_key in by_p:
            by_p[p_key].sort(
                key=lambda x: (
                    0 if x["thr"] else 1,
                    len(x["en"]),
                    stable_hash_int(f"{tag}:{x['en']}:{x['pos']}"),
                )
            )

        # まず非名詞（verb, adj, other, adv）をラウンドロビンで選び、足りなければ noun から補充
        chosen: list[dict] = []
        chosen_ids: set[int] = set()
        non_noun_order = ["verb", "adj", "other", "adv"]
        while len(chosen) < need:
            progressed = False
            for p_key in non_noun_order:
                if len(chosen) >= need:
                    break
                if by_p[p_key]:
                    it = by_p[p_key].pop(0)
                    chosen.append(it)
                    chosen_ids.add(id(it))
                    progressed = True
            if not progressed:
                break
        while len(chosen) < need and by_p["noun"]:
            it = by_p["noun"].pop(0)
            chosen.append(it)
            chosen_ids.add(id(it))

        rest = [x for x in pool if id(x) not in chosen_ids]
        return chosen, rest

    # 5級: A1 の CoreInventory 1/2 全件 + 基礎動詞/形容詞/副詞/機能語をバランス補充 -> 計428語
    a1_core = [x for x in a1_items if (x["c1"] or x["c2"])]
    a1_rest_pool = [x for x in a1_items if not (x["c1"] or x["c2"])]
    a1_supp, a1_for_e4 = pick_balanced_supplement(a1_rest_pool, TARGET_NEW_E5 - len(a1_core), "a1_e5")
    e5_new = a1_core + a1_supp

    # 3級: A2 の CoreInventory 1/2 または Threshold あり全件 + 基礎動詞/形容詞/副詞/機能語を補充 -> 計640語
    a2_core_thr = [x for x in a2_items if (x["c1"] or x["c2"] or x["thr"])]
    a2_rest_pool = [x for x in a2_items if not (x["c1"] or x["c2"] or x["thr"])]
    a2_supp, a2_for_ep2 = pick_balanced_supplement(a2_rest_pool, TARGET_NEW_E3 - len(a2_core_thr), "a2_e3")
    e3_new = a2_core_thr + a2_supp

    # 準2級 B1分: B1 の CoreInventory 1/2 または Threshold あり(638語)から非名詞＋両持ち優先で448語
    b1_ct = [x for x in b1_items if (x["c1"] or x["c2"] or x["thr"])]
    b1_other = [x for x in b1_items if not (x["c1"] or x["c2"] or x["thr"])]
    b1_ct.sort(
        key=lambda x: (
            0 if x["pos"] != "noun" else 1,
            0 if ((x["c1"] or x["c2"]) and x["thr"]) else (1 if (x["c1"] or x["c2"]) else 2),
            len(x["en"]),
            stable_hash_int(f"b1_ep2:{x['en']}:{x['pos']}"),
        )
    )
    b1_for_ep2 = b1_ct[:TARGET_NEW_EP2_FROM_B1]
    b1_for_e2 = b1_ct[TARGET_NEW_EP2_FROM_B1:] + b1_other

    by_grade_new: dict[str, list[dict]] = {
        "5": e5_new,
        "4": a1_for_e4,
        "3": e3_new,
        "pre2": a2_for_ep2 + b1_for_ep2,
        "2": b1_for_e2,
        "pre1": list(b2_items),
    }

    # ID 採番（現行720語の ID を予約済みにする）
    used_ids: set[str] = {w["id"] for w in cur_cloned}
    new_records: list[dict] = []

    for grade in GRADE_ORDER:
        prefix = GRADE_PREFIX[grade]
        items = by_grade_new[grade]
        ordered = balance_distribute_parts(items, grade)

        for idx, item in enumerate(ordered):
            part_no = 7 + (idx // PART_SIZE)
            en = item["en"]
            pos = item["pos"]

            # accepts 構築（小文字代表語＋スラッシュ別表記＋ハイフン→スペース置換）
            accepts: list[str] = []
            def add_acc(val: str) -> None:
                sv = sanitize_accept(val)
                if sv and sv not in accepts:
                    accepts.append(sv)

            add_acc(en)
            if "-" in en:
                add_acc(en.replace("-", " "))
            for v in item["variants"]:
                add_acc(v)
                if "-" in v:
                    add_acc(v.replace("-", " "))

            # PHP API 互換 ID 生成
            slug = re.sub(r"[^a-z0-9_-]", "", en.lower().replace(" ", "_"))
            base_id = f"{prefix}:{slug}:{pos}"
            wid = base_id
            suffix = 2
            while wid in used_ids:
                wid = f"{base_id}_{suffix}"
                suffix += 1
            used_ids.add(wid)

            subpos = resolve_merged_subpos(en, item["orig_pos_list"], item["orig_pos"])
            new_records.append(
                {
                    "id": wid,
                    "grade": grade,
                    "pos": pos,
                    "subpos": subpos,
                    "part": part_no,
                    "ja": "",
                    "en": en,
                    "accepts": accepts,
                    "ipa": "",
                    "example_en": "",
                    "example_ja": "",
                    # 翻訳プロンプト・監査用の内部メタ（出力JSONには含めない）
                    "_meta": {
                        "cefr": item["cefr"],
                        "orig_hw": item["orig_hw"],
                        "orig_pos": "/".join(item["orig_pos_list"]),
                        "variants": item["variants"],
                        "c1": item["c1"],
                        "c2": item["c2"],
                        "thr": item["thr"],
                    },
                }
            )

    cleanse_stats = {
        "cefrj_csv_rows": len(rows),
        "excluded": dict(excluded),
        "cur720_count": len(cur_cloned),
        "cur720_accepts_augmented": cur_accepts_augmented,
        "new_cefrj_count": len(new_records),
        "total_words": len(cur_cloned) + len(new_records),
    }
    return cur_cloned, new_records, cleanse_stats


def balance_distribute_parts(items: list[dict], grade: str) -> list[dict]:
    """頭文字と品詞の偏りを防ぎつつ、決定論的シードで20語/Part向けにバランス配置する。"""
    rng = random.Random(SHUFFLE_SEED + stable_hash_int(f"grade:{grade}") % 100000)

    # 品詞バケットごとに決定論的シャッフル
    buckets: dict[str, list[dict]] = defaultdict(list)
    for it in sorted(items, key=lambda x: (x["en"].lower(), x["en"], x["pos"])):
        buckets[it["pos"]].append(it)
    for pos_key in sorted(buckets.keys()):
        rng.shuffle(buckets[pos_key])

    total = len(items)
    if total == 0:
        return []

    # 1パート(20語)ずつ、各品詞の残数比に応じて選びつつ、同一パート内で頭文字が偏らないよう選択
    result: list[dict] = []
    remaining = total
    while remaining > 0:
        slot_len = min(PART_SIZE, remaining)
        part_letters = Counter()
        part_items: list[dict] = []

        # 各品詞の今パート目標数を比例配分
        pos_quota: dict[str, int] = {}
        assigned = 0
        non_empty = [p for p in VALID_POS if buckets[p]]
        for p in non_empty:
            q = int(slot_len * len(buckets[p]) / remaining)
            q = min(q, len(buckets[p]))
            pos_quota[p] = q
            assigned += q
        # 端数は残数が多い品詞から割り当て
        while assigned < slot_len:
            best_p = max(
                (p for p in VALID_POS if len(buckets[p]) > pos_quota.get(p, 0)),
                key=lambda p: (len(buckets[p]) - pos_quota.get(p, 0), stable_hash_int(f"{grade}:{remaining}:{p}")),
            )
            pos_quota[best_p] = pos_quota.get(best_p, 0) + 1
            assigned += 1

        # 品詞の順序もパート内で混ぜる
        pos_sequence: list[str] = []
        for p in VALID_POS:
            pos_sequence.extend([p] * pos_quota.get(p, 0))
        rng.shuffle(pos_sequence)

        for p in pos_sequence:
            b = buckets[p]
            # 先頭最大12候補から、今パートで頭文字の出現回数が最も少ない語を選ぶ
            lookahead = min(len(b), 12)
            best_i = 0
            best_score = (999, 0)
            for i in range(lookahead):
                ch = b[i]["en"][0].lower()
                score = (part_letters[ch], i)
                if score < best_score:
                    best_score = score
                    best_i = i
            chosen = b.pop(best_i)
            part_letters[chosen["en"][0].lower()] += 1
            part_items.append(chosen)

        result.extend(part_items)
        remaining -= slot_len

    return result


# ==============================================================================
# Gemini Interactions API 呼び出しユーティリティ
# ==============================================================================


def extract_interaction_json_text(body: dict) -> str:
    """Interactions API レスポンスの steps -> model_output -> content -> text を取り出す。"""
    steps = body.get("steps")
    if isinstance(steps, list):
        for st in reversed(steps):
            if st.get("type") == "model_output":
                content = st.get("content")
                if isinstance(content, list):
                    texts = [
                        c.get("text", "")
                        for c in content
                        if isinstance(c, dict) and c.get("type") == "text" and isinstance(c.get("text"), str)
                    ]
                    if texts:
                        return "".join(texts).strip()
                elif isinstance(content, str) and content.strip():
                    return content.strip()
    # フォールバック（outputs 配列形式の場合）
    outputs = body.get("outputs")
    if isinstance(outputs, list):
        for out in reversed(outputs):
            if isinstance(out, dict) and isinstance(out.get("text"), str):
                return out["text"].strip()
    raise ValueError(f"APIレスポンスからテキスト出力を抽出できません: keys={list(body.keys())}")


def call_gemini_json(
    prompt: str,
    schema: dict,
    api_key: str,
    max_retries: int = 6,
    temperature: float = 0.2,
    timeout_sec: int = 90,
) -> dict:
    """Gemini Interactions API を JSON スキーマ付きで呼び出す（指数バックオフ・フォールバック対応）。"""
    model = PRIMARY_MODEL
    rate_limit_hits = 0

    for attempt in range(max_retries):
        payload = {
            "model": model,
            "store": False,
            "generation_config": {
                "thinking_level": "minimal",
                "temperature": temperature,
            },
            "input": prompt,
            "response_format": {
                "type": "text",
                "mime_type": "application/json",
                "schema": schema,
            },
        }
        req = urllib.request.Request(
            GEMINI_ENDPOINT,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "x-goog-api-key": api_key,
                "Content-Type": "application/json",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            text = extract_interaction_json_text(body)
            return json.loads(text)
        except urllib.error.HTTPError as e:
            code = e.code
            err_snippet = ""
            try:
                err_snippet = e.read().decode("utf-8", errors="replace")[:240]
            except Exception:
                pass
            if code == 429:
                rate_limit_hits += 1
                if rate_limit_hits >= 3 and model == PRIMARY_MODEL:
                    model = FALLBACK_MODEL
                    log(f"  [API] 429連続のため {FALLBACK_MODEL} へ一時フォールバック")
            if code in (429, 500, 502, 503, 504) and attempt < max_retries - 1:
                sleep_sec = min(30.0, (2.0 ** attempt) + random.uniform(0.3, 1.5))
                time.sleep(sleep_sec)
                continue
            raise RuntimeError(f"Gemini API HTTP {code}: {err_snippet}") from None
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, ValueError) as e:
            if attempt < max_retries - 1:
                sleep_sec = min(20.0, (1.8 ** attempt) + random.uniform(0.3, 1.2))
                time.sleep(sleep_sec)
                continue
            raise RuntimeError(f"Gemini API 失敗: {type(e).__name__}: {e}") from None

    raise RuntimeError("Gemini API リトライ上限超過")


# ==============================================================================
# キャッシュ読み書き（JSONL レジューム対応）
# ==============================================================================


def load_jsonl_cache(path: Path) -> dict[str, dict]:
    cache: dict[str, dict] = {}
    if not path.exists():
        return cache
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                obj = json.loads(line)
                k = obj.get("id")
                if isinstance(k, str):
                    cache[k] = obj
            except json.JSONDecodeError:
                continue
    return cache


def append_jsonl_cache(path: Path, entries: list[dict]) -> None:
    if not entries:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with _CACHE_LOCK:
        with path.open("a", encoding="utf-8") as f:
            for e in entries:
                f.write(json.dumps(e, ensure_ascii=False) + "\n")


# ==============================================================================
# 第1パス: 全新規語の日本語訳バッチ生成
# ==============================================================================

PASS1_SCHEMA = {
    "type": "object",
    "properties": {
        "items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "k": {"type": "string"},
                    "ja": {"type": "string"},
                    "extra_accepts": {
                        "type": "array",
                        "items": {"type": "string"},
                    },
                },
                "required": ["k", "ja"],
            },
        }
    },
    "required": ["items"],
}


def build_pass1_prompt(batch: list[dict], ejdict: dict[str, str], strict_retry: bool = False) -> str:
    lines = [
        "あなたは日本の英語学習教材（英検5級〜準1級・中高生向けタイプライター単語アプリ）の編集長です。",
        "以下の英単語・表現リストに対し、出題用の高品質な日本語訳（ja）と必要時のみの英語別綴り（extra_accepts）をJSONで返してください。",
        "",
        "【厳守ルール】",
        "1. 自然で分かりやすい学習用日本語訳にする（中高生・英検受験生向け）。",
        "2. 指定された品詞（pos）と原品詞（orig_pos）に厳密一致させる：",
        "   - noun: 体言止め（例: 能力、予約、水、行進、3月）",
        "   - verb: 動詞終止形（例: 〜する、見捨てる、予約する、水をやる）",
        "   - adj: 形容詞・形容動詞の形（例: 〜な、〜い、正確な、古い）",
        "   - adv: 副詞の形（例: 〜に、〜く、〜して、海外へ、正確に）",
        "   - other: 元の品詞に厳密一致（前置詞「〜によれば／〜の上に」、接続詞「〜なので」、代名詞「それ」、限定詞「それぞれの」、数詞「百（100）」、感嘆詞「こんにちは」等）",
        "3. 文字数制限: 画面ロール紙3行に収めるため **原則16文字以内、絶対上限21文字以内**。核となる意味1〜2個を「・」でつなぐか簡潔な括弧補足にとどめる。長文説明や末尾の句点「。」は禁止。",
        "4. 英単語のアルファベット丸写し禁止（定着したカタカナ語は可。ASCII文字だけの出力は絶対禁止）。",
        "5. extra_accepts は **ASCII小文字の英語スペルのみ**（例: 米英表記揺れ colour や明確な別綴り）。日本語や別単語は絶対に入れない。不要なら空配列 []。",
        "6. 入力の全件について k を1つも漏らさず返すこと。",
    ]
    if strict_retry:
        lines.append("【再試行注意】前回、文字数超過(21文字超)または未翻訳/欠落があった語です。必ず日本語で18文字以内に収めてください。")

    lines.append("")
    lines.append("【対象リスト】")
    for idx, rec in enumerate(batch):
        meta = rec["_meta"]
        ref = lookup_ejdict(ejdict, rec["en"], meta["variants"])
        special_note = ""
        if rec["en"] == "March" and rec["pos"] == "noun":
            special_note = " [注:月の3月]"
        elif rec["en"] == "march" and rec["pos"] == "noun":
            special_note = " [注:行進・デモ行進]"
        elif rec["en"].lower() == "to" and rec.get("subpos") == "prep":
            special_note = " [注:前置詞のみ（例:〜へ・〜に向かって）。不定詞「〜すること」は絶対に含めない]"
        ref_str = f" ref=\"{ref}\"" if ref else ""
        lines.append(
            f'{idx}. k="{idx}" en="{rec["en"]}" pos="{rec["pos"]}" orig_pos="{meta["orig_pos"]}" grade="{rec["grade"]}"{ref_str}{special_note}'
        )
    return "\n".join(lines)


def run_pass1_translations(
    new_records: list[dict],
    ejdict: dict[str, str],
    api_key: str,
    batch_size: int = 85,
    workers: int = 8,
) -> dict[str, dict]:
    """全新規語を第1パス翻訳し、JSONLキャッシュに保存する。"""
    cache = load_jsonl_cache(CACHE_PASS1_PATH)

    # 既存キャッシュの有効性チェック
    rec_by_id = {r["id"]: r for r in new_records}
    valid_cache: dict[str, dict] = {}
    for wid, entry in cache.items():
        ja = sanitize_ja(str(entry.get("ja", "")))
        rec_ref = rec_by_id.get(wid)
        en_val = rec_ref["en"] if rec_ref else str(entry.get("en", ""))
        ok, _ = validate_ja(ja, en_val)
        # infinitive-to 除外後、前置詞 to に不定詞訳が混入した旧キャッシュは無効化して再翻訳
        if ok and rec_ref and rec_ref["en"].lower() == "to" and rec_ref.get("subpos") == "prep" and "すること" in ja:
            ok = False
        if ok:
            valid_cache[wid] = {
                "id": wid,
                "ja": ja,
                "extra_accepts": [
                    sv for sv in (sanitize_accept(str(x)) for x in entry.get("extra_accepts", [])) if sv
                ],
            }

    log(f"[Pass1] キャッシュ有効件数: {len(valid_cache)} / {len(new_records)}")

    for round_no in range(1, 5):
        todo = [r for r in new_records if r["id"] not in valid_cache]
        if not todo:
            break
        cur_bs = batch_size if round_no == 1 else max(15, batch_size // 3)
        batches = [todo[i : i + cur_bs] for i in range(0, len(todo), cur_bs)]
        log(f"[Pass1 Round {round_no}] 未翻訳 {len(todo)} 語を {len(batches)} バッチ（並列={workers}）で翻訳開始...")
        t0 = time.time()
        done_batches = 0
        done_words = 0

        def process_batch(b_idx: int, batch: list[dict]) -> tuple[int, int, int]:
            prompt = build_pass1_prompt(batch, ejdict, strict_retry=(round_no > 1))
            data = call_gemini_json(prompt, PASS1_SCHEMA, api_key)
            items = data.get("items", [])
            by_k = {str(it.get("k", "")): it for it in items if isinstance(it, dict)}

            saved: list[dict] = []
            bad = 0
            for i, rec in enumerate(batch):
                it = by_k.get(str(i))
                if not it:
                    bad += 1
                    continue
                ja = sanitize_ja(str(it.get("ja", "")))
                ok, _ = validate_ja(ja, rec["en"])
                if not ok:
                    bad += 1
                    continue
                raw_ex = it.get("extra_accepts") or []
                ex_clean: list[str] = []
                if isinstance(raw_ex, list):
                    for x in raw_ex:
                        sv = sanitize_accept(str(x))
                        # 明らかに無関係な長語・空を排除し、最大3件まで
                        if sv and sv != rec["en"].lower() and sv not in ex_clean and len(ex_clean) < 3:
                            ex_clean.append(sv)
                entry = {
                    "id": rec["id"],
                    "en": rec["en"],
                    "pos": rec["pos"],
                    "ja": ja,
                    "extra_accepts": ex_clean,
                }
                saved.append(entry)

            append_jsonl_cache(CACHE_PASS1_PATH, saved)
            with _CACHE_LOCK:
                for e in saved:
                    valid_cache[e["id"]] = e
            return b_idx, len(saved), bad

        with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
            futs = [ex.submit(process_batch, idx, b) for idx, b in enumerate(batches)]
            for fut in concurrent.futures.as_completed(futs):
                try:
                    b_idx, ok_cnt, bad_cnt = fut.result()
                    done_batches += 1
                    done_words += ok_cnt
                    if done_batches % 10 == 0 or done_batches == len(batches):
                        elapsed = time.time() - t0
                        log(
                            f"  [Pass1 R{round_no}] {done_batches}/{len(batches)} バッチ完了 "
                            f"(有効+{done_words}, 要再試行+{bad_cnt}, 経過 {elapsed:.1f}s)"
                        )
                except Exception as e:
                    log(f"  [Pass1 R{round_no}] バッチエラー（次ラウンドで再試行）: {e}")

    missing = [r["id"] for r in new_records if r["id"] not in valid_cache]
    if missing:
        raise RuntimeError(f"[Pass1] 未翻訳語が {len(missing)} 件残っています: {missing[:10]}")
    return valid_cache


# ==============================================================================
# 第2パス: 同級・同品詞の曖昧さ解消（完全一致＋正規化一致ペア解消）
# ==============================================================================

PASS2_SCHEMA = {
    "type": "object",
    "properties": {
        "updates": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "ja": {"type": "string"},
                },
                "required": ["id", "ja"],
            },
        }
    },
    "required": ["updates"],
}


def find_collision_groups(
    all_words: list[dict], fixed_ids: set[str], include_normalized: bool = True
) -> list[dict]:
    """同級・同品詞で ja が衝突している語群を抽出する。

    - include_normalized=True のとき: 完全一致 または 正規化一致（括弧・区切り記号除去で一致）を連結成分として抽出。
    - include_normalized=False のとき: 完全一致のみ抽出。
    """
    by_gp: dict[tuple[str, str], list[dict]] = defaultdict(list)
    for w in all_words:
        by_gp[(w["grade"], w["pos"])].append(w)

    groups: list[dict] = []
    for (grade, pos), wlist in sorted(by_gp.items()):
        # 完全一致クラスタ
        exact_map: dict[str, list[dict]] = defaultdict(list)
        for w in wlist:
            exact_map[w["ja"]].append(w)

        if not include_normalized:
            for ja_val, members in exact_map.items():
                if len(members) > 1:
                    groups.append(
                        {
                            "grade": grade,
                            "pos": pos,
                            "reason": "exact",
                            "key": ja_val,
                            "members": members,
                        }
                    )
            continue

        # 正規化一致（括弧なし一致）も含めてグループ化
        norm_map: dict[str, list[dict]] = defaultdict(list)
        for w in wlist:
            nk = normalize_ja_core(w["ja"]) or w["ja"]
            norm_map[nk].append(w)

        seen_ids_in_gp: set[str] = set()
        # まず完全一致を優先
        for ja_val, members in exact_map.items():
            if len(members) > 1:
                # 正規化キー経由の仲間もまとめて提示して再衝突を防ぐ
                nk = normalize_ja_core(ja_val) or ja_val
                merged = {m["id"]: m for m in members}
                for m in norm_map.get(nk, []):
                    merged[m["id"]] = m
                m_list = list(merged.values())
                if any(m["id"] not in fixed_ids for m in m_list):
                    groups.append(
                        {
                            "grade": grade,
                            "pos": pos,
                            "reason": "exact",
                            "key": ja_val,
                            "members": m_list,
                        }
                    )
                    seen_ids_in_gp.update(merged.keys())

        # 次に、完全一致ではないが括弧・記号を除くと一致する衝突ペア
        for nk, members in norm_map.items():
            if len(members) <= 1:
                continue
            if all(m["id"] in seen_ids_in_gp for m in members):
                continue
            # 既に区別括弧が付いていて互いに完全一致していない場合はスキップ可だが、
            # 括弧なしで記号違いだけ（例: 「古い」「古い・」等）や完全一致になり得るものを解消
            all_have_distinct_brackets = (
                len({m["ja"] for m in members}) == len(members)
                and sum(1 for m in members if "（" in m["ja"] or "(" in m["ja"]) >= len(members) - 1
            )
            if all_have_distinct_brackets:
                continue
            if any(m["id"] not in fixed_ids for m in members):
                groups.append(
                    {
                        "grade": grade,
                        "pos": pos,
                        "reason": "normalized",
                        "key": nk,
                        "members": members,
                    }
                )
                seen_ids_in_gp.update(m["id"] for m in members)

    return groups


def build_pass2_prompt(
    batch_groups: list[dict],
    fixed_ids: set[str],
    existing_ja_by_gp: dict[tuple[str, str], set[str]],
    ejdict: dict[str, str],
    round_no: int,
) -> str:
    lines = [
        "あなたは英単語学習アプリ（英検5級〜準1級）の編集長です。",
        "同じ級・同じ品詞の中に、日本語訳（ja）が同じまたは区別しにくい語群があります。",
        "学習者が日本語訳を見て目的の英単語を迷わず区別できるよう、編集可能な語（editable=true）の ja を改善してください。",
        "",
        "【厳守ルール】",
        "1. fixed=true の既存語は絶対に変更しない（updates に含めない）。その既存語の ja と絶対に一致しないように editable=true 側を変更する。",
        "2. 同じグループ内の全語（fixed含む）の ja が互いに完全に異なる文字列になるようにする。",
        "3. 簡潔な区別括弧（例: `（〜の）`, `（物理的）`, `（比喩）`, `（公的）`）やより正確な別表現を使い、意味・ニュアンス・用途の違いが一目で分かるようにする。",
        "4. **文字数厳守: 必ず21文字以内（原則18文字以内）**。品詞（noun/verb/adj/adv/other）の形を厳守する。",
        "5. 英単語スペルそのものや頭文字ヒント（例: `(a〜)`）は使わない。日本語の意味・文脈の違いで区別する。",
        "6. 以下の全グループの editable=true な全 id を漏れなく updates に返すこと。",
    ]
    if round_no >= 2:
        lines.append("【再調整注意】前回まだ衝突または21文字超過が残りました。別の訳語・より具体的な日本語括弧補足を使って確実に重複0・21文字以内にしてください。")

    lines.append("")
    for gi, grp in enumerate(batch_groups, start=1):
        g = grp["grade"]
        p = grp["pos"]
        lines.append(f"### グループ{gi} [grade={g}, pos={p} ({POS_JA_GUIDE[p]}), reason={grp['reason']}]")
        for m in grp["members"]:
            is_fixed = m["id"] in fixed_ids
            ref = lookup_ejdict(ejdict, m["en"], m.get("_meta", {}).get("variants", []))
            ref_s = f' ref="{ref}"' if ref else ""
            orig_p = m.get("_meta", {}).get("orig_pos", p)
            flag = "fixed=true (変更不可)" if is_fixed else "editable=true (要更新)"
            lines.append(
                f'  - id="{m["id"]}" en="{m["en"]}" orig_pos="{orig_p}" current_ja="{m["ja"]}" {flag}{ref_s}'
            )
    return "\n".join(lines)


def run_pass2_disambiguation(
    cur_words: list[dict],
    new_records: list[dict],
    ejdict: dict[str, str],
    api_key: str,
    workers: int = 6,
) -> dict:
    """第2パス: 同級・同品詞の ja 衝突（完全一致＆正規化一致）を Gemini API で解消する。"""
    fixed_ids = {w["id"] for w in cur_words}
    all_words = cur_words + new_records
    word_by_id = {w["id"]: w for w in all_words}

    # 既存 Pass2 キャッシュを適用
    p2_cache = load_jsonl_cache(CACHE_PASS2_PATH)
    applied_from_cache = 0
    for wid, entry in p2_cache.items():
        if wid in word_by_id and wid not in fixed_ids:
            ja = sanitize_ja(str(entry.get("ja", "")))
            ok, _ = validate_ja(ja)
            if ok:
                word_by_id[wid]["ja"] = ja
                applied_from_cache += 1

    initial_exact = len(find_collision_groups(all_words, fixed_ids, include_normalized=False))
    initial_all = len(find_collision_groups(all_words, fixed_ids, include_normalized=True))
    log(
        f"[Pass2] キャッシュ復元={applied_from_cache}件, "
        f"残衝突グループ: 完全一致={initial_exact}, 正規化込み={initial_all}"
    )

    total_updated = 0
    for round_no in range(1, 7):
        # Round 1〜2 は正規化一致込みで広く曖昧さ解消、Round 3以降は残った完全一致を確実に0件へ追い込む
        include_norm = round_no <= 2
        groups = find_collision_groups(all_words, fixed_ids, include_normalized=include_norm)
        if not groups:
            if include_norm:
                # 正規化込みで0なら完全一致も0
                break
            break

        # 既存 (grade, pos) ごとの全 ja 集合（新規生成した訳が別語と新規衝突しないか検査用）
        used_ja_by_gp: dict[tuple[str, str], Counter] = defaultdict(Counter)
        for w in all_words:
            used_ja_by_gp[(w["grade"], w["pos"])][w["ja"]] += 1

        batch_g_size = 18 if round_no <= 2 else 10
        g_batches = [groups[i : i + batch_g_size] for i in range(0, len(groups), batch_g_size)]
        log(
            f"[Pass2 Round {round_no}] 対象グループ={len(groups)} "
            f"(include_norm={include_norm}), バッチ={len(g_batches)}"
        )

        def process_g_batch(g_batch: list[dict]) -> list[dict]:
            prompt = build_pass2_prompt(g_batch, fixed_ids, used_ja_by_gp, ejdict, round_no)
            res = call_gemini_json(prompt, PASS2_SCHEMA, api_key, temperature=0.25)
            updates = res.get("updates", [])
            valid_edits: list[dict] = []
            allowed_ids = {
                m["id"]
                for grp in g_batch
                for m in grp["members"]
                if m["id"] not in fixed_ids
            }
            for u in updates:
                if not isinstance(u, dict):
                    continue
                wid = str(u.get("id", ""))
                if wid not in allowed_ids:
                    continue
                ja = sanitize_ja(str(u.get("ja", "")))
                ok, _ = validate_ja(ja)
                if not ok:
                    continue
                valid_edits.append({"id": wid, "ja": ja, "round": round_no})
            return valid_edits

        round_edits: list[dict] = []
        with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
            futs = [ex.submit(process_g_batch, gb) for gb in g_batches]
            for fut in concurrent.futures.as_completed(futs):
                try:
                    round_edits.extend(fut.result())
                except Exception as e:
                    log(f"  [Pass2 R{round_no}] バッチエラー: {e}")

        # 適用＆キャッシュ追記
        applied_entries: list[dict] = []
        for ed in round_edits:
            wid = ed["id"]
            if wid in word_by_id and wid not in fixed_ids:
                word_by_id[wid]["ja"] = ed["ja"]
                applied_entries.append(ed)
        append_jsonl_cache(CACHE_PASS2_PATH, applied_entries)
        total_updated += len(applied_entries)

        rem_exact = len(find_collision_groups(all_words, fixed_ids, include_normalized=False))
        log(f"  [Pass2 R{round_no}] 更新={len(applied_entries)}語, 残完全一致グループ={rem_exact}")
        if rem_exact == 0 and round_no >= 2:
            break

    rem_exact_groups = find_collision_groups(all_words, fixed_ids, include_normalized=False)
    return {
        "initial_exact_groups": initial_exact,
        "initial_all_groups": initial_all,
        "applied_from_cache": applied_from_cache,
        "updated_in_run": total_updated,
        "remaining_exact_groups": len(rem_exact_groups),
    }


# ==============================================================================
# JSON 出力 & 自動監査 (--verify)
# ==============================================================================


def strip_internal_fields(rec: dict) -> dict:
    """出力用の標準スキーマ辞書を返す。"""
    return {
        "id": rec["id"],
        "grade": rec["grade"],
        "pos": rec["pos"],
        "subpos": rec["subpos"],
        "part": int(rec["part"]),
        "ja": rec["ja"],
        "en": rec["en"],
        "accepts": list(rec["accepts"]),
        "ipa": rec["ipa"],
        "example_en": rec["example_en"],
        "example_ja": rec["example_ja"],
    }


def write_outputs(
    cur_words: list[dict],
    new_records: list[dict],
    cleanse_stats: dict,
    pass2_stats: dict,
) -> dict:
    """words.json, 級別6ファイル, manifest.json, audit_report.json を出力する。"""
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    all_clean: list[dict] = []
    manifest_grades: list[dict] = []

    for grade, prefix, filename, label in GRADES_META:
        cur_g = [strip_internal_fields(w) for w in cur_words if w["grade"] == grade]
        cur_g.sort(key=lambda w: w["part"])
        new_g = [strip_internal_fields(w) for w in new_records if w["grade"] == grade]
        new_g.sort(key=lambda w: w["part"])
        grade_words = cur_g + new_g

        part_counter = Counter(w["part"] for w in grade_words)
        max_part = max(part_counter.keys())
        part_sizes = [part_counter[p] for p in range(1, max_part + 1)]
        pos_counts = {pos: sum(1 for w in grade_words if w["pos"] == pos) for pos in VALID_POS}
        subpos_counts = {sp: sum(1 for w in grade_words if w["subpos"] == sp) for sp in VALID_SUBPOS}

        grade_obj = {
            "version": 2,
            "grade": grade,
            "prefix": prefix,
            "label": label,
            "credit": CREDIT_TEXT,
            "total": len(grade_words),
            "parts": max_part,
            "partSizes": part_sizes,
            "posCounts": pos_counts,
            "subposCounts": subpos_counts,
            "words": grade_words,
        }
        (OUT_DIR / filename).write_text(
            json.dumps(grade_obj, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

        manifest_grades.append(
            {
                "grade": grade,
                "prefix": prefix,
                "file": filename,
                "label": label,
                "total": len(grade_words),
                "parts": max_part,
                "partSizes": part_sizes,
                "posCounts": pos_counts,
                "subposCounts": subpos_counts,
            }
        )
        all_clean.extend(grade_words)

    total_pos_counts = {pos: sum(1 for w in all_clean if w["pos"] == pos) for pos in VALID_POS}
    total_subpos_counts = {sp: sum(1 for w in all_clean if w["subpos"] == sp) for sp in VALID_SUBPOS}

    # 統合マスタ words.json
    master_obj = {
        "version": 2,
        "credit": CREDIT_TEXT,
        "total": len(all_clean),
        "posCounts": total_pos_counts,
        "subposCounts": total_subpos_counts,
        "grades": manifest_grades,
        "words": all_clean,
    }
    (OUT_DIR / "words.json").write_text(
        json.dumps(master_obj, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    # manifest.json
    manifest_obj = {
        "version": 2,
        "total": len(all_clean),
        "posCounts": total_pos_counts,
        "subposCounts": total_subpos_counts,
        "grades": manifest_grades,
    }
    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest_obj, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    # 検証を実行して audit_report.json を保存
    ok, report = verify_outputs(write_report=False)
    report["cleanse"] = cleanse_stats
    report["disambiguation"] = pass2_stats
    (OUT_DIR / "audit_report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return report


def verify_outputs(write_report: bool = False) -> tuple[bool, dict]:
    """site-src/app19/data-next/ の全出力を厳密検証する（オフライン完結）。"""
    errors: list[str] = []

    required_files = [
        "words.json",
        "manifest.json",
        "eiken5.json",
        "eiken4.json",
        "eiken3.json",
        "eiken_pre2.json",
        "eiken2.json",
        "eiken_pre1.json",
    ]
    for fn in required_files:
        if not (OUT_DIR / fn).exists():
            errors.append(f"必須出力ファイルが見つかりません: {fn}")
    if errors:
        return False, {"ok": False, "errors": errors}

    cur_words = load_cur720()
    cur_by_id = {w["id"]: w for w in cur_words}

    master = json.loads((OUT_DIR / "words.json").read_text(encoding="utf-8"))
    manifest = json.loads((OUT_DIR / "manifest.json").read_text(encoding="utf-8"))
    words = master.get("words", [])

    if master.get("version") != 2:
        errors.append(f"words.json の version が 2 ではありません: {master.get('version')}")
    if master.get("total") != len(words):
        errors.append(f"words.json の total({master.get('total')}) != len(words)({len(words)})")
    if manifest.get("version") != 2:
        errors.append(f"manifest.json の version が 2 ではありません: {manifest.get('version')}")
    if manifest.get("total") != len(words):
        errors.append(f"manifest.json の total({manifest.get('total')}) != len(words)({len(words)})")

    # 1. 現行720語の完全継承チェック
    out_by_id: dict[str, dict] = {}
    dup_ids: list[str] = []
    for w in words:
        wid = w.get("id", "")
        if wid in out_by_id:
            dup_ids.append(wid)
        out_by_id[wid] = w

    if dup_ids:
        errors.append(f"ID重複が {len(dup_ids)} 件あります: {dup_ids[:10]}")

    preserved_ok = 0
    for cid, cw in cur_by_id.items():
        ow = out_by_id.get(cid)
        if not ow:
            errors.append(f"現行720語が欠落しています: {cid}")
            continue
        mismatch_fields = []
        for field in ("id", "grade", "part", "pos", "en", "ja", "ipa", "example_en", "example_ja"):
            if ow.get(field) != cw.get(field):
                mismatch_fields.append(f"{field}: {ow.get(field)!r} != {cw.get(field)!r}")
        if not (1 <= int(ow.get("part", 0)) <= 6):
            mismatch_fields.append(f"part範囲外: {ow.get('part')}")
        # 現行 accepts の全要素が維持されていること
        out_acc_set = set(ow.get("accepts", []))
        for a in cw.get("accepts", []):
            if a not in out_acc_set:
                mismatch_fields.append(f"accepts欠落: {a}")
        if mismatch_fields:
            errors.append(f"現行720語不一致 [{cid}]: {', '.join(mismatch_fields)}")
        else:
            preserved_ok += 1

    # 2〜6. 全語スキーマ・文字種・長さ・衝突・subpos検査
    bad_new_empty = 0
    bad_id_fmt = 0
    bad_en = 0
    bad_accepts = 0
    bad_ja_empty = 0
    bad_ja_len = 0
    bad_ja_ascii_only = 0
    bad_pos = 0
    bad_subpos = 0
    bad_subpos_mismatch = 0
    legacy_ja_over_21: list[dict] = []

    gp_ja_map: dict[tuple[str, str, str], list[str]] = defaultdict(list)
    pos_total = Counter()
    subpos_total = Counter()
    multiword_2 = 0
    multiword_3plus = 0
    hyphen_count = 0
    to_entries: list[dict] = []

    for w in words:
        wid = w.get("id", "")
        en = w.get("en", "")
        ja = w.get("ja", "")
        pos = w.get("pos", "")
        subpos = w.get("subpos", "")
        grade = w.get("grade", "")
        accepts = w.get("accepts", [])

        if pos not in VALID_POS:
            bad_pos += 1
        pos_total[pos] += 1

        if subpos not in VALID_SUBPOS:
            bad_subpos += 1
            if bad_subpos <= 5:
                errors.append(f"不正な subpos [{wid}]: {subpos!r}")
        else:
            subpos_total[subpos] += 1
            # pos と subpos の整合性検査
            is_legacy_item = wid in cur_by_id
            allowed_sub = {
                "noun": {"noun"},
                "verb": {"verb", "aux"},
                "adj": {"adj"},
                "adv": {"adv"},
                "other": {"prep", "conj", "pron", "num", "other", "adv"} if is_legacy_item else {"prep", "conj", "pron", "num", "other"},
            }.get(pos, set())
            if subpos not in allowed_sub:
                bad_subpos_mismatch += 1
                if bad_subpos_mismatch <= 5:
                    errors.append(f"pos/subpos不整合 [{wid}]: pos={pos!r}, subpos={subpos!r}")

        if isinstance(en, str) and en.lower() == "to":
            to_entries.append(w)

        is_legacy = wid in cur_by_id
        if not is_legacy:
            if w.get("ipa") != "" or w.get("example_en") != "" or w.get("example_ja") != "":
                bad_new_empty += 1

        if not isinstance(wid, str) or not ID_REGEX.fullmatch(wid):
            bad_id_fmt += 1
            if bad_id_fmt <= 5:
                errors.append(f"不正ID形式: {wid!r}")

        if not isinstance(en, str) or not (1 <= len(en) <= MAX_EN_LEN) or not EN_REGEX.fullmatch(en) or en != normalize_spaces(en):
            bad_en += 1
            if bad_en <= 5:
                errors.append(f"不正en [{wid}]: {en!r}")

        if (
            not isinstance(accepts, list)
            or not accepts
            or en.lower() not in accepts
            or any((not isinstance(a, str) or not (1 <= len(a) <= MAX_EN_LEN) or not ACCEPT_REGEX.fullmatch(a)) for a in accepts)
        ):
            bad_accepts += 1
            if bad_accepts <= 5:
                errors.append(f"不正accepts [{wid}]: {accepts!r}")

        if not isinstance(ja, str) or not ja.strip():
            bad_ja_empty += 1
        else:
            if len(ja) > MAX_JA_LEN:
                if is_legacy:
                    # 現行720語は完全一致継承を最優先し、元データ由来の21文字超は注記として記録
                    legacy_ja_over_21.append({"id": wid, "en": en, "len": len(ja), "ja": ja})
                else:
                    bad_ja_len += 1
                    if bad_ja_len <= 10:
                        errors.append(f"新規語ja文字数超過 [{wid}] ({len(ja)}文字): {ja!r}")
            if not has_japanese(ja):
                bad_ja_ascii_only += 1
                if bad_ja_ascii_only <= 10:
                    errors.append(f"ja未翻訳/日本語なし [{wid}]: {ja!r}")

        gp_ja_map[(grade, pos, ja)].append(f"{wid}({en})")

        wc = len(en.split(" "))
        if wc == 2:
            multiword_2 += 1
        elif wc >= 3:
            multiword_3plus += 1
        if "-" in en:
            hyphen_count += 1

    if bad_new_empty:
        errors.append(f"新規語の ipa/example_en/example_ja が空文字でない件数: {bad_new_empty}")
    if bad_pos:
        errors.append(f"不正な品詞件数: {bad_pos}")
    if bad_subpos:
        errors.append(f"不正な subpos 件数: {bad_subpos}")
    if bad_subpos_mismatch:
        errors.append(f"pos と subpos の不整合件数: {bad_subpos_mismatch}")

    # infinitive-to 除外確認（to は前置詞1件のみ、subpos=="prep"、不定詞訳混入なし）
    if len(to_entries) != 1:
        errors.append(f"to の収録件数が 1 件ではありません: {len(to_entries)} 件 ({[x.get('id') for x in to_entries]})")
    else:
        to_w = to_entries[0]
        if to_w.get("subpos") != "prep":
            errors.append(f"to の subpos が prep ではありません: {to_w.get('subpos')!r}")
        if "すること" in str(to_w.get("ja", "")):
            errors.append(f"前置詞 to に不定詞訳が残っています: {to_w.get('ja')!r}")
    if bad_id_fmt:
        errors.append(f"ID正規表現違反: {bad_id_fmt} 件")
    if bad_en:
        errors.append(f"en形式・長さ違反: {bad_en} 件")
    if bad_accepts:
        errors.append(f"accepts形式違反: {bad_accepts} 件")
    if bad_ja_empty:
        errors.append(f"ja空文字: {bad_ja_empty} 件")
    if bad_ja_len:
        errors.append(f"ja 21文字超過: {bad_ja_len} 件")
    if bad_ja_ascii_only:
        errors.append(f"ja日本語なし(未翻訳): {bad_ja_ascii_only} 件")

    # 6. 同級・同品詞の ja 完全一致衝突 0 件チェック
    ja_collisions = {f"{g}:{p}:{ja}": ms for (g, p, ja), ms in gp_ja_map.items() if len(ms) > 1}
    if ja_collisions:
        sample_cols = list(ja_collisions.items())[:10]
        errors.append(f"同級・同品詞の ja 完全一致衝突が {len(ja_collisions)} 件あります: {sample_cols}")

    # 7. 総語数・複数語表現数チェック
    multiword_total = multiword_2 + multiword_3plus
    if len(words) < 7500:
        errors.append(f"全級合計語数が 7,500 未満です: {len(words)}")
    if multiword_total < 120:
        errors.append(f"スペース入り複数語が 120 件未満です: {multiword_total}")

    # 8. 級別 JSON と manifest.json の整合性チェック
    grade_reports: list[dict] = []
    manifest_by_grade = {g["grade"]: g for g in manifest.get("grades", [])}
    total_from_grade_files = 0

    for grade, prefix, filename, _ in GRADES_META:
        gdata = json.loads((OUT_DIR / filename).read_text(encoding="utf-8"))
        if gdata.get("grade") != grade:
            errors.append(f"{filename} の grade が不一致: {gdata.get('grade')}")
        gwords = gdata.get("words", [])
        master_gwords = [w for w in words if w["grade"] == grade]
        if gwords != master_gwords:
            errors.append(f"{filename} と words.json の {grade} 語リストが一致しません")
        total_from_grade_files += len(gwords)

        part_counts = Counter(w["part"] for w in gwords)
        max_part = max(part_counts.keys()) if part_counts else 0
        expected_part_sizes = [part_counts[p] for p in range(1, max_part + 1)]
        for p in range(1, max_part):
            if part_counts[p] != PART_SIZE:
                errors.append(f"[{grade}] Part {p} の語数が 20 ではありません: {part_counts[p]}")
        if max_part > 0 and not (1 <= part_counts[max_part] <= PART_SIZE):
            errors.append(f"[{grade}] 最終 Part {max_part} の語数が不正: {part_counts[max_part]}")

        mg = manifest_by_grade.get(grade)
        pos_c = {p: sum(1 for w in gwords if w["pos"] == p) for p in VALID_POS}
        subpos_c = {sp: sum(1 for w in gwords if w["subpos"] == sp) for sp in VALID_SUBPOS}
        if not mg:
            errors.append(f"manifest.json に級 {grade} がありません")
        else:
            if mg.get("prefix") != prefix:
                errors.append(f"manifest[{grade}].prefix 不一致")
            if mg.get("file") != filename:
                errors.append(f"manifest[{grade}].file 不一致")
            if mg.get("total") != len(gwords):
                errors.append(f"manifest[{grade}].total 不一致")
            if mg.get("parts") != max_part:
                errors.append(f"manifest[{grade}].parts 不一致")
            if mg.get("partSizes") != expected_part_sizes:
                errors.append(f"manifest[{grade}].partSizes 不一致")
            if mg.get("posCounts") != pos_c:
                errors.append(f"manifest[{grade}].posCounts 不一致")
            if mg.get("subposCounts") != subpos_c:
                errors.append(f"manifest[{grade}].subposCounts 不一致")
        if gdata.get("subposCounts") != subpos_c:
            errors.append(f"{filename} の subposCounts 不一致")

        grade_reports.append(
            {
                "grade": grade,
                "prefix": prefix,
                "file": filename,
                "total": len(gwords),
                "parts": max_part,
                "lastPartSize": expected_part_sizes[-1] if expected_part_sizes else 0,
                "posCounts": pos_c,
                "subposCounts": subpos_c,
                "multiwordCount": sum(1 for w in gwords if " " in w["en"]),
            }
        )

    if total_from_grade_files != len(words):
        errors.append(f"級別ファイル合計({total_from_grade_files}) != words.json({len(words)})")

    expected_total_subpos = {sp: subpos_total[sp] for sp in VALID_SUBPOS}
    if manifest.get("subposCounts") != expected_total_subpos:
        errors.append("manifest.json トップレベルの subposCounts 不一致")

    ok = len(errors) == 0
    report = {
        "ok": ok,
        "errorCount": len(errors),
        "errors": errors,
        "summary": {
            "totalWords": len(words),
            "preservedCur720": preserved_ok,
            "newWords": len(words) - len(cur_words),
            "posCounts": {p: pos_total[p] for p in VALID_POS},
            "subposCounts": expected_total_subpos,
            "multiwordTotal": multiword_total,
            "multiword2": multiword_2,
            "multiword3Plus": multiword_3plus,
            "hyphenWords": hyphen_count,
            "exactJaCollisions": len(ja_collisions),
            "maxEnLength": max((len(w["en"]) for w in words), default=0),
            "maxNewJaLength": max((len(w["ja"]) for w in words if w["id"] not in cur_by_id), default=0),
            "maxJaLength": max((len(w["ja"]) for w in words), default=0),
            "legacyJaOver21": legacy_ja_over_21,
        },
        "grades": grade_reports,
    }

    if write_report and (OUT_DIR / "audit_report.json").exists():
        try:
            prev = json.loads((OUT_DIR / "audit_report.json").read_text(encoding="utf-8"))
            if "cleanse" in prev:
                report["cleanse"] = prev["cleanse"]
            if "disambiguation" in prev:
                report["disambiguation"] = prev["disambiguation"]
        except Exception:
            pass
        (OUT_DIR / "audit_report.json").write_text(
            json.dumps(report, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

    return ok, report


def print_random_sample(n: int = 36, seed: int = 20261227) -> None:
    """各級・各品詞・複数語表現からバランス良くランダムサンプリングして表示する。"""
    master = json.loads((OUT_DIR / "words.json").read_text(encoding="utf-8"))
    words = master["words"]
    cur_ids = {w["id"] for w in load_cur720()}
    new_words = [w for w in words if w["id"] not in cur_ids]

    rng = random.Random(seed)
    picked: list[dict] = []
    seen: set[str] = set()

    # 各級×各品詞から1語ずつ（最大30語）
    for g in GRADE_ORDER:
        for p in VALID_POS:
            cands = [w for w in new_words if w["grade"] == g and w["pos"] == p and w["id"] not in seen]
            if cands:
                w = rng.choice(cands)
                picked.append(w)
                seen.add(w["id"])

    # 複数語表現から6語（2語・3語含む）
    mw3 = [w for w in new_words if len(w["en"].split(" ")) >= 3 and w["id"] not in seen]
    for w in mw3[:3]:
        picked.append(w)
        seen.add(w["id"])
    mw2 = [w for w in new_words if len(w["en"].split(" ")) == 2 and w["id"] not in seen]
    rng.shuffle(mw2)
    for w in mw2[:6]:
        picked.append(w)
        seen.add(w["id"])

    # ハイフン・スラッシュ別表記からも少し
    hy = [w for w in new_words if "-" in w["en"] and w["id"] not in seen]
    rng.shuffle(hy)
    for w in hy[:3]:
        picked.append(w)
        seen.add(w["id"])

    print(f"=== ランダムサンプリング確認 ({len(picked)} 語) ===")
    for w in picked:
        acc = ", ".join(w["accepts"])
        print(
            f"[{w['grade']:4s}|P{w['part']:03d}|{w['pos']:5s}] "
            f"{w['en']:22s} -> {w['ja']} ({len(w['ja'])}字)  accepts=[{acc}]"
        )


# ==============================================================================
# エントリポイント
# ==============================================================================


def main() -> int:
    parser = argparse.ArgumentParser(description="CEFR-J 1.5 全語彙データセット構築・検証ツール")
    parser.add_argument("--build", action="store_true", help="全パイプライン（翻訳・曖昧さ解消・出力・検証）を実行")
    parser.add_argument("--verify", action="store_true", help="出力済みの data-next/ を厳密検証する（オフライン）")
    parser.add_argument("--sample", type=int, default=0, help="指定件数以上のランダムサンプリングを表示")
    parser.add_argument("--workers", type=int, default=8, help="第1パス並列ワーカー数（既定: 8）")
    parser.add_argument("--batch-size", type=int, default=85, help="第1パス1バッチ語数（既定: 85）")
    args = parser.parse_args()

    if args.sample > 0 and not args.build and not args.verify:
        print_random_sample(args.sample)
        return 0

    if args.verify and not args.build:
        ok, report = verify_outputs(write_report=True)
        print(json.dumps(report["summary"], ensure_ascii=False, indent=2))
        for gr in report.get("grades", []):
            print(
                f"  grade={gr['grade']:4s} total={gr['total']:4d} parts={gr['parts']:3d} "
                f"(last={gr['lastPartSize']:2d}) multiword={gr['multiwordCount']:2d} pos={gr['posCounts']}"
            )
        if not ok:
            print(f"\n[VERIFY FAILED] エラー {report['errorCount']} 件:")
            for e in report["errors"]:
                print(f"  - {e}")
            return 1
        print("\n[VERIFY PASSED] 全検証項目を 0 エラーで通過しました。")
        if args.sample > 0:
            print_random_sample(args.sample)
        return 0

    # --build（または引数未指定時の既定動作）
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("エラー: 環境変数 GEMINI_API_KEY が設定されていません。", file=sys.stderr)
        return 2

    log("=== Step 1: 現行720語＋CEFR-J 1.5 クレンジング・級配分 ===")
    cur_words = load_cur720()
    cur_cloned, new_records, cleanse_stats = build_candidates_and_allocate(cur_words)
    log(f"クレンジング完了: {json.dumps(cleanse_stats, ensure_ascii=False)}")

    log("=== Step 2: EJDict ベース辞書読み込み ===")
    ejdict = ensure_ejdict()
    log(f"EJDict 読み込み完了: {len(ejdict)} 見出し語")

    log("=== Step 3: Gemini API 第1パス翻訳 ===")
    trans_map = run_pass1_translations(
        new_records,
        ejdict,
        api_key=api_key,
        batch_size=args.batch_size,
        workers=args.workers,
    )
    for rec in new_records:
        tr = trans_map[rec["id"]]
        rec["ja"] = tr["ja"]
        for ex_acc in tr.get("extra_accepts", []):
            if ex_acc not in rec["accepts"]:
                rec["accepts"].append(ex_acc)

    log("=== Step 4: Gemini API 第2パス 同級・同品詞曖昧さ解消 ===")
    pass2_stats = run_pass2_disambiguation(
        cur_cloned,
        new_records,
        ejdict,
        api_key=api_key,
        workers=min(6, args.workers),
    )
    log(f"第2パス完了: {json.dumps(pass2_stats, ensure_ascii=False)}")

    log("=== Step 5: JSON・マニフェスト・監査レポート出力 ===")
    report = write_outputs(cur_cloned, new_records, cleanse_stats, pass2_stats)
    if not report["ok"]:
        log(f"[BUILD VERIFY FAILED] エラー {report['errorCount']} 件:")
        for e in report["errors"]:
            log(f"  - {e}")
        return 1

    log("[BUILD & VERIFY PASSED] 全検証項目を 0 エラーで通過しました！")
    if args.sample > 0:
        print_random_sample(args.sample)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
