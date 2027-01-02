/* 漢字の成り立ち（app17）— 小学4年生 軽量v1メタデータ 第3バッチ
 * grade4-3（25字・配当順）
 * 収録字（25字）: 郡 群 径 景 芸 欠 結 建 健 験 固 功 好 香 候 康 佐 差 菜 最 埼 材 崎 昨 札
 * 成り立ち分類: 象形 31字 / 指事 1字 / 会意 51字 / 形声 119字（小4全202字中）
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（小4で新出の主要な部首・音符）
  const componentOrigins = {
    "僉": "多くの人がそろって口を開く形。験・険などの音「ケン」を表す部品です。",
    "侯": "矢を射る人の形。候などの音「コウ」を表す部品です。",
    "隶": "手で尾をつかむ形、または水が流れる形。康などの音「コウ」にかかわる部品です。",
    "采": "手（爪）で木の実を摘み取る形。菜・採などの音「サイ」を表す部品です。",
    "奇": "大と可を合わせ、ふしぎな形を表す部品。崎・埼などの音「キ」を表す部品です。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "郡": {
      "title": "「郡」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「丘や村（阝）」が意味を、「グン（君）」が音を表す形声文字です。むら（阝）と、音を表す「君（グン）」を合わせた形声文字です。地方の行政区画の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「グン」、訓読みは「なし」です。「郡、郡部」などの言葉に使われます。"
        }
      ]
    },
    "群": {
      "title": "「群」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「羊（羊）」が意味を、「グン（君）」が音を表す形声文字です。羊（羊）のむれと、音を表す「君（グン）」を合わせた形声文字です。むれる、むれの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「グン」、訓読みは「む・れる・む・れ・むら」です。「群れ、群」などの言葉に使われます。"
        }
      ]
    },
    "径": {
      "title": "「径」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「歩く道（彳）」が意味を、「ケイ（圣）」が音を表す形声文字です。歩く道（彳）と、音を表す「圣（ケイ）」を合わせた形声文字です。こみちの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ケイ」、訓読みは「なし」です。「径、直径」などの言葉に使われます。"
        }
      ]
    },
    "景": {
      "title": "「景」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「日（日）」が意味を、「ケイ（京）」が音を表す形声文字です。日（日）と、音を表す「京（ケイ）」を合わせた形声文字です。日当たりのよい景色、けしきの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ケイ」、訓読みは「なし」です。「景、景色」などの言葉に使われます。"
        }
      ]
    },
    "芸": {
      "title": "「芸」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「草（艹）」が意味を、「ゲイ（云）」が音を表す形声文字です。草（艹）と、音を表す「云（ゲイ）」を合わせた形声文字です。わざ、技術の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ゲイ」、訓読みは「なし」です。「芸、芸術」などの言葉に使われます。"
        }
      ]
    },
    "欠": {
      "title": "「欠」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "口を開けてあくびをする人の形を写した象形文字です。かけるの意味にも使います。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ケツ」、訓読みは「か・ける・か・く」です。「欠ける、欠」などの言葉に使われます。"
        }
      ]
    },
    "結": {
      "title": "「結」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「糸（いとへん）」が意味を、「ケツ（吉）」が音を表す形声文字です。糸（糸）と、音を表す「吉（ケツ）」を合わせた形声文字です。ひもをむすぶ意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ケツ」、訓読みは「むす・ぶ・ゆ・う・ゆ・わえる」です。「結ぶ、結」などの言葉に使われます。"
        }
      ]
    },
    "建": {
      "title": "「建」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "手に持った筆や柱（聿）を地面に立てる形から、たてる意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ケン・コン」、訓読みは「た・てる・た・つ」です。「建てる、建」などの言葉に使われます。"
        }
      ]
    },
    "健": {
      "title": "「健」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「人（亻）」が意味を、「ケン（建）」が音を表す形声文字です。人（亻）と、音を表す「建（ケン）」を合わせた形声文字です。すこやかの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ケン」、訓読みは「すこ・やか」です。「健、健康」などの言葉に使われます。"
        }
      ]
    },
    "験": {
      "title": "「験」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「馬（馬）」が意味を、「ケン（僉）」が音を表す形声文字です。馬（馬）と、音を表す「僉（ケン）」を合わせた形声文字です。ためす、しるしの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ケン・ゲン」、訓読みは「なし」です。「験、試験」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『驗』と書き、右のつくりに「僉」を使っていました。新字体では簡略化されて「験」になりました。"
        }
      ]
    },
    "固": {
      "title": "「固」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「囲い（囗）」が意味を、「コ（古）」が音を表す形声文字です。囲い（囗）と、音を表す「古（コ）」を合わせた形声文字です。かたい、かためる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「コ」、訓読みは「かた・める・かた・まる・かた・い」です。「固める、固」などの言葉に使われます。"
        }
      ]
    },
    "功": {
      "title": "「功」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「力（力）」が意味を、「コウ（工）」が音を表す形声文字です。力（力）と、音を表す「工（コウ）」を合わせた形声文字です。いさお、手柄の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「コウ・ク」、訓読みは「なし」です。「功、成功」などの言葉に使われます。"
        }
      ]
    },
    "好": {
      "title": "「好」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "女と子を合わせ、子どもをかわいがる様子から「このむ」「よい」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「コウ」、訓読みは「この・む・す・く」です。「好む、好」などの言葉に使われます。"
        }
      ]
    },
    "香": {
      "title": "「香」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "黍（禾）と甘い味（甘）を合わせ、よいにおいのする穀物から「かおり」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「コウ・キョウ」、訓読みは「か・かお・り・かお・る」です。「香り、香」などの言葉に使われます。"
        }
      ]
    },
    "候": {
      "title": "「候」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「人（亻）」が意味を、「コウ（侯）」が音を表す形声文字です。人（亻）と、うかがう形の「侯（コウ）」を合わせた形声文字です。様子をうかがう、季節の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「コウ」、訓読みは「そうろう」です。「候、気候」などの言葉に使われます。"
        }
      ]
    },
    "康": {
      "title": "「康」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「建物（广）」が意味を、「コウ（隶）」が音を表す形声文字です。建物（广）と、音を表す「隶（コウ）」を合わせた形声文字です。やすらか、すこやかの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「コウ」、訓読みは「なし」です。「康、健康」などの言葉に使われます。"
        }
      ]
    },
    "佐": {
      "title": "「佐」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「人（亻）」が意味を、「サ（左）」が音を表す形声文字です。人（亻）と、音を表す「左（サ）」を合わせた形声文字です。たすける意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「サ」、訓読みは「なし」です。「佐、佐賀」などの言葉に使われます。"
        }
      ]
    },
    "差": {
      "title": "「差」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「羊（羊）」が意味を、「サ（左）」が音を表す形声文字です。羊（羊）と、音を表す「左（サ）」を合わせた形声文字です。ちがい、さすの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「サ」、訓読みは「さ・す」です。「差す、差」などの言葉に使われます。"
        }
      ]
    },
    "菜": {
      "title": "「菜」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「草（艹）」が意味を、「サイ（采）」が音を表す形声文字です。草（艹）と、音を表す「采（サイ）」を合わせた形声文字です。やさい、なっぱの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「サイ」、訓読みは「な」です。「菜、野菜」などの言葉に使われます。"
        }
      ]
    },
    "最": {
      "title": "「最」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "日（日）と、取る形の「取」を合わせ、物を集めてしるしをつけることから「もっとも」の意味になった会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「サイ」、訓読みは「もっと・も」です。「最も、最」などの言葉に使われます。"
        }
      ]
    },
    "埼": {
      "title": "「埼」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「土（つち）」が意味を、「キ（奇）」が音を表す形声文字です。土（土）と、音を表す「奇（キ）」を合わせた国字です。岬や、土地の先端の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キ」、訓読みは「さい」です。「埼、埼玉」などの言葉に使われます。"
        }
      ]
    },
    "材": {
      "title": "「材」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「木（き）」が意味を、「ザイ（才）」が音を表す形声文字です。木（木）と、音を表す「才（ザイ）」を合わせた形声文字です。木材、材料の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ザイ」、訓読みは「なし」です。「材、材料」などの言葉に使われます。"
        }
      ]
    },
    "崎": {
      "title": "「崎」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「山（やま）」が意味を、「キ（奇）」が音を表す形声文字です。山（山）と、音を表す「奇（キ）」を合わせた形声文字です。けわしい山道の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「キ」、訓読みは「さき」です。「崎、長崎」などの言葉に使われます。"
        }
      ]
    },
    "昨": {
      "title": "「昨」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「日（日）」が意味を、「サク（乍）」が音を表す形声文字です。日（日）と、音を表す「乍（サク）」を合わせた形声文字です。きのうの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「サク」、訓読みは「なし」です。「昨、昨日」などの言葉に使われます。"
        }
      ]
    },
    "札": {
      "title": "「札」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "木（木）と、削り取る形の「乚」を合わせ、削った薄い木の板から「ふだ」の意味になった会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「サツ」、訓読みは「ふだ」です。「札、表札」などの言葉に使われます。"
        }
      ]
    }
  };

  const items = [
    {
      "char": "郡",
      "grade": 4,
      "gyo": "か",
      "sortKana": "ぐん",
      "on": [
        "グン"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "阝",
      "phoneticPart": "君",
      "memo": "丘や村（阝）の意味と、音を表す「グン（君）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "丘や村（阝）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "グン（君）",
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
        }
      ]
    },
    {
      "char": "群",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "むれる",
      "on": [
        "グン"
      ],
      "kun": [
        "む・れる",
        "む・れ",
        "むら"
      ],
      "category": "形声",
      "semanticPart": "羊",
      "phoneticPart": "君",
      "memo": "羊（羊）の意味と、音を表す「グン（君）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "羊（羊）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "グン（君）",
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
      "char": "径",
      "grade": 4,
      "gyo": "か",
      "sortKana": "けい",
      "on": [
        "ケイ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "彳",
      "phoneticPart": "圣",
      "memo": "歩く道（彳）の意味と、音を表す「ケイ（圣）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "歩く道（彳）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ケイ（圣）",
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
      "char": "景",
      "grade": 4,
      "gyo": "か",
      "sortKana": "けい",
      "on": [
        "ケイ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "日",
      "phoneticPart": "京",
      "memo": "日（日）の意味と、音を表す「ケイ（京）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "日（日）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ケイ（京）",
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
      "char": "芸",
      "grade": 4,
      "gyo": "か",
      "sortKana": "げい",
      "on": [
        "ゲイ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "艹",
      "phoneticPart": "云",
      "memo": "草（艹）の意味と、音を表す「ゲイ（云）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "草（艹）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ゲイ（云）",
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
      "char": "欠",
      "grade": 4,
      "gyo": "か",
      "sortKana": "かける",
      "on": [
        "ケツ"
      ],
      "kun": [
        "か・ける",
        "か・く"
      ],
      "category": "象形",
      "memo": "口を開けてあくびをする人の形を写した象形文字です。かけるの意味にも使います。",
      "memoParts": [
        {
          "text": "口を開けてあくびをする人の形を写した象形文字です。かけるの意味にも使います。"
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
        }
      ]
    },
    {
      "char": "結",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "むすぶ",
      "on": [
        "ケツ"
      ],
      "kun": [
        "むす・ぶ",
        "ゆ・う",
        "ゆ・わえる"
      ],
      "category": "形声",
      "semanticPart": "糸",
      "phoneticPart": "吉",
      "memo": "糸（いとへん）の意味と、音を表す「ケツ（吉）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "糸（いとへん）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ケツ（吉）",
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
      "char": "建",
      "grade": 4,
      "gyo": "た",
      "sortKana": "たてる",
      "on": [
        "ケン",
        "コン"
      ],
      "kun": [
        "た・てる",
        "た・つ"
      ],
      "category": "会意",
      "memo": "手に持った筆や柱（聿）を地面に立てる形から、たてる意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "手に持った筆や柱（聿）を地面に立てる形から、たてる意味を表す会意文字です。"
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
      "char": "健",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "すこやか",
      "on": [
        "ケン"
      ],
      "kun": [
        "すこ・やか"
      ],
      "category": "形声",
      "semanticPart": "亻",
      "phoneticPart": "建",
      "memo": "人（亻）の意味と、音を表す「ケン（建）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "人（亻）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ケン（建）",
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
      "char": "験",
      "grade": 4,
      "gyo": "か",
      "sortKana": "けん",
      "on": [
        "ケン",
        "ゲン"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "馬",
      "phoneticPart": "僉",
      "memo": "馬（馬）の意味と、音を表す「ケン（僉）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "馬（馬）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ケン（僉）",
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
      "char": "固",
      "grade": 4,
      "gyo": "か",
      "sortKana": "かためる",
      "on": [
        "コ"
      ],
      "kun": [
        "かた・める",
        "かた・まる",
        "かた・い"
      ],
      "category": "形声",
      "semanticPart": "囗",
      "phoneticPart": "古",
      "memo": "囲い（囗）の意味と、音を表す「コ（古）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "囲い（囗）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "コ（古）",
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
          "role": "semantic"
        }
      ]
    },
    {
      "char": "功",
      "grade": 4,
      "gyo": "か",
      "sortKana": "こう",
      "on": [
        "コウ",
        "ク"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "力",
      "phoneticPart": "工",
      "memo": "力（力）の意味と、音を表す「コウ（工）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "力（力）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "コウ（工）",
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
          "role": "semantic"
        },
        {
          "role": "semantic"
        }
      ]
    },
    {
      "char": "好",
      "grade": 4,
      "gyo": "か",
      "sortKana": "このむ",
      "on": [
        "コウ"
      ],
      "kun": [
        "この・む",
        "す・く"
      ],
      "category": "会意",
      "memo": "女と子を合わせ、子どもをかわいがる様子から「このむ」「よい」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "女と子を合わせ、子どもをかわいがる様子から「このむ」「よい」の意味を表す会意文字です。"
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
      "char": "香",
      "grade": 4,
      "gyo": "か",
      "sortKana": "か",
      "on": [
        "コウ",
        "キョウ"
      ],
      "kun": [
        "か",
        "かお・り",
        "かお・る"
      ],
      "category": "会意",
      "memo": "黍（禾）と甘い味（甘）を合わせ、よいにおいのする穀物から「かおり」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "黍（禾）と甘い味（甘）を合わせ、よいにおいのする穀物から「かおり」の意味を表す会意文字です。"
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
      "char": "候",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "そうろう",
      "on": [
        "コウ"
      ],
      "kun": [
        "そうろう"
      ],
      "category": "形声",
      "semanticPart": "亻",
      "phoneticPart": "侯",
      "memo": "人（亻）の意味と、音を表す「コウ（侯）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "人（亻）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "コウ（侯）",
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
      "char": "康",
      "grade": 4,
      "gyo": "か",
      "sortKana": "こう",
      "on": [
        "コウ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "广",
      "phoneticPart": "隶",
      "memo": "建物（广）の意味と、音を表す「コウ（隶）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "建物（广）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "コウ（隶）",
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
        }
      ]
    },
    {
      "char": "佐",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "さ",
      "on": [
        "サ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "亻",
      "phoneticPart": "左",
      "memo": "人（亻）の意味と、音を表す「サ（左）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "人（亻）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "サ（左）",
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
      "char": "差",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "さす",
      "on": [
        "サ"
      ],
      "kun": [
        "さ・す"
      ],
      "category": "形声",
      "semanticPart": "羊",
      "phoneticPart": "左",
      "memo": "羊（羊）の意味と、音を表す「サ（左）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "羊（羊）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "サ（左）",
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
        }
      ]
    },
    {
      "char": "菜",
      "grade": 4,
      "gyo": "な",
      "sortKana": "な",
      "on": [
        "サイ"
      ],
      "kun": [
        "な"
      ],
      "category": "形声",
      "semanticPart": "艹",
      "phoneticPart": "采",
      "memo": "草（艹）の意味と、音を表す「サイ（采）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "草（艹）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "サイ（采）",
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
        }
      ]
    },
    {
      "char": "最",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "もっとも",
      "on": [
        "サイ"
      ],
      "kun": [
        "もっと・も"
      ],
      "category": "会意",
      "memo": "日（日）と、取る形の「取」を合わせ、物を集めてしるしをつけることから「もっとも」の意味になった会意文字です。",
      "memoParts": [
        {
          "text": "日（日）と、取る形の「取」を合わせ、物を集めてしるしをつけることから「もっとも」の意味になった会意文字です。"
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
        }
      ]
    },
    {
      "char": "埼",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "さい",
      "on": [
        "キ"
      ],
      "kun": [
        "さい"
      ],
      "category": "形声",
      "semanticPart": "土",
      "phoneticPart": "奇",
      "memo": "土（つち）の意味と、音を表す「キ（奇）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "土（つち）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "キ（奇）",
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
        }
      ]
    },
    {
      "char": "材",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "ざい",
      "on": [
        "ザイ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "木",
      "phoneticPart": "才",
      "memo": "木（き）の意味と、音を表す「ザイ（才）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "木（き）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ザイ（才）",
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
        }
      ]
    },
    {
      "char": "崎",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "さき",
      "on": [
        "キ"
      ],
      "kun": [
        "さき"
      ],
      "category": "形声",
      "semanticPart": "山",
      "phoneticPart": "奇",
      "memo": "山（やま）の意味と、音を表す「キ（奇）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "山（やま）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "キ（奇）",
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
        }
      ]
    },
    {
      "char": "昨",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "さく",
      "on": [
        "サク"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "日",
      "phoneticPart": "乍",
      "memo": "日（日）の意味と、音を表す「サク（乍）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "日（日）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "サク（乍）",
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
        }
      ]
    },
    {
      "char": "札",
      "grade": 4,
      "gyo": "は",
      "sortKana": "ふだ",
      "on": [
        "サツ"
      ],
      "kun": [
        "ふだ"
      ],
      "category": "会意",
      "memo": "木（木）と、削り取る形の「乚」を合わせ、削った薄い木の板から「ふだ」の意味になった会意文字です。",
      "memoParts": [
        {
          "text": "木（木）と、削り取る形の「乚」を合わせ、削った薄い木の板から「ふだ」の意味になった会意文字です。"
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
