/* 漢字の成り立ち（app17）— 小学5年生 バッチ 3
 * 収録字（24字）: 険・検・限・現・減・故・個・護・効・厚・耕・航・鉱・構・興・講・告・混・査・再・災・妻・採・際
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（形声文字の音符・意符）
  const componentOrigins = {
    "⻖": "丘や段になった道を表す形で、かげや土地を表す部首（こざとへん）。",
    "僉": "人々が口をそろえる形から、険・検などの音を表す部品。",
    "咸": "武器と口を合わせた形で、減・感などの音を表す部品。",
    "攴": "手に棒を持って打つ形を表し、動作を表す部首（ぼくづくり）。",
    "固": "囲いの中に古いものをおさめる形で、固いことや個の音を表す部品。",
    "蒦": "鳥を手でつかむ形から、護の音を表す部品。",
    "交": "足を組んで交差する人の形を表し、効・校などの音を表す部品。",
    "𣆪": "厚いことや熟成を表す古い形で、厚の音を表す部品。",
    "耒": "土を掘り返す農具の形を表し、耕や農業を表す部首（すきへん）。",
    "舟": "船の形を表し、船や航海を表す部首（ふねへん）。",
    "亢": "人の首から下の棒状の部分を表し、航・抗などの音を表す部品。",
    "金": "金属のきらめきや鉱物を表し、金属を表す部首（かねへん）。",
    "冓": "木を組んだ形を表し、構・講などの音を表す部品。",
    "昆": "日と比を合わせた形で、混・昆などの音を表す部品。",
    "且": "神にささげる台の形から、査・祖などの音を表す部品。",
    "巛": "川の流れを表す形で、災の音を表す部品。",
    "采": "手で木の実を摘む形を表し、採・菜などの音を表す部品。",
    "祭": "肉と手と祭壇を合わせ、神にまつることを表す字。際の音を表す部品。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "険": {
      title: "なぜ「険」はこの形・意味に？",
      sections: [
        { heading: "かげと音の「僉」", body: "「険」は「險」の略字です。丘やかげを表す「⻖」と、音を表す「僉（ケン）」を合わせた形声文字で、山路のけわしさを表します。" },
        { heading: "けわしい・あぶない意味と使い方", body: "山や坂が急で通りにくいこと、また油断できないことを意味し、「険しい」「危険」「保険」などの言葉に使われます。音読みは「ケン」、訓読みは「けわしい」です。" }
      ]
    },
    "検": {
      title: "なぜ「検」はこの形・意味に？",
      sections: [
        { heading: "木と音の「僉」", body: "「検」は「檢」の略字です。木を表す「木」と、音を表す「僉（ケン）」を合わせた形声文字で、木の札にしるして調べることを表しました。" },
        { heading: "しらべる意味と使い方", body: "くわしく調べること、また調べて取り締まることを意味し、「検査」「検討」「点検」などの言葉に使われます。音読みは「ケン」、訓読みは「しらべる」です。" }
      ]
    },
    "限": {
      title: "なぜ「限」はこの形・意味に？",
      sections: [
        { heading: "かげと音の「艮」", body: "「限」は、丘やかげを表す「⻖」と、音を表す「艮（ゲン）」を合わせた形声文字です。かげで道がせばまることから、区切りを表すようになりました。" },
        { heading: "かぎる・範囲の意味と使い方", body: "ここまでと区切りをつけること、その区切りを意味し、「限定」「限界」「制限」などの言葉に使われます。音読みは「ゲン」、訓読みは「かぎる」「かぎり」です。" }
      ]
    },
    "現": {
      title: "なぜ「現」はこの形・意味に？",
      sections: [
        { heading: "玉と音の「見」", body: "「現」は、みがき上げた玉を表す「王（玉）」と、音を表す「見（ゲン）」を合わせた形声文字です。玉の光が外に表れて見えることを表しました。" },
        { heading: "あらわれる・現在の意味と使い方", body: "姿や形が外に表れること、また今あることを意味し、「現れる」「現在」「表現」などの言葉に使われます。音読みは「ゲン」、訓読みは「あらわれる」「あらわす」です。" }
      ]
    },
    "減": {
      title: "なぜ「減」はこの形・意味に？",
      sections: [
        { heading: "水と音の「咸」", body: "「減」は、水を表す「氵」と、音を表す「咸（ゲン）」を合わせた形声文字です。器の水が少なくなっていく様子を表します。" },
        { heading: "へる・少なくする意味と使い方", body: "数や量が少なくなること、また少なくすることを意味し、「減少」「削減」「加減」などの言葉に使われます。音読みは「ゲン」、訓読みは「へる」「へらす」です。" }
      ]
    },
    "故": {
      title: "なぜ「故」はこの形・意味に？",
      sections: [
        { heading: "働きを表す「攵」と音の「古」", body: "「故」は、手で働きかけることを表す「攵」と、音を表す「古（コ）」を合わせた形声文字です。もとは何かを行った理由やわけを表しました。" },
        { heading: "わけ・理由・もとの意味と使い方", body: "理由やわけ、また以前のことを意味し、「理由」「故意」「故郷」などの言葉に使われます。音読みは「コ」、訓読みは「ゆえ」「ふるい」です。" }
      ]
    },
    "個": {
      title: "なぜ「個」はこの形・意味に？",
      sections: [
        { heading: "人と音の「固」", body: "「個」は、人を表す「亻」と、音を表す「固（コ）」を合わせた形声文字です。一つ一つ別々にまとまったものを表します。" },
        { heading: "ひとつ・ひとりの意味と使い方", body: "物を数えるときのひとまとまり、また人や物を一つずつ示すことを意味し、「個人」「個別」「一個」などの言葉に使われます。音読みは「コ」です。" }
      ]
    },
    "護": {
      title: "なぜ「護」はこの形・意味に？",
      sections: [
        { heading: "ことばと音の「蒦」", body: "「護」は、ことばを表す「言」と、音を表す「蒦（ゴ）」を合わせた形声文字です。ことばや見張りで身を守ることを表します。" },
        { heading: "まもる意味と使い方", body: "危害を受けないように守ること、また守るための働きを意味し、「保護」「護衛」「弁護」などの言葉に使われます。音読みは「ゴ」、訓読みは「まもる」です。" }
      ]
    },
    "効": {
      title: "なぜ「効」はこの形・意味に？",
      sections: [
        { heading: "力と音の「交」", body: "「効」は、力を表す「力」と、音を表す「交（コウ）」を合わせた形声文字です。力を出したときに表れる成果を表します。" },
        { heading: "ききめ・効果の意味と使い方", body: "行ったことによって得られるよい結果や働きを意味し、「効果」「効率」「有効」などの言葉に使われます。音読みは「コウ」、訓読みは「きく」「ききめ」です。" }
      ]
    },
    "厚": {
      title: "なぜ「厚」はこの形・意味に？",
      sections: [
        { heading: "がけと音の「𣆪」", body: "「厚」は、がけを表す「厂」と、音を表す「𣆪（コウ）」を合わせた形声文字です。もとは崖の下で酒をねかせて熟成させることを表したともいわれます。" },
        { heading: "あつい・心のこまやかな意味と使い方", body: "物の上下や左右のへだたりが大きいこと、また人情がこまやかなことを意味し、「厚さ」「厚着」「濃厚」などの言葉に使われます。音読みは「コウ」、訓読みは「あつい」です。" }
      ]
    },
    "耕": {
      title: "なぜ「耕」はこの形・意味に？",
      sections: [
        { heading: "農具の「耒」と音の「井」", body: "「耕」は、土を掘り返す農具を表す「耒」と、音を表す「井（コウ）」を合わせた形声文字です。田畑の土をやわらかくすることを表します。" },
        { heading: "たがやす意味と使い方", body: "田畑の土を掘り返して作物を作りやすくすることを意味し、「耕作」「耕地」「農耕」などの言葉に使われます。音読みは「コウ」、訓読みは「たがやす」です。" }
      ]
    },
    "航": {
      title: "なぜ「航」はこの形・意味に？",
      sections: [
        { heading: "船と音の「亢」", body: "「航」は、船を表す「舟」と、音を表す「亢（コウ）」を合わせた形声文字です。船を水の上で進ませることを表します。" },
        { heading: "わたる・空を行く意味と使い方", body: "船や飛行機で水や空をわたることを意味し、「航海」「航空」「航路」などの言葉に使われます。音読みは「コウ」です。" }
      ]
    },
    "鉱": {
      title: "なぜ「鉱」はこの形・意味に？",
      sections: [
        { heading: "金属と旧字の「廣」", body: "「鉱」は旧字『鑛』の略字です。金属を表す「金」と、音を表す「廣（コウ）」を合わせた形声文字で、新字体では右側の「廣」が「広」に略されました。掘り出した鉱石を表します。" },
        { heading: "鉱石・鉱山の意味と使い方", body: "金属などを含む石や、それを掘る場所を意味し、「鉱石」「鉱山」「鉄鉱」などの言葉に使われます。音読みは「コウ」、訓読みは「あらがね」です。" }
      ]
    },
    "構": {
      title: "なぜ「構」はこの形・意味に？",
      sections: [
        { heading: "木と音の「冓」", body: "「構」は、木を表す「木」と、音を表す「冓（コウ）」を合わせた形声文字です。木を組み合わせて組み立てることを表します。" },
        { heading: "組み立てる・準備する意味と使い方", body: "部品を組み立てて作ること、また準備を整えることを意味し、「構造」「構成」「機構」などの言葉に使われます。音読みは「コウ」、訓読みは「かまえる」「かまう」です。" }
      ]
    },
    "興": {
      title: "なぜ「興」はこの形・意味に？",
      sections: [
        { heading: "四つの手で持ち上げる形", body: "「興」は、もとは四つの手で担架を左右から持ち上げる様子をかたどった象形文字です。そこから物事を盛んに起こす意味を表すようになりました。" },
        { heading: "おこる・盛んにする意味と使い方", body: "物事を始めること、また盛んにすること、楽しむことを意味し、「興奮」「復興」「興味」などの言葉に使われます。音読みは「コウ」「キョウ」、訓読みは「おこる」「おこす」です。" }
      ]
    },
    "講": {
      title: "なぜ「講」はこの形・意味に？",
      sections: [
        { heading: "ことばと音の「冓」", body: "「講」は、ことばを表す「言」と、音を表す「冓（コウ）」を合わせた形声文字です。言葉を組み立てて説き明かすことを表します。" },
        { heading: "説く・学ぶ意味と使い方", body: "多くの人の前で説明すること、また学び習うことを意味し、「講義」「講演」「講座」などの言葉に使われます。音読みは「コウ」です。" }
      ]
    },
    "告": {
      title: "なぜ「告」はこの形・意味に？",
      sections: [
        { heading: "牛と口の形", body: "「告」は、牛を表す「牛」と、口を表す「口」を合わせた会意文字です。神に牛をささげて、そのことを口で告げる様子を表します。" },
        { heading: "つげる・知らせる意味と使い方", body: "相手に知らせること、また申し上げることを意味し、「報告」「広告」「通告」などの言葉に使われます。音読みは「コク」、訓読みは「つげる」です。" }
      ]
    },
    "混": {
      title: "なぜ「混」はこの形・意味に？",
      sections: [
        { heading: "水と音の「昆」", body: "「混」は、水を表す「氵」と、音を表す「昆（コン）」を合わせた形声文字です。水が入りまじる様子を表します。" },
        { heading: "まじる・まざる意味と使い方", body: "ちがうものが一つに入りまじること、また入りまぜることを意味し、「混合」「混雑」「混同」などの言葉に使われます。音読みは「コン」、訓読みは「まじる」「まぜる」です。" }
      ]
    },
    "査": {
      title: "なぜ「査」はこの形・意味に？",
      sections: [
        { heading: "木と音の「且」", body: "「査」は、木を表す「木」と、音を表す「且（サ）」を合わせた形声文字です。もとは水に浮かべるいかだを表し、のちに調べる意味に用いました。" },
        { heading: "しらべる意味と使い方", body: "細かいところまで調べること、また取り締まることを意味し、「調査」「検査」「監査」などの言葉に使われます。音読みは「サ」です。" }
      ]
    },
    "再": {
      title: "なぜ「再」はこの形・意味に？",
      sections: [
        { heading: "一つの物を持ち上げる形", body: "「再」は、一つの物を持ち上げることで左右の足が同時に上がる様子をかたどった象形文字です。そこから二度目、くり返すことを表すようになりました。" },
        { heading: "ふたたび・もう一度の意味と使い方", body: "同じことがもう一度行われることを意味し、「再開」「再生」「再来」などの言葉に使われます。音読みは「サイ」、訓読みは「ふたたび」です。" }
      ]
    },
    "災": {
      title: "なぜ「災」はこの形・意味に？",
      sections: [
        { heading: "火と音の「巛」", body: "「災」は、火を表す「火」と、音を表す「巛（サイ）」を合わせた形声文字です。もとは洪水や火事など、人に害をもたらすものを表しました。" },
        { heading: "わざわい・災害の意味と使い方", body: "自然の力などによって起こる被害や不幸を意味し、「災害」「火災」「災難」などの言葉に使われます。音読みは「サイ」、訓読みは「わざわい」です。" }
      ]
    },
    "妻": {
      title: "なぜ「妻」はこの形・意味に？",
      sections: [
        { heading: "髪に手を触れる女性の形", body: "「妻」は、髪飾りをつけた女性の姿や、その髪に手を触れる様子をかたどった象形文字です。そこから結婚した相手の女性を表すようになりました。" },
        { heading: "つま・さいの意味と使い方", body: "結婚している相手の女性を意味し、「妻」「夫妻」「愛妻」などの言葉に使われます。音読みは「サイ」、訓読みは「つま」です。" }
      ]
    },
    "採": {
      title: "なぜ「採」はこの形・意味に？",
      sections: [
        { heading: "手と音の「采」", body: "「採」は、手を表す「扌」と、音を表す「采（サイ）」を合わせた形声文字です。手で摘み取ることを表します。" },
        { heading: "とる・取り上げる意味と使い方", body: "必要なものを取り出すこと、また取り上げて用いることを意味し、「採用」「採集」「取材」などの言葉に使われます。音読みは「サイ」、訓読みは「とる」です。" }
      ]
    },
    "際": {
      title: "なぜ「際」はこの形・意味に？",
      sections: [
        { heading: "かげと音の「祭」", body: "「際」は、丘やかげを表す「⻖」と、音を表す「祭（サイ）」を合わせた形声文字です。二つのものが接するところを表します。" },
        { heading: "きわ・あいだ・折の意味と使い方", body: "物と物との境やあいだ、また何かが行われるその時に意味し、「際立つ」「国際」「この際」などの言葉に使われます。音読みは「サイ」、訓読みは「きわ」です。" }
      ]
    }
  };

  // 24字の登録データ（軽量 v1 メタデータ。s2 は末尾の Core.withKvgModern で付与）
  const items = [
    {
      char: "険",
      grade: 5,
      gyo: "か",
      sortKana: "けわしい",
      on: ["ケン"],
      kun: ["けわ・しい"],
      category: "形声",
      semanticPart: "⻖",
      phoneticPart: "僉",
      memo: "⻖（丘・かげ）の意味と、音を表す「僉（ケン）」を合わせた「險」の略字",
      memoParts: [
        { text: "⻖", role: "semantic" },
        { text: "（丘・かげ）の意味と、音を表す「" },
        { text: "僉", role: "phonetic" },
        { text: "（ケン）」を合わせた「險」の略字" }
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
      char: "検",
      grade: 5,
      gyo: "さ",
      sortKana: "しらべる",
      on: ["ケン"],
      kun: ["しら・べる"],
      category: "形声",
      semanticPart: "木",
      phoneticPart: "僉",
      memo: "木（木）の意味と、音を表す「僉（ケン）」を合わせた「檢」の略字",
      memoParts: [
        { text: "木", role: "semantic" },
        { text: "（木）の意味と、音を表す「" },
        { text: "僉", role: "phonetic" },
        { text: "（ケン）」を合わせた「檢」の略字" }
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
        { role: "phonetic" }, // 11
        { role: "phonetic" } // 12
      ]
    },
    {
      char: "限",
      grade: 5,
      gyo: "か",
      sortKana: "かぎる",
      on: ["ゲン"],
      kun: ["かぎ・る","かぎ・り"],
      category: "形声",
      semanticPart: "⻖",
      phoneticPart: "艮",
      memo: "⻖（丘・くぎり）の意味と、音を表す「艮（ゲン）」を合わせた字",
      memoParts: [
        { text: "⻖", role: "semantic" },
        { text: "（丘・くぎり）の意味と、音を表す「" },
        { text: "艮", role: "phonetic" },
        { text: "（ゲン）」を合わせた字" }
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
        { role: "phonetic" } // 9
      ]
    },
    {
      char: "現",
      grade: 5,
      gyo: "あ",
      sortKana: "あらわれる",
      on: ["ゲン"],
      kun: ["あらわ・れる","あらわ・す"],
      category: "形声",
      semanticPart: "王",
      phoneticPart: "見",
      memo: "王（玉）の意味と、音を表す「見（ゲン）」を合わせた字",
      memoParts: [
        { text: "王", role: "semantic" },
        { text: "（玉）の意味と、音を表す「" },
        { text: "見", role: "phonetic" },
        { text: "（ゲン）」を合わせた字" }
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
      char: "減",
      grade: 5,
      gyo: "は",
      sortKana: "へる",
      on: ["ゲン"],
      kun: ["へ・る","へ・らす"],
      category: "形声",
      semanticPart: "氵",
      phoneticPart: "咸",
      memo: "氵（水）の意味と、音を表す「咸（ゲン）」を合わせた字",
      memoParts: [
        { text: "氵", role: "semantic" },
        { text: "（水）の意味と、音を表す「" },
        { text: "咸", role: "phonetic" },
        { text: "（ゲン）」を合わせた字" }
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
      char: "故",
      grade: 5,
      gyo: "や",
      sortKana: "ゆえ",
      on: ["コ"],
      kun: ["ゆえ","ふる・い","もと"],
      category: "形声",
      semanticPart: "攵",
      phoneticPart: "古",
      memo: "攵（手を加える働き）の意味と、音を表す「古（コ）」を合わせた字",
      memoParts: [
        { text: "攵", role: "semantic" },
        { text: "（手を加える働き）の意味と、音を表す「" },
        { text: "古", role: "phonetic" },
        { text: "（コ）」を合わせた字" }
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
        { role: "semantic" } // 9
      ]
    },
    {
      char: "個",
      grade: 5,
      gyo: "か",
      sortKana: "こ",
      on: ["コ"],
      kun: [],
      category: "形声",
      semanticPart: "亻",
      phoneticPart: "固",
      memo: "亻（人）の意味と、音を表す「固（コ）」を合わせた字",
      memoParts: [
        { text: "亻", role: "semantic" },
        { text: "（人）の意味と、音を表す「" },
        { text: "固", role: "phonetic" },
        { text: "（コ）」を合わせた字" }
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
        { role: "phonetic" } // 10
      ]
    },
    {
      char: "護",
      grade: 5,
      gyo: "ま",
      sortKana: "まもる",
      on: ["ゴ"],
      kun: ["まも・る"],
      category: "形声",
      semanticPart: "言",
      phoneticPart: "蒦",
      memo: "言（ことば）の意味と、音を表す「蒦（ゴ）」を合わせた字",
      memoParts: [
        { text: "言", role: "semantic" },
        { text: "（ことば）の意味と、音を表す「" },
        { text: "蒦", role: "phonetic" },
        { text: "（ゴ）」を合わせた字" }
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
        { role: "phonetic" }, // 19
        { role: "phonetic" } // 20
      ]
    },
    {
      char: "効",
      grade: 5,
      gyo: "か",
      sortKana: "きく",
      on: ["コウ"],
      kun: ["き・く","ききめ"],
      category: "形声",
      semanticPart: "力",
      phoneticPart: "交",
      memo: "力（力）の意味と、音を表す「交（コウ）」を合わせた字",
      memoParts: [
        { text: "力", role: "semantic" },
        { text: "（力）の意味と、音を表す「" },
        { text: "交", role: "phonetic" },
        { text: "（コウ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "semantic" }, // 7
        { role: "semantic" } // 8
      ]
    },
    {
      char: "厚",
      grade: 5,
      gyo: "あ",
      sortKana: "あつい",
      on: ["コウ"],
      kun: ["あつ・い"],
      category: "形声",
      semanticPart: "厂",
      phoneticPart: "𣆪",
      memo: "厂（がけ）の意味と、音を表す「𣆪（コウ）」を合わせた字",
      memoParts: [
        { text: "厂", role: "semantic" },
        { text: "（がけ）の意味と、音を表す「" },
        { text: "𣆪", role: "phonetic" },
        { text: "（コウ）」を合わせた字" }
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
        { role: "phonetic" } // 9
      ]
    },
    {
      char: "耕",
      grade: 5,
      gyo: "た",
      sortKana: "たがやす",
      on: ["コウ"],
      kun: ["たがや・す"],
      category: "形声",
      semanticPart: "耒",
      phoneticPart: "井",
      memo: "耒（すき）の意味と、音を表す「井（コウ）」を合わせた字",
      memoParts: [
        { text: "耒", role: "semantic" },
        { text: "（すき）の意味と、音を表す「" },
        { text: "井", role: "phonetic" },
        { text: "（コウ）」を合わせた字" }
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
      char: "航",
      grade: 5,
      gyo: "か",
      sortKana: "こう",
      on: ["コウ"],
      kun: [],
      category: "形声",
      semanticPart: "舟",
      phoneticPart: "亢",
      memo: "舟（船）の意味と、音を表す「亢（コウ）」を合わせた字",
      memoParts: [
        { text: "舟", role: "semantic" },
        { text: "（船）の意味と、音を表す「" },
        { text: "亢", role: "phonetic" },
        { text: "（コウ）」を合わせた字" }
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
      char: "鉱",
      grade: 5,
      gyo: "あ",
      sortKana: "あらがね",
      on: ["コウ"],
      kun: ["あらがね"],
      category: "形声",
      semanticPart: "金",
      phoneticPart: "広",
      memo: "金（金属）の意味と、音を表す「広（コウ）」（旧字『鑛』では音符「廣（コウ）」）を合わせた略字",
      memoParts: [
        { text: "金", role: "semantic" },
        { text: "（金属）の意味と、音を表す「" },
        { text: "広", role: "phonetic" },
        { text: "（コウ）」（旧字『鑛』では音符「廣（コウ）」）を合わせた略字" }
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
      char: "構",
      grade: 5,
      gyo: "か",
      sortKana: "かまえる",
      on: ["コウ"],
      kun: ["かま・える","かま・う"],
      category: "形声",
      semanticPart: "木",
      phoneticPart: "冓",
      memo: "木（木）の意味と、音を表す「冓（コウ）」を合わせた字",
      memoParts: [
        { text: "木", role: "semantic" },
        { text: "（木）の意味と、音を表す「" },
        { text: "冓", role: "phonetic" },
        { text: "（コウ）」を合わせた字" }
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
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" } // 14
      ]
    },
    {
      char: "興",
      grade: 5,
      gyo: "あ",
      sortKana: "おこる",
      on: ["コウ","キョウ"],
      kun: ["おこ・る","おこ・す"],
      category: "象形",
      memo: "四つの手で担架を持ち上げる様子を表した字",
      memoParts: [
        { text: "四つの手で担架を持ち上げる様子を表した字" }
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
        { role: "main" }, // 15
        { role: "main" } // 16
      ]
    },
    {
      char: "講",
      grade: 5,
      gyo: "か",
      sortKana: "こう",
      on: ["コウ"],
      kun: [],
      category: "形声",
      semanticPart: "言",
      phoneticPart: "冓",
      memo: "言（ことば）の意味と、音を表す「冓（コウ）」を合わせた字",
      memoParts: [
        { text: "言", role: "semantic" },
        { text: "（ことば）の意味と、音を表す「" },
        { text: "冓", role: "phonetic" },
        { text: "（コウ）」を合わせた字" }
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
      char: "告",
      grade: 5,
      gyo: "た",
      sortKana: "つげる",
      on: ["コク"],
      kun: ["つ・げる"],
      category: "会意",
      memo: "牛と口を合わせ、牛を神にささげて告げる様子を表す字",
      memoParts: [
        { text: "牛と口を合わせ、牛を神にささげて告げる様子を表す字" }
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
      char: "混",
      grade: 5,
      gyo: "ま",
      sortKana: "まじる",
      on: ["コン"],
      kun: ["ま・じる","ま・ぜる","こ・む"],
      category: "形声",
      semanticPart: "氵",
      phoneticPart: "昆",
      memo: "氵（水）の意味と、音を表す「昆（コン）」を合わせた字",
      memoParts: [
        { text: "氵", role: "semantic" },
        { text: "（水）の意味と、音を表す「" },
        { text: "昆", role: "phonetic" },
        { text: "（コン）」を合わせた字" }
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
      char: "査",
      grade: 5,
      gyo: "さ",
      sortKana: "さ",
      on: ["サ"],
      kun: [],
      category: "形声",
      semanticPart: "木",
      phoneticPart: "且",
      memo: "木（木）の意味と、音を表す「且（サ）」を合わせた字",
      memoParts: [
        { text: "木", role: "semantic" },
        { text: "（木）の意味と、音を表す「" },
        { text: "且", role: "phonetic" },
        { text: "（サ）」を合わせた字" }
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
      char: "再",
      grade: 5,
      gyo: "は",
      sortKana: "ふたたび",
      on: ["サイ","サ"],
      kun: ["ふたた・び"],
      category: "象形",
      memo: "一つの物を持ち上げ、左右の足が同時に上がる様子を表した字",
      memoParts: [
        { text: "一つの物を持ち上げ、左右の足が同時に上がる様子を表した字" }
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
      char: "災",
      grade: 5,
      gyo: "わ",
      sortKana: "わざわい",
      on: ["サイ"],
      kun: ["わざわ・い"],
      category: "形声",
      semanticPart: "火",
      phoneticPart: "巛",
      memo: "火（火）の意味と、音を表す「巛（サイ）」を合わせた字",
      memoParts: [
        { text: "火", role: "semantic" },
        { text: "（火）の意味と、音を表す「" },
        { text: "巛", role: "phonetic" },
        { text: "（サイ）」を合わせた字" }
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
      char: "妻",
      grade: 5,
      gyo: "た",
      sortKana: "つま",
      on: ["サイ"],
      kun: ["つま"],
      category: "象形",
      memo: "髪飾りをつけた女性の姿を表した字",
      memoParts: [
        { text: "髪飾りをつけた女性の姿を表した字" }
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
      char: "採",
      grade: 5,
      gyo: "た",
      sortKana: "とる",
      on: ["サイ"],
      kun: ["と・る"],
      category: "形声",
      semanticPart: "扌",
      phoneticPart: "采",
      memo: "扌（手）の意味と、音を表す「采（サイ）」を合わせた字",
      memoParts: [
        { text: "扌", role: "semantic" },
        { text: "（手）の意味と、音を表す「" },
        { text: "采", role: "phonetic" },
        { text: "（サイ）」を合わせた字" }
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
      char: "際",
      grade: 5,
      gyo: "か",
      sortKana: "きわ",
      on: ["サイ"],
      kun: ["きわ"],
      category: "形声",
      semanticPart: "⻖",
      phoneticPart: "祭",
      memo: "⻖（かげ・さかい）の意味と、音を表す「祭（サイ）」を合わせた字",
      memoParts: [
        { text: "⻖", role: "semantic" },
        { text: "（かげ・さかい）の意味と、音を表す「" },
        { text: "祭", role: "phonetic" },
        { text: "（サイ）」を合わせた字" }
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
