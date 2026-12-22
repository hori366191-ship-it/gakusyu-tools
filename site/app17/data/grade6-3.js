/* 漢字の成り立ち（app17）— 小学6年生 軽量v1メタデータ パート3（24字）
 * 収録字（五十音順）: 皇・紅・降・鋼・刻・穀・骨・困・砂・座・済・裁・策・冊・蚕・至・私・姿・視・詞・誌・磁・射・捨
 * 内訳: 形声 18字 / 会意 4字 / 象形 2字 / 指事 0字 ・ 合計 246画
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
    '夅': '前を向いた足と、後ろ向きの足を並べて、下っていく形。「コウ」の音を表す部品。',
    '岡': '外側の囲いの上に、山のように高くつらなるひびきの形。「おか」の意味と「コウ」の音を表す部品。',
    '亥': 'いのししの姿をかたどった形。「十二支の亥」と「ガイ」の音を表す部品。',
    '殻': '固い皮（壳）を、手に道具を持ってたたき割る形。「カク」の音を表す部品。',
    '坐': '二人の人が土の上に向かい合ってすわる形。「すわる」の意味と「ザ」の音を表す部品。',
    '斉': '三つの穂がそろって平等に実る形。「ひとしい」の意味と「セイ」の音を表す部品。',
    '𢦏': '木を戈で切り取る形。「サイ」の音を表す部品。',
    '朿': '木にとげのある、とげの木の形。「とげ」の意味と「シ」の音を表す部品。',
    '厶': '腕をまげて、自分のものを自分のものとして囲いこむ形。「シ」の音を表す部品。',
    '次': 'あくびをする人の形。「つぎ」「つぐ」の意味と「シ」の音を表す部品。',
    '司': '口で差配する人の形。「つかさどる」の意味と「シ」の音を表す部品。',
    '志': '心の上に、志すしるしを立てた形。「こころざし」の意味と「シ」の音を表す部品。',
    '兹': '草木がしげる形。「しげる」の意味と「ジ」の音を表す部品。',
    '舎': '屋根の下の、人々が休む小屋の形。「やど」の意味と「シャ」の音を表す部品。'
  };

  // ------------------------------------------------------------
  // 詳しい成り立ち解説（主要字）
  // ------------------------------------------------------------
  const originNotes = {
    '皇': {
      title: 'なぜ「白」と「王」で「こう」なの？',
      sections: [
        { heading: '光りかがやく日と、王', body: '「皇」は、光りかがやく太陽の形「白」と、権力のしるしである「王」を合わせた会意文字です。天に光りかがやく神の姿を表しました。' },
        { heading: '「天皇」「皇后」', body: '光りかがやく、すぐれた人の意から、天の神や国の君主を表すようになり、「天皇」「皇居」のように使います。' }
      ]
    },
    '裁': {
      title: 'なぜ「衣」と「𢦏」で「たつ」なの？',
      sections: [
        { heading: '衣服の「衣」と、音を表す「𢦏」', body: '「裁」は、衣服を表す「衣」と、音を表す「𢦏（サイ）」を合わせた形声文字です。「𢦏」は木を戈で切り取る形で、「サイ」という音を表しました。' },
        { heading: '布を切って着物を作る', body: '「衣」と合わさって、布を裁ち切って着物を作ることを表すようになり、「たつ」「さばく」と読み、「裁縫」「裁判」のように使います。' }
      ]
    },
    '冊': {
      title: 'なぜ「冊」が「ふみ」なの？',
      sections: [
        { heading: '木札をひもでつなぐ', body: '「冊」は、文字を書いた細い木札を、ひもで二つに束ねた形を表す象形文字です。真ん中の横の画が、木札をとおすひもを表しています。' },
        { heading: '「冊子」「別冊」', body: '字を書きしるした木札の束から、書物や文書を数えることばになり、「冊子」「別冊」のように使います。' }
      ]
    },
    '至': {
      title: 'なぜ「至」が「いたる」なの？',
      sections: [
        { heading: '矢が地面にささる形', body: '「至」は、飛んできた矢が地面にささって、とどまった様子を表す象形文字です。下の横画が地面を表しています。' },
        { heading: '「いたる」「いただく」', body: '矢が地面にとどまる様子から、「いたる」「とどこおる」という意味になり、「到着」「最上」のように、ある所まで行きつくことを表します。' }
      ]
    },
    '射': {
      title: 'なぜ「身」と「寸」で「いる」なの？',
      sections: [
        { heading: '弓を引く体と、弓矢', body: '「射」は、弓を引くときの体の形「身」と、手にした弓矢を表す「寸」を合わせた会意文字です。弓矢を構えて矢を放つ様子を表しました。' },
        { heading: '「射撃」「放水」', body: '矢を遠くへ飛ばすことから「いる」「うつ」と読み、光や水などを遠くへとどかせることにも使われるようになりました。' }
      ]
    },
    '尺': {
      title: 'なぜ「尺」が長さの単位なの？',
      sections: [
        { heading: '人の体に印をつける', body: '「尺」は、人の体を表す「尸」に、測るしるしの「丶」を添えた会意文字です。手首からひじまでの長さなどを測る単位として使われました。' },
        { heading: '「尺」「尺度」', body: 'ものの長さを測る単位となり、「尺」「尺度」「縮尺」のように、長さや程度をはかる言葉に使われます。' }
      ]
    },
    '若': {
      title: 'なぜ「艹」と「右」で「わかい」なの？',
      sections: [
        { heading: '草の中から出た芽', body: '「若」は、草を表す「艹（くさかんむり）」と、手の形「右」を合わせた会意文字です。草の中から出てきたやわらかい若い芽を、手で摘み取る様子を表しました。' },
        { heading: 'やわらかい・若い', body: 'やわらかくてみずみずしい芽の様子から、「わかい」という意味になり、「若葉」「若者」のように使います。' }
      ]
    },
    '穀': {
      title: 'なぜ「禾」と「殻」で「こく」なの？',
      sections: [
        { heading: '穀物の「禾」と、音の「殻」', body: '「穀」は、稲などの穀物を表す「禾」と、音を表す「殻（コク）」を合わせた形声文字です。「殻」は固い皮をたたき割る形で、「コク」という音を表しました。' },
        { heading: '人を養う穀物', body: '「禾」の意味と合わさって、外側の皮に包まれた稲・麦・豆などの穀物を表すようになりました。「穀物」「五穀」のように使います。' }
      ]
    }
  };

  // ------------------------------------------------------------
  // 小6 パート3（24字）
  // ------------------------------------------------------------
  const items = [
    // ==========================================================
    // 皇（9画・会意）— 光りかがやく日の形（白）と、権力のしるし（王）を合わせ、天の神を表す字
    // ==========================================================
    {
      char: '皇',
      grade: 6,
      gyo: 'か',
      sortKana: 'こう',
      on: ['コウ', 'オウ'],
      kun: [],
      category: '会意',
      memo: '光りかがやく日の形（白）と、権力のしるし（王）を合わせ、天の神を表す字',
      memoParts: [
        { text: '光りかがやく日の形（' },
        { text: '白' },
        { text: '）と、権力のしるし（' },
        { text: '王' },
        { text: '）を合わせ、天の神を表す字' }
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
    // 紅（9画・形声 糸＋工）— 糸の「糸」の意味と、音を表す「コウ（工）」を合わせた字
    // ==========================================================
    {
      char: '紅',
      grade: 6,
      gyo: 'は',
      sortKana: 'べに',
      on: ['コウ', 'ク'],
      kun: ['べに', 'くれない'],
      category: '形声',
      semanticPart: '糸',
      phoneticPart: '工',
      memo: '糸の「糸」の意味と、音を表す「コウ（工）」を合わせた字',
      memoParts: [
        { text: '糸の「糸」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'コウ（工）', role: 'phonetic' },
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
        { role: 'phonetic' } // 9 音部品
      ]
    },

    // ==========================================================
    // 降（10画・形声 阝＋夅）— 階段のある丘（阝）の意味と、音を表す「コウ（夅）」を合わせた字
    // ==========================================================
    {
      char: '降',
      grade: 6,
      gyo: 'あ',
      sortKana: 'おりる',
      on: ['コウ', 'ゴ'],
      kun: ['お・りる', 'お・ろす', 'ふ・る', 'くだ・る', 'くだ・す'],
      category: '形声',
      semanticPart: '阝',
      phoneticPart: '夅',
      memo: '階段のある丘（阝）の意味と、音を表す「コウ（夅）」を合わせた字',
      memoParts: [
        { text: '階段のある丘（阝）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'コウ（夅）', role: 'phonetic' },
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
    // 鋼（16画・形声 金＋岡）— 金属の「金」の意味と、音を表す「コウ（岡）」を合わせた字
    // ==========================================================
    {
      char: '鋼',
      grade: 6,
      gyo: 'は',
      sortKana: 'はがね',
      on: ['コウ'],
      kun: ['はがね'],
      category: '形声',
      semanticPart: '金',
      phoneticPart: '岡',
      memo: '金属の「金」の意味と、音を表す「コウ（岡）」を合わせた字',
      memoParts: [
        { text: '金属の「金」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'コウ（岡）', role: 'phonetic' },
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
        { role: 'phonetic' }, // 14 音部品
        { role: 'phonetic' }, // 15 音部品
        { role: 'phonetic' } // 16 音部品
      ]
    },

    // ==========================================================
    // 刻（8画・形声 刀＋亥）— 刀（刂）の意味と、音を表す「コク（亥）」を合わせた字
    // ==========================================================
    {
      char: '刻',
      grade: 6,
      gyo: 'か',
      sortKana: 'きざむ',
      on: ['コク'],
      kun: ['きざ・む'],
      category: '形声',
      semanticPart: '刀',
      phoneticPart: '亥',
      memo: '刀（刂）の意味と、音を表す「コク（亥）」を合わせた字',
      memoParts: [
        { text: '刀（刂）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'コク（亥）', role: 'phonetic' },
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
        { role: 'semantic' } // 8 意味部品
      ]
    },

    // ==========================================================
    // 穀（14画・形声 禾＋殻）— 穀物の「禾」の意味と、音を表す「コク（殻）」を合わせた字
    // ==========================================================
    {
      char: '穀',
      grade: 6,
      gyo: 'か',
      sortKana: 'こく',
      on: ['コク'],
      kun: [],
      category: '形声',
      semanticPart: '禾',
      phoneticPart: '殻',
      memo: '穀物の「禾」の意味と、音を表す「コク（殻）」を合わせた字',
      memoParts: [
        { text: '穀物の「禾」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'コク（殻）', role: 'phonetic' },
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
        { role: 'semantic' }, // 9 意味部品
        { role: 'semantic' }, // 10 意味部品
        { role: 'phonetic' }, // 11 音部品
        { role: 'phonetic' }, // 12 音部品
        { role: 'phonetic' }, // 13 音部品
        { role: 'phonetic' } // 14 音部品
      ]
    },

    // ==========================================================
    // 骨（10画・会意）— 頭の骨（冎）の上に、肉（月）をかぶせて包んだ様子を表す字
    // ==========================================================
    {
      char: '骨',
      grade: 6,
      gyo: 'は',
      sortKana: 'ほね',
      on: ['コツ'],
      kun: ['ほね'],
      category: '会意',
      memo: '頭の骨（冎）の上に、肉（月）をかぶせて包んだ様子を表す字',
      memoParts: [
        { text: '頭の骨（冎）の上に、' },
        { text: '肉（月）' },
        { text: 'をかぶせて包んだ様子を表す字' }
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
    // 困（7画・会意）— 四角い囲い（囗）の中に、木をとじこめた様子を表す字
    // ==========================================================
    {
      char: '困',
      grade: 6,
      gyo: 'か',
      sortKana: 'こまる',
      on: ['コン'],
      kun: ['こま・る'],
      category: '会意',
      memo: '四角い囲い（囗）の中に、木をとじこめた様子を表す字',
      memoParts: [
        { text: '四角い囲い（囗）の中に、' },
        { text: '木' },
        { text: 'をとじこめた様子を表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' }, // 3
        { role: 'main' }, // 4
        { role: 'main' }, // 5
        { role: 'main' }, // 6
        { role: 'main' } // 7
      ]
    },

    // ==========================================================
    // 砂（9画・形声 石＋少）— 石の「石」の意味と、音を表す「サ（少）」を合わせた字
    // ==========================================================
    {
      char: '砂',
      grade: 6,
      gyo: 'さ',
      sortKana: 'すな',
      on: ['サ', 'シャ'],
      kun: ['すな'],
      category: '形声',
      semanticPart: '石',
      phoneticPart: '少',
      memo: '石の「石」の意味と、音を表す「サ（少）」を合わせた字',
      memoParts: [
        { text: '石の「石」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'サ（少）', role: 'phonetic' },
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
        { role: 'phonetic' } // 9 音部品
      ]
    },

    // ==========================================================
    // 座（10画・形声 广＋坐）— 建物の屋根「广」の意味と、音を表す「ザ（坐）」を合わせた字
    // ==========================================================
    {
      char: '座',
      grade: 6,
      gyo: 'さ',
      sortKana: 'すわる',
      on: ['ザ'],
      kun: ['すわ・る'],
      category: '形声',
      semanticPart: '广',
      phoneticPart: '坐',
      memo: '建物の屋根「广」の意味と、音を表す「ザ（坐）」を合わせた字',
      memoParts: [
        { text: '建物の屋根「广」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ザ（坐）', role: 'phonetic' },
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
    // 済（11画・形声 氵＋斉）— 水（氵）の意味と、音を表す「サイ（斉）」を合わせた字
    // ==========================================================
    {
      char: '済',
      grade: 6,
      gyo: 'さ',
      sortKana: 'すむ',
      on: ['サイ', 'ザイ'],
      kun: ['す・む', 'す・ます'],
      category: '形声',
      semanticPart: '氵',
      phoneticPart: '斉',
      memo: '水（氵）の意味と、音を表す「サイ（斉）」を合わせた字',
      memoParts: [
        { text: '水（氵）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'サイ（斉）', role: 'phonetic' },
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
    // 裁（12画・形声 衣＋𢦏）— 衣服の「衣」の意味と、音を表す「サイ（𢦏）」を合わせた字
    // ==========================================================
    {
      char: '裁',
      grade: 6,
      gyo: 'た',
      sortKana: 'たつ',
      on: ['サイ'],
      kun: ['た・つ', 'さば・く'],
      category: '形声',
      semanticPart: '衣',
      phoneticPart: '𢦏',
      memo: '衣服の「衣」の意味と、音を表す「サイ（𢦏）」を合わせた字',
      memoParts: [
        { text: '衣服の「衣」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'サイ（𢦏）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'phonetic' }, // 1 音部品
        { role: 'phonetic' }, // 2 音部品
        { role: 'phonetic' }, // 3 音部品
        { role: 'semantic' }, // 4 意味部品
        { role: 'semantic' }, // 5 意味部品
        { role: 'semantic' }, // 6 意味部品
        { role: 'semantic' }, // 7 意味部品
        { role: 'semantic' }, // 8 意味部品
        { role: 'semantic' }, // 9 意味部品
        { role: 'phonetic' }, // 10 音部品
        { role: 'phonetic' }, // 11 音部品
        { role: 'phonetic' } // 12 音部品
      ]
    },

    // ==========================================================
    // 策（12画・形声 竹＋朿）— 竹の「竹」の意味と、音を表す「サク（朿）」を合わせた字
    // ==========================================================
    {
      char: '策',
      grade: 6,
      gyo: 'さ',
      sortKana: 'さく',
      on: ['サク'],
      kun: [],
      category: '形声',
      semanticPart: '竹',
      phoneticPart: '朿',
      memo: '竹の「竹」の意味と、音を表す「サク（朿）」を合わせた字',
      memoParts: [
        { text: '竹の「竹」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'サク（朿）', role: 'phonetic' },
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
        { role: 'phonetic' } // 12 音部品
      ]
    },

    // ==========================================================
    // 冊（5画・象形）— 文字を書いた細い木札を、ひもで二つに束ねた形を表す字
    // ==========================================================
    {
      char: '冊',
      grade: 6,
      gyo: 'さ',
      sortKana: 'さつ',
      on: ['サツ', 'サク'],
      kun: [],
      category: '象形',
      memo: '文字を書いた細い木札を、ひもで二つに束ねた形を表す字',
      memoParts: [
        { text: '文字を書いた細い' },
        { text: '木札' },
        { text: 'を、ひもで二つに束ねた形を表す字' }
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
    // 蚕（10画・形声 虫＋天）— 虫の「虫」の意味と、音を表す「サン（天）」を合わせた字
    // ==========================================================
    {
      char: '蚕',
      grade: 6,
      gyo: 'か',
      sortKana: 'かいこ',
      on: ['サン'],
      kun: ['かいこ'],
      category: '形声',
      semanticPart: '虫',
      phoneticPart: '天',
      memo: '虫の「虫」の意味と、音を表す「サン（天）」を合わせた字',
      memoParts: [
        { text: '虫の「虫」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'サン（天）', role: 'phonetic' },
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
        { role: 'semantic' }, // 8 意味部品
        { role: 'semantic' }, // 9 意味部品
        { role: 'semantic' } // 10 意味部品
      ]
    },

    // ==========================================================
    // 至（6画・象形）— 矢が地面にささって、そこにとどまる様子を表す字
    // ==========================================================
    {
      char: '至',
      grade: 6,
      gyo: 'あ',
      sortKana: 'いたる',
      on: ['シ'],
      kun: ['いた・る'],
      category: '象形',
      memo: '矢が地面にささって、そこにとどまる様子を表す字',
      memoParts: [
        { text: '矢' },
        { text: 'が地面にささって、そこに' },
        { text: 'とどまる' },
        { text: '様子を表す字' }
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
    // 私（7画・形声 禾＋厶）— 穀物の「禾」の意味と、音を表す「シ（厶）」を合わせた字
    // ==========================================================
    {
      char: '私',
      grade: 6,
      gyo: 'わ',
      sortKana: 'わたし',
      on: ['シ'],
      kun: ['わたし', 'わたくし'],
      category: '形声',
      semanticPart: '禾',
      phoneticPart: '厶',
      memo: '穀物の「禾」の意味と、音を表す「シ（厶）」を合わせた字',
      memoParts: [
        { text: '穀物の「禾」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'シ（厶）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'semantic' }, // 1 意味部品
        { role: 'semantic' }, // 2 意味部品
        { role: 'semantic' }, // 3 意味部品
        { role: 'semantic' }, // 4 意味部品
        { role: 'semantic' }, // 5 意味部品
        { role: 'phonetic' }, // 6 音部品
        { role: 'phonetic' } // 7 音部品
      ]
    },

    // ==========================================================
    // 姿（9画・形声 女＋次）— 女性の「女」の意味と、音を表す「シ（次）」を合わせた字
    // ==========================================================
    {
      char: '姿',
      grade: 6,
      gyo: 'さ',
      sortKana: 'すがた',
      on: ['シ'],
      kun: ['すがた'],
      category: '形声',
      semanticPart: '女',
      phoneticPart: '次',
      memo: '女性の「女」の意味と、音を表す「シ（次）」を合わせた字',
      memoParts: [
        { text: '女性の「女」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'シ（次）', role: 'phonetic' },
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
    // 視（11画・形声 見＋示）— 見る「見」の意味と、音を表す「シ（示）」を合わせた字
    // ==========================================================
    {
      char: '視',
      grade: 6,
      gyo: 'さ',
      sortKana: 'し',
      on: ['シ'],
      kun: [],
      category: '形声',
      semanticPart: '見',
      phoneticPart: '示',
      memo: '見る「見」の意味と、音を表す「シ（示）」を合わせた字',
      memoParts: [
        { text: '見る「見」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'シ（示）', role: 'phonetic' },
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
        { role: 'semantic' }, // 8 意味部品
        { role: 'semantic' }, // 9 意味部品
        { role: 'semantic' }, // 10 意味部品
        { role: 'semantic' } // 11 意味部品
      ]
    },

    // ==========================================================
    // 詞（12画・形声 言＋司）— ことばの「言」の意味と、音を表す「シ（司）」を合わせた字
    // ==========================================================
    {
      char: '詞',
      grade: 6,
      gyo: 'さ',
      sortKana: 'し',
      on: ['シ'],
      kun: [],
      category: '形声',
      semanticPart: '言',
      phoneticPart: '司',
      memo: 'ことばの「言」の意味と、音を表す「シ（司）」を合わせた字',
      memoParts: [
        { text: 'ことばの「言」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'シ（司）', role: 'phonetic' },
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
        { role: 'phonetic' } // 12 音部品
      ]
    },

    // ==========================================================
    // 誌（14画・形声 言＋志）— ことばの「言」の意味と、音を表す「シ（志）」を合わせた字
    // ==========================================================
    {
      char: '誌',
      grade: 6,
      gyo: 'さ',
      sortKana: 'し',
      on: ['シ'],
      kun: [],
      category: '形声',
      semanticPart: '言',
      phoneticPart: '志',
      memo: 'ことばの「言」の意味と、音を表す「シ（志）」を合わせた字',
      memoParts: [
        { text: 'ことばの「言」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'シ（志）', role: 'phonetic' },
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
    // 磁（14画・形声 石＋兹）— 石の「石」の意味と、音を表す「ジ（兹）」を合わせた字
    // ==========================================================
    {
      char: '磁',
      grade: 6,
      gyo: 'さ',
      sortKana: 'じ',
      on: ['ジ'],
      kun: [],
      category: '形声',
      semanticPart: '石',
      phoneticPart: '兹',
      memo: '石の「石」の意味と、音を表す「ジ（兹）」を合わせた字',
      memoParts: [
        { text: '石の「石」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ジ（兹）', role: 'phonetic' },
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
        { role: 'phonetic' }, // 13 音部品
        { role: 'phonetic' } // 14 音部品
      ]
    },

    // ==========================================================
    // 射（10画・会意）— 弓を引く体（身）と、手にした弓矢（寸）を合わせ、矢を放つことを表す字
    // ==========================================================
    {
      char: '射',
      grade: 6,
      gyo: 'あ',
      sortKana: 'いる',
      on: ['シャ'],
      kun: ['い・る', 'う・つ'],
      category: '会意',
      memo: '弓を引く体（身）と、手にした弓矢（寸）を合わせ、矢を放つことを表す字',
      memoParts: [
        { text: '弓を引く体（' },
        { text: '身' },
        { text: '）と、手にした弓矢（' },
        { text: '寸' },
        { text: '）を合わせ、矢を放つことを表す字' }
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
    // 捨（11画・形声 扌＋舎）— 手（扌）の意味と、音を表す「シャ（舎）」を合わせた字
    // ==========================================================
    {
      char: '捨',
      grade: 6,
      gyo: 'さ',
      sortKana: 'すてる',
      on: ['シャ'],
      kun: ['す・てる'],
      category: '形声',
      semanticPart: '扌',
      phoneticPart: '舎',
      memo: '手（扌）の意味と、音を表す「シャ（舎）」を合わせた字',
      memoParts: [
        { text: '手（扌）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'シャ（舎）', role: 'phonetic' },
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
    }

  ];

  // 現代字形（KanjiVG d100）を全字に適用（画数不一致は例外で検出）
  items.forEach(function (item) {
    Core.withKvgModern(item, item.char);
  });

  Core.registerPart({ items: items, componentOrigins: componentOrigins, originNotes: originNotes });
})();
