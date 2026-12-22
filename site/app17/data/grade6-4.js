/* 漢字の成り立ち（app17）— 小学6年生 軽量v1メタデータ パート4（24字）
 * 収録字（五十音順）: 尺・若・樹・収・宗・就・衆・従・縦・縮・熟・純・処・署・諸・除・承・将・傷・障・蒸・針・仁・垂
 * 内訳: 形声 15字 / 会意 9字 / 象形 0字 / 指事 0字 ・ 合計 255画
 * 画別役割は KanjiVG 原本 XML（.cache/kanjivg/<hex>.svg）の kvg:element / kvg:original / kvg:phon ツリーと
 * <path id="kvg:XXXXX-sN"> の画番号対応から抽出。現代字形 d100 は kvg-grade6.js を Core.withKvgModern で適用。
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // ------------------------------------------------------------
  // 小6で新出の主要な部首・音符パーツの成り立ち
  // ------------------------------------------------------------
  const componentOrigins = {
    '尌': '木を手（寸）で立てて植える形。「たてる」の意味と「ジュ」の音を表す部品。',
    '丩': '三つにまがりくねった、縄をよる形。「シ」「シュウ」の音を表す部品。',
    '孰': '神にささげる器に手をのばし、熟することを表した形。「ジュク」の音を表す部品。',
    '屯': '芽が出て、まだ土の中から出られずにこじらせている形。「ジュン」の音を表す部品。',
    '章': '楽器の音を、印（章）で区切った形。「しるし」の意味と「ショウ」の音を表す部品。',
    '烝': '蒸気が立ちのぼる形と、火を表す「灬」を合わせた形。「ジョウ」の音を表す部品。',
    '宿': '屋根の下で、人が寝て休む形。「やど」の意味と「シュク」の音を表す部品。',
    '爿': '木を縦に割った、まな板の形。「ショウ」の音を表す部品。',
    '𬀷': '人が集まり、日ざしのように広がる形。「ショウ」の音を表す部品。',
    '十': '数や、まじわるしるしを表す形。「シン」の音を表す部品。'
  };

  // ------------------------------------------------------------
  // 詳しい成り立ち解説（主要字）
  // ------------------------------------------------------------
  const originNotes = {
    '将': {
      title: 'なぜ「将」が「ひきいる」なの？',
      sections: [
        { heading: '音を表す「爿」と、手の「寸」', body: '「将」は、まな板の形で音を表す「爿（ショウ）」と、手を表す「寸」を合わせた形声文字です。真ん中の「夕」は肉を表し、まな板の上で肉を手でととのえる様子をえがいています。' },
        { heading: 'まとめてひきいる', body: '肉を手でととのえるところから、「まとめる」「ひきいる」という意味になり、「将軍」「大将」のように使います。' }
      ]
    },
    '傷': {
      title: 'なぜ「亻」と「𬀷」で「きず」なの？',
      sections: [
        { heading: '人（亻）と、音を表す「𬀷」', body: '「傷」は、人を表す「亻（にんべん）」と、音を表す「𬀷（ショウ）」を合わせた形声文字です。「𬀷」は人が集まり日ざしのように広がる形で、「ショウ」という音を表しました。' },
        { heading: '体を痛める', body: '人と合わさって、体が痛んだり、心に痛みを受けたりすることを表すようになり、「傷口」「感傷」のように使います。' }
      ]
    },
    '承': {
      title: 'なぜ「承」が「うけたまわる」なの？',
      sections: [
        { heading: 'ひざまずく人を両手で支える', body: '「承」は、ひざまずいて両手をささげる人の形と、下から支える指の形を組み合わせた会意文字です。人が落ちないように、両手でしっかり受け止める様子を表しました。' },
        { heading: '受けつぐ・うけたまわる', body: '下から受け止める様子から、「うけたまわる」「うけつぐ」という意味になり、「承知」「継承」のように使います。' }
      ]
    },
    '衆': {
      title: 'なぜ「衆」が「おおい」なの？',
      sections: [
        { heading: '日（血）の下に集まる人々', body: '「衆」は、日（または血）を表す形の下に、多くの人の形を三つ並べて置いた会意文字です。大ぜいの人がむらがる様子を表しました。' },
        { heading: '「大衆」「公衆」', body: '数多くの人の意から、「おおい」「むらがる」という意味になり、「大衆」「公衆」のように使います。' }
      ]
    },
    '就': {
      title: 'なぜ「京」と「尤」で「つく」なの？',
      sections: [
        { heading: '高い所に人が乗り移る', body: '「就」は、高い所を表す「京」と、人の形の「尤」を合わせた会意文字です。高い所へ人や物が乗り移っていく様子を表しました。' },
        { heading: '「就職」「就学」', body: '高い所へ移っていくことから、「つく」「つける」と読み、「就職」「就学」のように、ある地位や状態に移ることを表します。' }
      ]
    },
    '処': {
      title: 'なぜ「処」が「ところ」なの？',
      sections: [
        { heading: '人が歩いて立ち止まる', body: '「処」は、人がかかとを引きずって歩く形と、机の形を合わせた会意文字です。人が道の途中で立ち止まり、腰を下ろそうとする様子を表しました。' },
        { heading: '「処理」「処分」', body: '立ち止まって身を置く所から、「ところ」「とりはからう」という意味になり、「処理」「処分」のように使います。' }
      ]
    },
    '収': {
      title: 'なぜ「収」が「おさめる」なの？',
      sections: [
        { heading: '手の「又」と、音の「丩」', body: '「収」は、手を表す「又」と、音を表す「丩（シュウ）」を合わせた形声文字です。「丩」は縄をよる形で、「シュウ」という音を表しました。' },
        { heading: 'まとめて中に入れる', body: '手と合わさって、散らばっているものをまとめて中に入れることを表すようになり、「おさめる」「おさまる」と読み、「収入」「回収」のように使います。' }
      ]
    },
    '垂': {
      title: 'なぜ「垂」が「たれる」なの？',
      sections: [
        { heading: '枝が下にたれさがる形', body: '「垂」は、枝が下にたれさがっている様子を、大地を表す「土」の上に描いた会意文字です。上の部分が本枝、下の部分がたれ下がった枝を表します。' },
        { heading: '「垂れ下がる」「垂直」', body: '枝が地にむかってたれ下がることから、「たれる」「たらす」と読み、「垂れ下がる」「垂直」のように使います。' }
      ]
    }
  };

  // ------------------------------------------------------------
  // 小6 パート4（24字）
  // ------------------------------------------------------------
  const items = [
    // ==========================================================
    // 尺（4画・会意）— 人の体（尸）に、測るしるし（丶）を添えて、長さを測る単位を表す字
    // ==========================================================
    {
      char: '尺',
      grade: 6,
      gyo: 'さ',
      sortKana: 'しゃく',
      on: ['シャク'],
      kun: [],
      category: '会意',
      memo: '人の体（尸）に、測るしるし（丶）を添えて、長さを測る単位を表す字',
      memoParts: [
        { text: '人の体（' },
        { text: '尸' },
        { text: '）に、測るしるし（丶）を添えて、長さを測る単位を表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' } // 4
      ]
    },

    // ==========================================================
    // 若（8画・会意）— 草（艹）の中から出たやわらかい芽を、手（右）で摘み取る様子を表す字
    // ==========================================================
    {
      char: '若',
      grade: 6,
      gyo: 'わ',
      sortKana: 'わかい',
      on: ['ジャク', 'ニャク'],
      kun: ['わか・い', 'も・しくは'],
      category: '会意',
      memo: '草（艹）の中から出たやわらかい芽を、手（右）で摘み取る様子を表す字',
      memoParts: [
        { text: '草（' },
        { text: '艹' },
        { text: '）の中から出たやわらかい芽を、手（' },
        { text: '右' },
        { text: '）で摘み取る様子を表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' }, // 4
        { role: 'main' }, // 5
        { role: 'main' }, // 6
        { role: 'main' }, // 7
        { role: 'main' } // 8
      ]
    },

    // ==========================================================
    // 樹（16画・形声 木＋尌）— 木の「木」の意味と、音を表す「ジュ（尌）」を合わせた字
    // ==========================================================
    {
      char: '樹',
      grade: 6,
      gyo: 'か',
      sortKana: 'き',
      on: ['ジュ'],
      kun: ['き'],
      category: '形声',
      semanticPart: '木',
      phoneticPart: '尌',
      memo: '木の「木」の意味と、音を表す「ジュ（尌）」を合わせた字',
      memoParts: [
        { text: '木の「木」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ジュ（尌）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'semantic' }, // 4 意味部品
        { role: 'phonetic' }, // 5 音部品
        { role: 'phonetic' }, // 6 音部品
        { role: 'phonetic' }, // 7 音部品
        { role: 'phonetic' }, // 8 音部品
        { role: 'phonetic' }, // 9 音部品
        { role: 'phonetic' }, // 10 音部品
        { role: 'phonetic' }, // 11 音部品
        { role: 'phonetic' }, // 12 音部品
        { role: 'phonetic' }, // 13 音部品
        { role: 'phonetic' }, // 14 音部品
        { role: 'phonetic' }, // 15 音部品
        { role: 'phonetic' } // 16 音部品
      ]
    },

    // ==========================================================
    // 収（4画・形声 又＋丩）— 手の「又」の意味と、音を表す「シュウ（丩）」を合わせた字
    // ==========================================================
    {
      char: '収',
      grade: 6,
      gyo: 'あ',
      sortKana: 'おさめる',
      on: ['シュウ'],
      kun: ['おさ・める', 'おさ・まる'],
      category: '形声',
      semanticPart: '又',
      phoneticPart: '丩',
      memo: '手の「又」の意味と、音を表す「シュウ（丩）」を合わせた字',
      memoParts: [
        { text: '手の「又」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'シュウ（丩）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'phonetic' }, // 1 音部品
        { role: 'phonetic' }, // 2 音部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'semantic' } // 4 意味部品
      ]
    },

    // ==========================================================
    // 宗（8画・会意）— 屋根（宀）の下に、神をまつる祭だな（示）を置いた様子を表す字
    // ==========================================================
    {
      char: '宗',
      grade: 6,
      gyo: 'ま',
      sortKana: 'むね',
      on: ['シュウ', 'ソウ'],
      kun: ['むね'],
      category: '会意',
      memo: '屋根（宀）の下に、神をまつる祭だな（示）を置いた様子を表す字',
      memoParts: [
        { text: '屋根（' },
        { text: '宀' },
        { text: '）の下に、神をまつる祭だな（' },
        { text: '示' },
        { text: '）を置いた様子を表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' }, // 4
        { role: 'main' }, // 5
        { role: 'main' }, // 6
        { role: 'main' }, // 7
        { role: 'main' } // 8
      ]
    },

    // ==========================================================
    // 就（12画・会意）— 高い所（京）に、人が乗り移る様子を表す字
    // ==========================================================
    {
      char: '就',
      grade: 6,
      gyo: 'た',
      sortKana: 'つく',
      on: ['シュウ', 'ジュ'],
      kun: ['つ・く', 'つ・ける'],
      category: '会意',
      memo: '高い所（京）に、人が乗り移る様子を表す字',
      memoParts: [
        { text: '高い所（' },
        { text: '京' },
        { text: '）に、' },
        { text: '人' },
        { text: 'が乗り移る様子を表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' }, // 4
        { role: 'main' }, // 5
        { role: 'main' }, // 6
        { role: 'main' }, // 7
        { role: 'main' }, // 8
        { role: 'main' }, // 9
        { role: 'main' }, // 10
        { role: 'main' }, // 11
        { role: 'main' } // 12
      ]
    },

    // ==========================================================
    // 衆（12画・会意）— 日（血）の下に、多くの人（亻）が集まっている様子を表す字
    // ==========================================================
    {
      char: '衆',
      grade: 6,
      gyo: 'さ',
      sortKana: 'しゅう',
      on: ['シュウ', 'シュ'],
      kun: [],
      category: '会意',
      memo: '日（血）の下に、多くの人（亻）が集まっている様子を表す字',
      memoParts: [
        { text: '日' },
        { text: '（血）の下に、多くの' },
        { text: '人' },
        { text: '（亻）が集まっている様子を表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' }, // 4
        { role: 'main' }, // 5
        { role: 'main' }, // 6
        { role: 'main' }, // 7
        { role: 'main' }, // 8
        { role: 'main' }, // 9
        { role: 'main' }, // 10
        { role: 'main' }, // 11
        { role: 'main' } // 12
      ]
    },

    // ==========================================================
    // 従（10画・会意）— 道を歩く形（彳）と、前の人のあとについて行く足を合わせた字
    // ==========================================================
    {
      char: '従',
      grade: 6,
      gyo: 'さ',
      sortKana: 'したがう',
      on: ['ジュウ', 'ショウ', 'ジュ'],
      kun: ['したが・う', 'したが・える'],
      category: '会意',
      memo: '道を歩く形（彳）と、前の人のあとについて行く足を合わせた字',
      memoParts: [
        { text: '道を歩く形（' },
        { text: '彳' },
        { text: '）と、前の人のあとについて行く足を合わせた字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' }, // 4
        { role: 'main' }, // 5
        { role: 'main' }, // 6
        { role: 'main' }, // 7
        { role: 'main' }, // 8
        { role: 'main' }, // 9
        { role: 'main' } // 10
      ]
    },

    // ==========================================================
    // 縦（16画・形声 糸＋従）— 糸の「糸」の意味と、音を表す「ジュウ（従）」を合わせた字
    // ==========================================================
    {
      char: '縦',
      grade: 6,
      gyo: 'た',
      sortKana: 'たて',
      on: ['ジュウ'],
      kun: ['たて'],
      category: '形声',
      semanticPart: '糸',
      phoneticPart: '従',
      memo: '糸の「糸」の意味と、音を表す「ジュウ（従）」を合わせた字',
      memoParts: [
        { text: '糸の「糸」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ジュウ（従）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'semantic' }, // 4 意味部品
        { role: 'semantic' }, // 5 意味部品
        { role: 'semantic' }, // 6 意味部品
        { role: 'phonetic' }, // 7 音部品
        { role: 'phonetic' }, // 8 音部品
        { role: 'phonetic' }, // 9 音部品
        { role: 'phonetic' }, // 10 音部品
        { role: 'phonetic' }, // 11 音部品
        { role: 'phonetic' }, // 12 音部品
        { role: 'phonetic' }, // 13 音部品
        { role: 'phonetic' }, // 14 音部品
        { role: 'phonetic' }, // 15 音部品
        { role: 'phonetic' } // 16 音部品
      ]
    },

    // ==========================================================
    // 縮（17画・形声 糸＋宿）— 糸の「糸」の意味と、音を表す「シュク（宿）」を合わせた字
    // ==========================================================
    {
      char: '縮',
      grade: 6,
      gyo: 'た',
      sortKana: 'ちぢむ',
      on: ['シュク'],
      kun: ['ちぢ・む', 'ちぢ・まる', 'ちぢ・れる', 'ちぢ・らす', 'ちぢ・める'],
      category: '形声',
      semanticPart: '糸',
      phoneticPart: '宿',
      memo: '糸の「糸」の意味と、音を表す「シュク（宿）」を合わせた字',
      memoParts: [
        { text: '糸の「糸」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'シュク（宿）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'semantic' }, // 4 意味部品
        { role: 'semantic' }, // 5 意味部品
        { role: 'semantic' }, // 6 意味部品
        { role: 'phonetic' }, // 7 音部品
        { role: 'phonetic' }, // 8 音部品
        { role: 'phonetic' }, // 9 音部品
        { role: 'phonetic' }, // 10 音部品
        { role: 'phonetic' }, // 11 音部品
        { role: 'phonetic' }, // 12 音部品
        { role: 'phonetic' }, // 13 音部品
        { role: 'phonetic' }, // 14 音部品
        { role: 'phonetic' }, // 15 音部品
        { role: 'phonetic' }, // 16 音部品
        { role: 'phonetic' } // 17 音部品
      ]
    },

    // ==========================================================
    // 熟（15画・形声 灬＋孰）— 火の「灬」の意味と、音を表す「ジュク（孰）」を合わせた字
    // ==========================================================
    {
      char: '熟',
      grade: 6,
      gyo: 'あ',
      sortKana: 'うれる',
      on: ['ジュク'],
      kun: ['う・れる'],
      category: '形声',
      semanticPart: '灬',
      phoneticPart: '孰',
      memo: '火の「灬」の意味と、音を表す「ジュク（孰）」を合わせた字',
      memoParts: [
        { text: '火の「灬」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ジュク（孰）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'phonetic' }, // 1 音部品
        { role: 'phonetic' }, // 2 音部品
        { role: 'phonetic' }, // 3 音部品
        { role: 'phonetic' }, // 4 音部品
        { role: 'phonetic' }, // 5 音部品
        { role: 'phonetic' }, // 6 音部品
        { role: 'phonetic' }, // 7 音部品
        { role: 'phonetic' }, // 8 音部品
        { role: 'phonetic' }, // 9 音部品
        { role: 'phonetic' }, // 10 音部品
        { role: 'phonetic' }, // 11 音部品
        { role: 'semantic' }, // 12 意味部品
        { role: 'semantic' }, // 13 意味部品
        { role: 'semantic' }, // 14 意味部品
        { role: 'semantic' } // 15 意味部品
      ]
    },

    // ==========================================================
    // 純（10画・形声 糸＋屯）— 糸の「糸」の意味と、音を表す「ジュン（屯）」を合わせた字
    // ==========================================================
    {
      char: '純',
      grade: 6,
      gyo: 'さ',
      sortKana: 'じゅん',
      on: ['ジュン'],
      kun: [],
      category: '形声',
      semanticPart: '糸',
      phoneticPart: '屯',
      memo: '糸の「糸」の意味と、音を表す「ジュン（屯）」を合わせた字',
      memoParts: [
        { text: '糸の「糸」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ジュン（屯）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'semantic' }, // 4 意味部品
        { role: 'semantic' }, // 5 意味部品
        { role: 'semantic' }, // 6 意味部品
        { role: 'phonetic' }, // 7 音部品
        { role: 'phonetic' }, // 8 音部品
        { role: 'phonetic' }, // 9 音部品
        { role: 'phonetic' } // 10 音部品
      ]
    },

    // ==========================================================
    // 処（5画・会意）— 人がかかとを引きずって歩き、つまずいて立ち止まる様子を表す字
    // ==========================================================
    {
      char: '処',
      grade: 6,
      gyo: 'さ',
      sortKana: 'しょ',
      on: ['ショ'],
      kun: [],
      category: '会意',
      memo: '人がかかとを引きずって歩き、つまずいて立ち止まる様子を表す字',
      memoParts: [
        { text: '人がかかとを引きずって歩き、つまずいて' },
        { text: '立ち止まる' },
        { text: '様子を表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' }, // 4
        { role: 'main' } // 5
      ]
    },

    // ==========================================================
    // 署（13画・形声 网＋者）— 網（罒）の意味と、音を表す「ショ（者）」を合わせた字
    // ==========================================================
    {
      char: '署',
      grade: 6,
      gyo: 'さ',
      sortKana: 'しょ',
      on: ['ショ'],
      kun: [],
      category: '形声',
      semanticPart: '网',
      phoneticPart: '者',
      memo: '網（罒）の意味と、音を表す「ショ（者）」を合わせた字',
      memoParts: [
        { text: '網（罒）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ショ（者）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'semantic' }, // 4 意味部品
        { role: 'semantic' }, // 5 意味部品
        { role: 'phonetic' }, // 6 音部品
        { role: 'phonetic' }, // 7 音部品
        { role: 'phonetic' }, // 8 音部品
        { role: 'phonetic' }, // 9 音部品
        { role: 'phonetic' }, // 10 音部品
        { role: 'phonetic' }, // 11 音部品
        { role: 'phonetic' }, // 12 音部品
        { role: 'phonetic' } // 13 音部品
      ]
    },

    // ==========================================================
    // 諸（15画・形声 言＋者）— ことばの「言」の意味と、音を表す「ショ（者）」を合わせた字
    // ==========================================================
    {
      char: '諸',
      grade: 6,
      gyo: 'ま',
      sortKana: 'もろ',
      on: ['ショ'],
      kun: ['もろ'],
      category: '形声',
      semanticPart: '言',
      phoneticPart: '者',
      memo: 'ことばの「言」の意味と、音を表す「ショ（者）」を合わせた字',
      memoParts: [
        { text: 'ことばの「言」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ショ（者）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'semantic' }, // 4 意味部品
        { role: 'semantic' }, // 5 意味部品
        { role: 'semantic' }, // 6 意味部品
        { role: 'semantic' }, // 7 意味部品
        { role: 'phonetic' }, // 8 音部品
        { role: 'phonetic' }, // 9 音部品
        { role: 'phonetic' }, // 10 音部品
        { role: 'phonetic' }, // 11 音部品
        { role: 'phonetic' }, // 12 音部品
        { role: 'phonetic' }, // 13 音部品
        { role: 'phonetic' }, // 14 音部品
        { role: 'phonetic' } // 15 音部品
      ]
    },

    // ==========================================================
    // 除（10画・形声 阝＋余）— 丘（阝）の意味と、音を表す「ジョ（余）」を合わせた字
    // ==========================================================
    {
      char: '除',
      grade: 6,
      gyo: 'な',
      sortKana: 'のぞく',
      on: ['ジョ', 'ジ'],
      kun: ['のぞ・く'],
      category: '形声',
      semanticPart: '阝',
      phoneticPart: '余',
      memo: '丘（阝）の意味と、音を表す「ジョ（余）」を合わせた字',
      memoParts: [
        { text: '丘（阝）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ジョ（余）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'phonetic' }, // 4 音部品
        { role: 'phonetic' }, // 5 音部品
        { role: 'phonetic' }, // 6 音部品
        { role: 'phonetic' }, // 7 音部品
        { role: 'phonetic' }, // 8 音部品
        { role: 'phonetic' }, // 9 音部品
        { role: 'phonetic' } // 10 音部品
      ]
    },

    // ==========================================================
    // 承（8画・会意）— ひざまずく人を、両手（了・三）で下から支える様子を表す字
    // ==========================================================
    {
      char: '承',
      grade: 6,
      gyo: 'あ',
      sortKana: 'うけたまわる',
      on: ['ショウ'],
      kun: ['うけたまわ・る'],
      category: '会意',
      memo: 'ひざまずく人を、両手（了・三）で下から支える様子を表す字',
      memoParts: [
        { text: 'ひざまずく人を、' },
        { text: '両手' },
        { text: '（了・三）で下から支える様子を表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' }, // 4
        { role: 'main' }, // 5
        { role: 'main' }, // 6
        { role: 'main' }, // 7
        { role: 'main' } // 8
      ]
    },

    // ==========================================================
    // 将（10画・形声 寸＋爿）— 手の「寸」の意味と、音を表す「ショウ（爿）」を合わせた字
    // ==========================================================
    {
      char: '将',
      grade: 6,
      gyo: 'ま',
      sortKana: 'まさに',
      on: ['ショウ'],
      kun: ['まさ・に', 'はた'],
      category: '形声',
      semanticPart: '寸',
      phoneticPart: '爿',
      memo: '手の「寸」の意味と、音を表す「ショウ（爿）」を合わせた字',
      memoParts: [
        { text: '手の「寸」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ショウ（爿）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'phonetic' }, // 1 音部品
        { role: 'phonetic' }, // 2 音部品
        { role: 'phonetic' }, // 3 音部品
        { role: 'main' }, // 4
        { role: 'main' }, // 5
        { role: 'main' }, // 6
        { role: 'main' }, // 7
        { role: 'semantic' }, // 8 意味部品
        { role: 'semantic' }, // 9 意味部品
        { role: 'semantic' } // 10 意味部品
      ]
    },

    // ==========================================================
    // 傷（13画・形声 亻＋𬀷）— 人（亻）の意味と、音を表す「ショウ（𬀷）」を合わせた字
    // ==========================================================
    {
      char: '傷',
      grade: 6,
      gyo: 'か',
      sortKana: 'きず',
      on: ['ショウ'],
      kun: ['きず', 'いた・む', 'いた・める'],
      category: '形声',
      semanticPart: '亻',
      phoneticPart: '𬀷',
      memo: '人（亻）の意味と、音を表す「ショウ（𬀷）」を合わせた字',
      memoParts: [
        { text: '人（亻）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ショウ（𬀷）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'phonetic' }, // 3 音部品
        { role: 'phonetic' }, // 4 音部品
        { role: 'phonetic' }, // 5 音部品
        { role: 'phonetic' }, // 6 音部品
        { role: 'phonetic' }, // 7 音部品
        { role: 'phonetic' }, // 8 音部品
        { role: 'phonetic' }, // 9 音部品
        { role: 'phonetic' }, // 10 音部品
        { role: 'phonetic' }, // 11 音部品
        { role: 'phonetic' }, // 12 音部品
        { role: 'phonetic' } // 13 音部品
      ]
    },

    // ==========================================================
    // 障（14画・形声 阝＋章）— 丘（阝）の意味と、音を表す「ショウ（章）」を合わせた字
    // ==========================================================
    {
      char: '障',
      grade: 6,
      gyo: 'さ',
      sortKana: 'さわる',
      on: ['ショウ'],
      kun: ['さわ・る'],
      category: '形声',
      semanticPart: '阝',
      phoneticPart: '章',
      memo: '丘（阝）の意味と、音を表す「ショウ（章）」を合わせた字',
      memoParts: [
        { text: '丘（阝）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ショウ（章）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'phonetic' }, // 4 音部品
        { role: 'phonetic' }, // 5 音部品
        { role: 'phonetic' }, // 6 音部品
        { role: 'phonetic' }, // 7 音部品
        { role: 'phonetic' }, // 8 音部品
        { role: 'phonetic' }, // 9 音部品
        { role: 'phonetic' }, // 10 音部品
        { role: 'phonetic' }, // 11 音部品
        { role: 'phonetic' }, // 12 音部品
        { role: 'phonetic' }, // 13 音部品
        { role: 'phonetic' } // 14 音部品
      ]
    },

    // ==========================================================
    // 蒸（13画・形声 艹＋烝）— 草（艹）の意味と、音を表す「ジョウ（烝）」を合わせた字
    // ==========================================================
    {
      char: '蒸',
      grade: 6,
      gyo: 'ま',
      sortKana: 'むす',
      on: ['ジョウ'],
      kun: ['む・す', 'む・れる', 'む・らす'],
      category: '形声',
      semanticPart: '艹',
      phoneticPart: '烝',
      memo: '草（艹）の意味と、音を表す「ジョウ（烝）」を合わせた字',
      memoParts: [
        { text: '草（艹）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ジョウ（烝）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'phonetic' }, // 4 音部品
        { role: 'phonetic' }, // 5 音部品
        { role: 'phonetic' }, // 6 音部品
        { role: 'phonetic' }, // 7 音部品
        { role: 'phonetic' }, // 8 音部品
        { role: 'phonetic' }, // 9 音部品
        { role: 'phonetic' }, // 10 音部品
        { role: 'phonetic' }, // 11 音部品
        { role: 'phonetic' }, // 12 音部品
        { role: 'phonetic' } // 13 音部品
      ]
    },

    // ==========================================================
    // 針（10画・形声 金＋十）— 金属の「金」の意味と、音を表す「シン（十）」を合わせた字
    // ==========================================================
    {
      char: '針',
      grade: 6,
      gyo: 'は',
      sortKana: 'はり',
      on: ['シン'],
      kun: ['はり'],
      category: '形声',
      semanticPart: '金',
      phoneticPart: '十',
      memo: '金属の「金」の意味と、音を表す「シン（十）」を合わせた字',
      memoParts: [
        { text: '金属の「金」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'シン（十）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'semantic' }, // 4 意味部品
        { role: 'semantic' }, // 5 意味部品
        { role: 'semantic' }, // 6 意味部品
        { role: 'semantic' }, // 7 意味部品
        { role: 'semantic' }, // 8 意味部品
        { role: 'phonetic' }, // 9 音部品
        { role: 'phonetic' } // 10 音部品
      ]
    },

    // ==========================================================
    // 仁（4画・形声 亻＋二）— 人（亻）の意味と、音を表す「ジン（二）」を合わせた字
    // ==========================================================
    {
      char: '仁',
      grade: 6,
      gyo: 'さ',
      sortKana: 'じん',
      on: ['ジン', 'ニ'],
      kun: [],
      category: '形声',
      semanticPart: '亻',
      phoneticPart: '二',
      memo: '人（亻）の意味と、音を表す「ジン（二）」を合わせた字',
      memoParts: [
        { text: '人（亻）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ジン（二）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'phonetic' }, // 3 音部品
        { role: 'phonetic' } // 4 音部品
      ]
    },

    // ==========================================================
    // 垂（8画・会意）— 枝が下へたれさがる様子を、大地（土）の上に描いた字
    // ==========================================================
    {
      char: '垂',
      grade: 6,
      gyo: 'た',
      sortKana: 'たれる',
      on: ['スイ'],
      kun: ['た・れる', 'た・らす'],
      category: '会意',
      memo: '枝が下へたれさがる様子を、大地（土）の上に描いた字',
      memoParts: [
        { text: '枝が下へたれさがる様子を、大地（' },
        { text: '土' },
        { text: '）の上に描いた字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' }, // 4
        { role: 'main' }, // 5
        { role: 'main' }, // 6
        { role: 'main' }, // 7
        { role: 'main' } // 8
      ]
    }

  ];

  // 現代字形（KanjiVG d100）を全字に適用（画数不一致は例外で検出）
  items.forEach(function (item) {
    Core.withKvgModern(item, item.char);
  });

  Core.registerPart({ items: items, componentOrigins: componentOrigins, originNotes: originNotes });
})();
