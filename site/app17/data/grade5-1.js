/* 漢字の成り立ち（app17）— 小学5年生 バッチ 1
 * 収録字（25字）: 圧・囲・移・因・永・営・衛・易・益・液・演・応・往・桜・可・仮・価・河・過・快・解・格・確・額・刊
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（形声文字の音符・意符）
  const componentOrigins = {
    "囗": "四方を線で囲んだ形で、囲いやかこむことを表す部首（くにがまえ）。",
    "韋": "皮革をなめす様子を表した字で、囲・衛などの音を表す部品。",
    "禾": "実をつけた稲の形を表し、穀物や稲を表す部首（のぎへん）。",
    "多": "夕を二つ重ね、物がたくさんあることを表す字。移の音を表す部品。",
    "呂": "背骨が節々と連なる形を表し、建物や整った並びを表す部品。",
    "𤇾": "二つの火と屋根を合わせた形で、営の音を表す古い部品。",
    "行": "四方にのびる道を表し、歩くことや道を表す部首（ぎょうがまえ）。",
    "氵": "水が流れるしずくの形を表し、水や液体を表す部首（さんずい）。",
    "夜": "人の腋の下にしずくがたれる形を表し、液の音を表す部品。",
    "寅": "矢をかぶった人が正面に立つ形を表し、演の音を表す部品。",
    "心": "心臓の形をかたどり、こころや感情を表す部首（りっしんべん・したごころ）。",
    "䧹": "屋根と横から見た人と鳥を合わせた形で、応（應）の音を表す古い部品。",
    "彳": "道を行く人の足もとの形を表し、歩くことを表す部首（ぎょうにんべん）。",
    "主": "ともしびの炎と台を表し、往・住などの音を表す部品。",
    "木": "枝をのばした木の形を表し、木や木製品を表す部首（きへん）。",
    "嬰": "貝に目が二つある形で、桜（櫻）の音を表す古い部品。",
    "亻": "人の横姿を表し、人や人の行いを表す部首（にんべん）。",
    "叚": "仮（假）の音を表す古い部品で、今の仮では反の形に略される。",
    "賈": "貝と西を合わせた形で、価（價）の音を表す古い部品。",
    "可": "斧の柄の形から生まれ、河などの音を表す部品。",
    "辶": "道と足を合わせた形で、道を行くことを表す部首（しんにょう）。",
    "咼": "口と骨を合わせた形で、過の音を表す部品。",
    "忄": "心を左に置いた形で、心や感情を表す部首（りっしんべん）。",
    "夬": "手から水がはじける形を表し、快・決などの音を表す部品。",
    "各": "足が入口に進む形で、格・客などの音を表す部品。",
    "石": "崖の下の石を表し、石やかたいものを表す部首（いしへん）。",
    "隺": "鳥が高く飛ぶ形を表し、確の音を表す部品。",
    "頁": "頭や顔を表す部首（おおがい）。",
    "客": "屋根の下に人が来る形を表し、額の音を表す部品。",
    "刀": "刃物の形を表し、切ることや刃物を表す部首（かたな・りっとう）。",
    "干": "盾や棒の形を表し、刊・幹などの音を表す部品。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "圧": {
      title: "なぜ「圧」はこの形・意味に？",
      sections: [
        { heading: "土を押さえつける形", body: "「圧」は「壓」の略字です。崖を表す「厂」と土を表す「土」を合わせ、上から土を押さえつける様子を表します。" },
        { heading: "押さえる力と「アツ」の音", body: "おさえつける力や、その力で押すことを意味し、「圧力」「気圧」「圧倒」などの言葉に使われます。音読みは「アツ」です。" }
      ]
    },
    "囲": {
      title: "なぜ「囲」はこの形・意味に？",
      sections: [
        { heading: "まわりを取り囲む「囗」", body: "「囲」は「圍」の略字で、まわりを取り囲む囲いを表す「囗」と、音を表す「韋（イ）」を合わせた形声文字です。今の形では「韋」が「井」のように簡略化されています。" },
        { heading: "かこむ意味と使い方", body: "まわりから取り囲むこと、また囲いの中を意味し、「囲む」「周囲」「範囲」などの言葉に使われます。音読みは「イ」、訓読みは「かこむ」「かこう」です。" }
      ]
    },
    "移": {
      title: "なぜ「移」はこの形・意味に？",
      sections: [
        { heading: "稲穂が風にうつる形", body: "「移」は、稲を表す「禾」と、音を表す「多（イ）」を合わせた形声文字です。もとは稲が風になびいて場所を移すように見えることから生まれました。" },
        { heading: "場所や時をうつす意味", body: "ある場所や時から別へうつすこと、うつることを意味し、「移動」「移転」「推移」などの言葉に使われます。音読みは「イ」、訓読みは「うつる」「うつす」です。" }
      ]
    },
    "因": {
      title: "なぜ「因」はこの形・意味に？",
      sections: [
        { heading: "敷物の上に寄りかかる人", body: "「因」は、四角い敷物を表す「囗」の上に、人の形を表す「大」を置いた字です。人が敷物に寄りかかる様子から、「よる」「たよる」という意味になりました。" },
        { heading: "原因・理由を表す使い方", body: "もとになる事柄や理由を意味し、「原因」「要因」「因果」などの言葉に使われます。音読みは「イン」、訓読みは「よる」「ちなむ」です。" }
      ]
    },
    "永": {
      title: "なぜ「永」はこの形・意味に？",
      sections: [
        { heading: "長く流れ続ける水", body: "「永」は、川の支流が長く流れ続ける様子をかたどった象形文字です。水の流れが絶えず続くことから、「ながい」という意味を表すようになりました。" },
        { heading: "末長く続く意味と使い方", body: "長く続くこと、いつまでも変わらないことを意味し、「永遠」「永続」「永久」などの言葉に使われます。音読みは「エイ」、訓読みは「ながい」です。" }
      ]
    },
    "営": {
      title: "なぜ「営」はこの形・意味に？",
      sections: [
        { heading: "建物と火を表す「營」の略字", body: "「営」は「營」の略字です。建物を表す「呂」と、音を表す「𤇾（エイ）」を合わせた形声文字で、もとは宮殿や陣営を表しました。" },
        { heading: "いとなむ意味と使い方", body: "仕事を計画して行うこと、また生活のための仕事を意味し、「営業」「経営」「陣営」などの言葉に使われます。音読みは「エイ」、訓読みは「いとなむ」です。" }
      ]
    },
    "衛": {
      title: "なぜ「衛」はこの形・意味に？",
      sections: [
        { heading: "まわりを守る「行」と音の「韋」", body: "「衛」は、四方にのびる道を表す「行」と、音を表す「韋（エイ）」を合わせた形声文字です。まわりを取り囲んで守る様子を表します。" },
        { heading: "まもる意味と使い方", body: "身や場所を守ること、また守るための人や仕組みを意味し、「衛生」「警備」「防衛」などの言葉に使われます。音読みは「エイ」です。" }
      ]
    },
    "易": {
      title: "なぜ「易」はこの形・意味に？",
      sections: [
        { heading: "水を注いでうつしかえる形", body: "「易」は、器を傾けて水を別の器にうつしかえる様子をかたどった象形文字です。中身が入れかわることから「かえる」「かわる」という意味になりました。" },
        { heading: "やさしい・取りかえやすい意味", body: "むずかしくないこと、たやすくできることを意味し、「容易」「安易」「容易い」などの言葉に使われます。音読みは「エキ」「イ」、訓読みは「やさしい」「やすい」です。" }
      ]
    },
    "益": {
      title: "なぜ「益」はこの形・意味に？",
      sections: [
        { heading: "器から水があふれる形", body: "「益」は、水を表す形と、器を表す「皿」を合わせた会意文字です。器の中の水があふれ出る様子から、「ふえる」「ます」という意味になりました。" },
        { heading: "役に立つ・利益の意味", body: "あることによって得になること、増えることを意味し、「利益」「有益」「増益」などの言葉に使われます。音読みは「エキ」「ヤク」、訓読みは「ます」です。" }
      ]
    },
    "液": {
      title: "なぜ「液」はこの形・意味に？",
      sections: [
        { heading: "水と音の「夜」で表す液体", body: "「液」は、水を表す「氵」と、音を表す「夜（エキ）」を合わせた形声文字です。水のように流れるものを表します。" },
        { heading: "液体を表す使い方", body: "水のようにさらさらと流れるもの、しるを意味し、「液体」「血液」「乳液」などの言葉に使われます。音読みは「エキ」です。" }
      ]
    },
    "演": {
      title: "なぜ「演」はこの形・意味に？",
      sections: [
        { heading: "水が長く流れ広がる形", body: "「演」は、水を表す「氵」と、音を表す「寅（エン）」を合わせた形声文字です。もとは水が長く流れのびる様子を表しました。" },
        { heading: "ひろげる・行う意味と使い方", body: "物事を広げて行うこと、またその技を見せることを意味し、「演説」「演技」「演奏」などの言葉に使われます。音読みは「エン」です。" }
      ]
    },
    "応": {
      title: "なぜ「応」はこの形・意味に？",
      sections: [
        { heading: "「應」の略字と心", body: "「応」は「應」の略字です。もとは、音を表す「䧹（オウ）」と心を表す「心」を合わせた形声文字で、今の形は「䧹」の一部の「广」だけを残しています。" },
        { heading: "こたえる意味と使い方", body: "相手の働きかけにこたえること、またそれにしたがうことを意味し、「応答」「対応」「反応」などの言葉に使われます。音読みは「オウ」、訓読みは「こたえる」です。" }
      ]
    },
    "往": {
      title: "なぜ「往」はこの形・意味に？",
      sections: [
        { heading: "道を行く「彳」と音の「主」", body: "「往」は、道を歩くことを表す「彳」と、音を表す「主（オウ）」を合わせた形声文字です。もとは「㞷」という形で、のちに「彳」が加えられました。" },
        { heading: "いく・過ぎ去る意味と使い方", body: "ある場所へ行くこと、また過ぎ去ったことや以前のことを意味し、「往復」「往来」「往年」などの言葉に使われます。音読みは「オウ」です。" }
      ]
    },
    "桜": {
      title: "なぜ「桜」はこの形・意味に？",
      sections: [
        { heading: "桜の木を表す「櫻」の略字", body: "「桜」は「櫻」の略字です。木を表す「木」と、音を表す「嬰（エイ）」を合わせた形声文字で、今の形では「嬰」の部分が「ツ＋女」に簡略化されています。" },
        { heading: "春に咲く花の意味と使い方", body: "桜の木やその花を意味し、「桜色」「桜前線」「山桜」などの言葉に使われます。音読みは「オウ」、訓読みは「さくら」です。" }
      ]
    },
    "可": {
      title: "なぜ「可」はこの形・意味に？",
      sections: [
        { heading: "斧の柄をかたどる形", body: "「可」は、斧の刃の部分を取り除いた柄の部分をかたどった象形文字です。もとは斧の柄を表し、のちに「ふさわしい」「できる」という意味に使われるようになりました。" },
        { heading: "できる・許す意味と使い方", body: "してよいこと、できることを意味し、「可能」「許可」「不可」などの言葉に使われます。音読みは「カ」です。" }
      ]
    },
    "仮": {
      title: "なぜ「仮」はこの形・意味に？",
      sections: [
        { heading: "「假」の略字と音の「叚」", body: "「仮」は「假」の略字です。人を表す「亻」と、音を表す「叚（カ）」を合わせた形声文字で、今の形では「叚」の右側が「反」に簡略化されています。" },
        { heading: "かりの・一時的な意味と使い方", body: "ほんものではなく間に合わせであること、一時的に借りることを意味し、「仮名」「仮定」「仮説」などの言葉に使われます。音読みは「カ」、訓読みは「かり」です。" }
      ]
    },
    "価": {
      title: "なぜ「価」はこの形・意味に？",
      sections: [
        { heading: "「價」の略字と音の「賈」", body: "「価」は「價」の略字です。人を表す「亻」と、音を表す「賈（カ）」を合わせた形声文字で、今の形では「賈」の部分が「覀」に簡略化されています。" },
        { heading: "ねうち・大切さの意味と使い方", body: "物のねだんや、物事の大切さを意味し、「価格」「価値」「物価」などの言葉に使われます。音読みは「カ」、訓読みは「あたい」です。" }
      ]
    },
    "河": {
      title: "なぜ「河」はこの形・意味に？",
      sections: [
        { heading: "水と音の「可」で表す川", body: "「河」は、水を表す「氵」と、音を表す「可（カ）」を合わせた形声文字です。もとは中国の黄河を表し、のちに大きな川を意味するようになりました。" },
        { heading: "かわの意味と使い方", body: "「河川」「河口」「運河」などの言葉に使われます。音読みは「カ」、訓読みは「かわ」です。" }
      ]
    },
    "過": {
      title: "なぜ「過」はこの形・意味に？",
      sections: [
        { heading: "道を通り過ぎる「辶」と音の「咼」", body: "「過」は、道を進むことを表す「辶」と、音を表す「咼（カ）」を合わせた形声文字です。ある場所を通り越していく様子を表します。" },
        { heading: "通りすぎる・やりすぎる意味", body: "通り過ぎること、度をこすこと、またあやまちを意味し、「通過」「過度」「過去」などの言葉に使われます。音読みは「カ」、訓読みは「すぎる」「あやまつ」などです。" }
      ]
    },
    "快": {
      title: "なぜ「快」はこの形・意味に？",
      sections: [
        { heading: "心と音の「夬」", body: "「快」は、心を表す「忄」と、音を表す「夬（カイ）」を合わせた形声文字です。心の状態がすっきりすることを表します。" },
        { heading: "こころよい・気持ちいい意味", body: "気持ちがよいこと、また心地よく感じることを意味し、「快適」「快晴」「痛快」などの言葉に使われます。音読みは「カイ」、訓読みは「こころよい」です。" }
      ]
    },
    "解": {
      title: "なぜ「解」はこの形・意味に？",
      sections: [
        { heading: "牛の角を刀で切り分ける形", body: "「解」は、角を表す「角」、牛を表す「牛」、刀を表す「刀」を合わせた会意文字です。牛の角を刀で切り離す様子から、「とく」「わける」という意味が生まれました。" },
        { heading: "とく・わかる意味と使い方", body: "結び目や問題をほどくこと、意味がわかることを意味し、「解決」「理解」「解説」などの言葉に使われます。音読みは「カイ」「ゲ」、訓読みは「とく」「わかる」などです。" }
      ]
    },
    "格": {
      title: "なぜ「格」はこの形・意味に？",
      sections: [
        { heading: "木と音の「各」", body: "「格」は、木を表す「木」と、音を表す「各（カク）」を合わせた形声文字です。もとは木の枝を組んで作る枠を表しました。" },
        { heading: "様式・地位・きまりの意味", body: "物の形や決まり、また地位や資格を意味し、「格好」「性格」「規格」などの言葉に使われます。音読みは「カク」です。" }
      ]
    },
    "確": {
      title: "なぜ「確」はこの形・意味に？",
      sections: [
        { heading: "石と音の「隺」", body: "「確」は、石を表す「石」と、音を表す「隺（カク）」を合わせた形声文字です。石のようにかたくしっかりしていることを表します。" },
        { heading: "たしかな・しっかりした意味", body: "まちがいがなくしっかりしていることを意味し、「確実」「確認」「正確」などの言葉に使われます。音読みは「カク」、訓読みは「たしか」「たしかめる」です。" }
      ]
    },
    "額": {
      title: "なぜ「額」はこの形・意味に？",
      sections: [
        { heading: "頭を表す「頁」と音の「客」", body: "「額」は、頭を表す「頁」と、音を表す「客（ガク）」を合わせた形声文字です。もとは顔の上部、ひたいを表しました。" },
        { heading: "ひたい・金額の意味と使い方", body: "ひたいの意味のほか、板や紙に書いた数や金の量を意味し、「額縁」「金額」「総額」などの言葉に使われます。音読みは「ガク」、訓読みは「ひたい」です。" }
      ]
    },
    "刊": {
      title: "なぜ「刊」はこの形・意味に？",
      sections: [
        { heading: "刀で刻む「刊」", body: "「刊」は、刃物を表す「刀」と、音を表す「干（カン）」を合わせた形声文字です。もとは木や石に文字を刻みつけることを表しました。" },
        { heading: "本を出す・のせる意味と使い方", body: "文章を印刷して世に出すこと、また文字をのせることを意味し、「刊行」「出版」「朝刊」などの言葉に使われます。音読みは「カン」です。" }
      ]
    }
  };

  // 25字の登録データ（軽量 v1 メタデータ。s2 は末尾の Core.withKvgModern で付与）
  const items = [
    {
      char: "圧",
      grade: 5,
      gyo: "あ",
      sortKana: "おさえる",
      on: ["アツ"],
      kun: ["おさ・える"],
      category: "会意",
      memo: "厂（がけ）と土を合わせ、土を上から押さえつける様子を表す字",
      memoParts: [
        { text: "厂（がけ）と土を合わせ、土を上から押さえつける様子を表す字" }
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
      char: "囲",
      grade: 5,
      gyo: "か",
      sortKana: "かこむ",
      on: ["イ"],
      kun: ["かこ・む","かこ・う"],
      category: "形声",
      semanticPart: "囗",
      phoneticPart: "韋",
      memo: "囗（かこむ）の意味と、音を表す「韋（イ）」を合わせた「圍」の略字",
      memoParts: [
        { text: "囗", role: "semantic" },
        { text: "（かこむ）の意味と、音を表す「" },
        { text: "韋", role: "phonetic" },
        { text: "（イ）」を合わせた「圍」の略字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "semantic" } // 7
      ]
    },
    {
      char: "移",
      grade: 5,
      gyo: "あ",
      sortKana: "うつる",
      on: ["イ"],
      kun: ["うつ・る","うつ・す"],
      category: "形声",
      semanticPart: "禾",
      phoneticPart: "多",
      memo: "禾（稲）の意味と、音を表す「多（イ）」を合わせた字",
      memoParts: [
        { text: "禾", role: "semantic" },
        { text: "（稲）の意味と、音を表す「" },
        { text: "多", role: "phonetic" },
        { text: "（イ）」を合わせた字" }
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
      char: "因",
      grade: 5,
      gyo: "や",
      sortKana: "よる",
      on: ["イン"],
      kun: ["よ・る","ちな・む"],
      category: "会意",
      memo: "囗（敷物）の上に大（人）が寄りかかる様子を表す字",
      memoParts: [
        { text: "囗（敷物）の上に大（人）が寄りかかる様子を表す字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" }, // 4
        { role: "main" }, // 5
        { role: "main" } // 6
      ]
    },
    {
      char: "永",
      grade: 5,
      gyo: "な",
      sortKana: "ながい",
      on: ["エイ"],
      kun: ["なが・い"],
      category: "象形",
      memo: "川の流れが長く続く様子を表した字",
      memoParts: [
        { text: "川の流れが長く続く様子を表した字" }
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
      char: "営",
      grade: 5,
      gyo: "あ",
      sortKana: "いとなむ",
      on: ["エイ"],
      kun: ["いとな・む"],
      category: "形声",
      semanticPart: "呂",
      phoneticPart: "𤇾",
      memo: "呂（建物）の意味と、音を表す「𤇾（エイ）」を合わせた「營」の略字",
      memoParts: [
        { text: "呂", role: "semantic" },
        { text: "（建物）の意味と、音を表す「" },
        { text: "𤇾", role: "phonetic" },
        { text: "（エイ）」を合わせた「營」の略字" }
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
      char: "衛",
      grade: 5,
      gyo: "あ",
      sortKana: "えい",
      on: ["エイ"],
      kun: [],
      category: "形声",
      semanticPart: "行",
      phoneticPart: "韋",
      memo: "行（まわりを取り囲む道）の意味と、音を表す「韋（エイ）」を合わせた字",
      memoParts: [
        { text: "行", role: "semantic" },
        { text: "（まわりを取り囲む道）の意味と、音を表す「" },
        { text: "韋", role: "phonetic" },
        { text: "（エイ）」を合わせた字" }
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
        { role: "semantic" }, // 14
        { role: "semantic" }, // 15
        { role: "semantic" } // 16
      ]
    },
    {
      char: "易",
      grade: 5,
      gyo: "や",
      sortKana: "やさしい",
      on: ["エキ","イ"],
      kun: ["やさ・しい","やす・い"],
      category: "象形",
      memo: "盤を傾けて水を注ぐさまを表した字",
      memoParts: [
        { text: "盤を傾けて水を注ぐさまを表した字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" }, // 4
        { role: "main" }, // 5
        { role: "main" }, // 6
        { role: "main" }, // 7
        { role: "main" } // 8
      ]
    },
    {
      char: "益",
      grade: 5,
      gyo: "ま",
      sortKana: "ます",
      on: ["エキ","ヤク"],
      kun: ["ま・す"],
      category: "会意",
      memo: "器（皿）の上に水があふれ出る様子を表す字",
      memoParts: [
        { text: "器（皿）の上に水があふれ出る様子を表す字" }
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
      char: "液",
      grade: 5,
      gyo: "あ",
      sortKana: "えき",
      on: ["エキ"],
      kun: [],
      category: "形声",
      semanticPart: "氵",
      phoneticPart: "夜",
      memo: "氵（水）の意味と、音を表す「夜（エキ）」を合わせた字",
      memoParts: [
        { text: "氵", role: "semantic" },
        { text: "（水）の意味と、音を表す「" },
        { text: "夜", role: "phonetic" },
        { text: "（エキ）」を合わせた字" }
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
      char: "演",
      grade: 5,
      gyo: "あ",
      sortKana: "えん",
      on: ["エン"],
      kun: [],
      category: "形声",
      semanticPart: "氵",
      phoneticPart: "寅",
      memo: "氵（水）の意味と、音を表す「寅（エン）」を合わせた字",
      memoParts: [
        { text: "氵", role: "semantic" },
        { text: "（水）の意味と、音を表す「" },
        { text: "寅", role: "phonetic" },
        { text: "（エン）」を合わせた字" }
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
      char: "応",
      grade: 5,
      gyo: "か",
      sortKana: "こたえる",
      on: ["オウ"],
      kun: ["こた・える"],
      category: "形声",
      semanticPart: "心",
      phoneticPart: "䧹",
      memo: "心（こころ）の意味と、音を表す「䧹（オウ）」を合わせた「應」の略字",
      memoParts: [
        { text: "心", role: "semantic" },
        { text: "（こころ）の意味と、音を表す「" },
        { text: "䧹", role: "phonetic" },
        { text: "（オウ）」を合わせた「應」の略字" }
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
      char: "往",
      grade: 5,
      gyo: "あ",
      sortKana: "おう",
      on: ["オウ"],
      kun: [],
      category: "形声",
      semanticPart: "彳",
      phoneticPart: "主",
      memo: "彳（歩く道）の意味と、音を表す「主（オウ）」を合わせた字",
      memoParts: [
        { text: "彳", role: "semantic" },
        { text: "（歩く道）の意味と、音を表す「" },
        { text: "主", role: "phonetic" },
        { text: "（オウ）」を合わせた字" }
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
      char: "桜",
      grade: 5,
      gyo: "さ",
      sortKana: "さくら",
      on: ["オウ"],
      kun: ["さくら"],
      category: "形声",
      semanticPart: "木",
      phoneticPart: "嬰",
      memo: "木（木）の意味と、音を表す「嬰（エイ）」を合わせた「櫻」の略字",
      memoParts: [
        { text: "木", role: "semantic" },
        { text: "（木）の意味と、音を表す「" },
        { text: "嬰", role: "phonetic" },
        { text: "（エイ）」を合わせた「櫻」の略字" }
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
      char: "可",
      grade: 5,
      gyo: "か",
      sortKana: "か",
      on: ["カ"],
      kun: [],
      category: "象形",
      memo: "斧の柄の部分を象った字",
      memoParts: [
        { text: "斧の柄の部分を象った字" }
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
      char: "仮",
      grade: 5,
      gyo: "か",
      sortKana: "かり",
      on: ["カ"],
      kun: ["かり"],
      category: "形声",
      semanticPart: "亻",
      phoneticPart: "叚",
      memo: "亻（人）の意味と、音を表す「叚（カ）」を合わせた「假」の略字",
      memoParts: [
        { text: "亻", role: "semantic" },
        { text: "（人）の意味と、音を表す「" },
        { text: "叚", role: "phonetic" },
        { text: "（カ）」を合わせた「假」の略字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" } // 6
      ]
    },
    {
      char: "価",
      grade: 5,
      gyo: "あ",
      sortKana: "あたい",
      on: ["カ"],
      kun: ["あたい"],
      category: "形声",
      semanticPart: "亻",
      phoneticPart: "賈",
      memo: "亻（人）の意味と、音を表す「賈（カ）」を合わせた「價」の略字",
      memoParts: [
        { text: "亻", role: "semantic" },
        { text: "（人）の意味と、音を表す「" },
        { text: "賈", role: "phonetic" },
        { text: "（カ）」を合わせた「價」の略字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" } // 8
      ]
    },
    {
      char: "河",
      grade: 5,
      gyo: "か",
      sortKana: "かわ",
      on: ["カ"],
      kun: ["かわ"],
      category: "形声",
      semanticPart: "氵",
      phoneticPart: "可",
      memo: "氵（水）の意味と、音を表す「可（カ）」を合わせた字",
      memoParts: [
        { text: "氵", role: "semantic" },
        { text: "（水）の意味と、音を表す「" },
        { text: "可", role: "phonetic" },
        { text: "（カ）」を合わせた字" }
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
      char: "過",
      grade: 5,
      gyo: "さ",
      sortKana: "すぎる",
      on: ["カ"],
      kun: ["す・ぎる","す・ごす","あやま・つ","あやま・ち"],
      category: "形声",
      semanticPart: "辶",
      phoneticPart: "咼",
      memo: "辶（道を進む）の意味と、音を表す「咼（カ）」を合わせた字",
      memoParts: [
        { text: "辶", role: "semantic" },
        { text: "（道を進む）の意味と、音を表す「" },
        { text: "咼", role: "phonetic" },
        { text: "（カ）」を合わせた字" }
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
        { role: "semantic" }, // 11
        { role: "semantic" } // 12
      ]
    },
    {
      char: "快",
      grade: 5,
      gyo: "か",
      sortKana: "こころよい",
      on: ["カイ"],
      kun: ["こころよ・い"],
      category: "形声",
      semanticPart: "忄",
      phoneticPart: "夬",
      memo: "忄（心）の意味と、音を表す「夬（カイ）」を合わせた字",
      memoParts: [
        { text: "忄", role: "semantic" },
        { text: "（心）の意味と、音を表す「" },
        { text: "夬", role: "phonetic" },
        { text: "（カイ）」を合わせた字" }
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
      char: "解",
      grade: 5,
      gyo: "た",
      sortKana: "とく",
      on: ["カイ","ゲ"],
      kun: ["と・く","と・かす","と・ける","わか・る"],
      category: "会意",
      memo: "角と牛と刀を合わせ、牛の角を切り分ける様子を表す字",
      memoParts: [
        { text: "角と牛と刀を合わせ、牛の角を切り分ける様子を表す字" }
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
      char: "格",
      grade: 5,
      gyo: "か",
      sortKana: "かく",
      on: ["カク"],
      kun: [],
      category: "形声",
      semanticPart: "木",
      phoneticPart: "各",
      memo: "木（木）の意味と、音を表す「各（カク）」を合わせた字",
      memoParts: [
        { text: "木", role: "semantic" },
        { text: "（木）の意味と、音を表す「" },
        { text: "各", role: "phonetic" },
        { text: "（カク）」を合わせた字" }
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
      char: "確",
      grade: 5,
      gyo: "た",
      sortKana: "たしか",
      on: ["カク"],
      kun: ["たし・か","たし・かめる"],
      category: "形声",
      semanticPart: "石",
      phoneticPart: "隺",
      memo: "石（石）の意味と、音を表す「隺（カク）」を合わせた字",
      memoParts: [
        { text: "石", role: "semantic" },
        { text: "（石）の意味と、音を表す「" },
        { text: "隺", role: "phonetic" },
        { text: "（カク）」を合わせた字" }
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
        { role: "phonetic" }, // 14
        { role: "phonetic" } // 15
      ]
    },
    {
      char: "額",
      grade: 5,
      gyo: "は",
      sortKana: "ひたい",
      on: ["ガク"],
      kun: ["ひたい"],
      category: "形声",
      semanticPart: "頁",
      phoneticPart: "客",
      memo: "頁（頭）の意味と、音を表す「客（ガク）」を合わせた字",
      memoParts: [
        { text: "頁", role: "semantic" },
        { text: "（頭）の意味と、音を表す「" },
        { text: "客", role: "phonetic" },
        { text: "（ガク）」を合わせた字" }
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
        { role: "semantic" }, // 11
        { role: "semantic" }, // 12
        { role: "semantic" }, // 13
        { role: "semantic" }, // 14
        { role: "semantic" }, // 15
        { role: "semantic" }, // 16
        { role: "semantic" }, // 17
        { role: "semantic" } // 18
      ]
    },
    {
      char: "刊",
      grade: 5,
      gyo: "か",
      sortKana: "かん",
      on: ["カン"],
      kun: [],
      category: "形声",
      semanticPart: "刀",
      phoneticPart: "干",
      memo: "刀（刃物）の意味と、音を表す「干（カン）」を合わせた字",
      memoParts: [
        { text: "刀", role: "semantic" },
        { text: "（刃物）の意味と、音を表す「" },
        { text: "干", role: "phonetic" },
        { text: "（カン）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" } // 5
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
