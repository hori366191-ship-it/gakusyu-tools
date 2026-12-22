/* 漢字の成り立ち（app17）— 小学5年生 バッチ 2
 * 収録字（24字）: 幹・慣・眼・紀・基・寄・規・喜・技・義・逆・久・旧・救・居・許・境・均・禁・句・型・経・潔・件
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（形声文字の音符・意符）
  const componentOrigins = {
    "倝": "旗ざおを立てた形を表し、幹の意味や音を表す部品。",
    "貫": "貝と糸を通した形を表し、貫くことや慣の音を表す部品。",
    "目": "人の目の形を表し、目や見ることを表す部首（めへん）。",
    "艮": "大きな目を見開いて後ろをふり返る人の形。眼・限などの音を表す部品。",
    "糸": "より合わせた糸の形を表し、糸や布を表す部首（いとへん）。",
    "己": "曲がって伸びる形を表し、紀・記などの音を表す部品。",
    "土": "地面や土の固まりを表し、土や地面を表す部首（つちへん）。",
    "其": "籠や箕を表す形から、基・期などの音を表す部品。",
    "宀": "屋根の形を表し、家や建物を表す部首（うかんむり）。",
    "奇": "大と可を合わせた形で、寄・騎などの音を表す部品。",
    "夫": "大人が髪を簪でとめた形。規・扶などの音や意味を表す部品。",
    "見": "目の下に人のからだを置いた形で、見ることを表す部首。",
    "扌": "手を左に置いた形で、手や手の働きを表す部首（てへん）。",
    "支": "手に枝を持った形から、技・枝などの音を表す部品。",
    "羊": "角のまがった羊の頭を表し、羊や美・義などの意味を表す部品。",
    "我": "柄のついた刃物の形から、義・議などの音を表す部品。",
    "屰": "上下さかさまになった人を表し、逆の音を表す部品。",
    "攵": "手に棒を持って打つ形を表し、動作を表す部首（ぼくづくり）。",
    "求": "手で動きを求める形を表し、救・球などの音を表す部品。",
    "尸": "座った人のからだの形を表し、からだや屋根を表す部首（しかばね）。",
    "古": "古いことやかたいことを表し、居・故などの音を表す部品。",
    "言": "口からことばが出る形を表し、ことばを表す部首（ごんべん）。",
    "午": "杵を立てた形を表し、許などの音を表す部品。",
    "竟": "音と人を合わせ、曲が終わることを表す形。境の音を表す部品。",
    "匀": "まとまった形を表し、均の音を表す部品。",
    "示": "祭壇の形を表し、神や祭りを表す部首（しめすへん）。",
    "林": "木を二つ並べ、木がたくさんあることを表す字。禁の音を表す部品。",
    "口": "人の口の形を表し、口やことばを表す部首。",
    "丩": "二つの縄をからみ合わせた形を表し、句の音を表す古い部品。",
    "刑": "井と刀を合わせ、罪をこらしめることを表す形。型の音を表す部品。",
    "圣": "巠の略体で、経・軽などの音を表す部品。",
    "絜": "糸と切ることを合わせ、清く整えることを表す形。潔の音を表す部品。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "幹": {
      title: "なぜ「幹」はこの形・意味に？",
      sections: [
        { heading: "木の幹を表す「榦」の略字", body: "「幹」は「榦」の略字です。旗ざおを表す「倝（カン）」と、音を表す「干（カン）」を合わせ、木の中心となる幹を表します。" },
        { heading: "みき・中心となる部分", body: "木の幹の意味のほか、物事の中心となる大切な部分を意味し、「幹部」「語幹」「主幹」などの言葉に使われます。音読みは「カン」、訓読みは「みき」です。" }
      ]
    },
    "慣": {
      title: "なぜ「慣」はこの形・意味に？",
      sections: [
        { heading: "心と音の「貫」", body: "「慣」は、心を表す「忄」と、音を表す「貫（カン）」を合わせた形声文字です。同じことが繰り返されて心がそれに合う様子を表します。" },
        { heading: "なれる・習慣の意味と使い方", body: "何度も経験してなれること、またならわしを意味し、「習慣」「慣用」「慣れる」などの言葉に使われます。音読みは「カン」、訓読みは「なれる」「ならす」です。" }
      ]
    },
    "眼": {
      title: "なぜ「眼」はこの形・意味に？",
      sections: [
        { heading: "目と音の「艮」", body: "「眼」は、目を表す「目」と、音を表す「艮（ガン）」を合わせた形声文字です。目の玉や、ものを見る働きを表します。" },
        { heading: "め・見る力の意味と使い方", body: "めや、ものを見る力、また見分ける力を意味し、「眼科」「一眼」「着眼」などの言葉に使われます。音読みは「ガン」「ゲン」、訓読みは「め」「まなこ」です。" }
      ]
    },
    "紀": {
      title: "なぜ「紀」はこの形・意味に？",
      sections: [
        { heading: "糸と音の「己」", body: "「紀」は、糸を表す「糸」と、音を表す「己（キ）」を合わせた形声文字です。もとは糸のもつれを整えることを表しました。" },
        { heading: "きまり・記録の意味と使い方", body: "物事のすじみちやきまり、また時の流れにしたがって書きとめた記録を意味し、「紀元」「世紀」「紀要」などの言葉に使われます。音読みは「キ」です。" }
      ]
    },
    "基": {
      title: "なぜ「基」はこの形・意味に？",
      sections: [
        { heading: "土台を表す「土」と音の「其」", body: "「基」は、土台を表す「土」と、音を表す「其（キ）」を合わせた形声文字です。もとは建物の土台や、物の下に置く台を表しました。" },
        { heading: "もと・大もとの意味と使い方", body: "物事の土台となるもの、おおもとを意味し、「基本」「基礎」「基地」などの言葉に使われます。音読みは「キ」、訓読みは「もと」「もとい」です。" }
      ]
    },
    "寄": {
      title: "なぜ「寄」はこの形・意味に？",
      sections: [
        { heading: "屋根と音の「奇」", body: "「寄」は、屋根を表す「宀」と、音を表す「奇（キ）」を合わせた形声文字です。屋根の下に身を寄せる様子を表します。" },
        { heading: "よる・集める意味と使い方", body: "ある場所や人に近づくこと、また集めることを意味し、「寄付」「寄宿」「近寄る」などの言葉に使われます。音読みは「キ」、訓読みは「よる」「よせる」です。" }
      ]
    },
    "規": {
      title: "なぜ「規」はこの形・意味に？",
      sections: [
        { heading: "文房具の定規を表す「夫」と音の「見」", body: "「規」は、コンパスや定規を表す「夫」と、音を表す「見（キ）」を合わせた形声文字です。線や形を正しく測る道具を表しました。" },
        { heading: "きまり・のり・はかる意味", body: "ものさしや決まり、また正しくすることを意味し、「規則」「規模」「定規」などの言葉に使われます。音読みは「キ」です。" }
      ]
    },
    "喜": {
      title: "なぜ「喜」はこの形・意味に？",
      sections: [
        { heading: "太鼓と口の形", body: "「喜」は、太鼓を表す「壴」と、口を表す「口」を合わせた指事の考えで生まれた字です。太鼓を打って喜びを表す様子を表します。" },
        { heading: "よろこぶ意味と使い方", body: "うれしく思うこと、楽しい気持ちを意味し、「喜び」「歓喜」「喜劇」などの言葉に使われます。音読みは「キ」、訓読みは「よろこぶ」「よろこばす」です。" }
      ]
    },
    "技": {
      title: "なぜ「技」はこの形・意味に？",
      sections: [
        { heading: "手と音の「支」", body: "「技」は、手を表す「扌」と、音を表す「支（ギ）」を合わせた形声文字です。手を使って何かをするうまわざを表します。" },
        { heading: "わざ・腕前の意味と使い方", body: "物を作ったり運動したりするときの腕前や工夫を意味し、「技術」「競技」「特技」などの言葉に使われます。音読みは「ギ」、訓読みは「わざ」です。" }
      ]
    },
    "義": {
      title: "なぜ「義」はこの形・意味に？",
      sections: [
        { heading: "羊と音の「我」", body: "「義」は、神にささげる羊を表す「羊」と、音を表す「我（ギ）」を合わせた形声文字です。人としての正しい行いを表すようになりました。" },
        { heading: "正しい道・意味の使い方", body: "人として守るべき正しい道、またことばの意味を意味し、「正義」「道義」「意義」などの言葉に使われます。音読みは「ギ」です。" }
      ]
    },
    "逆": {
      title: "なぜ「逆」はこの形・意味に？",
      sections: [
        { heading: "道を行く「辶」と音の「屰」", body: "「逆」は、道を進むことを表す「辶」と、音を表す「屰（ギャク）」を合わせた形声文字です。人と向かい合って進む様子から、さからう意味になりました。" },
        { heading: "さからう・反対の意味と使い方", body: "流れや人の考えにさからうこと、反対であることを意味し、「逆転」「逆説」「反逆」などの言葉に使われます。音読みは「ギャク」、訓読みは「さからう」です。" }
      ]
    },
    "久": {
      title: "なぜ「久」はこの形・意味に？",
      sections: [
        { heading: "長く支えて続く形", body: "「久」は、人の足もとに支えをあてて長く立つ様子をかたどった象形文字です。そこから時間が長く続くことを表すようになりました。" },
        { heading: "ひさしい・長い時間の使い方", body: "時間が長く経っていること、いつまでも変わらないことを意味し、「久遠」「永久」「久しぶり」などの言葉に使われます。音読みは「キュウ」、訓読みは「ひさしい」です。" }
      ]
    },
    "旧": {
      title: "なぜ「旧」はこの形・意味に？",
      sections: [
        { heading: "「舊」の略字と臼の形", body: "「旧」は「舊」の略字で、その形は「臼」の行書体から生まれました。もとの「舊」は、ふくろうを表す「雈」と、音を表す「臼（キュウ）」を合わせた形声文字です。" },
        { heading: "ふるい・以前の意味と使い方", body: "昔からあること、以前のことを意味し、「旧式」「旧友」「復旧」などの言葉に使われます。音読みは「キュウ」、訓読みは「ふるい」「もと」です。" }
      ]
    },
    "救": {
      title: "なぜ「救」はこの形・意味に？",
      sections: [
        { heading: "働きを表す「攵」と音の「求」", body: "「救」は、手を使って働きかけることを表す「攵」と、音を表す「求（キュウ）」を合わせた形声文字です。助け出す働きを表します。" },
        { heading: "すくう・助ける意味と使い方", body: "危ないところから助けること、また助けることを意味し、「救助」「救急」「救命」などの言葉に使われます。音読みは「キュウ」、訓読みは「すくう」です。" }
      ]
    },
    "居": {
      title: "なぜ「居」はこの形・意味に？",
      sections: [
        { heading: "からだを表す「尸」と音の「古」", body: "「居」は、人のからだを表す「尸」と、音を表す「古（キョ）」を合わせた形声文字です。からだを落ち着けて座る様子を表します。" },
        { heading: "いる・住む意味と使い方", body: "ある場所にいること、また住むことを意味し、「居住」「居間」「同居」などの言葉に使われます。音読みは「キョ」、訓読みは「いる」です。" }
      ]
    },
    "許": {
      title: "なぜ「許」はこの形・意味に？",
      sections: [
        { heading: "ことばを表す「言」と音の「午」", body: "「許」は、ことばを表す「言」と、音を表す「午（キョ）」を合わせた形声文字です。ことばで認めることを表します。" },
        { heading: "ゆるす・認める意味と使い方", body: "してよいと認めること、また大目に見ることを意味し、「許可」「許容」「免許」などの言葉に使われます。音読みは「キョ」、訓読みは「ゆるす」です。" }
      ]
    },
    "境": {
      title: "なぜ「境」はこの形・意味に？",
      sections: [
        { heading: "土と音の「竟」", body: "「境」は、土を表す「土」と、音を表す「竟（キョウ）」を合わせた形声文字です。土地と土地の区切りを表します。" },
        { heading: "さかい・場面の意味と使い方", body: "土地のさかい目、また心や時の区切りを意味し、「境界」「環境」「心境」などの言葉に使われます。音読みは「キョウ」、訓読みは「さかい」です。" }
      ]
    },
    "均": {
      title: "なぜ「均」はこの形・意味に？",
      sections: [
        { heading: "土と音の「匀」", body: "「均」は、土を表す「土」と、音を表す「匀（キン）」を合わせた形声文字です。土を平らにならすことを表しました。" },
        { heading: "ならす・ひとしい意味と使い方", body: "平らにすること、かたよりなくひとしいことを意味し、「均等」「平均」「均一」などの言葉に使われます。音読みは「キン」、訓読みは「ならす」です。" }
      ]
    },
    "禁": {
      title: "なぜ「禁」はこの形・意味に？",
      sections: [
        { heading: "祭壇を表す「示」と音の「林」", body: "「禁」は、祭壇を表す「示」と、音を表す「林（キン）」を合わせた形声文字です。神聖な場所に入るのをとどめることを表しました。" },
        { heading: "とどめる・禁止の意味と使い方", body: "してはいけないととどめること、またその決まりを意味し、「禁止」「禁煙」「解禁」などの言葉に使われます。音読みは「キン」です。" }
      ]
    },
    "句": {
      title: "なぜ「句」はこの形・意味に？",
      sections: [
        { heading: "ことばを表す「口」と音の「丩」", body: "「句」は、ことばを表す「口」と、音を表す「丩（ク）」を合わせた形声文字です。今の形では「丩」が「勹」の形に変わっています。" },
        { heading: "文の区切りの意味と使い方", body: "文章や詩の区切り、また短いことばを意味し、「句読点」「文句」「俳句」などの言葉に使われます。音読みは「ク」です。" }
      ]
    },
    "型": {
      title: "なぜ「型」はこの形・意味に？",
      sections: [
        { heading: "土と音の「刑」", body: "「型」は、土を表す「土」と、音を表す「刑（ケイ）」を合わせた形声文字です。土で作った鋳物の枠を表しました。" },
        { heading: "かた・形の決まった型", body: "物を作るときの枠や手本、また同じ形に分けられる組を意味し、「型紙」「典型的」「血液型」などの言葉に使われます。音読みは「ケイ」、訓読みは「かた」です。" }
      ]
    },
    "経": {
      title: "なぜ「経」はこの形・意味に？",
      sections: [
        { heading: "糸と音の「圣」", body: "「経」は「經」の略字です。糸を表す「糸」と、音を表す「圣（ケイ）」を合わせた形声文字で、もとは織機のたて糸を表しました。" },
        { heading: "へる・通り過ぎる意味と使い方", body: "時がへること、また物事を学び通すことを意味し、「経過」「経験」「経済」などの言葉に使われます。音読みは「ケイ」「キョウ」、訓読みは「へる」「たつ」です。" }
      ]
    },
    "潔": {
      title: "なぜ「潔」はこの形・意味に？",
      sections: [
        { heading: "水と音の「絜」", body: "「潔」は、水を表す「氵」と、音を表す「絜（ケツ）」を合わせた形声文字です。水で洗ってきれいにすることを表します。" },
        { heading: "きよい・いさぎよい意味と使い方", body: "よごれがなくきれいなこと、また心が清くいさぎよいことを意味し、「清潔」「潔白」「簡潔」などの言葉に使われます。音読みは「ケツ」、訓読みは「いさぎよい」です。" }
      ]
    },
    "件": {
      title: "なぜ「件」はこの形・意味に？",
      sections: [
        { heading: "人と牛の組み合わせ", body: "「件」は、人を表す「亻」と、牛を表す「牛」を合わせた会意文字です。もとは牛を分けて数えることを表し、のちに物事を一つずつ数える意味になりました。" },
        { heading: "事柄・数えることばの使い方", body: "事柄や、物事を数えるときのまとまりを意味し、「件数」「事件」「用件」などの言葉に使われます。音読みは「ケン」です。" }
      ]
    }
  };

  // 24字の登録データ（軽量 v1 メタデータ。s2 は末尾の Core.withKvgModern で付与）
  const items = [
    {
      char: "幹",
      grade: 5,
      gyo: "ま",
      sortKana: "みき",
      on: ["カン"],
      kun: ["みき"],
      category: "形声",
      semanticPart: "倝",
      phoneticPart: "干",
      memo: "倝（旗ざお）の意味と、音を表す「干（カン）」を合わせた字",
      memoParts: [
        { text: "倝", role: "semantic" },
        { text: "（旗ざお）の意味と、音を表す「" },
        { text: "干", role: "phonetic" },
        { text: "（カン）」を合わせた字" }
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
        { role: "semantic" }, // 9
        { role: "semantic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" } // 13
      ]
    },
    {
      char: "慣",
      grade: 5,
      gyo: "な",
      sortKana: "なれる",
      on: ["カン"],
      kun: ["な・れる","な・らす"],
      category: "形声",
      semanticPart: "忄",
      phoneticPart: "貫",
      memo: "忄（心）の意味と、音を表す「貫（カン）」を合わせた字",
      memoParts: [
        { text: "忄", role: "semantic" },
        { text: "（心）の意味と、音を表す「" },
        { text: "貫", role: "phonetic" },
        { text: "（カン）」を合わせた字" }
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
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" } // 14
      ]
    },
    {
      char: "眼",
      grade: 5,
      gyo: "ま",
      sortKana: "め",
      on: ["ガン","ゲン"],
      kun: ["め","まなこ"],
      category: "形声",
      semanticPart: "目",
      phoneticPart: "艮",
      memo: "目（目）の意味と、音を表す「艮（ガン）」を合わせた字",
      memoParts: [
        { text: "目", role: "semantic" },
        { text: "（目）の意味と、音を表す「" },
        { text: "艮", role: "phonetic" },
        { text: "（ガン）」を合わせた字" }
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
      char: "紀",
      grade: 5,
      gyo: "か",
      sortKana: "き",
      on: ["キ"],
      kun: [],
      category: "形声",
      semanticPart: "糸",
      phoneticPart: "己",
      memo: "糸（糸）の意味と、音を表す「己（キ）」を合わせた字",
      memoParts: [
        { text: "糸", role: "semantic" },
        { text: "（糸）の意味と、音を表す「" },
        { text: "己", role: "phonetic" },
        { text: "（キ）」を合わせた字" }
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
        { role: "phonetic" } // 9
      ]
    },
    {
      char: "基",
      grade: 5,
      gyo: "ま",
      sortKana: "もと",
      on: ["キ"],
      kun: ["もと","もとい"],
      category: "形声",
      semanticPart: "土",
      phoneticPart: "其",
      memo: "土（土台）の意味と、音を表す「其（キ）」を合わせた字",
      memoParts: [
        { text: "土", role: "semantic" },
        { text: "（土台）の意味と、音を表す「" },
        { text: "其", role: "phonetic" },
        { text: "（キ）」を合わせた字" }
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
        { role: "semantic" } // 11
      ]
    },
    {
      char: "寄",
      grade: 5,
      gyo: "や",
      sortKana: "よる",
      on: ["キ"],
      kun: ["よ・る","よ・せる"],
      category: "形声",
      semanticPart: "宀",
      phoneticPart: "奇",
      memo: "宀（屋根）の意味と、音を表す「奇（キ）」を合わせた字",
      memoParts: [
        { text: "宀", role: "semantic" },
        { text: "（屋根）の意味と、音を表す「" },
        { text: "奇", role: "phonetic" },
        { text: "（キ）」を合わせた字" }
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
      char: "規",
      grade: 5,
      gyo: "か",
      sortKana: "き",
      on: ["キ"],
      kun: [],
      category: "形声",
      semanticPart: "夫",
      phoneticPart: "見",
      memo: "夫（定規）の意味と、音を表す「見（キ）」を合わせた字",
      memoParts: [
        { text: "夫", role: "semantic" },
        { text: "（定規）の意味と、音を表す「" },
        { text: "見", role: "phonetic" },
        { text: "（キ）」を合わせた字" }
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
        { role: "phonetic" }, // 10
        { role: "phonetic" } // 11
      ]
    },
    {
      char: "喜",
      grade: 5,
      gyo: "や",
      sortKana: "よろこぶ",
      on: ["キ"],
      kun: ["よろこ・ぶ","よろこ・ばす"],
      category: "指事",
      memo: "太鼓（壴）と口を合わせ、喜んで歌う様子を表す字",
      memoParts: [
        { text: "太鼓（壴）と口を合わせ、喜んで歌う様子を表す字" }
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
      char: "技",
      grade: 5,
      gyo: "わ",
      sortKana: "わざ",
      on: ["ギ"],
      kun: ["わざ"],
      category: "形声",
      semanticPart: "扌",
      phoneticPart: "支",
      memo: "扌（手）の意味と、音を表す「支（ギ）」を合わせた字",
      memoParts: [
        { text: "扌", role: "semantic" },
        { text: "（手）の意味と、音を表す「" },
        { text: "支", role: "phonetic" },
        { text: "（ギ）」を合わせた字" }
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
      char: "義",
      grade: 5,
      gyo: "か",
      sortKana: "ぎ",
      on: ["ギ"],
      kun: [],
      category: "形声",
      semanticPart: "羊",
      phoneticPart: "我",
      memo: "羊（いけにえの羊）の意味と、音を表す「我（ギ）」を合わせた字",
      memoParts: [
        { text: "羊", role: "semantic" },
        { text: "（いけにえの羊）の意味と、音を表す「" },
        { text: "我", role: "phonetic" },
        { text: "（ギ）」を合わせた字" }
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
        { role: "phonetic" } // 13
      ]
    },
    {
      char: "逆",
      grade: 5,
      gyo: "さ",
      sortKana: "さからう",
      on: ["ギャク"],
      kun: ["さか・らう","さか","さか・さ"],
      category: "形声",
      semanticPart: "辶",
      phoneticPart: "屰",
      memo: "辶（道を行く）の意味と、音を表す「屰（ギャク）」を合わせた字",
      memoParts: [
        { text: "辶", role: "semantic" },
        { text: "（道を行く）の意味と、音を表す「" },
        { text: "屰", role: "phonetic" },
        { text: "（ギャク）」を合わせた字" }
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
      char: "久",
      grade: 5,
      gyo: "は",
      sortKana: "ひさしい",
      on: ["キュウ","ク"],
      kun: ["ひさ・しい"],
      category: "象形",
      memo: "人の足もとに支えをあて、長く続く様子を表した字",
      memoParts: [
        { text: "人の足もとに支えをあて、長く続く様子を表した字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" } // 3
      ]
    },
    {
      char: "旧",
      grade: 5,
      gyo: "は",
      sortKana: "ふるい",
      on: ["キュウ"],
      kun: ["ふる・い","もと"],
      category: "象形",
      memo: "「臼」の行書体から生まれた「舊」の略字",
      memoParts: [
        { text: "「臼」の行書体から生まれた「舊」の略字" }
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
      char: "救",
      grade: 5,
      gyo: "さ",
      sortKana: "すくう",
      on: ["キュウ"],
      kun: ["すく・う"],
      category: "形声",
      semanticPart: "攵",
      phoneticPart: "求",
      memo: "攵（手で打つ働き）の意味と、音を表す「求（キュウ）」を合わせた字",
      memoParts: [
        { text: "攵", role: "semantic" },
        { text: "（手で打つ働き）の意味と、音を表す「" },
        { text: "求", role: "phonetic" },
        { text: "（キュウ）」を合わせた字" }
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
        { role: "semantic" }, // 10
        { role: "semantic" } // 11
      ]
    },
    {
      char: "居",
      grade: 5,
      gyo: "あ",
      sortKana: "いる",
      on: ["キョ"],
      kun: ["い・る"],
      category: "形声",
      semanticPart: "尸",
      phoneticPart: "古",
      memo: "尸（人のからだ）の意味と、音を表す「古（キョ）」を合わせた字",
      memoParts: [
        { text: "尸", role: "semantic" },
        { text: "（人のからだ）の意味と、音を表す「" },
        { text: "古", role: "phonetic" },
        { text: "（キョ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" } // 8
      ]
    },
    {
      char: "許",
      grade: 5,
      gyo: "や",
      sortKana: "ゆるす",
      on: ["キョ"],
      kun: ["ゆる・す"],
      category: "形声",
      semanticPart: "言",
      phoneticPart: "午",
      memo: "言（ことば）の意味と、音を表す「午（キョ）」を合わせた字",
      memoParts: [
        { text: "言", role: "semantic" },
        { text: "（ことば）の意味と、音を表す「" },
        { text: "午", role: "phonetic" },
        { text: "（キョ）」を合わせた字" }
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
        { role: "phonetic" } // 11
      ]
    },
    {
      char: "境",
      grade: 5,
      gyo: "さ",
      sortKana: "さかい",
      on: ["キョウ","ケイ"],
      kun: ["さかい"],
      category: "形声",
      semanticPart: "土",
      phoneticPart: "竟",
      memo: "土（土）の意味と、音を表す「竟（キョウ）」を合わせた字",
      memoParts: [
        { text: "土", role: "semantic" },
        { text: "（土）の意味と、音を表す「" },
        { text: "竟", role: "phonetic" },
        { text: "（キョウ）」を合わせた字" }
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
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" } // 14
      ]
    },
    {
      char: "均",
      grade: 5,
      gyo: "な",
      sortKana: "ならす",
      on: ["キン"],
      kun: ["なら・す"],
      category: "形声",
      semanticPart: "土",
      phoneticPart: "匀",
      memo: "土（土）の意味と、音を表す「匀（キン）」を合わせた字",
      memoParts: [
        { text: "土", role: "semantic" },
        { text: "（土）の意味と、音を表す「" },
        { text: "匀", role: "phonetic" },
        { text: "（キン）」を合わせた字" }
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
      char: "禁",
      grade: 5,
      gyo: "か",
      sortKana: "きん",
      on: ["キン"],
      kun: [],
      category: "形声",
      semanticPart: "示",
      phoneticPart: "林",
      memo: "示（祭壇）の意味と、音を表す「林（キン）」を合わせた字",
      memoParts: [
        { text: "示", role: "semantic" },
        { text: "（祭壇）の意味と、音を表す「" },
        { text: "林", role: "phonetic" },
        { text: "（キン）」を合わせた字" }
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
        { role: "semantic" } // 13
      ]
    },
    {
      char: "句",
      grade: 5,
      gyo: "か",
      sortKana: "く",
      on: ["ク"],
      kun: [],
      category: "形声",
      semanticPart: "口",
      phoneticPart: "丩",
      memo: "口（ことば）の意味と、音を表す「丩（ク）」を合わせた字",
      memoParts: [
        { text: "口", role: "semantic" },
        { text: "（ことば）の意味と、音を表す「" },
        { text: "丩", role: "phonetic" },
        { text: "（ク）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" } // 5
      ]
    },
    {
      char: "型",
      grade: 5,
      gyo: "か",
      sortKana: "かた",
      on: ["ケイ"],
      kun: ["かた"],
      category: "形声",
      semanticPart: "土",
      phoneticPart: "刑",
      memo: "土（土）の意味と、音を表す「刑（ケイ）」を合わせた字",
      memoParts: [
        { text: "土", role: "semantic" },
        { text: "（土）の意味と、音を表す「" },
        { text: "刑", role: "phonetic" },
        { text: "（ケイ）」を合わせた字" }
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
      char: "経",
      grade: 5,
      gyo: "は",
      sortKana: "へる",
      on: ["ケイ","キョウ"],
      kun: ["へ・る","た・つ"],
      category: "形声",
      semanticPart: "糸",
      phoneticPart: "圣",
      memo: "糸（糸）の意味と、音を表す「圣（ケイ）」を合わせた「經」の略字",
      memoParts: [
        { text: "糸", role: "semantic" },
        { text: "（糸）の意味と、音を表す「" },
        { text: "圣", role: "phonetic" },
        { text: "（ケイ）」を合わせた「經」の略字" }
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
        { role: "phonetic" } // 11
      ]
    },
    {
      char: "潔",
      grade: 5,
      gyo: "あ",
      sortKana: "いさぎよい",
      on: ["ケツ"],
      kun: ["いさぎよ・い"],
      category: "形声",
      semanticPart: "氵",
      phoneticPart: "絜",
      memo: "氵（水）の意味と、音を表す「絜（ケツ）」を合わせた字",
      memoParts: [
        { text: "氵", role: "semantic" },
        { text: "（水）の意味と、音を表す「" },
        { text: "絜", role: "phonetic" },
        { text: "（ケツ）」を合わせた字" }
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
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" }, // 14
        { role: "phonetic" } // 15
      ]
    },
    {
      char: "件",
      grade: 5,
      gyo: "か",
      sortKana: "けん",
      on: ["ケン"],
      kun: [],
      category: "会意",
      memo: "人（亻）と牛を合わせ、物事を分けて数えることを表す字",
      memoParts: [
        { text: "人（亻）と牛を合わせ、物事を分けて数えることを表す字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" }, // 4
        { role: "main" }, // 5
        { role: "main" } // 6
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
