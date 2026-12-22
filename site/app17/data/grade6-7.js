/* 漢字の成り立ち（app17）— 小学6年生 軽量v1メタデータ パート7（24字）
 * 収録字（五十音順）: 認・納・脳・派・拝・背・肺・俳・班・晩・否・批・秘・俵・腹・奮・並・陛・閉・片・補・暮・宝・訪
 * 内訳: 形声 17字 / 会意 6字 / 象形 1字 / 指事 0字 ・ 合計 243画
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
    '忍': '刃（刃）の上に、心（心）を置いて、じっと耐える形。「しのぶ」の意味と「ニン」の音を表す部品。',
    '内': '外側の囲いの中に、人が入りこむ形。「うち」の意味と「ナイ」の音を表す部品。',
    '甾': '水の流れる巛の上に、田を重ねた形。「ノウ」の音を表す部品。',
    '𠂢': '水が左右に分かれて流れる形。「ハ」の音を表す部品。',
    '北': '二人の人が背を向けて立つ形。「きた」の意味と「ホク」の音を表す部品。',
    '不': '花の萼（がく）を、上からおさえる形。「ない」の意味と「フ」の音を表す部品。',
    '比': '二人の人が並んで立つ形。「くらべる」の意味と「ヒ」の音を表す部品。',
    '必': '柄の長いんだ（枇杷）に、区切りをしるした形。「かならず」の意味と「ヒツ」の音を表す部品。',
    '表': '毛皮の表側から、衣服を着た形。「おもて」の意味と「ヒョウ」の音を表す部品。',
    '复': '足を引き返して、行きつもどりつする形。「フク」の音を表す部品。',
    '坒': '土を固めて、段になった土台の形。「ヘイ」の音を表す部品。',
    '甫': '田に苗を植えて、ととのえる形。「ホ」の音を表す部品。',
    '莫': '草木の間に夕日がかくれて、日が暮れる形。「ボ」「バク」の音を表す部品。',
    '才': '横木に棒をさしこんだ形。「サイ」の音を表す部品。'
  };

  // ------------------------------------------------------------
  // 詳しい成り立ち解説（主要字）
  // ------------------------------------------------------------
  const originNotes = {
    '班': {
      title: 'なぜ「王」と「刂」で「わける」なの？',
      sections: [
        { heading: '二つの玉を、刀で分ける', body: '「班」は、二つの玉（王）の間に、刀（刂）を置いて並べた会意文字です。玉を刀で二つに分けわける様子を表しました。' },
        { heading: '「班分け」「一班」', body: '分けわけることから、いくつかに区切った組を表すようになり、「班分け」「一班」のように使います。' }
      ]
    },
    '並': {
      title: 'なぜ「並」が「ならぶ」なの？',
      sections: [
        { heading: '二人がならんで立つ', body: '「並」は、二人の人が肩を並べて立つ様子をえがいた会意文字です。上の二つの点が人の頭、下の横画が二人の足もとを表しています。' },
        { heading: '「並列」「並ぶ」', body: '二人が同じようにならぶことから、「ならぶ」「ならべる」「なみ」と読み、「並列」「並木」のように使います。' }
      ]
    },
    '閉': {
      title: 'なぜ「門」と「才」で「とじる」なの？',
      sections: [
        { heading: '門を棒で押し閉ざす', body: '「閉」は、二つの門を表す「門」と、横木に棒をさしこんだ「才」を合わせた会意文字です。門のとびらに棒をわたして、内からも外からも開かないように押し閉ざす様子を表しました。' },
        { heading: '「閉店」「開閉」', body: '門をとざすことから、「とじる」「しまる」という意味になり、「閉店」「開閉」のように使います。' }
      ]
    },
    '片': {
      title: 'なぜ「片」が「かた」なの？',
      sections: [
        { heading: '木を半分に割った形', body: '「片」は、木を二つに割って、片方の半分になった木の形を表す象形文字です。木の幹を左右に割ったときの、ちょうど半分の姿をえがいています。' },
        { heading: '「片方」「紙片」', body: '半分になったものから、「かた」「ひら」という意味になり、「片方」「断片」のように使います。' }
      ]
    },
    '奮': {
      title: 'なぜ「隹」と「田」で「ふるう」なの？',
      sections: [
        { heading: '鳥が羽を広げて飛び立つ', body: '「奮」は、鳥を表す「隹」と、大きく広げた羽を表す「大」、田を表す「田」を合わせた会意文字です。鳥が田の上から、羽をいっぱいに広げて勢いよく飛び立つ様子を表しました。' },
        { heading: '「興奮」「奮発」', body: '勢いよく飛び立つことから、「ふるう」「いきどおる」という意味になり、「興奮」「奮発」のように使います。' }
      ]
    },
    '補': {
      title: 'なぜ「衤」と「甫」で「おぎなう」なの？',
      sections: [
        { heading: '衣服の「衤」と、音の「甫」', body: '「補」は、衣服を表す「衤（ころもへん）」と、音を表す「甫（ホ）」を合わせた形声文字です。「甫」は田に苗を植えてととのえる形で、「ホ」という音を表しました。' },
        { heading: '破れをぬって整える', body: '衣服の破れた所に布をあててぬい、元どおりに整えることから、「おぎなう」「たすける」という意味になり、「補修」「補充」のように使います。' }
      ]
    },
    '陛': {
      title: 'なぜ「阝」と「坒」で「きざはし」なの？',
      sections: [
        { heading: '丘（阝）と、音の「坒」', body: '「陛」は、階段のある丘を表す「阝（こざとへん）」と、音を表す「坒（ヒ）」を合わせた形声文字です。「坒」は土を固めて段にした土台を表しました。' },
        { heading: '「陛下」', body: '宮殿の階段の意から、その階段の下に立って話しかけることから、「陛下」のように、高い身分の人への敬称として使われます。' }
      ]
    },
    '亡': {
      title: 'なぜ「亡」が「ない」なの？',
      sections: [
        { heading: 'かくしがまえに身を隠す', body: '「亡」は、人が身をかくす形を表す「匸（かくしがまえ）」の中に、入りこむしるしを添えた会意文字です。人が物かげに身を隠して、見えなくなる様子を表しました。' },
        { heading: '「亡くなる」「滅亡」', body: '見えなくなることから、「ない」「ほろびる」「にげる」という意味になり、「亡くなる」「滅亡」のように使います。' }
      ]
    }
  };

  // ------------------------------------------------------------
  // 小6 パート7（24字）
  // ------------------------------------------------------------
  const items = [
    // ==========================================================
    // 認（14画・形声 言＋忍）— ことばの「言」の意味と、音を表す「ニン（忍）」を合わせた字
    // ==========================================================
    {
      char: '認',
      grade: 6,
      gyo: 'ま',
      sortKana: 'みとめる',
      on: ['ニン'],
      kun: ['みと・める'],
      category: '形声',
      semanticPart: '言',
      phoneticPart: '忍',
      memo: 'ことばの「言」の意味と、音を表す「ニン（忍）」を合わせた字',
      memoParts: [
        { text: 'ことばの「言」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ニン（忍）', role: 'phonetic' },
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
        { role: 'phonetic' } // 14 音部品
      ]
    },

    // ==========================================================
    // 納（10画・形声 糸＋内）— 糸の「糸」の意味と、音を表す「ナツ（内）」を合わせた字
    // ==========================================================
    {
      char: '納',
      grade: 6,
      gyo: 'あ',
      sortKana: 'おさめる',
      on: ['ナツ', 'ナッ', 'ノウ', 'ナ'],
      kun: ['おさ・める', 'おさ・まる'],
      category: '形声',
      semanticPart: '糸',
      phoneticPart: '内',
      memo: '糸の「糸」の意味と、音を表す「ナツ（内）」を合わせた字',
      memoParts: [
        { text: '糸の「糸」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ナツ（内）', role: 'phonetic' },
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
    // 脳（11画・形声 月＋甾）— 体の「月（肉）」の意味と、音を表す「ノウ（甾）」を合わせた字
    // ==========================================================
    {
      char: '脳',
      grade: 6,
      gyo: 'な',
      sortKana: 'のう',
      on: ['ノウ'],
      kun: [],
      category: '形声',
      semanticPart: '月',
      phoneticPart: '甾',
      memo: '体の「月（肉）」の意味と、音を表す「ノウ（甾）」を合わせた字',
      memoParts: [
        { text: '体の「月（肉）」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ノウ（甾）', role: 'phonetic' },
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
        { role: 'phonetic' } // 11 音部品
      ]
    },

    // ==========================================================
    // 派（9画・形声 氵＋𠂢）— 水（氵）の意味と、音を表す「ハ（𠂢）」を合わせた字
    // ==========================================================
    {
      char: '派',
      grade: 6,
      gyo: 'は',
      sortKana: 'は',
      on: ['ハ'],
      kun: [],
      category: '形声',
      semanticPart: '氵',
      phoneticPart: '𠂢',
      memo: '水（氵）の意味と、音を表す「ハ（𠂢）」を合わせた字',
      memoParts: [
        { text: '水（氵）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ハ（𠂢）', role: 'phonetic' },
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
    // 拝（8画・会意）— 手（扌）を重ねて合わせ、深く頭を下げて神をおがむ様子を表す字
    // ==========================================================
    {
      char: '拝',
      grade: 6,
      gyo: 'あ',
      sortKana: 'おがむ',
      on: ['ハイ'],
      kun: ['おが・む'],
      category: '会意',
      memo: '手（扌）を重ねて合わせ、深く頭を下げて神をおがむ様子を表す字',
      memoParts: [
        { text: '手' },
        { text: '（扌）を重ねて合わせ、深く頭を下げて神をおがむ様子を表す字' }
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
    // 背（9画・形声 月＋北）— 体の「月（肉）」の意味と、音を表す「ハイ（北）」を合わせた字
    // ==========================================================
    {
      char: '背',
      grade: 6,
      gyo: 'さ',
      sortKana: 'せ',
      on: ['ハイ'],
      kun: ['せ', 'そむ・く', 'そむ・ける'],
      category: '形声',
      semanticPart: '月',
      phoneticPart: '北',
      memo: '体の「月（肉）」の意味と、音を表す「ハイ（北）」を合わせた字',
      memoParts: [
        { text: '体の「月（肉）」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ハイ（北）', role: 'phonetic' },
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
    // 肺（9画・形声 月＋市）— 体の「月（肉）」の意味と、音を表す「ハイ（市）」を合わせた字
    // ==========================================================
    {
      char: '肺',
      grade: 6,
      gyo: 'は',
      sortKana: 'はい',
      on: ['ハイ'],
      kun: [],
      category: '形声',
      semanticPart: '月',
      phoneticPart: '市',
      memo: '体の「月（肉）」の意味と、音を表す「ハイ（市）」を合わせた字',
      memoParts: [
        { text: '体の「月（肉）」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ハイ（市）', role: 'phonetic' },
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
        { role: 'phonetic' } // 9 音部品
      ]
    },

    // ==========================================================
    // 俳（10画・形声 亻＋非）— 人（亻）の意味と、音を表す「ハイ（非）」を合わせた字
    // ==========================================================
    {
      char: '俳',
      grade: 6,
      gyo: 'は',
      sortKana: 'はい',
      on: ['ハイ'],
      kun: [],
      category: '形声',
      semanticPart: '亻',
      phoneticPart: '非',
      memo: '人（亻）の意味と、音を表す「ハイ（非）」を合わせた字',
      memoParts: [
        { text: '人（亻）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ハイ（非）', role: 'phonetic' },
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
    // 班（10画・会意）— 二つの玉（王）の間に刀（刂）を置いて、玉を分けわける様子を表す字
    // ==========================================================
    {
      char: '班',
      grade: 6,
      gyo: 'は',
      sortKana: 'はん',
      on: ['ハン'],
      kun: [],
      category: '会意',
      memo: '二つの玉（王）の間に刀（刂）を置いて、玉を分けわける様子を表す字',
      memoParts: [
        { text: '二つの玉（' },
        { text: '王' },
        { text: '）の間に刀（' },
        { text: '刂' },
        { text: '）を置いて、玉を分けわける様子を表す字' }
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
    // 晩（12画・形声 日＋免）— 日光の「日」の意味と、音を表す「バン（免）」を合わせた字
    // ==========================================================
    {
      char: '晩',
      grade: 6,
      gyo: 'は',
      sortKana: 'ばん',
      on: ['バン'],
      kun: [],
      category: '形声',
      semanticPart: '日',
      phoneticPart: '免',
      memo: '日光の「日」の意味と、音を表す「バン（免）」を合わせた字',
      memoParts: [
        { text: '日光の「日」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'バン（免）', role: 'phonetic' },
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
        { role: 'phonetic' } // 12 音部品
      ]
    },

    // ==========================================================
    // 否（7画・形声 口＋不）— 口の「口」の意味と、音を表す「ヒ（不）」を合わせた字
    // ==========================================================
    {
      char: '否',
      grade: 6,
      gyo: 'あ',
      sortKana: 'いな',
      on: ['ヒ'],
      kun: ['いな', 'いな・む'],
      category: '形声',
      semanticPart: '口',
      phoneticPart: '不',
      memo: '口の「口」の意味と、音を表す「ヒ（不）」を合わせた字',
      memoParts: [
        { text: '口の「口」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ヒ（不）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'phonetic' }, // 1 音部品
        { role: 'phonetic' }, // 2 音部品
        { role: 'phonetic' }, // 3 音部品
        { role: 'phonetic' }, // 4 音部品
        { role: 'semantic' }, // 5 意味部品
        { role: 'semantic' }, // 6 意味部品
        { role: 'semantic' } // 7 意味部品
      ]
    },

    // ==========================================================
    // 批（7画・形声 扌＋比）— 手（扌）の意味と、音を表す「ヒ（比）」を合わせた字
    // ==========================================================
    {
      char: '批',
      grade: 6,
      gyo: 'は',
      sortKana: 'ひ',
      on: ['ヒ'],
      kun: [],
      category: '形声',
      semanticPart: '扌',
      phoneticPart: '比',
      memo: '手（扌）の意味と、音を表す「ヒ（比）」を合わせた字',
      memoParts: [
        { text: '手（扌）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ヒ（比）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'phonetic' }, // 4 音部品
        { role: 'phonetic' }, // 5 音部品
        { role: 'phonetic' }, // 6 音部品
        { role: 'phonetic' } // 7 音部品
      ]
    },

    // ==========================================================
    // 秘（10画・形声 禾＋必）— 穀物の「禾」の意味と、音を表す「ヒ（必）」を合わせた字
    // ==========================================================
    {
      char: '秘',
      grade: 6,
      gyo: 'は',
      sortKana: 'ひめる',
      on: ['ヒ'],
      kun: ['ひ・める', 'ひそ・か'],
      category: '形声',
      semanticPart: '禾',
      phoneticPart: '必',
      memo: '穀物の「禾」の意味と、音を表す「ヒ（必）」を合わせた字',
      memoParts: [
        { text: '穀物の「禾」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ヒ（必）', role: 'phonetic' },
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
        { role: 'phonetic' } // 10 音部品
      ]
    },

    // ==========================================================
    // 俵（10画・形声 亻＋表）— 人（亻）の意味と、音を表す「ヒョウ（表）」を合わせた字
    // ==========================================================
    {
      char: '俵',
      grade: 6,
      gyo: 'た',
      sortKana: 'たわら',
      on: ['ヒョウ'],
      kun: ['たわら'],
      category: '形声',
      semanticPart: '亻',
      phoneticPart: '表',
      memo: '人（亻）の意味と、音を表す「ヒョウ（表）」を合わせた字',
      memoParts: [
        { text: '人（亻）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ヒョウ（表）', role: 'phonetic' },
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
    // 腹（13画・形声 月＋复）— 体の「月（肉）」の意味と、音を表す「フク（复）」を合わせた字
    // ==========================================================
    {
      char: '腹',
      grade: 6,
      gyo: 'は',
      sortKana: 'はら',
      on: ['フク'],
      kun: ['はら'],
      category: '形声',
      semanticPart: '月',
      phoneticPart: '复',
      memo: '体の「月（肉）」の意味と、音を表す「フク（复）」を合わせた字',
      memoParts: [
        { text: '体の「月（肉）」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'フク（复）', role: 'phonetic' },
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
    // 奮（16画・会意）— 鳥（隹）が羽（大）を広げて、田（田）の上を勢いよく飛び立つ様子を表す字
    // ==========================================================
    {
      char: '奮',
      grade: 6,
      gyo: 'は',
      sortKana: 'ふるう',
      on: ['フン'],
      kun: ['ふる・う'],
      category: '会意',
      memo: '鳥（隹）が羽（大）を広げて、田（田）の上を勢いよく飛び立つ様子を表す字',
      memoParts: [
        { text: '鳥（' },
        { text: '隹' },
        { text: '）が羽（大）を広げて、' },
        { text: '田' },
        { text: '（田）の上を勢いよく飛び立つ様子を表す字' }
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
        { role: 'main' }, // 13
        { role: 'main' }, // 14
        { role: 'main' }, // 15
        { role: 'main' } // 16
      ]
    },

    // ==========================================================
    // 並（8画・会意）— 二人が同じようにならんで並び立っている様子を表す字
    // ==========================================================
    {
      char: '並',
      grade: 6,
      gyo: 'な',
      sortKana: 'ならぶ',
      on: ['ヘイ'],
      kun: ['なみ', 'なら・ぶ', 'なら・べる', 'なら・びに'],
      category: '会意',
      memo: '二人が同じようにならんで並び立っている様子を表す字',
      memoParts: [
        { text: '二人が同じように' },
        { text: 'ならんで' },
        { text: '並び立っている様子を表す字' }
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
    // 陛（10画・形声 阝＋坒）— 階段のある丘（阝）の意味と、音を表す「ヘイ（坒）」を合わせた字
    // ==========================================================
    {
      char: '陛',
      grade: 6,
      gyo: 'は',
      sortKana: 'へい',
      on: ['ヘイ'],
      kun: [],
      category: '形声',
      semanticPart: '阝',
      phoneticPart: '坒',
      memo: '階段のある丘（阝）の意味と、音を表す「ヘイ（坒）」を合わせた字',
      memoParts: [
        { text: '階段のある丘（阝）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ヘイ（坒）', role: 'phonetic' },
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
    // 閉（11画・会意）— 二つの門（門）を、棒（才）で内外から押し閉ざす様子を表す字
    // ==========================================================
    {
      char: '閉',
      grade: 6,
      gyo: 'た',
      sortKana: 'とじる',
      on: ['ヘイ'],
      kun: ['と・じる', 'と・ざす', 'し・まる', 'し・める'],
      category: '会意',
      memo: '二つの門（門）を、棒（才）で内外から押し閉ざす様子を表す字',
      memoParts: [
        { text: '二つの' },
        { text: '門' },
        { text: '（門）を、棒（' },
        { text: '才' },
        { text: '）で内外から押し閉ざす様子を表す字' }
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
        { role: 'main' } // 11
      ]
    },

    // ==========================================================
    // 片（4画・象形）— 木を二つに割って、片方の半分になった木の形を表す字
    // ==========================================================
    {
      char: '片',
      grade: 6,
      gyo: 'か',
      sortKana: 'かた',
      on: ['ヘン'],
      kun: ['かた'],
      category: '象形',
      memo: '木を二つに割って、片方の半分になった木の形を表す字',
      memoParts: [
        { text: '木' },
        { text: 'を二つに割って、片方の半分になった木の形を表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' } // 4
      ]
    },

    // ==========================================================
    // 補（12画・形声 衤＋甫）— 衣服の「衤」の意味と、音を表す「ホ（甫）」を合わせた字
    // ==========================================================
    {
      char: '補',
      grade: 6,
      gyo: 'あ',
      sortKana: 'おぎなう',
      on: ['ホ'],
      kun: ['おぎな・う'],
      category: '形声',
      semanticPart: '衤',
      phoneticPart: '甫',
      memo: '衣服の「衤」の意味と、音を表す「ホ（甫）」を合わせた字',
      memoParts: [
        { text: '衣服の「衤」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ホ（甫）', role: 'phonetic' },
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
    // 暮（14画・形声 日＋莫）— 太陽の「日」の意味と、音を表す「ボ（莫）」を合わせた字
    // ==========================================================
    {
      char: '暮',
      grade: 6,
      gyo: 'か',
      sortKana: 'くれる',
      on: ['ボ'],
      kun: ['く・れる', 'く・らす'],
      category: '形声',
      semanticPart: '日',
      phoneticPart: '莫',
      memo: '太陽の「日」の意味と、音を表す「ボ（莫）」を合わせた字',
      memoParts: [
        { text: '太陽の「日」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ボ（莫）', role: 'phonetic' },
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
        { role: 'semantic' } // 14 意味部品
      ]
    },

    // ==========================================================
    // 宝（8画・会意）— 屋根（宀）の中に、宝玉（玉）を大切にしまった様子を表す字
    // ==========================================================
    {
      char: '宝',
      grade: 6,
      gyo: 'た',
      sortKana: 'たから',
      on: ['ホウ'],
      kun: ['たから'],
      category: '会意',
      memo: '屋根（宀）の中に、宝玉（玉）を大切にしまった様子を表す字',
      memoParts: [
        { text: '屋根（宀）の中に、宝' },
        { text: '玉' },
        { text: '（玉）を大切にしまった様子を表す字' }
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
    // 訪（11画・形声 言＋方）— ことばの「言」の意味と、音を表す「ホウ（方）」を合わせた字
    // ==========================================================
    {
      char: '訪',
      grade: 6,
      gyo: 'あ',
      sortKana: 'おとずれる',
      on: ['ホウ'],
      kun: ['おとず・れる', 'たず・ねる'],
      category: '形声',
      semanticPart: '言',
      phoneticPart: '方',
      memo: 'ことばの「言」の意味と、音を表す「ホウ（方）」を合わせた字',
      memoParts: [
        { text: 'ことばの「言」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ホウ（方）', role: 'phonetic' },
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
        { role: 'phonetic' } // 11 音部品
      ]
    }

  ];

  // 現代字形（KanjiVG d100）を全字に適用（画数不一致は例外で検出）
  items.forEach(function (item) {
    Core.withKvgModern(item, item.char);
  });

  Core.registerPart({ items: items, componentOrigins: componentOrigins, originNotes: originNotes });
})();
