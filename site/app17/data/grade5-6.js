/* 漢字の成り立ち（app17）— 小学5年生 バッチ 6
 * 収録字（24字）: 絶・祖・素・総・造・像・増・則・測・属・率・損・貸・態・団・断・築・貯・張・停・提・程・適・統
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（形声文字の音符・意符）
  const componentOrigins = {
    "忩": "急ぐ心を表す形から生まれ、総の音を表す部品。",
    "告": "牛と口を合わせ、神に告げることを表す字。造の音を表す部品。",
    "象": "長い鼻の象の形を表し、像の音を表す部品。",
    "曽": "せいろの形から生まれ、増の音を表す部品。",
    "則": "鼎と刀を合わせ、手本や決まりを表す字。測の音を表す部品。",
    "蜀": "虫と目の形を合わせた形から生まれ、属・独の音を表す部品。",
    "員": "丸い口（○）の下に三本足の丸い器（鼎→のち貝）を置いた形。まるい形を表し、円（圓）・員・損などの音を表す部品。",
    "代": "人と弋を合わせ、入れかわることを表す字。貸の音を表す部品。",
    "能": "熊に似た動物の形を表し、態の音を表す部品。",
    "專": "手で回す形から生まれ、団（團）の音を表す古い部品。",
    "筑": "竹と手を合わせ、竹で作る楽器を表す字。築の音を表す部品。",
    "宁": "屋根の下に物を置く形から生まれ、貯の音を表す部品。",
    "弓": "弓の形を表し、弓や張ることを表す部首（ゆみへん）。",
    "長": "長い髪の老人の形を表し、長いことを表す字。張の音を表す部品。",
    "亭": "高い建物を表す形から生まれ、停の音を表す部品。",
    "是": "日と正を合わせ、正しいことを表す字。提の音を表す部品。",
    "呈": "口と壬を合わせ、差し出すことを表す字。程の音を表す部品。",
    "啇": "木の幹や滴を表す形から生まれ、適の音を表す部品。",
    "充": "頭を高く上げる人を表す形から生まれ、統の音を表す部品。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "絶": {
      title: "なぜ「絶」はこの形・意味に？",
      sections: [
        { heading: "糸を刀で断つ形（旧字『絕』）", body: "「絶」は旧字『絕』から整えられた字で、糸を表す「糸」、刀を表す「刀」、人の姿を表す「色」の部分を合わせた会意文字です。糸を刀で断ち切る様子を表します。" },
        { heading: "たえる・たつ・きわまる意味と使い方", body: "つながりが切れること、またこの上ないほどであることを意味し、「絶える」「絶対」「絶景」などの言葉に使われます。音読みは「ゼツ」、訓読みは「たえる」「たつ」です。" }
      ]
    },
    "祖": {
      title: "なぜ「祖」はこの形・意味に？",
      sections: [
        { heading: "祭壇と音の「且」", body: "「祖」は、神をまつる祭壇を表す「礻」と、音を表す「且（ソ）」を合わせた形声文字です。もとは先祖をまつることを表しました。" },
        { heading: "先祖・はじまりの意味と使い方", body: "家系のもととなる先祖や、ある物事を始めた人を意味し、「先祖」「祖先」「開祖」などの言葉に使われます。音読みは「ソ」です。" }
      ]
    },
    "素": {
      title: "なぜ「素」はこの形・意味に？",
      sections: [
        { heading: "白い糸と手の形", body: "「素」は、白く清らかな糸を表す形と、糸を手で整える形を合わせた会意文字です。もとは何も手を加えていない白い糸を表しました。" },
        { heading: "もと・かざらない意味と使い方", body: "色や飾りをつけないこと、また物事のもとになるものを意味し、「素材」「素直」「元素」などの言葉に使われます。音読みは「ソ」「ス」、訓読みは「もと」です。" }
      ]
    },
    "総": {
      title: "なぜ「総」はこの形・意味に？",
      sections: [
        { heading: "糸と音の「忩」", body: "「総」は「總」の略字です。糸を表す「糸」と、音を表す「忩（ソウ）」を合わせた形声文字で、糸を一つにまとめることを表します。" },
        { heading: "すべて・まとめる意味と使い方", body: "全部まとめての意味や、全体をとりまとめることを意味し、「総合」「総数」「総理」などの言葉に使われます。音読みは「ソウ」、訓読みは「すべて」です。" }
      ]
    },
    "造": {
      title: "なぜ「造」はこの形・意味に？",
      sections: [
        { heading: "道を進む「辶」と音の「告」", body: "「造」は、道を進むことを表す「辶」と、音を表す「告（ゾウ）」を合わせた形声文字です。もとはある所に至ることを表しました。" },
        { heading: "つくる・作る意味と使い方", body: "材料を組み合わせて新しい物を作ることを意味し、「製造」「建造」「創造」などの言葉に使われます。音読みは「ゾウ」、訓読みは「つくる」です。" }
      ]
    },
    "像": {
      title: "なぜ「像」はこの形・意味に？",
      sections: [
        { heading: "人と音の「象」", body: "「像」は、人を表す「亻」と、音を表す「象（ゾウ）」を合わせた形声文字です。人の姿や物の形を写したものを表します。" },
        { heading: "かたち・姿の意味と使い方", body: "人や物の姿を写した絵や彫刻、また似たものを意味し、「映像」「肖像」「画像」などの言葉に使われます。音読みは「ゾウ」です。" }
      ]
    },
    "増": {
      title: "なぜ「増」はこの形・意味に？",
      sections: [
        { heading: "土と音の「曽」（旧字『增』）", body: "「増」は旧字『增』から整えられた字で、土を表す「土」と、音を表す「曽（ゾウ）」を合わせた形声文字です。もとは土を盛り上げて高くすることを表しました。" },
        { heading: "ふえる・ふやす意味と使い方", body: "数や量が多くなること、また多くすることを意味し、「増加」「増大」「増量」などの言葉に使われます。音読みは「ゾウ」、訓読みは「ふえる」「ふやす」「ます」です。" }
      ]
    },
    "則": {
      title: "なぜ「則」はこの形・意味に？",
      sections: [
        { heading: "鼎と刀の形", body: "「則」は、青銅の器である鼎を表す「貝」の部分と、刀を表す「刂」を合わせた会意文字です。刀で器の鋳型を作る様子から、手本や決まりを表しました。" },
        { heading: "きまり・手本の意味と使い方", body: "守るべき決まりや手本を意味し、「規則」「原則」「法則」などの言葉に使われます。音読みは「ソク」、訓読みは「のっとる」です。" }
      ]
    },
    "測": {
      title: "なぜ「測」はこの形・意味に？",
      sections: [
        { heading: "水と音の「則」", body: "「測」は、水を表す「氵」と、音を表す「則（ソク）」を合わせた形声文字です。水の深さをはかることを表します。" },
        { heading: "はかる・おしはかる意味と使い方", body: "長さや深さをはかること、また前もって考えをめぐらすことを意味し、「測定」「観測」「予測」などの言葉に使われます。音読みは「ソク」、訓読みは「はかる」です。" }
      ]
    },
    "属": {
      title: "なぜ「属」はこの形・意味に？",
      sections: [
        { heading: "からだと音の「蜀」", body: "「属」は「屬」の略字です。からだを表す「尸」と、音を表す「蜀（ゾク）」を合わせた形声文字で、つながり従うことを表します。" },
        { heading: "つく・なかまの意味と使い方", body: "あるものの仲間に入ること、また付属することを意味し、「所属」「属する」「金属」などの言葉に使われます。音読みは「ゾク」です。" }
      ]
    },
    "率": {
      title: "なぜ「率」はこの形・意味に？",
      sections: [
        { heading: "大きな縄の形", body: "「率」は、長い縄をかたどった象形文字です。のちに飾りの点が加わり、今の形になりました。もとは縄を表し、のちに人を引き連れる意味になりました。" },
        { heading: "ひきいる・わりあいの意味と使い方", body: "先頭に立って人をまとめること、また割合を意味し、「率いる」「率先」「確率」などの言葉に使われます。音読みは「ソツ」「リツ」、訓読みは「ひきいる」です。" }
      ]
    },
    "損": {
      title: "なぜ「損」はこの形・意味に？",
      sections: [
        { heading: "手と音の「員」", body: "「損」は、手を表す「扌」と、音を表す「員（ソン）」を合わせた形声文字です。手で物を減らしたり、そこなったりすることを表します。" },
        { heading: "そこなう・へる意味と使い方", body: "物や体をわるくすること、また減らして失うことを意味し、「損失」「損害」「破損」などの言葉に使われます。音読みは「ソン」、訓読みは「そこなう」「そこねる」です。" }
      ]
    },
    "貸": {
      title: "なぜ「貸」はこの形・意味に？",
      sections: [
        { heading: "お金を表す「貝」と音の「代」", body: "「貸」は、お金を表す「貝」と、音を表す「代（タイ）」を合わせた形声文字です。自分のものを相手に渡して借りさせることを表します。" },
        { heading: "かす・貸し借りの意味と使い方", body: "あとで返してもらう約束で、お金や物を相手に渡すことを意味し、「貸し出し」「賃貸」「貸借」などの言葉に使われます。音読みは「タイ」、訓読みは「かす」「かりる」です。" }
      ]
    },
    "態": {
      title: "なぜ「態」はこの形・意味に？",
      sections: [
        { heading: "心と音の「能」", body: "「態」は、心を表す「心」と、音を表す「能（タイ）」を合わせた形声文字です。心が外に表れた様子を表します。" },
        { heading: "さま・ありさまの意味と使い方", body: "人のふるまいや物事のようす、ありさまを意味し、「態度」「状態」「実態」などの言葉に使われます。音読みは「タイ」です。" }
      ]
    },
    "団": {
      title: "なぜ「団」はこの形・意味に？",
      sections: [
        { heading: "囲いと音の「專」", body: "「団」は「團」の略字です。囲いを表す「囗」と、音を表す「專（ダン）」を合わせた形声文字で、今の形では「專」が「寸」に略されています。" },
        { heading: "かたまり・集まりの意味と使い方", body: "丸くまとまったものや、人の集まりを意味し、「団体」「集団」「布団」などの言葉に使われます。音読みは「ダン」「トン」、訓読みは「かたまり」です。" }
      ]
    },
    "断": {
      title: "なぜ「断」はこの形・意味に？",
      sections: [
        { heading: "糸と斧の形", body: "「断」は「斷」の略字です。糸を刀で断ち切る形と、斧を表す「斤」を合わせた会意文字で、つながりを切り離すことを表します。" },
        { heading: "たつ・ことわる意味と使い方", body: "つながりを絶つこと、またはっきりと断ることを意味し、「切断」「判断」「断る」などの言葉に使われます。音読みは「ダン」、訓読みは「たつ」「ことわる」です。" }
      ]
    },
    "築": {
      title: "なぜ「築」はこの形・意味に？",
      sections: [
        { heading: "木と音の「筑」", body: "「築」は、木を表す「木」と、音を表す「筑（チク）」を合わせた形声文字です。もとは木や土で建物を組み立てることを表しました。" },
        { heading: "きずく・建てる意味と使い方", body: "土や石を固めて建物や城を作ることを意味し、「建築」「築く」「構築」などの言葉に使われます。音読みは「チク」、訓読みは「きずく」です。" }
      ]
    },
    "貯": {
      title: "なぜ「貯」はこの形・意味に？",
      sections: [
        { heading: "たからの「貝」と音の「宁」", body: "「貯」は、たからを表す「貝」と、音を表す「宁（チョ）」を合わせた形声文字です。物をためて置くことを表します。" },
        { heading: "たくわえる・ためる意味と使い方", body: "金や物をあとで使うためにためておくことを意味し、「貯金」「貯蔵」「貯蓄」などの言葉に使われます。音読みは「チョ」、訓読みは「たくわえる」です。" }
      ]
    },
    "張": {
      title: "なぜ「張」はこの形・意味に？",
      sections: [
        { heading: "弓と音の「長」", body: "「張」は、弓を表す「弓」と、音を表す「長（チョウ）」を合わせた形声文字です。弓の弦をぴんと張ることを表します。" },
        { heading: "はる・広げる意味と使い方", body: "物をぴんと張ること、また広げて置くことを意味し、「張り切る」「緊張」「出張」などの言葉に使われます。音読みは「チョウ」、訓読みは「はる」です。" }
      ]
    },
    "停": {
      title: "なぜ「停」はこの形・意味に？",
      sections: [
        { heading: "人と音の「亭」", body: "「停」は、人を表す「亻」と、音を表す「亭（テイ）」を合わせた形声文字です。人が動きをやめてとどまることを表します。" },
        { heading: "とまる・とめる意味と使い方", body: "動いていたものが止まること、また止めることを意味し、「停止」「停車」「停留所」などの言葉に使われます。音読みは「テイ」、訓読みは「とまる」「とめる」です。" }
      ]
    },
    "提": {
      title: "なぜ「提」はこの形・意味に？",
      sections: [
        { heading: "手と音の「是」", body: "「提」は、手を表す「扌」と、音を表す「是（テイ）」を合わせた形声文字です。手で下げ持つことを表します。" },
        { heading: "さげる・取り上げる意味と使い方", body: "手に下げて持つこと、また問題として取り上げることを意味し、「提出」「提案」「手提げ」などの言葉に使われます。音読みは「テイ」、訓読みは「さげる」です。" }
      ]
    },
    "程": {
      title: "なぜ「程」はこの形・意味に？",
      sections: [
        { heading: "稲と音の「呈」", body: "「程」は、稲を表す「禾」と、音を表す「呈（テイ）」を合わせた形声文字です。もとは稲の量をはかる単位を表しました。" },
        { heading: "ほど・程度の意味と使い方", body: "物事の量や程度、また決まりや手順を意味し、「程度」「過程」「日程」などの言葉に使われます。音読みは「テイ」、訓読みは「ほど」です。" }
      ]
    },
    "適": {
      title: "なぜ「適」はこの形・意味に？",
      sections: [
        { heading: "道を進む「辶」と音の「啇」", body: "「適」は、道を進むことを表す「辶」と、音を表す「啇（テキ）」を合わせた形声文字です。ある場所へ向かうことを表しました。" },
        { heading: "かなう・ふさわしい意味と使い方", body: "ぴったりと合うこと、またふさわしいことを意味し、「適切」「適当」「快適」などの言葉に使われます。音読みは「テキ」、訓読みは「かなう」です。" }
      ]
    },
    "統": {
      title: "なぜ「統」はこの形・意味に？",
      sections: [
        { heading: "糸と音の「充」", body: "「統」は、糸を表す「糸」と、音を表す「充（トウ）」を合わせた形声文字です。もとは糸の端を一つにまとめることを表しました。" },
        { heading: "まとめる・治める意味と使い方", body: "全体を一つにまとめること、また受けついで治めることを意味し、「統一」「系統」「伝統」などの言葉に使われます。音読みは「トウ」、訓読みは「すべる」です。" }
      ]
    }
  };

  // 24字の登録データ（軽量 v1 メタデータ。s2 は末尾の Core.withKvgModern で付与）
  const items = [
    {
      char: "絶",
      grade: 5,
      gyo: "た",
      sortKana: "たえる",
      on: ["ゼツ"],
      kun: ["た・える","た・つ","た・やす"],
      category: "会意",
      memo: "糸と刀と人を合わせ、糸を刀で断ち切る様子を表す字",
      memoParts: [
        { text: "糸と刀と人を合わせ、糸を刀で断ち切る様子を表す字" }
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
      char: "祖",
      grade: 5,
      gyo: "さ",
      sortKana: "そ",
      on: ["ソ"],
      kun: [],
      category: "形声",
      semanticPart: "礻",
      phoneticPart: "且",
      memo: "礻（祭壇）の意味と、音を表す「且（ソ）」を合わせた字",
      memoParts: [
        { text: "礻", role: "semantic" },
        { text: "（祭壇）の意味と、音を表す「" },
        { text: "且", role: "phonetic" },
        { text: "（ソ）」を合わせた字" }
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
        { role: "phonetic" } // 9
      ]
    },
    {
      char: "素",
      grade: 5,
      gyo: "ま",
      sortKana: "もと",
      on: ["ソ","ス"],
      kun: ["もと"],
      category: "会意",
      memo: "白い糸や、手で糸を整える様子を表す字",
      memoParts: [
        { text: "白い糸や、手で糸を整える様子を表す字" }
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
      char: "総",
      grade: 5,
      gyo: "さ",
      sortKana: "すべて",
      on: ["ソウ"],
      kun: ["すべ・て"],
      category: "形声",
      semanticPart: "糸",
      phoneticPart: "忩",
      memo: "糸（糸）の意味と、音を表す「忩（ソウ）」を合わせた「總」の略字",
      memoParts: [
        { text: "糸", role: "semantic" },
        { text: "（糸）の意味と、音を表す「" },
        { text: "忩", role: "phonetic" },
        { text: "（ソウ）」を合わせた「總」の略字" }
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
        { role: "phonetic" } // 14
      ]
    },
    {
      char: "造",
      grade: 5,
      gyo: "た",
      sortKana: "つくる",
      on: ["ゾウ"],
      kun: ["つく・る"],
      category: "形声",
      semanticPart: "辶",
      phoneticPart: "告",
      memo: "辶（道を進む）の意味と、音を表す「告（ゾウ）」を合わせた字",
      memoParts: [
        { text: "辶", role: "semantic" },
        { text: "（道を進む）の意味と、音を表す「" },
        { text: "告", role: "phonetic" },
        { text: "（ゾウ）」を合わせた字" }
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
      char: "像",
      grade: 5,
      gyo: "さ",
      sortKana: "ぞう",
      on: ["ゾウ"],
      kun: [],
      category: "形声",
      semanticPart: "亻",
      phoneticPart: "象",
      memo: "亻（人）の意味と、音を表す「象（ゾウ）」を合わせた字",
      memoParts: [
        { text: "亻", role: "semantic" },
        { text: "（人）の意味と、音を表す「" },
        { text: "象", role: "phonetic" },
        { text: "（ゾウ）」を合わせた字" }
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
      char: "増",
      grade: 5,
      gyo: "は",
      sortKana: "ふえる",
      on: ["ゾウ"],
      kun: ["ま・す","ふ・える","ふ・やす"],
      category: "形声",
      semanticPart: "土",
      phoneticPart: "曽",
      memo: "土（土）の意味と、音を表す「曽（ゾウ）」を合わせた字",
      memoParts: [
        { text: "土", role: "semantic" },
        { text: "（土）の意味と、音を表す「" },
        { text: "曽", role: "phonetic" },
        { text: "（ゾウ）」を合わせた字" }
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
      char: "則",
      grade: 5,
      gyo: "な",
      sortKana: "のっとる",
      on: ["ソク"],
      kun: ["のっと・る"],
      category: "会意",
      memo: "鼎と刀を合わせ、鋳型を作る様子を表す字",
      memoParts: [
        { text: "鼎と刀を合わせ、鋳型を作る様子を表す字" }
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
      char: "測",
      grade: 5,
      gyo: "は",
      sortKana: "はかる",
      on: ["ソク"],
      kun: ["はか・る"],
      category: "形声",
      semanticPart: "氵",
      phoneticPart: "則",
      memo: "氵（水）の意味と、音を表す「則（ソク）」を合わせた字",
      memoParts: [
        { text: "氵", role: "semantic" },
        { text: "（水）の意味と、音を表す「" },
        { text: "則", role: "phonetic" },
        { text: "（ソク）」を合わせた字" }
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
        { role: "phonetic" } // 12
      ]
    },
    {
      char: "属",
      grade: 5,
      gyo: "さ",
      sortKana: "ぞく",
      on: ["ゾク","ショク"],
      kun: [],
      category: "形声",
      semanticPart: "尸",
      phoneticPart: "蜀",
      memo: "尸（からだ）の意味と、音を表す「蜀（ゾク）」を合わせた「屬」の略字",
      memoParts: [
        { text: "尸", role: "semantic" },
        { text: "（からだ）の意味と、音を表す「" },
        { text: "蜀", role: "phonetic" },
        { text: "（ゾク）」を合わせた「屬」の略字" }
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
        { role: "phonetic" } // 12
      ]
    },
    {
      char: "率",
      grade: 5,
      gyo: "は",
      sortKana: "ひきいる",
      on: ["ソツ","リツ"],
      kun: ["ひき・いる"],
      category: "象形",
      memo: "大きな縄をかたどった字",
      memoParts: [
        { text: "大きな縄をかたどった字" }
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
        { role: "main" } // 11
      ]
    },
    {
      char: "損",
      grade: 5,
      gyo: "さ",
      sortKana: "そこなう",
      on: ["ソン"],
      kun: ["そこ・なう","そこ・ねる"],
      category: "形声",
      semanticPart: "扌",
      phoneticPart: "員",
      memo: "扌（手）の意味と、音を表す「員（ソン）」を合わせた字",
      memoParts: [
        { text: "扌", role: "semantic" },
        { text: "（手）の意味と、音を表す「" },
        { text: "員", role: "phonetic" },
        { text: "（ソン）」を合わせた字" }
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
        { role: "phonetic" } // 13
      ]
    },
    {
      char: "貸",
      grade: 5,
      gyo: "か",
      sortKana: "かす",
      on: ["タイ"],
      kun: ["か・す","か・りる"],
      category: "形声",
      semanticPart: "貝",
      phoneticPart: "代",
      memo: "貝（お金）の意味と、音を表す「代（タイ）」を合わせた字",
      memoParts: [
        { text: "貝", role: "semantic" },
        { text: "（お金）の意味と、音を表す「" },
        { text: "代", role: "phonetic" },
        { text: "（タイ）」を合わせた字" }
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
      char: "態",
      grade: 5,
      gyo: "た",
      sortKana: "たい",
      on: ["タイ"],
      kun: [],
      category: "形声",
      semanticPart: "心",
      phoneticPart: "能",
      memo: "心（こころ）の意味と、音を表す「能（タイ）」を合わせた字",
      memoParts: [
        { text: "心", role: "semantic" },
        { text: "（こころ）の意味と、音を表す「" },
        { text: "能", role: "phonetic" },
        { text: "（タイ）」を合わせた字" }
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
    },
    {
      char: "団",
      grade: 5,
      gyo: "か",
      sortKana: "かたまり",
      on: ["ダン","トン"],
      kun: ["かたまり","まる・い"],
      category: "形声",
      semanticPart: "囗",
      phoneticPart: "專",
      memo: "囗（囲い）の意味と、音を表す「專（ダン）」を合わせた「團」の略字",
      memoParts: [
        { text: "囗", role: "semantic" },
        { text: "（囲い）の意味と、音を表す「" },
        { text: "專", role: "phonetic" },
        { text: "（ダン）」を合わせた「團」の略字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "semantic" } // 6
      ]
    },
    {
      char: "断",
      grade: 5,
      gyo: "か",
      sortKana: "ことわる",
      on: ["ダン"],
      kun: ["た・つ","ことわ・る"],
      category: "会意",
      memo: "糸を刀で断ち切る形と斧を合わせ、切り離すことを表す字",
      memoParts: [
        { text: "糸を刀で断ち切る形と斧を合わせ、切り離すことを表す字" }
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
        { role: "main" } // 11
      ]
    },
    {
      char: "築",
      grade: 5,
      gyo: "か",
      sortKana: "きずく",
      on: ["チク"],
      kun: ["きず・く"],
      category: "形声",
      semanticPart: "木",
      phoneticPart: "筑",
      memo: "木（木）の意味と、音を表す「筑（チク）」を合わせた字",
      memoParts: [
        { text: "木", role: "semantic" },
        { text: "（木）の意味と、音を表す「" },
        { text: "筑", role: "phonetic" },
        { text: "（チク）」を合わせた字" }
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
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "semantic" }, // 13
        { role: "semantic" }, // 14
        { role: "semantic" }, // 15
        { role: "semantic" } // 16
      ]
    },
    {
      char: "貯",
      grade: 5,
      gyo: "た",
      sortKana: "たくわえる",
      on: ["チョ"],
      kun: ["たくわ・える"],
      category: "形声",
      semanticPart: "貝",
      phoneticPart: "宁",
      memo: "貝（たから）の意味と、音を表す「宁（チョ）」を合わせた字",
      memoParts: [
        { text: "貝", role: "semantic" },
        { text: "（たから）の意味と、音を表す「" },
        { text: "宁", role: "phonetic" },
        { text: "（チョ）」を合わせた字" }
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
        { role: "phonetic" } // 12
      ]
    },
    {
      char: "張",
      grade: 5,
      gyo: "は",
      sortKana: "はる",
      on: ["チョウ"],
      kun: ["は・る"],
      category: "形声",
      semanticPart: "弓",
      phoneticPart: "長",
      memo: "弓（弓）の意味と、音を表す「長（チョウ）」を合わせた字",
      memoParts: [
        { text: "弓", role: "semantic" },
        { text: "（弓）の意味と、音を表す「" },
        { text: "長", role: "phonetic" },
        { text: "（チョウ）」を合わせた字" }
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
      char: "停",
      grade: 5,
      gyo: "た",
      sortKana: "とまる",
      on: ["テイ"],
      kun: ["と・まる","と・める"],
      category: "形声",
      semanticPart: "亻",
      phoneticPart: "亭",
      memo: "亻（人）の意味と、音を表す「亭（テイ）」を合わせた字",
      memoParts: [
        { text: "亻", role: "semantic" },
        { text: "（人）の意味と、音を表す「" },
        { text: "亭", role: "phonetic" },
        { text: "（テイ）」を合わせた字" }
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
        { role: "phonetic" } // 11
      ]
    },
    {
      char: "提",
      grade: 5,
      gyo: "さ",
      sortKana: "さげる",
      on: ["テイ"],
      kun: ["さ・げる"],
      category: "形声",
      semanticPart: "扌",
      phoneticPart: "是",
      memo: "扌（手）の意味と、音を表す「是（テイ）」を合わせた字",
      memoParts: [
        { text: "扌", role: "semantic" },
        { text: "（手）の意味と、音を表す「" },
        { text: "是", role: "phonetic" },
        { text: "（テイ）」を合わせた字" }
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
        { role: "phonetic" } // 12
      ]
    },
    {
      char: "程",
      grade: 5,
      gyo: "は",
      sortKana: "ほど",
      on: ["テイ"],
      kun: ["ほど"],
      category: "形声",
      semanticPart: "禾",
      phoneticPart: "呈",
      memo: "禾（稲）の意味と、音を表す「呈（テイ）」を合わせた字",
      memoParts: [
        { text: "禾", role: "semantic" },
        { text: "（稲）の意味と、音を表す「" },
        { text: "呈", role: "phonetic" },
        { text: "（テイ）」を合わせた字" }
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
        { role: "phonetic" } // 12
      ]
    },
    {
      char: "適",
      grade: 5,
      gyo: "か",
      sortKana: "かなう",
      on: ["テキ"],
      kun: ["かな・う"],
      category: "形声",
      semanticPart: "辶",
      phoneticPart: "啇",
      memo: "辶（道を進む）の意味と、音を表す「啇（テキ）」を合わせた字",
      memoParts: [
        { text: "辶", role: "semantic" },
        { text: "（道を進む）の意味と、音を表す「" },
        { text: "啇", role: "phonetic" },
        { text: "（テキ）」を合わせた字" }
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
        { role: "phonetic" }, // 11
        { role: "semantic" }, // 12
        { role: "semantic" }, // 13
        { role: "semantic" } // 14
      ]
    },
    {
      char: "統",
      grade: 5,
      gyo: "さ",
      sortKana: "すべる",
      on: ["トウ"],
      kun: ["すべ・る"],
      category: "形声",
      semanticPart: "糸",
      phoneticPart: "充",
      memo: "糸（糸）の意味と、音を表す「充（トウ）」を合わせた字",
      memoParts: [
        { text: "糸", role: "semantic" },
        { text: "（糸）の意味と、音を表す「" },
        { text: "充", role: "phonetic" },
        { text: "（トウ）」を合わせた字" }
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
        { role: "phonetic" } // 12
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
