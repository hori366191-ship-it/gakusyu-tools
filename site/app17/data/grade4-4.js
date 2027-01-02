/* 漢字の成り立ち（app17）— 小学4年生 軽量v1メタデータ 第4バッチ
 * grade4-4（25字・配当順）
 * 収録字（25字）: 刷 察 参 産 散 残 氏 司 試 児 治 滋 辞 鹿 失 借 種 周 祝 順 初 松 笑 唱 焼
 * 成り立ち分類: 象形 31字 / 指事 1字 / 会意 51字 / 形声 119字（小4全202字中）
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（小4で新出の主要な部首・音符）
  const componentOrigins = {
    "祭": "手で肉を祭壇に供える形。察・祭などの音「サツ」にかかわる部品です。",
    "戔": "二つの戈（ほこ）を重ねた形。残・浅などの音「サン・セン」を表す部品です。",
    "式": "測る枠としるしを合わせた形。試・式などの音「シ」を表す部品です。",
    "兹": "草が茂る形。滋・慈などの音「ジ」を表す部品です。",
    "昔": "日が乾いた肉の上に沈む形。借・昔などの音「シャク・セキ」を表す部品です。",
    "昌": "日光が明るく照る形。唱・昌などの音「ショウ」を表す部品です。",
    "尭": "土を高く盛った形。焼・暁などの音「ギョウ・ショウ」にかかわる部品です。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "刷": {
      "title": "「刷」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「刀（刀）」が意味を、「サツ（㕞）」が音を表す形声文字です。刀（刂）でこすり清める意味と、音を表す「㕞（サツ）」を合わせた形声文字です。する、はけの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「サツ」、訓読みは「す・る」です。「刷る、印刷」などの言葉に使われます。"
        }
      ]
    },
    "察": {
      "title": "「察」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「家の屋根（宀）」が意味を、「サツ（祭）」が音を表す形声文字です。家の屋根（宀）の下で詳しく調べる意味と、音を表す「祭（サツ）」を合わせた形声文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「サツ」、訓読みは「なし」です。「察、警察」などの言葉に使われます。"
        }
      ]
    },
    "参": {
      "title": "「参」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "三つ星が頭の上に並ぶ形を写した象形文字です。そこから「まいる」「加わる」の意味に使われます。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「サン」、訓読みは「まい・る」です。「参る、参加」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『參』と書き、上部に「ム」が三つ並んだ形でした。新字体では簡略化されて「参」になりました。"
        }
      ]
    },
    "産": {
      "title": "「産」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "生まれる（生）ことと、生み出す力の形を合わせ、子どもや物を生む意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「サン」、訓読みは「う・む・う・まれる・うぶ」です。「産む、産」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『產』と書き、上の部分の形が現在とは少し異なっていました。新字体では画数が整理されて「産」になりました。"
        }
      ]
    },
    "散": {
      "title": "「散」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "手に棒を持って（攵）ばらばらに散らす意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「サン」、訓読みは「ち・る・ち・らす・ち・らかす・ち・らかる」です。「散る、散」などの言葉に使われます。"
        }
      ]
    },
    "残": {
      "title": "「残」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「骨（歹）」が意味を、「ザン（戔）」が音を表す形声文字です。骨（歹）と、音を表す「戔（ザン）」を合わせた形声文字です。のこる、そこなう意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ザン」、訓読みは「のこ・る・のこ・す」です。「残る、残」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『殘』と書き、右のつくりに「戈」を二つ重ねた「戔」を使っていました。新字体では簡略化されて「残」になりました。"
        }
      ]
    },
    "氏": {
      "title": "「氏」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "うじ（氏族）のしるしを表した象形文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「シ」、訓読みは「うじ」です。「氏、氏名」などの言葉に使われます。"
        }
      ]
    },
    "司": {
      "title": "「司」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "人（人）と口（口）を合わせ、人に命令を下す形から「つかさどる」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「シ」、訓読みは「なし」です。「司、司会」などの言葉に使われます。"
        }
      ]
    },
    "試": {
      "title": "「試」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「言葉（言）」が意味を、「シ（式）」が音を表す形声文字です。言葉（言）と、音を表す「式（シ）」を合わせた形声文字です。こころみる、ためす意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「シ」、訓読みは「こころ・みる・ため・す」です。「試す、試」などの言葉に使われます。"
        }
      ]
    },
    "児": {
      "title": "「児」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "頭の大きい子どもの形を写した象形文字です。こどもの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ジ・ニ」、訓読みは「なし」です。「児、児童」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『兒』と書き、頭の形を「臼」のように表していました。新字体では上が「旧」の形に簡略化されて「児」になりました。"
        }
      ]
    },
    "治": {
      "title": "「治」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「水（氵）」が意味を、「ジ（台）」が音を表す形声文字です。水（氵）と、音を表す「台（ジ）」を合わせた形声文字です。水をおさめる、なおる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ジ・チ」、訓読みは「おさ・める・おさ・まる・なお・る・なお・す」です。「治る、政治」などの言葉に使われます。"
        }
      ]
    },
    "滋": {
      "title": "「滋」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「水（氵）」が意味を、「ジ（兹）」が音を表す形声文字です。水（氵）と、音を表す「兹（ジ）」を合わせた形声文字です。しげる、うるおう意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ジ」、訓読みは「なし」です。「滋、滋賀」などの言葉に使われます。"
        }
      ]
    },
    "辞": {
      "title": "「辞」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "舌と辛（罪）を合わせ、言葉で罪をさばくことから「ことば」「やめる」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ジ」、訓読みは「や・める」です。「辞める、辞書」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『辭』と書き、左側に乱れた糸をほどく形（𤔔）がありました。新字体では「舌」の形に簡略化されて「辞」になりました。"
        }
      ]
    },
    "鹿": {
      "title": "「鹿」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "角のある鹿の形を写した象形文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ロク」、訓読みは「しか・か」です。「鹿、鹿児島」などの言葉に使われます。"
        }
      ]
    },
    "失": {
      "title": "「失」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "手から物がこぼれ落ちる形を写した象形文字です。うしなう意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「シツ」、訓読みは「うしな・う」です。「失う、失」などの言葉に使われます。"
        }
      ]
    },
    "借": {
      "title": "「借」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「人（亻）」が意味を、「シャク（昔）」が音を表す形声文字です。人（亻）と、音を表す「昔（シャク）」を合わせた形声文字です。かりる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「シャク」、訓読みは「か・りる」です。「借りる、借」などの言葉に使われます。"
        }
      ]
    },
    "種": {
      "title": "「種」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「稲（禾）」が意味を、「シュ（重）」が音を表す形声文字です。稲（禾）と、音を表す「重（シュ）」を合わせた形声文字です。たねの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「シュ」、訓読みは「たね」です。「種、種類」などの言葉に使われます。"
        }
      ]
    },
    "周": {
      "title": "「周」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "周りの囲い（口）と、音を表す「用」を合わせた会意文字です。まわり、めぐる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「シュウ」、訓読みは「まわ・り」です。「周り、周」などの言葉に使われます。"
        }
      ]
    },
    "祝": {
      "title": "「祝」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "祭壇（礻）と、口を開いて祈る人（兄）を合わせ、いのる、いわう意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「シュク・シュウ」、訓読みは「いわ・う」です。「祝う、祝」などの言葉に使われます。"
        }
      ]
    },
    "順": {
      "title": "「順」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「頭（頁）」が意味を、「ジュン（川）」が音を表す形声文字です。頭（頁）と、音を表す「川（ジュン）」を合わせた形声文字です。したがう、順序の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ジュン」、訓読みは「なし」です。「順、順番」などの言葉に使われます。"
        }
      ]
    },
    "初": {
      "title": "「初」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "衣服（衣）と刀（刀）を合わせ、布を裁ち始めることから「はじめ」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ショ」、訓読みは「はじ・め・はじ・めて・はつ・うい・そ・める」です。「初め、最初」などの言葉に使われます。"
        }
      ]
    },
    "松": {
      "title": "「松」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「木（き）」が意味を、「ショウ（公）」が音を表す形声文字です。木（木）と、音を表す「公（ショウ）」を合わせた形声文字です。まつの木の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ショウ」、訓読みは「まつ」です。「松、松林」などの言葉に使われます。"
        }
      ]
    },
    "笑": {
      "title": "「笑」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "竹（竹）と、風にゆれる形の「夭」を写した象形文字です。わらう意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ショウ」、訓読みは「わら・う・え・む」です。「笑う、笑」などの言葉に使われます。"
        }
      ]
    },
    "唱": {
      "title": "「唱」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「口（口）」が意味を、「ショウ（昌）」が音を表す形声文字です。口（口）と、音を表す「昌（ショウ）」を合わせた形声文字です。となえる、うたう意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ショウ」、訓読みは「とな・える」です。「唱える、合唱」などの言葉に使われます。"
        }
      ]
    },
    "焼": {
      "title": "「焼」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「火（火）」が意味を、「ショウ（尭）」が音を表す形声文字です。火（火）と、音を表す「尭（ショウ）」を合わせた形声文字です。やく、やける意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ショウ」、訓読みは「や・く・や・ける」です。「焼く、焼」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『燒』と書き、右のつくりに「堯」を使っていました。新字体では簡略化されて「焼」になりました。"
        }
      ]
    }
  };

  const items = [
    {
      "char": "刷",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "する",
      "on": [
        "サツ"
      ],
      "kun": [
        "す・る"
      ],
      "category": "形声",
      "semanticPart": "刀",
      "phoneticPart": "㕞",
      "memo": "刀（刀）の意味と、音を表す「サツ（㕞）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "刀（刀）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "サツ（㕞）",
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
        }
      ]
    },
    {
      "char": "察",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "さつ",
      "on": [
        "サツ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "宀",
      "phoneticPart": "祭",
      "memo": "家の屋根（宀）の意味と、音を表す「サツ（祭）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "家の屋根（宀）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "サツ（祭）",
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
      "char": "参",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "まいる",
      "on": [
        "サン"
      ],
      "kun": [
        "まい・る"
      ],
      "category": "象形",
      "memo": "三つ星が頭の上に並ぶ形を写した象形文字です。そこから「まいる」「加わる」の意味に使われます。",
      "memoParts": [
        {
          "text": "三つ星が頭の上に並ぶ形を写した象形文字です。そこから「まいる」「加わる」の意味に使われます。"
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
      "char": "産",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "うむ",
      "on": [
        "サン"
      ],
      "kun": [
        "う・む",
        "う・まれる",
        "うぶ"
      ],
      "category": "会意",
      "memo": "生まれる（生）ことと、生み出す力の形を合わせ、子どもや物を生む意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "生まれる（生）ことと、生み出す力の形を合わせ、子どもや物を生む意味を表す会意文字です。"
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
      "char": "散",
      "grade": 4,
      "gyo": "た",
      "sortKana": "ちる",
      "on": [
        "サン"
      ],
      "kun": [
        "ち・る",
        "ち・らす",
        "ち・らかす",
        "ち・らかる"
      ],
      "category": "会意",
      "memo": "手に棒を持って（攵）ばらばらに散らす意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "手に棒を持って（攵）ばらばらに散らす意味を表す会意文字です。"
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
      "char": "残",
      "grade": 4,
      "gyo": "な",
      "sortKana": "のこる",
      "on": [
        "ザン"
      ],
      "kun": [
        "のこ・る",
        "のこ・す"
      ],
      "category": "形声",
      "semanticPart": "歹",
      "phoneticPart": "戔",
      "memo": "骨（歹）の意味と、音を表す「ザン（戔）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "骨（歹）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ザン（戔）",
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
      "char": "氏",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "うじ",
      "on": [
        "シ"
      ],
      "kun": [
        "うじ"
      ],
      "category": "象形",
      "memo": "うじ（氏族）のしるしを表した象形文字です。",
      "memoParts": [
        {
          "text": "うじ（氏族）のしるしを表した象形文字です。"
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
      "char": "司",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "し",
      "on": [
        "シ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "人（人）と口（口）を合わせ、人に命令を下す形から「つかさどる」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "人（人）と口（口）を合わせ、人に命令を下す形から「つかさどる」の意味を表す会意文字です。"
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
      "char": "試",
      "grade": 4,
      "gyo": "か",
      "sortKana": "こころみる",
      "on": [
        "シ"
      ],
      "kun": [
        "こころ・みる",
        "ため・す"
      ],
      "category": "形声",
      "semanticPart": "言",
      "phoneticPart": "式",
      "memo": "言葉（言）の意味と、音を表す「シ（式）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "言葉（言）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "シ（式）",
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
        }
      ]
    },
    {
      "char": "児",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "じ",
      "on": [
        "ジ",
        "ニ"
      ],
      "kun": [],
      "category": "象形",
      "memo": "頭の大きい子どもの形を写した象形文字です。こどもの意味です。",
      "memoParts": [
        {
          "text": "頭の大きい子どもの形を写した象形文字です。こどもの意味です。"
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
      "char": "治",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "おさめる",
      "on": [
        "ジ",
        "チ"
      ],
      "kun": [
        "おさ・める",
        "おさ・まる",
        "なお・る",
        "なお・す"
      ],
      "category": "形声",
      "semanticPart": "氵",
      "phoneticPart": "台",
      "memo": "水（氵）の意味と、音を表す「ジ（台）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "水（氵）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ジ（台）",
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
      "char": "滋",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "じ",
      "on": [
        "ジ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "氵",
      "phoneticPart": "兹",
      "memo": "水（氵）の意味と、音を表す「ジ（兹）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "水（氵）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ジ（兹）",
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
      "char": "辞",
      "grade": 4,
      "gyo": "や",
      "sortKana": "やめる",
      "on": [
        "ジ"
      ],
      "kun": [
        "や・める"
      ],
      "category": "会意",
      "memo": "舌と辛（罪）を合わせ、言葉で罪をさばくことから「ことば」「やめる」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "舌と辛（罪）を合わせ、言葉で罪をさばくことから「ことば」「やめる」の意味を表す会意文字です。"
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
      "char": "鹿",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "しか",
      "on": [
        "ロク"
      ],
      "kun": [
        "しか",
        "か"
      ],
      "category": "象形",
      "memo": "角のある鹿の形を写した象形文字です。",
      "memoParts": [
        {
          "text": "角のある鹿の形を写した象形文字です。"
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
      "char": "失",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "うしなう",
      "on": [
        "シツ"
      ],
      "kun": [
        "うしな・う"
      ],
      "category": "象形",
      "memo": "手から物がこぼれ落ちる形を写した象形文字です。うしなう意味です。",
      "memoParts": [
        {
          "text": "手から物がこぼれ落ちる形を写した象形文字です。うしなう意味です。"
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
      "char": "借",
      "grade": 4,
      "gyo": "か",
      "sortKana": "かりる",
      "on": [
        "シャク"
      ],
      "kun": [
        "か・りる"
      ],
      "category": "形声",
      "semanticPart": "亻",
      "phoneticPart": "昔",
      "memo": "人（亻）の意味と、音を表す「シャク（昔）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "人（亻）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "シャク（昔）",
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
      "char": "種",
      "grade": 4,
      "gyo": "た",
      "sortKana": "たね",
      "on": [
        "シュ"
      ],
      "kun": [
        "たね"
      ],
      "category": "形声",
      "semanticPart": "禾",
      "phoneticPart": "重",
      "memo": "稲（禾）の意味と、音を表す「シュ（重）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "稲（禾）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "シュ（重）",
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
        }
      ]
    },
    {
      "char": "周",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "まわり",
      "on": [
        "シュウ"
      ],
      "kun": [
        "まわ・り"
      ],
      "category": "会意",
      "memo": "周りの囲い（口）と、音を表す「用」を合わせた会意文字です。まわり、めぐる意味です。",
      "memoParts": [
        {
          "text": "周りの囲い（口）と、音を表す「用」を合わせた会意文字です。まわり、めぐる意味です。"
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
      "char": "祝",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "いわう",
      "on": [
        "シュク",
        "シュウ"
      ],
      "kun": [
        "いわ・う"
      ],
      "category": "会意",
      "memo": "祭壇（礻）と、口を開いて祈る人（兄）を合わせ、いのる、いわう意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "祭壇（礻）と、口を開いて祈る人（兄）を合わせ、いのる、いわう意味を表す会意文字です。"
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
      "char": "順",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "じゅん",
      "on": [
        "ジュン"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "頁",
      "phoneticPart": "川",
      "memo": "頭（頁）の意味と、音を表す「ジュン（川）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "頭（頁）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ジュン（川）",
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
      "char": "初",
      "grade": 4,
      "gyo": "は",
      "sortKana": "はじめ",
      "on": [
        "ショ"
      ],
      "kun": [
        "はじ・め",
        "はじ・めて",
        "はつ",
        "うい",
        "そ・める"
      ],
      "category": "会意",
      "memo": "衣服（衣）と刀（刀）を合わせ、布を裁ち始めることから「はじめ」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "衣服（衣）と刀（刀）を合わせ、布を裁ち始めることから「はじめ」の意味を表す会意文字です。"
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
      "char": "松",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "まつ",
      "on": [
        "ショウ"
      ],
      "kun": [
        "まつ"
      ],
      "category": "形声",
      "semanticPart": "木",
      "phoneticPart": "公",
      "memo": "木（き）の意味と、音を表す「ショウ（公）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "木（き）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ショウ（公）",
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
        }
      ]
    },
    {
      "char": "笑",
      "grade": 4,
      "gyo": "わ",
      "sortKana": "わらう",
      "on": [
        "ショウ"
      ],
      "kun": [
        "わら・う",
        "え・む"
      ],
      "category": "象形",
      "memo": "竹（竹）と、風にゆれる形の「夭」を写した象形文字です。わらう意味です。",
      "memoParts": [
        {
          "text": "竹（竹）と、風にゆれる形の「夭」を写した象形文字です。わらう意味です。"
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
      "char": "唱",
      "grade": 4,
      "gyo": "た",
      "sortKana": "となえる",
      "on": [
        "ショウ"
      ],
      "kun": [
        "とな・える"
      ],
      "category": "形声",
      "semanticPart": "口",
      "phoneticPart": "昌",
      "memo": "口（口）の意味と、音を表す「ショウ（昌）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "口（口）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ショウ（昌）",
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
      "char": "焼",
      "grade": 4,
      "gyo": "や",
      "sortKana": "やく",
      "on": [
        "ショウ"
      ],
      "kun": [
        "や・く",
        "や・ける"
      ],
      "category": "形声",
      "semanticPart": "火",
      "phoneticPart": "尭",
      "memo": "火（火）の意味と、音を表す「ショウ（尭）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "火（火）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ショウ（尭）",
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
