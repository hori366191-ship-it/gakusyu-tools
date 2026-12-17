#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
app16「学問小話」02 キルケゴール『死に至る病』（第5稿・全7シーン30ステップ）の
ナレーション音声を生成し、実MP3の長さとポーズ時刻表（Canvas同期用）を抽出する。

    python scripts/app16/generate-tts.py                     # 不足分だけ生成し、時刻表を更新（既定: kierkegaard）
    python scripts/app16/generate-tts.py --force             # 全30本を作り直す
    python scripts/app16/generate-tts.py --step kg1-text1    # 指定ステップのみ再生成（複数指定可）
    python scripts/app16/generate-tts.py --workers 2         # 並列数（既定 2）
    python scripts/app16/generate-tts.py --analyze-only      # API を呼ばず、保存済み計測から時刻表だけ再生成
    python scripts/app16/generate-tts.py --episode quantum --workers 2   # 量子力学（01-quantum）を生成

固定仕様:
  - モデル: gemini-3.8-flash-tts（代替禁止）
  - ボイス: ja-jp-storyteller-4（代替禁止）
  - 後処理: scripts/app16/generate-voice-audition.py と同一
    （16-bit PCM デコード → -45 dBFS 無音トリム（先頭 40ms / 末尾 80ms）→
      -19.5 dBFS RMS ノーマライズ（ピーク上限 0.92）→ lameenc 24kHz mono 96kbps MP3）
  - API キー: 環境変数 GEMINI_API_KEY（Windows は HKCU\\Environment も参照）。値は一切出力しない。

出力:
  - site/app16/audio/<id>.mp3（30ファイル）
  - docs/app16-scripts/02-kierkegaard-pauses.json
      audio_ms は後処理後 PCM 長から算出。p_slot は voiceScale = 1.0 の
      slot = audio_ms + pad（通常 1050ms / シーン末尾 1750ms）に対する進捗。
  - 中間計測キャッシュ: scripts/app16/.cache/02-kierkegaard-analysis.json
      （--analyze-only はこのキャッシュから時刻表を再生成する）
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import io
import json
import os
import re
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from typing import Dict, List, Optional, Tuple

try:
    import numpy as np
except ImportError:  # pragma: no cover
    sys.stderr.write("numpy が見つかりません。pip install numpy を実行してください。\n")
    raise SystemExit(1)

try:
    import lameenc
except ImportError:  # pragma: no cover
    sys.stderr.write("lameenc が見つかりません。pip install lameenc を実行してください。\n")
    raise SystemExit(1)


# ---------------------------------------------------------------------------
# 固定仕様
# ---------------------------------------------------------------------------
MODEL_NAME = "gemini-3.8-flash-tts"
VOICE_NAME = "ja-jp-storyteller-4"
API_ENDPOINT = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    + MODEL_NAME
    + ":generateContent"
)

TARGET_RMS_DBFS = -19.5
SILENCE_THRESHOLD_DBFS = -45.0
LEAD_PAD_MS = 40
TAIL_PAD_MS = 80
MIN_TRIM_INPUT_MS = 150
PEAK_CEILING = 0.92
MP3_BIT_RATE = 96
MAX_RETRIES = 5
REQUEST_TIMEOUT_SEC = 120
BACKOFF_BASE_SEC = 2.0
RETRYABLE_HTTP = {408, 429, 500, 502, 503, 504}

# タイムライン（site/app16/src/template.html の slotOf と同じ）
VOICE_SCALE = 1.0
PAD_NORMAL_MS = 1050
PAD_SCENE_END_MS = 1750
PAD_INTERACTIVE_MS = 360

# ポーズ検出（20ms 窓 RMS / -38 dBFS 以下が 160ms 以上）
PAUSE_WINDOW_MS = 20
PAUSE_THRESHOLD_DBFS = -38.0
PAUSE_MIN_MS = 160
PAUSE_EDGE_MARGIN_MS = 20
# 文境界の推定（句読点ポーズへの DP アライメント）
#   - 文字種モーラ重み（漢字 2.1 / かな 1.0 / 句読点・ダッシュは休止重み）で発話時間を推定し、
#     実測無音ポーズの位置と長さ（長い無音ほど文末らしい）を統合して単調増加 DP で割り当てる。
BOUNDARY_DP_SIGMA_MS = 1400.0
BOUNDARY_PAUSE_LEN_PENALTY = 6.0
BOUNDARY_PAUSE_LEN_CAP_MS = 1200.0
BOUNDARY_PAUSE_SHORT_MS = 280
BOUNDARY_PAUSE_SHORT_PENALTY = 0.9

CPS_WARN_MIN = 3.5
CPS_WARN_MAX = 8.5

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AUDIO_DIR = os.path.join(ROOT, "site", "app16", "audio")
PAUSES_PATH = os.path.join(ROOT, "docs", "app16-scripts", "02-kierkegaard-pauses.json")
TIMINGS_PATH = os.path.join(ROOT, "docs", "app16-scripts", "02-kierkegaard-timings.json")
CACHE_PATH = os.path.join(
    ROOT, "scripts", "app16", ".cache", "02-kierkegaard-analysis.json"
)
SOURCE_SCRIPT = "docs/app16-scripts/02-キルケゴール死に至る病_第5稿.md"
EPISODE_NAME = "02-kierkegaard"


# ---------------------------------------------------------------------------
# 台本（docs/app16-scripts/02-キルケゴール死に至る病_第5稿.md のナレーション原文）
#   - speech は一言一句そのまま送る（読み上げ用の tts_text は必要時のみ指定）
# ---------------------------------------------------------------------------
STEPS = [
    {
        "id": "kg1-text1",
        "scene": 1,
        "is_scene_end": False,
        "speech": "「人間は精神である。だが、精神とは何か。精神とは自己である。だが、自己とは何か。自己とは、自己自身に関係する関係である。あるいは、関係において、関係が自己自身に関係する、そのことである。自己とは関係そのものではなく、関係が自己自身に関係する、そのことである。」",
    },
    {
        "id": "kg1-text2",
        "scene": 1,
        "is_scene_end": False,
        "speech": "「人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合、要するにひとつの総合である。総合とはふたつのもののあいだの関係である。このように見られたかぎりでは、人間はまだ自己ではない。」",
    },
    {
        "id": "kg1-text3",
        "scene": 1,
        "is_scene_end": False,
        "speech": "「ふたつのもののあいだの関係において、関係は消極的統一としての第三者であり、ふたつのものはこの関係に関係し、また関係において関係に関係する。こうして魂という規定のもとでは、魂と肉体との関係はひとつの関係である。これに反して、関係が自己自身に関係するとき、この関係は積極的な第三者であり、これこそが自己なのである。」",
    },
    {
        "id": "kg1-text4",
        "scene": 1,
        "is_scene_end": False,
        "speech": "「このように自己自身に関係する関係、すなわち自己は、みずから自分を措定したか、それとも他者によって措定されたかの、いずれかでなければならない。自己自身に関係する関係が他者によって措定されているならば、その関係はなるほど第三者ではあるが、しかしこの関係、この第三者は、さらにまたひとつの関係であって、この関係全体を措定したところのものに関係するのである。人間の自己とは、このような派生的な、措定された関係である。すなわち、自己自身に関係し、しかも自己自身に関係しつつ、他者に関係する関係なのである。」",
    },
    {
        "id": "kg1-hook",
        "scene": 1,
        "is_scene_end": True,
        "speech": "……いまお聞きいただいたのは、十九世紀デンマークの哲学者、セーレン・キルケゴールが『死に至る病』の、まさに最初のページに書いた「自己の定義」の全文です。まるで数式か呪文のように聞こえますね。けれど彼は、わざと難しく書いたのではありません。私たちがふだん感じる「自分とは何か」「なぜ人は苦しむのか」という気持ちの奥にある仕組みを、きちんと解き明かそうとしたのです。今日はこの難解な一節と、私たちの身近な経験のあいだに橋をかけながら、一文ずつ読み解いていきましょう。",
        "tts_text": "いまお聞きいただいたのは、十九世紀デンマークの哲学者、セーレン・キルケゴールが『死に至る病』の、まさに最初のページに書いた「自己の定義」の全文です。まるで数式か呪文のように聞こえますね。けれど彼は、わざと難しく書いたのではありません。私たちがふだん感じる「自分とは何か」「なぜ人は苦しむのか」という気持ちの奥にある仕組みを、きちんと解き明かそうとしたのです。今日はこの難解な一節と、私たちの身近な経験のあいだに橋をかけながら、一文ずつ読み解いていきましょう。",
    },
    {
        "id": "kg2-substance",
        "scene": 2,
        "is_scene_end": False,
        "speech": "私たちはつい、「本当の自分」というものが、心の奥に宝石のようにぽつんと隠れていると考えがちです。石ころや鉛筆のように、どこか決まった形をしてそこに置かれている「モノ」のように、自分をイメージしてしまうのです。",
    },
    {
        "id": "kg2-synthesis",
        "scene": 2,
        "is_scene_end": False,
        "speech": "けれどキルケゴールは、冒頭でこう書きました。「人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である」。身近な感覚に引き寄せてみましょう。頭の中では世界中のどこへでも行けそうで、何にでもなれる気がする。これが「無限」。けれど現実の体はひとつしかなく、時間も限られている。これが「有限」です。同じように、これから何でも選べる「自由」と、生まれた時代や家族、変えられない過去という「必然」。人間とは、正反対のふたつが引き合い続ける「関係」そのものなのです。",
        "tts_text": "けれど、キルケゴールは、冒頭でこう書きました。「人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である」。身近な感覚に引き寄せてみましょう。頭の中では世界中のどこへでも行けそうで、何にでもなれる気がする。これが「無限」。けれど現実の体はひとつしかなく、時間も限られている。これが「有限」です。同じように、これから何でも選べる「自由」と、生まれた時代や家族、変えられない過去という「必然」。人間とは、正反対のふたつが引き合い続ける「関係」そのものなのです。",
    },
    {
        "id": "kg2-negative",
        "scene": 2,
        "is_scene_end": False,
        "speech": "ところがキルケゴールは、すぐ次にこう続けます。「このように見られたかぎりでは、人間はまだ自己ではない」。ふたつの要素がただ結びついているだけの状態を、彼は「消極的統一」と呼びます。時計の歯車どうしにも見事な関係はありますが、時計を「自己」とは呼びませんよね。ただふたつのものが合わさっているだけでは、まだ「自分」は生まれていないのです。",
        "tts_text": "ところが、キルケゴールは、すぐ次にこう続けます。「このように見られたかぎりでは、人間はまだ自己ではない」。ふたつの要素がただ結びついているだけの状態を、彼は「消極的統一」と呼びます。時計の歯車どうしにも見事な関係はありますが、時計を「自己」とは呼びませんよね。ただふたつのものが合わさっているだけでは、まだ「自分」は生まれていないのです。",
    },
    {
        "id": "kg2-mirror",
        "scene": 2,
        "is_scene_end": False,
        "speech": "では、いつ「自己」が生まれるのか。冒頭の核心です。「関係が自己自身に関係するとき、この関係は積極的な第三者であり、これこそが自己なのである」。身近な場面に置き換えてみましょう。たとえば大事なテストで思うように点が取れず、ひどく落ち込んでいるあなたがいたとします。「もっとできたはず」という理想と「この点数だった」という現実のあいだで揺れている。これが一段目の「関係」です。ところがあなたは、落ち込んでいるその自分を、もう一歩後ろから眺めることができます。「いま自分はすごく悔しがっているな」「もしかして、他人の目ばかり気にしているのかな」と。",
    },
    {
        "id": "kg2-positive",
        "scene": 2,
        "is_scene_end": True,
        "speech": "この瞬間、あなたは「揺れている自分という関係」に対して、さらに自分自身で関わっています。つまりキルケゴールの言う「自己」とは、どこかにある動かないモノではなく、「今の自分」という関係を見つめ直し、どう引き受けるかを選び続けている「働き」そのもの――それが、あの「積極的な第三者」の正体なのです。",
    },
    {
        "id": "kg3-posited",
        "scene": 3,
        "is_scene_end": False,
        "speech": "さて、冒頭の定義には、もうひとつ大事な後半がありました。「このように自己自身に関係する関係は、みずから自分を措定したか、それとも他者によって措定されたかの、いずれかでなければならない」。「措定する」とは、それを成り立たせて、そこに据え置くという意味です。",
    },
    {
        "id": "kg3-derived",
        "scene": 3,
        "is_scene_end": False,
        "speech": "素朴な事実を思い返してみてください。私たちは、自分の意思でゼロからこの世に生まれたわけではありません。この体も、生まれた時代も、そもそも自分が「いまここに存在している」という出発点そのものも、自分で設計したのではなく、すでに与えられています。だからキルケゴールは言い切ります。「人間の自己とは、このような派生的な、措定された関係である」と。",
    },
    {
        "id": "kg3-deduction",
        "scene": 3,
        "is_scene_end": False,
        "speech": "そして、この一点から、キルケゴールは驚くほどすじの通った結論を導き出します。彼自身の言葉を引きましょう。「もし人間の自己がみずから自分を措定していたならば、絶望にはひとつの形しかありえなかっただろう。すなわち、自己自身であろうとしない形だけである。絶望して自己自身であろうとすることなど、問題にもなりえなかったはずだ」。……これは、どういうことでしょうか。",
        "tts_text": "そして、この一点から、キルケゴールは、驚くほどすじの通った結論を導き出します。彼自身の言葉を引きましょう。「もし人間の自己がみずから自分を措定していたならば、絶望にはひとつの形しかありえなかっただろう。すなわち、自己自身であろうとしない形だけである。絶望して自己自身であろうとすることなど、問題にもなりえなかったはずだ」。これは、どういうことでしょうか。",
    },
    {
        "id": "kg3-author",
        "scene": 3,
        "is_scene_end": False,
        "speech": "たとえば、あなたが小説の「作者」として、主人公をゼロから自分で書いている場面を想像してみてください。性格も、生い立ちも、物語の展開も、すべて自分の手で自由に決められるなら、もしその主人公が気に入らなくても、設定を書き直すか、原稿を閉じてやめるだけです。「与えられた設定に逆らって、無理やり意地を張る」なんてことは、そもそも起きようがありません。作者と主人公が同じだからです。",
    },
    {
        "id": "kg3-two-axes",
        "scene": 3,
        "is_scene_end": True,
        "speech": "ところが現実の私たちは違います。自分で書いたわけではない物語の途中から、ふと目を覚ました「登場人物」のようなものです。生まれた時代も、この体も、最初の舞台設定も、自分の手では書いていません。自分の力では変えられない「与えられた土台」の上に置かれています。だからこそ、思い通りにならない現実とぶつかったとき、心の動きはふたつに分かれます。ひとつは「こんな役から降りてしまいたい」と逃げる方向。そしてもうひとつが、「作者の書いた設定や限界なんて絶対に認めない、自分の力だけで物語を書き換えてやる」と、土台に逆らって意地を張る方向なのです。",
    },
    {
        "id": "kg4-concept",
        "scene": 4,
        "is_scene_end": False,
        "speech": "ここで、言葉の意味をはっきり分けておきましょう。ふだんの生活で「絶望」と言うと、ひどく落ち込んだり、希望を失って悲しんだりする「気分」のことを指します。けれどキルケゴールにとって、絶望とはただの感情ではありません。ここまで見てきた「自分という関係の仕組みに起きたバランスの崩れ」――その状態そのものを、彼は「絶望」と呼んだのです。",
    },
    {
        "id": "kg4-unable-to-die",
        "scene": 4,
        "is_scene_end": False,
        "speech": "そして彼は、このバランスの崩れを「死に至る病」と名づけます。体の病気なら、命が終われば苦しみも終わります。しかしキルケゴールはこう書きました。「絶望の苦悶とは、ほかならぬ『死ぬことができない』ということである。絶望とは、最後の希望であるはずの死さえも存在しない、ということなのである」。嫌いな自分を消し去ろうとしながら、けっして自分自身から逃げ切ることも、消し去ることもできない。自分自身を削り続けても終わらない病なのです。",
    },
    {
        "id": "kg4-weakness",
        "scene": 4,
        "is_scene_end": False,
        "speech": "このバランスの崩れを自分で意識したとき、先ほど見つけたふたつの形が現れます。ひとつ目は、「絶望して自己自身であろうとしない」――キルケゴールが「弱さの絶望」と呼ぶ形です。身近な感覚で言えば、自分の弱さや限界を見るのがつらくて、「こんな自分なんて消えてしまいたい」「あのもっと優秀な誰かにすり替われたらいいのに」と願う状態です。与えられた自分から降りて、別の誰かへ逃げようとするねじれです。",
    },
    {
        "id": "kg4-defiance",
        "scene": 4,
        "is_scene_end": True,
        "speech": "ふたつ目は、一見すると正反対の「絶望して自己自身であろうとする」――「反抗の絶望」です。身近な感覚で言えば、誰にも頼らず、自分の弱さも限界も認めないまま、「思い通りの完璧な自分」を自分の力だけで無理やり作り上げようとする状態です。けれど人間には変えられない限界がありますから、思い通りにいかない現実とぶつかるたび、心の奥は硬くこわばっていきます。正反対に見えるこのふたつの気持ちは、どちらも「与えられた自分」をまっすぐ引き受けられない、同じひとつのねじれの裏表なのです。",
    },
    {
        "id": "kg5-question",
        "scene": 5,
        "is_scene_end": False,
        "speech": "ここまで聞いて、こう思う人は多いはずです。「でも、そんなに自分と戦って苦しんでいる人ばかりではない。毎日それなりに楽しく暮らし、絶望なんて一度も感じていない人の方がずっと多いじゃないか」と。――まさにここから、キルケゴールのいちばん鋭い逆転が始まります。",
    },
    {
        "id": "kg5-physician",
        "scene": 5,
        "is_scene_end": False,
        "speech": "キルケゴールは、ここで「医師」のたとえを持ち出します。本人の言葉を引きましょう。「一般に医師は、まさに医師であるからこそ、本人が自分の状態について語ることを、そのまま信用しない」。体の中に重い病が隠れていても、痛みがなければ本人は「自分は健康だ」と言い張ります。彼はそれを「思い込みの健康」と呼びました。先ほど確認した通り、絶望とは「悲しい気分」ではなく「心の仕組みのバランスの崩れ」です。だから、本人が苦しんでいないこと自体は、絶望していない証拠にはならないのです。",
        "tts_text": "キルケゴールは、ここで「医師」のたとえを持ち出します。本人の言葉を引きましょう。「一般に医師は、まさに医師であるからこそ、本人が自分の状態について語ることを、そのまま信用しない」。体の中に重い病が隠れていても、痛みがなければ、本人は「自分は健康だ」と言い張ります。彼はそれを「思い込みの健康」と呼びました。先ほど確認した通り、絶望とは「悲しい気分」ではなく「心の仕組みのバランスの崩れ」です。だから、本人が苦しんでいないこと自体は、絶望していない証拠にはならないのです。",
    },
    {
        "id": "kg5-house",
        "scene": 5,
        "is_scene_end": False,
        "speech": "では、悩みなく暮らしている人の内側で、何が起きているのか。キルケゴールは有名な「家のたとえ」で説明します。「人間のあり方を、地下室と一階と二階のある家にたとえるなら、ほとんどの人間は、立派な二階が空いているのに、あえて地下室――すなわち感覚的なものの領域――に住むことを好む」。しかも、誰かに「二階へ上がりませんか」と勧められると、腹を立てさえすると彼は言います。キルケゴールが考えた生き方の三つの段階に照らして、三つの階を整理しましょう。地下室は、楽しい・気持ちいいといった目の前の気分や心地よさで生きる「感覚の世界」。一階は、自分の行動に責任を持ち、「どう生きるべきか」と自分で考え始める「理性や倫理の世界」。そして二階こそが、この家の主人が本来住むべき最上階――「精神」、つまり本当の「自己」の世界です。",
    },
    {
        "id": "kg5-coin",
        "scene": 5,
        "is_scene_end": False,
        "speech": "なぜ多くの人は、立派な上の階が空いているのに地下室に居座り続けるのでしょうか。上の階へ上がって「自分とは何か」と向き合うのは重くて苦しいけれど、地下室で波風を立てずに暮らすほうが、ずっと気楽だからです。その暮らしが世の中との付き合い方に表れると、どうなるか。キルケゴールの辛辣な言葉を引きましょう。「他の人々と同じになり、ひとつの模造品、群衆のなかのひとつの番号になることの方が、はるかに楽で安全だと感じる。……小石のように角が取れて丸くなり、使い古された硬貨のように世間で流通する」。",
    },
    {
        "id": "kg5-unaware-summary",
        "scene": 5,
        "is_scene_end": True,
        "speech": "現代の暮らしに重ねてみましょう。周囲の空気や流行、SNS の数字や偏差値のものさしに自分をぴったり合わせて、ぶつからずに気楽に日々をこなしている状態です。はたから見れば「順調で、悩みがない」ように見えます。けれど本来、二階まで備わった家を持っているのに、上の階を閉じたまま地下室だけで済ませてしまっている。しかも痛みがないから、上の階が空いていることに気づくきっかけすらない――これが、いちばん一般的で気づきにくい「気づかない絶望」です。そして逆に、地下室を出て「一階」――つまり自分の生き方に責任を持って自分と向き合い始める階――へ上がると、はじめて先ほど見た「弱さの絶望」や「反抗の絶望」という苦しい葛藤にぶつかるのです。",
    },
    {
        "id": "kg6-superiority",
        "scene": 6,
        "is_scene_end": False,
        "speech": "ここまで聞くと、「一階へ上がるとそんなに苦しいなら、いっそ絶望なんて起こらない方が幸せなのでは」と思えてきます。ところがキルケゴールは、ここで鮮やかな逆転を見せます。「この病の可能性こそ、動物に対する人間の優越である。それは人間の直立歩行とはまったく別のかたちで人間を際立たせる。なぜならそれは、無限の直立性、すなわち精神であることの崇高さを示しているからである」。……なぜ、病になりうることが「人間のすぐれた点」なのでしょうか。",
        "tts_text": "ここまで聞くと、「一階へ上がると、そんなに苦しいなら、いっそ絶望なんて起こらない方が幸せなのでは」と思えてきます。ところが、キルケゴールは、ここで鮮やかな逆転を見せます。「この病の可能性こそ、動物に対する人間の優越である。それは人間の直立歩行とはまったく別のかたちで人間を際立たせる。なぜならそれは、無限の直立性、すなわち精神であることのすうこうさを示しているからである」。なぜ、病になりうることが「人間のすぐれた点」なのでしょうか。",
    },
    {
        "id": "kg6-dialectic",
        "scene": 6,
        "is_scene_end": False,
        "speech": "答えは、さきほどの建物にあります。石ころは絶望しません。本能のままに生きる動物も、「自分でありたくない」とは悩みません。動物にはそもそも、一階も二階もないからです。ふだん私たちは、自分が情けなく感じたり、どう生きるか迷ったりする時間を、ただのマイナスや欠陥だと考えがちです。けれどキルケゴールの見方に立てば、地下室から這い出て苦しめるということ、絶望が起こりうるという事実そのものが、人間には最上階の「二階」まで備わった高い建物が与えられていることの証明なのです。",
    },
    {
        "id": "kg6-formula",
        "scene": 6,
        "is_scene_end": False,
        "speech": "では、一階で「自分の力だけでは完璧になれない」という限界にぶつかった先、最上階の「二階」にたどり着いた状態とはどのようなものか。キルケゴールは、本の冒頭と終わりで、たった一文の「公式」を掲げています。「自己自身に関係し、自己自身であろうと欲しつつ、自己は、自己を措定した力のうちに透明に根拠づいている」。キリスト教思想家であった彼にとって、「自己を措定した力」とは神を意味します。",
    },
    {
        "id": "kg6-model",
        "scene": 6,
        "is_scene_end": True,
        "speech": "けれど宗教の枠を超えて見ても、この三階建ての見取り図には時代を超える鋭さがあります。地下室で目先の気楽さに隠れても、一階で自分の力だけで完璧になろうと意地を張っても、心のバランスは整わない。自分の限界と、自分を支えている土台を曇りなくありのまま引き受けたとき、はじめて建物の最上階に、静かな光がともるのです。",
    },
    {
        "id": "kg7-reread",
        "scene": 7,
        "is_scene_end": False,
        "speech": "さあ、最後にもう一度だけ、あの冒頭の言葉を振り返ってみましょう。「自己とは、自己自身に関係する関係である。人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である。……人間の自己とは、派生的な、措定された関係である」。……冒頭では呪文にしか聞こえなかった言葉が、いまは私たちの身近な心の動きを映し出す設計図として、透けて見えてこないでしょうか。",
        "tts_text": "さあ、最後にもう一度だけ、あの冒頭の言葉を振り返ってみましょう。「自己とは、自己自身に関係する関係である。人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である。人間の自己とは、派生的な、措定された関係である」。冒頭では呪文にしか聞こえなかった言葉が、いまは私たちの身近な心の動きを映し出す設計図として、透けて見えてこないでしょうか。",
    },
    {
        "id": "kg7-close",
        "scene": 7,
        "is_scene_end": True,
        "speech": "ふだんの生活の中にいるだけでは、私たちは自分の揺れを「ただつらい」「なんとなく楽しい」としか捉えられません。けれど哲学という学問は、そこから一歩離れて厳密な言葉の地図を描くことで、私たちの身近な暮らしに、まったく新しい輪郭を与えてくれます。百七十年前のデンマークで書かれた『死に至る病』は、誰かから与えられる正解ではなく、自分の日常と学問の世界をつなぎ、「自分であるとはどういうことか」を自分の頭で考え直すための、いまも錆びないレンズなのです。",
    },
]


QUANTUM_STEPS = [
    {
        "id": "qm1-hook",
        "scene": 1,
        "is_scene_end": False,
        "speech": "今から、物理学の歴史でいちばん奇妙な実験をお見せします。ふたつの細い隙間が空いた壁に向かって、たった一粒の電子を撃ち込む。常識なら、左か右か、どちらか片方の穴を通るはずです。ところが自然は、私たちの予想を鮮やかに裏切ります。",
    },
    {
        "id": "qm1-marble",
        "scene": 1,
        "is_scene_end": False,
        "speech": "まずは分かりやすく、ビー玉のような小さな粒を、ふたつの隙間へたくさん撃ってみましょう。左の穴を通った粒は左に、右を通った粒は右に当たります。だから奥の壁にできる跡は、隙間の真後ろに、くっきり二本の縦じま。これが、私たちの知る「粒」の振る舞いです。",
    },
    {
        "id": "qm1-wave",
        "scene": 1,
        "is_scene_end": False,
        "speech": "今度は、粒の代わりに「水の波」を当ててみます。波はふたつの隙間を同時にくぐり抜け、向こう側で二つの輪になって広がります。すると、波の山と山が重なる場所は高く強め合い、山と谷がぶつかる場所は打ち消し合って平らになります。その結果、奥の壁には、強弱が何度も並ぶ「干渉縞」ができるのです。",
    },
    {
        "id": "qm1-shock",
        "scene": 1,
        "is_scene_end": True,
        "speech": "さあ、ここからが本番です。物質をつくる極小の「粒」であるはずの電子を、この壁に向かって撃ってみます。二本の帯になるはずですよね。ところがスクリーンに浮かび上がったのは――なんと、水の波と同じ、何本もの「干渉縞」だったのです。",
        "tts_text": "さあ、ここからが本番です。物質をつくるごくしょうの「粒」であるはずの電子を、この壁に向かって撃ってみます。にほんの帯になるはずですよね。ところがスクリーンに浮かび上がったのは――なんと、水の波と同じ、何本もの「干渉縞」だったのです。",
    },
    {
        "id": "qm2-doubt",
        "scene": 2,
        "is_scene_end": False,
        "speech": "ちょっと待ってください。こう思いませんか。「たくさんの電子をいっぺんに撃ったから、水の中で粒どうしがぶつかり合って、波みたいに広がっただけでしょ」と。とてもまっとうな疑問です。当時の物理学者たちも、まったく同じことを考えました。",
    },
    {
        "id": "qm2-single",
        "scene": 2,
        "is_scene_end": False,
        "speech": "そこで実験装置を極限まで絞り、電子を「一粒ずつ」撃ち出すことにしました。最初の一粒が奥のスクリーンに当たって消えてから、ようやく次の一粒を撃つ。これなら、途中で他の電子とぶつかり合うことは絶対にありません。さて、一粒目はどう映るでしょう。スクリーンには、ぽつんと小さな「点」がひとつ光ります。",
        "tts_text": "そこで実験装置を極限まで絞り、電子を「一粒ずつ」撃ち出すことにしました。最初の一粒が奥のスクリーンに当たって消えてから、ようやく次の一粒を撃つ。これなら、途中で他の電子とぶつかり合うことは絶対にありません。さて、ひとつぶめはどう映るでしょう。スクリーンには、ぽつんと小さな「点」がひとつ光ります。",
    },
    {
        "id": "qm2-accum",
        "scene": 2,
        "is_scene_end": False,
        "speech": "最初は、まるでデタラメな場所に散らばっているように見えます。百粒、千粒、一万粒と、ひたすら一粒ずつ撃ち続けます。するとどうでしょう。バラバラに見えた無数の点が、少しずつ濃い列と薄い列に分かれ――やがて、あの見事な「干渉縞」が浮かび上がってくるのです。",
    },
    {
        "id": "qm2-paradox",
        "scene": 2,
        "is_scene_end": True,
        "speech": "ぶつかる相手は、どこにもいなかったはずです。それでも干渉縞ができたということは――たった一粒の電子が、左の穴と右の穴の両方を同時に通り抜け、自分自身と波のように重なり合ったとしか考えられないのです。",
    },
    {
        "id": "qm3-watch",
        "scene": 3,
        "is_scene_end": False,
        "speech": "そんな不思議な話、黙って信じられませんよね。「だったら、隙間のすぐ横に小さなセンサーを置いて、電子が本当にどっちを通ったか見張ればいいじゃないか」。物理学者たちも、さっそく穴の横に観測器を取り付けました。これで決着がつくはずです。",
    },
    {
        "id": "qm3-collapse",
        "scene": 3,
        "is_scene_end": False,
        "speech": "スイッチを入れて、再び一粒ずつ撃ってみます。するとセンサーは、「いま左を通った」「次は右」と、はっきりどちらか片方だけを捉えます。やはり半分に割れたりしていない。……ところが、奥のスクリーンを見て息をのみます。さっきまで鮮やかに出ていた干渉縞がきれいに消え、ビー玉と同じ、ただの二本の帯に戻ってしまったのです。",
    },
    {
        "id": "qm3-play",
        "scene": 3,
        "is_scene_end": False,
        "interactive": True,
        "speech": "あなた自身の手で確かめてみましょう。下のボタンで「観測器」のオンとオフを切り替え、電子を一粒ずつ、あるいは連続で撃ってみてください。見た瞬間と見ていない瞬間で、スクリーンの模様がどう変わるでしょうか。",
    },
    {
        "id": "qm3-meaning",
        "scene": 3,
        "is_scene_end": True,
        "speech": "センサーを切れば、波の縞模様。センサーをつければ、粒の二本線。まるで電子が「見られているかどうか」を知っているかのようです。いったい、電子の正体は何なのでしょうか。",
    },
    {
        "id": "qm4-prob",
        "scene": 4,
        "is_scene_end": False,
        "speech": "ここで物理学は、私たちの常識を丸ごと書き換える答えにたどり着きました。見ていないあいだ、電子は小さな玉としてどこか一点にあるのではありません。「次に測ったとき、どの場所に見つかりやすいか」を運ぶ、目に見えない「確率の波」として空間に広がっているのです。",
    },
    {
        "id": "qm4-super",
        "scene": 4,
        "is_scene_end": False,
        "speech": "見ていないとき、電子は「左の穴を通る波」と「右の穴を通る波」が両方同時に存在する、「重ね合わせ」という状態にあります。ふたつの確率の波が重なり、強め合った場所には電子が見つかりやすく、打ち消し合った場所には決して見つからない。だから一粒ずつ撃っても、長い目で見ると見事な縞模様になるのです。",
    },
    {
        "id": "qm4-interact",
        "scene": 4,
        "is_scene_end": False,
        "speech": "ここで、とても大切な誤解をひとつ解いておきましょう。「人間が心の中で見ようと思ったから、電子が変わった」わけではありません。極小の電子がどちらを通ったかを知るには、光の粒などを当てて跳ね返らせる必要があります。その一撃が電子とぶつかった瞬間に、波のそろい具合が乱れ、重ね合わせが壊れてしまうのです。",
    },
    {
        "id": "qm4-core",
        "scene": 4,
        "is_scene_end": True,
        "speech": "進んでいるときは「確率の波」として広がり、誰かや何かとぶつかって場所が決まる瞬間に「一粒の点」として現れる。これが、量子力学が描く電子のほんとうの姿です。",
        "tts_text": "すすんでいるときは「確率の波」として広がり、誰かや何かとぶつかって場所が決まる瞬間に「一粒の点」として現れる。これが、量子力学が描く電子のほんとうの姿です。",
    },
    {
        "id": "qm5-question",
        "scene": 5,
        "is_scene_end": False,
        "speech": "しかも、重ね合わせは電子の「左か右か」だけの話ではありません。ミクロの世界では、光の粒が鏡を通り抜けるか跳ね返るか、電子の向きが上か下か、そして放射性原子が壊れるか壊れないか、といったさまざまな現象で同じルールが働きます。……すると、素朴な疑問が湧きますよね。私たちの体も身の回りのものも、ぜんぶ原子の集まりです。それなのに、なぜ私たちの大きな世界では、ものが同時にふたつの状態に重なり合わないのでしょうか。",
    },
    {
        "id": "qm5-cat",
        "scene": 5,
        "is_scene_end": False,
        "speech": "この違和感を極限まで突き詰めたのが、物理学者シュレーディンガーの有名な思考実験です。箱の中に一匹の猫と、五十パーセントの確率で壊れる放射性原子を入れ、原子が壊れたのを測定器が検知すると毒ガスが出る装置をつないだとしたらどうなるか。原子が「壊れた」と「壊れていない」の重ね合わせのままなら、その先の猫も、箱を開けるまで「生きている」と「死んでいる」が重なり合うことになるのか。彼は「そんなのおかしいじゃないか」と問いかけたのです。",
    },
    {
        "id": "qm5-decohere",
        "scene": 5,
        "is_scene_end": False,
        "speech": "現代の物理学は、この謎に大きなヒントを見つけています。真空の実験室にぽつんと孤立させた一粒の電子と違い、測定装置や私たちの身の回りのような大きな物体は、決してひとりぼっちではいられません。目に見えない空気の分子や熱の光がぎっしり飛び交い、一秒の何兆分の一という一瞬のうちに、無数の衝突を受け続けているのです。",
    },
    {
        "id": "qm5-macro",
        "scene": 5,
        "is_scene_end": True,
        "speech": "先ほど見たとおり、波の重ね合わせを壊すのは「人間の意識」ではなく「他との衝突」でした。だから人間が箱を開けるずっと前、原子の反応が大きな測定装置へ伝わったその瞬間に、周囲との無数の衝突によって波のそろい具合が一瞬で崩れます。放射性原子は半々の確率で、壊れているか、壊れていないか、のどちらかの状態に落ち着いてしまい、毒ガスが出るか出ないかも、どちらか一方の状態に確定。すると、猫も生きるか死ぬか、どちらか一方の状態に落ち着くというわけです。同じ理由で、私たちの大きな世界では重ね合わせは保てません。この仕組みを「デコヒーレンス」と呼びます。",
    },
    {
        "id": "qm6-atom",
        "scene": 6,
        "is_scene_end": False,
        "speech": "「なんだか変な話だな」と感じたかもしれませんが、実は電子が「波」でいてくれるおかげで、この世界は形を保っています。もし電子がただの粒なら、原子核に引き寄せられて一瞬で墜落し、すべての物質は潰れてしまいます。ところが波は、輪の長さがぴったり合う「決まった軌道」にしか収まれないため、原子は安定して存在できるのです。",
    },
    {
        "id": "qm6-tech",
        "scene": 6,
        "is_scene_end": False,
        "speech": "そしてこの量子力学のルールは、いまあなたの手元でも働いています。スマートフォンの中で一秒に何十億回も電気を切り替えている半導体トランジスタ。バーコードを読み取るレーザー。体の中を傷つけずに映す病院のＭＲＩ。これらはすべて、電子や光の「波としての性質」を計算して作られた技術です。",
    },
    {
        "id": "qm6-qcomp",
        "scene": 6,
        "is_scene_end": True,
        "speech": "さらに今、世界中の研究者が挑んでいるのが「量子コンピュータ」です。ゼロとイチを重ね合わせたまま計算を進め、干渉の仕組みを使って正解だけを強め合う。百年前に見つかった二重スリットの不思議が、次の時代の計算機を生み出そうとしています。",
    },
    {
        "id": "qm7-answer",
        "scene": 7,
        "is_scene_end": False,
        "speech": "最初の問いに戻りましょう。「一粒の電子は、ふたつの穴を同時に通れるのか」。答えは、こう言えます。見ていないあいだ、電子は確率の波としてふたつの穴を同時に通り抜け、自分自身と干渉する。けれど、どちらを通ったかを測ろうとした瞬間、その波はほどけ、ひとつの粒として姿を見せるのです。",
    },
    {
        "id": "qm7-close",
        "scene": 7,
        "is_scene_end": True,
        "speech": "私たちが暮らす大きな世界の物理学と、原子や電子が支配するミクロの世界の量子力学では、そもそも従っている根本的なルールがまったく異なります。日常の常識である「粒か、波か」という枠をそのまま当てはめれば、不思議に見えるのも当然なのです。当たり前を疑い、自然が見せる答えに耳を澄ませること。そこから、私たちの世界の新しい見え方が始まります。",
    },
]


# ---------------------------------------------------------------------------
# マルチエピソード設定
# ---------------------------------------------------------------------------
EPISODES: Dict[str, Dict[str, object]] = {
    "kierkegaard": {
        "episode": EPISODE_NAME,
        "source_script": SOURCE_SCRIPT,
        "pauses_path": PAUSES_PATH,
        "timings_path": TIMINGS_PATH,
        "cache_path": CACHE_PATH,
        "steps": STEPS,
    },
    "quantum": {
        "episode": "01-quantum",
        "source_script": "docs/app16-scripts/01-量子力学.md",
        "pauses_path": os.path.join(
            ROOT, "docs", "app16-scripts", "01-quantum-pauses.json"
        ),
        "timings_path": os.path.join(
            ROOT, "docs", "app16-scripts", "01-quantum-timings.json"
        ),
        "cache_path": os.path.join(
            ROOT, "scripts", "app16", ".cache", "01-quantum-analysis.json"
        ),
        "steps": QUANTUM_STEPS,
    },
}

DEFAULT_EPISODE = "kierkegaard"


def get_episode_config(episode: str = DEFAULT_EPISODE) -> Dict[str, object]:
    if episode not in EPISODES:
        raise KeyError("未知のエピソード: " + str(episode))
    return EPISODES[episode]


def apply_episode_config(episode: str = DEFAULT_EPISODE) -> Dict[str, object]:
    """エピソード設定をモジュールグローバルへ反映する（既定は kierkegaard のまま）。"""
    global STEPS, SOURCE_SCRIPT, PAUSES_PATH, TIMINGS_PATH, CACHE_PATH, EPISODE_NAME
    global _MEASURED_TIMINGS_CACHE
    cfg = get_episode_config(episode)
    STEPS = cfg["steps"]  # type: ignore[assignment]
    SOURCE_SCRIPT = str(cfg["source_script"])
    PAUSES_PATH = str(cfg["pauses_path"])
    TIMINGS_PATH = str(cfg["timings_path"])
    CACHE_PATH = str(cfg["cache_path"])
    EPISODE_NAME = str(cfg["episode"])
    _MEASURED_TIMINGS_CACHE = None
    return cfg


def step_pad_ms(step: Dict[str, object]) -> int:
    if step.get("interactive"):
        return PAD_INTERACTIVE_MS
    return PAD_SCENE_END_MS if step.get("is_scene_end") else PAD_NORMAL_MS


def step_speech(step: Dict[str, object]) -> str:
    tts_text = step.get("tts_text")
    if isinstance(tts_text, str) and tts_text.strip():
        return tts_text
    return str(step["speech"])


def speech_sha1(step: Dict[str, object]) -> str:
    return hashlib.sha1(step_speech(step).encode("utf-8")).hexdigest()


# ---------------------------------------------------------------------------
# 音声の後処理（generate-voice-audition.py / app14 と同一）
# ---------------------------------------------------------------------------
def decode_wav_to_float(raw: bytes) -> Tuple[np.ndarray, int]:
    """base64 デコード済み WAV を 16-bit PCM モノラル float32 配列にする。"""
    with wave.open(io.BytesIO(raw), "rb") as wav:
        channels = wav.getnchannels()
        sample_width = wav.getsampwidth()
        sample_rate = wav.getframerate()
        frames = wav.readframes(wav.getnframes())
    if sample_width != 2:
        raise ValueError("16-bit PCM 以外の WAV は扱えません（{0} bit）".format(sample_width * 8))
    data = np.frombuffer(frames, dtype="<i2").astype(np.float32) / 32768.0
    if channels > 1:
        data = data.reshape(-1, channels).mean(axis=1)
    return np.ascontiguousarray(data), sample_rate


def trim_silence(pcm: np.ndarray, sample_rate: int) -> np.ndarray:
    """先頭・末尾の無音を -45 dBFS 基準で落とし、40ms / 80ms の余白を残す。"""
    if pcm.size == 0:
        return pcm
    if pcm.size < int(sample_rate * MIN_TRIM_INPUT_MS / 1000):
        return pcm
    threshold = 10.0 ** (SILENCE_THRESHOLD_DBFS / 20.0)
    loud = np.flatnonzero(np.abs(pcm) > threshold)
    if loud.size == 0:
        return pcm
    lead = int(sample_rate * LEAD_PAD_MS / 1000)
    tail = int(sample_rate * TAIL_PAD_MS / 1000)
    start = max(0, int(loud[0]) - lead)
    end = min(pcm.size, int(loud[-1]) + 1 + tail)
    if end - start < int(sample_rate * MIN_TRIM_INPUT_MS / 1000):
        return pcm
    return pcm[start:end]


def normalize_rms(pcm: np.ndarray) -> np.ndarray:
    """RMS を -19.5 dBFS に揃える。ピークが 0.92 を超える場合はゲインを抑える。"""
    if pcm.size == 0:
        raise ValueError("音声データが空です")
    rms = float(np.sqrt(np.mean(np.square(pcm, dtype=np.float64))))
    if rms <= 1e-9:
        raise ValueError("無音のため正規化できません")
    target = 10.0 ** (TARGET_RMS_DBFS / 20.0)
    gain = target / rms
    peak = float(np.max(np.abs(pcm))) * gain
    if peak > PEAK_CEILING:
        gain *= PEAK_CEILING / peak
    return (pcm * gain).astype(np.float32)


def encode_mp3(pcm: np.ndarray, sample_rate: int) -> bytes:
    """float32 モノラルを 96kbps MP3 へエンコードする。"""
    clipped = np.clip(pcm, -1.0, 1.0)
    pcm16 = np.round(clipped * 32767.0).astype("<i2")
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(MP3_BIT_RATE)
    encoder.set_in_sample_rate(sample_rate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    data = encoder.encode(pcm16.tobytes())
    data += encoder.flush()
    return bytes(data)


def atomic_write(path: str, payload: bytes) -> None:
    """同一ディレクトリの一時ファイル経由で置き換える。"""
    directory = os.path.dirname(path)
    os.makedirs(directory, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(prefix=".tmp-", suffix=".part", dir=directory)
    try:
        with os.fdopen(fd, "wb") as fp:
            fp.write(payload)
            fp.flush()
            os.fsync(fp.fileno())
        os.replace(tmp_path, path)
    except BaseException:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass
        raise


# ---------------------------------------------------------------------------
# API
# ---------------------------------------------------------------------------
class InvalidVoiceError(RuntimeError):
    """ボイス名が存在しない等の恒久エラー（HTTP 400 / 404）。"""


class ApiError(RuntimeError):
    """再試行しても復旧しない API エラー。"""


def read_api_key() -> str:
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key
    if os.name == "nt":
        try:
            import winreg  # Windows のみ

            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as reg:
                value, _ = winreg.QueryValueEx(reg, "GEMINI_API_KEY")
                value = str(value).strip()
                if value:
                    return value
        except OSError:
            pass
    sys.stderr.write(
        "GEMINI_API_KEY が未設定です。環境変数かユーザー環境変数（HKCU\\Environment）へ設定してください。\n"
    )
    raise SystemExit(1)


def build_payload(text: str, voice: str) -> Dict[str, object]:
    return {
        "contents": [{"parts": [{"text": text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": voice}
                }
            },
        },
    }


def extract_audio_bytes(data: Dict[str, object]) -> bytes:
    """candidates[0].content.parts[].inlineData.data（base64 WAV）をまとめて返す。"""
    candidates = data.get("candidates") or []
    if not candidates:
        raise ValueError("candidates が空です")
    content = candidates[0].get("content") or {}
    parts = content.get("parts") or []
    chunks: List[bytes] = []
    for part in parts:
        inline = part.get("inlineData") or part.get("inline_data") or {}
        encoded = inline.get("data")
        if not encoded:
            continue
        chunks.append(base64.b64decode(encoded))
    if not chunks:
        raise ValueError("inlineData がありません")
    if len(chunks) == 1:
        return chunks[0]
    pcm_all: List[np.ndarray] = []
    sample_rate = None
    for chunk in chunks:
        pcm, rate = decode_wav_to_float(chunk)
        if sample_rate is None:
            sample_rate = rate
        elif rate != sample_rate:
            raise ValueError("パート間でサンプルレートが一致しません")
        pcm_all.append(pcm)
    merged = np.concatenate(pcm_all)
    buf = io.BytesIO()
    with wave.open(buf, "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(int(sample_rate or 24000))
        out.writeframes(np.round(np.clip(merged, -1.0, 1.0) * 32767.0).astype("<i2").tobytes())
    return buf.getvalue()


def request_audio(text: str, voice: str, api_key: str) -> bytes:
    """1 サンプルの WAV バイト列を取得する。429 / 5xx / タイムアウトは指数バックオフで再実行。"""
    payload = build_payload(text, voice)
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    headers = {
        "x-goog-api-key": api_key,
        "Content-Type": "application/json",
    }
    last_error: Optional[str] = None
    for attempt in range(MAX_RETRIES + 1):
        try:
            req = urllib.request.Request(API_ENDPOINT, data=body, headers=headers, method="POST")
            with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SEC) as resp:
                raw = resp.read()
            data = json.loads(raw.decode("utf-8"))
            return extract_audio_bytes(data)
        except urllib.error.HTTPError as exc:
            if exc.code in (400, 404):
                raise InvalidVoiceError("HTTP {0}".format(exc.code))
            last_error = "HTTP {0}".format(exc.code)
            if exc.code not in RETRYABLE_HTTP:
                raise ApiError("TTS API が失敗しました（{0}）".format(exc.code))
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            last_error = exc.__class__.__name__
        except ValueError as exc:
            raise ApiError("応答を読み取れませんでした: {0}".format(exc))
        if attempt < MAX_RETRIES:
            time.sleep(min(60.0, BACKOFF_BASE_SEC * (2 ** attempt)))
    raise ApiError("TTS API が {0} 回失敗しました（{1}）".format(MAX_RETRIES + 1, last_error))


# ---------------------------------------------------------------------------
# ポーズ・文境界の解析
# ---------------------------------------------------------------------------
SENTENCE_END_CHARS = "。！？!?"
SENTENCE_CLOSE_CHARS = "」』）)】〕〉》」"


def split_sentences(text: str) -> List[str]:
    """句点・感嘆符・疑問符・…… で文へ分割する（閉じ括弧は手前の文に含める）。"""
    out: List[str] = []
    buf: List[str] = []
    i = 0
    n = len(text)
    while i < n:
        ch = text[i]
        if ch == "…":
            j = i
            while j < n and text[j] == "…":
                j += 1
            run_len = j - i
            buf.extend(text[i:j])
            i = j
            # 2 個以上続く省略記号（……）は文の区切り。ただし文頭の「……」だけの間は区切らない
            core = [c for c in "".join(buf) if c not in "… \u3000"]
            if run_len >= 2 and core:
                out.append("".join(buf).strip())
                buf = []
            continue
        buf.append(ch)
        i += 1
        if ch in SENTENCE_END_CHARS:
            while i < n and text[i] in SENTENCE_CLOSE_CHARS:
                buf.append(text[i])
                i += 1
            out.append("".join(buf).strip())
            buf = []
    rest = "".join(buf).strip()
    if rest:
        out.append(rest)
    return [s for s in out if s]


def detect_pauses(pcm: np.ndarray, sample_rate: int, audio_ms: int) -> List[Dict[str, int]]:
    """20ms 窓 RMS が -38 dBFS 以下で 160ms 以上続く無音区間を返す。"""
    win = max(1, int(round(sample_rate * PAUSE_WINDOW_MS / 1000.0)))
    n = pcm.size
    if n == 0:
        return []
    count = (n + win - 1) // win
    threshold = 10.0 ** (PAUSE_THRESHOLD_DBFS / 20.0)
    silent = np.zeros(count, dtype=bool)
    for k in range(count):
        seg = pcm[k * win:(k + 1) * win]
        if seg.size == 0:
            continue
        rms = float(np.sqrt(np.mean(np.square(seg, dtype=np.float64))))
        silent[k] = rms <= threshold
    pauses: List[Dict[str, int]] = []
    k = 0
    while k < count:
        if not silent[k]:
            k += 1
            continue
        j = k
        while j < count and silent[j]:
            j += 1
        start_ms = int(round(k * PAUSE_WINDOW_MS))
        end_ms = int(round(min(j, count) * PAUSE_WINDOW_MS))
        if end_ms > audio_ms:
            end_ms = audio_ms
        dur_ms = end_ms - start_ms
        if dur_ms >= PAUSE_MIN_MS and start_ms >= PAUSE_EDGE_MARGIN_MS and end_ms <= audio_ms - PAUSE_EDGE_MARGIN_MS:
            pauses.append({"start_ms": start_ms, "end_ms": end_ms, "dur_ms": dur_ms})
        k = j
    return pauses


def analyze_pcm(pcm: np.ndarray, sample_rate: int, step: Dict[str, object]) -> Dict[str, object]:
    """後処理済み PCM から音声長と生のポーズ区間を計測する。"""
    audio_ms = int(round(pcm.size / float(sample_rate) * 1000.0))
    pauses = detect_pauses(pcm, sample_rate, audio_ms)
    return {
        "text_sha1": speech_sha1(step),
        "audio_ms": audio_ms,
        "sample_rate": int(sample_rate),
        "pauses": pauses,
    }


# ---------------------------------------------------------------------------
# 文境界推定（モーラ重み + 無音ポーズ長の単調増加 DP）
# ---------------------------------------------------------------------------
_SMALL_KANA = set("ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ")


def char_speech_weight(ch: str) -> float:
    """1 文字あたりの発話時間重み（漢字≒2.1, かな≒1.0, 句読点・ダッシュは休止重み）。"""
    code = ord(ch)
    if ch in "、，,":
        return 0.7
    if ch in "。．.！？!?":
        return 0.2
    if ch in "…‥":
        return 1.0
    if ch in "—―–‐-－─":
        return 1.3
    if ch in "「」『』（）()【】〔〕〈〉《》\"'“”‘’":
        return 0.1
    if ch in "・：；:;":
        return 0.5
    if (0x4E00 <= code <= 0x9FFF) or (0x3400 <= code <= 0x4DBF) or (0x20000 <= code <= 0x2FFFF):
        return 2.1
    if 0x3041 <= code <= 0x3096 or 0x30A1 <= code <= 0x30FA:
        return 0.5 if ch in _SMALL_KANA else 1.0
    if ch == "ー":
        return 1.0
    if ch.isdigit() or (ch.isascii() and ch.isalnum()):
        return 1.0
    return 0.5


def text_speech_weight(text: str) -> float:
    return sum(char_speech_weight(ch) for ch in text)


def _speech_elapsed_to_time(exp_speech_ms: float, pauses: List[Dict[str, object]]) -> float:
    """無音ポーズを差し引いた発話経過時間から、実時間軸の時刻へ変換する。"""
    paused = 0.0
    for p in pauses:
        p_speech_start = float(p["start_ms"]) - paused
        if exp_speech_ms <= p_speech_start:
            return exp_speech_ms + paused
        paused += float(p["dur_ms"])
    return exp_speech_ms + paused


def compute_sentence_boundaries(
    sentences: List[str],
    audio_ms: int,
    pauses: List[Dict[str, object]],
) -> Dict[str, object]:
    """文境界を文末ポーズへ単調増加 DP で割り当てる。

    返り値:
      boundaries_ms  : [0, 境界mid..., audio_ms]（従来の est_start/end 用の境界時刻）
      boundary_mid_ms: boundaries_ms と同じ（実測タイムラインと比較しやすい別名）
      pause_indices  : 各文境界に割り当てた pauses の添字（-1 は補間）
    """
    n = len(sentences)
    if n <= 0:
        return {"boundaries_ms": [0.0], "boundary_mid_ms": [0.0], "pause_indices": []}
    if n == 1:
        return {
            "boundaries_ms": [0.0, float(audio_ms)],
            "boundary_mid_ms": [0.0, float(audio_ms)],
            "pause_indices": [],
        }

    ps = [
        (i, p)
        for i, p in enumerate(pauses)
        if float(p["dur_ms"]) > 0
        and float(p["start_ms"]) >= 0.0
        and float(p["end_ms"]) <= float(audio_ms)
    ]
    ps.sort(key=lambda ip: float(ip[1]["start_ms"]))

    weights = [max(0.1, text_speech_weight(s)) for s in sentences]
    total_w = sum(weights)
    total_pause = sum(float(p["dur_ms"]) for _, p in ps)
    speech_total = max(1.0, float(audio_ms) - total_pause)

    cumulative: List[float] = []
    acc = 0.0
    for w in weights[:-1]:
        acc += w
        cumulative.append(acc / total_w * speech_total)

    need = n - 1
    m = len(ps)
    chosen_indices: List[int] = []

    if m >= need:
        speech_elapsed: List[float] = []
        paused_before = 0.0
        for _, p in ps:
            speech_elapsed.append(float(p["start_ms"]) - paused_before)
            paused_before += float(p["dur_ms"])

        def match_cost(k: int, j: int) -> float:
            _, p = ps[j]
            dur = float(p["dur_ms"])
            dt = speech_elapsed[j] - cumulative[k]
            time_cost = (dt / BOUNDARY_DP_SIGMA_MS) ** 2
            len_cost = BOUNDARY_PAUSE_LEN_PENALTY * (
                1.0 - min(dur, BOUNDARY_PAUSE_LEN_CAP_MS) / BOUNDARY_PAUSE_LEN_CAP_MS
            )
            if dur < BOUNDARY_PAUSE_SHORT_MS:
                len_cost += BOUNDARY_PAUSE_SHORT_PENALTY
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
        chosen_indices = [ps[j][0] for j in chosen_local]
        mids = [float(ps[j][1]["mid_ms"]) for j in chosen_local]
    else:
        chosen_indices = [-1] * need
        mids = [_speech_elapsed_to_time(exp, ps) for exp in cumulative]

    boundaries = [0.0] + mids + [float(audio_ms)]
    for i in range(1, len(boundaries)):
        if boundaries[i] < boundaries[i - 1]:
            boundaries[i] = boundaries[i - 1]
        if boundaries[i] > float(audio_ms):
            boundaries[i] = float(audio_ms)
    return {
        "boundaries_ms": boundaries,
        "boundary_mid_ms": list(boundaries),
        "pause_indices": chosen_indices,
    }


_MEASURED_TIMINGS_CACHE: Optional[Dict[str, Dict[str, object]]] = None


def load_measured_timings() -> Dict[str, Dict[str, object]]:
    """02-kierkegaard-timings.json（実測＋Gemini 補正）があれば読み込む。"""
    global _MEASURED_TIMINGS_CACHE
    if _MEASURED_TIMINGS_CACHE is not None:
        return _MEASURED_TIMINGS_CACHE
    out: Dict[str, Dict[str, object]] = {}
    try:
        if os.path.exists(TIMINGS_PATH):
            with open(TIMINGS_PATH, "r", encoding="utf-8") as fp:
                doc = json.load(fp)
            for st in doc.get("steps", []):
                if isinstance(st, dict) and st.get("id"):
                    out[str(st["id"])] = st
    except Exception:
        out = {}
    _MEASURED_TIMINGS_CACHE = out
    return out


def measured_boundary_mids(step_id: str, audio_ms: int, n_sentences: int) -> Optional[List[float]]:
    """実測タイムラインの文境界 mid（0, 実測pause mid..., audio_ms）を返す。"""
    st = load_measured_timings().get(step_id)
    if not isinstance(st, dict):
        return None
    if int(st.get("audio_ms") or -1) != int(audio_ms):
        return None
    mids = st.get("boundary_mid_ms")
    if not isinstance(mids, list) or len(mids) != n_sentences + 1:
        return None
    try:
        vals = [float(v) for v in mids]
    except (TypeError, ValueError):
        return None
    if vals[0] != 0.0:
        return None
    for i in range(1, len(vals)):
        if vals[i] < vals[i - 1]:
            return None
    return vals


# ---------------------------------------------------------------------------
# 時刻表（JSON）組み立て
# ---------------------------------------------------------------------------
def build_step_entry(
    step: Dict[str, object], measured: Dict[str, object]
) -> Dict[str, object]:
    speech = step_speech(step)
    chars = len(speech)
    audio_ms = int(measured.get("audio_ms") or 0)
    pad_ms = step_pad_ms(step)
    slot_ms = int(round(audio_ms * VOICE_SCALE)) + pad_ms
    raw_pauses = measured.get("pauses") or []
    pauses: List[Dict[str, object]] = []
    for p in raw_pauses:
        start_ms = int(p["start_ms"])
        end_ms = int(p["end_ms"])
        mid_ms = int(round((start_ms + end_ms) / 2.0))
        dur_ms = end_ms - start_ms
        pauses.append(
            {
                "start_ms": start_ms,
                "end_ms": end_ms,
                "mid_ms": mid_ms,
                "dur_ms": dur_ms,
                "p_audio": round(mid_ms / audio_ms, 4) if audio_ms > 0 else 0.0,
                "p_slot": round(mid_ms / slot_ms, 4) if slot_ms > 0 else 0.0,
            }
        )

    sentences = split_sentences(speech)
    boundary_info = compute_sentence_boundaries(sentences, audio_ms, pauses)
    bounds: List[float] = [float(v) for v in boundary_info["boundaries_ms"]]
    # 実測タイムライン（measure-timings.py）があれば実音声を優先して補正する
    if audio_ms > 0 and sentences:
        measured_mids = measured_boundary_mids(str(step["id"]), audio_ms, len(sentences))
        if measured_mids is not None:
            bounds = measured_mids

    sentence_entries: List[Dict[str, object]] = []
    for i, s in enumerate(sentences):
        if slot_ms > 0:
            sp = round(bounds[i] / slot_ms, 4)
            ep = round(bounds[i + 1] / slot_ms, 4)
        else:
            sp = ep = 0.0
        sentence_entries.append(
            {
                "index": i,
                "text": s,
                "est_start_p_slot": sp,
                "est_end_p_slot": ep,
            }
        )

    return {
        "id": step["id"],
        "scene": step["scene"],
        "is_scene_end": bool(step.get("is_scene_end")),
        "chars": chars,
        "audio_ms": audio_ms,
        "pad_ms": pad_ms,
        "slot_ms": slot_ms,
        "chars_per_sec": round(chars / (audio_ms / 1000.0), 2) if audio_ms > 0 else 0.0,
        "pauses": pauses,
        "sentences": sentence_entries,
    }


# ---------------------------------------------------------------------------
# MP3 フォールバック（長さのみ: フレームヘッダを数える）
# ---------------------------------------------------------------------------
_MP3_SR = {
    3: [44100, 48000, 32000],  # MPEG1
    2: [22050, 24000, 16000],  # MPEG2
    0: [11025, 12000, 8000],   # MPEG2.5
}
_MP3_BR_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]
_MP3_BR_V2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]


def mp3_duration_ms(path: str) -> int:
    """MP3 のフレームヘッダから再生長（ms）を概算する（キャッシュ欠損時のフォールバック）。"""
    with open(path, "rb") as fp:
        data = fp.read()
    pos = 0
    if data[:3] == b"ID3" and len(data) >= 10:
        size = ((data[6] & 0x7F) << 21) | ((data[7] & 0x7F) << 14) | ((data[8] & 0x7F) << 7) | (data[9] & 0x7F)
        pos = 10 + size
    total_samples = 0
    sample_rate = 0
    n = len(data)
    while pos + 4 <= n:
        if data[pos] != 0xFF or (data[pos + 1] & 0xE0) != 0xE0:
            pos += 1
            continue
        b1 = data[pos + 1]
        b2 = data[pos + 2]
        b3 = data[pos + 3]
        version_bits = (b1 >> 3) & 0x03
        layer_bits = (b1 >> 1) & 0x03
        bitrate_idx = (b2 >> 4) & 0x0F
        sr_idx = (b2 >> 2) & 0x03
        padding = (b2 >> 1) & 0x01
        if version_bits == 1 or layer_bits != 1 or bitrate_idx in (0, 15) or sr_idx == 3:
            pos += 1
            continue
        version = 3 if version_bits == 3 else (2 if version_bits == 2 else 0)
        sr = _MP3_SR[version][sr_idx]
        br = (_MP3_BR_V1_L3 if version == 3 else _MP3_BR_V2_L3)[bitrate_idx] * 1000
        if br <= 0 or sr <= 0:
            pos += 1
            continue
        if version == 3:
            frame_size = (144 * br) // sr + padding
            samples = 1152
        else:
            frame_size = (72 * br) // sr + padding
            samples = 576
        if frame_size < 4:
            pos += 1
            continue
        sample_rate = sr
        total_samples += samples
        pos += frame_size
    if sample_rate <= 0:
        return 0
    return int(round(total_samples / float(sample_rate) * 1000.0))


# ---------------------------------------------------------------------------
# キャッシュ（中間計測）
# ---------------------------------------------------------------------------
def load_cache() -> Dict[str, Dict[str, object]]:
    if not os.path.exists(CACHE_PATH):
        return {}
    try:
        with open(CACHE_PATH, "r", encoding="utf-8") as fp:
            data = json.load(fp)
        steps = data.get("steps") if isinstance(data, dict) else None
        return steps if isinstance(steps, dict) else {}
    except (OSError, ValueError):
        return {}


def save_cache(cache: Dict[str, Dict[str, object]]) -> None:
    payload = json.dumps(
        {"version": 1, "voice": VOICE_NAME, "model": MODEL_NAME, "steps": cache},
        ensure_ascii=False,
        indent=1,
    ).encode("utf-8")
    atomic_write(CACHE_PATH, payload)


# ---------------------------------------------------------------------------
# 生成
# ---------------------------------------------------------------------------
def audio_path(step_id: str) -> str:
    return os.path.join(AUDIO_DIR, step_id + ".mp3")


def generate_step(step: Dict[str, object], api_key: str) -> Dict[str, object]:
    """1 ステップを生成し MP3 を保存、計測結果を返す。"""
    text = step_speech(step)
    wav_bytes = request_audio(text, VOICE_NAME, api_key)
    pcm, sample_rate = decode_wav_to_float(wav_bytes)
    pcm = trim_silence(pcm, sample_rate)
    pcm = normalize_rms(pcm)
    measured = analyze_pcm(pcm, sample_rate, step)
    mp3_bytes = encode_mp3(pcm, sample_rate)
    atomic_write(audio_path(str(step["id"])), mp3_bytes)
    measured["mp3_bytes"] = len(mp3_bytes)
    return measured


def build_pauses_document(entries: List[Dict[str, object]]) -> Dict[str, object]:
    total_audio = sum(int(e["audio_ms"]) for e in entries)
    total_pad = sum(int(e["pad_ms"]) for e in entries)
    total_slot = sum(int(e["slot_ms"]) for e in entries)
    total_chars = sum(int(e["chars"]) for e in entries)
    return {
        "episode": EPISODE_NAME,
        "source_script": SOURCE_SCRIPT,
        "model": MODEL_NAME,
        "voice": VOICE_NAME,
        "voice_scale": VOICE_SCALE,
        "pause_detection": {
            "window_ms": PAUSE_WINDOW_MS,
            "threshold_dbfs": PAUSE_THRESHOLD_DBFS,
            "min_ms": PAUSE_MIN_MS,
            "method": "20ms RMS window <= threshold, consecutive >= min_ms, edge margins excluded",
        },
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "total": {
            "steps": len(entries),
            "chars": total_chars,
            "audio_ms": total_audio,
            "pad_ms": total_pad,
            "slot_ms": total_slot,
            "chars_per_sec": round(total_chars / (total_audio / 1000.0), 2) if total_audio > 0 else 0.0,
        },
        "steps": entries,
    }


def write_pauses_document(entries: List[Dict[str, object]]) -> Dict[str, object]:
    doc = build_pauses_document(entries)
    payload = json.dumps(doc, ensure_ascii=False, indent=1).encode("utf-8")
    atomic_write(PAUSES_PATH, payload)
    return doc


def configure_stdio() -> None:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[attr-defined]
        except Exception:
            pass


def fmt_ms(ms: int) -> str:
    s = int(round(ms / 1000.0))
    return "{0}:{1:02d}".format(s // 60, s % 60)


def main(argv: Optional[List[str]] = None) -> int:
    configure_stdio()
    parser = argparse.ArgumentParser(
        description="app16 学問小話のナレーション TTS 生成＆ポーズ時刻表抽出"
    )
    parser.add_argument(
        "--episode",
        choices=["kierkegaard", "quantum"],
        default=DEFAULT_EPISODE,
        help="対象エピソード（既定 kierkegaard）",
    )
    parser.add_argument("--step", action="append", default=[], help="指定ステップのみ再生成（複数指定可）")
    parser.add_argument("--force", action="store_true", help="既存 MP3 を上書き再生成")
    parser.add_argument("--workers", type=int, default=2, help="並列数（既定 2）")
    parser.add_argument("--analyze-only", action="store_true", help="API を呼ばず時刻表だけ再生成")
    args = parser.parse_args(argv)

    apply_episode_config(args.episode)

    step_ids = [str(s["id"]) for s in STEPS]
    if len(step_ids) != len(set(step_ids)):
        sys.stderr.write("STEPS に重複した id があります\n")
        return 1
    if args.step:
        unknown = [s for s in args.step if s not in step_ids]
        if unknown:
            sys.stderr.write("未知のステップ id: {0}\n".format(", ".join(unknown)))
            return 1
        selected_ids = [s for s in step_ids if s in set(args.step)]
    else:
        selected_ids = list(step_ids)

    cache = load_cache()
    os.makedirs(AUDIO_DIR, exist_ok=True)

    failures: List[str] = []
    generated: List[str] = []

    if not args.analyze_only:
        todo: List[Dict[str, object]] = []
        for step in STEPS:
            sid = str(step["id"])
            if sid not in set(selected_ids):
                continue
            path = audio_path(sid)
            cached = cache.get(sid)
            up_to_date = (
                os.path.exists(path)
                and isinstance(cached, dict)
                and cached.get("text_sha1") == speech_sha1(step)
            )
            if args.step or args.force or not up_to_date:
                todo.append(step)

        if todo:
            api_key = read_api_key()
            workers = max(1, int(args.workers))
            print(
                "TTS 生成: {0} 本（model={1}, voice={2}, workers={3}）".format(
                    len(todo), MODEL_NAME, VOICE_NAME, workers
                )
            )
            with ThreadPoolExecutor(max_workers=workers) as pool:
                futures = {pool.submit(generate_step, step, api_key): step for step in todo}
                for fut in as_completed(futures):
                    step = futures[fut]
                    sid = str(step["id"])
                    try:
                        measured = fut.result()
                    except Exception as exc:  # noqa: BLE001
                        failures.append("{0}: {1}: {2}".format(sid, exc.__class__.__name__, exc))
                        print("  NG {0} ({1})".format(sid, exc.__class__.__name__))
                        continue
                    cache[sid] = measured
                    generated.append(sid)
                    cps = len(step_speech(step)) / (measured["audio_ms"] / 1000.0) if measured["audio_ms"] else 0.0
                    print(
                        "  OK {0} audio={1}ms ({2:.2f} chars/s) bytes={3}".format(
                            sid, measured["audio_ms"], cps, measured.get("mp3_bytes", 0)
                        )
                    )
            save_cache(cache)

    # 全 30 ステップの時刻表を組み立てる
    entries: List[Dict[str, object]] = []
    missing_audio: List[str] = []
    missing_cache: List[str] = []
    for step in STEPS:
        sid = str(step["id"])
        path = audio_path(sid)
        if not os.path.exists(path):
            missing_audio.append(sid)
            continue
        cached = cache.get(sid)
        if not isinstance(cached, dict) or cached.get("audio_ms") is None:
            # キャッシュが無い既存 MP3 は、長さだけフレーム解析で拾う（ポーズは空）
            measured = {
                "audio_ms": mp3_duration_ms(path),
                "pauses": [],
                "text_sha1": None,
            }
            missing_cache.append(sid)
        else:
            measured = cached
            if cached.get("text_sha1") != speech_sha1(step):
                missing_cache.append(sid)
        entries.append(build_step_entry(step, measured))

    if entries:
        doc = write_pauses_document(entries)
        total = doc["total"]
        print(
            "時刻表: {0}（{1} ステップ / 合計 audio {2} / slot {3} / {4:.2f} chars/s）".format(
                PAUSES_PATH,
                total["steps"],
                fmt_ms(int(total["audio_ms"])),
                fmt_ms(int(total["slot_ms"])),
                total["chars_per_sec"],
            )
        )
    else:
        print("時刻表: 出力対象の MP3 がありません")

    if generated:
        print("生成: {0} 本 / 失敗: {1} 本".format(len(generated), len(failures)))
    if missing_audio:
        print("MP3 未生成: " + ", ".join(missing_audio))
    if missing_cache:
        print("計測キャッシュなし（MP3長のみ参照）: " + ", ".join(missing_cache))
    for f in failures:
        print("FAIL " + f)

    # 発話速度チェック（目安 3.5〜8.5 文字/秒）
    for e in entries:
        cps = float(e["chars_per_sec"])
        if cps < CPS_WARN_MIN or cps > CPS_WARN_MAX:
            print(
                "WARN {0}: chars_per_sec={1:.2f}（目安 {2}〜{3}）".format(
                    e["id"], cps, CPS_WARN_MIN, CPS_WARN_MAX
                )
            )

    if failures or missing_audio or len(entries) != len(STEPS):
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
