/* 漢字の成り立ち（app17）— 小学6年生 軽量v1メタデータ パート6（24字）
 * 収録字（五十音順）: 宅・担・探・誕・段・暖・値・宙・忠・著・庁・頂・腸・潮・賃・痛・敵・展・討・党・糖・届・難・乳
 * 内訳: 形声 20字 / 会意 4字 / 象形 0字 / 指事 0字 ・ 合計 263画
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
    '乇': '土の上に、くきを立てて芽を出した形。「タク」の音を表す部品。',
    '旦': '朝日と、その下の大地を表す横画を合わせた形。「あした」の意味と「タン」の音を表す部品。',
    '延': '長くのびる歩みを表した形。「のびる」の意味と「エン」の音を表す部品。',
    '耑': '上に芽を出し、下に根を張った植物の形。「ダン」の音を表す部品。',
    '爰': '二人の間を手で引きよせる形。「ダン」の音を表す部品。',
    '啇': '草木の根もとを、口でさし示す形。「テキ」の音を表す部品。',
    '廾': '両手を下から合わせて、物を持ち上げる形。「テン」の音を表す部品。',
    '唐': '屋根の下で、大きな口を開けてものを言う形。「トウ」の音を表す部品。',
    '堇': '干ばつで枯れた土の上で、人がわずかな火を頼りに働く形。「キン」の音を表す部品。'
  };

  // ------------------------------------------------------------
  // 詳しい成り立ち解説（主要字）
  // ------------------------------------------------------------
  const originNotes = {
    '段': {
      title: 'なぜ「段」が「だん」なの？',
      sections: [
        { heading: '音を表す「耑」と、手に道具を持つ「殳」', body: '「段」は、音を表す「耑（タン）」と、手に道具を持ってたたき固めることを表す「殳」を合わせた形声文字です。石をたたいて、段になった石（階段）を作る様子を表しました。' },
        { heading: '「段階」「段落」', body: 'たたいて段を作ることから、区切られたひとかたまりを表すようになり、「段階」「段落」のように使います。' }
      ]
    },
    '難': {
      title: 'なぜ「隹」と「堇」で「むずかしい」なの？',
      sections: [
        { heading: '鳥の「隹」と、音の「堇」', body: '「難」は、鳥を表す「隹」と、音を表す「堇（キン）」を合わせた形声文字です。「堇」は、干ばつで枯れた土の上で、人がわずかな火を頼りに働く形を表していました。' },
        { heading: '「苦しい」から「むずかしい」へ', body: '鳥がとりにくい様子から、「むずかしい」「かたい」という意味になり、「困難」「難しい」のように使います。' }
      ]
    },
    '庁': {
      title: 'なぜ「广」と「丁」で「ちょう」なの？',
      sections: [
        { heading: '建物の「广」と、音の「丁」', body: '「庁」は、大きな建物を表す「广（まだれ）」と、音を表す「丁（チョウ）」を合わせた形声文字です。人が多く集まる役所の建物を表しました。' },
        { heading: '「官庁」「県庁」', body: '役所の建物から、「官庁」「県庁」のように、国の仕事をする役所を表すようになりました。' }
      ]
    },
    '展': {
      title: 'なぜ「展」が「ひろげる」なの？',
      sections: [
        { heading: '着物を両手で開く', body: '「展」は、くるまった着物を表す「尸」と、両手を表す「廾」を合わせた会意文字です。着物を両手で開いて、平らに広げる様子を表しました。' },
        { heading: '「展覧」「発展」', body: '広げのばすことから、「ひろげる」「ならべる」という意味になり、「展覧」「発展」のように使います。' }
      ]
    },
    '党': {
      title: 'なぜ「党」が「なかま」なの？',
      sections: [
        { heading: '高い所に集まる人々', body: '「党」は、高い所を表す「尚」と、人の形を表す「兄」を合わせた会意文字です。高い所に人が集まって、仲間を作る様子を表しました。' },
        { heading: '「政党」「党派」', body: '同じ考えで集まる仲間を表すようになり、「政党」「党派」のように使います。' }
      ]
    },
    '値': {
      title: 'なぜ「亻」と「直」で「あたい」なの？',
      sections: [
        { heading: '人（亻）と、音を表す「直」', body: '「値」は、人を表す「亻（にんべん）」と、音を表す「直（チョク）」を合わせた形声文字です。まっすぐなものを並べて見くらべることを表しました。' },
        { heading: '「価値」「値段」', body: '並べて見くらべたときのねうちを表すようになり、「あたい」「ね」と読み、「価値」「値段」のように使います。' }
      ]
    },
    '頂': {
      title: 'なぜ「頁」と「丁」で「いただく」なの？',
      sections: [
        { heading: '頭の「頁」と、音の「丁」', body: '「頂」は、頭を表す「頁」と、音を表す「丁（チョウ）」を合わせた形声文字です。頭のいちばん上、つまり「いただき」を表しました。' },
        { heading: '頭の上にのせる', body: '頭の上に物をのせることから、「いただく」と読み、「頂点」「山頂」のように、いちばん上の部分を表します。' }
      ]
    },
    '賃': {
      title: 'なぜ「任」と「貝」で「ちん」なの？',
      sections: [
        { heading: '音を表す「任」と、お金の「貝」', body: '「賃」は、音を表す「任（ニン）」と、お金を表す「貝」を合わせた形声文字です。人に仕事をたのむとき、その代としてわたすお金を表しました。' },
        { heading: '「賃金」「家賃」', body: '働いた代や借りた代としてわたすお金を表し、「賃金」「家賃」のように使います。' }
      ]
    }
  };

  // ------------------------------------------------------------
  // 小6 パート6（24字）
  // ------------------------------------------------------------
  const items = [
    // ==========================================================
    // 宅（6画・形声 宀＋乇）— 屋根の「宀」の意味と、音を表す「タク（乇）」を合わせた字
    // ==========================================================
    {
      char: '宅',
      grade: 6,
      gyo: 'た',
      sortKana: 'たく',
      on: ['タク'],
      kun: [],
      category: '形声',
      semanticPart: '宀',
      phoneticPart: '乇',
      memo: '屋根の「宀」の意味と、音を表す「タク（乇）」を合わせた字',
      memoParts: [
        { text: '屋根の「宀」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'タク（乇）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'phonetic' }, // 4 音部品
        { role: 'phonetic' }, // 5 音部品
        { role: 'phonetic' } // 6 音部品
      ]
    },

    // ==========================================================
    // 担（8画・形声 扌＋旦）— 手（扌）の意味と、音を表す「タン（旦）」を合わせた字
    // ==========================================================
    {
      char: '担',
      grade: 6,
      gyo: 'な',
      sortKana: 'になう',
      on: ['タン'],
      kun: ['かつ・ぐ', 'にな・う'],
      category: '形声',
      semanticPart: '扌',
      phoneticPart: '旦',
      memo: '手（扌）の意味と、音を表す「タン（旦）」を合わせた字',
      memoParts: [
        { text: '手（扌）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'タン（旦）', role: 'phonetic' },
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
        { role: 'phonetic' } // 8 音部品
      ]
    },

    // ==========================================================
    // 探（11画・形声 扌＋罙）— 手（扌）の意味と、音を表す「タン（罙）」を合わせた字
    // ==========================================================
    {
      char: '探',
      grade: 6,
      gyo: 'さ',
      sortKana: 'さぐる',
      on: ['タン'],
      kun: ['さぐ・る', 'さが・す'],
      category: '形声',
      semanticPart: '扌',
      phoneticPart: '罙',
      memo: '手（扌）の意味と、音を表す「タン（罙）」を合わせた字',
      memoParts: [
        { text: '手（扌）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'タン（罙）', role: 'phonetic' },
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
        { role: 'phonetic' } // 11 音部品
      ]
    },

    // ==========================================================
    // 誕（15画・形声 言＋延）— ことばの「言」の意味と、音を表す「タン（延）」を合わせた字
    // ==========================================================
    {
      char: '誕',
      grade: 6,
      gyo: 'た',
      sortKana: 'たん',
      on: ['タン'],
      kun: [],
      category: '形声',
      semanticPart: '言',
      phoneticPart: '延',
      memo: 'ことばの「言」の意味と、音を表す「タン（延）」を合わせた字',
      memoParts: [
        { text: 'ことばの「言」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'タン（延）', role: 'phonetic' },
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
    // 段（9画・形声 殳＋耑）— 手に道具を持つ「殳」の意味と、音を表す「ダン（耑）」を合わせた字
    // ==========================================================
    {
      char: '段',
      grade: 6,
      gyo: 'た',
      sortKana: 'だん',
      on: ['ダン'],
      kun: [],
      category: '形声',
      semanticPart: '殳',
      phoneticPart: '耑',
      memo: '手に道具を持つ「殳」の意味と、音を表す「ダン（耑）」を合わせた字',
      memoParts: [
        { text: '手に道具を持つ「殳」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ダン（耑）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'phonetic' }, // 1 音部品
        { role: 'phonetic' }, // 2 音部品
        { role: 'phonetic' }, // 3 音部品
        { role: 'phonetic' }, // 4 音部品
        { role: 'phonetic' }, // 5 音部品
        { role: 'semantic' }, // 6 意味部品
        { role: 'semantic' }, // 7 意味部品
        { role: 'semantic' }, // 8 意味部品
        { role: 'semantic' } // 9 意味部品
      ]
    },

    // ==========================================================
    // 暖（13画・形声 日＋爰）— 日光の「日」の意味と、音を表す「ダン（爰）」を合わせた字
    // ==========================================================
    {
      char: '暖',
      grade: 6,
      gyo: 'あ',
      sortKana: 'あたたかい',
      on: ['ダン'],
      kun: ['あたた・か', 'あたた・かい', 'あたた・まる', 'あたた・める'],
      category: '形声',
      semanticPart: '日',
      phoneticPart: '爰',
      memo: '日光の「日」の意味と、音を表す「ダン（爰）」を合わせた字',
      memoParts: [
        { text: '日光の「日」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ダン（爰）', role: 'phonetic' },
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
        { role: 'phonetic' } // 13 音部品
      ]
    },

    // ==========================================================
    // 値（10画・形声 亻＋直）— 人（亻）の意味と、音を表す「チ（直）」を合わせた字
    // ==========================================================
    {
      char: '値',
      grade: 6,
      gyo: 'あ',
      sortKana: 'あたい',
      on: ['チ'],
      kun: ['あたい', 'ね'],
      category: '形声',
      semanticPart: '亻',
      phoneticPart: '直',
      memo: '人（亻）の意味と、音を表す「チ（直）」を合わせた字',
      memoParts: [
        { text: '人（亻）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'チ（直）', role: 'phonetic' },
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
        { role: 'phonetic' } // 10 音部品
      ]
    },

    // ==========================================================
    // 宙（8画・形声 宀＋由）— 屋根の「宀」の意味と、音を表す「チュウ（由）」を合わせた字
    // ==========================================================
    {
      char: '宙',
      grade: 6,
      gyo: 'た',
      sortKana: 'ちゅう',
      on: ['チュウ'],
      kun: [],
      category: '形声',
      semanticPart: '宀',
      phoneticPart: '由',
      memo: '屋根の「宀」の意味と、音を表す「チュウ（由）」を合わせた字',
      memoParts: [
        { text: '屋根の「宀」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'チュウ（由）', role: 'phonetic' },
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
        { role: 'phonetic' } // 8 音部品
      ]
    },

    // ==========================================================
    // 忠（8画・形声 心＋中）— 心の「心」の意味と、音を表す「チュウ（中）」を合わせた字
    // ==========================================================
    {
      char: '忠',
      grade: 6,
      gyo: 'た',
      sortKana: 'ちゅう',
      on: ['チュウ'],
      kun: [],
      category: '形声',
      semanticPart: '心',
      phoneticPart: '中',
      memo: '心の「心」の意味と、音を表す「チュウ（中）」を合わせた字',
      memoParts: [
        { text: '心の「心」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'チュウ（中）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'phonetic' }, // 1 音部品
        { role: 'phonetic' }, // 2 音部品
        { role: 'phonetic' }, // 3 音部品
        { role: 'phonetic' }, // 4 音部品
        { role: 'semantic' }, // 5 意味部品
        { role: 'semantic' }, // 6 意味部品
        { role: 'semantic' }, // 7 意味部品
        { role: 'semantic' } // 8 意味部品
      ]
    },

    // ==========================================================
    // 著（11画・形声 艹＋者）— 草（艹）の意味と、音を表す「チョ（者）」を合わせた字
    // ==========================================================
    {
      char: '著',
      grade: 6,
      gyo: 'あ',
      sortKana: 'あらわす',
      on: ['チョ'],
      kun: ['あらわ・す', 'いちじる・しい'],
      category: '形声',
      semanticPart: '艹',
      phoneticPart: '者',
      memo: '草（艹）の意味と、音を表す「チョ（者）」を合わせた字',
      memoParts: [
        { text: '草（艹）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'チョ（者）', role: 'phonetic' },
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
        { role: 'phonetic' } // 11 音部品
      ]
    },

    // ==========================================================
    // 庁（5画・形声 广＋丁）— 建物の「广」の意味と、音を表す「チョウ（丁）」を合わせた字
    // ==========================================================
    {
      char: '庁',
      grade: 6,
      gyo: 'た',
      sortKana: 'ちょう',
      on: ['チョウ'],
      kun: [],
      category: '形声',
      semanticPart: '广',
      phoneticPart: '丁',
      memo: '建物の「广」の意味と、音を表す「チョウ（丁）」を合わせた字',
      memoParts: [
        { text: '建物の「广」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'チョウ（丁）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'phonetic' }, // 4 音部品
        { role: 'phonetic' } // 5 音部品
      ]
    },

    // ==========================================================
    // 頂（11画・形声 頁＋丁）— 頭の「頁」の意味と、音を表す「チョウ（丁）」を合わせた字
    // ==========================================================
    {
      char: '頂',
      grade: 6,
      gyo: 'あ',
      sortKana: 'いただく',
      on: ['チョウ'],
      kun: ['いただ・く', 'いただき'],
      category: '形声',
      semanticPart: '頁',
      phoneticPart: '丁',
      memo: '頭の「頁」の意味と、音を表す「チョウ（丁）」を合わせた字',
      memoParts: [
        { text: '頭の「頁」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'チョウ（丁）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'phonetic' }, // 1 音部品
        { role: 'phonetic' }, // 2 音部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'semantic' }, // 4 意味部品
        { role: 'semantic' }, // 5 意味部品
        { role: 'semantic' }, // 6 意味部品
        { role: 'semantic' }, // 7 意味部品
        { role: 'semantic' }, // 8 意味部品
        { role: 'semantic' }, // 9 意味部品
        { role: 'semantic' }, // 10 意味部品
        { role: 'semantic' } // 11 意味部品
      ]
    },

    // ==========================================================
    // 腸（13画・形声 月＋昜）— 体の「月（肉）」の意味と、音を表す「チョウ（昜）」を合わせた字
    // ==========================================================
    {
      char: '腸',
      grade: 6,
      gyo: 'た',
      sortKana: 'ちょう',
      on: ['チョウ'],
      kun: [],
      category: '形声',
      semanticPart: '月',
      phoneticPart: '昜',
      memo: '体の「月（肉）」の意味と、音を表す「チョウ（昜）」を合わせた字',
      memoParts: [
        { text: '体の「月（肉）」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'チョウ（昜）', role: 'phonetic' },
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
        { role: 'phonetic' } // 13 音部品
      ]
    },

    // ==========================================================
    // 潮（15画・形声 氵＋朝）— 水（氵）の意味と、音を表す「チョウ（朝）」を合わせた字
    // ==========================================================
    {
      char: '潮',
      grade: 6,
      gyo: 'さ',
      sortKana: 'しお',
      on: ['チョウ'],
      kun: ['しお'],
      category: '形声',
      semanticPart: '氵',
      phoneticPart: '朝',
      memo: '水（氵）の意味と、音を表す「チョウ（朝）」を合わせた字',
      memoParts: [
        { text: '水（氵）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'チョウ（朝）', role: 'phonetic' },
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
        { role: 'phonetic' }, // 14 音部品
        { role: 'phonetic' } // 15 音部品
      ]
    },

    // ==========================================================
    // 賃（13画・形声 貝＋任）— お金の「貝」の意味と、音を表す「チン（任）」を合わせた字
    // ==========================================================
    {
      char: '賃',
      grade: 6,
      gyo: 'た',
      sortKana: 'ちん',
      on: ['チン'],
      kun: [],
      category: '形声',
      semanticPart: '貝',
      phoneticPart: '任',
      memo: 'お金の「貝」の意味と、音を表す「チン（任）」を合わせた字',
      memoParts: [
        { text: 'お金の「貝」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'チン（任）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'phonetic' }, // 1 音部品
        { role: 'phonetic' }, // 2 音部品
        { role: 'phonetic' }, // 3 音部品
        { role: 'phonetic' }, // 4 音部品
        { role: 'phonetic' }, // 5 音部品
        { role: 'phonetic' }, // 6 音部品
        { role: 'semantic' }, // 7 意味部品
        { role: 'semantic' }, // 8 意味部品
        { role: 'semantic' }, // 9 意味部品
        { role: 'semantic' }, // 10 意味部品
        { role: 'semantic' }, // 11 意味部品
        { role: 'semantic' }, // 12 意味部品
        { role: 'semantic' } // 13 意味部品
      ]
    },

    // ==========================================================
    // 痛（12画・形声 疒＋甬）— 病気の「疒」の意味と、音を表す「ツウ（甬）」を合わせた字
    // ==========================================================
    {
      char: '痛',
      grade: 6,
      gyo: 'あ',
      sortKana: 'いたい',
      on: ['ツウ'],
      kun: ['いた・い', 'いた・む', 'いた・める'],
      category: '形声',
      semanticPart: '疒',
      phoneticPart: '甬',
      memo: '病気の「疒」の意味と、音を表す「ツウ（甬）」を合わせた字',
      memoParts: [
        { text: '病気の「疒」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ツウ（甬）', role: 'phonetic' },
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
        { role: 'phonetic' } // 12 音部品
      ]
    },

    // ==========================================================
    // 敵（15画・形声 攵＋啇）— 手に道具を持つ「攵」の意味と、音を表す「テキ（啇）」を合わせた字
    // ==========================================================
    {
      char: '敵',
      grade: 6,
      gyo: 'か',
      sortKana: 'かたき',
      on: ['テキ'],
      kun: ['かたき'],
      category: '形声',
      semanticPart: '攵',
      phoneticPart: '啇',
      memo: '手に道具を持つ「攵」の意味と、音を表す「テキ（啇）」を合わせた字',
      memoParts: [
        { text: '手に道具を持つ「攵」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'テキ（啇）', role: 'phonetic' },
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
    // 展（10画・会意）— くるまった着物（尸）を、両手（廾）で開いて広げる様子を表す字
    // ==========================================================
    {
      char: '展',
      grade: 6,
      gyo: 'た',
      sortKana: 'てん',
      on: ['テン'],
      kun: [],
      category: '会意',
      memo: 'くるまった着物（尸）を、両手（廾）で開いて広げる様子を表す字',
      memoParts: [
        { text: 'くるまった着物（' },
        { text: '尸' },
        { text: '）を、両手（' },
        { text: '廾' },
        { text: '）で開いて広げる様子を表す字' }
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
    // 討（10画・形声 言＋寸）— ことばの「言」の意味と、音を表す「トウ（寸）」を合わせた字
    // ==========================================================
    {
      char: '討',
      grade: 6,
      gyo: 'あ',
      sortKana: 'うつ',
      on: ['トウ'],
      kun: ['う・つ'],
      category: '形声',
      semanticPart: '言',
      phoneticPart: '寸',
      memo: 'ことばの「言」の意味と、音を表す「トウ（寸）」を合わせた字',
      memoParts: [
        { text: 'ことばの「言」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'トウ（寸）', role: 'phonetic' },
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
        { role: 'phonetic' } // 10 音部品
      ]
    },

    // ==========================================================
    // 党（10画・会意）— 高い所（尚）に、人（兄）が集まって仲間を作る様子を表す字
    // ==========================================================
    {
      char: '党',
      grade: 6,
      gyo: 'た',
      sortKana: 'とう',
      on: ['トウ'],
      kun: [],
      category: '会意',
      memo: '高い所（尚）に、人（兄）が集まって仲間を作る様子を表す字',
      memoParts: [
        { text: '高い所（' },
        { text: '尚' },
        { text: '）に、人（' },
        { text: '兄' },
        { text: '）が集まって仲間を作る様子を表す字' }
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
    // 糖（16画・形声 米＋唐）— 米の「米」の意味と、音を表す「トウ（唐）」を合わせた字
    // ==========================================================
    {
      char: '糖',
      grade: 6,
      gyo: 'た',
      sortKana: 'とう',
      on: ['トウ'],
      kun: [],
      category: '形声',
      semanticPart: '米',
      phoneticPart: '唐',
      memo: '米の「米」の意味と、音を表す「トウ（唐）」を合わせた字',
      memoParts: [
        { text: '米の「米」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'トウ（唐）', role: 'phonetic' },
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
    // 届（8画・会意）— 人の体（尸）がとどまって動かず、中から外へ出ない「由」を合わせ、物がとどくことを表す字
    // ==========================================================
    {
      char: '届',
      grade: 6,
      gyo: 'た',
      sortKana: 'とどく',
      on: ['トウ'],
      kun: ['とど・く', 'とど・ける'],
      category: '会意',
      memo: '人の体（尸）がとどまって動かず、中から外へ出ない「由」を合わせ、物がとどくことを表す字',
      memoParts: [
        { text: '人の体（' },
        { text: '尸' },
        { text: '）がとどまって動かず、中から外へ出ない「由」を合わせ、物がとどくことを表す字' }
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
    // 難（18画・形声 隹＋堇）— 鳥の「隹」の意味と、音を表す「ナン（堇）」を合わせた字
    // ==========================================================
    {
      char: '難',
      grade: 6,
      gyo: 'ま',
      sortKana: 'むずかしい',
      on: ['ナン'],
      kun: ['かた・い', 'むずか・しい'],
      category: '形声',
      semanticPart: '隹',
      phoneticPart: '堇',
      memo: '鳥の「隹」の意味と、音を表す「ナン（堇）」を合わせた字',
      memoParts: [
        { text: '鳥の「隹」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ナン（堇）', role: 'phonetic' },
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
        { role: 'semantic' }, // 11 意味部品
        { role: 'semantic' }, // 12 意味部品
        { role: 'semantic' }, // 13 意味部品
        { role: 'semantic' }, // 14 意味部品
        { role: 'semantic' }, // 15 意味部品
        { role: 'semantic' }, // 16 意味部品
        { role: 'semantic' }, // 17 意味部品
        { role: 'semantic' } // 18 意味部品
      ]
    },

    // ==========================================================
    // 乳（8画・会意）— 子ども（子）を抱きかかえて、乳を飲ませる様子を表す字
    // ==========================================================
    {
      char: '乳',
      grade: 6,
      gyo: 'た',
      sortKana: 'ちち',
      on: ['ニュウ'],
      kun: ['ちち', 'ち'],
      category: '会意',
      memo: '子ども（子）を抱きかかえて、乳を飲ませる様子を表す字',
      memoParts: [
        { text: '子' },
        { text: 'ども（子）を抱きかかえて、乳を飲ませる様子を表す字' }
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
