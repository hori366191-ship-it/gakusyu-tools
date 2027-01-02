/* 漢字の成り立ち（app17）— 小学4年生 軽量v1メタデータ 第7バッチ
 * grade4-7（25字・配当順）
 * 収録字（25字）: 念 敗 梅 博 阪 飯 飛 必 票 標 不 夫 付 府 阜 富 副 兵 別 辺 変 便 包 法 望
 * 成り立ち分類: 象形 31字 / 指事 1字 / 会意 51字 / 形声 119字（小4全202字中）
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（小4で新出の主要な部首・音符）
  const componentOrigins = {
    "尃": "手でものを広げる形。博・薄などの音「ハク」を表す部品です。",
    "票": "火が燃え上がる形。標・票などの音「ヒョウ」を表す部品です。",
    "付": "人に手で物を渡す形。府・付などの音「フ」を表す部品です。",
    "亡": "逃げ隠れる人を表す形。望・亡などの音「ボウ・モウ」を表す部品です。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "念": {
      "title": "「念」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "今（今）と心（心）を合わせ、今の心に思うことから「おもう」「思い」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ネン」、訓読みは「なし」です。「念、記念」などの言葉に使われます。"
        }
      ]
    },
    "敗": {
      "title": "「敗」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「手に棒を持つ形（攵）」が意味を、「ハイ（貝）」が音を表す形声文字です。手に棒を持つ形（攵）と、貝（財産）を合わせ、財産をこわすことから「やぶれる」の意味を表す形声文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ハイ」、訓読みは「やぶ・れる」です。「敗れる、敗」などの言葉に使われます。"
        }
      ]
    },
    "梅": {
      "title": "「梅」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「木（き）」が意味を、「バイ（毎）」が音を表す形声文字です。木（木）と、音を表す「毎（バイ）」を合わせた形声文字です。うめの木の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「バイ」、訓読みは「うめ」です。「梅、梅雨」などの言葉に使われます。"
        }
      ]
    },
    "博": {
      "title": "「博」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「十（十）」が意味を、「ハク（尃）」が音を表す形声文字です。十（十）と、音を表す「尃（ハク）」を合わせた形声文字です。ひろい、ひろめる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ハク・バク」、訓読みは「なし」です。「博、博物館」などの言葉に使われます。"
        }
      ]
    },
    "阪": {
      "title": "「阪」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「丘や村（阝）」が意味を、「ハン（反）」が音を表す形声文字です。丘（阝）と、音を表す「反（ハン）」を合わせた形声文字です。さか、斜面の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ハン」、訓読みは「なし」です。「阪、大阪」などの言葉に使われます。"
        }
      ]
    },
    "飯": {
      "title": "「飯」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「食べ物（飠）」が意味を、「ハン（反）」が音を表す形声文字です。食べ物（飠）と、音を表す「反（ハン）」を合わせた形声文字です。めし、食事の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ハン」、訓読みは「めし」です。「飯、ご飯」などの言葉に使われます。"
        }
      ]
    },
    "飛": {
      "title": "「飛」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "鳥が羽を広げて飛ぶ形を写した象形文字です。とぶ意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ヒ」、訓読みは「と・ぶ・と・ばす」です。「飛ぶ、飛」などの言葉に使われます。"
        }
      ]
    },
    "必": {
      "title": "「必」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "心（心）と、柄のある刃物（弋）を合わせ、心にしるしをつける形から「かならず」の意味を表した会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ヒツ」、訓読みは「かなら・ず」です。「必ず、必」などの言葉に使われます。"
        }
      ]
    },
    "票": {
      "title": "「票」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "火が燃え上がる形と、示（祭壇）を合わせた会意文字です。しるし、切符の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ヒョウ」、訓読みは「なし」です。「票、投票」などの言葉に使われます。"
        }
      ]
    },
    "標": {
      "title": "「標」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「木（き）」が意味を、「ヒョウ（票）」が音を表す形声文字です。木（木）と、音を表す「票（ヒョウ）」を合わせた形声文字です。こずえ、めじるしの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ヒョウ」、訓読みは「なし」です。「標、目標」などの言葉に使われます。"
        }
      ]
    },
    "不": {
      "title": "「不」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "花の萼（がく）の形を写した象形文字で、後に「ない」の意味に使われるようになりました。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「フ・ブ」、訓読みは「なし」です。「不、不安」などの言葉に使われます。"
        }
      ]
    },
    "夫": {
      "title": "「夫」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "成人した男がかんざしを頭にさした形を写した象形文字です。おっとの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「フ・フウ」、訓読みは「おっと」です。「夫、夫人」などの言葉に使われます。"
        }
      ]
    },
    "付": {
      "title": "「付」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "人（人）と、手（寸）を合わせ、人に物を手渡すことから「つける」「つく」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「フ」、訓読みは「つ・ける・つ・く」です。「付ける、付」などの言葉に使われます。"
        }
      ]
    },
    "府": {
      "title": "「府」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「建物（广）」が意味を、「フ（付）」が音を表す形声文字です。建物（广）と、音を表す「付（フ）」を合わせた形声文字です。役所、蔵の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「フ」、訓読みは「なし」です。「府、政府」などの言葉に使われます。"
        }
      ]
    },
    "阜": {
      "title": "「阜」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "土が高く積み上がった岡の形を写した象形文字です。おか、ひざの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「フ」、訓読みは「なし」です。「阜、岐阜」などの言葉に使われます。"
        }
      ]
    },
    "富": {
      "title": "「富」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「家の屋根（宀）」が意味を、「フ（畐）」が音を表す形声文字です。家（宀）と、音を表す「畐（フ）」を合わせた形声文字です。とむ、とみの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「フ・フウ」、訓読みは「と・む・とみ」です。「富む、富」などの言葉に使われます。"
        }
      ]
    },
    "副": {
      "title": "「副」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「刀（刀）」が意味を、「フク（畐）」が音を表す形声文字です。刀（刂）と、音を表す「畐（フク）」を合わせた形声文字です。わける、そえものの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「フク」、訓読みは「なし」です。「副、副会長」などの言葉に使われます。"
        }
      ]
    },
    "兵": {
      "title": "「兵」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "両手（八）でおの（斤）を持ち上げる形から、武器を持つ人、つわものの意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ヘイ・ヒョウ」、訓読みは「なし」です。「兵、兵隊」などの言葉に使われます。"
        }
      ]
    },
    "別": {
      "title": "「別」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "刀（刀）で骨を分ける形から、わける、わかれる意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ベツ」、訓読みは「わか・れる」です。「別れる、別」などの言葉に使われます。"
        }
      ]
    },
    "辺": {
      "title": "「辺」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「道（辶）」が意味を、「ヘン（刀）」が音を表す形声文字です。道（辶）と、音を表す「刀（ヘン）」を合わせた形声文字です。あたり、へりの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ヘン」、訓読みは「あた・り・べ」です。「辺、海辺」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『邊』と書き、しんにょう（辶）に画数の多いつくりを合わせた字でした。新字体では「刀」の形に簡略化されて「辺」になりました。"
        }
      ]
    },
    "変": {
      "title": "「変」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "手に棒を持つ形（攵）と、言葉を糸で結ぶ形を合わせ、変化する意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ヘン」、訓読みは「か・わる・か・える」です。「変わる、変」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『變』と書き、上部に「言」と二つの「糸」がありました。新字体では上部が簡略化されて「変」になりました。"
        }
      ]
    },
    "便": {
      "title": "「便」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "人（亻）と、更（たま）を合わせ、人が楽に用をたすことから「たより」「べんり」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ベン・ビン」、訓読みは「たよ・り」です。「便、便利」などの言葉に使われます。"
        }
      ]
    },
    "包": {
      "title": "「包」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "人が胎児をおなかに包む形を写した象形文字です。つつむ意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ホウ」、訓読みは「つつ・む」です。「包む、包」などの言葉に使われます。"
        }
      ]
    },
    "法": {
      "title": "「法」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "水（氵）と、去る形を合わせ、水を流して不正を除くことから「のり」「きまり」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ホウ・ハッ・ホッ」、訓読みは「なし」です。「法、方法」などの言葉に使われます。"
        }
      ]
    },
    "望": {
      "title": "「望」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「王（王）」が意味を、「ボウ（亡）」が音を表す形声文字です。王（遠くを見る人）と、月を見て音を表す「亡（ボウ）」を合わせた形声文字です。のぞむ意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ボウ・モウ」、訓読みは「のぞ・む」です。「望む、希望」などの言葉に使われます。"
        }
      ]
    }
  };

  const items = [
    {
      "char": "念",
      "grade": 4,
      "gyo": "な",
      "sortKana": "ねん",
      "on": [
        "ネン"
      ],
      "kun": [],
      "category": "会意",
      "memo": "今（今）と心（心）を合わせ、今の心に思うことから「おもう」「思い」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "今（今）と心（心）を合わせ、今の心に思うことから「おもう」「思い」の意味を表す会意文字です。"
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
      "char": "敗",
      "grade": 4,
      "gyo": "や",
      "sortKana": "やぶれる",
      "on": [
        "ハイ"
      ],
      "kun": [
        "やぶ・れる"
      ],
      "category": "形声",
      "semanticPart": "攵",
      "phoneticPart": "貝",
      "memo": "手に棒を持つ形（攵）の意味と、音を表す「ハイ（貝）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "手に棒を持つ形（攵）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ハイ（貝）",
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
      "char": "梅",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "うめ",
      "on": [
        "バイ"
      ],
      "kun": [
        "うめ"
      ],
      "category": "形声",
      "semanticPart": "木",
      "phoneticPart": "毎",
      "memo": "木（き）の意味と、音を表す「バイ（毎）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "木（き）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "バイ（毎）",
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
      "char": "博",
      "grade": 4,
      "gyo": "は",
      "sortKana": "はく",
      "on": [
        "ハク",
        "バク"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "十",
      "phoneticPart": "尃",
      "memo": "十（十）の意味と、音を表す「ハク（尃）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "十（十）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ハク（尃）",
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
        },
        {
          "role": "phonetic"
        }
      ]
    },
    {
      "char": "阪",
      "grade": 4,
      "gyo": "は",
      "sortKana": "はん",
      "on": [
        "ハン"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "阝",
      "phoneticPart": "反",
      "memo": "丘や村（阝）の意味と、音を表す「ハン（反）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "丘や村（阝）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ハン（反）",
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
      "char": "飯",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "めし",
      "on": [
        "ハン"
      ],
      "kun": [
        "めし"
      ],
      "category": "形声",
      "semanticPart": "飠",
      "phoneticPart": "反",
      "memo": "食べ物（飠）の意味と、音を表す「ハン（反）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "食べ物（飠）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ハン（反）",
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
        }
      ]
    },
    {
      "char": "飛",
      "grade": 4,
      "gyo": "た",
      "sortKana": "とぶ",
      "on": [
        "ヒ"
      ],
      "kun": [
        "と・ぶ",
        "と・ばす"
      ],
      "category": "象形",
      "memo": "鳥が羽を広げて飛ぶ形を写した象形文字です。とぶ意味です。",
      "memoParts": [
        {
          "text": "鳥が羽を広げて飛ぶ形を写した象形文字です。とぶ意味です。"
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
      "char": "必",
      "grade": 4,
      "gyo": "か",
      "sortKana": "かならず",
      "on": [
        "ヒツ"
      ],
      "kun": [
        "かなら・ず"
      ],
      "category": "会意",
      "memo": "心（心）と、柄のある刃物（弋）を合わせ、心にしるしをつける形から「かならず」の意味を表した会意文字です。",
      "memoParts": [
        {
          "text": "心（心）と、柄のある刃物（弋）を合わせ、心にしるしをつける形から「かならず」の意味を表した会意文字です。"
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
      "char": "票",
      "grade": 4,
      "gyo": "は",
      "sortKana": "ひょう",
      "on": [
        "ヒョウ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "火が燃え上がる形と、示（祭壇）を合わせた会意文字です。しるし、切符の意味です。",
      "memoParts": [
        {
          "text": "火が燃え上がる形と、示（祭壇）を合わせた会意文字です。しるし、切符の意味です。"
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
      "char": "標",
      "grade": 4,
      "gyo": "は",
      "sortKana": "ひょう",
      "on": [
        "ヒョウ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "木",
      "phoneticPart": "票",
      "memo": "木（き）の意味と、音を表す「ヒョウ（票）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "木（き）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ヒョウ（票）",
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
        }
      ]
    },
    {
      "char": "不",
      "grade": 4,
      "gyo": "は",
      "sortKana": "ふ",
      "on": [
        "フ",
        "ブ"
      ],
      "kun": [],
      "category": "象形",
      "memo": "花の萼（がく）の形を写した象形文字で、後に「ない」の意味に使われるようになりました。",
      "memoParts": [
        {
          "text": "花の萼（がく）の形を写した象形文字で、後に「ない」の意味に使われるようになりました。"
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
      "char": "夫",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "おっと",
      "on": [
        "フ",
        "フウ"
      ],
      "kun": [
        "おっと"
      ],
      "category": "象形",
      "memo": "成人した男がかんざしを頭にさした形を写した象形文字です。おっとの意味です。",
      "memoParts": [
        {
          "text": "成人した男がかんざしを頭にさした形を写した象形文字です。おっとの意味です。"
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
      "char": "付",
      "grade": 4,
      "gyo": "た",
      "sortKana": "つける",
      "on": [
        "フ"
      ],
      "kun": [
        "つ・ける",
        "つ・く"
      ],
      "category": "会意",
      "memo": "人（人）と、手（寸）を合わせ、人に物を手渡すことから「つける」「つく」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "人（人）と、手（寸）を合わせ、人に物を手渡すことから「つける」「つく」の意味を表す会意文字です。"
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
      "char": "府",
      "grade": 4,
      "gyo": "は",
      "sortKana": "ふ",
      "on": [
        "フ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "广",
      "phoneticPart": "付",
      "memo": "建物（广）の意味と、音を表す「フ（付）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "建物（广）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "フ（付）",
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
      "char": "阜",
      "grade": 4,
      "gyo": "は",
      "sortKana": "ふ",
      "on": [
        "フ"
      ],
      "kun": [],
      "category": "象形",
      "memo": "土が高く積み上がった岡の形を写した象形文字です。おか、ひざの意味です。",
      "memoParts": [
        {
          "text": "土が高く積み上がった岡の形を写した象形文字です。おか、ひざの意味です。"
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
      "char": "富",
      "grade": 4,
      "gyo": "た",
      "sortKana": "とむ",
      "on": [
        "フ",
        "フウ"
      ],
      "kun": [
        "と・む",
        "とみ"
      ],
      "category": "形声",
      "semanticPart": "宀",
      "phoneticPart": "畐",
      "memo": "家の屋根（宀）の意味と、音を表す「フ（畐）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "家の屋根（宀）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "フ（畐）",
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
      "char": "副",
      "grade": 4,
      "gyo": "は",
      "sortKana": "ふく",
      "on": [
        "フク"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "刀",
      "phoneticPart": "畐",
      "memo": "刀（刀）の意味と、音を表す「フク（畐）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "刀（刀）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "フク（畐）",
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
        }
      ]
    },
    {
      "char": "兵",
      "grade": 4,
      "gyo": "は",
      "sortKana": "へい",
      "on": [
        "ヘイ",
        "ヒョウ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "両手（八）でおの（斤）を持ち上げる形から、武器を持つ人、つわものの意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "両手（八）でおの（斤）を持ち上げる形から、武器を持つ人、つわものの意味を表す会意文字です。"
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
      "char": "別",
      "grade": 4,
      "gyo": "わ",
      "sortKana": "わかれる",
      "on": [
        "ベツ"
      ],
      "kun": [
        "わか・れる"
      ],
      "category": "会意",
      "memo": "刀（刀）で骨を分ける形から、わける、わかれる意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "刀（刀）で骨を分ける形から、わける、わかれる意味を表す会意文字です。"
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
      "char": "辺",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "あたり",
      "on": [
        "ヘン"
      ],
      "kun": [
        "あた・り",
        "べ"
      ],
      "category": "形声",
      "semanticPart": "辶",
      "phoneticPart": "刀",
      "memo": "道（辶）の意味と、音を表す「ヘン（刀）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "道（辶）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ヘン（刀）",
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
      "char": "変",
      "grade": 4,
      "gyo": "か",
      "sortKana": "かわる",
      "on": [
        "ヘン"
      ],
      "kun": [
        "か・わる",
        "か・える"
      ],
      "category": "会意",
      "memo": "手に棒を持つ形（攵）と、言葉を糸で結ぶ形を合わせ、変化する意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "手に棒を持つ形（攵）と、言葉を糸で結ぶ形を合わせ、変化する意味を表す会意文字です。"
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
      "char": "便",
      "grade": 4,
      "gyo": "た",
      "sortKana": "たより",
      "on": [
        "ベン",
        "ビン"
      ],
      "kun": [
        "たよ・り"
      ],
      "category": "会意",
      "memo": "人（亻）と、更（たま）を合わせ、人が楽に用をたすことから「たより」「べんり」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "人（亻）と、更（たま）を合わせ、人が楽に用をたすことから「たより」「べんり」の意味を表す会意文字です。"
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
      "char": "包",
      "grade": 4,
      "gyo": "た",
      "sortKana": "つつむ",
      "on": [
        "ホウ"
      ],
      "kun": [
        "つつ・む"
      ],
      "category": "象形",
      "memo": "人が胎児をおなかに包む形を写した象形文字です。つつむ意味です。",
      "memoParts": [
        {
          "text": "人が胎児をおなかに包む形を写した象形文字です。つつむ意味です。"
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
      "char": "法",
      "grade": 4,
      "gyo": "は",
      "sortKana": "ほう",
      "on": [
        "ホウ",
        "ハッ",
        "ホッ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "水（氵）と、去る形を合わせ、水を流して不正を除くことから「のり」「きまり」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "水（氵）と、去る形を合わせ、水を流して不正を除くことから「のり」「きまり」の意味を表す会意文字です。"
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
      "char": "望",
      "grade": 4,
      "gyo": "な",
      "sortKana": "のぞむ",
      "on": [
        "ボウ",
        "モウ"
      ],
      "kun": [
        "のぞ・む"
      ],
      "category": "形声",
      "semanticPart": "王",
      "phoneticPart": "亡",
      "memo": "王（王）の意味と、音を表す「ボウ（亡）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "王（王）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ボウ（亡）",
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
