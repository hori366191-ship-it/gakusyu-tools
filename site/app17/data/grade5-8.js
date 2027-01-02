/* 漢字の成り立ち（app17）— 小学5年生 バッチ 8
 * 収録字（24字）: 複・仏・粉・編・弁・保・墓・報・豊・防・貿・暴・脈・務・夢・迷・綿・輸・余・容・略・留・領・歴
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（形声文字の音符・意符）
  const componentOrigins = {
    "衤": "衣服を左に置いた形で、衣服を表す部首（ころもへん）。",
    "扁": "戸と冊を合わせ、平らな板を表す形。編の音を表す部品。",
    "莫": "日が草の間に沈む形から、くれ・ないことを表す字。墓の音を表す部品。",
    "方": "左右にのびる形から生まれ、方角や防の音を表す部品。",
    "卯": "戸の開いた形から生まれ、貿・留などの音を表す部品。",
    "𠂢": "水の流れが分かれる形を表し、脈の音を表す部品。",
    "敄": "矛と手を合わせ、力を尽くすことを表す形。務の音を表す部品。",
    "車": "車輪と車台を横から見た形を表し、車を表す部首（くるまへん）。",
    "谷": "谷間の水の流れを表し、容の音を表す部品。",
    "田": "田んぼを区切った形を表し、田んぼや農業を表す部首（たへん）。",
    "令": "人に命令を下す形を表し、領の音を表す部品。",
    "厤": "崖の下で米をはかる形を表し、歴の音を表す部品。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "複": {
      title: "なぜ「複」はこの形・意味に？",
      sections: [
        { heading: "衣服を表す「衤」と音の「复」", body: "「複」は、衣服を表す「衤」と、音を表す「复（フク）」を合わせた形声文字です。もとは重ね着を表しました。" },
        { heading: "かさなる・二つ以上の意味と使い方", body: "同じようなものがいくつも重なること、また二つ以上あることを意味し、「複数」「複雑」「重複」などの言葉に使われます。音読みは「フク」です。" }
      ]
    },
    "仏": {
      title: "なぜ「仏」はこの形・意味に？",
      sections: [
        { heading: "人と音の「弗」", body: "「仏」は「佛」の略字です。人を表す「亻」と、音を表す「弗（ブツ）」を合わせた形声文字で、今の形では「弗」が「厶」に略されています。" },
        { heading: "ほとけ・仏教の意味と使い方", body: "仏教で最も尊い存在や、仏教そのものを意味し、「仏教」「成仏」「念仏」などの言葉に使われます。音読みは「ブツ」「フツ」、訓読みは「ほとけ」です。" }
      ]
    },
    "粉": {
      title: "なぜ「粉」はこの形・意味に？",
      sections: [
        { heading: "米と音の「分」", body: "「粉」は、米を表す「米」と、音を表す「分（フン）」を合わせた形声文字です。米を細かく分けてくだいたものを表します。" },
        { heading: "こな・くだく意味と使い方", body: "穀物などを細かくくだいたものを意味し、「粉炭」「澱粉」「花粉」などの言葉に使われます。音読みは「フン」、訓読みは「こな」です。" }
      ]
    },
    "編": {
      title: "なぜ「編」はこの形・意味に？",
      sections: [
        { heading: "糸と音の「扁」", body: "「編」は、糸を表す「糸」と、音を表す「扁（ヘン）」を合わせた形声文字です。糸で竹の札をつなぎ合わせることを表しました。" },
        { heading: "あむ・まとめる意味と使い方", body: "糸などを組み合わせて作ること、また文章をまとめることを意味し、「編集」「編む」「短編」などの言葉に使われます。音読みは「ヘン」、訓読みは「あむ」です。" }
      ]
    },
    "弁": {
      title: "なぜ「弁」はこの形・意味に？",
      sections: [
        { heading: "手を打ち合わせる形", body: "「弁」は、両手を打ち合わせる様子をかたどった象形文字です。のちに冠の意味や、はっきりと分けて述べるという意味に使われるようになりました。" },
        { heading: "べん・わきまえる意味と使い方", body: "物事の区別をはっきり述べること、また話す言葉を意味し、「弁論」「弁解」「勘弁」などの言葉に使われます。音読みは「ベン」です。" }
      ]
    },
    "保": {
      title: "なぜ「保」はこの形・意味に？",
      sections: [
        { heading: "子を背負う人の形", body: "「保」は、人が子どもをおぶった様子をかたどった象形文字です。子どもをかかえて守り育てることから、「たもつ」という意味になりました。" },
        { heading: "たもつ・守る意味と使い方", body: "同じ状態をくずさずに持ち続けること、また守ることを意味し、「保護」「保証」「確保」などの言葉に使われます。音読みは「ホ」、訓読みは「たもつ」です。" }
      ]
    },
    "墓": {
      title: "なぜ「墓」はこの形・意味に？",
      sections: [
        { heading: "土と音の「莫」", body: "「墓」は、土を表す「土」と、音を表す「莫（ボ）」を合わせた形声文字です。もとは土を盛って死者を葬る所を表しました。" },
        { heading: "はか・お墓の意味と使い方", body: "亡くなった人を葬る場所を意味し、「墓地」「墓前」「お墓」などの言葉に使われます。音読みは「ボ」、訓読みは「はか」です。" }
      ]
    },
    "報": {
      title: "なぜ「報」はこの形・意味に？",
      sections: [
        { heading: "手と罪人の形", body: "「報」は、罪人を捕らえて裁く様子を表す部分と、両手を合わせて応える様子を表す部分を合わせた会意文字です。もとは刑罰を告げることを表しました。" },
        { heading: "むくいる・知らせる意味と使い方", body: "受けたことに応じて返すこと、また知らせることを意味し、「報告」「電報」「報いる」などの言葉に使われます。音読みは「ホウ」、訓読みは「むくいる」です。" }
      ]
    },
    "豊": {
      title: "なぜ「豊」はこの形・意味に？",
      sections: [
        { heading: "玉と太鼓の形（旧字『豐』）", body: "「豊」は旧字『豐』の略字で、二つの玉を表す形と、太鼓を表す「壴」を合わせた会意文字です。神に玉と太鼓をささげる儀式を表しました。" },
        { heading: "ゆたか・じゅうぶんな意味と使い方", body: "中身や気持ちがじゅうぶんにあることを意味し、「豊富」「豊作」「豊満」などの言葉に使われます。音読みは「ホウ」、訓読みは「ゆたか」です。" }
      ]
    },
    "防": {
      title: "なぜ「防」はこの形・意味に？",
      sections: [
        { heading: "かげと音の「方」", body: "「防」は、丘やかげを表す「⻖」と、音を表す「方（ボウ）」を合わせた形声文字です。水をせき止める堤を表します。" },
        { heading: "ふせぐ・さえぎる意味と使い方", body: "害や危険が起こらないようにさえぎること、防ぐことを意味し、「防止」「防災」「予防」などの言葉に使われます。音読みは「ボウ」、訓読みは「ふせぐ」です。" }
      ]
    },
    "貿": {
      title: "なぜ「貿」はこの形・意味に？",
      sections: [
        { heading: "お金を表す「貝」と音の「卯」", body: "「貿」は、お金を表す「貝」と、音を表す「卯（ボウ）」を合わせた形声文字です。物とお金を交換することを表します。" },
        { heading: "ぼう・交換する意味と使い方", body: "物を売り買いして交換すること、またその取り引きを意味し、「貿易」などの言葉に使われます。音読みは「ボウ」です。" }
      ]
    },
    "暴": {
      title: "なぜ「暴」はこの形・意味に？",
      sections: [
        { heading: "日にさらす米と手の形", body: "「暴」は、太陽を表す「日」、米を表す「米」、両手を表す形を合わせた会意文字です。両手で米を日にさらす様子から、荒々しい意味に転じました。" },
        { heading: "あばれる・あばく・はげしい意味と使い方", body: "乱暴にふるまうこと、また秘密をうち明けること、激しいことを意味し、「乱暴」「暴く」「暴風」などの言葉に使われます。音読みは「ボウ」「バク」、訓読みは「あばれる」「あばく」です。" }
      ]
    },
    "脈": {
      title: "なぜ「脈」はこの形・意味に？",
      sections: [
        { heading: "からだを表す「月」と音の「𠂢」", body: "「脈」は、からだを表す「月（肉）」と、音を表す「𠂢（ミャク）」を合わせた形声文字です。からだの中を流れる血の筋を表します。" },
        { heading: "みゃく・すじの意味と使い方", body: "からだの中を流れる血管や、物事のつながりを意味し、「脈拍」「山脈」「文脈」などの言葉に使われます。音読みは「ミャク」です。" }
      ]
    },
    "務": {
      title: "なぜ「務」はこの形・意味に？",
      sections: [
        { heading: "力と音の「敄」", body: "「務」は、力を表す「力」と、音を表す「敄（ム）」を合わせた形声文字です。力を尽くして仕事をやりとげることを表します。" },
        { heading: "つとめる・仕事の意味と使い方", body: "自分の役目として力を尽くして行うこと、またその仕事を意味し、「勤務」「任務」「業務」などの言葉に使われます。音読みは「ム」、訓読みは「つとめる」です。" }
      ]
    },
    "夢": {
      title: "なぜ「夢」はこの形・意味に？",
      sections: [
        { heading: "寝台で寝る人の形", body: "「夢」は、もとは寝台の上で人が寝ている様子をかたどった象形文字でした。のちに夕を加えて今の形になり、睡眠中に見るものを表します。" },
        { heading: "ゆめ・将来の願いの意味と使い方", body: "眠っているときに見るもののほか、心にえがく将来の願いを意味し、「夢中」「夢見る」「悪夢」などの言葉に使われます。音読みは「ム」、訓読みは「ゆめ」です。" }
      ]
    },
    "迷": {
      title: "なぜ「迷」はこの形・意味に？",
      sections: [
        { heading: "道を進む「辶」と音の「米」", body: "「迷」は、道を進むことを表す「辶」と、音を表す「米（メイ）」を合わせた形声文字です。道に迷ってどちらへ行くかわからなくなることを表します。" },
        { heading: "まよう・迷う意味と使い方", body: "どうしていいかわからず心が乱れること、また道がわからなくなることを意味し、「迷子」「迷惑」「迷信」などの言葉に使われます。音読みは「メイ」、訓読みは「まよう」です。" }
      ]
    },
    "綿": {
      title: "なぜ「綿」はこの形・意味に？",
      sections: [
        { heading: "糸と白い絹の形", body: "「綿」は、糸を表す「糸」と、白い絹布を表す「帛」を合わせた会意文字です。もとは細く長く続くつながりを表し、のちにわたを意味しました。" },
        { heading: "わた・長く続くさまの意味と使い方", body: "植物のわたや、それで作った織物を意味し、また長く続くことを意味し、「綿花」「綿密」「連綿」などの言葉に使われます。音読みは「メン」、訓読みは「わた」です。" }
      ]
    },
    "輸": {
      title: "なぜ「輸」はこの形・意味に？",
      sections: [
        { heading: "車と音の「俞」", body: "「輸」は、車を表す「車」と、音を表す「俞（ユ）」を合わせた形声文字です。車で荷物を運び送ることを表します。" },
        { heading: "おくる・運ぶ意味と使い方", body: "車や船などで品物を運んで届けること、また相手に負けることを意味し、「輸出」「輸入」「運輸」などの言葉に使われます。音読みは「ユ」「シュ」です。" }
      ]
    },
    "余": {
      title: "なぜ「余」はこの形・意味に？",
      sections: [
        { heading: "屋根と柱の形（旧字『餘』）", body: "「余」は屋根の下に柱を立てた形をかたどった象形文字です。もとは「われ」を表しましたが、「あまる」という意味を表す旧字『餘』と統合され、新字体で「余」に一本化されました。" },
        { heading: "あまる・われの意味と使い方", body: "使ってまだ残ること、また「わたし」を意味し、「余分」「余裕」「余計」などの言葉に使われます。音読みは「ヨ」、訓読みは「あまる」「あまり」「あます」です。" }
      ]
    },
    "容": {
      title: "なぜ「容」はこの形・意味に？",
      sections: [
        { heading: "屋根と音の「谷」", body: "「容」は、屋根を表す「宀」と、音を表す「谷（ヨウ）」を合わせた形声文字です。もとは家の中に収めることを表しました。" },
        { heading: "いれる・すがたの意味と使い方", body: "中に収めること、また人の姿やようす、許すことを意味し、「内容」「容姿」「寛容」などの言葉に使われます。音読みは「ヨウ」、訓読みは「いれる」「かたち」です。" }
      ]
    },
    "略": {
      title: "なぜ「略」はこの形・意味に？",
      sections: [
        { heading: "田と音の「各」", body: "「略」は、田んぼを表す「田」と、音を表す「各（リャク）」を合わせた形声文字です。もとは田の境界を表し、のちに手を抜く意味になりました。" },
        { heading: "略する・おおよその意味と使い方", body: "細かいことを省くこと、また簡単にまとめたことを意味し、「省略」「略式」「戦略」などの言葉に使われます。音読みは「リャク」です。" }
      ]
    },
    "留": {
      title: "なぜ「留」はこの形・意味に？",
      sections: [
        { heading: "田と音の「卯」", body: "「留」は、田んぼを表す「田」と、音を表す「卯（リュウ）」を合わせた形声文字です。もとは作物をためておくことを表しました。" },
        { heading: "とめる・とどまる意味と使い方", body: "その場所から離れないようにすること、また残しておくことを意味し、「保留」「留学」「留意」などの言葉に使われます。音読みは「リュウ」「ル」、訓読みは「とめる」「とまる」です。" }
      ]
    },
    "領": {
      title: "なぜ「領」はこの形・意味に？",
      sections: [
        { heading: "頭を表す「頁」と音の「令」", body: "「領」は、頭を表す「頁」と、音を表す「令（レイ）」を合わせた形声文字です。もとは首のうしろやえりを表しました。" },
        { heading: "支配する・区域の意味と使い方", body: "えりの意味のほか、おさめることや、その治める区域を意味し、「領域」「領土」「大統領」などの言葉に使われます。音読みは「リョウ」です。" }
      ]
    },
    "歴": {
      title: "なぜ「歴」はこの形・意味に？",
      sections: [
        { heading: "足と音の「厤」", body: "「歴」は「歷」の略字です。足や歩みを表す「止」と、音を表す「厤（レキ）」を合わせた形声文字で、通ってきた道すじを表します。" },
        { heading: "れき・すぎてきた道の意味と使い方", body: "今まで通ってきた道すじや、経験してきたことを意味し、「歴史」「経歴」「履歴」などの言葉に使われます。音読みは「レキ」です。" }
      ]
    }
  };

  // 24字の登録データ（軽量 v1 メタデータ。s2 は末尾の Core.withKvgModern で付与）
  const items = [
    {
      char: "複",
      grade: 5,
      gyo: "は",
      sortKana: "ふく",
      on: ["フク"],
      kun: [],
      category: "形声",
      semanticPart: "衤",
      phoneticPart: "复",
      memo: "衤（衣服）の意味と、音を表す「复（フク）」を合わせた字",
      memoParts: [
        { text: "衤", role: "semantic" },
        { text: "（衣服）の意味と、音を表す「" },
        { text: "复", role: "phonetic" },
        { text: "（フク）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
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
      char: "仏",
      grade: 5,
      gyo: "は",
      sortKana: "ほとけ",
      on: ["ブツ","フツ"],
      kun: ["ほとけ"],
      category: "形声",
      semanticPart: "亻",
      phoneticPart: "弗",
      memo: "亻（人）の意味と、音を表す「弗（ブツ）」を合わせた「佛」の略字",
      memoParts: [
        { text: "亻", role: "semantic" },
        { text: "（人）の意味と、音を表す「" },
        { text: "弗", role: "phonetic" },
        { text: "（ブツ）」を合わせた「佛」の略字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" } // 4
      ]
    },
    {
      char: "粉",
      grade: 5,
      gyo: "か",
      sortKana: "こな",
      on: ["フン"],
      kun: ["こな","こ"],
      category: "形声",
      semanticPart: "米",
      phoneticPart: "分",
      memo: "米（米）の意味と、音を表す「分（フン）」を合わせた字",
      memoParts: [
        { text: "米", role: "semantic" },
        { text: "（米）の意味と、音を表す「" },
        { text: "分", role: "phonetic" },
        { text: "（フン）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" } // 10
      ]
    },
    {
      char: "編",
      grade: 5,
      gyo: "あ",
      sortKana: "あむ",
      on: ["ヘン"],
      kun: ["あ・む"],
      category: "形声",
      semanticPart: "糸",
      phoneticPart: "扁",
      memo: "糸（糸）の意味と、音を表す「扁（ヘン）」を合わせた字",
      memoParts: [
        { text: "糸", role: "semantic" },
        { text: "（糸）の意味と、音を表す「" },
        { text: "扁", role: "phonetic" },
        { text: "（ヘン）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" }, // 14
        { role: "phonetic" } // 15
      ]
    },
    {
      char: "弁",
      grade: 5,
      gyo: "は",
      sortKana: "べん",
      on: ["ベン"],
      kun: [],
      category: "象形",
      memo: "両手を打ち合わせる様子や、冠の形をかたどった字",
      memoParts: [
        { text: "両手を打ち合わせる様子や、冠の形をかたどった字" }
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
      char: "保",
      grade: 5,
      gyo: "た",
      sortKana: "たもつ",
      on: ["ホ","ホウ"],
      kun: ["たも・つ"],
      category: "象形",
      memo: "人が子を背負う様子をかたどった字",
      memoParts: [
        { text: "人が子を背負う様子をかたどった字" }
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
        { role: "main" } // 9
      ]
    },
    {
      char: "墓",
      grade: 5,
      gyo: "は",
      sortKana: "はか",
      on: ["ボ"],
      kun: ["はか"],
      category: "形声",
      semanticPart: "土",
      phoneticPart: "莫",
      memo: "土（土）の意味と、音を表す「莫（ボ）」を合わせた字",
      memoParts: [
        { text: "土", role: "semantic" },
        { text: "（土）の意味と、音を表す「" },
        { text: "莫", role: "phonetic" },
        { text: "（ボ）」を合わせた字" }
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
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "semantic" }, // 11
        { role: "semantic" }, // 12
        { role: "semantic" } // 13
      ]
    },
    {
      char: "報",
      grade: 5,
      gyo: "ま",
      sortKana: "むくいる",
      on: ["ホウ"],
      kun: ["むく・いる"],
      category: "会意",
      memo: "罪人を裁く手の形と、両手を合わせて応える様子を表す字",
      memoParts: [
        { text: "罪人を裁く手の形と、両手を合わせて応える様子を表す字" }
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
        { role: "main" } // 12
      ]
    },
    {
      char: "豊",
      grade: 5,
      gyo: "や",
      sortKana: "ゆたか",
      on: ["ホウ","ブ"],
      kun: ["ゆた・か"],
      category: "会意",
      memo: "玉と太鼓を合わせ、儀式を豊かに行う様子を表す字",
      memoParts: [
        { text: "玉と太鼓を合わせ、儀式を豊かに行う様子を表す字" }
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
      char: "防",
      grade: 5,
      gyo: "は",
      sortKana: "ふせぐ",
      on: ["ボウ"],
      kun: ["ふせ・ぐ"],
      category: "形声",
      semanticPart: "⻖",
      phoneticPart: "方",
      memo: "⻖（丘・かげ）の意味と、音を表す「方（ボウ）」を合わせた字",
      memoParts: [
        { text: "⻖", role: "semantic" },
        { text: "（丘・かげ）の意味と、音を表す「" },
        { text: "方", role: "phonetic" },
        { text: "（ボウ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" } // 7
      ]
    },
    {
      char: "貿",
      grade: 5,
      gyo: "は",
      sortKana: "ぼう",
      on: ["ボウ"],
      kun: [],
      category: "形声",
      semanticPart: "貝",
      phoneticPart: "卯",
      memo: "貝（お金）の意味と、音を表す「卯（ボウ）」を合わせた字",
      memoParts: [
        { text: "貝", role: "semantic" },
        { text: "（お金）の意味と、音を表す「" },
        { text: "卯", role: "phonetic" },
        { text: "（ボウ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "semantic" }, // 8
        { role: "semantic" }, // 9
        { role: "semantic" }, // 10
        { role: "semantic" }, // 11
        { role: "semantic" } // 12
      ]
    },
    {
      char: "暴",
      grade: 5,
      gyo: "あ",
      sortKana: "あばれる",
      on: ["ボウ","バク"],
      kun: ["あば・れる","あば・く"],
      category: "会意",
      memo: "日と米と両手を合わせ、米を日にさらす様子を表す字",
      memoParts: [
        { text: "日と米と両手を合わせ、米を日にさらす様子を表す字" }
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
      char: "脈",
      grade: 5,
      gyo: "ま",
      sortKana: "みゃく",
      on: ["ミャク"],
      kun: [],
      category: "形声",
      semanticPart: "月",
      phoneticPart: "𠂢",
      memo: "月（肉・からだ）の意味と、音を表す「𠂢（ミャク）」を合わせた字",
      memoParts: [
        { text: "月", role: "semantic" },
        { text: "（肉・からだ）の意味と、音を表す「" },
        { text: "𠂢", role: "phonetic" },
        { text: "（ミャク）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" } // 10
      ]
    },
    {
      char: "務",
      grade: 5,
      gyo: "た",
      sortKana: "つとめる",
      on: ["ム"],
      kun: ["つと・める","つと・まる"],
      category: "形声",
      semanticPart: "力",
      phoneticPart: "敄",
      memo: "力（力）の意味と、音を表す「敄（ム）」を合わせた字",
      memoParts: [
        { text: "力", role: "semantic" },
        { text: "（力）の意味と、音を表す「" },
        { text: "敄", role: "phonetic" },
        { text: "（ム）」を合わせた字" }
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
        { role: "phonetic" }, // 9
        { role: "semantic" }, // 10
        { role: "semantic" } // 11
      ]
    },
    {
      char: "夢",
      grade: 5,
      gyo: "や",
      sortKana: "ゆめ",
      on: ["ム"],
      kun: ["ゆめ"],
      category: "象形",
      memo: "寝台の上で人が寝ている様子をかたどった字",
      memoParts: [
        { text: "寝台の上で人が寝ている様子をかたどった字" }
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
      char: "迷",
      grade: 5,
      gyo: "ま",
      sortKana: "まよう",
      on: ["メイ"],
      kun: ["まよ・う"],
      category: "形声",
      semanticPart: "辶",
      phoneticPart: "米",
      memo: "辶（道を進む）の意味と、音を表す「米（メイ）」を合わせた字",
      memoParts: [
        { text: "辶", role: "semantic" },
        { text: "（道を進む）の意味と、音を表す「" },
        { text: "米", role: "phonetic" },
        { text: "（メイ）」を合わせた字" }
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
        { role: "semantic" } // 9
      ]
    },
    {
      char: "綿",
      grade: 5,
      gyo: "わ",
      sortKana: "わた",
      on: ["メン"],
      kun: ["わた"],
      category: "会意",
      memo: "糸と白い絹布（帛）を合わせ、長く続く綿を表す字",
      memoParts: [
        { text: "糸と白い絹布（帛）を合わせ、長く続く綿を表す字" }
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
        { role: "main" } // 14
      ]
    },
    {
      char: "輸",
      grade: 5,
      gyo: "や",
      sortKana: "ゆ",
      on: ["ユ","シュ"],
      kun: [],
      category: "形声",
      semanticPart: "車",
      phoneticPart: "俞",
      memo: "車（車）の意味と、音を表す「俞（ユ）」を合わせた字",
      memoParts: [
        { text: "車", role: "semantic" },
        { text: "（車）の意味と、音を表す「" },
        { text: "俞", role: "phonetic" },
        { text: "（ユ）」を合わせた字" }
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
        { role: "phonetic" } // 16
      ]
    },
    {
      char: "余",
      grade: 5,
      gyo: "あ",
      sortKana: "あまる",
      on: ["ヨ"],
      kun: ["あま・る","あま・り","あま・す"],
      category: "象形",
      memo: "屋根の下に柱を立てた形をかたどった字",
      memoParts: [
        { text: "屋根の下に柱を立てた形をかたどった字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" }, // 4
        { role: "main" }, // 5
        { role: "main" }, // 6
        { role: "main" } // 7
      ]
    },
    {
      char: "容",
      grade: 5,
      gyo: "あ",
      sortKana: "いれる",
      on: ["ヨウ"],
      kun: ["い・れる","かたち"],
      category: "形声",
      semanticPart: "宀",
      phoneticPart: "谷",
      memo: "宀（屋根）の意味と、音を表す「谷（ヨウ）」を合わせた字",
      memoParts: [
        { text: "宀", role: "semantic" },
        { text: "（屋根）の意味と、音を表す「" },
        { text: "谷", role: "phonetic" },
        { text: "（ヨウ）」を合わせた字" }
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
        { role: "phonetic" } // 10
      ]
    },
    {
      char: "略",
      grade: 5,
      gyo: "ら",
      sortKana: "りゃく",
      on: ["リャク"],
      kun: [],
      category: "形声",
      semanticPart: "田",
      phoneticPart: "各",
      memo: "田（田んぼ）の意味と、音を表す「各（リャク）」を合わせた字",
      memoParts: [
        { text: "田", role: "semantic" },
        { text: "（田んぼ）の意味と、音を表す「" },
        { text: "各", role: "phonetic" },
        { text: "（リャク）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" } // 11
      ]
    },
    {
      char: "留",
      grade: 5,
      gyo: "た",
      sortKana: "とめる",
      on: ["リュウ","ル"],
      kun: ["と・める","と・まる","とど・める"],
      category: "形声",
      semanticPart: "田",
      phoneticPart: "卯",
      memo: "田（田）の意味と、音を表す「卯（リュウ）」を合わせた字",
      memoParts: [
        { text: "田", role: "semantic" },
        { text: "（田）の意味と、音を表す「" },
        { text: "卯", role: "phonetic" },
        { text: "（リュウ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "semantic" }, // 8
        { role: "semantic" }, // 9
        { role: "semantic" } // 10
      ]
    },
    {
      char: "領",
      grade: 5,
      gyo: "ら",
      sortKana: "りょう",
      on: ["リョウ"],
      kun: [],
      category: "形声",
      semanticPart: "頁",
      phoneticPart: "令",
      memo: "頁（頭）の意味と、音を表す「令（レイ）」を合わせた字",
      memoParts: [
        { text: "頁", role: "semantic" },
        { text: "（頭）の意味と、音を表す「" },
        { text: "令", role: "phonetic" },
        { text: "（レイ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "semantic" }, // 8
        { role: "semantic" }, // 9
        { role: "semantic" }, // 10
        { role: "semantic" }, // 11
        { role: "semantic" }, // 12
        { role: "semantic" }, // 13
        { role: "semantic" } // 14
      ]
    },
    {
      char: "歴",
      grade: 5,
      gyo: "ら",
      sortKana: "れき",
      on: ["レキ","レッキ"],
      kun: [],
      category: "形声",
      semanticPart: "止",
      phoneticPart: "厤",
      memo: "止（足・歩み）の意味と、音を表す「厤（レキ）」を合わせた「歷」の略字",
      memoParts: [
        { text: "止", role: "semantic" },
        { text: "（足・歩み）の意味と、音を表す「" },
        { text: "厤", role: "phonetic" },
        { text: "（レキ）」を合わせた「歷」の略字" }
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
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "semantic" }, // 11
        { role: "semantic" }, // 12
        { role: "semantic" }, // 13
        { role: "semantic" } // 14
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
