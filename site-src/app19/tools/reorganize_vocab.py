# -*- coding: utf-8 -*-
"""app19 v3 語彙再編成パイプライン（複数級共有・オフライン・決定論的・完全冪等）

入力: site-src/app19/data/words.json（Phase 13 済み 7,787 語、または v3 再生成済み 7,787 語）
      site-src/app19/tools/external/（CEFR-J 1.5 / NGSL 1.2 / NGSL-S / NAWL 1.2 / SUP / wordfreq Zipf）
      docs/app19/上位級から中学基礎への引き下げ候補一覧.md（Tier A 394 語正本）

出力: --out-dir（既定: site-src/app19/data/）
  - eiken5.json 〜 eiken_pre1.json（version: 3、当級配置の core + extra）
  - words.json（version: 3、ユニーク 7,787 語マスタ + placements / orig_grade / source_grade / core_grade）
  - manifest.json（version: 3、uniqueTotal / placementTotal / uniqueTierCounts / placementTierCounts /
                   uniqueSourceCount / uniqueCumulative / sharedPlacements / relocatedPlacements）
  - audit_report.json（衝突 0 保証・級別実測・ジャンプ幅分布・v3 代表語サンプル）
  ※ word_id_migration.json（version: 1, 230 map, 14 removed）は無改変で維持し整合検証のみ実施。

特徴:
  - Python 3.13 標準ライブラリのみで完結（wordfreq パッケージ未導入環境でも
    tools/external/wordfreq_zipf_en.csv から完全同一の Zipf 値を決定論的に取得）。
  - 既存の word_id（7,787 件）を一切変更せず、学習履歴の 100% 無欠損を保証。
  - orig_grade を保持するため、何度連続実行しても全出力がバイト単位で完全一致する。
"""

from __future__ import annotations

import argparse
import csv
import json
import math
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

try:
    import wordfreq as _wordfreq  # type: ignore
except ImportError:  # pragma: no cover - 標準ライブラリ完結時の通常経路
    _wordfreq = None

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))
import words_lower  # noqa: E402
import words_upper  # noqa: E402

# ---------------------------------------------------------------------------
# パス・基本定数
# ---------------------------------------------------------------------------

ROOT = Path(__file__).resolve().parents[3]
EXT_DIR = TOOLS_DIR / "external"
TIER_A_MD_PATH = ROOT / "docs" / "app19" / "上位級から中学基礎への引き下げ候補一覧.md"
DEFAULT_IN_DIR = ROOT / "site-src" / "app19" / "data"
DEFAULT_OUT_DIR = ROOT / "site-src" / "app19" / "data"

PART_SIZE = 20

GRADES = [
    # (grade_key, prefix, filename, label)
    ("5", "e5", "eiken5.json", "5級目安（CEFR-J A1基礎）"),
    ("4", "e4", "eiken4.json", "4級目安（CEFR-J A1標準）"),
    ("3", "e3", "eiken3.json", "3級目安（CEFR-J A2基礎）"),
    ("pre2", "ep2", "eiken_pre2.json", "準2級目安（CEFR-J A2発展〜B1基礎）"),
    ("2", "e2", "eiken2.json", "2級目安（CEFR-J B1域）"),
    ("pre1", "ep1", "eiken_pre1.json", "準1級目安（CEFR-J B2〜C1基礎）"),
]
GRADE_ORDER = [g[0] for g in GRADES]
GRADE_TO_IDX = {g: i for i, g in enumerate(GRADE_ORDER)}
IDX_TO_GRADE = {i: g for i, g in enumerate(GRADE_ORDER)}
GRADE_TO_PREFIX = {g[0]: g[1] for g in GRADES}
PREFIX_TO_GRADE = {g[1]: g[0] for g in GRADES}
GRADE_TO_FILE = {g[0]: g[2] for g in GRADES}
GRADE_TO_LABEL = {g[0]: g[3] for g in GRADES}
GRADE_TO_STAR = {"5": "★1", "4": "★2", "3": "★3", "pre2": "★4", "2": "★5", "pre1": "★6"}

POS_KEYS = ("noun", "verb", "adj", "adv", "other")
SUBPOS_KEYS = ("noun", "verb", "adj", "adv", "prep", "conj", "pron", "aux", "num", "other")

CEFRJ_POS_MAP = {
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
CEFR_ORD = {"A1": 0, "A2": 1, "B1": 2, "B2": 3}

# ---------------------------------------------------------------------------
# Phase 13 後方参照・監査用定数（既存検証との整合維持）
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
BASIC_MULTI_TO_G5 = {"good morning", "good afternoon", "good night"}

# ---------------------------------------------------------------------------
# v2/v3 改修: NGSL form 誤マッチ遮断リスト（19 語）
# ---------------------------------------------------------------------------

NGSL_FORM_BLOCK_SURE: dict[str, str] = {
    "ep2:haven:noun": "have(8) からの別語源誤爆",
    "e2:canned:adj": "can(38) からの別語源誤爆",
    "e5:saw:noun": "see(50) 過去形との同形誤爆（のこぎり）",
    "ep1:saw:verb": "see(50) 過去形との同形誤爆（のこぎりで切る）",
    "ep1:outing:noun": "out(55) からの別語義誤爆",
    "ep1:means:noun": "mean(95) 三単現との同形誤爆（手段）",
    "e2:lasting:adj": "last(101) からの分詞誤爆",
    "ep2:boxing:noun": "box(861) からの別語義誤爆",
    "ep1:winding:adj": "wind(1013) からの別語義誤爆",
}

NGSL_FORM_BLOCK_OVEREST: dict[str, str] = {
    "e3:being:noun": "be(2) からの過大評価",
    "ep1:willing:adj": "will(28) からの過大評価",
    "ep1:times:other": "time(49) からの過大評価",
    "ep2:booking:noun": "book(171) からの過大評価",
    "ep1:lighting:noun": "light からの過大評価",
    "ep1:bearing:noun": "bear からの過大評価",
    "ep2:pleased:adj": "please(471) からの過大評価",
    "ep2:pleasing:adj": "please(471) からの過大評価",
    "e2:dating:noun": "date からの過大評価",
    "ep1:dated:adj": "date からの過大評価",
}

NGSL_FORM_BLOCK_IDS: set[str] = set(NGSL_FORM_BLOCK_SURE) | set(NGSL_FORM_BLOCK_OVEREST)

# ---------------------------------------------------------------------------
# v3 確定済み境界 2 語の個別指定
# ---------------------------------------------------------------------------

# ep2:haven:noun（★4）は純発展（core_grade=None）に確定
FORCE_PURE_EXTRA_IDS: set[str] = {
    "ep2:haven:noun",
}

# ep1:means:noun（★6「方法・手段」）は ★6 基本へ個別保護
FORCE_CORE_GRADE_BY_ID: dict[str, str] = {
    "ep1:means:noun": "pre1",
}

# ---------------------------------------------------------------------------
# 展開後の訳語衝突解消マップ（明示・冪等）
# キー: word_id -> 確定日本語訳（元の語義を保ちつつ自然なニュアンスで区別）
# ---------------------------------------------------------------------------

JA_COLLISION_OVERRIDES: dict[str, str] = {
    "e3:awful:adj": "ひどい・とても嫌な",
    "ep2:certainly:adv": "確かに・間違いなく",
}

# ---------------------------------------------------------------------------
# 上位級維持の G2 副次転用 58 語（orig_grade, en_low, pos）-> 純発展寄せ
# ---------------------------------------------------------------------------

UPPER_SECONDARY_CONVERSION_SPEC: set[tuple[str, str, str]] = {
    # ★5 (orig_grade == "2") 29 語: verb 14 語
    ("2", "barbecue", "verb"),
    ("2", "bat", "verb"),
    ("2", "bill", "verb"),
    ("2", "bowl", "verb"),
    ("2", "branch", "verb"),
    ("2", "coast", "verb"),
    ("2", "flood", "verb"),
    ("2", "group", "verb"),
    ("2", "nurse", "verb"),
    ("2", "program", "verb"),
    ("2", "rap", "verb"),
    ("2", "room", "verb"),
    ("2", "tape", "verb"),
    ("2", "tour", "verb"),
    # ★5 (orig_grade == "2") 29 語: その他 15 語
    ("2", "count", "noun"),
    ("2", "extra", "noun"),
    ("2", "half", "adv"),
    ("2", "hate", "noun"),
    ("2", "laugh", "noun"),
    ("2", "opposite", "adv"),
    ("2", "pick", "noun"),
    ("2", "plenty", "other"),
    ("2", "push", "noun"),
    ("2", "round", "noun"),
    ("2", "slow", "adv"),
    ("2", "split", "noun"),
    ("2", "take", "noun"),
    ("2", "through", "adv"),
    ("2", "worst", "noun"),
    # ★6 (orig_grade == "pre1") 29 語: verb 13 語
    ("pre1", "bottle", "verb"),
    ("pre1", "coach", "verb"),
    ("pre1", "comb", "verb"),
    ("pre1", "cruise", "verb"),
    ("pre1", "grade", "verb"),
    ("pre1", "price", "verb"),
    ("pre1", "round", "verb"),
    ("pre1", "saw", "verb"),
    ("pre1", "shower", "verb"),
    ("pre1", "slice", "verb"),
    ("pre1", "stamp", "verb"),
    ("pre1", "tap", "verb"),
    ("pre1", "time", "verb"),
    # ★6 (orig_grade == "pre1") 29 語: その他 16 語
    ("pre1", "bend", "noun"),
    ("pre1", "dear", "noun"),
    ("pre1", "expert", "adj"),
    ("pre1", "fine", "adv"),
    ("pre1", "hug", "noun"),
    ("pre1", "jump", "noun"),
    ("pre1", "mix", "noun"),
    ("pre1", "plus", "noun"),
    ("pre1", "quiet", "noun"),
    ("pre1", "round", "other"),
    ("pre1", "since", "adv"),
    ("pre1", "tight", "adv"),
    ("pre1", "wait", "noun"),
    ("pre1", "win", "noun"),
    ("pre1", "worse", "noun"),
    ("pre1", "worst", "adv"),
}

# ---------------------------------------------------------------------------
# 軸③: 日本の学校基本トピック保護語彙
# ---------------------------------------------------------------------------

SCHOOL_TOPICS: dict[str, set[str]] = {
    "school_stationery": {
        "school", "teacher", "student", "class", "classroom", "classmate", "homework",
        "notebook", "pencil", "pen", "eraser", "ruler", "desk", "chair", "blackboard",
        "textbook", "dictionary", "library", "gym", "lesson", "subject", "math", "maths",
        "science", "music", "art", "history", "english", "japanese", "study", "learn",
        "test", "exam", "grade", "club", "uniform", "backpack", "bag", "crayon", "chalk",
        "scissors", "glue", "paper", "page", "book", "bookstore", "diary", "calendar",
        "elementary", "junior", "senior", "college", "university", "graduation",
        "grammar", "sentence", "pronunciation", "vocabulary", "alphabet",
    },
    "days_months_seasons": {
        "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
        "january", "february", "march", "april", "may", "june", "july", "august",
        "september", "october", "november", "december",
        "spring", "summer", "autumn", "fall", "winter", "season", "birthday", "holiday",
        "weekend", "weekday", "today", "tomorrow", "yesterday", "morning", "afternoon",
        "evening", "night", "noon", "midnight", "vacation", "festival",
    },
    "numbers_time": {
        "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
        "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
        "seventeen", "eighteen", "nineteen", "twenty", "thirty", "forty", "fifty",
        "sixty", "seventy", "eighty", "ninety", "hundred", "thousand", "million",
        "first", "second", "third", "fourth", "fifth", "clock", "watch", "hour",
        "minute", "week", "month", "year", "time", "day",
        "meter", "centimeter", "kilometer", "gram", "kilogram", "liter",
    },
    "family_people": {
        "family", "mother", "father", "mom", "dad", "parent", "parents", "sister",
        "brother", "grandfather", "grandmother", "grandpa", "grandma", "grandparent",
        "uncle", "aunt", "cousin", "baby", "child", "boy", "girl", "man", "woman",
        "friend", "neighbor", "doctor", "nurse", "cook", "chef", "farmer", "driver",
        "singer", "player", "artist", "scientist", "engineer", "musician", "pilot",
        "king", "queen", "prince", "princess", "husband", "wife", "son", "daughter",
        "foreigner", "nationality",
    },
    "body_health": {
        "body", "head", "face", "hair", "eye", "ear", "nose", "mouth", "tooth", "lip",
        "neck", "shoulder", "arm", "hand", "finger", "chest", "stomach", "back", "leg",
        "knee", "foot", "heart", "skin", "blood", "brain", "bone", "cold", "fever",
        "headache", "toothache", "cough", "medicine", "hospital", "health", "healthy",
        "sick", "tired", "sleepy", "hungry", "thirsty",
    },
    "food_drink": {
        "food", "breakfast", "lunch", "dinner", "meal", "snack", "rice", "bread",
        "egg", "meat", "beef", "pork", "chicken", "fish", "soup", "salad", "sandwich",
        "hamburger", "pizza", "pasta", "noodle", "curry", "cheese", "butter", "sugar",
        "salt", "pepper", "cake", "cookie", "chocolate", "candy", "ice cream", "yogurt",
        "fruit", "apple", "orange", "banana", "grape", "peach", "pear", "melon", "lemon",
        "cherry", "strawberry", "pineapple", "watermelon", "vegetable", "tomato", "potato",
        "carrot", "onion", "cabbage", "corn", "bean", "mushroom", "water", "milk", "tea",
        "coffee", "juice", "cola", "drink", "delicious", "sweet", "sour", "spicy", "bitter",
    },
    "animals_nature": {
        "animal", "pet", "dog", "cat", "puppy", "kitten", "bird", "chicken", "duck",
        "cow", "pig", "horse", "sheep", "goat", "rabbit", "mouse", "hamster", "monkey",
        "bear", "lion", "tiger", "elephant", "giraffe", "zebra", "panda", "koala",
        "kangaroo", "wolf", "fox", "deer", "camel", "whale", "dolphin", "shark", "turtle",
        "frog", "snake", "insect", "bug", "ant", "bee", "butterfly", "spider", "zoo",
        "nature", "sun", "moon", "star", "sky", "cloud", "rain", "snow", "wind", "storm",
        "thunder", "weather", "sunny", "rainy", "cloudy", "snowy", "windy", "rainbow",
        "tree", "flower", "grass", "leaf", "forest", "woods", "mountain", "hill", "river",
        "lake", "pond", "sea", "ocean", "beach", "island", "earth", "fire", "stone", "sand",
        "sunlight", "sunflower", "recycle", "temperature",
    },
    "colors": {
        "color", "red", "blue", "green", "yellow", "white", "black", "brown", "pink",
        "orange", "purple", "gray", "grey", "gold", "silver",
    },
    "sports_hobby": {
        "sport", "soccer", "football", "baseball", "basketball", "volleyball", "tennis",
        "badminton", "golf", "swim", "swimming", "run", "running", "ski", "skiing",
        "skate", "skating", "judo", "karate", "game", "team", "match", "race", "ball",
        "bat", "racket", "goal", "win", "lose", "practice", "hobby", "piano", "guitar",
        "violin", "drum", "song", "sing", "dance", "draw", "paint", "picture", "photo",
        "movie", "cartoon", "comic", "camera", "camp", "picnic", "fishing", "hiking",
        "shopping", "cooking", "reading", "travel", "trip", "party",
    },
    "daily_places_items": {
        "home", "house", "room", "bedroom", "bathroom", "kitchen", "garden", "yard",
        "window", "door", "wall", "floor", "roof", "bed", "sofa", "table", "lamp",
        "mirror", "clock", "tv", "phone", "computer", "internet", "radio", "umbrella",
        "glasses", "watch", "key", "wallet", "pocket", "cup", "glass", "bottle", "plate",
        "bowl", "spoon", "fork", "knife", "chopstick", "towel", "soap", "toothbrush",
        "shirt", "t-shirt", "pants", "jeans", "skirt", "dress", "coat", "jacket", "sweater",
        "hat", "cap", "shoe", "sock", "glove", "scarf", "park", "station", "airport",
        "bus", "train", "subway", "bike", "car", "taxi", "truck", "ship", "boat", "plane",
        "airplane", "shop", "store", "supermarket", "restaurant", "cafe", "bakery", "bank",
        "hospital", "museum", "temple", "shrine", "church", "castle", "bridge", "tower",
        "street", "road", "corner", "town", "city", "village", "hometown", "country",
        "world", "map", "ticket", "letter", "stamp", "gift", "present", "toy", "doll",
        "balloon", "box", "basket", "bucket", "trash", "garbage", "shower", "bath", "toilet",
        "candle", "pillow", "blanket", "curtain", "carpet",
    },
}

SCHOOL_TOPIC_BY_WORD: dict[str, str] = {}
for _cat, _words in SCHOOL_TOPICS.items():
    for _w in _words:
        if _w not in SCHOOL_TOPIC_BY_WORD:
            SCHOOL_TOPIC_BY_WORD[_w] = _cat

SCHOOL_TOPIC_BY_WORD_POS: dict[tuple[str, str], str] = {
    ("upstairs", "adv"): "daily_places_items",
    ("downstairs", "adv"): "daily_places_items",
    ("dislike", "verb"): "junior_high_basic",
    ("luckily", "adv"): "junior_high_basic",
}

# ---------------------------------------------------------------------------
# 軸⑤: R1〜R6 客観フィルタ（v3 修正②: 身近な生活複合語・ハイフン語を中学内へ収束）
# ---------------------------------------------------------------------------

R1_FUNC_WHITELIST: dict[str, int] = {
    "good morning": 0,
    "good night": 0,
    "good afternoon": 1,
    "have to": 1,
    "all right": 1,
    "each other": 1,
    "no one": 2,
    "out of": 2,
    "next to": 2,
    "a lot of": 1,
    "of course": 1,
    "at least": 2,
    "in front of": 2,
    "because of": 1,
    "instead of": 2,
    "according to": 2,
    "next door": 2,
    "used to": 4,
    "ought to": 4,
    "face to face": 4,
    "owing to": 5,
    "fed up": 5,
    "upside down": 5,
}

# v3 修正②: ★1〜★3 出現の生活複合語を ★2 基本 (idx 1) または ★3 基本 (idx 2) へ収束
R1_LIFE_COMPOUND: dict[str, int] = {
    # ★2 基本 (idx 1) 収束（※★3 出現語は max(sg_idx, 1) = ★3 基本になる）
    "high school": 1,
    "living room": 1,
    "last name": 1,
    "first name": 1,
    "bus stop": 1,
    "fast food": 1,
    "video game": 1,
    # ★3 基本 (idx 2) 収束
    "ice cream": 2,
    "first floor": 2,
    "mobile phone": 2,
    "swimming pool": 2,
    "dining room": 2,
    "post office": 2,
    "table tennis": 2,
    "fire station": 2,
    "police officer": 2,
    "police station": 2,
    "alarm clock": 2,
    "bus station": 2,
    "credit card": 2,
    "soft drink": 2,
    "board game": 2,
    "department store": 2,
    "traffic light": 2,
    "digital camera": 2,
    "text message": 2,
    "capital letter": 2,
    "primary school": 2,
    # ★4 (pre2) 出現
    "traffic jam": 4,
    "bank account": 4,
    "grocery store": 4,
    "weather forecast": 4,
    "science fiction": 4,
    "classical music": 4,
    "air conditioning": 5,
    "ice skating": 4,
    # ★5 (2) 出現
    "common sense": 4,
    "heart attack": 4,
    "remote control": 4,
    "vice president": 4,
    "exchange rate": 5,
    "question mark": 4,
    "air force": 5,
    # ★6 (pre1) 出現
    "climate change": 5,
    "global warming": 5,
    "human rights": 5,
    "prime minister": 5,
    "health care": 5,
    "native speaker": 5,
    "point of view": 5,
    "stock market": 5,
    "carbon dioxide": 5,
    "rush hour": 5,
    "junk food": 5,
    "real estate": 5,
    "first language": 5,
    "virtual reality": 5,
    "polar bear": 5,
    "last minute": 5,
    "steering wheel": 5,
}

# v3 修正②: T-shirt -> ★2 基本 (idx 1)、well-known -> ★3 基本 (idx 2)
R2_HYPHEN_WHITELIST: dict[str, int] = {
    "t-shirt": 1,
    "well-known": 2,
    "part-time": 4,
    "full-time": 4,
    "brand-new": 4,
    "old-fashioned": 5,
    "hard-working": 5,
    "up-to-date": 5,
    "long-term": 5,
    "short-term": 5,
    "high-tech": 5,
    "so-called": 5,
    "x-ray": 5,
    "self-confidence": 5,
    "self-confident": 5,
}

R3_ABBREV_EXTRA = {"pc", "cv", "dj", "id", "it", "hiv", "dna"}
R3_BRITISH_EXTRA = {
    ("crisp", "noun"),
    ("dustbin", "noun"),
    ("chemist", "noun"),
    ("cinema", "noun"),
    ("roundabout", "noun"),
    ("railway", "noun"),
    ("ground floor", "noun"),
    ("biscuit", "noun"),
    ("jumper", "noun"),
    ("rubbish", "noun"),
    ("fortnight", "noun"),
    ("motorway", "noun"),
    ("wardrobe", "noun"),
    ("timetable", "noun"),
    ("headteacher", "noun"),
    ("car park", "noun"),
    ("petrol station", "noun"),
    ("sitting room", "noun"),
    ("shop assistant", "noun"),
    ("fire brigade", "noun"),
    ("inverted commas", "noun"),
    ("public transport", "noun"),
    ("fly", "noun"),
}

R4_PROPER_NOUNS = {
    "tokyo", "olympics", "englishman", "atlantic", "christian",
    "mediterranean", "soviet", "olympia", "olympiad", "shakespearean",
}

R5_PROTECT_BOTH = {
    "rain", "work", "watch", "love", "cook", "may", "today", "tomorrow", "time",
    "water", "play", "walk", "sleep", "dream", "drink", "smile", "snow", "wind",
    "light", "sound", "color", "name", "home", "hand", "back", "book", "fish",
    "park", "shop", "show", "stop", "study", "talk", "test", "trip", "visit",
    "wait", "answer", "change", "help", "hope", "plan", "start", "use", "stay",
    "turn", "rest", "end", "need", "like", "can", "bear", "spring", "right",
    "left", "fast", "hard", "early", "late", "well", "best", "better", "much",
    "more", "most", "little", "long", "far", "near", "close", "present", "train",
    "kind", "fine", "mean", "match", "point", "place", "order", "part", "mind",
    "matter", "pass", "post", "race", "report", "return", "ring", "rule", "sense",
    "set", "share", "sign", "stand", "state", "step", "store", "support", "surprise",
    "taste", "touch", "trade", "trust", "view", "waste", "wonder", "worry", "cost",
    "cover", "damage", "deal", "demand", "design", "doubt", "excuse", "experience",
    "face", "fear", "fight", "fit", "form", "free", "guess", "harm", "heat", "host",
    "impact", "increase", "influence", "interest", "issue", "judge", "lack", "lead",
    "limit", "link", "list", "lock", "mark", "measure", "note", "notice", "object",
    "offer", "own", "pack", "paint", "pause", "pay", "plant", "practice", "praise",
    "press", "profit", "promise", "protest", "purchase", "range", "rate", "reach",
    "record", "regret", "release", "remark", "repair", "reply", "request", "rescue",
    "research", "respect", "result", "review", "reward", "risk", "roll", "rush",
    "sail", "search", "shape", "shelter", "shift", "shock", "shout", "signal",
    "smoke", "sort", "spare", "speed", "spot", "spread", "stage", "stick", "stress",
    "strike", "struggle", "suit", "supply", "suspect", "target", "tip", "track",
    "transfer", "transport", "trap", "treat", "trick", "trouble", "value", "vote",
    "wave", "witness", "orange", "cold", "second", "patient", "novel", "lie",
    "clear", "clean", "dry", "warm", "cool", "open", "shut", "cut", "hurt",
    "fall", "act", "attack", "award", "bill", "branch", "care", "check", "charge",
    "claim", "command", "comment", "concern", "conduct", "conflict", "contact",
    "contrast", "control", "copy", "count", "crash", "credit", "cross", "cure",
    "cycle", "dance", "date", "debate", "decline", "decrease", "delay", "delight",
    "deposit", "desire", "diet", "display", "dispute", "double", "draft", "dress",
    "drop", "escape", "estimate", "exchange", "exercise", "exhibit", "export",
    "favor", "feed", "figure", "file", "fill", "film", "finance", "finish", "fire",
    "flash", "flood", "flow", "focus", "fold", "force", "forecast", "frame", "freeze",
    "function", "fund", "gain", "gift", "grade", "grant", "ground", "group", "guard",
    "guide", "handle", "harvest", "hate", "heal", "hire", "honor", "hunt", "import",
    "index", "input", "insert", "insult", "interview", "iron", "jam", "joke", "journey",
    "key", "kill", "label", "labor", "land", "last", "launch", "lecture", "level",
    "license", "line", "load", "loan", "log", "look", "mail", "major", "march",
    "market", "master", "mine", "minor", "mirror", "miss", "mix", "model", "monitor",
    "motor", "mount", "move", "murder", "native", "negative", "nerve", "net", "number",
    "nurse", "oil", "opposite", "orbit", "outline", "output", "overall", "panic",
    "parade", "pardon", "partner", "past", "patch", "pattern", "peak", "permit",
    "phone", "phrase", "pick", "pile", "pilot", "pin", "pitch", "pity", "plain",
    "plot", "plug", "plus", "poison", "polish", "poll", "pool", "pop", "pose",
    "position", "positive", "power", "price", "pride", "prime", "print", "private",
    "prize", "process", "produce", "profile", "program", "progress", "project",
    "prompt", "proof", "public", "pump", "punch", "purpose", "puzzle", "quarter",
    "question", "queue", "quiet", "quit", "quote", "raise", "rank", "reason", "rebel",
    "recall", "reform", "refuse", "regard", "register", "relative", "remain", "remedy",
    "rent", "repeat", "reserve", "resident", "resolve", "resort", "retreat", "reverse",
    "revolt", "ride", "rise", "rival", "rock", "root", "rough", "round", "route",
    "row", "ruin", "rumor", "sample", "scale", "scan", "scar", "scare", "schedule",
    "scheme", "score", "screen", "screw", "script", "seal", "season", "seat", "secret",
    "secure", "seed", "select", "senior", "sentence", "separate", "service", "shade",
    "shadow", "shame", "shell", "shield", "shine", "ship", "shoot", "short", "shot",
    "shower", "side", "sight", "silence", "single", "sink", "site", "size", "sketch",
    "ski", "skip", "slice", "slide", "slight", "slip", "slope", "slow", "smell",
    "smooth", "snap", "soak", "soil", "solid", "solo", "sour", "source", "space",
    "span", "spark", "special", "spell", "sphere", "spice", "spill", "spin", "spirit",
    "spite", "split", "spoil", "sponsor", "sport", "spray", "spy", "square", "stable",
    "stack", "staff", "stain", "stake", "stamp", "standard", "star", "stare", "static",
    "station", "steady", "steam", "steep", "steer", "stem", "still", "sting", "stock",
    "storm", "straight", "strain", "strand", "strap", "stream", "stretch", "strict",
    "string", "strip", "stripe", "stroke", "structure", "stuff", "style", "subject",
    "substitute", "sum", "supply", "surface", "surge", "survey", "swallow", "swamp",
    "swap", "sweat", "sweep", "sweet", "swell", "swift", "switch", "tackle", "tag",
    "tail", "take", "tame", "tank", "tape", "task", "tax", "team", "tear", "tease",
    "tell", "temper", "tender", "tense", "term", "text", "thank", "thick", "thin",
    "thirst", "thought", "thread", "thrill", "throw", "thrust", "thunder", "ticket",
    "tide", "tidy", "tie", "tight", "tile", "tilt", "time", "tire", "title", "toast",
    "toll", "tone", "top", "torture", "toss", "total", "tough", "tour", "tow", "tower",
    "trace", "trail", "tramp", "travel", "tread", "treasure", "trek", "tremble",
    "trend", "trigger", "trim", "triple", "triumph", "troop", "trot", "true", "tuck",
    "tumble", "tune", "tunnel", "twin", "twist", "type",
    "so", "enough", "less", "worse", "high", "low", "wrong", "extra", "daily", "wide",
    "north", "south", "east", "west", "next", "sure", "alone", "straight", "forward",
    "ahead", "away", "together",
    "hurry", "upstairs", "dislike", "float", "cough",
}

R5_ACTION_NOUN_EXTRA = {
    ("swim", "noun"), ("run", "noun"), ("wash", "noun"), ("fly", "noun"),
    ("catch", "noun"), ("kick", "noun"), ("jump", "noun"), ("cry", "noun"),
    ("laugh", "noun"), ("kiss", "noun"), ("hug", "noun"), ("push", "noun"),
    ("pull", "noun"), ("hit", "noun"), ("cut", "noun"), ("bite", "noun"),
    ("burn", "noun"), ("climb", "noun"), ("dig", "noun"), ("blow", "noun"),
    ("throw", "noun"), ("win", "noun"),
    ("knock", "noun"), ("lift", "noun"), ("rub", "noun"), ("shake", "noun"),
    ("glance", "noun"), ("stare", "noun"), ("sigh", "noun"), ("scream", "noun"),
    ("whisper", "noun"), ("call", "noun"), ("dive", "noun"), ("drag", "noun"),
    ("grab", "noun"), ("grip", "noun"), ("leap", "noun"), ("nod", "noun"),
    ("pat", "noun"), ("pinch", "noun"), ("scratch", "noun"), ("slap", "noun"),
    ("slip", "noun"), ("smash", "noun"), ("snap", "noun"), ("splash", "noun"),
    ("split", "noun"), ("squeeze", "noun"), ("stab", "noun"), ("sting", "noun"),
    ("stir", "noun"), ("stroke", "noun"), ("swing", "noun"), ("tap", "noun"),
    ("twist", "noun"), ("wipe", "noun"), ("yawn", "noun"), ("chat", "noun"),
    ("crawl", "noun"), ("fade", "noun"), ("frown", "noun"), ("gasp", "noun"),
    ("grin", "noun"), ("groan", "noun"), ("growl", "noun"), ("gulp", "noun"),
    ("hop", "noun"), ("howl", "noun"), ("jog", "noun"), ("lick", "noun"),
    ("limp", "noun"), ("mumble", "noun"), ("murmur", "noun"), ("mutter", "noun"),
    ("peep", "noun"), ("poke", "noun"), ("pout", "noun"), ("puff", "noun"),
    ("shiver", "noun"), ("shrug", "noun"), ("shudder", "noun"), ("skip", "noun"),
    ("sniff", "noun"), ("snore", "noun"), ("sob", "noun"), ("spit", "noun"),
    ("stroll", "noun"), ("stumble", "noun"), ("suck", "noun"), ("swallow", "noun"),
    ("tug", "noun"), ("wink", "noun"),
}

R5_COLOR_NOUN_EXTRA = {
    ("white", "noun"), ("black", "noun"), ("blue", "noun"), ("red", "noun"),
    ("green", "noun"), ("yellow", "noun"), ("brown", "noun"), ("gray", "noun"),
    ("grey", "noun"), ("pink", "noun"), ("purple", "noun"),
}

R5_DUP_ADV_EXTRA = {
    ("about", "adv"), ("before", "adv"), ("after", "adv"), ("all", "adv"),
    ("both", "adv"), ("above", "adv"), ("behind", "adv"), ("below", "adv"),
    ("around", "adv"), ("across", "adv"), ("along", "adv"), ("besides", "adv"),
    ("ok", "adv"), ("all right", "adv"), ("inside", "adv"), ("outside", "adv"),
    ("near", "adv"), ("past", "adv"), ("round", "adv"), ("since", "adv"),
    ("through", "adv"), ("under", "adv"), ("within", "adv"), ("without", "adv"),
    ("full-time", "adv"), ("part-time", "adv"), ("half-price", "adv"),
    ("second-hand", "adv"), ("upside down", "adv"), ("on", "adv"), ("off", "adv"),
    ("over", "adv"), ("in", "adv"), ("by", "adv"), ("down", "adv"), ("up", "adv"),
    ("opposite", "adv"), ("overhead", "adv"), ("underneath", "adv"),
}

R5_DENOMINAL_VERB_EXTRA = {
    ("arm", "verb"), ("bank", "verb"), ("bar", "verb"), ("bat", "verb"),
    ("board", "verb"), ("book", "verb"), ("bottle", "verb"), ("bowl", "verb"),
    ("box", "verb"), ("bridge", "verb"), ("camp", "verb"), ("chair", "verb"),
    ("circle", "verb"), ("coast", "verb"), ("color", "verb"), ("comb", "verb"),
    ("corner", "verb"), ("eye", "verb"), ("floor", "verb"), ("hand", "verb"),
    ("head", "verb"), ("house", "verb"), ("milk", "verb"), ("nose", "verb"),
    ("pocket", "verb"), ("room", "verb"), ("school", "verb"), ("ship", "verb"),
    ("shoulder", "verb"), ("table", "verb"), ("time", "verb"), ("wall", "verb"),
    ("water", "verb"), ("barbecue", "verb"), ("bargain", "verb"), ("blanket", "verb"),
    ("bus", "verb"), ("butter", "verb"), ("button", "verb"), ("cage", "verb"),
    ("cash", "verb"), ("cement", "verb"), ("center", "verb"), ("chain", "verb"),
    ("chalk", "verb"), ("channel", "verb"), ("chart", "verb"), ("clock", "verb"),
    ("cloud", "verb"), ("club", "verb"), ("coat", "verb"), ("code", "verb"),
    ("coin", "verb"), ("collar", "verb"), ("core", "verb"), ("cork", "verb"),
    ("cream", "verb"), ("crown", "verb"), ("cup", "verb"), ("cushion", "verb"),
    ("dam", "verb"), ("dock", "verb"), ("doctor", "verb"), ("dog", "verb"),
    ("drug", "verb"), ("drum", "verb"), ("dust", "verb"), ("edge", "verb"),
    ("elbow", "verb"), ("fan", "verb"), ("father", "verb"), ("feather", "verb"),
    ("fence", "verb"), ("field", "verb"), ("finger", "verb"),
    ("flag", "verb"), ("flame", "verb"), ("flavor", "verb"), ("flower", "verb"),
    ("foam", "verb"), ("fog", "verb"), ("foil", "verb"), ("fool", "verb"),
    ("foot", "verb"), ("fork", "verb"), ("fox", "verb"), ("frost", "verb"),
    ("fruit", "verb"), ("fuel", "verb"), ("fur", "verb"), ("garage", "verb"),
    ("garden", "verb"), ("gas", "verb"), ("gear", "verb"), ("gift", "verb"),
    ("glass", "verb"), ("glue", "verb"), ("grease", "verb"), ("grill", "verb"),
    ("gun", "verb"), ("hammer", "verb"), ("harbor", "verb"), ("hat", "verb"),
    ("heap", "verb"), ("heel", "verb"), ("hinge", "verb"), ("hook", "verb"),
    ("horn", "verb"), ("hose", "verb"), ("ice", "verb"), ("ink", "verb"),
    ("jail", "verb"), ("jaw", "verb"), ("jet", "verb"), ("juice", "verb"),
    ("key", "verb"), ("knee", "verb"), ("knife", "verb"), ("knot", "verb"),
    ("lace", "verb"), ("lamp", "verb"), ("layer", "verb"), ("leaf", "verb"),
    ("leather", "verb"), ("lever", "verb"), ("litter", "verb"), ("lobby", "verb"),
    ("lodge", "verb"), ("log", "verb"), ("loop", "verb"), ("lounge", "verb"),
    ("lump", "verb"), ("machine", "verb"), ("man", "verb"), ("map", "verb"),
    ("mask", "verb"), ("mass", "verb"), ("mate", "verb"), ("medal", "verb"),
    ("menu", "verb"), ("message", "verb"), ("meter", "verb"), ("mine", "verb"),
    ("mint", "verb"), ("mirror", "verb"), ("mist", "verb"), ("model", "verb"),
    ("mold", "verb"), ("monkey", "verb"), ("mop", "verb"), ("mother", "verb"),
    ("motor", "verb"), ("mouth", "verb"), ("mud", "verb"), ("mug", "verb"),
    ("muscle", "verb"), ("nail", "verb"), ("nap", "verb"), ("neck", "verb"),
    ("needle", "verb"), ("nest", "verb"), ("net", "verb"), ("network", "verb"),
    ("nickname", "verb"), ("number", "verb"), ("nurse", "verb"), ("oil", "verb"),
    ("orbit", "verb"), ("package", "verb"), ("pad", "verb"), ("paddle", "verb"),
    ("page", "verb"), ("pair", "verb"), ("palm", "verb"), ("pan", "verb"),
    ("panel", "verb"), ("paper", "verb"), ("parachute", "verb"), ("parade", "verb"),
    ("parcel", "verb"), ("parent", "verb"), ("partner", "verb"), ("paste", "verb"),
    ("patch", "verb"), ("patent", "verb"), ("pattern", "verb"), ("paw", "verb"),
    ("peak", "verb"), ("pedal", "verb"), ("peel", "verb"), ("peg", "verb"),
    ("pen", "verb"), ("pencil", "verb"), ("pepper", "verb"), ("perfume", "verb"),
    ("pet", "verb"), ("photo", "verb"), ("phrase", "verb"), ("pickle", "verb"),
    ("picture", "verb"), ("pile", "verb"), ("pillow", "verb"), ("pilot", "verb"),
    ("pin", "verb"), ("pipe", "verb"), ("pirate", "verb"), ("pit", "verb"),
    ("plague", "verb"), ("plane", "verb"), ("plank", "verb"), ("plaster", "verb"),
    ("plate", "verb"), ("plot", "verb"), ("plow", "verb"), ("plug", "verb"),
    ("poison", "verb"), ("pole", "verb"), ("police", "verb"), ("polish", "verb"),
    ("poll", "verb"), ("pool", "verb"), ("port", "verb"), ("position", "verb"),
    ("pot", "verb"), ("powder", "verb"), ("power", "verb"), ("price", "verb"),
    ("pride", "verb"), ("prime", "verb"), ("prize", "verb"), ("probe", "verb"),
    ("profile", "verb"), ("program", "verb"), ("project", "verb"), ("prop", "verb"),
    ("pump", "verb"), ("punch", "verb"), ("puzzle", "verb"), ("quarter", "verb"),
    ("queue", "verb"), ("rack", "verb"), ("radio", "verb"), ("rail", "verb"),
    ("rake", "verb"), ("ram", "verb"), ("ramp", "verb"), ("rank", "verb"),
    ("ration", "verb"), ("rattle", "verb"), ("reel", "verb"), ("referee", "verb"),
    ("relay", "verb"), ("remedy", "verb"), ("ribbon", "verb"), ("riddle", "verb"),
    ("ridge", "verb"), ("rifle", "verb"), ("rig", "verb"), ("rim", "verb"),
    ("rinse", "verb"), ("riot", "verb"), ("rivet", "verb"), ("robe", "verb"),
    ("rock", "verb"), ("rocket", "verb"), ("roof", "verb"), ("root", "verb"),
    ("rope", "verb"), ("route", "verb"), ("row", "verb"), ("ruin", "verb"),
    ("rumor", "verb"), ("rust", "verb"), ("sack", "verb"), ("saddle", "verb"),
    ("salt", "verb"), ("sample", "verb"), ("sand", "verb"), ("sandwich", "verb"),
    ("sauce", "verb"), ("saw", "verb"), ("scale", "verb"), ("scar", "verb"),
    ("scent", "verb"), ("schedule", "verb"), ("scheme", "verb"), ("scoop", "verb"),
    ("score", "verb"), ("scout", "verb"), ("scrap", "verb"), ("screen", "verb"),
    ("screw", "verb"), ("script", "verb"), ("scroll", "verb"), ("seal", "verb"),
    ("season", "verb"), ("seat", "verb"), ("seed", "verb"), ("shade", "verb"),
    ("shadow", "verb"), ("shame", "verb"), ("shampoo", "verb"), ("shape", "verb"),
    ("shed", "verb"), ("sheet", "verb"), ("shelf", "verb"), ("shell", "verb"),
    ("shelter", "verb"), ("shield", "verb"), ("shirt", "verb"), ("shoe", "verb"),
    ("shore", "verb"), ("shovel", "verb"), ("shower", "verb"), ("shred", "verb"),
    ("shroud", "verb"), ("shutter", "verb"), ("shuttle", "verb"), ("side", "verb"),
    ("sight", "verb"), ("signal", "verb"), ("silence", "verb"), ("silver", "verb"),
    ("sin", "verb"), ("single", "verb"), ("site", "verb"), ("size", "verb"),
    ("sketch", "verb"), ("skin", "verb"),
    ("skirt", "verb"), ("slack", "verb"), ("slam", "verb"), ("slander", "verb"),
    ("slant", "verb"), ("slate", "verb"), ("slaughter", "verb"), ("slave", "verb"),
    ("sled", "verb"), ("slice", "verb"), ("sling", "verb"), ("slit", "verb"),
    ("slope", "verb"), ("slot", "verb"), ("slug", "verb"), ("slump", "verb"),
    ("smack", "verb"), ("smear", "verb"), ("smudge", "verb"), ("snack", "verb"),
    ("snag", "verb"), ("snake", "verb"), ("snare", "verb"), ("snatch", "verb"),
    ("sneak", "verb"), ("soap", "verb"), ("sock", "verb"), ("soil", "verb"),
    ("solo", "verb"), ("sort", "verb"), ("source", "verb"), ("space", "verb"),
    ("spam", "verb"), ("span", "verb"), ("spark", "verb"), ("spear", "verb"),
    ("spice", "verb"), ("spike", "verb"), ("spiral", "verb"), ("spirit", "verb"),
    ("spite", "verb"), ("sponge", "verb"), ("sponsor", "verb"), ("spoon", "verb"),
    ("sport", "verb"), ("spot", "verb"), ("spotlight", "verb"), ("spout", "verb"),
    ("spray", "verb"), ("spring", "verb"), ("sprint", "verb"), ("sprout", "verb"),
    ("spur", "verb"), ("spy", "verb"), ("square", "verb"), ("squash", "verb"),
    ("squat", "verb"), ("squeak", "verb"), ("squeeze", "verb"), ("stab", "verb"),
    ("stack", "verb"), ("staff", "verb"), ("stage", "verb"), ("stain", "verb"),
    ("stake", "verb"), ("stalk", "verb"), ("stall", "verb"), ("stamp", "verb"),
    ("star", "verb"), ("starch", "verb"), ("station", "verb"), ("steam", "verb"),
    ("steel", "verb"), ("steep", "verb"), ("stem", "verb"), ("step", "verb"),
    ("stereotype", "verb"), ("stew", "verb"), ("sticker", "verb"), ("sting", "verb"),
    ("stitch", "verb"), ("stock", "verb"), ("stomach", "verb"), ("stone", "verb"),
    ("store", "verb"), ("storm", "verb"), ("strain", "verb"), ("strand", "verb"),
    ("strap", "verb"), ("streak", "verb"), ("stream", "verb"), ("stress", "verb"),
    ("string", "verb"), ("strip", "verb"), ("stripe", "verb"), ("stroke", "verb"),
    ("structure", "verb"), ("stuff", "verb"), ("stump", "verb"), ("style", "verb"),
    ("subject", "verb"), ("sugar", "verb"), ("suit", "verb"), ("sum", "verb"),
    ("summer", "verb"), ("sun", "verb"), ("supplement", "verb"), ("surf", "verb"),
    ("surface", "verb"), ("surge", "verb"), ("swamp", "verb"), ("swap", "verb"),
    ("swarm", "verb"), ("sway", "verb"), ("sweat", "verb"), ("sweeten", "verb"),
    ("switch", "verb"),
}

R6_PSEUDO_DERIV = {
    "butter", "tower", "shoulder", "business", "corner", "dinner", "letter",
    "matter", "member", "number", "paper", "sister", "brother", "father",
    "mother", "teacher", "summer", "winter", "water", "river", "flower",
    "finger", "morning", "evening", "nothing", "something", "anything",
    "everything", "building", "feeling", "meaning", "meeting", "wedding",
    "only", "early", "family", "ugly", "friendly", "lonely", "lovely",
    "silver", "master", "center", "enter", "order", "offer", "cover", "other",
    "under", "over", "ever", "never", "after", "better", "rather", "either",
    "neither", "weather", "whether", "together", "another", "power", "answer",
    "chapter", "character", "computer", "customer", "daughter", "partner",
    "officer", "quarter", "soldier", "stranger", "theater", "wonder", "border",
    "career", "danger", "drawer", "eager", "former", "gather", "gender", "inner",
    "junior", "layer", "manner", "mayor", "mirror", "murder", "neighbor", "outer",
    "proper", "senior", "shower", "soccer", "super", "upper", "user", "witness",
    "illness", "harness", "fitness", "ceiling", "clothing", "drawing", "ending",
    "engineering", "painting", "parking", "reading", "shopping", "sitting",
    "speaking", "swimming", "teaching", "training", "waiting", "warning",
    "writing", "living", "interesting", "exciting", "boring", "amazing",
    "surprising", "missing", "willing", "following", "during", "bring", "king",
    "ring", "sing", "thing", "wing", "spring", "string", "swing", "ally",
    "apply", "belly", "bully", "chilly", "curly", "daily", "deadly", "elderly",
    "fly", "holy", "jelly", "jolly", "july", "lily", "lively", "monthly",
    "multiply", "newly", "rally", "rely", "reply", "silly", "supply", "weekly",
    "yearly", "bitter", "clever", "copper", "counter", "cucumber", "cyber",
    "deliver", "differ", "disaster", "discover", "disorder", "doctor", "dollar",
    "easter", "elder", "ember", "employer", "engineer", "fever", "fiber",
    "filter", "flatter", "foster", "freezer", "frontier", "further", "ginger",
    "glitter", "grammar", "grocer", "gutter", "hammer", "hamster", "helicopter",
    "however", "hunger", "integer", "ladder", "latter", "laughter", "lawyer",
    "leather", "lever", "liver", "lobster", "lumber", "marker", "minister",
    "monster", "newsletter", "newspaper", "october", "november", "december",
    "september", "oyster", "passenger", "pepper", "pier", "pillar", "pioneer",
    "pitcher", "plaster", "platter", "plumber", "pointer", "poster", "potter",
    "powder", "prayer", "premier", "printer", "prisoner", "producer", "prosper",
    "register", "remember", "reminder", "reporter", "robber", "roller", "rooster",
    "rubber", "ruler", "runner", "sailor", "saucer", "scatter", "scooter",
    "semester", "shatter", "shelter", "shiver", "shutter", "singer", "slender",
    "slipper", "sober", "speaker", "spider", "splinter", "stagger", "starter",
    "steamer", "sticker", "suffer", "sweater", "tanker", "teenager", "temper",
    "tender", "thunder", "tiger", "timber", "toddler", "trailer", "trainer",
    "transfer", "trigger", "trouser", "utter", "volunteer", "waiter", "wander",
    "whisper", "widower", "winner", "worker", "wrapper", "writer", "youngster",
    "zipper", "player", "driver", "farmer", "leader", "manager", "owner",
    "reader", "interviewer", "photographer", "foreigner", "beginning", "belonging",
    "blessing", "bowling", "camping", "climbing", "cooking", "crossing", "cycling",
    "dancing", "dining", "diving", "driving", "eating", "farming", "fighting",
    "fishing", "flying", "gardening", "greeting", "handwriting", "hearing",
    "heating", "hiking", "housing", "hunting", "jogging", "learning", "lighting",
    "marketing", "opening", "outing", "planning", "playing", "printing",
    "programming", "publishing", "racing", "recycling", "running", "sailing",
    "saying", "setting", "shipping", "singing", "skating", "skiing", "sleeping",
    "smoking", "spelling", "standing", "surfing", "typing", "understanding",
    "walking", "washing", "watching", "working", "darkness", "happiness",
    "kindness", "weakness", "sadness", "madness", "sickness", "awareness",
    "effectiveness", "consciousness", "willingness", "loneliness", "cleanliness",
    "readiness", "usefulness", "fairness", "freshness", "goodness", "greatness",
    "really", "usually", "quickly", "slowly", "finally", "easily", "carefully",
    "happily", "sadly", "suddenly", "directly", "actually", "certainly", "clearly",
    "completely", "especially", "exactly", "probably", "recently", "simply",
    "seriously", "immediately", "gradually", "nearly", "hardly", "mostly",
    "mainly", "merely", "rarely", "barely", "highly", "widely", "deeply",
    "closely", "briefly", "quietly", "safely", "surely", "truly", "fully",
    "badly", "gladly", "loudly", "softly", "gently", "calmly", "firmly",
    "tightly", "lightly", "slightly", "brightly", "strictly", "strongly",
    "properly", "correctly", "perfectly", "naturally", "normally", "generally",
    "typically", "basically", "obviously", "apparently", "evidently", "eventually",
    "frequently", "regularly", "constantly", "currently", "presently", "previously",
    "formerly", "initially", "originally", "ultimately", "entirely", "totally",
    "absolutely", "definitely", "positively", "negatively", "actively", "effectively",
    "efficiently", "indirectly", "personally", "socially", "locally", "globally",
    "nationally", "officially", "publicly", "privately", "legally", "illegally",
    "morally", "mentally", "physically", "emotionally", "financially", "economically",
    "politically", "culturally", "historically", "scientifically", "technically",
    "practically", "theoretically", "roughly", "approximately", "precisely",
    "accurately", "equally", "similarly", "differently", "separately",
    "independently", "mutually", "jointly", "simultaneously", "instantly",
    "rapidly", "swiftly", "steadily", "smoothly", "heavily", "sharply",
    "dramatically", "significantly", "considerably", "substantially", "enormously",
    "extremely", "incredibly", "remarkably", "surprisingly", "unexpectedly",
    "unfortunately", "fortunately", "luckily", "hopefully", "thankfully",
    "honestly", "frankly", "sincerely", "politely", "rudely", "kindly", "warmly",
    "coldly", "angrily", "anxiously", "nervously", "eagerly", "willingly",
    "reluctantly", "proudly", "bravely", "boldly", "secretly", "openly",
    "freely", "plainly", "purely", "solely", "largely", "partly", "partially",
    "fairly", "pretty", "quite", "almost", "already", "also", "always",
    "likely", "unlikely", "costly", "timely", "orderly", "scholarly",
    "including",
}

# ---------------------------------------------------------------------------
# 語形・綴り負荷（v3 修正①: 素直な複合語・カタカナ語・中学必須長語の是正）
# ---------------------------------------------------------------------------

HARD_SPELL_PATTERNS = [
    re.compile(r"dne"),
    re.compile(r"brua"),
    re.compile(r"eigh|ough|augh"),
    re.compile(r"eau"),
    re.compile(r"psy|pneu|rhy"),
    re.compile(r"eign"),
    re.compile(r"ciat|tiat"),
    re.compile(r"scio|tious|cious"),
    re.compile(r"mn$|mb$|kn|wr|gn"),
    re.compile(r"gue$|que$"),
    re.compile(r"sched|restaur|veget|chocol|comfort|temperat"),
]

# 素直な 2 語複合語として認識する接頭語
COMPOUND_PREFIXES = (
    "grand", "basket", "volley", "foot", "base", "home", "super", "news",
    "class", "book", "bed", "bath", "air", "girl", "boy", "thunder",
    "some", "any", "after", "over", "counter", "multi",
    "black", "tooth", "butter", "sun", "hair", "week", "birth", "hand",
    # v3 拡張: 中学身近な素直な 2 語結合
    "earth", "down", "up", "wheel", "play", "every", "back", "country",
    "sweet", "friend", "business",
)

# 中学基礎の超身近な 10〜11 文字 2 語複合語（★2 基本へ収束）
EASY_COMPOUND_G4 = {
    "basketball",
    "volleyball",
    "grandfather",
    "grandmother",
    "girlfriend",
}


def norm_accepts(values) -> list[str]:
    out: list[str] = []
    for v in values:
        low = str(v).strip().lower()
        if low and low not in out:
            out.append(low)
    return out


def ordered_counts(counter: Counter, keys: tuple[str, ...]) -> dict[str, int]:
    """決定論的なキー順でカウント辞書を返す。"""
    return {k: int(counter.get(k, 0)) for k in keys}


def safe_int(v: str, default: int = 9999) -> int:
    try:
        return int(v)
    except Exception:
        return default


def _merge_cefr(table: dict, key, cefr: str, c1: bool, c2: bool, thr: bool) -> None:
    prev = table.get(key)
    if prev is None or CEFR_ORD[cefr] < CEFR_ORD[prev["cefr"]]:
        table[key] = {
            "cefr": cefr,
            "c1": c1 or (prev["c1"] if prev else False),
            "c2": c2 or (prev["c2"] if prev else False),
            "thr": thr or (prev["thr"] if prev else False),
        }
    else:
        prev["c1"] = prev["c1"] or c1
        prev["c2"] = prev["c2"] or c2
        prev["thr"] = prev["thr"] or thr


def load_tier_a_overrides(words_by_id: dict[str, dict]) -> dict[str, dict]:
    """docs/app19/上位級から中学基礎への引き下げ候補一覧.md の Tier A 394 語を読み込み検証する。"""
    if not TIER_A_MD_PATH.is_file():
        raise FileNotFoundError(f"Tier A 正本が見つかりません: {TIER_A_MD_PATH}")
    text = TIER_A_MD_PATH.read_text(encoding="utf-8")
    sec_grade: str | None = None
    overrides: dict[str, dict] = {}
    raw_count = 0

    for line in text.splitlines():
        if line.startswith("### 3.1 "):
            sec_grade = "5"
        elif line.startswith("### 3.2 "):
            sec_grade = "4"
        elif line.startswith("### 3.3 "):
            sec_grade = "3"
        elif line.startswith("## 4."):
            sec_grade = None
        elif sec_grade is not None and line.startswith("| `"):
            cols = [c.strip() for c in line.strip().strip("|").split("|")]
            wid = cols[0].strip("`")
            raw_count += 1
            assert wid not in overrides, f"Tier A ID 重複: {wid}"
            assert wid in words_by_id, f"Tier A ID が words.json に未存在: {wid}"
            orig_g = words_by_id[wid].get("orig_grade") or words_by_id[wid]["grade"]
            overrides[wid] = {
                "id": wid,
                "en": cols[1],
                "pos": cols[2],
                "old_star": cols[3],
                "group": cols[4],
                "ja": cols[5],
                "rec_tier": cols[6],
                "md_reason": cols[7] if len(cols) > 7 else "",
                "target_grade": sec_grade,
                "orig_grade": orig_g,
            }

    assert raw_count == 394, f"Tier A 読込行数異常: {raw_count}"
    assert len(overrides) == 394, f"Tier A ユニーク数異常: {len(overrides)}"

    target_counts = Counter(v["target_grade"] for v in overrides.values())
    assert target_counts == {"5": 25, "4": 151, "3": 218}, f"推奨先級内訳異常: {target_counts}"

    orig_counts = Counter(v["orig_grade"] for v in overrides.values())
    assert orig_counts == {"pre2": 251, "2": 120, "pre1": 23}, f"元級内訳異常: {orig_counts}"

    return overrides


def load_external_data() -> dict:
    """リポジトリ内 tools/external/ から外部オープンデータを決定論的に読み込む。"""
    required_csvs = [
        "cefrj-1.5.csv",
        "NGSL_12_stats.csv",
        "NGSL_12_lemmatized_for_research.csv",
        "NGSL-Spoken_12_stats.csv",
        "NAWL_12_stats.csv",
        "NAWL_12_lemmatized_for_teaching.csv",
        "SUP_lemmatized.csv",
    ]
    for fname in required_csvs:
        p = EXT_DIR / fname
        if not p.is_file():
            raise FileNotFoundError(f"外部オープンデータ CSV が見つかりません: {p}")

    ngsl_lemma: dict[str, int] = {}
    with (EXT_DIR / "NGSL_12_stats.csv").open(encoding="utf-8-sig") as f:
        for i, r in enumerate(csv.DictReader(f), 1):
            w = r["Lemma"].strip().lower()
            if w:
                ngsl_lemma[w] = safe_int(r["SFI Rank"], i)

    ngsl_form: dict[str, tuple[int, str]] = {w: (rk, w) for w, rk in ngsl_lemma.items()}
    with (EXT_DIR / "NGSL_12_lemmatized_for_research.csv").open(encoding="utf-8-sig", errors="replace") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            toks = [t.strip().lower() for t in line.split(",") if t.strip()]
            if not toks:
                continue
            lemma = toks[0]
            rk = ngsl_lemma.get(lemma)
            if rk is None:
                continue
            for t in toks[1:]:
                if t not in ngsl_form or rk < ngsl_form[t][0]:
                    ngsl_form[t] = (rk, lemma)

    ngsl_s: dict[str, int] = {}
    with (EXT_DIR / "NGSL-Spoken_12_stats.csv").open(encoding="utf-8-sig") as f:
        for i, r in enumerate(csv.DictReader(f), 1):
            w = r["Lemma"].strip().lower()
            if w:
                ngsl_s[w] = safe_int(r["Rank"], i)

    nawl_lemma: dict[str, int] = {}
    with (EXT_DIR / "NAWL_12_stats.csv").open(encoding="utf-8-sig") as f:
        for i, r in enumerate(csv.DictReader(f), 1):
            w = r["Word"].strip().lower()
            if w:
                nawl_lemma[w] = safe_int(r["Rank"], i)

    nawl_form: dict[str, tuple[int, str]] = {w: (rk, w) for w, rk in nawl_lemma.items()}
    with (EXT_DIR / "NAWL_12_lemmatized_for_teaching.csv").open(encoding="utf-8-sig", errors="replace") as f:
        for line in f:
            toks = [t.strip().lower() for t in line.strip().split(",") if t.strip()]
            if not toks:
                continue
            lemma = toks[0]
            rk = nawl_lemma.get(lemma)
            if rk is None:
                continue
            for t in toks[1:]:
                if t not in nawl_form or rk < nawl_form[t][0]:
                    nawl_form[t] = (rk, lemma)

    sup: set[str] = set()
    with (EXT_DIR / "SUP_lemmatized.csv").open(encoding="utf-8-sig") as f:
        for line in f:
            for tok in line.strip().split(","):
                t = tok.strip().lower()
                if t:
                    sup.add(t)

    # CEFR-J 1.5 原表（大文字小文字完全一致キーを優先突合）
    cefr_by_ep_exact: dict[tuple[str, str], dict] = {}
    cefr_by_en_exact: dict[str, dict] = {}
    cefr_by_ep: dict[tuple[str, str], dict] = {}
    cefr_by_en: dict[str, dict] = {}
    with (EXT_DIR / "cefrj-1.5.csv").open(encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            hw = r["headword"].strip()
            op = r["pos"].strip()
            if op not in CEFRJ_POS_MAP:
                continue
            mpos = CEFRJ_POS_MAP[op]
            cefr = r["CEFR"].strip()
            c1 = bool(r["CoreInventory 1"].strip())
            c2 = bool(r["CoreInventory 2"].strip())
            thr = bool(r["Threshold"].strip())
            parts = ["doctor"] if hw == "doctor/Dr./Dr" else [p.strip() for p in hw.split("/") if p.strip()]
            for p in parts:
                pl = p.lower()
                _merge_cefr(cefr_by_ep_exact, (p, mpos), cefr, c1, c2, thr)
                _merge_cefr(cefr_by_en_exact, p, cefr, c1, c2, thr)
                _merge_cefr(cefr_by_ep, (pl, mpos), cefr, c1, c2, thr)
                _merge_cefr(cefr_by_en, pl, cefr, c1, c2, thr)

    # wordfreq Zipf スナップショット（標準ライブラリ完結用）
    zipf_table: dict[str, float] = {}
    zipf_csv = EXT_DIR / "wordfreq_zipf_en.csv"
    if zipf_csv.is_file():
        with zipf_csv.open(encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                w = r["word"].strip().lower()
                if w:
                    zipf_table[w] = round(float(r["zipf"]), 2)
    elif _wordfreq is None:
        raise FileNotFoundError(
            f"wordfreq パッケージ未導入かつスナップショット欠落: {zipf_csv}"
        )

    # 旧 cur720
    cur720: set[tuple[str, str]] = set()
    for grp in [
        words_lower.EIKEN_5, words_lower.EIKEN_4, words_lower.EIKEN_3,
        words_upper.EIKEN_PRE2, words_upper.EIKEN_2, words_upper.EIKEN_PRE1,
    ]:
        for item in grp:
            cur720.add((item[0].lower(), item[1]))

    basic_to_g5 = set(BASIC_TO_G5) | set(BASIC_MULTI_TO_G5)

    return {
        "ngsl_lemma": ngsl_lemma,
        "ngsl_form": ngsl_form,
        "ngsl_s": ngsl_s,
        "nawl_lemma": nawl_lemma,
        "nawl_form": nawl_form,
        "sup": sup,
        "cefr_by_ep_exact": cefr_by_ep_exact,
        "cefr_by_en_exact": cefr_by_en_exact,
        "cefr_by_ep": cefr_by_ep,
        "cefr_by_en": cefr_by_en,
        "zipf_table": zipf_table,
        "cur720": cur720,
        "basic_to_g5": basic_to_g5,
    }


def lookup_zipf(low: str, zipf_table: dict[str, float]) -> float:
    if low in zipf_table:
        return zipf_table[low]
    if _wordfreq is not None:
        return round(float(_wordfreq.zipf_frequency(low, "en")), 2)
    raise KeyError(f"wordfreq_zipf_en.csv に未登録の語です: {low}")


def estimate_syllables(word: str) -> int:
    """英単語の概算音節数を返す。"""
    w = re.sub(r"[^a-z]", "", word.lower())
    if len(w) <= 3:
        return 1
    w = re.sub(r"(?:[^laeiouy]es|ed|[^laeiouy]e)$", "", w)
    w = re.sub(r"^y", "", w)
    groups = re.findall(r"[aeiouy]{1,2}", w)
    return max(1, len(groups))


def calc_spelling_min_grade(
    en: str,
    pos: str,
    subpos: str,
    zipf: float,
    ngsl_rank: int | None,
    in_basic_to_g5: bool,
    school_topic: str | None,
    in_cur720: bool,
) -> tuple[int, float]:
    """単一語の語形・綴り負荷から最低書き取り級 (0..5) と負荷スコアを客観算出する（v3 修正①）。"""
    low = en.lower()
    L = len(en)
    syll = estimate_syllables(low)

    hard_hits = sum(1 for pat in HARD_SPELL_PATTERNS if pat.search(low))
    is_compound = L >= 8 and any(low.startswith(p) and len(low) - len(p) >= 3 for p in COMPOUND_PREFIXES)
    # Internet は一般生活語のため大文字ペナルティ対象から除外
    is_cap_non_cal = (
        en[0].isupper()
        and en != "I"
        and low not in SCHOOL_TOPICS["days_months_seasons"]
        and low not in {"tv", "ok", "internet"}
    )

    load = (
        float(L)
        + 0.45 * max(0, syll - 2)
        + 1.2 * hard_hits
        + (0.8 if is_compound else 0.0)
        + (1.5 if is_cap_non_cal else 0.0)
    )

    if L <= 5:
        if hard_hits == 0:
            return 0, round(load, 2)
        if in_basic_to_g5 or (ngsl_rank is not None and ngsl_rank <= 600) or zipf >= 4.8:
            return 0, round(load, 2)
        return 1, round(load, 2)

    if pos in ("other", "verb", "adv") and L <= 7 and hard_hits == 0:
        if (
            (ngsl_rank is not None and ngsl_rank <= 500)
            or (in_basic_to_g5 and L <= 6)
            or (subpos in ("conj", "prep", "pron") and zipf >= 5.5)
        ):
            return 0, round(load, 2)

    if L <= 7 and load < 8.5:
        return 1, round(load, 2)

    if L == 8:
        if is_cap_non_cal:
            return 3, round(load, 2)
        # v3 修正①: 学校基本トピックの素直な 8 文字複合語 (airplane, hometown 等) は ★2 基本へ
        if is_compound and hard_hits == 0:
            if school_topic is not None:
                return 1, round(load, 2)
            return 2, round(load, 2)
        if hard_hits >= 1 or load >= 9.6:
            return 2, round(load, 2)
        if (
            (ngsl_rank is not None and ngsl_rank <= 1000)
            or zipf >= 4.75
            or (in_cur720 and zipf >= 4.0)
            or (school_topic is not None and zipf >= 4.20)
        ):
            return 1, round(load, 2)
        return 2, round(load, 2)

    if L == 9:
        if hard_hits >= 1 and ngsl_rank is None and zipf < 3.6:
            return 4, round(load, 2)
        if load >= 11.2 and (ngsl_rank is None or ngsl_rank > 1500):
            return 3, round(load, 2)
        return 2, round(load, 2)

    if L == 10:
        # v3 修正①: 中学最基礎複合語 -> ★2 基本、素直な複合語・学校トピック・中学必須語 -> ★3 基本
        if low in EASY_COMPOUND_G4:
            return 1, round(load, 2)
        if is_compound and hard_hits == 0:
            return 2, round(load, 2)
        if school_topic is not None or in_cur720:
            return 2, round(load, 2)
        if pos in ("adj", "verb", "adv", "other") and (ngsl_rank is not None and ngsl_rank <= 1500):
            return 2, round(load, 2)
        if pos == "noun" and ((ngsl_rank is not None and ngsl_rank <= 1400) or zipf >= 5.0):
            return 2, round(load, 2)
        return 3, round(load, 2)

    if L == 11:
        # v3 修正①: grandfather/grandmother -> ★2 基本、素直な 11 文字複合語・cur720・temperature -> ★3 基本
        if low in EASY_COMPOUND_G4:
            return 1, round(load, 2)
        if is_compound and hard_hits == 0:
            return 2, round(load, 2)
        if in_cur720 or low == "temperature":
            return 2, round(load, 2)
        if not is_compound and (ngsl_rank is not None and ngsl_rank <= 500) and zipf >= 5.0:
            return 2, round(load, 2)
        if ngsl_rank is None and zipf < 3.85 and school_topic is None:
            return 4, round(load, 2)
        return 3, round(load, 2)

    if L == 12:
        # v3 修正①: 中学必須の 12 文字語 (conversation, introduction, disappointed 等) -> ★3 基本
        if hard_hits == 0 and (
            (ngsl_rank is not None and ngsl_rank <= 1250)
            or (pos == "adj" and ngsl_rank is not None and ngsl_rank <= 2000 and zipf >= 4.30)
        ):
            return 2, round(load, 2)
        if ngsl_rank is None and zipf < 3.85:
            return 5, round(load, 2)
        if (ngsl_rank is not None and ngsl_rank <= 1200) or zipf >= 4.6:
            return 3, round(load, 2)
        return 4, round(load, 2)

    if L >= 13:
        # v3 修正①: 超高頻度の中学必須 13 文字語 (international 等) -> ★3 基本
        if hard_hits == 0 and ngsl_rank is not None and ngsl_rank <= 1000 and zipf >= 5.0:
            return 2, round(load, 2)
        if (ngsl_rank is not None and ngsl_rank <= 2500) or zipf >= 3.50 or school_topic is not None:
            return 4, round(load, 2)
        return 5, round(load, 2)

    return 2, round(load, 2)


def find_regular_deriv_stem(
    en_low: str,
    pos: str,
    earliest_grade_by_en: dict[str, int],
    cur_g_idx: int,
) -> str | None:
    """語幹が同級または下位級に実在する規則派生語 (-ly / -ing / -er / -ness) か判定する。"""
    if " " in en_low or "-" in en_low or len(en_low) < 5:
        return None
    if en_low in R6_PSEUDO_DERIV:
        return None

    cands: list[str] = []
    if en_low.endswith("ness") and pos == "noun" and len(en_low) >= 7:
        base = en_low[:-4]
        cands.append(base)
        if base.endswith("i"):
            cands.append(base[:-1] + "y")
    elif en_low.endswith("ly") and pos == "adv" and len(en_low) >= 5:
        base = en_low[:-2]
        cands.append(base)
        if base.endswith("i"):
            cands.append(base[:-1] + "y")
        if base.endswith("l"):
            cands.append(base + "e")
        cands.append(base + "e")
        if en_low.endswith("ally"):
            cands.append(en_low[:-4] + "ic")
    elif en_low.endswith("er") and pos == "noun" and len(en_low) >= 5:
        base = en_low[:-2]
        cands.append(base)
        cands.append(base + "e")
        if len(base) >= 3 and base[-1] == base[-2]:
            cands.append(base[:-1])
        if base.endswith("i"):
            cands.append(base[:-1] + "y")
    elif en_low.endswith("ing") and pos in ("noun", "adj") and len(en_low) >= 6:
        base = en_low[:-3]
        cands.append(base)
        cands.append(base + "e")
        if len(base) >= 3 and base[-1] == base[-2]:
            cands.append(base[:-1])

    for st in cands:
        if len(st) >= 3 and st in earliest_grade_by_en and earliest_grade_by_en[st] <= cur_g_idx:
            return st
    return None


# ---------------------------------------------------------------------------
# 本体: v3 再編成エンジン
# ---------------------------------------------------------------------------


def load_input(in_dir: Path) -> tuple[dict, list[dict], dict]:
    master = json.loads((in_dir / "words.json").read_text(encoding="utf-8"))
    words = [dict(w) for w in master["words"]]
    mig_path = in_dir / "word_id_migration.json"
    if not mig_path.is_file():
        raise FileNotFoundError(f"word_id_migration.json が見つかりません: {mig_path}")
    migration = json.loads(mig_path.read_text(encoding="utf-8"))
    return master, words, migration


def reorganize_v3(words: list[dict], migration: dict) -> dict:
    """全 7,787 語に対し v3 複数級共有の判定・コース展開・整列・衝突解消を行う。"""
    assert len(words) == 7787, f"入力語数が 7787 ではありません: {len(words)}"
    words_by_id = {w["id"]: w for w in words}
    assert len(words_by_id) == 7787, "入力 words.json に ID 重複があります"

    ext = load_external_data()
    tier_a_overrides = load_tier_a_overrides(words_by_id)

    # 初回 Phase 13 時点の級 (orig_grade) を確定（冪等性の要）
    orig_grade_by_id: dict[str, str] = {}
    for w in words:
        orig_grade_by_id[w["id"]] = str(w.get("orig_grade") or w["grade"])

    # 上位級維持の G2 副次転用 58 語を orig_grade 基準で解決
    upper_conv_ids: set[str] = set()
    matched_conv_specs: set[tuple[str, str, str]] = set()
    for w in words:
        wid = w["id"]
        spec_key = (orig_grade_by_id[wid], w["en"].lower(), w["pos"])
        if spec_key in UPPER_SECONDARY_CONVERSION_SPEC:
            upper_conv_ids.add(wid)
            matched_conv_specs.add(spec_key)
    assert len(UPPER_SECONDARY_CONVERSION_SPEC) == 58
    assert len(upper_conv_ids) == 58, (
        f"副次転用ヒット数異常: {len(upper_conv_ids)} (欠落={UPPER_SECONDARY_CONVERSION_SPEC - matched_conv_specs})"
    )
    assert not (upper_conv_ids & set(tier_a_overrides)), "Tier A と副次転用 58 語が重複"

    # NGSL 遮断 19 語の実在検証
    assert len(NGSL_FORM_BLOCK_IDS) == 19
    for wid in NGSL_FORM_BLOCK_IDS:
        assert wid in words_by_id, f"NGSL 遮断 ID が未存在: {wid}"

    # Tier A 引き下げ後の source_grade 決定と 6 級固有語数検証
    source_grade_by_id: dict[str, str] = {}
    for w in words:
        wid = w["id"]
        source_grade_by_id[wid] = (
            tier_a_overrides[wid]["target_grade"] if wid in tier_a_overrides else orig_grade_by_id[wid]
        )

    source_counts = Counter(source_grade_by_id.values())
    expected_source_counts = {"5": 700, "4": 579, "3": 965, "pre2": 894, "2": 1850, "pre1": 2799}
    assert source_counts == expected_source_counts, f"固有語数不一致: {source_counts} != {expected_source_counts}"

    # R5・R6 参照用インデックス（source_grade 基準）
    earliest_grade_by_en: dict[str, int] = {}
    entries_by_spell: dict[str, list[dict]] = defaultdict(list)
    for w in words:
        wid = w["id"]
        low = w["en"].lower()
        sg = source_grade_by_id[wid]
        g_idx = GRADE_TO_IDX[sg]
        if low not in earliest_grade_by_en or g_idx < earliest_grade_by_en[low]:
            earliest_grade_by_en[low] = g_idx
        skey = "March_month" if (w["en"] == "March" and sg == "5") else low
        entries_by_spell[skey].append(w)

    primary_entry_id: dict[str, str] = {}
    pos_pri = {"other": 0, "verb": 1, "adj": 2, "noun": 3, "adv": 4}
    for skey, grp in entries_by_spell.items():
        if len(grp) == 1:
            primary_entry_id[skey] = grp[0]["id"]
            continue
        best = min(
            grp,
            key=lambda x: (
                1 if (
                    x["id"] in upper_conv_ids
                    or (x["en"].lower(), x["pos"]) in R5_ACTION_NOUN_EXTRA
                    or (x["en"].lower(), x["pos"]) in R5_COLOR_NOUN_EXTRA
                    or (x["en"].lower(), x["pos"]) in R5_DUP_ADV_EXTRA
                ) else 0,
                GRADE_TO_IDX[source_grade_by_id[x["id"]]],
                0 if (x["en"].lower(), x["pos"]) in ext["cur720"] else 1,
                pos_pri.get(x["pos"], 5),
                x["id"],
            ),
        )
        primary_entry_id[skey] = best["id"]

    # 各語の 5 軸スコア・core_grade 判定
    evaluated: dict[str, dict] = {}
    for w in words:
        wid = w["id"]
        en = w["en"]
        low = en.lower()
        pos = w["pos"]
        subpos = w.get("subpos") or pos
        # 訳語衝突マップ適用（冪等）
        ja = JA_COLLISION_OVERRIDES.get(wid, w["ja"])
        orig_sg = orig_grade_by_id[wid]
        sg = source_grade_by_id[wid]
        sg_idx = GRADE_TO_IDX[sg]

        # 軸①: CEFR-J（大小文字完全一致優先）
        ci = (
            ext["cefr_by_ep_exact"].get((en, pos))
            or ext["cefr_by_ep"].get((low, pos))
            or ext["cefr_by_en_exact"].get(en)
            or ext["cefr_by_en"].get(low)
        )
        cefr = ci["cefr"] if ci else None
        core_inv = bool(ci and (ci["c1"] or ci["c2"]))
        threshold = bool(ci and ci["thr"])
        in_cur720 = (low, pos) in ext["cur720"]
        in_basic_to_g5 = low in ext["basic_to_g5"]

        # 軸②: NGSL 1.2（19 語の form 引き当て遮断）+ NAWL 1.2 + SUP
        ngsl_lemma_rank = ext["ngsl_lemma"].get(low)
        raw_ngsl_form_info = ext["ngsl_form"].get(low)
        ngsl_form_blocked = False
        if ngsl_lemma_rank is not None:
            ngsl_rank = ngsl_lemma_rank
            ngsl_match_type = "lemma"
        elif raw_ngsl_form_info is not None:
            if wid in NGSL_FORM_BLOCK_IDS:
                ngsl_rank = None
                ngsl_match_type = None
                ngsl_form_blocked = True
            else:
                ngsl_rank = raw_ngsl_form_info[0]
                ngsl_match_type = "form"
        else:
            ngsl_rank = None
            ngsl_match_type = None

        nawl_lemma_rank = ext["nawl_lemma"].get(low)
        nawl_form_info = ext["nawl_form"].get(low)
        if nawl_lemma_rank is not None:
            nawl_rank = nawl_lemma_rank
            nawl_match_type = "lemma"
        elif nawl_form_info is not None:
            nawl_rank = nawl_form_info[0]
            nawl_match_type = "form"
        else:
            nawl_rank = None
            nawl_match_type = None
        in_sup = low in ext["sup"]

        # 軸③: NGSL-S + 学校基本トピック保護
        ngsl_s_rank = ext["ngsl_s"].get(low)
        school_topic = SCHOOL_TOPIC_BY_WORD_POS.get((low, pos)) or SCHOOL_TOPIC_BY_WORD.get(low)

        # 軸④: wordfreq Zipf
        zipf = lookup_zipf(low, ext["zipf_table"])

        # 5 軸統合スコア (utility_score)
        u = 0.0
        if ngsl_rank is not None:
            is_lem = (ngsl_match_type == "lemma")
            if ngsl_rank <= 500:
                u += 36.0 if is_lem else 30.0
            elif ngsl_rank <= 1000:
                u += 30.0 if is_lem else 24.0
            elif ngsl_rank <= 1600:
                u += 24.0 if is_lem else 19.0
            elif ngsl_rank <= 2200:
                u += 18.0 if is_lem else 14.0
            else:
                u += 13.0 if is_lem else 10.0
        if nawl_rank is not None:
            if nawl_rank <= 300:
                u += 20.0
            elif nawl_rank <= 650:
                u += 15.0
            else:
                u += 11.0
        if in_sup:
            u += 24.0
        if ngsl_s_rank is not None:
            u += 14.0 if ngsl_s_rank <= 300 else 10.0
        if school_topic is not None:
            u += 22.0
        if core_inv:
            u += 8.0
        if threshold:
            u += 6.0
        if in_cur720:
            u += 16.0
        if in_basic_to_g5:
            u += 12.0
        u += max(0.0, min(33.0, (zipf - 2.5) * 10.0))
        if subpos in ("pron", "prep", "conj", "aux", "num"):
            u += 6.0
        elif pos == "verb":
            u += 3.0
        elif pos == "adj":
            u += 2.0
        elif pos == "adv":
            u += 1.0
        utility_score = round(u, 2)

        # 軸⑤: R1〜R6 客観フィルタ
        filter_rule: str | None = None
        r_min_grade: int | None = None
        core_grade_idx: int | None = None
        orth_load = float(len(en))
        spelling_g: int | None = None
        utility_g: int | None = None

        if wid in FORCE_PURE_EXTRA_IDS:
            filter_rule = "override:pure_extra"
            core_grade_idx = None
        elif wid in FORCE_CORE_GRADE_BY_ID:
            filter_rule = "override:core_protected"
            core_grade_idx = GRADE_TO_IDX[FORCE_CORE_GRADE_BY_ID[wid]]
            _, orth_load = calc_spelling_min_grade(
                en, pos, subpos, zipf, ngsl_rank, in_basic_to_g5, school_topic, in_cur720
            )
        elif wid in upper_conv_ids:
            filter_rule = "R5_upper_secondary_conversion"
            core_grade_idx = None
        elif low in R4_PROPER_NOUNS:
            filter_rule = "R4:proper_noun"
            core_grade_idx = None
        elif (low, pos) in R3_BRITISH_EXTRA or "（英）" in ja or "（略" in ja or (low in R3_ABBREV_EXTRA and en.isupper()):
            filter_rule = "R3:br_abbrev_force_extra"
            core_grade_idx = None
        elif " " in en:
            if low in R1_FUNC_WHITELIST:
                if (low, pos) in R5_DUP_ADV_EXTRA:
                    filter_rule = "R5:dup_adv"
                    core_grade_idx = None
                else:
                    r_min_grade = R1_FUNC_WHITELIST[low]
                    filter_rule = "R1:func_protected"
            elif low in R1_LIFE_COMPOUND:
                r_min_grade = R1_LIFE_COMPOUND[low]
                filter_rule = "R1:life_compound"
            else:
                filter_rule = "R1:multi_word"
                core_grade_idx = None
        elif "-" in en:
            if low in R2_HYPHEN_WHITELIST and (low, pos) not in R5_DUP_ADV_EXTRA:
                r_min_grade = R2_HYPHEN_WHITELIST[low]
                filter_rule = "R2:hyphen_protected"
            else:
                filter_rule = "R2:hyphen"
                core_grade_idx = None

        if filter_rule is None:
            skey = "March_month" if (en == "March" and sg == "5") else low
            grp = entries_by_spell[skey]
            if len(grp) > 1 and primary_entry_id[skey] != wid:
                if (low, pos) in R5_ACTION_NOUN_EXTRA:
                    filter_rule = "R5:action_noun"
                    core_grade_idx = None
                elif (low, pos) in R5_COLOR_NOUN_EXTRA:
                    filter_rule = "R5:color_noun"
                    core_grade_idx = None
                elif (low, pos) in R5_DUP_ADV_EXTRA:
                    filter_rule = "R5:dup_adv"
                    core_grade_idx = None
                elif (low, pos) in R5_DENOMINAL_VERB_EXTRA and not in_cur720:
                    filter_rule = "R5:denominal_verb"
                    core_grade_idx = None
                elif low not in R5_PROTECT_BOTH and not in_cur720 and sg_idx >= 2:
                    if (pos == "adv" and zipf < 4.50) or (pos in ("noun", "verb") and zipf < 4.30):
                        filter_rule = "R5:secondary_pos"
                        core_grade_idx = None

        if filter_rule is None:
            deriv_stem = find_regular_deriv_stem(low, pos, earliest_grade_by_en, sg_idx)
            if deriv_stem is not None:
                is_protected_deriv = (
                    in_cur720
                    or school_topic is not None
                    or in_basic_to_g5
                    or ngsl_s_rank is not None
                    or (ngsl_lemma_rank is not None and ngsl_lemma_rank <= 1800)
                    or zipf >= 4.30
                )
                if not is_protected_deriv:
                    filter_rule = "R6:regular_deriv"
                    core_grade_idx = None

        # 5 軸スコア＋語形負荷による core_grade 算出
        if filter_rule in (None, "R1:func_protected", "R1:life_compound", "R2:hyphen_protected"):
            if r_min_grade is not None:
                spelling_g = r_min_grade
                utility_g = r_min_grade
                core_grade_idx = max(sg_idx, r_min_grade)
            else:
                spelling_g, orth_load = calc_spelling_min_grade(
                    en, pos, subpos, zipf, ngsl_rank, in_basic_to_g5, school_topic, in_cur720
                )

                if sg_idx <= 1:
                    is_worthy = (
                        utility_score >= 20.0
                        or in_cur720
                        or school_topic is not None
                        or ngsl_rank is not None
                        or in_sup
                        or core_inv
                        or threshold
                        or zipf >= 3.45
                    )
                elif sg_idx == 2:
                    is_worthy = (
                        utility_score >= 27.0
                        or in_cur720
                        or school_topic is not None
                        or ngsl_rank is not None
                        or nawl_rank is not None
                        or ((core_inv or threshold) and zipf >= 3.20)
                        or zipf >= 4.00
                    )
                elif sg_idx == 3:
                    is_worthy = (
                        utility_score >= 30.0
                        or in_cur720
                        or school_topic is not None
                        or ngsl_rank is not None
                        or nawl_rank is not None
                        or ((core_inv or threshold) and zipf >= 3.90)
                    )
                elif sg_idx == 4:
                    is_worthy = (
                        utility_score >= 33.0
                        or in_cur720
                        or school_topic is not None
                        or ngsl_rank is not None
                        or nawl_rank is not None
                        or ((core_inv or threshold) and zipf >= 4.10)
                    )
                else:
                    is_worthy = (
                        in_cur720
                        or (ngsl_rank is not None and (ngsl_match_type == "lemma" or zipf >= 3.90))
                        or (nawl_rank is not None and zipf >= 3.50)
                        or utility_score >= 36.0
                        or ((core_inv or threshold) and zipf >= 4.15)
                    )

                if not is_worthy:
                    core_grade_idx = None
                else:
                    if (
                        utility_score >= 48.0
                        or in_basic_to_g5
                        or (in_cur720 and sg_idx == 0)
                        or (school_topic is not None and zipf >= 3.70)
                        or zipf >= 4.70
                        or (sg_idx == 0 and zipf >= 4.15)
                    ):
                        utility_g = 0
                    elif (
                        utility_score >= 38.0
                        or school_topic is not None
                        or (in_cur720 and sg_idx == 1)
                        or zipf >= 4.25
                        or (sg_idx <= 1 and zipf >= 3.75)
                    ):
                        utility_g = 1
                    elif (
                        utility_score >= 30.0
                        or (in_cur720 and sg_idx == 2)
                        or zipf >= 3.85
                        or (sg_idx <= 2 and zipf >= 3.55)
                    ):
                        utility_g = 2
                    elif utility_score >= 25.0 or (in_cur720 and sg_idx == 3) or zipf >= 3.55:
                        utility_g = 3
                    elif utility_score >= 20.0 or (in_cur720 and sg_idx == 4) or zipf >= 3.30:
                        utility_g = 4
                    else:
                        utility_g = 5

                    # v3 修正③: ★1〜★3 出現語で発信頻度が低すぎる語 (utility_g >= 4) は
                    # 上位級へ吹き飛ばさず当級の純発展 (core_grade=None) に留める
                    if sg_idx <= 2 and utility_g >= 4:
                        core_grade_idx = None
                        filter_rule = "v3:low_utility_stay_extra"
                    else:
                        raw_g = max(sg_idx, spelling_g, utility_g)
                        core_grade_idx = None if raw_g > 5 else raw_g

        # march:noun 衝突絶対防止（★1 March は ★5 へ送らない）
        if en == "March" and pos == "noun" and sg == "5" and core_grade_idx == 4:
            core_grade_idx = 1

        core_grade = IDX_TO_GRADE[core_grade_idx] if core_grade_idx is not None else None
        accepts = norm_accepts(w.get("accepts", [en]))
        if low not in accepts:
            accepts.insert(0, low)

        evaluated[wid] = {
            "id": wid,
            "orig_grade": orig_sg,
            "source_grade": sg,
            "core_grade": core_grade,
            "pos": pos,
            "subpos": subpos,
            "ja": ja,
            "en": en,
            "accepts": accepts,
            "ipa": w.get("ipa", ""),
            "example_en": w.get("example_en", ""),
            "example_ja": w.get("example_ja", ""),
            "utility_score": utility_score,
            "orth_load": orth_load,
            "zipf": zipf,
            "in_basic_to_g5": in_basic_to_g5,
            "in_cur720": in_cur720,
            "cefr": cefr,
            "ngsl_rank": ngsl_rank,
            "ngsl_form_blocked": ngsl_form_blocked,
            "filter_rule": filter_rule,
            "spelling_g": spelling_g,
            "utility_g": utility_g,
        }

    # 厳格アサーション（v2/v3 必須条件）
    for wid in NGSL_FORM_BLOCK_IDS:
        assert evaluated[wid]["ngsl_form_blocked"] is True, f"NGSL 未遮断: {wid}"
        assert evaluated[wid]["ngsl_rank"] is None, f"NGSL rank 残存: {wid}"
    assert evaluated["e5:march:noun"]["cefr"] == "A1"
    assert evaluated["e2:march:noun"]["cefr"] == "B1"
    assert evaluated["ep2:haven:noun"]["core_grade"] is None
    assert evaluated["ep1:means:noun"]["core_grade"] == "pre1"

    # ------------------------------------------------------------------
    # コース展開（1 配置 or 2 配置）
    # ------------------------------------------------------------------
    course_core_items: dict[str, list[dict]] = defaultdict(list)
    course_extra_items: dict[str, list[dict]] = defaultdict(list)
    for item in evaluated.values():
        sg = item["source_grade"]
        cg = item["core_grade"]
        if cg == sg:
            course_core_items[sg].append(item)
        elif cg is not None:
            course_extra_items[sg].append(item)
            course_core_items[cg].append(item)
        else:
            course_extra_items[sg].append(item)

    # ------------------------------------------------------------------
    # 級内ソート・パート採番（案 A: 端数許容）
    # ------------------------------------------------------------------
    def core_sort_key(item: dict, grade: str) -> tuple:
        en = item["en"]
        is_multi = (" " in en) or ("-" in en)
        # 覚えやすさ・重要度順: 短く重要度が高い語を前半、長語・複合語を後半へ
        score = (
            item["utility_score"]
            - 4.8 * item["orth_load"]
            - (35.0 if is_multi else 0.0)
            + (6.0 if item["source_grade"] == grade else 0.0)
            + (12.0 if (grade == "5" and item["in_basic_to_g5"] and len(en) <= 4) else 0.0)
        )
        return (-round(score, 4), item["orth_load"], len(en), -item["zipf"], item["id"])

    def extra_sort_key(item: dict) -> tuple:
        cg = item["core_grade"]
        cg_rank = GRADE_TO_IDX[cg] if cg is not None else 99
        return (cg_rank, -item["utility_score"], item["orth_load"], item["id"])

    placements_by_id: dict[str, list[dict]] = defaultdict(list)
    grade_summaries: list[dict] = []
    cum_unique = 0

    for grade_key, prefix, filename, label in GRADES:
        own_count = source_counts[grade_key]
        cum_unique += own_count

        core_sorted = sorted(course_core_items[grade_key], key=lambda x: core_sort_key(x, grade_key))
        extra_sorted = sorted(course_extra_items[grade_key], key=extra_sort_key)

        core_parts = math.ceil(len(core_sorted) / PART_SIZE) if core_sorted else 0
        extra_parts = math.ceil(len(extra_sorted) / PART_SIZE) if extra_sorted else 0
        total_parts = core_parts + extra_parts

        out_words: list[dict] = []
        for idx, item in enumerate(core_sorted):
            part_no = idx // PART_SIZE + 1
            out_words.append(
                {
                    "id": item["id"],
                    "grade": grade_key,
                    "pos": item["pos"],
                    "subpos": item["subpos"],
                    "part": part_no,
                    "tier": "core",
                    "ja": item["ja"],
                    "en": item["en"],
                    "accepts": list(item["accepts"]),
                    "ipa": item["ipa"],
                    "example_en": item["example_en"],
                    "example_ja": item["example_ja"],
                }
            )
            placements_by_id[item["id"]].append({"grade": grade_key, "tier": "core", "part": part_no})

        for idx, item in enumerate(extra_sorted):
            part_no = core_parts + idx // PART_SIZE + 1
            out_words.append(
                {
                    "id": item["id"],
                    "grade": grade_key,
                    "pos": item["pos"],
                    "subpos": item["subpos"],
                    "part": part_no,
                    "tier": "extra",
                    "ja": item["ja"],
                    "en": item["en"],
                    "accepts": list(item["accepts"]),
                    "ipa": item["ipa"],
                    "example_en": item["example_en"],
                    "example_ja": item["example_ja"],
                }
            )
            placements_by_id[item["id"]].append({"grade": grade_key, "tier": "extra", "part": part_no})

        part_sizes = [0] * total_parts
        for w in out_words:
            part_sizes[w["part"] - 1] += 1

        inflow_count = sum(1 for item in core_sorted if item["source_grade"] != grade_key)

        grade_summaries.append(
            {
                "grade": grade_key,
                "prefix": prefix,
                "file": filename,
                "label": label,
                "total": len(out_words),
                "parts": total_parts,
                "partSizes": part_sizes,
                "posCounts": ordered_counts(Counter(w["pos"] for w in out_words), POS_KEYS),
                "subposCounts": ordered_counts(Counter(w["subpos"] for w in out_words), SUBPOS_KEYS),
                "coreCount": len(core_sorted),
                "coreParts": core_parts,
                "extraCount": len(extra_sorted),
                "extraParts": extra_parts,
                "inflowCount": inflow_count,
                "uniqueSourceCount": own_count,
                "uniqueCumulative": cum_unique,
                "words": out_words,
            }
        )

    # ------------------------------------------------------------------
    # 展開後の衝突チェック（同一級内 id / (en.lower(), pos) / (pos, ja)）
    # ------------------------------------------------------------------
    id_dups: list[dict] = []
    en_pos_dups: list[dict] = []
    ja_dups: list[dict] = []

    for gs in grade_summaries:
        g = gs["grade"]
        ws = gs["words"]
        c_id = Counter(w["id"] for w in ws)
        for wid, cnt in sorted(c_id.items()):
            if cnt > 1:
                id_dups.append({"grade": g, "id": wid, "count": cnt})
        by_ep: dict[tuple[str, str], list[dict]] = defaultdict(list)
        by_ja: dict[tuple[str, str], list[dict]] = defaultdict(list)
        for w in ws:
            by_ep[(w["en"].lower(), w["pos"])].append(w)
            by_ja[(w["pos"], w["ja"])].append(w)
        for (en_l, p), grp in sorted(by_ep.items()):
            if len(grp) > 1:
                en_pos_dups.append({"grade": g, "en": en_l, "pos": p, "ids": [x["id"] for x in grp]})
        for (p, j), grp in sorted(by_ja.items()):
            if len(grp) > 1:
                ja_dups.append({
                    "grade": g,
                    "pos": p,
                    "ja": j,
                    "items": [{"id": x["id"], "en": x["en"], "tier": x["tier"]} for x in grp],
                })

    # ------------------------------------------------------------------
    # ユニーク語マスタ (words.json) & sharedPlacements / relocatedPlacements 構築
    # ------------------------------------------------------------------
    shared_placements: dict[str, list[list]] = {}
    relocated_placements: dict[str, list[list]] = {}

    master_words: list[dict] = []
    # source_grade 昇順、同一 source_grade 内は配置順で決定論的整列
    for wid, item in sorted(
        evaluated.items(),
        key=lambda kv: (
            GRADE_TO_IDX[kv[1]["source_grade"]],
            0 if kv[1]["core_grade"] == kv[1]["source_grade"] else 1,
            placements_by_id[kv[0]][0]["part"],
            kv[0],
        ),
    ):
        pl = sorted(placements_by_id[wid], key=lambda x: GRADE_TO_IDX[x["grade"]])
        assert 1 <= len(pl) <= 2, f"配置数異常: {wid} -> {pl}"
        if len(pl) == 2:
            assert pl[0]["tier"] == "extra" and pl[1]["tier"] == "core", f"2配置のtier異常: {wid} -> {pl}"
            assert GRADE_TO_IDX[pl[0]["grade"]] < GRADE_TO_IDX[pl[1]["grade"]]
            shared_placements[wid] = [[p["grade"], p["tier"], p["part"]] for p in pl]
        else:
            prefix = wid.split(":")[0]
            if PREFIX_TO_GRADE.get(prefix) != pl[0]["grade"]:
                relocated_placements[wid] = [[pl[0]["grade"], pl[0]["tier"], pl[0]["part"]]]

        # 代表配置: core 優先（複数配置なら core 側、単一配置ならその配置）
        rep = next((p for p in pl if p["tier"] == "core"), pl[0])

        master_words.append(
            {
                "id": wid,
                "grade": item["source_grade"],
                "pos": item["pos"],
                "subpos": item["subpos"],
                "part": rep["part"],
                "tier": rep["tier"],
                "ja": item["ja"],
                "en": item["en"],
                "accepts": list(item["accepts"]),
                "ipa": item["ipa"],
                "example_en": item["example_en"],
                "example_ja": item["example_ja"],
                "orig_grade": item["orig_grade"],
                "source_grade": item["source_grade"],
                "core_grade": item["core_grade"],
                "placements": pl,
            }
        )

    shared_placements = dict(sorted(shared_placements.items()))
    relocated_placements = dict(sorted(relocated_placements.items()))

    return {
        "master_words": master_words,
        "grade_summaries": grade_summaries,
        "evaluated": evaluated,
        "shared_placements": shared_placements,
        "relocated_placements": relocated_placements,
        "id_dups": id_dups,
        "en_pos_dups": en_pos_dups,
        "ja_dups": ja_dups,
        "migration": migration,
    }


def build_audit(res: dict) -> dict:
    master_words = res["master_words"]
    grade_summaries = res["grade_summaries"]
    evaluated = res["evaluated"]
    migration = res["migration"]
    id_dups = res["id_dups"]
    en_pos_dups = res["en_pos_dups"]
    ja_dups = res["ja_dups"]
    shared_placements = res["shared_placements"]
    relocated_placements = res["relocated_placements"]

    errors: list[str] = []
    if id_dups:
        errors.append(f"同一級内に ID 重複があります: {len(id_dups)}件")
    if en_pos_dups:
        errors.append(f"同一級内に同スペル・同品詞重複があります: {len(en_pos_dups)}件")
    if ja_dups:
        errors.append(f"同一級内に訳語衝突が残っています: {len(ja_dups)}件 -> {ja_dups[:5]}")

    # migration 整合チェック
    final_id_set = {w["id"] for w in master_words}
    map_obj = migration.get("map", {})
    removed = migration.get("removed", [])
    missing_values = [k for k, v in map_obj.items() if v not in final_id_set]
    self_loops = [k for k, v in map_obj.items() if k == v]
    chains = [k for k, v in map_obj.items() if v in map_obj]
    old_in_output = [k for k in map_obj if k in final_id_set]
    removed_in_output = [r for r in removed if r in final_id_set]

    if migration.get("version") != 1:
        errors.append(f"migration version が 1 ではありません: {migration.get('version')}")
    if len(map_obj) != 230:
        errors.append(f"migration map 件数が 230 ではありません: {len(map_obj)}")
    if len(removed) != 14:
        errors.append(f"migration removed 件数が 14 ではありません: {len(removed)}")
    if missing_values:
        errors.append(f"migration map の new_id が未存在: {len(missing_values)}件")
    if old_in_output:
        errors.append(f"migration map の旧IDが出力に存在: {len(old_in_output)}件")
    if self_loops:
        errors.append(f"migration map に自己ループ: {len(self_loops)}件")
    if chains:
        errors.append(f"migration map に連鎖: {len(chains)}件")
    if removed_in_output:
        errors.append(f"除外語が出力に存在: {len(removed_in_output)}件")

    # パート・tier 分離チェック
    grade_audit = []
    for gs in grade_summaries:
        g = gs["grade"]
        core_words = [w for w in gs["words"] if w["tier"] == "core"]
        extra_words = [w for w in gs["words"] if w["tier"] == "extra"]
        if len(core_words) != gs["coreCount"]:
            errors.append(f"[{g}] core 語数不一致")
        if len(extra_words) != gs["extraCount"]:
            errors.append(f"[{g}] extra 語数不一致")
        if any(not (1 <= w["part"] <= gs["coreParts"]) for w in core_words):
            errors.append(f"[{g}] core が coreParts 外")
        if any(not (gs["coreParts"] < w["part"] <= gs["parts"]) for w in extra_words):
            errors.append(f"[{g}] extra が extra パート外")

        grade_audit.append(
            {
                "grade": g,
                "star": GRADE_TO_STAR[g],
                "uniqueSourceCount": gs["uniqueSourceCount"],
                "uniqueCumulative": gs["uniqueCumulative"],
                "coreCount": gs["coreCount"],
                "inflowCount": gs["inflowCount"],
                "coreParts": gs["coreParts"],
                "extraCount": gs["extraCount"],
                "extraParts": gs["extraParts"],
                "total": gs["total"],
                "parts": gs["parts"],
                "partSizes": gs["partSizes"],
            }
        )

    # ジャンプ幅分布 (+0..+5, None)
    jump_dist: dict[str, int] = {f"+{k}": 0 for k in range(6)}
    jump_dist["None"] = 0
    for item in evaluated.values():
        if item["core_grade"] is None:
            jump_dist["None"] += 1
        else:
            d = GRADE_TO_IDX[item["core_grade"]] - GRADE_TO_IDX[item["source_grade"]]
            jump_dist[f"+{d}"] += 1

    # v3 代表語サンプル
    sample_en_list = [
        "Internet", "airplane", "hometown", "basketball", "volleyball",
        "grandfather", "grandmother", "girlfriend",
        "T-shirt", "living room", "last name", "high school",
        "mobile phone", "swimming pool", "dining room", "dictionary",
        "environment", "restaurant", "strawberry", "supermarket",
        "apron", "vase", "tights", "swimsuit",
        "pronunciation", "advertisement", "psychologist", "nationality",
    ]
    by_en_first: dict[str, dict] = {}
    for w in master_words:
        by_en_first.setdefault(w["en"].lower(), w)
    v3_samples = []
    for en in sample_en_list:
        w = by_en_first.get(en.lower())
        if w:
            v3_samples.append(
                {
                    "id": w["id"],
                    "en": w["en"],
                    "pos": w["pos"],
                    "source_grade": w["source_grade"],
                    "core_grade": w["core_grade"],
                    "placements": w["placements"],
                }
            )
    for wid in ("ep2:haven:noun", "ep1:means:noun"):
        w = next(x for x in master_words if x["id"] == wid)
        v3_samples.append(
            {
                "id": w["id"],
                "en": w["en"],
                "pos": w["pos"],
                "source_grade": w["source_grade"],
                "core_grade": w["core_grade"],
                "placements": w["placements"],
            }
        )

    # ★1 Part 1〜3 サンプル
    g5 = next(gs for gs in grade_summaries if gs["grade"] == "5")
    sample_parts = {}
    for p in (1, 2, 3):
        sample_parts[f"part{p}"] = [
            {"id": w["id"], "en": w["en"], "pos": w["pos"], "ja": w["ja"], "tier": w["tier"]}
            for w in g5["words"]
            if w["part"] == p
        ]

    unique_core = sum(1 for w in master_words if w["core_grade"] is not None)
    unique_extra_only = sum(1 for w in master_words if w["core_grade"] is None)
    placement_core = sum(gs["coreCount"] for gs in grade_summaries)
    placement_extra = sum(gs["extraCount"] for gs in grade_summaries)
    placement_total = sum(gs["total"] for gs in grade_summaries)

    ja_override_log = [
        {
            "id": wid,
            "en": evaluated[wid]["en"],
            "pos": evaluated[wid]["pos"],
            "ja": ja,
        }
        for wid, ja in sorted(JA_COLLISION_OVERRIDES.items())
        if wid in evaluated
    ]

    return {
        "version": 3,
        "ok": len(errors) == 0,
        "errorCount": len(errors),
        "errors": errors,
        "exactJaCollisions": len(ja_dups),
        "enPosCollisions": len(en_pos_dups),
        "idDuplicatesInGrade": len(id_dups),
        "uniqueTotal": len(master_words),
        "placementTotal": placement_total,
        "sharedCount": len(shared_placements),
        "relocatedCount": len(relocated_placements),
        "uniqueTierCounts": {"core": unique_core, "extraOnly": unique_extra_only},
        "placementTierCounts": {"core": placement_core, "extra": placement_extra},
        "jumpDistribution": jump_dist,
        "jaCollisionOverrides": ja_override_log,
        "summary": {
            "totalWords": len(master_words),
            "uniqueTotal": len(master_words),
            "placementTotal": placement_total,
            "sharedCount": len(shared_placements),
            "relocatedCount": len(relocated_placements),
            "tierCounts": {"core": unique_core, "extra": unique_extra_only},
            "uniqueTierCounts": {"core": unique_core, "extraOnly": unique_extra_only},
            "placementTierCounts": {"core": placement_core, "extra": placement_extra},
            "exactJaCollisions": len(ja_dups),
            "enPosCollisions": len(en_pos_dups),
            "idDuplicatesInGrade": len(id_dups),
            "mapCount": len(map_obj),
            "removedCount": len(removed),
            "mapMissingValues": len(missing_values),
            "mapSelfLoops": len(self_loops),
            "mapChains": len(chains),
            "removedStillInOutput": len(removed_in_output),
        },
        "grades": grade_audit,
        "v3Samples": v3_samples,
        "tierSample": {"5": sample_parts},
    }


def run_pipeline(in_dir: Path, out_dir: Path) -> dict:
    master, words, migration = load_input(in_dir)
    res = reorganize_v3(words, migration)
    master_words = res["master_words"]
    grade_summaries = res["grade_summaries"]
    shared_placements = res["shared_placements"]
    relocated_placements = res["relocated_placements"]

    unique_pos_counts = ordered_counts(Counter(w["pos"] for w in master_words), POS_KEYS)
    unique_subpos_counts = ordered_counts(Counter(w["subpos"] for w in master_words), SUBPOS_KEYS)
    unique_core = sum(1 for w in master_words if w["core_grade"] is not None)
    unique_extra_only = sum(1 for w in master_words if w["core_grade"] is None)
    placement_core = sum(gs["coreCount"] for gs in grade_summaries)
    placement_extra = sum(gs["extraCount"] for gs in grade_summaries)
    placement_total = sum(gs["total"] for gs in grade_summaries)

    tier_counts = {"core": unique_core, "extra": unique_extra_only}
    unique_tier_counts = {"core": unique_core, "extraOnly": unique_extra_only}
    placement_tier_counts = {"core": placement_core, "extra": placement_extra}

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
                "uniqueSourceCount": gs["uniqueSourceCount"],
                "uniqueCumulative": gs["uniqueCumulative"],
            }
        )

    credit = master.get(
        "credit",
        "CEFR-J Wordlist / Vocabulary Profile Version 1.5 (Tono Laboratory, TUFS)",
    )

    out_dir.mkdir(parents=True, exist_ok=True)

    # 級別 JSON (6 本)
    for gs in grade_summaries:
        grade_obj = {
            "version": 3,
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
            "uniqueSourceCount": gs["uniqueSourceCount"],
            "uniqueCumulative": gs["uniqueCumulative"],
            "words": gs["words"],
        }
        (out_dir / gs["file"]).write_text(
            json.dumps(grade_obj, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
            newline="\n",
        )

    # words.json（ユニーク 7,787 語マスタ）
    words_obj = {
        "version": 3,
        "credit": credit,
        "total": len(master_words),
        "uniqueTotal": len(master_words),
        "placementTotal": placement_total,
        "sharedCount": len(shared_placements),
        "relocatedCount": len(relocated_placements),
        "posCounts": unique_pos_counts,
        "subposCounts": unique_subpos_counts,
        "tierCounts": tier_counts,
        "uniqueTierCounts": unique_tier_counts,
        "placementTierCounts": placement_tier_counts,
        "grades": manifest_grades,
        "words": master_words,
    }
    (out_dir / "words.json").write_text(
        json.dumps(words_obj, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )

    # manifest.json
    manifest_obj = {
        "version": 3,
        "total": len(master_words),
        "uniqueTotal": len(master_words),
        "placementTotal": placement_total,
        "tierCounts": tier_counts,
        "uniqueTierCounts": unique_tier_counts,
        "placementTierCounts": placement_tier_counts,
        "posCounts": unique_pos_counts,
        "subposCounts": unique_subpos_counts,
        "grades": manifest_grades,
        "sharedPlacements": shared_placements,
        "relocatedPlacements": relocated_placements,
    }
    (out_dir / "manifest.json").write_text(
        json.dumps(manifest_obj, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )

    # word_id_migration.json は無改変維持（別ディレクトリ出力時のみそのままコピー）
    if in_dir.resolve() != out_dir.resolve():
        raw_mig = (in_dir / "word_id_migration.json").read_bytes()
        (out_dir / "word_id_migration.json").write_bytes(raw_mig)

    # audit_report.json
    audit = build_audit(res)
    (out_dir / "audit_report.json").write_text(
        json.dumps(audit, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )

    return audit


# ---------------------------------------------------------------------------
# 統合検証 (--verify)
# ---------------------------------------------------------------------------


def verify_outputs(out_dir: Path, audit: dict) -> tuple[bool, list[str]]:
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
        if not (out_dir / name).is_file():
            errors.append(f"出力ファイル欠落: {name}")
    if errors:
        return False, errors

    words_obj = json.loads((out_dir / "words.json").read_text(encoding="utf-8"))
    manifest = json.loads((out_dir / "manifest.json").read_text(encoding="utf-8"))
    mig = json.loads((out_dir / "word_id_migration.json").read_text(encoding="utf-8"))
    report = json.loads((out_dir / "audit_report.json").read_text(encoding="utf-8"))

    words = words_obj["words"]
    if words_obj.get("version") != 3 or manifest.get("version") != 3:
        errors.append("version が 3 ではありません")
    if len(words) != 7787 or words_obj.get("uniqueTotal") != 7787 or manifest.get("uniqueTotal") != 7787:
        errors.append(f"uniqueTotal が 7787 ではありません: {len(words)}")
    if manifest.get("total") != 7787:
        errors.append(f"manifest.total が 7787 ではありません: {manifest.get('total')}")

    # 6 級 JSON の実態から配置マップを再構築し manifest と 100% 突合
    observed_placements: dict[str, list[list]] = defaultdict(list)
    total_placement_count = 0
    total_core_placements = 0
    total_extra_placements = 0
    expected_cum = {"5": 700, "4": 1279, "3": 2244, "pre2": 3138, "2": 4988, "pre1": 7787}

    for g in manifest["grades"]:
        gkey = g["grade"]
        gfile = json.loads((out_dir / g["file"]).read_text(encoding="utf-8"))
        if gfile.get("version") != 3:
            errors.append(f"[{gkey}] version != 3")
        for f in (
            "total", "parts", "partSizes", "coreCount", "coreParts",
            "extraCount", "extraParts", "uniqueSourceCount", "uniqueCumulative",
        ):
            if gfile.get(f) != g.get(f):
                errors.append(f"[{gkey}] manifest と級別 JSON の {f} 不一致")
        if g.get("uniqueCumulative") != expected_cum[gkey]:
            errors.append(f"[{gkey}] uniqueCumulative 不一致: {g.get('uniqueCumulative')} != {expected_cum[gkey]}")

        gwords = gfile["words"]
        total_placement_count += len(gwords)
        seen_id = set()
        seen_ep = set()
        seen_ja = set()
        pc = Counter()

        for w in gwords:
            wid = w["id"]
            if wid in seen_id:
                errors.append(f"[{gkey}] ID 重複: {wid}")
            seen_id.add(wid)
            ep = (w["en"].lower(), w["pos"])
            if ep in seen_ep:
                errors.append(f"[{gkey}] 同スペル・同品詞重複: {ep}")
            seen_ep.add(ep)
            jk = (w["pos"], w["ja"])
            if jk in seen_ja:
                errors.append(f"[{gkey}] 訳語衝突: {jk}")
            seen_ja.add(jk)

            pc[w["part"]] += 1
            if w["tier"] == "core":
                total_core_placements += 1
                if not (1 <= w["part"] <= g["coreParts"]):
                    errors.append(f"[{gkey}] core の part 範囲外: {wid}")
            elif w["tier"] == "extra":
                total_extra_placements += 1
                if not (g["coreParts"] < w["part"] <= g["parts"]):
                    errors.append(f"[{gkey}] extra の part 範囲外: {wid}")
            else:
                errors.append(f"[{gkey}] 不正 tier: {wid}")
            observed_placements[wid].append([gkey, w["tier"], w["part"]])

        # パート語数チェック（core 最終パートと extra 最終パートのみ端数許容）
        for p in range(1, g["parts"] + 1):
            cnt = pc[p]
            if p in (g["coreParts"], g["parts"]):
                if not (1 <= cnt <= PART_SIZE):
                    errors.append(f"[{gkey}] 端数パート P{p} の語数不正: {cnt}")
            else:
                if cnt != PART_SIZE:
                    errors.append(f"[{gkey}] 通常パート P{p} が 20 語ではありません: {cnt}")

    if manifest.get("placementTotal") != total_placement_count:
        errors.append("manifest.placementTotal 不一致")
    if manifest.get("placementTierCounts") != {"core": total_core_placements, "extra": total_extra_placements}:
        errors.append("manifest.placementTierCounts 不一致")

    # sharedPlacements / relocatedPlacements の完全一致検証
    exp_shared: dict[str, list[list]] = {}
    exp_relocated: dict[str, list[list]] = {}
    for wid, pl in sorted(observed_placements.items()):
        if len(pl) == 2:
            if not (pl[0][1] == "extra" and pl[1][1] == "core"):
                errors.append(f"2配置の tier 不正: {wid} -> {pl}")
            exp_shared[wid] = pl
        elif len(pl) == 1:
            prefix = wid.split(":")[0]
            if PREFIX_TO_GRADE.get(prefix) != pl[0][0]:
                exp_relocated[wid] = pl
        else:
            errors.append(f"配置数が 1〜2 以外: {wid} -> {pl}")

    if manifest.get("sharedPlacements") != exp_shared:
        errors.append("manifest.sharedPlacements が実態と不一致")
    if manifest.get("relocatedPlacements") != exp_relocated:
        errors.append("manifest.relocatedPlacements が実態と不一致")

    # v3 代表語チェック
    by_id = {w["id"]: w for w in words}
    by_en = {}
    for w in words:
        by_en.setdefault(w["en"].lower(), []).append(w)

    def check_core_grade(en_or_id: str, expected_cg: str | None, by_word_id: bool = False) -> None:
        if by_word_id:
            w = by_id.get(en_or_id)
            if w is None:
                errors.append(f"代表語 ID 未存在: {en_or_id}")
                return
            if w["core_grade"] != expected_cg:
                errors.append(f"代表語 {en_or_id} の core_grade={w['core_grade']} (期待: {expected_cg})")
            return
        ws = by_en.get(en_or_id.lower(), [])
        if not ws:
            errors.append(f"代表語未存在: {en_or_id}")
            return
        if not any(w["core_grade"] == expected_cg for w in ws):
            errors.append(
                f"代表語 {en_or_id} の core_grade={[w['core_grade'] for w in ws]} (期待: {expected_cg})"
            )

    for en in [
        "Internet", "airplane", "hometown", "basketball", "volleyball",
        "grandfather", "grandmother", "girlfriend",
        "T-shirt", "living room", "last name", "high school",
    ]:
        check_core_grade(en, "4")

    for en in [
        "grandparent", "supermarket", "dictionary", "restaurant", "strawberry",
        "elementary", "everywhere", "conversation", "centimeter", "environment",
        "communicate", "impossible", "international", "introduction", "disappointed",
        "traditional", "comfortable", "convenient", "earthquake", "blackboard",
        "graduation", "friendship", "toothbrush", "wheelchair", "playground",
        "sunglasses", "sunlight", "surprising", "temperature", "vocabulary",
        "mobile phone", "swimming pool", "dining room", "post office", "table tennis",
        "fire station", "police officer", "police station", "alarm clock", "bus station",
        "credit card", "soft drink", "board game", "well-known", "department store",
        "traffic light", "digital camera", "text message", "capital letter",
        "primary school", "ice cream", "first floor",
        "first name", "bus stop", "fast food", "video game",
    ]:
        check_core_grade(en, "3")
    check_core_grade("ep2:downstairs:adv", "3", by_word_id=True)

    for en in [
        "apron", "vase", "pea", "handbag", "cupboard", "lemonade", "lunchtime",
        "spaceship", "surname", "cafeteria", "headphone", "fisherman", "adjective",
        "tights", "armchair", "swimsuit",
    ]:
        check_core_grade(en, None)
    check_core_grade("e3:comb:noun", None, by_word_id=True)
    check_core_grade("ep2:haven:noun", None, by_word_id=True)
    check_core_grade("ep1:means:noun", "pre1", by_word_id=True)

    # migration 検証
    out_ids = set(by_id.keys())
    if mig.get("version") != 1 or len(mig.get("map", {})) != 230 or len(mig.get("removed", [])) != 14:
        errors.append("word_id_migration.json のバージョンまたは件数が不正")
    for old_id, new_id in mig.get("map", {}).items():
        if old_id in out_ids or new_id not in out_ids or old_id == new_id or new_id in mig["map"]:
            errors.append(f"migration 不整合: {old_id} -> {new_id}")
    for r in mig.get("removed", []):
        if r in out_ids:
            errors.append(f"removed ID が残存: {r}")

    if report.get("ok") is not True or report.get("errorCount") != 0 or audit.get("ok") is not True:
        errors.append("audit_report が ok ではありません")

    return len(errors) == 0, errors


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="app19 v3 語彙再編成パイプライン")
    parser.add_argument("--in-dir", default=str(DEFAULT_IN_DIR), help="入力ディレクトリ (既定: site-src/app19/data)")
    parser.add_argument("--out-dir", default=str(DEFAULT_OUT_DIR), help="出力ディレクトリ (既定: site-src/app19/data)")
    parser.add_argument("--verify", action="store_true", help="出力後の統合検証を実行")
    args = parser.parse_args(argv)

    in_dir = Path(args.in_dir)
    out_dir = Path(args.out_dir)

    audit = run_pipeline(in_dir, out_dir)

    print(f"out: {out_dir}")
    print(
        "uniqueTotal=%d placementTotal=%d shared=%d relocated=%d"
        % (
            audit["uniqueTotal"],
            audit["placementTotal"],
            audit["sharedCount"],
            audit["relocatedCount"],
        )
    )
    print(
        "uniqueTierCounts: core=%d extraOnly=%d | placementTierCounts: core=%d extra=%d"
        % (
            audit["uniqueTierCounts"]["core"],
            audit["uniqueTierCounts"]["extraOnly"],
            audit["placementTierCounts"]["core"],
            audit["placementTierCounts"]["extra"],
        )
    )
    for g in audit["grades"]:
        print(
            "grade %-4s own=%-4d core=%-4d (inflow=%-3d, %2dP) extra=%-4d (%2dP) total=%-4d (%2dP) cum=%d"
            % (
                g["grade"],
                g["uniqueSourceCount"],
                g["coreCount"],
                g["inflowCount"],
                g["coreParts"],
                g["extraCount"],
                g["extraParts"],
                g["total"],
                g["parts"],
                g["uniqueCumulative"],
            )
        )
    print("jumps:", audit["jumpDistribution"])
    print(
        "collisions: ja=%d enPos=%d idDup=%d | audit.ok=%s errorCount=%d"
        % (
            audit["exactJaCollisions"],
            audit["enPosCollisions"],
            audit["idDuplicatesInGrade"],
            audit["ok"],
            audit["errorCount"],
        )
    )
    for e in audit["errors"]:
        print("  !", e)

    print("--- sample grade 5 part1 ---")
    for w in audit["tierSample"]["5"]["part1"]:
        print("  %s | %s | %s" % (w["en"], w["pos"], w["ja"]))

    if audit["errorCount"] > 0:
        return 1

    if args.verify:
        ok, errs = verify_outputs(out_dir, audit)
        if not ok:
            print("VERIFY FAILED:")
            for e in errs:
                print("  -", e)
            return 1
        print("VERIFY OK")

    return 0


if __name__ == "__main__":
    sys.exit(main())
