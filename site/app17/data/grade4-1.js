/* 漢字の成り立ち（app17）— 小学4年生 軽量v1メタデータ 第1バッチ
 * grade4-1（26字・配当順）
 * 収録字（26字）: 愛 案 以 衣 位 茨 印 英 栄 媛 塩 岡 億 加 果 貨 課 芽 賀 改 械 害 街 各 覚 潟
 * 成り立ち分類: 象形 31字 / 指事 1字 / 会意 51字 / 形声 119字（小4全202字中）
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（小4で新出の主要な部首・音符）
  const componentOrigins = {
    "安": "家の屋根（宀）の下に女がいる形で、落ち着いていることを表す部品。案・安などの音「アン」を表します。",
    "次": "氷（冫）に息を吹きかける形、または順序を表す形。茨などの音「シ」にかかわる部品です。",
    "央": "首を曲げて中央にいる人を表す形。英・映などの音「エイ」を表す部品です。",
    "𤇾": "火が二つに分かれて明るく燃える形。栄などの音「エイ」を表す部品です。",
    "爰": "手で引いて助ける形。媛・援などの音「エン」を表す部品です。",
    "監": "人が器に水を映して姿を見る形。塩・監などの音「エン・カン」を表す部品です。",
    "网": "網をかけた形で、網の意味と音「ボウ・コウ」を表す部品。岡などの音にかかわります。",
    "意": "心（心）と音（音）を合わせ、心に思うことを表す部品。億・意などの音「イ・オク」を表します。",
    "果": "木の上に丸い実がなった形。果物の意味と、音「カ」を表す部品です。",
    "牙": "獣のきばの形。芽・発芽などの音「ガ」と、きばの意味を表す部品です。",
    "戒": "両手（廾）にほこ（戈）を構える形。械・戒などの音「カイ」を表す部品です。",
    "圭": "土を二つ重ねた形。街・桂などの音「ケイ・ガイ」を表す部品です。",
    "𦥯": "両手で学びの場を整える形。覚・学などの音「カク」にかかわる部品です。",
    "舄": "水鳥の形、または底の深い器の形。潟などの音「セキ」を表す部品です。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "愛": {
      "title": "「愛」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "心を込めて大切にする気持ちを表す字で、心（心）と、足をひきずる形の「夂」、胸を詰まらせる形の「旡」を合わせてできました。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「アイ」、訓読みは「なし」です。「愛、愛情」などの言葉に使われます。"
        }
      ]
    },
    "案": {
      "title": "「案」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「木（き）」が意味を、「アン（安）」が音を表す形声文字です。机（木）の上で考えをまとめることから「かんがえる」「つくえ」の意味になりました。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「アン」、訓読みは「なし」です。「案、答案」などの言葉に使われます。"
        }
      ]
    },
    "以": {
      "title": "「以」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "人が物を携える形を写した象形文字です。そこから「もって」「用いる」の意味に使われます。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「イ」、訓読みは「なし」です。「以、以上」などの言葉に使われます。"
        }
      ]
    },
    "衣": {
      "title": "「衣」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "胸元を合わせた上着の形を写した象形文字です。「ころも」の意味を表します。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「イ」、訓読みは「ころも」です。「衣、衣服」などの言葉に使われます。"
        }
      ]
    },
    "位": {
      "title": "「位」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "人が立つ場所を表し、人（亻）と立つ形の「立」を合わせた会意文字です。「くらい」「位置」の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「イ」、訓読みは「くらい」です。「位、位置」などの言葉に使われます。"
        }
      ]
    },
    "茨": {
      "title": "「茨」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「草（艹）」が意味を、「シ（次）」が音を表す形声文字です。とげのある草を表す「艹（くさかんむり）」と、音を表す「次（シ）」を合わせた形声文字です。いばらの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「シ」、訓読みは「いばら」です。「茨、茨城」などの言葉に使われます。"
        }
      ]
    },
    "印": {
      "title": "「印」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "手で押さえてしるしをつける形を表した会意文字です。「しるし」「おす」の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「イン」、訓読みは「しるし」です。「印、印刷」などの言葉に使われます。"
        }
      ]
    },
    "英": {
      "title": "「英」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「草（艹）」が意味を、「エイ（央）」が音を表す形声文字です。花の美しい草を表す「艹」と、音を表す「央（エイ）」を合わせた形声文字です。すぐれたもの、英語の「英」に使います。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「エイ」、訓読みは「なし」です。「英、英語」などの言葉に使われます。"
        }
      ]
    },
    "栄": {
      "title": "「栄」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「木（き）」が意味を、「エイ（𤇾）」が音を表す形声文字です。木の上で火が明るく燃える形から、さかえる意味を表す形声文字です。「木」と音を表す「𤇾（エイ）」からなります。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「エイ」、訓読みは「さか・える・は・え・は・える」です。「栄える、栄」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『榮』と書き、木の上にともしびが並ぶ形（𤇾）がありました。新字体では上の部分が簡略化されて「栄」になりました。"
        }
      ]
    },
    "媛": {
      "title": "「媛」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「女（おんな）」が意味を、「エン（爰）」が音を表す形声文字です。美しい女性を表す「女」と、音を表す「爰（エン）」を合わせた形声文字です。「ひめ」の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「エン」、訓読みは「なし」です。「媛、愛媛」などの言葉に使われます。"
        }
      ]
    },
    "塩": {
      "title": "「塩」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「土（つち）」が意味を、「エン（監）」が音を表す形声文字です。土からしおをとることを表し、「土」と音を表す「監（エン）」を合わせた形声文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「エン」、訓読みは「しお」です。「塩、食塩」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『鹽』と書き、塩水を煮て結晶を取り出す器（監・鹵）を表していました。新字体では簡略化されて「塩」になりました。"
        }
      ]
    },
    "岡": {
      "title": "「岡」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「山（やま）」が意味を、「コウ（网）」が音を表す形声文字です。山の上に網をかけたような形から、小高い丘を表します。「山」と音を表す「网（コウ）」を合わせた形声文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「コウ」、訓読みは「おか」です。「岡、岡山」などの言葉に使われます。"
        }
      ]
    },
    "億": {
      "title": "「億」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「人（亻）」が意味を、「オク（意）」が音を表す形声文字です。人（亻）と、音を表す「意（オク）」を合わせた形声文字です。数の単位「億」や、はかりしれない意味に使います。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「オク」、訓読みは「なし」です。「億、一億」などの言葉に使われます。"
        }
      ]
    },
    "加": {
      "title": "「加」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "力と口（言葉）を合わせ、力を加えて言葉をかける意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カ」、訓読みは「くわ・える・くわ・わる」です。「加える、加」などの言葉に使われます。"
        }
      ]
    },
    "果": {
      "title": "「果」の成り立ち",
      "sections": [
        {
          "heading": "物の形を写した象形文字",
          "body": "木の上に丸い実がなった形を写した象形文字です。「くだもの」「はたす」の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カ」、訓読みは「は・たす・は・てる・は・て」です。「果たす、果物」などの言葉に使われます。"
        }
      ]
    },
    "貨": {
      "title": "「貨」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「貝（かい）」が意味を、「カ（化）」が音を表す形声文字です。貝（お金）と、音を表す「化（カ）」を合わせた形声文字です。品物やお金の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カ」、訓読みは「なし」です。「貨、貨物」などの言葉に使われます。"
        }
      ]
    },
    "課": {
      "title": "「課」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「言葉（言）」が意味を、「カ（果）」が音を表す形声文字です。言葉（言）で数をかぞえたり試験したりする意味と、音を表す「果（カ）」を合わせた形声文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カ」、訓読みは「なし」です。「課、課題」などの言葉に使われます。"
        }
      ]
    },
    "芽": {
      "title": "「芽」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「草（艹）」が意味を、「ガ（牙）」が音を表す形声文字です。草（艹）の先から出る芽を表し、音を表す「牙（ガ）」を合わせた形声文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ガ」、訓読みは「め」です。「芽、発芽」などの言葉に使われます。"
        }
      ]
    },
    "賀": {
      "title": "「賀」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「貝（かい）」が意味を、「ガ（加）」が音を表す形声文字です。お金（貝）を贈って喜びを表す意味と、音を表す「加（ガ）」を合わせた形声文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ガ」、訓読みは「なし」です。「賀、年賀」などの言葉に使われます。"
        }
      ]
    },
    "改": {
      "title": "「改」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「手に棒を持つ形（攵）」が意味を、「カイ（己）」が音を表す形声文字です。手に棒を持って打ち直す形の「攵」と、音を表す「己（カイ）」を合わせた形声文字です。あらためる意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カイ」、訓読みは「あらた・める・あらた・まる」です。「改める、改」などの言葉に使われます。"
        }
      ]
    },
    "械": {
      "title": "「械」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「木（き）」が意味を、「カイ（戒）」が音を表す形声文字です。木で作った道具を表す「木」と、音を表す「戒（カイ）」を合わせた形声文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カイ」、訓読みは「なし」です。「械、機械」などの言葉に使われます。"
        }
      ]
    },
    "害": {
      "title": "「害」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "家の中（宀）に災いのもとが入り込む形から、そこなう意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ガイ」、訓読みは「なし」です。「害、公害」などの言葉に使われます。"
        }
      ]
    },
    "街": {
      "title": "「街」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「道（行）」が意味を、「ガイ（圭）」が音を表す形声文字です。道（行）と、音を表す「圭（ガイ）」を合わせた形声文字です。人が行き交うみち、まちの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「ガイ・カイ」、訓読みは「まち」です。「街、商店街」などの言葉に使われます。"
        }
      ]
    },
    "各": {
      "title": "「各」の成り立ち",
      "sections": [
        {
          "heading": "意味を合わせた会意文字",
          "body": "足（夂）が口（場所）にいたる形から、「おのおの」の意味を表す会意文字です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カク」、訓読みは「おのおの」です。「各、各自」などの言葉に使われます。"
        }
      ]
    },
    "覚": {
      "title": "「覚」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「見る（見）」が意味を、「カク（𦥯）」が音を表す形声文字です。見る（見）ことと、学んで心に刻む形の「𦥯」を合わせた形声文字です。おぼえる、さますの意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「カク」、訓読みは「おぼ・える・さ・ます・さ・める」です。「覚える、覚」などの言葉に使われます。"
        },
        {
          "heading": "もとの字（旧字）",
          "body": "もとの字（旧字）は『覺』と書き、上の部分が「學」の上と同じ形（𦥯）でした。新字体では簡略化されて「覚」になりました。"
        }
      ]
    },
    "潟": {
      "title": "「潟」の成り立ち",
      "sections": [
        {
          "heading": "意味と音を合わせた形声文字",
          "body": "「水（氵）」が意味を、「セキ（舄）」が音を表す形声文字です。水（氵）と、音を表す「舄（セキ）」を合わせた形声文字です。海から陸に入りこんだ湖の意味です。"
        },
        {
          "heading": "読みと使い方",
          "body": "音読みは「セキ」、訓読みは「かた」です。「潟、新潟」などの言葉に使われます。"
        }
      ]
    }
  };

  const items = [
    {
      "char": "愛",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "あい",
      "on": [
        "アイ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "心を込めて大切にする気持ちを表す字で、心（心）と、足をひきずる形の「夂」、胸を詰まらせる形の「旡」を合わせてできました。",
      "memoParts": [
        {
          "text": "心を込めて大切にする気持ちを表す字で、心（心）と、足をひきずる形の「夂」、胸を詰まらせる形の「旡」を合わせてできました。"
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
      "char": "案",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "あん",
      "on": [
        "アン"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "木",
      "phoneticPart": "安",
      "memo": "木（き）の意味と、音を表す「アン（安）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "木（き）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "アン（安）",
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
      "char": "以",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "い",
      "on": [
        "イ"
      ],
      "kun": [],
      "category": "象形",
      "memo": "人が物を携える形を写した象形文字です。そこから「もって」「用いる」の意味に使われます。",
      "memoParts": [
        {
          "text": "人が物を携える形を写した象形文字です。そこから「もって」「用いる」の意味に使われます。"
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
      "char": "衣",
      "grade": 4,
      "gyo": "か",
      "sortKana": "ころも",
      "on": [
        "イ"
      ],
      "kun": [
        "ころも"
      ],
      "category": "象形",
      "memo": "胸元を合わせた上着の形を写した象形文字です。「ころも」の意味を表します。",
      "memoParts": [
        {
          "text": "胸元を合わせた上着の形を写した象形文字です。「ころも」の意味を表します。"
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
      "char": "位",
      "grade": 4,
      "gyo": "か",
      "sortKana": "くらい",
      "on": [
        "イ"
      ],
      "kun": [
        "くらい"
      ],
      "category": "会意",
      "memo": "人が立つ場所を表し、人（亻）と立つ形の「立」を合わせた会意文字です。「くらい」「位置」の意味です。",
      "memoParts": [
        {
          "text": "人が立つ場所を表し、人（亻）と立つ形の「立」を合わせた会意文字です。「くらい」「位置」の意味です。"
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
      "char": "茨",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "いばら",
      "on": [
        "シ"
      ],
      "kun": [
        "いばら"
      ],
      "category": "形声",
      "semanticPart": "艹",
      "phoneticPart": "次",
      "memo": "草（艹）の意味と、音を表す「シ（次）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "草（艹）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "シ（次）",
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
      "char": "印",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "しるし",
      "on": [
        "イン"
      ],
      "kun": [
        "しるし"
      ],
      "category": "会意",
      "memo": "手で押さえてしるしをつける形を表した会意文字です。「しるし」「おす」の意味です。",
      "memoParts": [
        {
          "text": "手で押さえてしるしをつける形を表した会意文字です。「しるし」「おす」の意味です。"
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
      "char": "英",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "えい",
      "on": [
        "エイ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "艹",
      "phoneticPart": "央",
      "memo": "草（艹）の意味と、音を表す「エイ（央）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "草（艹）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "エイ（央）",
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
      "char": "栄",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "さかえる",
      "on": [
        "エイ"
      ],
      "kun": [
        "さか・える",
        "は・え",
        "は・える"
      ],
      "category": "形声",
      "semanticPart": "木",
      "phoneticPart": "𤇾",
      "memo": "木（き）の意味と、音を表す「エイ（𤇾）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "木（き）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "エイ（𤇾）",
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
      "char": "媛",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "えん",
      "on": [
        "エン"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "女",
      "phoneticPart": "爰",
      "memo": "女（おんな）の意味と、音を表す「エン（爰）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "女（おんな）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "エン（爰）",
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
      "char": "塩",
      "grade": 4,
      "gyo": "さ",
      "sortKana": "しお",
      "on": [
        "エン"
      ],
      "kun": [
        "しお"
      ],
      "category": "形声",
      "semanticPart": "土",
      "phoneticPart": "監",
      "memo": "土（つち）の意味と、音を表す「エン（監）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "土（つち）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "エン（監）",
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
        }
      ]
    },
    {
      "char": "岡",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "おか",
      "on": [
        "コウ"
      ],
      "kun": [
        "おか"
      ],
      "category": "形声",
      "semanticPart": "山",
      "phoneticPart": "网",
      "memo": "山（やま）の意味と、音を表す「コウ（网）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "山（やま）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "コウ（网）",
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
        },
        {
          "role": "semantic"
        }
      ]
    },
    {
      "char": "億",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "おく",
      "on": [
        "オク"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "亻",
      "phoneticPart": "意",
      "memo": "人（亻）の意味と、音を表す「オク（意）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "人（亻）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "オク（意）",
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
      "char": "加",
      "grade": 4,
      "gyo": "か",
      "sortKana": "くわえる",
      "on": [
        "カ"
      ],
      "kun": [
        "くわ・える",
        "くわ・わる"
      ],
      "category": "会意",
      "memo": "力と口（言葉）を合わせ、力を加えて言葉をかける意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "力と口（言葉）を合わせ、力を加えて言葉をかける意味を表す会意文字です。"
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
      "char": "果",
      "grade": 4,
      "gyo": "は",
      "sortKana": "はたす",
      "on": [
        "カ"
      ],
      "kun": [
        "は・たす",
        "は・てる",
        "は・て"
      ],
      "category": "象形",
      "memo": "木の上に丸い実がなった形を写した象形文字です。「くだもの」「はたす」の意味です。",
      "memoParts": [
        {
          "text": "木の上に丸い実がなった形を写した象形文字です。「くだもの」「はたす」の意味です。"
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
      "char": "貨",
      "grade": 4,
      "gyo": "か",
      "sortKana": "か",
      "on": [
        "カ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "貝",
      "phoneticPart": "化",
      "memo": "貝（かい）の意味と、音を表す「カ（化）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "貝（かい）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "カ（化）",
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
      "char": "課",
      "grade": 4,
      "gyo": "か",
      "sortKana": "か",
      "on": [
        "カ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "言",
      "phoneticPart": "果",
      "memo": "言葉（言）の意味と、音を表す「カ（果）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "言葉（言）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "カ（果）",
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
      "char": "芽",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "め",
      "on": [
        "ガ"
      ],
      "kun": [
        "め"
      ],
      "category": "形声",
      "semanticPart": "艹",
      "phoneticPart": "牙",
      "memo": "草（艹）の意味と、音を表す「ガ（牙）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "草（艹）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ガ（牙）",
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
      "char": "賀",
      "grade": 4,
      "gyo": "か",
      "sortKana": "が",
      "on": [
        "ガ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "貝",
      "phoneticPart": "加",
      "memo": "貝（かい）の意味と、音を表す「ガ（加）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "貝（かい）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ガ（加）",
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
      "char": "改",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "あらためる",
      "on": [
        "カイ"
      ],
      "kun": [
        "あらた・める",
        "あらた・まる"
      ],
      "category": "形声",
      "semanticPart": "攵",
      "phoneticPart": "己",
      "memo": "手に棒を持つ形（攵）の意味と、音を表す「カイ（己）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "手に棒を持つ形（攵）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "カイ（己）",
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
        }
      ]
    },
    {
      "char": "械",
      "grade": 4,
      "gyo": "か",
      "sortKana": "かい",
      "on": [
        "カイ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "木",
      "phoneticPart": "戒",
      "memo": "木（き）の意味と、音を表す「カイ（戒）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "木（き）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "カイ（戒）",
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
        }
      ]
    },
    {
      "char": "害",
      "grade": 4,
      "gyo": "か",
      "sortKana": "がい",
      "on": [
        "ガイ"
      ],
      "kun": [],
      "category": "会意",
      "memo": "家の中（宀）に災いのもとが入り込む形から、そこなう意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "家の中（宀）に災いのもとが入り込む形から、そこなう意味を表す会意文字です。"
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
      "char": "街",
      "grade": 4,
      "gyo": "ま",
      "sortKana": "まち",
      "on": [
        "ガイ",
        "カイ"
      ],
      "kun": [
        "まち"
      ],
      "category": "形声",
      "semanticPart": "行",
      "phoneticPart": "圭",
      "memo": "道（行）の意味と、音を表す「ガイ（圭）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "道（行）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ガイ（圭）",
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
      "char": "各",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "おのおの",
      "on": [
        "カク"
      ],
      "kun": [
        "おのおの"
      ],
      "category": "会意",
      "memo": "足（夂）が口（場所）にいたる形から、「おのおの」の意味を表す会意文字です。",
      "memoParts": [
        {
          "text": "足（夂）が口（場所）にいたる形から、「おのおの」の意味を表す会意文字です。"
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
      "char": "覚",
      "grade": 4,
      "gyo": "あ",
      "sortKana": "おぼえる",
      "on": [
        "カク"
      ],
      "kun": [
        "おぼ・える",
        "さ・ます",
        "さ・める"
      ],
      "category": "形声",
      "semanticPart": "見",
      "phoneticPart": "𦥯",
      "memo": "見る（見）の意味と、音を表す「カク（𦥯）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "見る（見）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "カク（𦥯）",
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
      "char": "潟",
      "grade": 4,
      "gyo": "か",
      "sortKana": "かた",
      "on": [
        "セキ"
      ],
      "kun": [
        "かた"
      ],
      "category": "形声",
      "semanticPart": "氵",
      "phoneticPart": "舄",
      "memo": "水（氵）の意味と、音を表す「セキ（舄）」を合わせた形声文字",
      "memoParts": [
        {
          "text": "水（氵）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セキ（舄）",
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
