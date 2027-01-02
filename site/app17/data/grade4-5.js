/* 漢字の成り立ち（app17）— 小学4年生 軽量v1メタデータ 第5バッチ
 * grade4-5（25字・配当順）
 * 収録字（25字）: 照 城 縄 臣 信 井 成 省 清 静 席 積 折 節 説 浅 戦 選 然 争 倉 巣 束 側 続
 * 成り立ち分類: 象形 31字 / 指事 1字 / 会意 51字 / 形声 119字（小4全202字中）
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（小4で新出の主要な部首・音符）
  const componentOrigins = {
    "昭": "日と召を合わせ、明るく照る形。照・昭などの音「ショウ」を表す部品です。",
    "黽": "かえるの形。縄・黽などの音「ジョウ」を表す部品です。",
    "即": "食器の前に座る形。節・即などの音「セツ・ソク」を表す部品です。",
    "兌": "人が口を開いて笑う形。説・悦などの音「セツ・エツ」を表す部品です。",
    "巽": "二人が並んで従う形。選・巽などの音「セン」を表す部品です。",
    "肰": "犬の肉を表す形。然・燃などの音「ゼン・ネン」にかかわる部品です。",
    "則": "刀で貝を刻んで基準を作る形。側・則などの音「ソク」を表す部品です。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "照": {
      "title": "「照」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「火（灬）」が意味を、「ショウ（昭）」が音を表す形声文字です。火（灬）と、音を表す「昭（ショウ）」を合わせた形声文字です。てらす、てる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ショウ」、訓読みは「て・る・て・らす・て・れる」です。「照らす、照」などの言葉に使われます。"
        }
      ]
    },
    "城": {
      "title": "「城」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「土（つち）」が意味を、「ジョウ（成）」が音を表す形声文字です。土（土）と、音を表す「成（ジョウ）」を合わせた形声文字です。しろ、城壁の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ジョウ」、訓読みは「しろ」です。「城、城下町」などの言葉に使われます。"
        }
      ]
    },
    "縄": {
      "title": "「縄」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「糸（いとへん）」が意味を、「ジョウ（黽）」が音を表す形声文字です。糸（糸）と、音を表す「黽（ジョウ）」を合わせた形声文字です。なわの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ジョウ」、訓読みは「なわ」です。「縄、沖縄」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『繩』と書き、右のつくりに「黽」を使っていました。新字体では簡略化されて「縄」になりました。"
        }
      ]
    },
    "臣": {
      "title": "「臣」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "下を向いた目の形を写した象形文字で、召し使う人の意味になりました。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「シン・ジン」、訓読みは「なし」です。「臣、大臣」などの言葉に使われます。"
        }
      ]
    },
    "信": {
      "title": "「信」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "人（人）と、言葉（言）を合わせ、人が互いにうそをつかないことから「まこと」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「シン」、訓読みは「なし」です。「信、信号」などの言葉に使われます。"
        }
      ]
    },
    "井": {
      "title": "「井」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "井戸の周りの木の枠を写した象形文字です。いどの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セイ・ショウ」、訓読みは「い」です。「井、天井」などの言葉に使われます。"
        }
      ]
    },
    "成": {
      "title": "「成」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「ほこ（戈）」が意味を、「セイ（丁）」が音を表す形声文字です。戈（ほこ）と、音を表す「丁」を合わせた形声文字です。なす、なる、できる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セイ・ジョウ」、訓読みは「な・る・な・す」です。「成る、成功」などの言葉に使われます。"
        }
      ]
    },
    "省": {
      "title": "「省」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「目（目）」が意味を、「セイ（少）」が音を表す形声文字です。目（目）と、音を表す「少（セイ）」を合わせた形声文字です。見直す、はぶく、役所の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セイ・ショウ」、訓読みは「かえり・みる・はぶ・く」です。「省く、反省」などの言葉に使われます。"
        }
      ]
    },
    "清": {
      "title": "「清」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「水（氵）」が意味を、「セイ（青）」が音を表す形声文字です。水（氵）と、音を表す「青（セイ）」を合わせた形声文字です。きよい、すむ意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セイ・ショウ」、訓読みは「きよ・い・きよ・まる・きよ・める」です。「清い、清」などの言葉に使われます。"
        }
      ]
    },
    "静": {
      "title": "「静」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「争う（争）」が意味を、「セイ（青）」が音を表す形声文字です。争い（争）をしずめる意味と、音を表す「青（セイ）」を合わせた形声文字です。しずか、しずめる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セイ・ジョウ」、訓読みは「しず・しず・か・しず・まる・しず・める」です。「静か、静」などの言葉に使われます。"
        }
      ]
    },
    "席": {
      "title": "「席」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "家（广）の中に敷くむしろ（巾）を表した会意文字です。せき、座席の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セキ」、訓読みは「なし」です。「席、出席」などの言葉に使われます。"
        }
      ]
    },
    "積": {
      "title": "「積」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「稲（禾）」が意味を、「セキ（責）」が音を表す形声文字です。稲（禾）と、音を表す「責（セキ）」を合わせた形声文字です。つむ、たくわえる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セキ」、訓読みは「つ・む・つ・もる」です。「積む、面積」などの言葉に使われます。"
        }
      ]
    },
    "折": {
      "title": "「折」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "手（扌）と、おの（斤）を合わせ、木を折る形から「おる」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セツ」、訓読みは「お・る・おり・お・れる」です。「折る、折」などの言葉に使われます。"
        }
      ]
    },
    "節": {
      "title": "「節」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「竹（竹）」が意味を、「セツ（即）」が音を表す形声文字です。竹（竹）と、音を表す「即（セツ）」を合わせた形声文字です。ふし、区切りの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セツ・セチ」、訓読みは「ふし」です。「節、季節」などの言葉に使われます。"
        }
      ]
    },
    "説": {
      "title": "「説」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「言葉（言）」が意味を、「セツ（兌）」が音を表す形声文字です。言葉（言）と、音を表す「兌（セツ）」を合わせた形声文字です。とく、説明する意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セツ・ゼイ」、訓読みは「と・く」です。「説く、説明」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『說』と書き、右のつくりの上部が「八」の形（兌）でした。新字体では字形が整理されて「説」になりました。"
        }
      ]
    },
    "浅": {
      "title": "「浅」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「水（氵）」が意味を、「セン（戔）」が音を表す形声文字です。水（氵）と、音を表す「戔（セン）」を合わせた形声文字です。あさい意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セン」、訓読みは「あさ・い」です。「浅い、浅」などの言葉に使われます。"
        }
      ]
    },
    "戦": {
      "title": "「戦」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「ほこ（戈）」が意味を、「セン（単）」が音を表す形声文字です。戈（ほこ）と、音を表す「単（セン）」を合わせた形声文字です。たたかう、いくさの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セン」、訓読みは「いくさ・たたか・う」です。「戦う、戦」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『戰』と書き、音を表す部分が「単」の旧字である『單』になっていました。新字体では簡略化されて「戦」になりました。"
        }
      ]
    },
    "選": {
      "title": "「選」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「道（辶）」が意味を、「セン（巽）」が音を表す形声文字です。道（辶）と、音を表す「巽（セン）」を合わせた形声文字です。えらぶ意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セン」、訓読みは「えら・ぶ」です。「選ぶ、選」などの言葉に使われます。"
        }
      ]
    },
    "然": {
      "title": "「然」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「火（灬）」が意味を、「ゼン（肰）」が音を表す形声文字です。火（灬）と、音を表す「肰（ゼン）」を合わせた形声文字です。もえる、しかり、そのとおりの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ゼン・ネン」、訓読みは「なし」です。「然、自然」などの言葉に使われます。"
        }
      ]
    },
    "争": {
      "title": "「争」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "両手（爪）で取り合う形から、あらそう意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ソウ」、訓読みは「あらそ・う」です。「争う、争」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『爭』と書き、上下の手で一つのものを引き合う姿を表していました。新字体では字形が整えられて「争」になりました。"
        }
      ]
    },
    "倉": {
      "title": "「倉」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "穀物を入れる高床の蔵の形を写した象形文字です。くらの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ソウ」、訓読みは「くら」です。「倉、倉庫」などの言葉に使われます。"
        }
      ]
    },
    "巣": {
      "title": "「巣」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "木の上に鳥の巣がある形を写した象形文字です。すの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ソウ」、訓読みは「す」です。「巣、巣箱」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『巢』と書き、木の上の巣にひなが並ぶ様子を「巛」で表していました。新字体では簡略化されて「巣」になりました。"
        }
      ]
    },
    "束": {
      "title": "「束」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "木（木）に口（たばねる輪）を巻きつけた形を写した象形文字です。たばねる、つかの間の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ソク」、訓読みは「たば」です。「束、約束」などの言葉に使われます。"
        }
      ]
    },
    "側": {
      "title": "「側」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「人（亻）」が意味を、「ソク（則）」が音を表す形声文字です。人（亻）と、音を表す「則（ソク）」を合わせた形声文字です。そば、かわの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ソク」、訓読みは「がわ」です。「側、両側」などの言葉に使われます。"
        }
      ]
    },
    "続": {
      "title": "「続」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「糸（いとへん）」が意味を、「ゾク（売）」が音を表す形声文字です。糸（糸）と、音を表す「売（ゾク）」を合わせた形声文字です。つづく、つづける意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ゾク」、訓読みは「つづ・く・つづ・ける」です。「続く、続」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『續』と書き、右のつくりに「売」の旧字である『賣』を使っていました。新字体では簡略化されて「続」になりました。"
        }
      ]
    }
  };

  const items = [
    {
      "char": "照",
      "grade": 4,
      "gyo": "た",
      "sortKana": "てる",
      "on": [
        "ショウ"
      ],
      "kun": [
        "て・る",
        "て・らす",
        "て・れる"
      ],
      "category": "形声",
      "semanticPart": "灬",
      "phoneticPart": "昭",
      "memo": "火（灬）の意味と、音を表す「ショウ（昭）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "火（灬）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ショウ（昭）",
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
        },
        {
          "role": "semantic"
        }
      ]
    },
    {
      "char": "城",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "しろ",
      "on": [
        "ジョウ"
      ],
      "kun": [
        "しろ"
      ],
      "category": "形声",
      "semanticPart": "土",
      "phoneticPart": "成",
      "memo": "土（つち）の意味と、音を表す「ジョウ（成）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "土（つち）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ジョウ（成）",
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
        }
      ]
    },
    {
      "char": "縄",
      "grade": 4,
      "gyo": "な",
      "sortKana": "なわ",
      "on": [
        "ジョウ"
      ],
      "kun": [
        "なわ"
      ],
      "category": "形声",
      "semanticPart": "糸",
      "phoneticPart": "黽",
      "memo": "糸（いとへん）の意味と、音を表す「ジョウ（黽）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "糸（いとへん）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ジョウ（黽）",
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
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "臣",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "しん",
      "on": [
        "シン",
        "ジン"
      ],
      "kun": [],
      "category": "象形",
      "memo": "下を向いた目の形を写した象形文字で、召し使う人の意味になりました。",
      "memoParts": [
        {
          "text": "下を向いた目の形を写した象形文字で、召し使う人の意味になりました。"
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
      "char": "信",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "しん",
      "on": [
        "シン"
      ],
      "kun": [],
      "category": "会意",
      "memo": "人（人）と、言葉（言）を合わせ、人が互いにうそをつかないことから「まこと」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "人（人）と、言葉（言）を合わせ、人が互いにうそをつかないことから「まこと」の意味を表す会意文字です。"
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
      "char": "井",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "い",
      "on": [
        "セイ",
        "ショウ"
      ],
      "kun": [
        "い"
      ],
      "category": "象形",
      "memo": "井戸の周りの木の枠を写した象形文字です。いどの意味です。",
      "memoParts": [
        {
          "text": "井戸の周りの木の枠を写した象形文字です。いどの意味です。"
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
      "char": "成",
      "grade": 4,
      "gyo": "な",
      "sortKana": "なる",
      "on": [
        "セイ",
        "ジョウ"
      ],
      "kun": [
        "な・る",
        "な・す"
      ],
      "category": "形声",
      "semanticPart": "戈",
      "phoneticPart": "丁",
      "memo": "ほこ（戈）の意味と、音を表す「セイ（丁）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "ほこ（戈）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セイ（丁）",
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
          "role": "semantic"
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
      "char": "省",
      "grade": 4,
      "gyo": "か",
      "sortKana": "かえりみる",
      "on": [
        "セイ",
        "ショウ"
      ],
      "kun": [
        "かえり・みる",
        "はぶ・く"
      ],
      "category": "形声",
      "semanticPart": "目",
      "phoneticPart": "少",
      "memo": "目（目）の意味と、音を表す「セイ（少）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "目（目）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セイ（少）",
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
      "char": "清",
      "grade": 4,
      "gyo": "か",
      "sortKana": "きよい",
      "on": [
        "セイ",
        "ショウ"
      ],
      "kun": [
        "きよ・い",
        "きよ・まる",
        "きよ・める"
      ],
      "category": "形声",
      "semanticPart": "氵",
      "phoneticPart": "青",
      "memo": "水（氵）の意味と、音を表す「セイ（青）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "水（氵）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セイ（青）",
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
      "char": "静",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "しず",
      "on": [
        "セイ",
        "ジョウ"
      ],
      "kun": [
        "しず",
        "しず・か",
        "しず・まる",
        "しず・める"
      ],
      "category": "形声",
      "semanticPart": "争",
      "phoneticPart": "青",
      "memo": "争う（争）の意味と、音を表す「セイ（青）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "争う（争）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セイ（青）",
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
      "char": "席",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "せき",
      "on": [
        "セキ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "家（广）の中に敷くむしろ（巾）を表した会意文字です。せき、座席の意味です。",
      "memoParts": [
        {
          "text": "家（广）の中に敷くむしろ（巾）を表した会意文字です。せき、座席の意味です。"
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
      "char": "積",
      "grade": 4,
      "gyo": "た",
      "sortKana": "つむ",
      "on": [
        "セキ"
      ],
      "kun": [
        "つ・む",
        "つ・もる"
      ],
      "category": "形声",
      "semanticPart": "禾",
      "phoneticPart": "責",
      "memo": "稲（禾）の意味と、音を表す「セキ（責）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "稲（禾）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セキ（責）",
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
      "char": "折",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "おる",
      "on": [
        "セツ"
      ],
      "kun": [
        "お・る",
        "おり",
        "お・れる"
      ],
      "category": "会意",
      "memo": "手（扌）と、おの（斤）を合わせ、木を折る形から「おる」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "手（扌）と、おの（斤）を合わせ、木を折る形から「おる」の意味を表す会意文字です。"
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
      "char": "節",
      "grade": 4,
      "gyo": "は",
      "sortKana": "ふし",
      "on": [
        "セツ",
        "セチ"
      ],
      "kun": [
        "ふし"
      ],
      "category": "形声",
      "semanticPart": "竹",
      "phoneticPart": "即",
      "memo": "竹（竹）の意味と、音を表す「セツ（即）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "竹（竹）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セツ（即）",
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
        }
      ]
    },
    {
      "char": "説",
      "grade": 4,
      "gyo": "た",
      "sortKana": "とく",
      "on": [
        "セツ",
        "ゼイ"
      ],
      "kun": [
        "と・く"
      ],
      "category": "形声",
      "semanticPart": "言",
      "phoneticPart": "兌",
      "memo": "言葉（言）の意味と、音を表す「セツ（兌）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "言葉（言）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セツ（兌）",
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
        }
      ]
    },
    {
      "char": "浅",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "あさい",
      "on": [
        "セン"
      ],
      "kun": [
        "あさ・い"
      ],
      "category": "形声",
      "semanticPart": "氵",
      "phoneticPart": "戔",
      "memo": "水（氵）の意味と、音を表す「セン（戔）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "水（氵）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セン（戔）",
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
        }
      ]
    },
    {
      "char": "戦",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "いくさ",
      "on": [
        "セン"
      ],
      "kun": [
        "いくさ",
        "たたか・う"
      ],
      "category": "形声",
      "semanticPart": "戈",
      "phoneticPart": "単",
      "memo": "ほこ（戈）の意味と、音を表す「セン（単）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "ほこ（戈）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セン（単）",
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
        },
        {
          "role": "semantic"
        }
      ]
    },
    {
      "char": "選",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "えらぶ",
      "on": [
        "セン"
      ],
      "kun": [
        "えら・ぶ"
      ],
      "category": "形声",
      "semanticPart": "辶",
      "phoneticPart": "巽",
      "memo": "道（辶）の意味と、音を表す「セン（巽）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "道（辶）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セン（巽）",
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
      "char": "然",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "ぜん",
      "on": [
        "ゼン",
        "ネン"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "灬",
      "phoneticPart": "肰",
      "memo": "火（灬）の意味と、音を表す「ゼン（肰）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "火（灬）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ゼン（肰）",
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
      "char": "争",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "あらそう",
      "on": [
        "ソウ"
      ],
      "kun": [
        "あらそ・う"
      ],
      "category": "会意",
      "memo": "両手（爪）で取り合う形から、あらそう意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "両手（爪）で取り合う形から、あらそう意味を表す会意文字です。"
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
      "char": "倉",
      "grade": 4,
      "gyo": "か",
      "sortKana": "くら",
      "on": [
        "ソウ"
      ],
      "kun": [
        "くら"
      ],
      "category": "象形",
      "memo": "穀物を入れる高床の蔵の形を写した象形文字です。くらの意味です。",
      "memoParts": [
        {
          "text": "穀物を入れる高床の蔵の形を写した象形文字です。くらの意味です。"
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
      "char": "巣",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "す",
      "on": [
        "ソウ"
      ],
      "kun": [
        "す"
      ],
      "category": "象形",
      "memo": "木の上に鳥の巣がある形を写した象形文字です。すの意味です。",
      "memoParts": [
        {
          "text": "木の上に鳥の巣がある形を写した象形文字です。すの意味です。"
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
        }
      ]
    },
    {
      "char": "束",
      "grade": 4,
      "gyo": "た",
      "sortKana": "たば",
      "on": [
        "ソク"
      ],
      "kun": [
        "たば"
      ],
      "category": "象形",
      "memo": "木（木）に口（たばねる輪）を巻きつけた形を写した象形文字です。たばねる、つかの間の意味です。",
      "memoParts": [
        {
          "text": "木（木）に口（たばねる輪）を巻きつけた形を写した象形文字です。たばねる、つかの間の意味です。"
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
      "char": "側",
      "grade": 4,
      "gyo": "か",
      "sortKana": "がわ",
      "on": [
        "ソク"
      ],
      "kun": [
        "がわ"
      ],
      "category": "形声",
      "semanticPart": "亻",
      "phoneticPart": "則",
      "memo": "人（亻）の意味と、音を表す「ソク（則）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "人（亻）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ソク（則）",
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
      "char": "続",
      "grade": 4,
      "gyo": "た",
      "sortKana": "つづく",
      "on": [
        "ゾク"
      ],
      "kun": [
        "つづ・く",
        "つづ・ける"
      ],
      "category": "形声",
      "semanticPart": "糸",
      "phoneticPart": "売",
      "memo": "糸（いとへん）の意味と、音を表す「ゾク（売）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "糸（いとへん）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ゾク（売）",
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
