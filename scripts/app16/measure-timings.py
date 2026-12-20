#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
app16「学問小話」の実 MP3 から Gemini の音声理解（マルチモーダル）で文境界・文内キーワードの
実発話時刻を取得し、generate-tts.py が検出した実測無音ポーズ（20ms 精度）と照合・キャリブレーションして
実測タイムラインを JSON へ保存する。--episode で対象エピソードを切り替える（既定 kierkegaard）。

    python scripts/app16/measure-timings.py                # キルケゴール全 30 ステップを計測して更新
    python scripts/app16/measure-timings.py --episode quantum  # 量子力学全 25 ステップを計測して更新
    python scripts/app16/measure-timings.py --force        # キャッシュを無視して Gemini へ再問い合わせ
    python scripts/app16/measure-timings.py --step kg1-text1
    python scripts/app16/measure-timings.py --workers 2
    python scripts/app16/measure-timings.py --model gemini-3.5-flash-lite

出力（既定 kierkegaard）:
  - docs/app16-scripts/02-kierkegaard-timings.json （新規: 文別 + キーワード別の実測 ms / p_slot）
  - docs/app16-scripts/02-kierkegaard-pauses.json  （既存スキーマ互換のまま sentences を実音声と整合へ更新）
出力（--episode quantum）:
  - docs/app16-scripts/01-quantum-timings.json
  - docs/app16-scripts/01-quantum-pauses.json

注意:
  - API キーは generate-tts.py と同じく環境変数 GEMINI_API_KEY（Windows は HKCU\\Environment も参照）。
    キー値は絶対に出力しない。
  - 既存の MP3 は一切再生成・上書きしない。
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import importlib.util
import io
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from typing import Dict, List, Optional, Tuple


def _load_generator():
    """ハイフンを含む generate-tts.py をモジュールとして読み込む。"""
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "generate-tts.py")
    spec = importlib.util.spec_from_file_location("app16_generate_tts", path)
    if spec is None or spec.loader is None:
        raise RuntimeError("generate-tts.py を読み込めません: " + path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


G = _load_generator()

ROOT = G.ROOT
AUDIO_DIR = G.AUDIO_DIR
PAUSES_PATH = G.PAUSES_PATH
TIMINGS_PATH = G.TIMINGS_PATH
CACHE_PATH = os.path.join(
    ROOT, "scripts", "app16", ".cache", "02-kierkegaard-gemini-timings.json"
)

DEFAULT_MODEL = "gemini-3.5-flash-lite"
PROMPT_VERSION = "v1"
MAX_RETRIES = 4
REQUEST_TIMEOUT_SEC = 180

# 実測無音ポーズへのキャリブレーション（Gemini 境界 vs ポーズ）
CAL_SIGMA_MS = 520.0
CAL_LEN_PENALTY = 1.2
CAL_LEN_CAP_MS = 1200.0
CAL_SHORT_MS = 280
CAL_SHORT_PENALTY = 0.9
CAL_KEYWORD_TRUST_MS = 600.0  # Gemini キーワード時刻とモデル推定の乖離がこれ以内ならブレンド

# 注目キーワード（要件指定の語句。文中にない場合は引用符の違いを正規化して照合する）
KIERKEGAARD_KEYWORDS: Dict[str, List[str]] = {
    "kg1-text1": ["自己自身に関係する関係", "関係が自己自身に関係する"],
    "kg1-text2": ["総合"],
    "kg1-text3": ["消極的統一", "積極的な第三者"],
    "kg1-text4": ["派生的な、措定された関係"],
    "kg1-hook": ["数式か呪文", "自分とは何か", "なぜ人は苦しむのか", "橋をかけながら"],
    "kg2-substance": ["宝石のように", "石ころや鉛筆のように", "モノ"],
    "kg2-synthesis": [
        "時間的なものと永遠的なもの",
        "無限",
        "有限",
        "自由",
        "必然",
        "引き合い続ける『関係』",
    ],
    "kg2-negative": ["消極的統一", "時計の歯車", "まだ『自分』は生まれていない"],
    "kg2-mirror": [
        "積極的な第三者",
        "テスト",
        "理想",
        "現実",
        "一段目の『関係』",
        "もう一歩後ろから",
        "いま自分はすごく悔しがっているな",
        "他人の目ばかり",
    ],
    "kg2-positive": ["動かないモノではなく", "見つめ直し", "働き", "積極的な第三者"],
    "kg3-posited": ["みずから自分を措定したか", "他者によって措定されたか", "措定する"],
    "kg3-derived": [
        "この体も",
        "生まれた時代も",
        "いまここに存在している",
        "すでに与えられています",
        "派生的な、措定された関係",
    ],
    "kg3-deduction": [
        "みずから自分を措定していたならば",
        "ひとつの形しかありえなかった",
        "自己自身であろうとしない",
        "絶望して自己自身であろうとする",
        "これは、どういうことでしょうか",
    ],
    "kg3-author": [
        "小説の『作者』",
        "気に入らなくても",
        "設定を書き直すか、原稿を閉じて",
        "与えられた設定に逆らって",
        "作者と主人公が同じ",
    ],
    "kg3-two-axes": [
        "登場人物",
        "生まれた時代",
        "この体",
        "最初の舞台設定",
        "与えられた土台",
        "ふたつに分かれます",
        "こんな役から降りてしまいたい",
        "作者の書いた設定",
        "土台に逆らって",
    ],
    "kg4-concept": ["落ち込んだり", "気分", "ただの感情ではありません", "バランスの崩れ"],
    "kg4-unable-to-die": [
        "死に至る病",
        "体の病気",
        "命が終われば",
        "しかしキルケゴールはこう書きました",
        "死ぬことができない",
        "最後の希望であるはずの死さえも",
        "自分自身を削り続けても終わらない病",
    ],
    "kg4-weakness": [
        "絶望して自己自身であろうとしない",
        "弱さの絶望",
        "自分の弱さや限界を見るのがつらくて",
        "こんな自分なんて消えてしまいたい",
        "もっと優秀な誰かにすり替われたら",
        "別の誰かへ逃げようとするねじれ",
    ],
    "kg4-defiance": [
        "絶望して自己自身であろうとする",
        "反抗の絶望",
        "誰にも頼らず",
        "完璧な自分",
        "心の奥は硬くこわばっていきます",
        "同じひとつのねじれの裏表",
    ],
    "kg5-question": [
        "そんなに自分と戦って",
        "絶望なんて一度も感じていない",
        "いちばん鋭い逆転",
    ],
    "kg5-physician": [
        "医師",
        "そのまま信用しない",
        "痛みがなければ",
        "思い込みの健康",
        "心の仕組みのバランスの崩れ",
        "絶望していない証拠にはならない",
    ],
    "kg5-house": [
        "地下室と一階と二階",
        "二階へ上がりませんか",
        "三つの段階",
        "地下室は",
        "一階は",
        "そして二階こそが",
    ],
    "kg5-coin": [
        "地下室に居座り続ける",
        "気楽だから",
        "ひとつの模造品",
        "群衆のなかのひとつの番号",
        "小石のように角が取れて丸くなり",
        "使い古された硬貨のように",
    ],
    "kg5-unaware-summary": [
        "周囲の空気や流行",
        "SNS の数字",
        "偏差値のものさし",
        "順調で、悩みがない",
        "二階まで備わった家",
        "地下室だけで済ませて",
        "気づかない絶望",
        "一階",
        "弱さの絶望",
        "反抗の絶望",
    ],
    "kg6-superiority": [
        "絶望なんて起こらない方が幸せ",
        "鮮やかな逆転",
        "動物に対する人間の優越",
        "直立歩行",
        "無限の直立性",
        "なぜ、病になりうることが",
    ],
    "kg6-dialectic": [
        "石ころ",
        "動物",
        "一階も二階もない",
        "マイナスや欠陥",
        "地下室から這い出て苦しめる",
        "二階まで備わった高い建物",
    ],
    "kg6-formula": [
        "一階で",
        "最上階の『二階』",
        "公式",
        "自己自身に関係し",
        "透明に根拠づいている",
        "神を意味します",
    ],
    "kg6-model": [
        "三階建ての見取り図",
        "地下室で",
        "一階で",
        "自分の限界と、自分を支えている土台",
        "建物の最上階に、静かな光がともる",
    ],
    "kg7-reread": [
        "自己とは、自己自身に関係する関係である",
        "人間は、無限と有限",
        "総合である",
        "派生的な、措定された関係である",
        "設計図として、透けて見えてこないでしょうか",
    ],
    "kg7-close": [
        "ただつらい",
        "なんとなく楽しい",
        "厳密な言葉の地図",
        "百七十年前のデンマーク",
        "日常と学問の世界をつなぎ",
        "いまも錆びないレンズ",
    ],
}

QUANTUM_KEYWORDS: Dict[str, List[str]] = {
    "qm1-hook": [
        "ふたつの細い隙間",
        "たった一粒の電子",
        "左か右か",
        "鮮やかに裏切ります",
    ],
    "qm1-marble": [
        "ビー玉",
        "左の穴を通った粒",
        "右を通った粒",
        "くっきり二本の縦じま",
        "粒",
    ],
    "qm1-wave": [
        "水の波",
        "ふたつの隙間を同時に",
        "二つの輪",
        "山と山",
        "山と谷",
        "干渉縞",
    ],
    "qm1-shock": [
        "ごくしょうの",
        "にほんの帯",
        "スクリーンに浮かび上がった",
        "なんと",
        "干渉縞",
    ],
    "qm2-doubt": [
        "たくさんの電子をいっぺんに",
        "粒どうしがぶつかり合って",
        "波みたいに広がった",
        "当時の物理学者たち",
    ],
    "qm2-single": [
        "一粒ずつ",
        "最初の一粒",
        "次の一粒",
        "絶対にありません",
        "ひとつぶめ",
        "小さな『点』",
    ],
    "qm2-accum": [
        "デタラメな場所",
        "百粒",
        "千粒",
        "一万粒",
        "濃い列と薄い列",
        "干渉縞",
    ],
    "qm2-paradox": [
        "ぶつかる相手",
        "たった一粒の電子",
        "左の穴と右の穴の両方を同時に",
        "自分自身と波のように",
    ],
    "qm3-watch": [
        "小さなセンサー",
        "どっちを通ったか見張れば",
        "観測器を取り付けました",
        "決着がつく",
    ],
    "qm3-collapse": [
        "一粒ずつ撃って",
        "いま左を通った",
        "次は右",
        "半分に割れたりしていない",
        "干渉縞がきれいに消え",
        "ただの二本の帯",
    ],
    "qm3-play": [
        "観測器",
        "オンとオフ",
        "一粒ずつ",
        "連続で撃って",
        "スクリーンの模様",
    ],
    "qm3-meaning": [
        "波の縞模様",
        "粒の二本線",
        "見られているかどうか",
        "電子の正体",
    ],
    "qm4-prob": [
        "小さな玉",
        "どの場所に見つかりやすいか",
        "確率の波",
        "空間に広がっている",
    ],
    "qm4-super": [
        "左の穴を通る波",
        "右の穴を通る波",
        "重ね合わせ",
        "強め合った場所",
        "打ち消し合った場所",
        "見事な縞模様",
    ],
    "qm4-interact": [
        "心の中で見ようと思ったから",
        "光の粒などを当てて",
        "ぶつかった瞬間",
        "波のそろい具合が乱れ",
        "重ね合わせが壊れて",
    ],
    "qm4-core": [
        "確率の波",
        "誰かや何かとぶつかって",
        "一粒の点",
        "電子のほんとうの姿",
    ],
    "qm5-question": [
        "左か右か",
        "光の粒が鏡を通り抜けるか跳ね返るか",
        "電子の向きが上か下か",
        "放射性原子が壊れるか壊れないか",
        "原子の集まり",
        "大きな世界",
    ],
    "qm5-cat": [
        "シュレーディンガー",
        "一匹の猫",
        "五十パーセント",
        "放射性原子",
        "測定器が検知",
        "毒ガスが出る装置",
        "生きている",
        "死んでいる",
    ],
    "qm5-decohere": [
        "真空の実験室",
        "一粒の電子",
        "測定装置",
        "大きな物体",
        "空気の分子や熱の光",
        "一秒の何兆分の一",
        "無数の衝突",
    ],
    "qm5-macro": [
        "人間の意識",
        "他との衝突",
        "大きな測定装置へ伝わったその瞬間",
        "波のそろい具合が一瞬で崩れます",
        "放射性原子は半々の確率で",
        "毒ガスが出るか出ないか",
        "猫も生きるか死ぬか",
        "大きな世界では重ね合わせは保てません",
        "デコヒーレンス",
    ],
    "qm6-atom": [
        "波",
        "ただの粒なら",
        "原子核",
        "墜落",
        "決まった軌道",
        "安定して存在",
    ],
    "qm6-tech": [
        "スマートフォン",
        "半導体トランジスタ",
        "レーザー",
        "ＭＲＩ",
        "波としての性質",
    ],
    "qm6-qcomp": [
        "量子コンピュータ",
        "ゼロとイチを重ね合わせた",
        "正解だけを強め合う",
        "二重スリットの不思議",
        "次の時代の計算機",
    ],
    "qm7-answer": [
        "ふたつの穴を同時に通れるのか",
        "確率の波",
        "自分自身と干渉",
        "測ろうとした瞬間",
        "ひとつの粒",
    ],
    "qm7-close": [
        "大きな世界の物理学",
        "ミクロの世界の量子力学",
        "根本的なルールがまったく異なります",
        "粒か、波か",
        "当たり前を疑い",
        "新しい見え方",
    ],
}

SISYPHUS_KEYWORDS: Dict[str, List[str]] = {
    "sp1-rhythm": [
        "朝、目が覚める",
        "支度をして",
        "学校や職場へ行き",
        "食事をして",
        "夜になれば眠りにつき",
        "月曜",
        "土曜",
        "決まったリズム",
    ],
    "sp1-collapse": [
        "足が止まる瞬間",
        "何のためにこれを繰り返しているんだろう",
        "教室の風景や街並み",
        "芝居の書き割り",
        "よそよそしく見えてくる",
        "不思議な感覚",
    ],
    "sp1-camus": [
        "アルベール・カミュ",
        "舞台装置が崩れ落ちることがある",
        "ある日ふと『なぜ？』",
        "驚きを帯びたこの疲れ",
        "一九四二年",
        "『シーシュポスの神話』",
        "小さな「なぜ？」",
    ],
    "sp1-question": [
        "勉強すればいい進路につながる",
        "頑張ればいつかきっと意味がある",
        "人生そのものには、何の意味があるのか",
        "たったひとつの根本的な問い",
        "最初から用意された究極のゴールや意味",
        "この人生は生きるに値するのだろうか",
    ],
    "sp2-word": [
        "「不条理」と呼びました",
        "言葉の意味をはっきりさせて",
        "理不尽な目にあう",
        "哲学の言葉として使う「不条理」",
        "まったく意味が違います",
    ],
    "sp2-silence": [
        "はっきりした理由が知りたい",
        "生きている意味を確かめて",
        "この宇宙や自然の世界",
        "一言も答えてくれません",
        "意地悪で隠している",
        "どこまでも静かに沈黙している",
    ],
    "sp2-relation": [
        "人間の中にあるのでも",
        "ふたつのものが共にその場にあることのうちにある",
        "人間が何も問わなければ",
        "明快な答えを返してくれるなら",
        "意味を求める人間の叫び",
        "答えを持たない世界の沈黙",
        "張りつめている緊張関係",
    ],
    "sp3-temptation": [
        "宙ぶらりんの緊張",
        "消して楽になろう",
        "元の歯車へ戻ってしまう",
        "きっといつかすべてが報われる特別な意味",
        "心地よい希望の物語",
        "問いそのものに蓋をして",
    ],
    "sp3-kierkegaard": [
        "キルケゴールと正面から",
        "『死に至る病』",
        "三階建ての家",
        "地下室",
        "一階",
        "二階",
        "自己を措定した力",
        "透明に根拠づく",
    ],
    "sp3-leap": [
        "誠実に見つめた思想家",
        "どうしても頷きませんでした",
        "人間の頭ではどうしても意味がわからない",
        "神",
        "答えを預けてしまう",
        "目をつぶる",
        "思考の飛躍",
    ],
    "sp3-ground": [
        "私にはわからないが",
        "何ものにも頼らずに生きられるかどうかを知ること",
        "私の関心はただその一点にある",
        "この地上の床",
        "自分の二本の足だけで踏みとどまる",
        "境界をごまかさず",
        "明晰さ",
    ],
    "sp4-doubt": [
        "最初から用意された意味もない",
        "いつか報われるという保証もない",
        "神様のような救いにも頼らない",
        "絶望して",
        "どうせ何をやっても無駄だ",
        "自然な疑問",
    ],
    "sp4-revolt-freedom": [
        "正反対の結論",
        "第一に",
        "自分の目で世界と向き合い続ける",
        "反抗",
        "第二に",
        "たったひとつの正解や脚本",
        "次の一歩をどう踏み出すか",
        "ほんとうの「自由」",
    ],
    "sp4-passion": [
        "第三に",
        "今日を犠牲にする必要",
        "いま目の前にある風や光",
        "情熱",
        "生きるルールへと変える",
        "最後の章",
        "あるひとりの男の姿",
    ],
    "sp5-mortal": [
        "ギリシャ神話の人物、シーシュポス",
        "神々の秘密を漏らし",
        "もうひとつの理由",
        "きらめく水面や太陽の光",
        "温かな石や海の匂い",
        "冥界へ戻る約束を破り",
        "ひとつの岩が彼を待っていました",
    ],
    "sp5-punishment": [
        "自分の背丈よりも大きな巨岩",
        "山の頂上まで押し上げる",
        "ふもとまで転がり落ちてしまい",
        "永遠に続きます",
        "何の成果も残らず",
        "恐ろしい罰",
    ],
    "sp5-climb": [
        "苦しみに歪む顔",
        "冷たい岩肌にぴたりと押し当てられた頬",
        "泥にまみれた巨岩の重み",
        "砂利を踏みしめて突っ張る足",
        "肺は焼けつき",
        "一寸、また一寸",
        "あと少し",
        "ついに頂上へ届く",
    ],
    "sp5-fall": [
        "まさにその瞬間",
        "手をすり抜け",
        "ぐらりと傾き",
        "轟音とともに斜面を跳ねながら",
        "遠い谷底の闇",
        "ゼロに還る",
        "深いせいじゃく",
    ],
    "sp6-return": [
        "必死に岩を押し上げている苦しい姿",
        "まったく別の場面",
        "くるりと向きを変え",
        "下り坂の時間",
        "この帰り道",
        "この休止のあいだである",
    ],
    "sp6-conscience": [
        "岩から離れた",
        "呼吸が整う",
        "氷のように澄みわたって",
        "意識の時間",
        "また最初からだ",
        "この苦しみに終わりは二度と来ない",
    ],
    "sp6-hope-trap": [
        "苦しみの正体",
        "今度こそ頂上で岩が止まるかもしれない",
        "どこに彼の苦しみがあるだろう",
        "いつか神々が許して",
        "何度でも期待を裏切られ",
        "深い絶望に打ち砕かれ",
        "岩の重さではなく",
        "淡いげんそう",
    ],
    "sp6-scorn": [
        "眼差しが変わります",
        "許しを乞うこともしません",
        "この岩は、次も必ず落ちる",
        "不思議な逆転",
        "希望さえ手放し",
        "澄んだ目で見下ろしている",
        "どんな罰で脅す",
        "毅然と見下ろすことによって",
    ],
    "sp6-own-rock": [
        "ふもとへ降り立ちます",
        "冷たく静かに横たわっています",
        "無理やり押させるための罰",
        "自ら一歩前へ進み出て",
        "自分の両手を重ねる",
        "彼の運命は、彼自身のものとなる",
        "彼の岩は、彼自身のものとなるのだ",
    ],
    "sp7-grains": [
        "神々の支配が消え去った",
        "再び斜面へと向き直ります",
        "この岩のひとつひとつの粒",
        "鉱物のひとつひとつのきらめき",
        "ひとつの世界を形づくる",
        "約束されたゴールはどこにもありません",
        "驚くほど鮮やかにそこにあります",
    ],
    "sp7-close": [
        "たったふたつの文",
        "頂上へと向かう闘いそのものだけで",
        "人間の心を満たすには十分である",
        "シーシュポスを幸福なのだと想像しなければならない",
        "物語を閉じてはいません",
        "最後の想像",
        "私たち自身の手に委ねた",
    ],
}

EPISODE_KEYWORDS: Dict[str, Dict[str, List[str]]] = {
    "kierkegaard": KIERKEGAARD_KEYWORDS,
    "quantum": QUANTUM_KEYWORDS,
    "sisyphus": SISYPHUS_KEYWORDS,
}

# 既定（後方互換）: キルケゴール
KEYWORDS: Dict[str, List[str]] = KIERKEGAARD_KEYWORDS


def apply_episode_config(episode: str) -> None:
    """対象エピソードの設定を generate-tts とモジュールグローバルへ反映する。"""
    global PAUSES_PATH, TIMINGS_PATH, CACHE_PATH, KEYWORDS
    if episode not in EPISODE_KEYWORDS:
        raise KeyError("未知のエピソード: " + str(episode))
    G.apply_episode_config(episode)
    PAUSES_PATH = G.PAUSES_PATH
    TIMINGS_PATH = G.TIMINGS_PATH
    CACHE_PATH = os.path.join(
        ROOT, "scripts", "app16", ".cache", G.EPISODE_NAME + "-gemini-timings.json"
    )
    KEYWORDS = EPISODE_KEYWORDS[episode]


def configure_stdio() -> None:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[attr-defined]
        except Exception:
            pass


def atomic_write(path: str, payload: bytes) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp_path = path + ".tmp"
    with open(tmp_path, "wb") as fp:
        fp.write(payload)
        fp.flush()
        os.fsync(fp.fileno())
    os.replace(tmp_path, path)


def load_json(path: str, default):
    if not os.path.exists(path):
        return default
    try:
        with open(path, "r", encoding="utf-8") as fp:
            return json.load(fp)
    except Exception:
        return default


def save_json(path: str, doc) -> None:
    atomic_write(path, json.dumps(doc, ensure_ascii=False, indent=1).encode("utf-8"))


# ---------------------------------------------------------------------------
# キーワードの文内位置解決（「」『』の差を吸収）
# ---------------------------------------------------------------------------
def _strip_quotes_with_map(text: str) -> Tuple[str, List[int]]:
    chars: List[str] = []
    idx_map: List[int] = []
    for i, ch in enumerate(text):
        if ch in "「」『』":
            continue
        chars.append(ch)
        idx_map.append(i)
    return "".join(chars), idx_map


def resolve_keyword_specs(step_id: str, sentences: List[str]) -> List[Dict[str, object]]:
    specs: List[Dict[str, object]] = []
    for kw in KEYWORDS.get(step_id, []):
        kw_norm = _strip_quotes_with_map(kw)[0]
        found = None
        for si, sent in enumerate(sentences):
            s_norm, idx_map = _strip_quotes_with_map(sent)
            pos = s_norm.find(kw_norm)
            if pos >= 0:
                found = (si, idx_map[pos])
                break
        if found is None:
            # 空白差・一部記号差の保険: 空白を除いて再探索
            kw_compact = "".join(kw_norm.split())
            for si, sent in enumerate(sentences):
                s_norm, idx_map = _strip_quotes_with_map(sent)
                compact_chars: List[str] = []
                compact_map: List[int] = []
                for ci, ch in enumerate(s_norm):
                    if ch.isspace():
                        continue
                    compact_chars.append(ch)
                    compact_map.append(idx_map[ci])
                pos = "".join(compact_chars).find(kw_compact)
                if pos >= 0:
                    found = (si, compact_map[pos])
                    break
        if found is None:
            raise ValueError("キーワードが台本中に見つかりません: {0} / {1}".format(step_id, kw))
        si, offset = found
        specs.append(
            {
                "text": kw,
                "sentence_index": si,
                "char_offset": int(offset),
            }
        )
    return specs


# ---------------------------------------------------------------------------
# Gemini API
# ---------------------------------------------------------------------------
def build_prompt(sentences: List[str], kw_specs: List[Dict[str, object]]) -> str:
    lines: List[str] = []
    lines.append(
        "あなたは日本語音声の精密なタイムスタンプ解析器です。添付された音声を最初から最後までよく聴き、"
        "次の文と注目キーワードが実際に発話される時刻を秒（音声ファイル先頭からの秒、0.01秒単位）で求めてください。"
    )
    lines.append("")
    lines.append("【文一覧（順番通り）】")
    for i, s in enumerate(sentences):
        lines.append("[{0}] {1}".format(i, s))
    lines.append("")
    lines.append("【注目キーワード一覧（インデックス: 出現する文番号 / 語句）】")
    if kw_specs:
        for j, k in enumerate(kw_specs):
            lines.append("K{0}: 文{1} / {2}".format(j, k["sentence_index"], k["text"]))
    else:
        lines.append("（なし）")
    lines.append("")
    lines.append(
        "・各文の start は、その文の最初の音声が始まる時刻、end は最後の音声が終わる時刻です。"
        "前後の無音やポーズは含めないでください（無音区間の中央ではなく、実際の発話の端）。"
    )
    lines.append(
        "・キーワードの start は、その語句（または同じ意味の連続した発話）が始まる時刻です。"
        "句読点や引用符の表記揺れは気にせず、音声上でその語句が始まる位置を答えてください。"
    )
    lines.append(
        "・文の start/end は文の数だけ、キーワードはすべてのインデックスについて省略せず返してください。"
    )
    lines.append(
        '・出力は次の JSON 形式のみ（説明文・コードフェンス禁止）: '
        '{"sentences":[{"index":0,"start":0.0,"end":0.0}],'
        '"keywords":[{"index":0,"start":0.0}]}'
    )
    return "\n".join(lines)


def _extract_response_text(data: Dict[str, object]) -> str:
    candidates = data.get("candidates") or []
    if not candidates:
        raise ValueError("Gemini 応答に candidates がありません")
    parts = ((candidates[0] or {}).get("content") or {}).get("parts") or []
    texts: List[str] = []
    for p in parts:
        if isinstance(p, dict) and isinstance(p.get("text"), str) and not p.get("thought"):
            texts.append(p["text"])
    if not texts:
        raise ValueError("Gemini 応答にテキストがありません")
    return "".join(texts)


def _parse_json_text(text: str) -> Dict[str, object]:
    t = text.strip()
    if t.startswith("```"):
        t = t.strip("`")
        if t.lower().startswith("json"):
            t = t[4:]
        t = t.strip()
    start = t.find("{")
    end = t.rfind("}")
    if start >= 0 and end > start:
        t = t[start : end + 1]
    parsed = json.loads(t)
    if not isinstance(parsed, dict):
        raise ValueError("JSON オブジェクトではありません")
    return parsed


def validate_gemini_payload(
    parsed: Dict[str, object], n_sentences: int, n_keywords: int
) -> Tuple[List[Optional[float]], List[Optional[float]], List[Optional[float]]]:
    sent_raw = parsed.get("sentences")
    if not isinstance(sent_raw, list):
        raise ValueError("sentences 配列がありません")
    starts: List[Optional[float]] = [None] * n_sentences
    ends: List[Optional[float]] = [None] * n_sentences
    for item in sent_raw:
        if not isinstance(item, dict):
            continue
        try:
            idx = int(item.get("index"))
            start = float(item.get("start"))
            end = float(item.get("end"))
        except (TypeError, ValueError):
            continue
        if 0 <= idx < n_sentences:
            starts[idx] = start
            ends[idx] = end
    if any(v is None for v in starts) or any(v is None for v in ends):
        raise ValueError("sentences の全インデックスが揃っていません")

    kw_raw = parsed.get("keywords") if n_keywords > 0 else []
    kw_starts: List[Optional[float]] = [None] * n_keywords
    if isinstance(kw_raw, list):
        for item in kw_raw:
            if not isinstance(item, dict):
                continue
            try:
                idx = int(item.get("index"))
                start = float(item.get("start"))
            except (TypeError, ValueError):
                continue
            if 0 <= idx < n_keywords:
                kw_starts[idx] = start
    return starts, ends, kw_starts


def call_gemini(
    audio_bytes: bytes,
    prompt: str,
    model: str,
    api_key: str,
    n_sentences: int,
    n_keywords: int,
):
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        + urllib.parse.quote(model, safe="-._")
        + ":generateContent"
    )
    audio_b64 = base64.b64encode(audio_bytes).decode("ascii")
    body = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {"inline_data": {"mime_type": "audio/mp3", "data": audio_b64}},
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0,
            "responseMimeType": "application/json",
        },
    }
    payload = json.dumps(body, ensure_ascii=False).encode("utf-8")
    last_err: Optional[Exception] = None
    for attempt in range(MAX_RETRIES):
        req = urllib.request.Request(
            url,
            data=payload,
            headers={
                "Content-Type": "application/json; charset=utf-8",
                "x-goog-api-key": api_key,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SEC) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            text = _extract_response_text(data)
            parsed = _parse_json_text(text)
            starts, ends, kw_starts = validate_gemini_payload(parsed, n_sentences, n_keywords)
            return starts, ends, kw_starts
        except urllib.error.HTTPError as exc:
            detail = ""
            try:
                detail = exc.read().decode("utf-8", "replace")[:400]
            except Exception:
                pass
            last_err = RuntimeError("Gemini HTTP {0}: {1}".format(exc.code, detail))
            if exc.code not in (408, 429, 500, 502, 503, 504):
                break
        except Exception as exc:  # noqa: BLE001
            last_err = exc
        if attempt + 1 < MAX_RETRIES:
            time.sleep(min(8.0, 1.5 * (2 ** attempt)))
    if last_err is None:
        last_err = RuntimeError("Gemini 呼び出しに失敗しました")
    raise last_err


# ---------------------------------------------------------------------------
# キャリブレーション（Gemini 境界 → 実測ポーズ、キーワード → ポーズ内訳＋モーラ重み）
# ---------------------------------------------------------------------------
def choose_boundary_pauses(
    n_sentences: int,
    pauses: List[Dict[str, object]],
    g_starts: List[Optional[float]],
    g_ends: List[Optional[float]],
    audio_ms: int,
) -> List[Tuple[int, Dict[str, object], float]]:
    """各文境界（n-1 個）に割り当てる無音ポーズを単調増加 DP で選ぶ。"""
    need = n_sentences - 1
    if need <= 0:
        return []
    ps = [
        (i, p)
        for i, p in enumerate(pauses)
        if float(p.get("dur_ms", 0)) > 0
        and float(p.get("start_ms", 0)) >= 0
        and float(p.get("end_ms", 0)) <= float(audio_ms)
    ]
    ps.sort(key=lambda ip: float(ip[1]["start_ms"]))
    m = len(ps)
    if m < need:
        raise ValueError("文境界に割り当てる無音ポーズが不足しています（need={0}, pauses={1}）".format(need, m))

    g_boundary: List[float] = []
    for k in range(1, n_sentences):
        a = g_ends[k - 1]
        b = g_starts[k]
        cands = [v for v in (a, b) if v is not None]
        if len(cands) == 2:
            g_boundary.append(0.5 * (cands[0] + cands[1]))
        elif cands:
            g_boundary.append(cands[0])
        else:
            g_boundary.append(float(audio_ms) * k / float(n_sentences))

    def match_cost(k: int, j: int) -> float:
        _, p = ps[j]
        mid = float(p["mid_ms"])
        dur = float(p["dur_ms"])
        dt = mid - g_boundary[k]
        time_cost = (dt / CAL_SIGMA_MS) ** 2
        len_cost = CAL_LEN_PENALTY * (1.0 - min(dur, CAL_LEN_CAP_MS) / CAL_LEN_CAP_MS)
        if dur < CAL_SHORT_MS:
            len_cost += CAL_SHORT_PENALTY
        return time_cost + len_cost

    inf = float("inf")
    dp = [[inf] * m for _ in range(need)]
    prev = [[-1] * m for _ in range(need)]
    for j in range(m):
        dp[0][j] = match_cost(0, j)
    for k in range(1, need):
        best = inf
        best_j = -1
        for j in range(m):
            if j > 0 and dp[k - 1][j - 1] < best:
                best = dp[k - 1][j - 1]
                best_j = j - 1
            if best < inf:
                dp[k][j] = best + match_cost(k, j)
                prev[k][j] = best_j
    end_j = min(range(m), key=lambda j: dp[need - 1][j])
    chosen_local = [0] * need
    j = end_j
    for k in range(need - 1, -1, -1):
        chosen_local[k] = j
        j = prev[k][j]
    return [(ps[j][0], ps[j][1], g_boundary[k]) for k, j in enumerate(chosen_local)]


class SentenceTimeline:
    """文内の発話タイムライン（実測境界 + 内部ポーズ + 文字種モーラ重み）。"""

    def __init__(self, text: str, start_ms: float, end_ms: float, internals: List[Dict[str, object]]):
        self.text = text
        self.start_ms = start_ms
        self.end_ms = end_ms
        self.cum: List[float] = [0.0]
        for ch in text:
            self.cum.append(self.cum[-1] + G.char_speech_weight(ch))
        self.total_w = self.cum[-1] if self.cum[-1] > 0 else 1.0
        self.internals = sorted(internals, key=lambda p: float(p["start_ms"]))
        total_pause = sum(float(p["dur_ms"]) for p in self.internals)
        self.speech_dur = max(1.0, (end_ms - start_ms) - total_pause)
        self.assigned: List[Tuple[int, Dict[str, object]]] = []
        prev_b = 0
        paused_before = 0.0
        for p in self.internals:
            speech_elapsed = float(p["start_ms"]) - start_ms - paused_before
            target_w = max(0.0, min(self.total_w, speech_elapsed / self.speech_dur * self.total_w))
            best_k = min(range(prev_b, len(self.cum)), key=lambda k: abs(self.cum[k] - target_w))
            self.assigned.append((best_k, p))
            prev_b = best_k
            paused_before += float(p["dur_ms"])

    def pause_at(self, boundary_index: int) -> Optional[Dict[str, object]]:
        hits = [p for b, p in self.assigned if b == boundary_index]
        if not hits:
            return None
        return hits[-1]

    def time_at_char_start(self, char_offset: int) -> Tuple[float, Optional[Dict[str, object]]]:
        """char_offset 番目の文字が発話され始める時刻（ポーズ直後ならポーズ終端にスナップ）。"""
        k = max(0, min(len(self.text), int(char_offset)))
        snap = self.pause_at(k)
        if snap is not None:
            return float(snap["end_ms"]), snap
        base = self.start_ms + self.speech_dur * (self.cum[k] / self.total_w)
        extra = sum(float(p["dur_ms"]) for b, p in self.assigned if b <= k)
        t = base + extra
        t = min(max(t, self.start_ms), self.end_ms)
        return t, None


def clamp_value(v: float, lo: float, hi: float) -> float:
    return lo if v < lo else (hi if v > hi else v)


def calibrate_step(
    step: Dict[str, object],
    pause_entry: Dict[str, object],
    g_starts_sec: List[Optional[float]],
    g_ends_sec: List[Optional[float]],
    g_kw_sec: List[Optional[float]],
    mp3_path: str,
) -> Dict[str, object]:
    sid = str(step["id"])
    speech = G.step_speech(step)
    sentences = G.split_sentences(speech)
    n = len(sentences)
    kw_specs = resolve_keyword_specs(sid, sentences)
    audio_ms = int(pause_entry["audio_ms"])
    pad_ms = int(pause_entry["pad_ms"])
    slot_ms = int(pause_entry["slot_ms"])
    pauses = list(pause_entry.get("pauses") or [])

    mp3_dur = float(G.mp3_duration_ms(mp3_path) or 0)
    scale = (float(audio_ms) / mp3_dur) if mp3_dur > 0 else 1.0

    g_starts_ms: List[Optional[float]] = []
    g_ends_ms: List[Optional[float]] = []
    for i in range(n):
        s = g_starts_sec[i]
        e = g_ends_sec[i]
        if s is not None:
            g_starts_ms.append(clamp_value(float(s) * 1000.0 * scale, 0.0, float(audio_ms)))
        else:
            g_starts_ms.append(None)
        if e is not None:
            g_ends_ms.append(clamp_value(float(e) * 1000.0 * scale, 0.0, float(audio_ms)))
        else:
            g_ends_ms.append(None)
    # 文境界の前後関係が崩れている場合は軽く補正（開始<終了、順序）
    for i in range(n):
        if g_starts_ms[i] is None or g_ends_ms[i] is None:
            raise ValueError("Gemini の文時刻が欠落しています: {0} sentence {1}".format(sid, i))
        if g_ends_ms[i] < g_starts_ms[i]:
            g_ends_ms[i] = g_starts_ms[i]
    for i in range(1, n):
        if g_starts_ms[i] < g_ends_ms[i - 1]:
            g_starts_ms[i] = g_ends_ms[i - 1]

    chosen = choose_boundary_pauses(n, pauses, g_starts_ms, g_ends_ms, audio_ms)

    starts: List[float] = [0.0] + [0.0] * (n - 1)
    ends: List[float] = [float(audio_ms)] * n
    boundary_mids: List[float] = [0.0]
    chosen_indices: List[int] = []
    boundary_debug: List[Dict[str, object]] = []
    for k, (p_idx, p, gb) in enumerate(chosen):
        chosen_indices.append(p_idx)
        ends[k] = float(p["start_ms"])
        starts[k + 1] = float(p["end_ms"])
        boundary_mids.append(float(p["mid_ms"]))
        boundary_debug.append(
            {
                "after_sentence": k,
                "pause_index": p_idx,
                "pause_start_ms": int(p["start_ms"]),
                "pause_end_ms": int(p["end_ms"]),
                "pause_mid_ms": int(p["mid_ms"]),
                "pause_dur_ms": int(p["dur_ms"]),
                "gemini_boundary_ms": int(round(gb)),
            }
        )
    boundary_mids.append(float(audio_ms))
    for i in range(1, len(boundary_mids)):
        if boundary_mids[i] < boundary_mids[i - 1]:
            boundary_mids[i] = boundary_mids[i - 1]

    kw_by_sentence: Dict[int, List[int]] = {}
    for j, spec in enumerate(kw_specs):
        kw_by_sentence.setdefault(int(spec["sentence_index"]), []).append(j)

    kw_entries: List[Optional[Dict[str, object]]] = [None] * len(kw_specs)
    for i, sent in enumerate(sentences):
        s_start, s_end = starts[i], ends[i]
        internals = [
            p
            for pi, p in enumerate(pauses)
            if pi not in set(chosen_indices)
            and float(p["start_ms"]) >= s_start - 0.5
            and float(p["end_ms"]) <= s_end + 0.5
        ]
        timeline = SentenceTimeline(sent, s_start, s_end, internals)
        js = sorted(
            kw_by_sentence.get(i, []),
            key=lambda j: int(kw_specs[j]["char_offset"]),
        )
        last_ms = s_start
        for j in js:
            spec = kw_specs[j]
            offset = int(spec["char_offset"])
            model_ms, snap_pause = timeline.time_at_char_start(offset)
            gms = None
            if g_kw_sec[j] is not None:
                gms = clamp_value(float(g_kw_sec[j]) * 1000.0 * scale, 0.0, float(audio_ms))
            if snap_pause is not None:
                final_ms = model_ms
                corrected = False
            elif gms is not None and (s_start - 250.0 <= gms <= s_end + 250.0):
                delta = gms - model_ms
                if abs(delta) <= CAL_KEYWORD_TRUST_MS:
                    final_ms = model_ms + 0.5 * delta
                    corrected = abs(delta) >= 80.0
                else:
                    final_ms = model_ms
                    corrected = True
            else:
                final_ms = model_ms
                corrected = gms is not None
            final_ms = clamp_value(final_ms, s_start, s_end)
            if final_ms < last_ms:
                final_ms = last_ms
            if final_ms > max(s_start, s_end - 20.0):
                final_ms = max(s_start, s_end - 20.0)
            last_ms = final_ms
            kw_entries[j] = {
                "text": str(spec["text"]),
                "sentence_index": i,
                "char_offset": offset,
                "start_ms": int(round(final_ms)),
                "start_p_slot": round(final_ms / slot_ms, 4) if slot_ms > 0 else 0.0,
                "gemini_start_ms": int(round(gms)) if gms is not None else None,
                "mora_est_start_ms": int(round(model_ms)),
                "pause_snapped": snap_pause is not None,
                "corrected_from_gemini": bool(corrected),
            }

    flat_keywords = [k for k in kw_entries if k is not None]
    flat_keywords.sort(key=lambda k: (int(k["sentence_index"]), int(k["char_offset"])))

    sentence_entries: List[Dict[str, object]] = []
    msgs: List[str] = []
    for i, sent in enumerate(sentences):
        s_start, s_end = starts[i], ends[i]
        s_internals = [
            p
            for pi, p in enumerate(pauses)
            if pi not in set(chosen_indices)
            and float(p["start_ms"]) >= s_start - 0.5
            and float(p["end_ms"]) <= s_end + 0.5
        ]
        timeline = SentenceTimeline(sent, s_start, s_end, s_internals)
        s_kws = [k for k in flat_keywords if int(k["sentence_index"]) == i]
        boundary_span = max(1.0, boundary_mids[i + 1] - boundary_mids[i])
        speech_span = max(1.0, s_end - s_start)
        cps_boundary = len(sent) / (boundary_span / 1000.0)
        cps_speech = len(sent) / (speech_span / 1000.0)
        if cps_boundary > 10.5 or cps_boundary < 3.0:
            msgs.append(
                "WARN {0} s{1}: boundary_cps={2:.1f} (len={3}, span={4:.0f}ms)".format(
                    sid, i, cps_boundary, len(sent), boundary_span
                )
            )
        sentence_entries.append(
            {
                "index": i,
                "text": sent,
                "start_ms": int(round(s_start)),
                "end_ms": int(round(s_end)),
                "start_p_slot": round(s_start / slot_ms, 4) if slot_ms > 0 else 0.0,
                "end_p_slot": round(s_end / slot_ms, 4) if slot_ms > 0 else 0.0,
                "boundary_start_mid_ms": int(round(boundary_mids[i])),
                "boundary_end_mid_ms": int(round(boundary_mids[i + 1])),
                "chars_per_sec_boundary": round(cps_boundary, 2),
                "chars_per_sec_speech": round(cps_speech, 2),
                "keywords": s_kws,
            }
        )

    entry = {
        "id": sid,
        "scene": int(step["scene"]),
        "is_scene_end": bool(step.get("is_scene_end")),
        "audio_ms": audio_ms,
        "pad_ms": pad_ms,
        "slot_ms": slot_ms,
        "chars": len(speech),
        "boundary_mid_ms": [int(round(v)) for v in boundary_mids],
        "boundary_pause_indices": chosen_indices,
        "boundary_calibration": boundary_debug,
        "sentences": sentence_entries,
        "keywords": flat_keywords,
    }
    return {"entry": entry, "messages": msgs, "boundary_mid_ms": boundary_mids, "sentences": sentences}


# ---------------------------------------------------------------------------
# メイン
# ---------------------------------------------------------------------------
def step_ids_all() -> List[str]:
    return [str(s["id"]) for s in G.STEPS]


def audio_sha1(path: str) -> str:
    h = hashlib.sha1()
    with open(path, "rb") as fp:
        for chunk in iter(lambda: fp.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def cache_key(sid: str, sha1: str, model: str, prompt_hash: str) -> str:
    return "{0}|{1}|{2}|{3}".format(sid, sha1, model, prompt_hash)


def main(argv: Optional[List[str]] = None) -> int:
    configure_stdio()
    parser = argparse.ArgumentParser(
        description="app16 学問小話の実MP3発話タイムスタンプ計測"
    )
    parser.add_argument(
        "--episode",
        choices=["kierkegaard", "quantum", "sisyphus"],
        default="kierkegaard",
        help="対象エピソード（既定 kierkegaard）",
    )
    parser.add_argument("--model", default=os.environ.get("GEMINI_TIMINGS_MODEL", DEFAULT_MODEL))
    parser.add_argument("--step", action="append", default=[], help="指定ステップのみ計測（複数指定可）")
    parser.add_argument("--force", action="store_true", help="Gemini キャッシュを無視して再計測")
    parser.add_argument("--workers", type=int, default=2, help="Gemini 並列数（既定 2）")
    parser.add_argument(
        "--no-update-pauses",
        action="store_true",
        help="pauses.json の sentences を更新しない",
    )
    args = parser.parse_args(argv)

    apply_episode_config(args.episode)

    all_ids = step_ids_all()
    if args.step:
        unknown = [s for s in args.step if s not in all_ids]
        if unknown:
            sys.stderr.write("未知のステップ id: {0}\n".format(", ".join(unknown)))
            return 1
        selected_ids = [s for s in all_ids if s in set(args.step)]
    else:
        selected_ids = list(all_ids)

    pauses_doc = load_json(PAUSES_PATH, None)
    if not isinstance(pauses_doc, dict) or not isinstance(pauses_doc.get("steps"), list):
        sys.stderr.write("pauses json を読み込めません: {0}\n".format(PAUSES_PATH))
        return 1
    pause_map = {str(s.get("id")): s for s in pauses_doc["steps"] if isinstance(s, dict)}
    for sid in selected_ids:
        if sid not in pause_map:
            sys.stderr.write("pauses json にステップがありません: {0}\n".format(sid))
            return 1

    cache = load_json(CACHE_PATH, {})
    if not isinstance(cache, dict):
        cache = {}

    step_by_id = {str(s["id"]): s for s in G.STEPS}

    # キャッシュ確認と Gemini 呼び出し準備
    tasks: Dict[str, Dict[str, object]] = {}
    for sid in selected_ids:
        step = step_by_id[sid]
        sentences = G.split_sentences(G.step_speech(step))
        kw_specs = resolve_keyword_specs(sid, sentences)
        prompt = build_prompt(sentences, kw_specs)
        prompt_hash = hashlib.sha1(prompt.encode("utf-8")).hexdigest()[:16]
        mp3_path = G.audio_path(sid)
        if not os.path.exists(mp3_path):
            sys.stderr.write("MP3 がありません: {0}\n".format(mp3_path))
            return 1
        sha = audio_sha1(mp3_path)
        ck = cache_key(sid, sha, args.model, PROMPT_VERSION + ":" + prompt_hash)
        cached = cache.get(ck)
        need_api = args.force or not (isinstance(cached, dict) and cached.get("sentences"))
        tasks[sid] = {
            "step": step,
            "sentences": sentences,
            "kw_specs": kw_specs,
            "prompt": prompt,
            "prompt_hash": prompt_hash,
            "mp3_path": mp3_path,
            "audio_sha1": sha,
            "cache_key": ck,
            "cached": cached if not need_api else None,
            "need_api": need_api,
        }

    need_ids = [sid for sid in selected_ids if tasks[sid]["need_api"]]
    if need_ids:
        api_key = G.read_api_key()
        workers = max(1, int(args.workers))
        print(
            "Gemini 計測: {0} ステップ（model={1}, workers={2}）".format(
                len(need_ids), args.model, workers
            )
        )

        def run_one(sid: str):
            t = tasks[sid]
            audio_bytes = open(str(t["mp3_path"]), "rb").read()
            starts, ends, kw_starts = call_gemini(
                audio_bytes,
                str(t["prompt"]),
                args.model,
                api_key,
                len(t["sentences"]),
                len(t["kw_specs"]),
            )
            return sid, starts, ends, kw_starts

        with ThreadPoolExecutor(max_workers=workers) as pool:
            futures = {pool.submit(run_one, sid): sid for sid in need_ids}
            for fut in as_completed(futures):
                sid = futures[fut]
                try:
                    sid, starts, ends, kw_starts = fut.result()
                except Exception as exc:  # noqa: BLE001
                    sys.stderr.write("NG {0}: {1}: {2}\n".format(sid, exc.__class__.__name__, exc))
                    return 1
                t = tasks[sid]
                entry = {
                    "model": args.model,
                    "prompt_version": PROMPT_VERSION,
                    "prompt_hash": t["prompt_hash"],
                    "audio_sha1": t["audio_sha1"],
                    "sentences": [
                        {"index": i, "start": starts[i], "end": ends[i]}
                        for i in range(len(starts))
                    ],
                    "keywords": [
                        {"index": j, "start": kw_starts[j]}
                        for j in range(len(kw_starts))
                    ],
                    "measured_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                }
                cache[str(t["cache_key"])] = entry
                tasks[sid]["cached"] = entry
                tasks[sid]["need_api"] = False
                print(
                    "  OK {0} ({1} sentences / {2} keywords)".format(
                        sid, len(starts), len(kw_starts)
                    )
                )
        save_json(CACHE_PATH, cache)

    # キャリブレーション
    results: Dict[str, Dict[str, object]] = {}
    warn_lines: List[str] = []
    corrected_count = 0
    corrected_steps = set()
    for sid in selected_ids:
        t = tasks[sid]
        cached = t["cached"]
        if not isinstance(cached, dict):
            sys.stderr.write("Gemini 計測結果がありません: {0}\n".format(sid))
            return 1
        g_s_start: List[Optional[float]] = [None] * len(t["sentences"])
        g_s_end: List[Optional[float]] = [None] * len(t["sentences"])
        for item in cached.get("sentences", []):
            idx = int(item["index"])
            g_s_start[idx] = item.get("start")
            g_s_end[idx] = item.get("end")
        g_kw: List[Optional[float]] = [None] * len(t["kw_specs"])
        for item in cached.get("keywords", []):
            idx = int(item["index"])
            if 0 <= idx < len(g_kw):
                g_kw[idx] = item.get("start")

        res = calibrate_step(
            t["step"],
            pause_map[sid],
            g_s_start,
            g_s_end,
            g_kw,
            str(t["mp3_path"]),
        )
        entry = res["entry"]
        results[sid] = entry
        warn_lines.extend(res["messages"])

        # DP 結果との比較（大きく乖離した文境界を報告）
        try:
            dp = G.compute_sentence_boundaries(
                res["sentences"],
                int(pause_map[sid]["audio_ms"]),
                list(pause_map[sid].get("pauses") or []),
            )
            dp_mids = [float(v) for v in dp["boundaries_ms"]]
            final_mids = [float(v) for v in res["boundary_mid_ms"]]
            diffs = [
                abs(final_mids[i] - dp_mids[i])
                for i in range(1, min(len(final_mids), len(dp_mids)) - 1)
            ]
            if diffs and max(diffs) > 150.0:
                corrected_steps.add(sid)
                for i, d in enumerate(diffs, start=1):
                    if d > 150.0:
                        corrected_count += 1
                        print(
                            "  CORRECT {0} sentence[{1}]: DP {2:.0f}ms -> audio {3:.0f}ms (diff {4:.0f}ms)".format(
                                sid, i - 1, dp_mids[i], final_mids[i], d
                            )
                        )
        except Exception:
            pass

    # timings.json を組み立て（既存の未選択ステップは保持）
    existing = load_json(TIMINGS_PATH, None)
    existing_steps: Dict[str, Dict[str, object]] = {}
    if isinstance(existing, dict) and isinstance(existing.get("steps"), list):
        for st in existing["steps"]:
            if isinstance(st, dict) and st.get("id"):
                existing_steps[str(st["id"])] = st
    for sid, entry in results.items():
        existing_steps[sid] = entry
    ordered_steps = [existing_steps[sid] for sid in all_ids if sid in existing_steps]

    total_sentences = sum(len(st.get("sentences", [])) for st in ordered_steps)
    total_keywords = sum(len(st.get("keywords", [])) for st in ordered_steps)
    timings_doc = {
        "episode": G.EPISODE_NAME,
        "source_script": G.SOURCE_SCRIPT,
        "generator": "scripts/app16/measure-timings.py",
        "model": args.model,
        "voice": G.VOICE_NAME,
        "voice_scale": G.VOICE_SCALE,
        "measurement": {
            "method": "Gemini audio understanding timestamps + detected silence-pause calibration",
            "gemini_model": args.model,
            "prompt_version": PROMPT_VERSION,
            "pause_window_ms": G.PAUSE_WINDOW_MS,
            "pause_threshold_dbfs": G.PAUSE_THRESHOLD_DBFS,
            "pause_min_ms": G.PAUSE_MIN_MS,
            "pause_edge_margin_ms": G.PAUSE_EDGE_MARGIN_MS,
            "keyword_method": "measured pause span + mora-weighted model blended with Gemini (pauses snapped)",
        },
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "total": {
            "steps": len(ordered_steps),
            "sentences": total_sentences,
            "keywords": total_keywords,
        },
        "steps": ordered_steps,
    }
    save_json(TIMINGS_PATH, timings_doc)

    # pauses.json の sentences を実音声と整合する境界（実測ポーズ mid）へ更新
    updated_sentences = 0
    updated_boundaries = 0
    if not args.no_update_pauses:
        for s in pauses_doc["steps"]:
            sid = str(s.get("id"))
            entry = existing_steps.get(sid)
            if not isinstance(entry, dict):
                continue
            mids = entry.get("boundary_mid_ms")
            if not isinstance(mids, list) or len(mids) != len(entry.get("sentences", [])) + 1:
                continue
            slot_ms = int(s.get("slot_ms") or 0)
            if slot_ms <= 0:
                continue
            old = s.get("sentences") or []
            new_sents = []
            for i, sent_entry in enumerate(entry["sentences"]):
                sp = round(float(mids[i]) / slot_ms, 4)
                ep = round(float(mids[i + 1]) / slot_ms, 4)
                new_sents.append(
                    {
                        "index": i,
                        "text": sent_entry["text"],
                        "est_start_p_slot": sp,
                        "est_end_p_slot": ep,
                    }
                )
                if i < len(old):
                    if (
                        abs(float(old[i].get("est_start_p_slot", -1)) - sp) > 1e-9
                        or abs(float(old[i].get("est_end_p_slot", -1)) - ep) > 1e-9
                    ):
                        updated_boundaries += 1
                else:
                    updated_boundaries += 1
            if new_sents != old:
                s["sentences"] = new_sents
                updated_sentences += 1
        if updated_sentences:
            pauses_doc["generated_at"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
            save_json(PAUSES_PATH, pauses_doc)

    print(
        "タイムライン: {0}（{1} ステップ / {2} 文 / {3} キーワード）".format(
            TIMINGS_PATH,
            len(ordered_steps),
            total_sentences,
            total_keywords,
        )
    )
    print(
        "pauses.json sentences: {0} ステップ / {1} 境界を更新（差分なしなら 0）".format(
            updated_sentences, updated_boundaries
        )
    )
    if corrected_steps:
        print(
            "DP 乖離の補正: {0} ステップ / {1} 境界（{2}）".format(
                len(corrected_steps), corrected_count, ", ".join(sorted(corrected_steps))
            )
        )
    else:
        print("DP 乖離の補正: 0 ステップ（DP と実音声が整合）")
    for line in warn_lines:
        print(line)

    if len(ordered_steps) != len(G.STEPS):
        missing = [sid for sid in all_ids if sid not in existing_steps]
        print("未計測ステップ: " + ", ".join(missing))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
