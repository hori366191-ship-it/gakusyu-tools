/* 漢字の成り立ち（app17）— 小学5年生 バッチ 4
 * 収録字（24字）: 在・財・罪・殺・雑・酸・賛・士・支・史・志・枝・師・資・飼・示・似・識・質・舎・謝・授・修・述
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（形声文字の音符・意符）
  const componentOrigins = {
    "才": "木の枝を切った形から生まれ、在・財などの音を表す部品。",
    "貝": "昔お金として使われた貝の形を表し、お金やたからを表す部首（かいへん）。",
    "酉": "酒を作るつぼの形を表し、酒や発酵を表す部首（とりへん）。",
    "夋": "歩くことを表す部分と糸を合わせた形で、酸の音を表す部品。",
    "之": "足が地面から出る形を表し、志の音を表す部品。",
    "次": "口から息が出る形と欠ける形を合わせ、資の音を表す部品。",
    "飠": "食べ物や食器を表す形で、食べることを表す部首（しょくへん）。",
    "司": "口とあごひげの形を合わせ、取り仕切ることを表す字。飼の音を表す部品。",
    "以": "人が道具を使って何かをする形を表し、似の音を表す部品。",
    "戠": "音と武器を合わせた形で、識・織などの音を表す部品。",
    "斦": "二つの斤を合わせた形で、質の音を表す部品。",
    "余": "屋根の下に草木のある形から生まれ、舎の音を表す部品。",
    "射": "弓と矢と手を合わせ、矢を放つことを表す字。謝の音を表す部品。",
    "受": "上から渡す手と下で受ける手の間に器を置いた形を表す字。授の音を表す部品。",
    "攸": "人と水と手を合わせた形で、修の音を表す部品。",
    "朮": "穀物の穂を表す形から生まれ、述・術の音を表す部品。",
    "彡": "毛や飾りを表す形で、形を整えることを表す部首（さんづくり）。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "在": {
      title: "なぜ「在」はこの形・意味に？",
      sections: [
        { heading: "土と音の「才」", body: "「在」は、地面を表す「土」と、音を表す「才（ザイ）」を合わせた形声文字です。もとは「才」だけで「ある」ことを表していましたが、後に土を加えました。" },
        { heading: "ある・いる意味と使い方", body: "人や物がある場所にいること、存在することを意味し、「存在」「在宅」「滞在」などの言葉に使われます。音読みは「ザイ」、訓読みは「ある」です。" }
      ]
    },
    "財": {
      title: "なぜ「財」はこの形・意味に？",
      sections: [
        { heading: "たからを表す「貝」と音の「才」", body: "「財」は、昔お金として使われた貝を表す「貝」と、音を表す「才（ザイ）」を合わせた形声文字です。お金やたからを表します。" },
        { heading: "たから・お金の意味と使い方", body: "金や品物など、暮らしを豊かにするたからを意味し、「財産」「財政」「財宝」などの言葉に使われます。音読みは「ザイ」「サイ」です。" }
      ]
    },
    "罪": {
      title: "なぜ「罪」はこの形・意味に？",
      sections: [
        { heading: "網と「非」の形", body: "「罪」は、あみを表す「网（罒）」と、悪いことを表す「非」を合わせた会意文字です。網でつかまえた罪人を表し、もとは「辠」という字でした。" },
        { heading: "つみ・罪人の意味と使い方", body: "してはいけないことをした罰を受けるべき行為を意味し、「犯罪」「罪人」「謝罪」などの言葉に使われます。音読みは「ザイ」、訓読みは「つみ」です。" }
      ]
    },
    "殺": {
      title: "なぜ「殺」はこの形・意味に？",
      sections: [
        { heading: "道具で打つ「殳」と木の形", body: "「殺」は、蛇の形を上下反転した部分と、手に持つ道具を表す「殳」を合わせた会意文字です。武器で打って命を奪う様子を表します。" },
        { heading: "ころす・滅ぼす意味と使い方", body: "命を奪うこと、また勢いを弱めてなくすことを意味し、「殺人」「殺到」「相殺」などの言葉に使われます。音読みは「サツ」、訓読みは「ころす」です。" }
      ]
    },
    "雑": {
      title: "なぜ「雑」はこの形・意味に？",
      sections: [
        { heading: "衣と音の「集」", body: "「雑」は「雜」の略字です。衣服を表す「衣」と、音を表す「集（ザツ）」を合わせた形声文字で、いろいろなものが入りまじることを表します。" },
        { heading: "いろいろ混じる意味と使い方", body: "多くの種類のものが入りまじること、また整理されていないことを意味し、「複雑」「雑誌」「混雑」などの言葉に使われます。音読みは「ザツ」です。" }
      ]
    },
    "酸": {
      title: "なぜ「酸」はこの形・意味に？",
      sections: [
        { heading: "酒だると音の「夋」", body: "「酸」は、酒を作る器を表す「酉」と、音を表す「夋（サン）」を合わせた形声文字です。酢のようにすっぱい味を表します。" },
        { heading: "すっぱい・酸の意味と使い方", body: "レモンや酢のようにすっぱい味を意味し、化学では酸の性質をもつ物質を意味します。「酸味」「酸素」「塩酸」などの言葉に使われます。音読みは「サン」、訓読みは「すい」です。" }
      ]
    },
    "賛": {
      title: "なぜ「賛」はこの形・意味に？",
      sections: [
        { heading: "二人と貝の形", body: "「賛」は「贊」の略字です。先に進む二人を表す形と、たからを表す「貝」を合わせた会意文字で、進んで手助けすることを表しました。" },
        { heading: "たたえる・助ける意味と使い方", body: "すぐれたことをほめたたえること、また味方して助けることを意味し、「賛成」「賛美」「称賛」などの言葉に使われます。音読みは「サン」です。" }
      ]
    },
    "士": {
      title: "なぜ「士」はこの形・意味に？",
      sections: [
        { heading: "まさかりの形", body: "「士」は、もとは「王」と同じ形で、刃のついた大きな鉞をかたどった象形文字です。そこから、刃物を持つ役人や武士を表すようになりました。" },
        { heading: "さむらい・すぐれた人", body: "武士や、ある方面ですぐれた人を意味し、「武士」「士気」「博士」などの言葉に使われます。音読みは「シ」、訓読みは「さむらい」です。" }
      ]
    },
    "支": {
      title: "なぜ「支」はこの形・意味に？",
      sections: [
        { heading: "手に枝を持った形", body: "「支」は、手に枝や定規のようなものを持った様子をかたどった象形文字です。そこから、ささえる、つかえるという意味を表すようになりました。" },
        { heading: "ささえる・分かれる意味と使い方", body: "物を下からささえること、また枝分かれすることを意味し、「支持」「支店」「支払」などの言葉に使われます。音読みは「シ」、訓読みは「ささえる」です。" }
      ]
    },
    "史": {
      title: "なぜ「史」はこの形・意味に？",
      sections: [
        { heading: "記録する役人の形", body: "「史」は、昔の記録係が手に筆や札のような道具を持った様子を表した会意文字です。そこから、出来事を書き記した記録を表すようになりました。" },
        { heading: "歴史・記録の意味と使い方", body: "昔から今までの出来事の記録を意味し、「歴史」「史学」「史上」などの言葉に使われます。音読みは「シ」です。" }
      ]
    },
    "志": {
      title: "なぜ「志」はこの形・意味に？",
      sections: [
        { heading: "心と音の「之」", body: "「志」は、心を表す「心」と、音を表す「之（シ）」を合わせた形声文字です。心の中に思いめざすものを表します。" },
        { heading: "こころざし・めざす意味と使い方", body: "心に決めてめざすこと、またその気持ちを意味し、「意志」「志向」「有志」などの言葉に使われます。音読みは「シ」、訓読みは「こころざす」です。" }
      ]
    },
    "枝": {
      title: "なぜ「枝」はこの形・意味に？",
      sections: [
        { heading: "木と音の「支」", body: "「枝」は、木を表す「木」と、音を表す「支（シ）」を合わせた形声文字です。木の幹から分かれて伸びる部分を表します。" },
        { heading: "えだの意味と使い方", body: "木の幹から分かれて出る細い部分を意味し、「枝葉」「枝分かれ」「小枝」などの言葉に使われます。音読みは「シ」、訓読みは「えだ」です。" }
      ]
    },
    "師": {
      title: "なぜ「師」はこの形・意味に？",
      sections: [
        { heading: "軍勢と先生の形", body: "「師」は、多くの人を取り囲む形と、集まった人々を表す部分を合わせた会意文字です。もとは軍勢を表し、のちに人を教え導く先生を意味するようになりました。" },
        { heading: "先生・まとまりの意味と使い方", body: "学問や技を教える人、またある分野でまとまった人々を意味し、「先生」「教師」「医師」などの言葉に使われます。音読みは「シ」です。" }
      ]
    },
    "資": {
      title: "なぜ「資」はこの形・意味に？",
      sections: [
        { heading: "たからの「貝」と音の「次」", body: "「資」は、昔お金として使われた貝を表す「貝」と、音を表す「次（シ）」を合わせた形声文字です。もとは財産を表しました。" },
        { heading: "もとで・材料の意味と使い方", body: "物事を行うためのもとになるものや材料を意味し、「資料」「資源」「資金」などの言葉に使われます。音読みは「シ」です。" }
      ]
    },
    "飼": {
      title: "なぜ「飼」はこの形・意味に？",
      sections: [
        { heading: "食べ物と音の「司」", body: "「飼」は、食べ物を表す「飠」と、音を表す「司（シ）」を合わせた形声文字です。動物にえさを与えて世話することを表します。" },
        { heading: "かう・やしなう意味と使い方", body: "動物や家畜にえさを与えて育てることを意味し、「飼育」「飼料」「飼い犬」などの言葉に使われます。音読みは「シ」、訓読みは「かう」です。" }
      ]
    },
    "示": {
      title: "なぜ「示」はこの形・意味に？",
      sections: [
        { heading: "祭壇の形", body: "「示」は、神をまつるために供物を置いた祭壇の形をかたどった象形文字です。神のしるしや、神が示すことを表します。" },
        { heading: "しめす・表す意味と使い方", body: "はっきりと見せること、また教え示すことを意味し、「示す」「指示」「表示」などの言葉に使われます。音読みは「シ」「ジ」、訓読みは「しめす」です。" }
      ]
    },
    "似": {
      title: "なぜ「似」はこの形・意味に？",
      sections: [
        { heading: "人と音の「以」", body: "「似」は、人を表す「亻」と、音を表す「以（ジ）」を合わせた形声文字です。人や物の姿・ようすが他のものと近いことを表します。" },
        { heading: "にる・よく似た意味と使い方", body: "他のものと形や性質が近いことを意味し、「似ている」「類似」「似顔絵」などの言葉に使われます。音読みは「ジ」、訓読みは「にる」です。" }
      ]
    },
    "識": {
      title: "なぜ「識」はこの形・意味に？",
      sections: [
        { heading: "ことばと音の「戠」", body: "「識」は、ことばを表す「言」と、音を表す「戠（シキ）」を合わせた形声文字です。見分けて知ることを表します。" },
        { heading: "しる・見分ける意味と使い方", body: "物事の違いを見分けて知ること、また知識を意味し、「知識」「認識」「常識」などの言葉に使われます。音読みは「シキ」、訓読みは「しる」です。" }
      ]
    },
    "質": {
      title: "なぜ「質」はこの形・意味に？",
      sections: [
        { heading: "たからの「貝」と音の「斦」", body: "「質」は、たからを表す「貝」と、音を表す「斦（シツ）」を合わせた形声文字です。もとは手に入れた物を保証するものを表しました。" },
        { heading: "中身・たちの意味と使い方", body: "物の中身や、そのもののもっている性質を意味し、「質疑」「品質」「本質」などの言葉に使われます。音読みは「シツ」「シチ」「チ」です。" }
      ]
    },
    "舎": {
      title: "なぜ「舎」はこの形・意味に？",
      sections: [
        { heading: "人と土と口の形（旧字『舍』）", body: "「舎」は旧字（もとの字）では『舍』と書き、もと「余」という字に口を加えてできた形声文字です。もとは「われ」を表しましたが、のちに人が住む家を意味するようになりました。" },
        { heading: "いえ・建物の意味と使い方", body: "人が住んだり、集まったりするための建物を意味し、「校舎」「宿舎」「社舎」などの言葉に使われます。音読みは「シャ」です。" }
      ]
    },
    "謝": {
      title: "なぜ「謝」はこの形・意味に？",
      sections: [
        { heading: "ことばと音の「射」", body: "「謝」は、ことばを表す「言」と、音を表す「射（シャ）」を合わせた形声文字です。もとはお礼や断りの言葉を述べることを表しました。" },
        { heading: "あやまる・感謝の意味と使い方", body: "まちがいをわびること、またお礼を言うことを意味し、「謝罪」「謝礼」「感謝」などの言葉に使われます。音読みは「シャ」、訓読みは「あやまる」です。" }
      ]
    },
    "授": {
      title: "なぜ「授」はこの形・意味に？",
      sections: [
        { heading: "手と音の「受」", body: "「授」は、手を表す「扌」と、音を表す「受（ジュ）」を合わせた形声文字です。手で相手に渡し与えることを表します。" },
        { heading: "さずける・教える意味と使い方", body: "物や知識を相手に与えること、また教え込むことを意味し、「授業」「授与」「教授」などの言葉に使われます。音読みは「ジュ」、訓読みは「さずける」です。" }
      ]
    },
    "修": {
      title: "なぜ「修」はこの形・意味に？",
      sections: [
        { heading: "飾りを表す「彡」と音の「攸」", body: "「修」は、毛の飾りを表す「彡」と、音を表す「攸（シュウ）」を合わせた形声文字です。もとは形を整えて飾ることを表しました。" },
        { heading: "おさめる・学ぶ意味と使い方", body: "行いや形を正しく整えること、また学問や技を身につけることを意味し、「修理」「練習」「修学」などの言葉に使われます。音読みは「シュウ」、訓読みは「おさめる」です。" }
      ]
    },
    "述": {
      title: "なぜ「述」はこの形・意味に？",
      sections: [
        { heading: "道を進む「辶」と音の「朮」", body: "「述」は、道を進むことを表す「辶」と、音を表す「朮（ジュツ）」を合わせた形声文字です。道にそって順に話すことを表します。" },
        { heading: "のべる・言い表す意味と使い方", body: "思ったことや事実を順序よく言い表すことを意味し、「述べる」「記述」「叙述」などの言葉に使われます。音読みは「ジュツ」、訓読みは「のべる」です。" }
      ]
    }
  };

  // 24字の登録データ（軽量 v1 メタデータ。s2 は末尾の Core.withKvgModern で付与）
  const items = [
    {
      char: "在",
      grade: 5,
      gyo: "あ",
      sortKana: "ある",
      on: ["ザイ"],
      kun: ["あ・る"],
      category: "形声",
      semanticPart: "土",
      phoneticPart: "才",
      memo: "土（地面）の意味と、音を表す「才（ザイ）」を合わせた字",
      memoParts: [
        { text: "土", role: "semantic" },
        { text: "（地面）の意味と、音を表す「" },
        { text: "才", role: "phonetic" },
        { text: "（ザイ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" } // 6
      ]
    },
    {
      char: "財",
      grade: 5,
      gyo: "さ",
      sortKana: "ざい",
      on: ["ザイ","サイ"],
      kun: [],
      category: "形声",
      semanticPart: "貝",
      phoneticPart: "才",
      memo: "貝（たから）の意味と、音を表す「才（ザイ）」を合わせた字",
      memoParts: [
        { text: "貝", role: "semantic" },
        { text: "（たから）の意味と、音を表す「" },
        { text: "才", role: "phonetic" },
        { text: "（ザイ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" } // 10
      ]
    },
    {
      char: "罪",
      grade: 5,
      gyo: "た",
      sortKana: "つみ",
      on: ["ザイ"],
      kun: ["つみ"],
      category: "会意",
      memo: "网（あみ）と非を合わせ、網にかかった悪事を表す字",
      memoParts: [
        { text: "网（あみ）と非を合わせ、網にかかった悪事を表す字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" }, // 4
        { role: "main" }, // 5
        { role: "main" }, // 6
        { role: "main" }, // 7
        { role: "main" }, // 8
        { role: "main" }, // 9
        { role: "main" }, // 10
        { role: "main" }, // 11
        { role: "main" }, // 12
        { role: "main" } // 13
      ]
    },
    {
      char: "殺",
      grade: 5,
      gyo: "か",
      sortKana: "ころす",
      on: ["サツ","サイ","セツ"],
      kun: ["ころ・す"],
      category: "会意",
      memo: "木（虫）と殳を合わせ、道具で打ち殺す様子を表す字",
      memoParts: [
        { text: "木（虫）と殳を合わせ、道具で打ち殺す様子を表す字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" }, // 4
        { role: "main" }, // 5
        { role: "main" }, // 6
        { role: "main" }, // 7
        { role: "main" }, // 8
        { role: "main" }, // 9
        { role: "main" } // 10
      ]
    },
    {
      char: "雑",
      grade: 5,
      gyo: "さ",
      sortKana: "ざつ",
      on: ["ザツ","ゾウ"],
      kun: [],
      category: "形声",
      semanticPart: "衣",
      phoneticPart: "集",
      memo: "衣（衣服）の意味と、音を表す「集（ザツ）」を合わせた「雜」の略字",
      memoParts: [
        { text: "衣", role: "semantic" },
        { text: "（衣服）の意味と、音を表す「" },
        { text: "集", role: "phonetic" },
        { text: "（ザツ）」を合わせた「雜」の略字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" } // 14
      ]
    },
    {
      char: "酸",
      grade: 5,
      gyo: "さ",
      sortKana: "すい",
      on: ["サン"],
      kun: ["す・い"],
      category: "形声",
      semanticPart: "酉",
      phoneticPart: "夋",
      memo: "酉（酒だる）の意味と、音を表す「夋（サン）」を合わせた字",
      memoParts: [
        { text: "酉", role: "semantic" },
        { text: "（酒だる）の意味と、音を表す「" },
        { text: "夋", role: "phonetic" },
        { text: "（サン）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" } // 14
      ]
    },
    {
      char: "賛",
      grade: 5,
      gyo: "さ",
      sortKana: "さん",
      on: ["サン"],
      kun: [],
      category: "会意",
      memo: "先に進む二人と貝を合わせ、進んで助けることを表す字",
      memoParts: [
        { text: "先に進む二人と貝を合わせ、進んで助けることを表す字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" }, // 4
        { role: "main" }, // 5
        { role: "main" }, // 6
        { role: "main" }, // 7
        { role: "main" }, // 8
        { role: "main" }, // 9
        { role: "main" }, // 10
        { role: "main" }, // 11
        { role: "main" }, // 12
        { role: "main" }, // 13
        { role: "main" }, // 14
        { role: "main" } // 15
      ]
    },
    {
      char: "士",
      grade: 5,
      gyo: "さ",
      sortKana: "し",
      on: ["シ"],
      kun: ["さむらい"],
      category: "象形",
      memo: "刃のついた鉞（まさかり）の形を表した字",
      memoParts: [
        { text: "刃のついた鉞（まさかり）の形を表した字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" } // 3
      ]
    },
    {
      char: "支",
      grade: 5,
      gyo: "さ",
      sortKana: "ささえる",
      on: ["シ"],
      kun: ["ささ・える","つか・える"],
      category: "象形",
      memo: "手に枝や定規を持った様子を表した字",
      memoParts: [
        { text: "手に枝や定規を持った様子を表した字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" } // 4
      ]
    },
    {
      char: "史",
      grade: 5,
      gyo: "さ",
      sortKana: "し",
      on: ["シ"],
      kun: [],
      category: "会意",
      memo: "記録の道具を手に持った役人の姿を表す字",
      memoParts: [
        { text: "記録の道具を手に持った役人の姿を表す字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" }, // 4
        { role: "main" } // 5
      ]
    },
    {
      char: "志",
      grade: 5,
      gyo: "か",
      sortKana: "こころざす",
      on: ["シ"],
      kun: ["こころざ・す","こころざ・し"],
      category: "形声",
      semanticPart: "心",
      phoneticPart: "之",
      memo: "心（こころ）の意味と、音を表す「之（シ）」を合わせた字",
      memoParts: [
        { text: "心", role: "semantic" },
        { text: "（こころ）の意味と、音を表す「" },
        { text: "之", role: "phonetic" },
        { text: "（シ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" } // 7
      ]
    },
    {
      char: "枝",
      grade: 5,
      gyo: "あ",
      sortKana: "えだ",
      on: ["シ"],
      kun: ["えだ"],
      category: "形声",
      semanticPart: "木",
      phoneticPart: "支",
      memo: "木（木）の意味と、音を表す「支（シ）」を合わせた字",
      memoParts: [
        { text: "木", role: "semantic" },
        { text: "（木）の意味と、音を表す「" },
        { text: "支", role: "phonetic" },
        { text: "（シ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" } // 8
      ]
    },
    {
      char: "師",
      grade: 5,
      gyo: "さ",
      sortKana: "し",
      on: ["シ"],
      kun: [],
      category: "会意",
      memo: "周りを囲む軍勢と、教え導く人を表す字",
      memoParts: [
        { text: "周りを囲む軍勢と、教え導く人を表す字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" }, // 4
        { role: "main" }, // 5
        { role: "main" }, // 6
        { role: "main" }, // 7
        { role: "main" }, // 8
        { role: "main" }, // 9
        { role: "main" } // 10
      ]
    },
    {
      char: "資",
      grade: 5,
      gyo: "さ",
      sortKana: "し",
      on: ["シ"],
      kun: [],
      category: "形声",
      semanticPart: "貝",
      phoneticPart: "次",
      memo: "貝（たから）の意味と、音を表す「次（シ）」を合わせた字",
      memoParts: [
        { text: "貝", role: "semantic" },
        { text: "（たから）の意味と、音を表す「" },
        { text: "次", role: "phonetic" },
        { text: "（シ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "semantic" }, // 7
        { role: "semantic" }, // 8
        { role: "semantic" }, // 9
        { role: "semantic" }, // 10
        { role: "semantic" }, // 11
        { role: "semantic" }, // 12
        { role: "semantic" } // 13
      ]
    },
    {
      char: "飼",
      grade: 5,
      gyo: "か",
      sortKana: "かう",
      on: ["シ"],
      kun: ["か・う"],
      category: "形声",
      semanticPart: "飠",
      phoneticPart: "司",
      memo: "飠（食べ物）の意味と、音を表す「司（シ）」を合わせた字",
      memoParts: [
        { text: "飠", role: "semantic" },
        { text: "（食べ物）の意味と、音を表す「" },
        { text: "司", role: "phonetic" },
        { text: "（シ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "semantic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" } // 13
      ]
    },
    {
      char: "示",
      grade: 5,
      gyo: "さ",
      sortKana: "しめす",
      on: ["シ","ジ"],
      kun: ["しめ・す"],
      category: "象形",
      memo: "神をまつる祭壇の形を表した字",
      memoParts: [
        { text: "神をまつる祭壇の形を表した字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" }, // 4
        { role: "main" } // 5
      ]
    },
    {
      char: "似",
      grade: 5,
      gyo: "な",
      sortKana: "にる",
      on: ["ジ"],
      kun: ["に・る"],
      category: "形声",
      semanticPart: "亻",
      phoneticPart: "以",
      memo: "亻（人）の意味と、音を表す「以（ジ）」を合わせた字",
      memoParts: [
        { text: "亻", role: "semantic" },
        { text: "（人）の意味と、音を表す「" },
        { text: "以", role: "phonetic" },
        { text: "（ジ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" } // 7
      ]
    },
    {
      char: "識",
      grade: 5,
      gyo: "さ",
      sortKana: "しる",
      on: ["シキ"],
      kun: ["し・る"],
      category: "形声",
      semanticPart: "言",
      phoneticPart: "戠",
      memo: "言（ことば）の意味と、音を表す「戠（シキ）」を合わせた字",
      memoParts: [
        { text: "言", role: "semantic" },
        { text: "（ことば）の意味と、音を表す「" },
        { text: "戠", role: "phonetic" },
        { text: "（シキ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" }, // 14
        { role: "phonetic" }, // 15
        { role: "phonetic" }, // 16
        { role: "phonetic" }, // 17
        { role: "phonetic" }, // 18
        { role: "phonetic" } // 19
      ]
    },
    {
      char: "質",
      grade: 5,
      gyo: "さ",
      sortKana: "しつ",
      on: ["シツ","シチ","チ"],
      kun: [],
      category: "形声",
      semanticPart: "貝",
      phoneticPart: "斦",
      memo: "貝（たから）の意味と、音を表す「斦（シツ）」を合わせた字",
      memoParts: [
        { text: "貝", role: "semantic" },
        { text: "（たから）の意味と、音を表す「" },
        { text: "斦", role: "phonetic" },
        { text: "（シツ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "semantic" }, // 9
        { role: "semantic" }, // 10
        { role: "semantic" }, // 11
        { role: "semantic" }, // 12
        { role: "semantic" }, // 13
        { role: "semantic" }, // 14
        { role: "semantic" } // 15
      ]
    },
    {
      char: "舎",
      grade: 5,
      gyo: "さ",
      sortKana: "しゃ",
      on: ["シャ"],
      kun: [],
      category: "形声",
      semanticPart: "口",
      phoneticPart: "余",
      memo: "口の形と、音を表す「余（シャ）」を合わせた字",
      memoParts: [
        { text: "口", role: "semantic" },
        { text: "の形と、音を表す「" },
        { text: "余", role: "phonetic" },
        { text: "（シャ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "semantic" } // 8
      ]
    },
    {
      char: "謝",
      grade: 5,
      gyo: "あ",
      sortKana: "あやまる",
      on: ["シャ"],
      kun: ["あやま・る"],
      category: "形声",
      semanticPart: "言",
      phoneticPart: "射",
      memo: "言（ことば）の意味と、音を表す「射（シャ）」を合わせた字",
      memoParts: [
        { text: "言", role: "semantic" },
        { text: "（ことば）の意味と、音を表す「" },
        { text: "射", role: "phonetic" },
        { text: "（シャ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" }, // 14
        { role: "phonetic" }, // 15
        { role: "phonetic" }, // 16
        { role: "phonetic" } // 17
      ]
    },
    {
      char: "授",
      grade: 5,
      gyo: "さ",
      sortKana: "さずける",
      on: ["ジュ"],
      kun: ["さず・ける","さず・かる"],
      category: "形声",
      semanticPart: "扌",
      phoneticPart: "受",
      memo: "扌（手）の意味と、音を表す「受（ジュ）」を合わせた字",
      memoParts: [
        { text: "扌", role: "semantic" },
        { text: "（手）の意味と、音を表す「" },
        { text: "受", role: "phonetic" },
        { text: "（ジュ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" } // 11
      ]
    },
    {
      char: "修",
      grade: 5,
      gyo: "あ",
      sortKana: "おさめる",
      on: ["シュウ","シュ"],
      kun: ["おさ・める","おさ・まる"],
      category: "形声",
      semanticPart: "彡",
      phoneticPart: "攸",
      memo: "彡（飾り）の意味と、音を表す「攸（シュウ）」を合わせた字",
      memoParts: [
        { text: "彡", role: "semantic" },
        { text: "（飾り）の意味と、音を表す「" },
        { text: "攸", role: "phonetic" },
        { text: "（シュウ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "semantic" }, // 8
        { role: "semantic" }, // 9
        { role: "semantic" } // 10
      ]
    },
    {
      char: "述",
      grade: 5,
      gyo: "な",
      sortKana: "のべる",
      on: ["ジュツ"],
      kun: ["の・べる"],
      category: "形声",
      semanticPart: "辶",
      phoneticPart: "朮",
      memo: "辶（道を進む）の意味と、音を表す「朮（ジュツ）」を合わせた字",
      memoParts: [
        { text: "辶", role: "semantic" },
        { text: "（道を進む）の意味と、音を表す「" },
        { text: "朮", role: "phonetic" },
        { text: "（ジュツ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "semantic" } // 8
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
