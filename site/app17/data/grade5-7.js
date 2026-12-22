/* 漢字の成り立ち（app17）— 小学5年生 バッチ 7
 * 収録字（24字）: 堂・銅・導・得・毒・独・任・燃・能・破・犯・判・版・比・肥・非・費・備・評・貧・布・婦・武・復
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（形声文字の音符・意符）
  const componentOrigins = {
    "同": "囲いの中に口を置いた形で、同じであることを表す字。銅の音を表す部品。",
    "道": "道を行く「辶」と音の「首」を合わせた字。導の音を表す部品。",
    "㝵": "手に入れることを表す形から生まれ、得の音を表す部品。",
    "蜀": "虫と目の形を合わせた形から生まれ、属・独の音を表す部品。",
    "壬": "人が任務をになう形を表し、任の音を表す部品。",
    "然": "火で犬の肉を焼く形を表し、燃の音を表す部品。",
    "皮": "動物の皮を手で引きはがす形を表し、破・波などの音を表す部品。",
    "㔾": "人がひざまずく形を表し、犯の音を表す部品。",
    "半": "牛を二つに分けた形を表し、判・版などの音を表す部品。",
    "片": "木を半分に割った形を表し、片面や板を表す部首。",
    "反": "がけに手をかける形を表し、版・返などの音を表す部品。",
    "巴": "虫がとぐろを巻いた形を表し、肥の音を表す部品。",
    "弗": "二本の弓を縄でしばった形を表し、費の音を表す部品。",
    "𤰈": "矢を入れる道具を背負う様子を表す古い形で、備の音を表す部品。",
    "平": "息を長く吐いて平らになる様子を表し、評の音を表す部品。",
    "分": "刀で物を二つに分ける形を表し、貧・粉などの音を表す部品。",
    "父": "手に斧を持つ人の形を表し、布の音を表す部品。",
    "帚": "ほうきの形を表し、婦の音を表す部品。",
    "复": "行っては帰ることを表す形から生まれ、復・複の音を表す部品。",
    "寸": "手首のところに印をつけた形を表し、長さの単位やまとめることを表す部首。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "堂": {
      title: "なぜ「堂」はこの形・意味に？",
      sections: [
        { heading: "土の台と音の「尚」", body: "「堂」は、土の台を表す「土」と、音を表す「尚（ドウ）」を合わせた形声文字です。もとは神をまつる高い建物を表しました。" },
        { heading: "広い建物・堂々の意味と使い方", body: "大きく立派な建物や、表から見える広い部屋を意味し、「講堂」「食堂」「堂々」などの言葉に使われます。音読みは「ドウ」です。" }
      ]
    },
    "銅": {
      title: "なぜ「銅」はこの形・意味に？",
      sections: [
        { heading: "金属と音の「同」", body: "「銅」は、金属を表す「金」と、音を表す「同（ドウ）」を合わせた形声文字です。赤みがかった金属である銅を表します。" },
        { heading: "あかがね・銅の使い方", body: "電気や熱をよく通す金属で、硬貨や電線などに使われる銅を意味し、「銅貨」「銅像」「青銅」などの言葉に使われます。音読みは「ドウ」です。" }
      ]
    },
    "導": {
      title: "なぜ「導」はこの形・意味に？",
      sections: [
        { heading: "手と音の「道」", body: "「導」は、手でまとめることを表す「寸」と、音を表す「道（ドウ）」を合わせた形声文字です。道を教えて手引きすることを表します。" },
        { heading: "みちびく・案内する意味と使い方", body: "進むべき方向を教えて案内することを意味し、「指導」「案内」「導入」などの言葉に使われます。音読みは「ドウ」、訓読みは「みちびく」です。" }
      ]
    },
    "得": {
      title: "なぜ「得」はこの形・意味に？",
      sections: [
        { heading: "道を歩く「彳」と音の「㝵」", body: "「得」は、道を歩くことを表す「彳」と、音を表す「㝵（トク）」を合わせた形声文字です。手に入れることを表します。" },
        { heading: "える・理解する意味と使い方", body: "手に入れること、またわかることを意味し、「所得」「得意」「納得」などの言葉に使われます。音読みは「トク」、訓読みは「える」「うる」です。" }
      ]
    },
    "毒": {
      title: "なぜ「毒」はこの形・意味に？",
      sections: [
        { heading: "飾りをつけた人の形", body: "「毒」は、もとは頭に羽毛の飾りをつけた女性の姿をかたどった象形文字でした。のちに、からだに害をあたえるものを意味するようになりました。" },
        { heading: "どく・害をあたえるものの意味と使い方", body: "からだや命に害をあたえるものを意味し、「毒物」「中毒」「消毒」などの言葉に使われます。音読みは「ドク」です。" }
      ]
    },
    "独": {
      title: "なぜ「独」はこの形・意味に？",
      sections: [
        { heading: "犬と音の「蜀」", body: "「独」は「獨」の略字です。犬を表す「⺨」と、音を表す「蜀（ドク）」を合わせた形声文字で、にらみ合って一つだけ残ることを表しました。" },
        { heading: "ひとり・だけの意味と使い方", body: "たった一つや一人であること、また自分だけのものを意味し、「独り」「独自」「独立」などの言葉に使われます。音読みは「ドク」、訓読みは「ひとり」です。" }
      ]
    },
    "任": {
      title: "なぜ「任」はこの形・意味に？",
      sections: [
        { heading: "人と音の「壬」", body: "「任」は、人を表す「亻」と、音を表す「壬（ニン）」を合わせた形声文字です。人に仕事をゆだねることを表します。" },
        { heading: "まかせる・つとめの意味と使い方", body: "仕事や役目を人にゆだねること、また自分が引き受けることを意味し、「責任」「任務」「任命」などの言葉に使われます。音読みは「ニン」、訓読みは「まかせる」「まかす」です。" }
      ]
    },
    "燃": {
      title: "なぜ「燃」はこの形・意味に？",
      sections: [
        { heading: "火と音の「然」", body: "「燃」は、火を表す「火」と、音を表す「然（ネン）」を合わせた形声文字です。もとは「然」だけで燃えることを表していましたが、火を加えました。" },
        { heading: "もえる・もやす意味と使い方", body: "物が火をだして燃えること、また火をつけることを意味し、「燃焼」「燃料」「点火」などの言葉に使われます。音読みは「ネン」、訓読みは「もえる」「もやす」です。" }
      ]
    },
    "能": {
      title: "なぜ「能」はこの形・意味に？",
      sections: [
        { heading: "熊に似た動物の形", body: "「能」は、もとは熊に似た動物の姿をかたどった象形文字でした。のちに「できる」という意味に用いられるようになりました。" },
        { heading: "できる・はたらきの意味と使い方", body: "何かをすることができること、またそのはたらきを意味し、「能力」「機能」「才能」などの言葉に使われます。音読みは「ノウ」です。" }
      ]
    },
    "破": {
      title: "なぜ「破」はこの形・意味に？",
      sections: [
        { heading: "石と音の「皮」", body: "「破」は、石を表す「石」と、音を表す「皮（ハ）」を合わせた形声文字です。石が割れてこわれることを表します。" },
        { heading: "やぶる・こわす意味と使い方", body: "物をこわしたり、やぶったりすること、また記録を更新することを意味し、「破壊」「突破」「破片」などの言葉に使われます。音読みは「ハ」、訓読みは「やぶる」「やぶれる」です。" }
      ]
    },
    "犯": {
      title: "なぜ「犯」はこの形・意味に？",
      sections: [
        { heading: "犬と音の「㔾」", body: "「犯」は、犬を表す「⺨」と、音を表す「㔾（ハン）」を合わせた形声文字です。犬が人や決まりにさからうことを表します。" },
        { heading: "おかす・罪をおかす意味と使い方", body: "してはいけないことをすることを意味し、「犯人」「犯罪」「侵犯」などの言葉に使われます。音読みは「ハン」、訓読みは「おかす」です。" }
      ]
    },
    "判": {
      title: "なぜ「判」はこの形・意味に？",
      sections: [
        { heading: "刀で分ける「半」", body: "「判」は、刃物を表す「刀」と、音を表す「半（ハン）」を合わせた形声文字です。物を二つに分けることを表します。" },
        { heading: "わける・わかる意味と使い方", body: "物ごとを区別して考えること、また明らかにすることとを意味し、「判断」「判定」「裁判」などの言葉に使われます。音読みは「ハン」「バン」です。" }
      ]
    },
    "版": {
      title: "なぜ「版」はこの形・意味に？",
      sections: [
        { heading: "板を表す「片」と音の「反」", body: "「版」は、木を割って作った板を表す「片」と、音を表す「反（ハン）」を合わせた形声文字です。もとは印刷する木板を表しました。" },
        { heading: "印刷の板・版の意味と使い方", body: "文字や絵を印刷するための板や、印刷されたものの回数を意味し、「出版」「版本」「初版」などの言葉に使われます。音読みは「ハン」です。" }
      ]
    },
    "比": {
      title: "なぜ「比」はこの形・意味に？",
      sections: [
        { heading: "二人が並ぶ形", body: "「比」は、二人の人や二つのものが並んでくらべ合う様子を表した字です。もとは二人が並び合う姿をかたどったものでした。" },
        { heading: "くらべる・たぐいの意味と使い方", body: "二つ以上のものを並べてくらべること、また並び合うことを意味し、「比較」「比率」「比例」などの言葉に使われます。音読みは「ヒ」、訓読みは「くらべる」です。" }
      ]
    },
    "肥": {
      title: "なぜ「肥」はこの形・意味に？",
      sections: [
        { heading: "肉と音の「巴」", body: "「肥」は、肉を表す「月」と、音を表す「巴（ヒ）」を合わせた形声文字です。肉がついてからだが太ること、また土地がこえることを表します。" },
        { heading: "ふとる・こえる意味と使い方", body: "肉がついて太ること、また土地が作物を作るのに豊かであることを意味し、「肥満」「肥料」「肥沃」などの言葉に使われます。音読みは「ヒ」、訓読みは「ふとる」「こえる」です。" }
      ]
    },
    "非": {
      title: "なぜ「非」はこの形・意味に？",
      sections: [
        { heading: "左右に分かれた羽の形", body: "「非」は、もとは人が背き合う様子や、鳥の両方の羽を左右に分けてかたどった象形文字です。そこから、正しくないこと、否定的な意味を表すようになりました。" },
        { heading: "ひ・正しくない意味と使い方", body: "正しくないこと、またはそうでないことを意味し、「非常」「是非」「非行」などの言葉に使われます。音読みは「ヒ」です。" }
      ]
    },
    "費": {
      title: "なぜ「費」はこの形・意味に？",
      sections: [
        { heading: "お金を表す「貝」と音の「弗」", body: "「費」は、お金を表す「貝」と、音を表す「弗（ヒ）」を合わせた形声文字です。お金や物を使い去ることを表します。" },
        { heading: "ついやす・費用の意味と使い方", body: "お金や時間などを使い去ること、また使うのに必要なものを意味し、「費用」「消費」「経費」などの言葉に使われます。音読みは「ヒ」、訓読みは「ついやす」です。" }
      ]
    },
    "備": {
      title: "なぜ「備」はこの形・意味に？",
      sections: [
        { heading: "人と音の「𤰈」", body: "「備」は、人を表す「亻」と、音を表す「𤰈（ビ）」を合わせた形声文字です。もとは矢を入れる道具を背負った人を表したともいわれます。" },
        { heading: "そなえる・用意する意味と使い方", body: "いざというときに困らないよう用意すること、またそなわっていることを意味し、「準備」「設備」「防備」などの言葉に使われます。音読みは「ビ」、訓読みは「そなえる」「そなわる」です。" }
      ]
    },
    "評": {
      title: "なぜ「評」はこの形・意味に？",
      sections: [
        { heading: "ことばと音の「平」", body: "「評」は、ことばを表す「言」と、音を表す「平（ヒョウ）」を合わせた形声文字です。ことばで公平に論じることを表します。" },
        { heading: "ひょう・論じる意味と使い方", body: "物事のよしあしを論じて意見を述べること、またその意見を意味し、「評価」「評判」「評論」などの言葉に使われます。音読みは「ヒョウ」です。" }
      ]
    },
    "貧": {
      title: "なぜ「貧」はこの形・意味に？",
      sections: [
        { heading: "たからの「貝」と音の「分」", body: "「貧」は、たからを表す「貝」と、音を表す「分（ヒン）」を合わせた形声文字です。たからが分かれて少なくなることを表します。" },
        { heading: "まずしい・乏しい意味と使い方", body: "お金や物が足りないこと、また乏しいことを意味し、「貧しい」「貧富」「貧弱」などの言葉に使われます。音読みは「ヒン」「ビン」、訓読みは「まずしい」です。" }
      ]
    },
    "布": {
      title: "なぜ「布」はこの形・意味に？",
      sections: [
        { heading: "布を表す「巾」と音の「父」", body: "「布」は、布を表す「巾」と、音を表す「父（フ）」を合わせた形声文字です。織った布や、広げることを表します。" },
        { heading: "ぬの・広げる意味と使い方", body: "綿や麻で織った布を意味し、また広く行きわたることを意味し、「布団」「散布」「分布」などの言葉に使われます。音読みは「フ」、訓読みは「ぬの」です。" }
      ]
    },
    "婦": {
      title: "なぜ「婦」はこの形・意味に？",
      sections: [
        { heading: "女と音の「帚」", body: "「婦」は、女を表す「女」と、音を表す「帚（フ）」を合わせた形声文字です。もとはほうきを持つ人を表し、結婚した女性を意味しました。" },
        { heading: "おんな・婦人の意味と使い方", body: "結婚している女性や、おとなの女性を意味し、「婦人」「主婦」「夫婦」などの言葉に使われます。音読みは「フ」です。" }
      ]
    },
    "武": {
      title: "なぜ「武」はこの形・意味に？",
      sections: [
        { heading: "ほこと足の形", body: "「武」は、武器のほこを表す「戈」と、進む足を表す「止」を合わせた会意文字です。槍を持って進む戦いの様子を表します。" },
        { heading: "ぶ・戦い・強い力の意味と使い方", body: "戦いや、刃物などの勇ましい力を意味し、「武士」「武力」「武道」などの言葉に使われます。音読みは「ブ」「ム」です。" }
      ]
    },
    "復": {
      title: "なぜ「復」はこの形・意味に？",
      sections: [
        { heading: "道を歩く「彳」と音の「复」", body: "「復」は、道を歩くことを表す「彳」と、音を表す「复（フク）」を合わせた形声文字です。もとの場所にもどることを表します。" },
        { heading: "もどる・くり返す意味と使い方", body: "もとの状態や場所にもどること、またくり返すことを意味し、「復活」「回復」「往復」などの言葉に使われます。音読みは「フク」です。" }
      ]
    }
  };

  // 24字の登録データ（軽量 v1 メタデータ。s2 は末尾の Core.withKvgModern で付与）
  const items = [
    {
      char: "堂",
      grade: 5,
      gyo: "た",
      sortKana: "どう",
      on: ["ドウ"],
      kun: [],
      category: "形声",
      semanticPart: "土",
      phoneticPart: "尚",
      memo: "土（土の台）の意味と、音を表す「尚（ドウ）」を合わせた字",
      memoParts: [
        { text: "土", role: "semantic" },
        { text: "（土の台）の意味と、音を表す「" },
        { text: "尚", role: "phonetic" },
        { text: "（ドウ）」を合わせた字" }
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
      char: "銅",
      grade: 5,
      gyo: "た",
      sortKana: "どう",
      on: ["ドウ"],
      kun: [],
      category: "形声",
      semanticPart: "金",
      phoneticPart: "同",
      memo: "金（金属）の意味と、音を表す「同（ドウ）」を合わせた字",
      memoParts: [
        { text: "金", role: "semantic" },
        { text: "（金属）の意味と、音を表す「" },
        { text: "同", role: "phonetic" },
        { text: "（ドウ）」を合わせた字" }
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
        { role: "phonetic" }, // 13
        { role: "phonetic" } // 14
      ]
    },
    {
      char: "導",
      grade: 5,
      gyo: "ま",
      sortKana: "みちびく",
      on: ["ドウ"],
      kun: ["みちび・く"],
      category: "形声",
      semanticPart: "寸",
      phoneticPart: "道",
      memo: "寸（手でまとめる）の意味と、音を表す「道（ドウ）」を合わせた字",
      memoParts: [
        { text: "寸", role: "semantic" },
        { text: "（手でまとめる）の意味と、音を表す「" },
        { text: "道", role: "phonetic" },
        { text: "（ドウ）」を合わせた字" }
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
        { role: "semantic" } // 15
      ]
    },
    {
      char: "得",
      grade: 5,
      gyo: "あ",
      sortKana: "える",
      on: ["トク"],
      kun: ["え・る","う・る"],
      category: "形声",
      semanticPart: "彳",
      phoneticPart: "㝵",
      memo: "彳（歩く道）の意味と、音を表す「㝵（トク）」を合わせた字",
      memoParts: [
        { text: "彳", role: "semantic" },
        { text: "（歩く道）の意味と、音を表す「" },
        { text: "㝵", role: "phonetic" },
        { text: "（トク）」を合わせた字" }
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
      char: "毒",
      grade: 5,
      gyo: "た",
      sortKana: "どく",
      on: ["ドク"],
      kun: [],
      category: "象形",
      memo: "頭に飾りをつけた女性の姿をかたどった字",
      memoParts: [
        { text: "頭に飾りをつけた女性の姿をかたどった字" }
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
      char: "独",
      grade: 5,
      gyo: "は",
      sortKana: "ひとり",
      on: ["ドク"],
      kun: ["ひと・り"],
      category: "形声",
      semanticPart: "⺨",
      phoneticPart: "蜀",
      memo: "⺨（犬）の意味と、音を表す「蜀（ドク）」を合わせた「獨」の略字",
      memoParts: [
        { text: "⺨", role: "semantic" },
        { text: "（犬）の意味と、音を表す「" },
        { text: "蜀", role: "phonetic" },
        { text: "（ドク）」を合わせた「獨」の略字" }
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
      char: "任",
      grade: 5,
      gyo: "ま",
      sortKana: "まかせる",
      on: ["ニン"],
      kun: ["まか・せる","まか・す"],
      category: "形声",
      semanticPart: "亻",
      phoneticPart: "壬",
      memo: "亻（人）の意味と、音を表す「壬（ニン）」を合わせた字",
      memoParts: [
        { text: "亻", role: "semantic" },
        { text: "（人）の意味と、音を表す「" },
        { text: "壬", role: "phonetic" },
        { text: "（ニン）」を合わせた字" }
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
      char: "燃",
      grade: 5,
      gyo: "ま",
      sortKana: "もえる",
      on: ["ネン"],
      kun: ["も・える","も・やす"],
      category: "形声",
      semanticPart: "火",
      phoneticPart: "然",
      memo: "火（火）の意味と、音を表す「然（ネン）」を合わせた字",
      memoParts: [
        { text: "火", role: "semantic" },
        { text: "（火）の意味と、音を表す「" },
        { text: "然", role: "phonetic" },
        { text: "（ネン）」を合わせた字" }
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
        { role: "phonetic" }, // 14
        { role: "phonetic" }, // 15
        { role: "phonetic" } // 16
      ]
    },
    {
      char: "能",
      grade: 5,
      gyo: "な",
      sortKana: "のう",
      on: ["ノウ"],
      kun: [],
      category: "象形",
      memo: "熊に似た動物の姿をかたどった字",
      memoParts: [
        { text: "熊に似た動物の姿をかたどった字" }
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
      char: "破",
      grade: 5,
      gyo: "や",
      sortKana: "やぶる",
      on: ["ハ"],
      kun: ["やぶ・る","やぶ・れる"],
      category: "形声",
      semanticPart: "石",
      phoneticPart: "皮",
      memo: "石（石）の意味と、音を表す「皮（ハ）」を合わせた字",
      memoParts: [
        { text: "石", role: "semantic" },
        { text: "（石）の意味と、音を表す「" },
        { text: "皮", role: "phonetic" },
        { text: "（ハ）」を合わせた字" }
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
        { role: "phonetic" } // 10
      ]
    },
    {
      char: "犯",
      grade: 5,
      gyo: "あ",
      sortKana: "おかす",
      on: ["ハン"],
      kun: ["おか・す"],
      category: "形声",
      semanticPart: "⺨",
      phoneticPart: "㔾",
      memo: "⺨（犬）の意味と、音を表す「㔾（ハン）」を合わせた字",
      memoParts: [
        { text: "⺨", role: "semantic" },
        { text: "（犬）の意味と、音を表す「" },
        { text: "㔾", role: "phonetic" },
        { text: "（ハン）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" } // 5
      ]
    },
    {
      char: "判",
      grade: 5,
      gyo: "は",
      sortKana: "はん",
      on: ["ハン","バン"],
      kun: [],
      category: "形声",
      semanticPart: "刀",
      phoneticPart: "半",
      memo: "刀（刃物）の意味と、音を表す「半（ハン）」を合わせた字",
      memoParts: [
        { text: "刀", role: "semantic" },
        { text: "（刃物）の意味と、音を表す「" },
        { text: "半", role: "phonetic" },
        { text: "（ハン）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" } // 7
      ]
    },
    {
      char: "版",
      grade: 5,
      gyo: "は",
      sortKana: "はん",
      on: ["ハン"],
      kun: [],
      category: "形声",
      semanticPart: "片",
      phoneticPart: "反",
      memo: "片（木を割った板）の意味と、音を表す「反（ハン）」を合わせた字",
      memoParts: [
        { text: "片", role: "semantic" },
        { text: "（木を割った板）の意味と、音を表す「" },
        { text: "反", role: "phonetic" },
        { text: "（ハン）」を合わせた字" }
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
      char: "比",
      grade: 5,
      gyo: "か",
      sortKana: "くらべる",
      on: ["ヒ"],
      kun: ["くら・べる"],
      category: "会意",
      memo: "二人が並んでくらべ合う様子を表す字",
      memoParts: [
        { text: "二人が並んでくらべ合う様子を表す字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" } // 4
      ]
    },
    {
      char: "肥",
      grade: 5,
      gyo: "は",
      sortKana: "ふとる",
      on: ["ヒ"],
      kun: ["こ・える","こ・やす","ふと・る"],
      category: "形声",
      semanticPart: "月",
      phoneticPart: "巴",
      memo: "月（肉）の意味と、音を表す「巴（ヒ）」を合わせた字",
      memoParts: [
        { text: "月", role: "semantic" },
        { text: "（肉）の意味と、音を表す「" },
        { text: "巴", role: "phonetic" },
        { text: "（ヒ）」を合わせた字" }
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
      char: "非",
      grade: 5,
      gyo: "は",
      sortKana: "ひ",
      on: ["ヒ"],
      kun: [],
      category: "象形",
      memo: "鳥の両方の羽を左右に分けて描いた字",
      memoParts: [
        { text: "鳥の両方の羽を左右に分けて描いた字" }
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
      char: "費",
      grade: 5,
      gyo: "た",
      sortKana: "ついやす",
      on: ["ヒ"],
      kun: ["つい・やす","つい・える"],
      category: "形声",
      semanticPart: "貝",
      phoneticPart: "弗",
      memo: "貝（お金）の意味と、音を表す「弗（ヒ）」を合わせた字",
      memoParts: [
        { text: "貝", role: "semantic" },
        { text: "（お金）の意味と、音を表す「" },
        { text: "弗", role: "phonetic" },
        { text: "（ヒ）」を合わせた字" }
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
      char: "備",
      grade: 5,
      gyo: "さ",
      sortKana: "そなえる",
      on: ["ビ"],
      kun: ["そな・える","そな・わる"],
      category: "形声",
      semanticPart: "亻",
      phoneticPart: "𤰈",
      memo: "亻（人）の意味と、音を表す「𤰈（ビ）」を合わせた字",
      memoParts: [
        { text: "亻", role: "semantic" },
        { text: "（人）の意味と、音を表す「" },
        { text: "𤰈", role: "phonetic" },
        { text: "（ビ）」を合わせた字" }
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
        { role: "phonetic" } // 12
      ]
    },
    {
      char: "評",
      grade: 5,
      gyo: "は",
      sortKana: "ひょう",
      on: ["ヒョウ"],
      kun: [],
      category: "形声",
      semanticPart: "言",
      phoneticPart: "平",
      memo: "言（ことば）の意味と、音を表す「平（ヒョウ）」を合わせた字",
      memoParts: [
        { text: "言", role: "semantic" },
        { text: "（ことば）の意味と、音を表す「" },
        { text: "平", role: "phonetic" },
        { text: "（ヒョウ）」を合わせた字" }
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
      char: "貧",
      grade: 5,
      gyo: "ま",
      sortKana: "まずしい",
      on: ["ヒン","ビン"],
      kun: ["まず・しい"],
      category: "形声",
      semanticPart: "貝",
      phoneticPart: "分",
      memo: "貝（たから）の意味と、音を表す「分（ヒン）」を合わせた字",
      memoParts: [
        { text: "貝", role: "semantic" },
        { text: "（たから）の意味と、音を表す「" },
        { text: "分", role: "phonetic" },
        { text: "（ヒン）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "semantic" }, // 8
        { role: "semantic" }, // 9
        { role: "semantic" }, // 10
        { role: "semantic" } // 11
      ]
    },
    {
      char: "布",
      grade: 5,
      gyo: "な",
      sortKana: "ぬの",
      on: ["フ"],
      kun: ["ぬの"],
      category: "形声",
      semanticPart: "巾",
      phoneticPart: "父",
      memo: "巾（布）の意味と、音を表す「父（フ）」を合わせた字",
      memoParts: [
        { text: "巾", role: "semantic" },
        { text: "（布）の意味と、音を表す「" },
        { text: "父", role: "phonetic" },
        { text: "（フ）」を合わせた字" }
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
      char: "婦",
      grade: 5,
      gyo: "は",
      sortKana: "ふ",
      on: ["フ"],
      kun: [],
      category: "形声",
      semanticPart: "女",
      phoneticPart: "帚",
      memo: "女（女）の意味と、音を表す「帚（フ）」を合わせた字",
      memoParts: [
        { text: "女", role: "semantic" },
        { text: "（女）の意味と、音を表す「" },
        { text: "帚", role: "phonetic" },
        { text: "（フ）」を合わせた字" }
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
      char: "武",
      grade: 5,
      gyo: "は",
      sortKana: "ぶ",
      on: ["ブ","ム"],
      kun: [],
      category: "会意",
      memo: "戈（ほこ）と止（足）を合わせ、戦いを進める様子を表す字",
      memoParts: [
        { text: "戈（ほこ）と止（足）を合わせ、戦いを進める様子を表す字" }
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
      char: "復",
      grade: 5,
      gyo: "は",
      sortKana: "ふく",
      on: ["フク"],
      kun: [],
      category: "形声",
      semanticPart: "彳",
      phoneticPart: "复",
      memo: "彳（歩く道）の意味と、音を表す「复（フク）」を合わせた字",
      memoParts: [
        { text: "彳", role: "semantic" },
        { text: "（歩く道）の意味と、音を表す「" },
        { text: "复", role: "phonetic" },
        { text: "（フク）」を合わせた字" }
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
