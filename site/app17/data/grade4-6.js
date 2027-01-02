/* 漢字の成り立ち（app17）— 小学4年生 軽量v1メタデータ 第6バッチ
 * grade4-6（25字・配当順）
 * 収録字（25字）: 卒 孫 帯 隊 達 単 置 仲 沖 兆 低 底 的 典 伝 徒 努 灯 働 特 徳 栃 奈 梨 熱
 * 成り立ち分類: 象形 31字 / 指事 1字 / 会意 51字 / 形声 119字（小4全202字中）
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（小4で新出の主要な部首・音符）
  const componentOrigins = {
    "㒸": "豕（ぶた）に八を添えた形。隊・遂などの音「タイ・スイ」を表す部品です。",
    "羍": "羊と大を合わせた形。達などの音「タツ」を表す部品です。",
    "氐": "低い土手や根を表す形。低・底などの音「テイ」を表す部品です。",
    "勺": "柄のついたしゃもじの形。約・的などの音「シャク・テキ」を表す部品です。",
    "奴": "手で女をとらえる形。努・奴などの音「ド」を表す部品です。",
    "㥁": "直（まっすぐ）と心を合わせた形。徳などの音「トク」を表す部品です。",
    "利": "稲を刀で刈る形。梨・利などの音「リ」を表す部品です。",
    "埶": "土に手で木を植える形。熱・勢などの音「ネツ」にかかわる部品です。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "卒": {
      "title": "「卒」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "兵士の衣服にしるしをつけた形を写した象形文字です。おわる、兵士の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ソツ」、訓読みは「なし」です。「卒、卒業」などの言葉に使われます。"
        }
      ]
    },
    "孫": {
      "title": "「孫」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "子（子）と、つながる糸（糸）を合わせ、子から続く子孫を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ソン」、訓読みは「まご」です。「孫、子孫」などの言葉に使われます。"
        }
      ]
    },
    "帯": {
      "title": "「帯」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "腰に巻くおびに飾りをつけた形から「おび」「おびる」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「タイ」、訓読みは「お・びる・おび」です。「帯、包帯」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『帶』と書き、腰に巻いたおびと垂れ下がる飾りを表していました。新字体では上の部分が簡略化されて「帯」になりました。"
        }
      ]
    },
    "隊": {
      "title": "「隊」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「丘や村（阝）」が意味を、「タイ（㒸）」が音を表す形声文字です。丘（阝）と、音を表す「㒸」を合わせた形声文字です。人の集まり、くみの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「タイ」、訓読みは「なし」です。「隊、軍隊」などの言葉に使われます。"
        }
      ]
    },
    "達": {
      "title": "「達」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「道（辶）」が意味を、「タツ（羍）」が音を表す形声文字です。道（辶）と、音を表す「羍（タツ）」を合わせた形声文字です。とおる、とどく、すぐれた人の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「タツ」、訓読みは「なし」です。「達、友達」などの言葉に使われます。"
        }
      ]
    },
    "単": {
      "title": "「単」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "先のとがった盾のような形を写した象形文字です。ひとつ、ひとえの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「タン」、訓読みは「なし」です。「単、簡単」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『單』と書き、上の部分に二つの「口」がありました。新字体では簡略化されて「単」になりました。"
        }
      ]
    },
    "置": {
      "title": "「置」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「網（罒）」が意味を、「チ（直）」が音を表す形声文字です。網（罒）と、音を表す「直（チ）」を合わせた形声文字です。おく、すえる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「チ」、訓読みは「お・く」です。「置く、位置」などの言葉に使われます。"
        }
      ]
    },
    "仲": {
      "title": "「仲」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「人（亻）」が意味を、「チュウ（中）」が音を表す形声文字です。人（亻）と、音を表す「中（チュウ）」を合わせた形声文字です。なか、間柄の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「チュウ」、訓読みは「なか」です。「仲、仲間」などの言葉に使われます。"
        }
      ]
    },
    "沖": {
      "title": "「沖」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「水（氵）」が意味を、「チュウ（中）」が音を表す形声文字です。水（氵）と、音を表す「中（チュウ）」を合わせた形声文字です。おき、沖合の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「チュウ」、訓読みは「おき」です。「沖、沖縄」などの言葉に使われます。"
        }
      ]
    },
    "兆": {
      "title": "「兆」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "亀の甲を焼いてできたひび割れの形を写した象形文字です。きざし、数の単位の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「チョウ」、訓読みは「きざ・す・きざ・し」です。「兆、前兆」などの言葉に使われます。"
        }
      ]
    },
    "低": {
      "title": "「低」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「人（亻）」が意味を、「テイ（氐）」が音を表す形声文字です。人（亻）と、音を表す「氐（テイ）」を合わせた形声文字です。ひくい、ひくめる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「テイ」、訓読みは「ひく・い・ひく・める・ひく・まる」です。「低い、低」などの言葉に使われます。"
        }
      ]
    },
    "底": {
      "title": "「底」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「建物（广）」が意味を、「テイ（氐）」が音を表す形声文字です。建物（广）と、音を表す「氐（テイ）」を合わせた形声文字です。そこ、いちばん下の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「テイ」、訓読みは「そこ」です。「底、底力」などの言葉に使われます。"
        }
      ]
    },
    "的": {
      "title": "「的」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「白（白）」が意味を、「テキ（勺）」が音を表す形声文字です。白（白）と、音を表す「勺（テキ）」を合わせた形声文字です。まと、あきらかな意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「テキ」、訓読みは「まと」です。「的、目的」などの言葉に使われます。"
        }
      ]
    },
    "典": {
      "title": "「典」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "机の上に神聖な書物（冊）をのせた形から、のり、てほんの意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「テン」、訓読みは「なし」です。「典、辞典」などの言葉に使われます。"
        }
      ]
    },
    "伝": {
      "title": "「伝」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「人（亻）」が意味を、「デン（云）」が音を表す形声文字です。人（亻）と、音を表す「云（デン）」を合わせた形声文字です。つたえる、つたわる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「デン」、訓読みは「つた・わる・つた・える・つた・う」です。「伝える、伝」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『傳』と書き、右のつくりに「專」を使っていました。新字体では「云」に簡略化されて「伝」になりました。"
        }
      ]
    },
    "徒": {
      "title": "「徒」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「歩く道（彳）」が意味を、「ト（土）」が音を表す形声文字です。歩く道（彳）と、音を表す「土（ト）」を合わせた形声文字です。なかま、ともがらの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ト」、訓読みは「なし」です。「徒、生徒」などの言葉に使われます。"
        }
      ]
    },
    "努": {
      "title": "「努」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「力（力）」が意味を、「ド（奴）」が音を表す形声文字です。力（力）と、音を表す「奴（ド）」を合わせた形声文字です。つとめる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ド」、訓読みは「つと・める」です。「努める、努力」などの言葉に使われます。"
        }
      ]
    },
    "灯": {
      "title": "「灯」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「火（火）」が意味を、「トウ（丁）」が音を表す形声文字です。火（火）と、音を表す「丁（トウ）」を合わせた形声文字です。あかり、ひの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「トウ」、訓読みは「ひ」です。「灯、電灯」などの言葉に使われます。"
        }
      ]
    },
    "働": {
      "title": "「働」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "人（亻）と動く（動）を合わせて作られた国字で、人がはたらくことを表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ドウ」、訓読みは「はたら・く」です。「働く、労働」などの言葉に使われます。"
        }
      ]
    },
    "特": {
      "title": "「特」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「牛（牛）」が意味を、「トク（寺）」が音を表す形声文字です。牛（牛）と、音を表す「寺（トク）」を合わせた形声文字です。すぐれた、とくべつの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「トク」、訓読みは「なし」です。「特、特別」などの言葉に使われます。"
        }
      ]
    },
    "徳": {
      "title": "「徳」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「歩く道（彳）」が意味を、「トク（㥁）」が音を表す形声文字です。歩く道（彳）と、音を表す「㥁（トク）」を合わせた形声文字です。正しい行い、めぐみの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「トク」、訓読みは「なし」です。「徳、道徳」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『德』と書き、心のうえの横棒（一）がない形でした。新字体では横棒を加えて「徳」と書くようになりました。"
        }
      ]
    },
    "栃": {
      "title": "「栃」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "木（木）と、厂・万の形を合わせて作られた国字で、とちの木を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「なし」、訓読みは「とち」です。「栃、栃木」などの言葉に使われます。"
        }
      ]
    },
    "奈": {
      "title": "「奈」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "大（大）と示（祭壇）を合わせ、神に供える木を表した会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ナ」、訓読みは「なし」です。「奈、奈良」などの言葉に使われます。"
        }
      ]
    },
    "梨": {
      "title": "「梨」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「木（き）」が意味を、「リ（利）」が音を表す形声文字です。木（木）と、音を表す「利（リ）」を合わせた形声文字です。なしの木、なしの実の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「リ」、訓読みは「なし」です。「梨、山梨」などの言葉に使われます。"
        }
      ]
    },
    "熱": {
      "title": "「熱」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「火（灬）」が意味を、「ネツ（埶）」が音を表す形声文字です。火（灬）と、音を表す「埶（ネツ）」を合わせた形声文字です。あつい意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ネツ」、訓読みは「あつ・い」です。「熱い、熱」などの言葉に使われます。"
        }
      ]
    }
  };

  const items = [
    {
      "char": "卒",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "そつ",
      "on": [
        "ソツ"
      ],
      "kun": [],
      "category": "象形",
      "memo": "兵士の衣服にしるしをつけた形を写した象形文字です。おわる、兵士の意味です。",
      "memoParts": [
        {
          "text": "兵士の衣服にしるしをつけた形を写した象形文字です。おわる、兵士の意味です。"
        }
      ],
      "strokes": [
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        }
      ]
    },
    {
      "char": "孫",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "まご",
      "on": [
        "ソン"
      ],
      "kun": [
        "まご"
      ],
      "category": "会意",
      "memo": "子（子）と、つながる糸（糸）を合わせ、子から続く子孫を表す会意文字です。",
      "memoParts": [
        {
          "text": "子（子）と、つながる糸（糸）を合わせ、子から続く子孫を表す会意文字です。"
        }
      ],
      "strokes": [
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        }
      ]
    },
    {
      "char": "帯",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "おびる",
      "on": [
        "タイ"
      ],
      "kun": [
        "お・びる",
        "おび"
      ],
      "category": "会意",
      "memo": "腰に巻くおびに飾りをつけた形から「おび」「おびる」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "腰に巻くおびに飾りをつけた形から「おび」「おびる」の意味を表す会意文字です。"
        }
      ],
      "strokes": [
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        }
      ]
    },
    {
      "char": "隊",
      "grade": 4,
      "gyo": "た",
      "sortKana": "たい",
      "on": [
        "タイ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "阝",
      "phoneticPart": "㒸",
      "memo": "丘や村（阝）の意味と、音を表す「タイ（㒸）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "丘や村（阝）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "タイ（㒸）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "達",
      "grade": 4,
      "gyo": "た",
      "sortKana": "たつ",
      "on": [
        "タツ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "辶",
      "phoneticPart": "羍",
      "memo": "道（辶）の意味と、音を表す「タツ（羍）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "道（辶）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "タツ（羍）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        }
      ]
    },
    {
      "char": "単",
      "grade": 4,
      "gyo": "た",
      "sortKana": "たん",
      "on": [
        "タン"
      ],
      "kun": [],
      "category": "象形",
      "memo": "先のとがった盾のような形を写した象形文字です。ひとつ、ひとえの意味です。",
      "memoParts": [
        {
          "text": "先のとがった盾のような形を写した象形文字です。ひとつ、ひとえの意味です。"
        }
      ],
      "strokes": [
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        }
      ]
    },
    {
      "char": "置",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "おく",
      "on": [
        "チ"
      ],
      "kun": [
        "お・く"
      ],
      "category": "形声",
      "semanticPart": "罒",
      "phoneticPart": "直",
      "memo": "網（罒）の意味と、音を表す「チ（直）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "網（罒）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "チ（直）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "仲",
      "grade": 4,
      "gyo": "な",
      "sortKana": "なか",
      "on": [
        "チュウ"
      ],
      "kun": [
        "なか"
      ],
      "category": "形声",
      "semanticPart": "亻",
      "phoneticPart": "中",
      "memo": "人（亻）の意味と、音を表す「チュウ（中）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "人（亻）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "チュウ（中）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "沖",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "おき",
      "on": [
        "チュウ"
      ],
      "kun": [
        "おき"
      ],
      "category": "形声",
      "semanticPart": "氵",
      "phoneticPart": "中",
      "memo": "水（氵）の意味と、音を表す「チュウ（中）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "水（氵）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "チュウ（中）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "兆",
      "grade": 4,
      "gyo": "か",
      "sortKana": "きざす",
      "on": [
        "チョウ"
      ],
      "kun": [
        "きざ・す",
        "きざ・し"
      ],
      "category": "象形",
      "memo": "亀の甲を焼いてできたひび割れの形を写した象形文字です。きざし、数の単位の意味です。",
      "memoParts": [
        {
          "text": "亀の甲を焼いてできたひび割れの形を写した象形文字です。きざし、数の単位の意味です。"
        }
      ],
      "strokes": [
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        }
      ]
    },
    {
      "char": "低",
      "grade": 4,
      "gyo": "は",
      "sortKana": "ひくい",
      "on": [
        "テイ"
      ],
      "kun": [
        "ひく・い",
        "ひく・める",
        "ひく・まる"
      ],
      "category": "形声",
      "semanticPart": "亻",
      "phoneticPart": "氐",
      "memo": "人（亻）の意味と、音を表す「テイ（氐）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "人（亻）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "テイ（氐）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "底",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "そこ",
      "on": [
        "テイ"
      ],
      "kun": [
        "そこ"
      ],
      "category": "形声",
      "semanticPart": "广",
      "phoneticPart": "氐",
      "memo": "建物（广）の意味と、音を表す「テイ（氐）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "建物（广）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "テイ（氐）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "的",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "まと",
      "on": [
        "テキ"
      ],
      "kun": [
        "まと"
      ],
      "category": "形声",
      "semanticPart": "白",
      "phoneticPart": "勺",
      "memo": "白（白）の意味と、音を表す「テキ（勺）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "白（白）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "テキ（勺）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "典",
      "grade": 4,
      "gyo": "た",
      "sortKana": "てん",
      "on": [
        "テン"
      ],
      "kun": [],
      "category": "会意",
      "memo": "机の上に神聖な書物（冊）をのせた形から、のり、てほんの意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "机の上に神聖な書物（冊）をのせた形から、のり、てほんの意味を表す会意文字です。"
        }
      ],
      "strokes": [
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        }
      ]
    },
    {
      "char": "伝",
      "grade": 4,
      "gyo": "た",
      "sortKana": "つたわる",
      "on": [
        "デン"
      ],
      "kun": [
        "つた・わる",
        "つた・える",
        "つた・う"
      ],
      "category": "形声",
      "semanticPart": "亻",
      "phoneticPart": "云",
      "memo": "人（亻）の意味と、音を表す「デン（云）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "人（亻）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "デン（云）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "徒",
      "grade": 4,
      "gyo": "た",
      "sortKana": "と",
      "on": [
        "ト"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "彳",
      "phoneticPart": "土",
      "memo": "歩く道（彳）の意味と、音を表す「ト（土）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "歩く道（彳）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ト（土）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "努",
      "grade": 4,
      "gyo": "た",
      "sortKana": "つとめる",
      "on": [
        "ド"
      ],
      "kun": [
        "つと・める"
      ],
      "category": "形声",
      "semanticPart": "力",
      "phoneticPart": "奴",
      "memo": "力（力）の意味と、音を表す「ド（奴）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "力（力）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ド（奴）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        }
      ]
    },
    {
      "char": "灯",
      "grade": 4,
      "gyo": "は",
      "sortKana": "ひ",
      "on": [
        "トウ"
      ],
      "kun": [
        "ひ"
      ],
      "category": "形声",
      "semanticPart": "火",
      "phoneticPart": "丁",
      "memo": "火（火）の意味と、音を表す「トウ（丁）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "火（火）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "トウ（丁）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "働",
      "grade": 4,
      "gyo": "は",
      "sortKana": "はたらく",
      "on": [
        "ドウ"
      ],
      "kun": [
        "はたら・く"
      ],
      "category": "会意",
      "memo": "人（亻）と動く（動）を合わせて作られた国字で、人がはたらくことを表す会意文字です。",
      "memoParts": [
        {
          "text": "人（亻）と動く（動）を合わせて作られた国字で、人がはたらくことを表す会意文字です。"
        }
      ],
      "strokes": [
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        }
      ]
    },
    {
      "char": "特",
      "grade": 4,
      "gyo": "た",
      "sortKana": "とく",
      "on": [
        "トク"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "牛",
      "phoneticPart": "寺",
      "memo": "牛（牛）の意味と、音を表す「トク（寺）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "牛（牛）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "トク（寺）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "徳",
      "grade": 4,
      "gyo": "た",
      "sortKana": "とく",
      "on": [
        "トク"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "彳",
      "phoneticPart": "㥁",
      "memo": "歩く道（彳）の意味と、音を表す「トク（㥁）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "歩く道（彳）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "トク（㥁）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "栃",
      "grade": 4,
      "gyo": "た",
      "sortKana": "とち",
      "on": [],
      "kun": [
        "とち"
      ],
      "category": "会意",
      "memo": "木（木）と、厂・万の形を合わせて作られた国字で、とちの木を表す会意文字です。",
      "memoParts": [
        {
          "text": "木（木）と、厂・万の形を合わせて作られた国字で、とちの木を表す会意文字です。"
        }
      ],
      "strokes": [
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        }
      ]
    },
    {
      "char": "奈",
      "grade": 4,
      "gyo": "な",
      "sortKana": "な",
      "on": [
        "ナ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "大（大）と示（祭壇）を合わせ、神に供える木を表した会意文字です。",
      "memoParts": [
        {
          "text": "大（大）と示（祭壇）を合わせ、神に供える木を表した会意文字です。"
        }
      ],
      "strokes": [
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        },
        {
          "role": "main"
        }
      ]
    },
    {
      "char": "梨",
      "grade": 4,
      "gyo": "な",
      "sortKana": "なし",
      "on": [
        "リ"
      ],
      "kun": [
        "なし"
      ],
      "category": "形声",
      "semanticPart": "木",
      "phoneticPart": "利",
      "memo": "木（き）の意味と、音を表す「リ（利）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "木（き）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "リ（利）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        }
      ]
    },
    {
      "char": "熱",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "あつい",
      "on": [
        "ネツ"
      ],
      "kun": [
        "あつ・い"
      ],
      "category": "形声",
      "semanticPart": "灬",
      "phoneticPart": "埶",
      "memo": "火（灬）の意味と、音を表す「ネツ（埶）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "火（灬）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ネツ（埶）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた形声文字"
        }
      ],
      "strokes": [
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "phonetic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        },
        {
          "role": "semantic"
        }
      ]
    }
  ];

  // 全収録字の最終段階を KanjiVG 公式現代字形へ統一
  items.forEach(function (item) {
    Core.withKvgModern(item, item.char);
  });

  Core.registerPart({
    componentOrigins: componentOrigins,
    originNotes: originNotes,
    items: items
  });
})();
