/* 漢字の成り立ち（app17）— 小学4年生 軽量v1メタデータ 第2バッチ
 * grade4-2（26字・配当順）
 * 収録字（26字）: 完 官 管 関 観 願 岐 希 季 旗 器 機 議 求 泣 給 挙 漁 共 協 鏡 競 極 熊 訓 軍
 * 成り立ち分類: 象形 31字 / 指事 1字 / 会意 51字 / 形声 119字（小4全202字中）
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（小4で新出の主要な部首・音符）
  const componentOrigins = {
    "关": "門を閉ざす形の部品。関などの音「カン」を表す部品です。",
    "雚": "水鳥の形。観・歓などの音「カン」を表す部品です。",
    "原": "泉から水がわき出る形。願・原などの音「ゲン・ガン」を表す部品です。",
    "支": "手にえだを持つ形。岐・支などの音「キ・シ」を表す部品です。",
    "幾": "機織りや小さな糸の形。機・幾などの音「キ」を表す部品です。",
    "與": "両手でものを差し上げる形。挙・与などの音「キョ・ヨ」を表す部品です。",
    "劦": "三つの力を合わせた形。協などの音「キョウ」を表します。",
    "竟": "音や人を表す形。鏡・境などの音「キョウ」を表す部品です。",
    "亟": "急ぐことを表す形。極などの音「キョク」を表す部品です。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "完": {
      "title": "「完」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「家の屋根（宀）」が意味を、「カン（元）」が音を表す形声文字です。家の屋根（宀）の下がすべて整うことから、まったい意味を表す形声文字です。「元（カン）」の音を含みます。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カン」、訓読みは「なし」です。「完、完成」などの言葉に使われます。"
        }
      ]
    },
    "官": {
      "title": "「官」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "家（宀）の中に役所の部屋が並ぶ形を表す会意文字です。役人、役所の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カン」、訓読みは「なし」です。「官、警官」などの言葉に使われます。"
        }
      ]
    },
    "管": {
      "title": "「管」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「竹（竹）」が意味を、「カン（官）」が音を表す形声文字です。竹（竹）で作った吹く楽器を表し、音を表す「官（カン）」を合わせた形声文字です。くだの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カン」、訓読みは「くだ」です。「管、水道管」などの言葉に使われます。"
        }
      ]
    },
    "関": {
      "title": "「関」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「門（門）」が意味を、「カン（关）」が音を表す形声文字です。門（門）を閉ざして中に入らせない形から、せき、かかわる意味を表す形声文字です。「关（カン）」の音を含みます。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カン」、訓読みは「せき・かか・わる」です。「関、関係」などの言葉に使われます。"
        }
      ]
    },
    "観": {
      "title": "「観」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「見る（見）」が意味を、「カン（雚）」が音を表す形声文字です。見る（見）の意味と、音を表す「雚（カン）」を合わせた形声文字です。じっくり見る意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カン」、訓読みは「なし」です。「観、観察」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『觀』と書き、左のつくりに画数の多い「雚」を使っていました。新字体では簡略化されて「観」になりました。"
        }
      ]
    },
    "願": {
      "title": "「願」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「頭（頁）」が意味を、「ガン（原）」が音を表す形声文字です。頭（頁）でうなずきながらねがう意味と、音を表す「原（ガン）」を合わせた形声文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ガン」、訓読みは「ねが・う」です。「願う、願」などの言葉に使われます。"
        }
      ]
    },
    "岐": {
      "title": "「岐」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「山（やま）」が意味を、「キ（支）」が音を表す形声文字です。山（山）と、音を表す「支（キ）」を合わせた形声文字です。道が分かれる場所の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キ」、訓読みは「なし」です。「岐、岐阜」などの言葉に使われます。"
        }
      ]
    },
    "希": {
      "title": "「希」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "布に織り目を通す形から、まばら・まれの意味を表す会意文字です。また「のぞむ」の意味にも使います。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キ」、訓読みは「なし」です。「希、希望」などの言葉に使われます。"
        }
      ]
    },
    "季": {
      "title": "「季」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "稲（禾）と幼い子（子）を合わせ、稲の実る時期から「季節」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キ」、訓読みは「なし」です。「季、季節」などの言葉に使われます。"
        }
      ]
    },
    "旗": {
      "title": "「旗」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「はた（方）」が意味を、「キ（其）」が音を表す形声文字です。はた（方＋𠂉）と、音を表す「其（キ）」を合わせた形声文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キ」、訓読みは「はた」です。「旗、国旗」などの言葉に使われます。"
        }
      ]
    },
    "器": {
      "title": "「器」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "四つの口（容器）と犬を合わせ、食器や道具を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キ」、訓読みは「うつわ」です。「器、食器」などの言葉に使われます。"
        }
      ]
    },
    "機": {
      "title": "「機」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「木（き）」が意味を、「キ（幾）」が音を表す形声文字です。木で作ったしかけを表す「木」と、音を表す「幾（キ）」を合わせた形声文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キ」、訓読みは「はた」です。「機、機械」などの言葉に使われます。"
        }
      ]
    },
    "議": {
      "title": "「議」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「言葉（言）」が意味を、「ギ（義）」が音を表す形声文字です。言葉（言）で意見を交わす意味と、音を表す「義（ギ）」を合わせた形声文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ギ」、訓読みは「なし」です。「議、会議」などの言葉に使われます。"
        }
      ]
    },
    "求": {
      "title": "「求」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "たくさんの足のある虫の形を写した象形文字で、後に「もとめる」の意味に使われるようになりました。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キュウ」、訓読みは「もと・める」です。「求める、要求」などの言葉に使われます。"
        }
      ]
    },
    "泣": {
      "title": "「泣」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「水（氵）」が意味を、「キュウ（立）」が音を表す形声文字です。水（氵）と、音を表す「立（キュウ）」を合わせた形声文字です。声を上げてなく意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キュウ」、訓読みは「な・く」です。「泣く、泣」などの言葉に使われます。"
        }
      ]
    },
    "給": {
      "title": "「給」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「糸（いとへん）」が意味を、「キュウ（合）」が音を表す形声文字です。糸（糸）と、音を表す「合（キュウ）」を合わせた形声文字です。物をたまわる、供給する意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キュウ」、訓読みは「なし」です。「給、給食」などの言葉に使われます。"
        }
      ]
    },
    "挙": {
      "title": "「挙」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「手（手）」が意味を、「キョ（與）」が音を表す形声文字です。手（手）を上げる形と、音を表す「與（キョ）」を合わせた形声文字です。あげる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キョ」、訓読みは「あ・げる・あ・がる」です。「挙げる、挙」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『舉』と書き、両手で高い台や物をもち上げる姿を表していました。新字体では上の部分が簡略化されて「挙」になりました。"
        }
      ]
    },
    "漁": {
      "title": "「漁」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「水（氵）」が意味を、「ギョ（魚）」が音を表す形声文字です。水（氵）と、音を表す「魚（ギョ）」を合わせた形声文字です。魚をとる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ギョ・リョウ」、訓読みは「なし」です。「漁、漁業」などの言葉に使われます。"
        }
      ]
    },
    "共": {
      "title": "「共」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "両手（廾）で物をささげ持つ形から、ともにする意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キョウ」、訓読みは「とも」です。「共、共通」などの言葉に使われます。"
        }
      ]
    },
    "協": {
      "title": "「協」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「十（十）」が意味を、「キョウ（劦）」が音を表す形声文字です。十（多くの力）と、音を表す「劦（キョウ）」を合わせた形声文字です。力を合わせる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キョウ」、訓読みは「なし」です。「協、協力」などの言葉に使われます。"
        }
      ]
    },
    "鏡": {
      "title": "「鏡」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「金属（金）」が意味を、「キョウ（竟）」が音を表す形声文字です。金属（金）と、音を表す「竟（キョウ）」を合わせた形声文字です。姿を映すかがみの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キョウ」、訓読みは「かがみ」です。「鏡、望遠鏡」などの言葉に使われます。"
        }
      ]
    },
    "競": {
      "title": "「競」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "二人が並んで走り、きそう形から「あらそう」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キョウ・ケイ」、訓読みは「きそ・う・せ・る」です。「競う、競争」などの言葉に使われます。"
        }
      ]
    },
    "極": {
      "title": "「極」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「木（き）」が意味を、「キョク（亟）」が音を表す形声文字です。木で作ったむなぎ（屋根の最も高い所）を表す「木」と、音を表す「亟（キョク）」を合わせた形声文字です。きわみの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キョク・ゴク」、訓読みは「きわ・める・きわ・まる・きわ・み」です。「極める、極」などの言葉に使われます。"
        }
      ]
    },
    "熊": {
      "title": "「熊」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「熊（能）」が意味を、「ユウ（灬）」が音を表す形声文字です。熊を表す「能」と、音を表す「灬（ユウ）」を合わせた形声文字です。くまの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ユウ」、訓読みは「くま」です。「熊、熊本」などの言葉に使われます。"
        }
      ]
    },
    "訓": {
      "title": "「訓」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「言葉（言）」が意味を、「クン（川）」が音を表す形声文字です。言葉（言）と、音を表す「川（クン）」を合わせた形声文字です。おしえる、教えの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「クン」、訓読みは「なし」です。「訓、訓練」などの言葉に使われます。"
        }
      ]
    },
    "軍": {
      "title": "「軍」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "車（車）をぐるりと取り囲む陣営の形から「いくさ」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「グン」、訓読みは「なし」です。「軍、軍隊」などの言葉に使われます。"
        }
      ]
    }
  };

  const items = [
    {
      "char": "完",
      "grade": 4,
      "gyo": "か",
      "sortKana": "かん",
      "on": [
        "カン"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "宀",
      "phoneticPart": "元",
      "memo": "家の屋根（宀）の意味と、音を表す「カン（元）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "家の屋根（宀）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "カン（元）",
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
      "char": "官",
      "grade": 4,
      "gyo": "か",
      "sortKana": "かん",
      "on": [
        "カン"
      ],
      "kun": [],
      "category": "会意",
      "memo": "家（宀）の中に役所の部屋が並ぶ形を表す会意文字です。役人、役所の意味です。",
      "memoParts": [
        {
          "text": "家（宀）の中に役所の部屋が並ぶ形を表す会意文字です。役人、役所の意味です。"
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
      "char": "管",
      "grade": 4,
      "gyo": "か",
      "sortKana": "くだ",
      "on": [
        "カン"
      ],
      "kun": [
        "くだ"
      ],
      "category": "形声",
      "semanticPart": "竹",
      "phoneticPart": "官",
      "memo": "竹（竹）の意味と、音を表す「カン（官）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "竹（竹）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "カン（官）",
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
      "char": "関",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "せき",
      "on": [
        "カン"
      ],
      "kun": [
        "せき",
        "かか・わる"
      ],
      "category": "形声",
      "semanticPart": "門",
      "phoneticPart": "关",
      "memo": "門（門）の意味と、音を表す「カン（关）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "門（門）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "カン（关）",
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
      "char": "観",
      "grade": 4,
      "gyo": "か",
      "sortKana": "かん",
      "on": [
        "カン"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "見",
      "phoneticPart": "雚",
      "memo": "見る（見）の意味と、音を表す「カン（雚）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "見る（見）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "カン（雚）",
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
      "char": "願",
      "grade": 4,
      "gyo": "な",
      "sortKana": "ねがう",
      "on": [
        "ガン"
      ],
      "kun": [
        "ねが・う"
      ],
      "category": "形声",
      "semanticPart": "頁",
      "phoneticPart": "原",
      "memo": "頭（頁）の意味と、音を表す「ガン（原）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "頭（頁）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ガン（原）",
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
      "char": "岐",
      "grade": 4,
      "gyo": "か",
      "sortKana": "き",
      "on": [
        "キ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "山",
      "phoneticPart": "支",
      "memo": "山（やま）の意味と、音を表す「キ（支）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "山（やま）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "キ（支）",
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
      "char": "希",
      "grade": 4,
      "gyo": "か",
      "sortKana": "き",
      "on": [
        "キ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "布に織り目を通す形から、まばら・まれの意味を表す会意文字です。また「のぞむ」の意味にも使います。",
      "memoParts": [
        {
          "text": "布に織り目を通す形から、まばら・まれの意味を表す会意文字です。また「のぞむ」の意味にも使います。"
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
        }
      ]
    },
    {
      "char": "季",
      "grade": 4,
      "gyo": "か",
      "sortKana": "き",
      "on": [
        "キ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "稲（禾）と幼い子（子）を合わせ、稲の実る時期から「季節」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "稲（禾）と幼い子（子）を合わせ、稲の実る時期から「季節」の意味を表す会意文字です。"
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
      "char": "旗",
      "grade": 4,
      "gyo": "は",
      "sortKana": "はた",
      "on": [
        "キ"
      ],
      "kun": [
        "はた"
      ],
      "category": "形声",
      "semanticPart": "方",
      "phoneticPart": "其",
      "memo": "はた（方）の意味と、音を表す「キ（其）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "はた（方）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "キ（其）",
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
      "char": "器",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "うつわ",
      "on": [
        "キ"
      ],
      "kun": [
        "うつわ"
      ],
      "category": "会意",
      "memo": "四つの口（容器）と犬を合わせ、食器や道具を表す会意文字です。",
      "memoParts": [
        {
          "text": "四つの口（容器）と犬を合わせ、食器や道具を表す会意文字です。"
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
      "char": "機",
      "grade": 4,
      "gyo": "は",
      "sortKana": "はた",
      "on": [
        "キ"
      ],
      "kun": [
        "はた"
      ],
      "category": "形声",
      "semanticPart": "木",
      "phoneticPart": "幾",
      "memo": "木（き）の意味と、音を表す「キ（幾）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "木（き）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "キ（幾）",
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
      "char": "議",
      "grade": 4,
      "gyo": "か",
      "sortKana": "ぎ",
      "on": [
        "ギ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "言",
      "phoneticPart": "義",
      "memo": "言葉（言）の意味と、音を表す「ギ（義）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "言葉（言）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ギ（義）",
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
      "char": "求",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "もとめる",
      "on": [
        "キュウ"
      ],
      "kun": [
        "もと・める"
      ],
      "category": "象形",
      "memo": "たくさんの足のある虫の形を写した象形文字で、後に「もとめる」の意味に使われるようになりました。",
      "memoParts": [
        {
          "text": "たくさんの足のある虫の形を写した象形文字で、後に「もとめる」の意味に使われるようになりました。"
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
        }
      ]
    },
    {
      "char": "泣",
      "grade": 4,
      "gyo": "な",
      "sortKana": "なく",
      "on": [
        "キュウ"
      ],
      "kun": [
        "な・く"
      ],
      "category": "形声",
      "semanticPart": "氵",
      "phoneticPart": "立",
      "memo": "水（氵）の意味と、音を表す「キュウ（立）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "水（氵）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "キュウ（立）",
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
      "char": "給",
      "grade": 4,
      "gyo": "か",
      "sortKana": "きゅう",
      "on": [
        "キュウ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "糸",
      "phoneticPart": "合",
      "memo": "糸（いとへん）の意味と、音を表す「キュウ（合）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "糸（いとへん）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "キュウ（合）",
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
      "char": "挙",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "あげる",
      "on": [
        "キョ"
      ],
      "kun": [
        "あ・げる",
        "あ・がる"
      ],
      "category": "形声",
      "semanticPart": "手",
      "phoneticPart": "與",
      "memo": "手（手）の意味と、音を表す「キョ（與）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "手（手）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "キョ（與）",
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
      "char": "漁",
      "grade": 4,
      "gyo": "か",
      "sortKana": "ぎょ",
      "on": [
        "ギョ",
        "リョウ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "氵",
      "phoneticPart": "魚",
      "memo": "水（氵）の意味と、音を表す「ギョ（魚）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "水（氵）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ギョ（魚）",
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
      "char": "共",
      "grade": 4,
      "gyo": "た",
      "sortKana": "とも",
      "on": [
        "キョウ"
      ],
      "kun": [
        "とも"
      ],
      "category": "会意",
      "memo": "両手（廾）で物をささげ持つ形から、ともにする意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "両手（廾）で物をささげ持つ形から、ともにする意味を表す会意文字です。"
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
      "char": "協",
      "grade": 4,
      "gyo": "か",
      "sortKana": "きょう",
      "on": [
        "キョウ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "十",
      "phoneticPart": "劦",
      "memo": "十（十）の意味と、音を表す「キョウ（劦）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "十（十）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "キョウ（劦）",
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
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "鏡",
      "grade": 4,
      "gyo": "か",
      "sortKana": "かがみ",
      "on": [
        "キョウ"
      ],
      "kun": [
        "かがみ"
      ],
      "category": "形声",
      "semanticPart": "金",
      "phoneticPart": "竟",
      "memo": "金属（金）の意味と、音を表す「キョウ（竟）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "金属（金）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "キョウ（竟）",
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
      "char": "競",
      "grade": 4,
      "gyo": "か",
      "sortKana": "きそう",
      "on": [
        "キョウ",
        "ケイ"
      ],
      "kun": [
        "きそ・う",
        "せ・る"
      ],
      "category": "会意",
      "memo": "二人が並んで走り、きそう形から「あらそう」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "二人が並んで走り、きそう形から「あらそう」の意味を表す会意文字です。"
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
      "char": "極",
      "grade": 4,
      "gyo": "か",
      "sortKana": "きわめる",
      "on": [
        "キョク",
        "ゴク"
      ],
      "kun": [
        "きわ・める",
        "きわ・まる",
        "きわ・み"
      ],
      "category": "形声",
      "semanticPart": "木",
      "phoneticPart": "亟",
      "memo": "木（き）の意味と、音を表す「キョク（亟）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "木（き）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "キョク（亟）",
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
      "char": "熊",
      "grade": 4,
      "gyo": "か",
      "sortKana": "くま",
      "on": [
        "ユウ"
      ],
      "kun": [
        "くま"
      ],
      "category": "形声",
      "semanticPart": "能",
      "phoneticPart": "灬",
      "memo": "熊（能）の意味と、音を表す「ユウ（灬）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "熊（能）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ユウ（灬）",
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
        }
      ]
    },
    {
      "char": "訓",
      "grade": 4,
      "gyo": "か",
      "sortKana": "くん",
      "on": [
        "クン"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "言",
      "phoneticPart": "川",
      "memo": "言葉（言）の意味と、音を表す「クン（川）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "言葉（言）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "クン（川）",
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
      "char": "軍",
      "grade": 4,
      "gyo": "か",
      "sortKana": "ぐん",
      "on": [
        "グン"
      ],
      "kun": [],
      "category": "会意",
      "memo": "車（車）をぐるりと取り囲む陣営の形から「いくさ」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "車（車）をぐるりと取り囲む陣営の形から「いくさ」の意味を表す会意文字です。"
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
