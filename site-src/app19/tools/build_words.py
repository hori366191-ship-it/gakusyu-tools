# -*- coding: utf-8 -*-
"""英検級別・品詞別の収録単語 JSON（級別＋結合マスタ）および Markdown 一覧ドキュメントの生成・検証スクリプト"""

from collections import Counter, defaultdict
import json
from pathlib import Path
import re

from words_lower import EIKEN_3, EIKEN_4, EIKEN_5
from words_upper import EIKEN_2, EIKEN_PRE1, EIKEN_PRE2

ROOT = Path(__file__).resolve().parents[3]
DATA_DIR = ROOT / "site-src" / "app19" / "data"
DOC_PATH = ROOT / "docs" / "app19" / "収録単語一覧.md"

GRADES = [
    ("5", "e5", "eiken5.json", "5級目安（CEFR-J A1基礎）", EIKEN_5),
    ("4", "e4", "eiken4.json", "4級目安（CEFR-J A1標準）", EIKEN_4),
    ("3", "e3", "eiken3.json", "3級目安（CEFR-J A2）", EIKEN_3),
    ("pre2", "ep2", "eiken_pre2.json", "準2級目安（CEFR-J A2発展〜B1基礎）", EIKEN_PRE2),
    ("2", "e2", "eiken2.json", "2級目安（CEFR-J B1）", EIKEN_2),
    ("pre1", "ep1", "eiken_pre1.json", "準1級目安（CEFR-J B2〜C1基礎）", EIKEN_PRE1),
]

POS_JA = {
    "noun": "名詞",
    "verb": "動詞",
    "adj": "形容詞",
    "adv": "副詞",
    "other": "その他（前置詞・接続詞等）",
}

PART_LABEL = {
    1: "Part 1（名詞 A）",
    2: "Part 2（名詞 B）",
    3: "Part 3（動詞 A）",
    4: "Part 4（動詞 B）",
    5: "Part 5（形容詞）",
    6: "Part 6（副詞・その他）",
}


def build():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    all_words = []
    seen_ids = set()
    seen_en_pos = {}
    seen_en_global = {}
    errors = []

    grade_summaries = []

    for grade_key, prefix, filename, label, raw_list in GRADES:
        if len(raw_list) != 120:
            errors.append(f"[{grade_key}] 語数が 120 ではありません: {len(raw_list)}")

        part_counts = Counter()
        pos_counts = Counter()
        grade_items = []

        for idx, row in enumerate(raw_list, start=1):
            en, pos, part, ja, accepts, ipa, ex_en, ex_ja = row
            if pos not in POS_JA:
                errors.append(f"[{grade_key}#{idx}] 不正な品詞: {pos}")
            if not (1 <= part <= 6):
                errors.append(f"[{grade_key}#{idx}] 不正なパート: {part}")
            if not re.fullmatch(r"[A-Za-z][A-Za-z\-']*", en):
                errors.append(f"[{grade_key}#{idx}] 英単語に想定外文字: {en}")
            norm_en = en.lower()
            norm_accepts = []
            for a in accepts:
                a_low = a.lower()
                if a_low not in norm_accepts:
                    norm_accepts.append(a_low)
            if norm_en not in norm_accepts:
                norm_accepts.insert(0, norm_en)

            wid = f"{prefix}:{norm_en}:{pos}"
            if wid in seen_ids:
                errors.append(f"重複ID: {wid}")
            seen_ids.add(wid)

            if (norm_en, pos) in seen_en_pos:
                errors.append(f"重複(en, pos): {(norm_en, pos)} ({seen_en_pos[(norm_en, pos)]} と {grade_key})")
            seen_en_pos[(norm_en, pos)] = grade_key

            if norm_en in seen_en_global:
                errors.append(f"全級横断の重複スペル: {norm_en} ({seen_en_global[norm_en]} と {grade_key})")
            seen_en_global[norm_en] = grade_key

            part_counts[part] += 1
            pos_counts[pos] += 1

            item = {
                "id": wid,
                "grade": grade_key,
                "pos": pos,
                "part": part,
                "ja": ja,
                "en": en,
                "accepts": norm_accepts,
                "ipa": ipa,
                "example_en": ex_en,
                "example_ja": ex_ja,
            }
            grade_items.append(item)
            all_words.append(item)

        for p in range(1, 7):
            if part_counts[p] != 20:
                errors.append(f"[{grade_key}] Part {p} の語数が 20 ではありません: {part_counts[p]}")

        out_obj = {
            "schema_version": 1,
            "grade": grade_key,
            "label": label,
            "credit": "CEFR-J Wordlist / Vocabulary Profile (Tono Laboratory, TUFS) 準拠レベル・品詞基準",
            "total": len(grade_items),
            "parts": 6,
            "words": grade_items,
        }
        (DATA_DIR / filename).write_text(
            json.dumps(out_obj, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        grade_summaries.append((grade_key, label, pos_counts, grade_items))

    if errors:
        print("検証エラーが見つかりました:")
        for e in errors:
            print("  -", e)
        raise SystemExit(1)

    master = {
        "schema_version": 1,
        "credit": "CEFR-J Wordlist / Vocabulary Profile (Tono Laboratory, TUFS) 準拠レベル・品詞基準",
        "total": len(all_words),
        "grades": [
            {
                "grade": g,
                "label": label,
                "count": len(items),
                "parts": 6,
            }
            for g, label, _, items in grade_summaries
        ],
        "words": all_words,
    }
    (DATA_DIR / "words.json").write_text(
        json.dumps(master, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    # Markdown 一覧ドキュメント生成
    lines = [
        "# app19 収録単語一覧（英検5級〜準1級目安・品詞別・20語パート構成）",
        "",
        "- **正本JSON**: [words.json](../../site-src/app19/data/words.json)（級別分割: `eiken5.json` 〜 `eiken_pre1.json`）",
        "- **総収録語数**: **720語**（全6級 × 120語／各級 20語 × 6パート、全級横断重複ゼロ検証済み）",
        "- **レベル・品詞基準**: 東京外国語大学 投野由紀夫研究室『CEFR-J Wordlist / Vocabulary Profile』の基準に準拠し、独自日本語訳・許容別解・例文を作成（将来的に各級全単語＝数千語規模へ同一スキーマのまま拡張可能）。",
        "",
        "## 級別 × 品詞別 収録語数サマリー",
        "",
        "| 級（目安） | 名詞 | 動詞 | 形容詞 | 副詞 | その他 | 合計 | パート数 |",
        "|---|---:|---:|---:|---:|---:|---:|---:|",
    ]
    tot = Counter()
    for g, label, pc, items in grade_summaries:
        for k in ("noun", "verb", "adj", "adv", "other"):
            tot[k] += pc[k]
        lines.append(
            f"| {label} | {pc['noun']} | {pc['verb']} | {pc['adj']} | {pc['adv']} | {pc['other']} | **{len(items)}** | 6（各20語） |"
        )
    lines.append(
        f"| **合計** | **{tot['noun']}** | **{tot['verb']}** | **{tot['adj']}** | **{tot['adv']}** | **{tot['other']}** | **{len(all_words)}** | **36** |"
    )
    lines.append("")

    for g, label, _, items in grade_summaries:
        lines.append(f"---")
        lines.append("")
        lines.append(f"## {label}（{len(items)}語）")
        lines.append("")
        by_part = defaultdict(list)
        for it in items:
            by_part[it["part"]].append(it)
        for p in range(1, 7):
            lines.append(f"### {PART_LABEL[p]}")
            lines.append("")
            lines.append("| # | 英単語 | 日本語（出題） | 品詞 | 許容別解 | IPA | 例文 |")
            lines.append("|---:|---|---|---|---|---|---|")
            for i, it in enumerate(by_part[p], start=1):
                acc = ", ".join(it["accepts"])
                lines.append(
                    f"| {i} | `{it['en']}` | {it['ja']} | {POS_JA[it['pos']]} | `{acc}` | {it['ipa']} | {it['example_en']} |"
                )
            lines.append("")

    DOC_PATH.write_text("\n".join(lines), encoding="utf-8")
    print(f"OK: {len(all_words)} 語を検証・出力しました -> {DATA_DIR} / {DOC_PATH}")


if __name__ == "__main__":
    build()
