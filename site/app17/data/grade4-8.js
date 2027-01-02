/* 漢字の成り立ち（app17）— 小学4年生 軽量v1メタデータ 第8バッチ
 * grade4-8（25字・配当順）
 * 収録字（25字）: 牧 末 満 未 民 無 約 勇 要 養 浴 利 陸 良 料 量 輪 類 令 冷 例 連 老 労 録
 * 成り立ち分類: 象形 31字 / 指事 1字 / 会意 51字 / 形声 119字（小4全202字中）
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（小4で新出の主要な部首・音符）
  const componentOrigins = {
    "㒼": "満ちていることを表す形。満などの音「マン」を表す部品です。",
    "坴": "土を高く積み上げた形。陸・睦などの音「リク」を表す部品です。",
    "侖": "人や物が順に並ぶ形。輪・論などの音「リン」を表す部品です。",
    "彔": "糸を巻き取る形。録・緑などの音「ロク」を表す部品です。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "牧": {
      "title": "「牧」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "牛（牜）と、手に棒を持つ形（攵）を合わせ、むしろの上で牛を飼うことから「まき」「やしなう」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ボク」、訓読みは「まき」です。「牧、牧場」などの言葉に使われます。"
        }
      ]
    },
    "末": {
      "title": "「末」の成り立ち",
      "sections": [
        {
          "heading": "しるしを加えた指事文字",
          "body": "木（木）の上に線を引いて、木の先端を示した指事文字です。すえ、終わりの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「マツ・バツ」、訓読みは「すえ」です。「末、週末」などの言葉に使われます。"
        }
      ]
    },
    "満": {
      "title": "「満」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「水（氵）」が意味を、「マン（㒼）」が音を表す形声文字です。水（氵）と、音を表す「㒼（マン）」を合わせた形声文字です。みちる、みたす意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「マン」、訓読みは「み・ちる・み・たす」です。「満ちる、満」などの言葉に使われます。"
        }
      ]
    },
    "未": {
      "title": "「未」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "木（木）の上に枝が伸び始めた形を写した象形文字です。いまだの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ミ」、訓読みは「なし」です。「未、未来」などの言葉に使われます。"
        }
      ]
    },
    "民": {
      "title": "「民」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "目に針を刺した形を写した象形文字で、後に「たみ」の意味に使われるようになりました。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ミン」、訓読みは「たみ」です。「民、国民」などの言葉に使われます。"
        }
      ]
    },
    "無": {
      "title": "「無」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "人が両手に羽飾りを持って舞う形を写した象形文字です。ない意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ム・ブ」、訓読みは「な・い」です。「無、無理」などの言葉に使われます。"
        }
      ]
    },
    "約": {
      "title": "「約」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「糸（いとへん）」が意味を、「ヤク（勺）」が音を表す形声文字です。糸（糸）と、音を表す「勺（ヤク）」を合わせた形声文字です。つづめる、ちぎる、やくそくの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ヤク」、訓読みは「なし」です。「約、約束」などの言葉に使われます。"
        }
      ]
    },
    "勇": {
      "title": "「勇」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「力（力）」が意味を、「ユウ（甬）」が音を表す形声文字です。力（力）と、音を表す「甬（ユウ）」を合わせた形声文字です。いさましい、いさむ意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ユウ」、訓読みは「いさ・む」です。「勇む、勇気」などの言葉に使われます。"
        }
      ]
    },
    "要": {
      "title": "「要」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "人の腰に両手を当てた形を写した象形文字です。からだの要、かなめの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ヨウ」、訓読みは「い・る・かなめ」です。「要、必要」などの言葉に使われます。"
        }
      ]
    },
    "養": {
      "title": "「養」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「食べ物（食）」が意味を、「ヨウ（羊）」が音を表す形声文字です。食べ物（食）と、音を表す「羊（ヨウ）」を合わせた形声文字です。やしなう意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ヨウ」、訓読みは「やしな・う」です。「養う、養」などの言葉に使われます。"
        }
      ]
    },
    "浴": {
      "title": "「浴」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「水（氵）」が意味を、「ヨク（谷）」が音を表す形声文字です。水（氵）と、音を表す「谷（ヨク）」を合わせた形声文字です。あびる、あびせる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ヨク」、訓読みは「あ・びる・あ・びせる」です。「浴びる、浴」などの言葉に使われます。"
        }
      ]
    },
    "利": {
      "title": "「利」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "稲（禾）と刀（刀）を合わせ、稲を刈り取ることから「きく、もうけ」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「リ」、訓読みは「き・く」です。「利く、便利」などの言葉に使われます。"
        }
      ]
    },
    "陸": {
      "title": "「陸」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「丘や村（阝）」が意味を、「リク（坴）」が音を表す形声文字です。丘（阝）と、音を表す「坴（リク）」を合わせた形声文字です。りく、平地の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「リク」、訓読みは「なし」です。「陸、大陸」などの言葉に使われます。"
        }
      ]
    },
    "良": {
      "title": "「良」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "穀物をはかる器の形を写した象形文字です。よい、すぐれた意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「リョウ」、訓読みは「よ・い」です。「良い、良」などの言葉に使われます。"
        }
      ]
    },
    "料": {
      "title": "「料」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "米（米）と、ます（斗）を合わせ、米をはかることから「はかる」「材料」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「リョウ」、訓読みは「なし」です。「料、材料」などの言葉に使われます。"
        }
      ]
    },
    "量": {
      "title": "「量」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "袋（東）にものを入れてはかる形を写した象形文字です。はかる、分量の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「リョウ」、訓読みは「はか・る」です。「量る、量」などの言葉に使われます。"
        }
      ]
    },
    "輪": {
      "title": "「輪」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「車（車）」が意味を、「リン（侖）」が音を表す形声文字です。車（車）と、音を表す「侖（リン）」を合わせた形声文字です。わ、まわりの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「リン」、訓読みは「わ」です。「輪、車輪」などの言葉に使われます。"
        }
      ]
    },
    "類": {
      "title": "「類」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "頭（頁）と、音を表す「米＋犬」を合わせた会意文字です。たぐい、にたものの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ルイ」、訓読みは「たぐ・い」です。「類、種類」などの言葉に使われます。"
        }
      ]
    },
    "令": {
      "title": "「令」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "人がひざまずいて神の言葉を聞く形から、命令を下す意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「レイ」、訓読みは「なし」です。「令、命令」などの言葉に使われます。"
        }
      ]
    },
    "冷": {
      "title": "「冷」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「氷（冫）」が意味を、「レイ（令）」が音を表す形声文字です。氷（冫）と、音を表す「令（レイ）」を合わせた形声文字です。つめたい、ひえる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「レイ」、訓読みは「つめ・たい・ひ・える・ひ・や・ひ・やす・ひ・やかす・さ・める・さ・ます」です。「冷たい、冷」などの言葉に使われます。"
        }
      ]
    },
    "例": {
      "title": "「例」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「人（亻）」が意味を、「レイ（列）」が音を表す形声文字です。人（亻）と、音を表す「列（レイ）」を合わせた形声文字です。たとえ、ならわしの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「レイ」、訓読みは「たと・える」です。「例える、例」などの言葉に使われます。"
        }
      ]
    },
    "連": {
      "title": "「連」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "車（車）と、道（辶）を合わせ、車が続いて進むことから「つらなる」「つれる」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「レン」、訓読みは「つら・なる・つら・ねる・つ・れる」です。「連れる、連」などの言葉に使われます。"
        }
      ]
    },
    "老": {
      "title": "「老」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "長い髪を垂らした老人の形を写した象形文字です。としより、おいる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ロウ」、訓読みは「お・いる・ふ・ける」です。「老いる、老」などの言葉に使われます。"
        }
      ]
    },
    "労": {
      "title": "「労」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "火を二つ重ねた形と力（力）を合わせ、力を尽くして働くことから「つかれる」「ねぎらう」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ロウ」、訓読みは「なし」です。「労、労働」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『勞』と書き、上部に二つの「火」がありました。新字体では簡略化されて「労」になりました。"
        }
      ]
    },
    "録": {
      "title": "「録」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「金属（金）」が意味を、「ロク（彔）」が音を表す形声文字です。金属（金）と、音を表す「彔（ロク）」を合わせた形声文字です。書きしるす、記録の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ロク」、訓読みは「なし」です。「録、記録」などの言葉に使われます。"
        }
      ]
    }
  };

  const items = [
    {
      "char": "牧",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "まき",
      "on": [
        "ボク"
      ],
      "kun": [
        "まき"
      ],
      "category": "会意",
      "memo": "牛（牜）と、手に棒を持つ形（攵）を合わせ、むしろの上で牛を飼うことから「まき」「やしなう」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "牛（牜）と、手に棒を持つ形（攵）を合わせ、むしろの上で牛を飼うことから「まき」「やしなう」の意味を表す会意文字です。"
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
      "char": "末",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "すえ",
      "on": [
        "マツ",
        "バツ"
      ],
      "kun": [
        "すえ"
      ],
      "category": "指事",
      "memo": "木（木）の上に線を引いて、木の先端を示した指事文字です。すえ、終わりの意味です。",
      "memoParts": [
        {
          "text": "木（木）の上に線を引いて、木の先端を示した指事文字です。すえ、終わりの意味です。"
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
    },
    {
      "char": "満",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "みちる",
      "on": [
        "マン"
      ],
      "kun": [
        "み・ちる",
        "み・たす"
      ],
      "category": "形声",
      "semanticPart": "氵",
      "phoneticPart": "㒼",
      "memo": "水（氵）の意味と、音を表す「マン（㒼）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "水（氵）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "マン（㒼）",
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
      "char": "未",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "み",
      "on": [
        "ミ"
      ],
      "kun": [],
      "category": "象形",
      "memo": "木（木）の上に枝が伸び始めた形を写した象形文字です。いまだの意味です。",
      "memoParts": [
        {
          "text": "木（木）の上に枝が伸び始めた形を写した象形文字です。いまだの意味です。"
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
    },
    {
      "char": "民",
      "grade": 4,
      "gyo": "た",
      "sortKana": "たみ",
      "on": [
        "ミン"
      ],
      "kun": [
        "たみ"
      ],
      "category": "象形",
      "memo": "目に針を刺した形を写した象形文字で、後に「たみ」の意味に使われるようになりました。",
      "memoParts": [
        {
          "text": "目に針を刺した形を写した象形文字で、後に「たみ」の意味に使われるようになりました。"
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
    },
    {
      "char": "無",
      "grade": 4,
      "gyo": "な",
      "sortKana": "ない",
      "on": [
        "ム",
        "ブ"
      ],
      "kun": [
        "な・い"
      ],
      "category": "象形",
      "memo": "人が両手に羽飾りを持って舞う形を写した象形文字です。ない意味です。",
      "memoParts": [
        {
          "text": "人が両手に羽飾りを持って舞う形を写した象形文字です。ない意味です。"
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
      "char": "約",
      "grade": 4,
      "gyo": "や",
      "sortKana": "やく",
      "on": [
        "ヤク"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "糸",
      "phoneticPart": "勺",
      "memo": "糸（いとへん）の意味と、音を表す「ヤク（勺）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "糸（いとへん）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ヤク（勺）",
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
        }
      ]
    },
    {
      "char": "勇",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "いさむ",
      "on": [
        "ユウ"
      ],
      "kun": [
        "いさ・む"
      ],
      "category": "形声",
      "semanticPart": "力",
      "phoneticPart": "甬",
      "memo": "力（力）の意味と、音を表す「ユウ（甬）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "力（力）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ユウ（甬）",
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
        }
      ]
    },
    {
      "char": "要",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "いる",
      "on": [
        "ヨウ"
      ],
      "kun": [
        "い・る",
        "かなめ"
      ],
      "category": "象形",
      "memo": "人の腰に両手を当てた形を写した象形文字です。からだの要、かなめの意味です。",
      "memoParts": [
        {
          "text": "人の腰に両手を当てた形を写した象形文字です。からだの要、かなめの意味です。"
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
      "char": "養",
      "grade": 4,
      "gyo": "や",
      "sortKana": "やしなう",
      "on": [
        "ヨウ"
      ],
      "kun": [
        "やしな・う"
      ],
      "category": "形声",
      "semanticPart": "食",
      "phoneticPart": "羊",
      "memo": "食べ物（食）の意味と、音を表す「ヨウ（羊）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "食べ物（食）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ヨウ（羊）",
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
      "char": "浴",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "あびる",
      "on": [
        "ヨク"
      ],
      "kun": [
        "あ・びる",
        "あ・びせる"
      ],
      "category": "形声",
      "semanticPart": "氵",
      "phoneticPart": "谷",
      "memo": "水（氵）の意味と、音を表す「ヨク（谷）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "水（氵）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ヨク（谷）",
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
      "char": "利",
      "grade": 4,
      "gyo": "か",
      "sortKana": "きく",
      "on": [
        "リ"
      ],
      "kun": [
        "き・く"
      ],
      "category": "会意",
      "memo": "稲（禾）と刀（刀）を合わせ、稲を刈り取ることから「きく、もうけ」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "稲（禾）と刀（刀）を合わせ、稲を刈り取ることから「きく、もうけ」の意味を表す会意文字です。"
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
      "char": "陸",
      "grade": 4,
      "gyo": "ら",
      "sortKana": "りく",
      "on": [
        "リク"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "阝",
      "phoneticPart": "坴",
      "memo": "丘や村（阝）の意味と、音を表す「リク（坴）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "丘や村（阝）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "リク（坴）",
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
      "char": "良",
      "grade": 4,
      "gyo": "や",
      "sortKana": "よい",
      "on": [
        "リョウ"
      ],
      "kun": [
        "よ・い"
      ],
      "category": "象形",
      "memo": "穀物をはかる器の形を写した象形文字です。よい、すぐれた意味です。",
      "memoParts": [
        {
          "text": "穀物をはかる器の形を写した象形文字です。よい、すぐれた意味です。"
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
      "char": "料",
      "grade": 4,
      "gyo": "ら",
      "sortKana": "りょう",
      "on": [
        "リョウ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "米（米）と、ます（斗）を合わせ、米をはかることから「はかる」「材料」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "米（米）と、ます（斗）を合わせ、米をはかることから「はかる」「材料」の意味を表す会意文字です。"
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
      "char": "量",
      "grade": 4,
      "gyo": "は",
      "sortKana": "はかる",
      "on": [
        "リョウ"
      ],
      "kun": [
        "はか・る"
      ],
      "category": "象形",
      "memo": "袋（東）にものを入れてはかる形を写した象形文字です。はかる、分量の意味です。",
      "memoParts": [
        {
          "text": "袋（東）にものを入れてはかる形を写した象形文字です。はかる、分量の意味です。"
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
      "char": "輪",
      "grade": 4,
      "gyo": "わ",
      "sortKana": "わ",
      "on": [
        "リン"
      ],
      "kun": [
        "わ"
      ],
      "category": "形声",
      "semanticPart": "車",
      "phoneticPart": "侖",
      "memo": "車（車）の意味と、音を表す「リン（侖）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "車（車）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "リン（侖）",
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
        }
      ]
    },
    {
      "char": "類",
      "grade": 4,
      "gyo": "た",
      "sortKana": "たぐい",
      "on": [
        "ルイ"
      ],
      "kun": [
        "たぐ・い"
      ],
      "category": "会意",
      "memo": "頭（頁）と、音を表す「米＋犬」を合わせた会意文字です。たぐい、にたものの意味です。",
      "memoParts": [
        {
          "text": "頭（頁）と、音を表す「米＋犬」を合わせた会意文字です。たぐい、にたものの意味です。"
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
        }
      ]
    },
    {
      "char": "令",
      "grade": 4,
      "gyo": "ら",
      "sortKana": "れい",
      "on": [
        "レイ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "人がひざまずいて神の言葉を聞く形から、命令を下す意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "人がひざまずいて神の言葉を聞く形から、命令を下す意味を表す会意文字です。"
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
    },
    {
      "char": "冷",
      "grade": 4,
      "gyo": "た",
      "sortKana": "つめたい",
      "on": [
        "レイ"
      ],
      "kun": [
        "つめ・たい",
        "ひ・える",
        "ひ・や",
        "ひ・やす",
        "ひ・やかす",
        "さ・める",
        "さ・ます"
      ],
      "category": "形声",
      "semanticPart": "冫",
      "phoneticPart": "令",
      "memo": "氷（冫）の意味と、音を表す「レイ（令）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "氷（冫）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "レイ（令）",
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
      "char": "例",
      "grade": 4,
      "gyo": "た",
      "sortKana": "たとえる",
      "on": [
        "レイ"
      ],
      "kun": [
        "たと・える"
      ],
      "category": "形声",
      "semanticPart": "亻",
      "phoneticPart": "列",
      "memo": "人（亻）の意味と、音を表す「レイ（列）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "人（亻）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "レイ（列）",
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
      "char": "連",
      "grade": 4,
      "gyo": "た",
      "sortKana": "つらなる",
      "on": [
        "レン"
      ],
      "kun": [
        "つら・なる",
        "つら・ねる",
        "つ・れる"
      ],
      "category": "会意",
      "memo": "車（車）と、道（辶）を合わせ、車が続いて進むことから「つらなる」「つれる」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "車（車）と、道（辶）を合わせ、車が続いて進むことから「つらなる」「つれる」の意味を表す会意文字です。"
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
      "char": "老",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "おいる",
      "on": [
        "ロウ"
      ],
      "kun": [
        "お・いる",
        "ふ・ける"
      ],
      "category": "象形",
      "memo": "長い髪を垂らした老人の形を写した象形文字です。としより、おいる意味です。",
      "memoParts": [
        {
          "text": "長い髪を垂らした老人の形を写した象形文字です。としより、おいる意味です。"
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
      "char": "労",
      "grade": 4,
      "gyo": "ら",
      "sortKana": "ろう",
      "on": [
        "ロウ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "火を二つ重ねた形と力（力）を合わせ、力を尽くして働くことから「つかれる」「ねぎらう」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "火を二つ重ねた形と力（力）を合わせ、力を尽くして働くことから「つかれる」「ねぎらう」の意味を表す会意文字です。"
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
      "char": "録",
      "grade": 4,
      "gyo": "ら",
      "sortKana": "ろく",
      "on": [
        "ロク"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "金",
      "phoneticPart": "彔",
      "memo": "金属（金）の意味と、音を表す「ロク（彔）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "金属（金）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ロク（彔）",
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
