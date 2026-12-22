/* 漢字の成り立ち（app17）— 小学6年生 軽量v1メタデータ パート5（24字）
 * 収録字（五十音順）: 推・寸・盛・聖・誠・舌・宣・専・泉・洗・染・銭・善・奏・窓・創・装・層・操・蔵・臓・存・尊・退
 * 内訳: 形声 14字 / 会意 8字 / 象形 1字 / 指事 1字 ・ 合計 263画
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
    '成': '戈（ほこ）を手にした人が、力ずくで成しとげる形。「なる」「なしとげる」の意味と「セイ」の音を表す部品。',
    '亘': '両はしの間を、上下の横画がまっすぐにわたる形。「わたる」の意味と「セン」の音を表す部品。',
    '叀': '糸を巻きつけた紡ぎ車の形。「セン」の音を表す部品。',
    '先': '人の頭の上に、抜け出るしるしの足を添えた形。「さき」の意味と「セン」の音を表す部品。',
    '戔': '小さな戈（ほこ）を二つ重ねて、うすく削り合う形。「セン」の音を表す部品。',
    '悤': '胸の中に、急ぐ気持ちをしるした形。「ソウ」の音を表す部品。',
    '倉': '屋根の下に、戸口をかまえた米くらの形。「くら」の意味と「ソウ」の音を表す部品。',
    '壮': 'まな板（爿）の上に、人が立って力強くする形。「さかん」の意味と「ソウ」の音を表す部品。',
    '曽': '蒸し器の形に、湯気のしるしを添えた形。「かつて」の意味と「ソウ」の音を表す部品。',
    '喿': '木の上に、三つの口を並べて鳥がさわぐ形。「ソウ」の音を表す部品。',
    '臧': '臣が戈を手にして、かくれた悪をとりしまる形。「ゾウ」の音を表す部品。',
    '酋': '酒をかもす器の形。「ソン」の音を表す部品。'
  };

  // ------------------------------------------------------------
  // 詳しい成り立ち解説（主要字）
  // ------------------------------------------------------------
  const originNotes = {
    '宣': {
      title: 'なぜ「宀」と「亘」で「のべる」なの？',
      sections: [
        { heading: '屋根の「宀」と、音を表す「亘」', body: '「宣」は、屋根を表す「宀（うかんむり）」と、音を表す「亘（セン）」を合わせた形声文字です。「亘」は両はしの間にまっすぐわたる形で、「セン」という音を表しました。' },
        { heading: '王の命令を広く伝える', body: '屋根の下で、王の命令を国のすみずみまで広く行きわたらせることから、「のべる」という意味になり、「宣言」「宣伝」のように使います。' }
      ]
    },
    '尊': {
      title: 'なぜ「酋」と「寸」で「たっとい」なの？',
      sections: [
        { heading: '神にささげる器と両手', body: '「尊」は、神に酒をささげる器の形「酋」と、両手を表す「寸」を合わせた会意文字です。器を両手で高くかかげて神にささげる様子を表しました。' },
        { heading: '「尊敬」「尊重」', body: '神にささげる様子から、「たっとい」「たっとぶ」という意味になり、「尊敬」「尊重」のように使います。' }
      ]
    },
    '専': {
      title: 'なぜ「専」が「もっぱら」なの？',
      sections: [
        { heading: '音を表す「叀」と、手の「寸」', body: '「専」は、紡ぎ車の形で音を表す「叀（セン）」と、手を表す「寸」を合わせた形声文字です。糸を手で取りまとめる様子をえがいています。' },
        { heading: '一つにまとめて打ちこむ', body: '手で糸を一つにまとめることから、「もっぱら」という意味になり、「専用」「専念」のように、一つのことだけに打ちこむことを表します。' }
      ]
    },
    '泉': {
      title: 'なぜ「泉」が「いずみ」なの？',
      sections: [
        { heading: '土の中からわき出る水', body: '「泉」は、土の中から水（水）がわき出して流れ出る様子をえがいた象形文字です。上の「白」は、わき出る水の口を表しています。' },
        { heading: '「泉水」「温泉」', body: '水が湧き出る場所を表し、「泉水」「温泉」のように使います。' }
      ]
    },
    '染': {
      title: 'なぜ「水」「九」「木」で「そめる」なの？',
      sections: [
        { heading: '水と、色をとる木と、くり返す「九」', body: '「染」は、水を表す「氵」と、色をとり出す木を表す「木」、何度もくり返すことを示す「九」を合わせた会意文字です。木からとった汁に、布を何度もつけて色をつける様子を表しました。' },
        { heading: '「染色」「汚れ」', body: '布などを色にひたすことから、「そめる」「しみる」という意味になり、「染色」「染料」のように使います。' }
      ]
    },
    '善': {
      title: 'なぜ「善」が「よい」なの？',
      sections: [
        { heading: '神にささげる羊と、口', body: '「善」は、神にささげるよい羊の形「羊」と、口を表す「口」を合わせた会意文字です。神にささげる羊のように、よいとされることを表しました。' },
        { heading: '「善意」「改善」', body: '正しくよいことから、「よい」「よいこと」という意味になり、「善意」「改善」のように使います。' }
      ]
    },
    '奏': {
      title: 'なぜ「奏」が「かなでる」なの？',
      sections: [
        { heading: '両手で物を差し出す', body: '「奏」は、両手で物を高く差し出す形を表す会意文字です。神に音楽やしようとを、両手でたかだかとささげる様子を表しました。' },
        { heading: '「演奏」「奏者」', body: '神に音楽をささげることから、「かなでる」「ささげる」という意味になり、「演奏」「奏者」のように使います。' }
      ]
    },
    '盛': {
      title: 'なぜ「成」と「皿」で「さかん」なの？',
      sections: [
        { heading: '音を表す「成」と、器の「皿」', body: '「盛」は、音を表す「成（セイ）」と、器を表す「皿」を合わせた形声文字です。皿の上に、食べ物を山のように高くうずたかく積む様子を表しました。' },
        { heading: '「盛ん」「盛る」', body: '器に食べ物を多く積むことから、「もる」「さかん」という意味になり、「盛ん」「盛大」のように使います。' }
      ]
    }
  };

  // ------------------------------------------------------------
  // 小6 パート5（24字）
  // ------------------------------------------------------------
  const items = [
    // ==========================================================
    // 推（11画・形声 扌＋隹）— 手（扌）の意味と、音を表す「スイ（隹）」を合わせた字
    // ==========================================================
    {
      char: '推',
      grade: 6,
      gyo: 'あ',
      sortKana: 'おす',
      on: ['スイ'],
      kun: ['お・す'],
      category: '形声',
      semanticPart: '扌',
      phoneticPart: '隹',
      memo: '手（扌）の意味と、音を表す「スイ（隹）」を合わせた字',
      memoParts: [
        { text: '手（扌）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'スイ（隹）', role: 'phonetic' },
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
    // 寸（3画・指事）— 手首の脈をとる所に点（丶）を打ち、その長さを一寸と決めた字
    // ==========================================================
    {
      char: '寸',
      grade: 6,
      gyo: 'さ',
      sortKana: 'すん',
      on: ['スン'],
      kun: [],
      category: '指事',
      memo: '手首の脈をとる所に点（丶）を打ち、その長さを一寸と決めた字',
      memoParts: [
        { text: '手首の脈をとる所に' },
        { text: '点（丶）' },
        { text: 'を打ち、その長さを' },
        { text: '一寸' },
        { text: 'と決めた字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' } // 3
      ]
    },

    // ==========================================================
    // 盛（11画・形声 皿＋成）— 器の「皿」の意味と、音を表す「セイ（成）」を合わせた字
    // ==========================================================
    {
      char: '盛',
      grade: 6,
      gyo: 'ま',
      sortKana: 'もる',
      on: ['セイ', 'ジョウ'],
      kun: ['も・る', 'さか・る', 'さか・ん'],
      category: '形声',
      semanticPart: '皿',
      phoneticPart: '成',
      memo: '器の「皿」の意味と、音を表す「セイ（成）」を合わせた字',
      memoParts: [
        { text: '器の「皿」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'セイ（成）', role: 'phonetic' },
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
        { role: 'semantic' } // 11 意味部品
      ]
    },

    // ==========================================================
    // 聖（13画・会意）— 耳でよく聞き、口で正しく伝え、王のようにすぐれた人を表す字
    // ==========================================================
    {
      char: '聖',
      grade: 6,
      gyo: 'は',
      sortKana: 'ひじり',
      on: ['セイ', 'ショウ'],
      kun: ['ひじり'],
      category: '会意',
      memo: '耳でよく聞き、口で正しく伝え、王のようにすぐれた人を表す字',
      memoParts: [
        { text: '耳' },
        { text: 'でよく聞き、' },
        { text: '口' },
        { text: 'で正しく伝え、' },
        { text: '王' },
        { text: 'のようにすぐれた人を表す字' }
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
        { role: 'main' }, // 12
        { role: 'main' } // 13
      ]
    },

    // ==========================================================
    // 誠（13画・形声 言＋成）— ことばの「言」の意味と、音を表す「セイ（成）」を合わせた字
    // ==========================================================
    {
      char: '誠',
      grade: 6,
      gyo: 'ま',
      sortKana: 'まこと',
      on: ['セイ'],
      kun: ['まこと'],
      category: '形声',
      semanticPart: '言',
      phoneticPart: '成',
      memo: 'ことばの「言」の意味と、音を表す「セイ（成）」を合わせた字',
      memoParts: [
        { text: 'ことばの「言」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'セイ（成）', role: 'phonetic' },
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
        { role: 'phonetic' } // 13 音部品
      ]
    },

    // ==========================================================
    // 舌（6画・会意）— 口（口）から、先のとがった舌を出し入れする形を表す字
    // ==========================================================
    {
      char: '舌',
      grade: 6,
      gyo: 'さ',
      sortKana: 'した',
      on: ['ゼツ'],
      kun: ['した'],
      category: '会意',
      memo: '口（口）から、先のとがった舌を出し入れする形を表す字',
      memoParts: [
        { text: '口' },
        { text: '（口）から、先のとがった舌を出し入れする形を表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' }, // 4
        { role: 'main' }, // 5
        { role: 'main' } // 6
      ]
    },

    // ==========================================================
    // 宣（9画・形声 宀＋亘）— 屋根の「宀」の意味と、音を表す「セン（亘）」を合わせた字
    // ==========================================================
    {
      char: '宣',
      grade: 6,
      gyo: 'さ',
      sortKana: 'せん',
      on: ['セン'],
      kun: [],
      category: '形声',
      semanticPart: '宀',
      phoneticPart: '亘',
      memo: '屋根の「宀」の意味と、音を表す「セン（亘）」を合わせた字',
      memoParts: [
        { text: '屋根の「宀」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'セン（亘）', role: 'phonetic' },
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
        { role: 'phonetic' } // 9 音部品
      ]
    },

    // ==========================================================
    // 専（9画・形声 寸＋叀）— 手の「寸」の意味と、音を表す「セン（叀）」を合わせた字
    // ==========================================================
    {
      char: '専',
      grade: 6,
      gyo: 'ま',
      sortKana: 'もっぱら',
      on: ['セン'],
      kun: ['もっぱ・ら'],
      category: '形声',
      semanticPart: '寸',
      phoneticPart: '叀',
      memo: '手の「寸」の意味と、音を表す「セン（叀）」を合わせた字',
      memoParts: [
        { text: '手の「寸」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'セン（叀）', role: 'phonetic' },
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
        { role: 'semantic' } // 9 意味部品
      ]
    },

    // ==========================================================
    // 泉（9画・象形）— 土の中から水（水）がわき出して流れ出る、泉の形を表す字
    // ==========================================================
    {
      char: '泉',
      grade: 6,
      gyo: 'あ',
      sortKana: 'いずみ',
      on: ['セン'],
      kun: ['いずみ'],
      category: '象形',
      memo: '土の中から水（水）がわき出して流れ出る、泉の形を表す字',
      memoParts: [
        { text: '土の中から' },
        { text: '水' },
        { text: '（水）がわき出して流れ出る、泉の形を表す字' }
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
        { role: 'main' } // 9
      ]
    },

    // ==========================================================
    // 洗（9画・形声 氵＋先）— 水（氵）の意味と、音を表す「セン（先）」を合わせた字
    // ==========================================================
    {
      char: '洗',
      grade: 6,
      gyo: 'あ',
      sortKana: 'あらう',
      on: ['セン'],
      kun: ['あら・う'],
      category: '形声',
      semanticPart: '氵',
      phoneticPart: '先',
      memo: '水（氵）の意味と、音を表す「セン（先）」を合わせた字',
      memoParts: [
        { text: '水（氵）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'セン（先）', role: 'phonetic' },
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
        { role: 'phonetic' } // 9 音部品
      ]
    },

    // ==========================================================
    // 染（9画・会意）— 水（氵）と、色をとり出す木（木）、何度もくり返す「九」を合わせ、染めることを表す字
    // ==========================================================
    {
      char: '染',
      grade: 6,
      gyo: 'さ',
      sortKana: 'そめる',
      on: ['セン'],
      kun: ['そ・める', 'そ・まる', 'し・みる', 'し・み'],
      category: '会意',
      memo: '水（氵）と、色をとり出す木（木）、何度もくり返す「九」を合わせ、染めることを表す字',
      memoParts: [
        { text: '水' },
        { text: '（氵）と、色をとり出す' },
        { text: '木' },
        { text: '（木）、何度もくり返す「' },
        { text: '九' },
        { text: '」を合わせ、染めることを表す字' }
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
        { role: 'main' } // 9
      ]
    },

    // ==========================================================
    // 銭（14画・形声 金＋戔）— 金属の「金」の意味と、音を表す「セン（戔）」を合わせた字
    // ==========================================================
    {
      char: '銭',
      grade: 6,
      gyo: 'さ',
      sortKana: 'ぜに',
      on: ['セン', 'ゼン'],
      kun: ['ぜに'],
      category: '形声',
      semanticPart: '金',
      phoneticPart: '戔',
      memo: '金属の「金」の意味と、音を表す「セン（戔）」を合わせた字',
      memoParts: [
        { text: '金属の「金」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'セン（戔）', role: 'phonetic' },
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
        { role: 'phonetic' }, // 10 音部品
        { role: 'phonetic' }, // 11 音部品
        { role: 'phonetic' }, // 12 音部品
        { role: 'phonetic' }, // 13 音部品
        { role: 'phonetic' } // 14 音部品
      ]
    },

    // ==========================================================
    // 善（12画・会意）— 神にささげるよい羊（羊）と、口（口）と、とりを重ねて、正しいことを表す字
    // ==========================================================
    {
      char: '善',
      grade: 6,
      gyo: 'や',
      sortKana: 'よい',
      on: ['ゼン'],
      kun: ['よ・い'],
      category: '会意',
      memo: '神にささげるよい羊（羊）と、口（口）と、とりを重ねて、正しいことを表す字',
      memoParts: [
        { text: '神にささげるよい' },
        { text: '羊' },
        { text: '（羊）と、' },
        { text: '口' },
        { text: '（口）と、とりを重ねて、正しいことを表す字' }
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
    // 奏（9画・会意）— 両手で物を高く差し出し、神に音楽やしようとをささげる様子を表す字
    // ==========================================================
    {
      char: '奏',
      grade: 6,
      gyo: 'か',
      sortKana: 'かなでる',
      on: ['ソウ'],
      kun: ['かな・でる'],
      category: '会意',
      memo: '両手で物を高く差し出し、神に音楽やしようとをささげる様子を表す字',
      memoParts: [
        { text: '両手' },
        { text: 'で物を高く差し出し、神に音楽やしようとをささげる様子を表す字' }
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
        { role: 'main' } // 9
      ]
    },

    // ==========================================================
    // 窓（11画・形声 穴＋悤）— 穴の「穴」の意味と、音を表す「ソウ（悤）」を合わせた字
    // ==========================================================
    {
      char: '窓',
      grade: 6,
      gyo: 'ま',
      sortKana: 'まど',
      on: ['ソウ'],
      kun: ['まど'],
      category: '形声',
      semanticPart: '穴',
      phoneticPart: '悤',
      memo: '穴の「穴」の意味と、音を表す「ソウ（悤）」を合わせた字',
      memoParts: [
        { text: '穴の「穴」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ソウ（悤）', role: 'phonetic' },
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
        { role: 'phonetic' } // 11 音部品
      ]
    },

    // ==========================================================
    // 創（12画・形声 刀＋倉）— 刀（刂）の意味と、音を表す「ソウ（倉）」を合わせた字
    // ==========================================================
    {
      char: '創',
      grade: 6,
      gyo: 'た',
      sortKana: 'つくる',
      on: ['ソウ'],
      kun: ['つく・る'],
      category: '形声',
      semanticPart: '刀',
      phoneticPart: '倉',
      memo: '刀（刂）の意味と、音を表す「ソウ（倉）」を合わせた字',
      memoParts: [
        { text: '刀（刂）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ソウ（倉）', role: 'phonetic' },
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
        { role: 'semantic' } // 12 意味部品
      ]
    },

    // ==========================================================
    // 装（12画・形声 衣＋壮）— 衣服の「衣」の意味と、音を表す「ソウ（壮）」を合わせた字
    // ==========================================================
    {
      char: '装',
      grade: 6,
      gyo: 'や',
      sortKana: 'よそおう',
      on: ['ソウ', 'ショウ'],
      kun: ['よそお・う'],
      category: '形声',
      semanticPart: '衣',
      phoneticPart: '壮',
      memo: '衣服の「衣」の意味と、音を表す「ソウ（壮）」を合わせた字',
      memoParts: [
        { text: '衣服の「衣」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ソウ（壮）', role: 'phonetic' },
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
        { role: 'semantic' } // 12 意味部品
      ]
    },

    // ==========================================================
    // 層（14画・形声 尸＋曽）— しりもちをつく「尸」の意味と、音を表す「ソウ（曽）」を合わせた字
    // ==========================================================
    {
      char: '層',
      grade: 6,
      gyo: 'さ',
      sortKana: 'そう',
      on: ['ソウ'],
      kun: [],
      category: '形声',
      semanticPart: '尸',
      phoneticPart: '曽',
      memo: 'しりもちをつく「尸」の意味と、音を表す「ソウ（曽）」を合わせた字',
      memoParts: [
        { text: 'しりもちをつく「尸」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ソウ（曽）', role: 'phonetic' },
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
    // 操（16画・形声 扌＋喿）— 手（扌）の意味と、音を表す「ソウ（喿）」を合わせた字
    // ==========================================================
    {
      char: '操',
      grade: 6,
      gyo: 'あ',
      sortKana: 'あやつる',
      on: ['ソウ'],
      kun: ['みさお', 'あやつ・る'],
      category: '形声',
      semanticPart: '扌',
      phoneticPart: '喿',
      memo: '手（扌）の意味と、音を表す「ソウ（喿）」を合わせた字',
      memoParts: [
        { text: '手（扌）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ソウ（喿）', role: 'phonetic' },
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
        { role: 'phonetic' }, // 15 音部品
        { role: 'phonetic' } // 16 音部品
      ]
    },

    // ==========================================================
    // 蔵（15画・形声 艹＋臧）— 草（艹）の意味と、音を表す「ゾウ（臧）」を合わせた字
    // ==========================================================
    {
      char: '蔵',
      grade: 6,
      gyo: 'か',
      sortKana: 'くら',
      on: ['ゾウ', 'ソウ'],
      kun: ['くら', 'かく・れる', 'かく・す'],
      category: '形声',
      semanticPart: '艹',
      phoneticPart: '臧',
      memo: '草（艹）の意味と、音を表す「ゾウ（臧）」を合わせた字',
      memoParts: [
        { text: '草（艹）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ゾウ（臧）', role: 'phonetic' },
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
    // 臓（19画・形声 月＋蔵）— 体の「月（肉）」の意味と、音を表す「ゾウ（蔵）」を合わせた字
    // ==========================================================
    {
      char: '臓',
      grade: 6,
      gyo: 'さ',
      sortKana: 'ぞう',
      on: ['ゾウ'],
      kun: [],
      category: '形声',
      semanticPart: '月',
      phoneticPart: '蔵',
      memo: '体の「月（肉）」の意味と、音を表す「ゾウ（蔵）」を合わせた字',
      memoParts: [
        { text: '体の「月（肉）」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ゾウ（蔵）', role: 'phonetic' },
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
        { role: 'phonetic' }, // 16 音部品
        { role: 'phonetic' }, // 17 音部品
        { role: 'phonetic' }, // 18 音部品
        { role: 'phonetic' } // 19 音部品
      ]
    },

    // ==========================================================
    // 存（6画・会意）— 道に生まれた子（子）が、しっかりある様子から、存続することを表す字
    // ==========================================================
    {
      char: '存',
      grade: 6,
      gyo: 'さ',
      sortKana: 'そん',
      on: ['ソン', 'ゾン'],
      kun: [],
      category: '会意',
      memo: '道に生まれた子（子）が、しっかりある様子から、存続することを表す字',
      memoParts: [
        { text: '道に生まれた' },
        { text: '子' },
        { text: '（子）が、しっかりある様子から、存続することを表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' }, // 4
        { role: 'main' }, // 5
        { role: 'main' } // 6
      ]
    },

    // ==========================================================
    // 尊（12画・会意）— 神にささげる器（酋）を、両手（寸）で高くかかげる様子を表す字
    // ==========================================================
    {
      char: '尊',
      grade: 6,
      gyo: 'た',
      sortKana: 'たっとい',
      on: ['ソン'],
      kun: ['たっと・い', 'とうと・い'],
      category: '会意',
      memo: '神にささげる器（酋）を、両手（寸）で高くかかげる様子を表す字',
      memoParts: [
        { text: '神にささげる器（酋）を、両手（' },
        { text: '寸' },
        { text: '）で高くかかげる様子を表す字' }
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
    // 退（9画・会意）— しりぞく足（艮）と、歩く道（辶）を合わせ、後ろにさがることを表す字
    // ==========================================================
    {
      char: '退',
      grade: 6,
      gyo: 'さ',
      sortKana: 'しりぞく',
      on: ['タイ'],
      kun: ['しりぞ・く', 'しりぞ・ける', 'ひ・く'],
      category: '会意',
      memo: 'しりぞく足（艮）と、歩く道（辶）を合わせ、後ろにさがることを表す字',
      memoParts: [
        { text: 'しりぞく足（艮）と、歩く道（' },
        { text: '辶' },
        { text: '）を合わせ、後ろにさがることを表す字' }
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
        { role: 'main' } // 9
      ]
    }

  ];

  // 現代字形（KanjiVG d100）を全字に適用（画数不一致は例外で検出）
  items.forEach(function (item) {
    Core.withKvgModern(item, item.char);
  });

  Core.registerPart({ items: items, componentOrigins: componentOrigins, originNotes: originNotes });
})();
