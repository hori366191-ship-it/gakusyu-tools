/* 漢字の成り立ち（app17）— 小学6年生 軽量v1メタデータ パート8（23字）
 * 収録字（五十音順）: 亡・忘・棒・枚・幕・密・盟・模・訳・郵・優・預・幼・欲・翌・乱・卵・覧・裏・律・臨・朗・論
 * 内訳: 形声 16字 / 会意 6字 / 象形 1字 / 指事 0字 ・ 合計 256画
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
    '亡': '人がかくしがまえに身を隠す形。「ない」「ほろびる」の意味と「ボウ」の音を表す部品。',
    '奉': '両手で木の枝を高くささげる形。「たてまつる」の意味と「ホウ」の音を表す部品。',
    '巾': '布をひろげて、中央をひもでとめた形。「ぬの」の意味と「キン」の音を表す部品。',
    '宓': '屋根の下で、静かに物をいましめる形。「ひっそり」の意味と「ヒツ」の音を表す部品。',
    '明': '日と月が並んで、あたりが明るくなる形。「あかるい」の意味と「メイ」の音を表す部品。',
    '垂': '枝が下にたれさがる形。「たれる」の意味と「スイ」の音を表す部品。',
    '憂': '心配ごとで、頭をかかえて顔をくもらせる形。「うれえる」の意味と「ユウ」の音を表す部品。',
    '幺': '糸のよりの細い形。「ちいさい」の意味と「よう」の音を表す部品。',
    '谷': '山の間から水が流れ出る、たにの形。「たに」の意味と「コク」の音を表す部品。',
    '羽': '鳥の二枚の羽を並べた形。「はね」の意味と「ウ」の音を表す部品。',
    '監': '人がうつむいて、水に自分の姿をうつす形。「みる」の意味と「ラン」の音を表す部品。',
    '良': '流し台の上で、米をとぎすすぐ形。「よい」の意味と「リョウ」の音を表す部品。',
    '侖': '竹簡を集めて、順序よく並べそろえた形。「ロン」の音を表す部品。'
  };

  // ------------------------------------------------------------
  // 詳しい成り立ち解説（主要字）
  // ------------------------------------------------------------
  const originNotes = {
    '卵': {
      title: 'なぜ「卵」が「たまご」なの？',
      sections: [
        { heading: '二つの卵の形', body: '「卵」は、魚の卵や鳥の卵が二つ並んで、われそうになっている形を表す象形文字です。左右の画が卵のわく、中の点がようを表しています。' },
        { heading: '「卵」「産卵」', body: '二つ並んだ卵の形から、「たまご」を表し、「産卵」「卵白」のように使います。' }
      ]
    },
    '乱': {
      title: 'なぜ「乱」が「みだれる」なの？',
      sections: [
        { heading: '糸の手と、とかす道具', body: '「乱」は、糸をたぐる手を表す「舌」と、糸をとかす道具を表す「乙」を合わせた会意文字です。糸がからまって、手に負えなくなる様子を表しました。' },
        { heading: '「混乱」「乱暴」', body: '糸がからまることから、「みだれる」「みだす」という意味になり、「混乱」「乱暴」のように使います。' }
      ]
    },
    '臨': {
      title: 'なぜ「臨」が「のぞむ」なの？',
      sections: [
        { heading: 'ふり返って見る形と、高い所から見下ろす形', body: '「臨」は、人がふり返って見る形を表す「臣」と、高い所に立って下を見おろす形を組み合わせた会意文字です。目を細めて、下の物をじっと見おろす様子を表しました。' },
        { heading: '「臨む」「臨時」', body: 'その場に立って向かい合うことから、「のぞむ」「のぞむ（面する）」という意味になり、「臨む」「臨時」のように使います。' }
      ]
    },
    '裏': {
      title: 'なぜ「衣」と「里」で「うら」なの？',
      sections: [
        { heading: '着物の内側に模様がかくれる', body: '「裏」は、衣服を表す「衣」と、その内側に模様を表す「里」を合わせた会意文字です。着物の内側に、模様がかくれて見えないことから、うら側を表しました。' },
        { heading: '「裏地」「裏切り」', body: '表から見えにくい側から、「うら」という意味になり、「裏地」「裏門」のように使います。' }
      ]
    },
    '翌': {
      title: 'なぜ「羽」と「立」で「あくる」なの？',
      sections: [
        { heading: '音を表す「羽」と、立つ「立」', body: '「翌」は、音を表す「羽（ヨク）」と、立つことを表す「立」を合わせた形声文字です。「羽」は鳥の羽を表し、「ヨク」という音を表しました。' },
        { heading: '卵がかえて、次の日', body: '羽を立てて、卵がかえる次の日を表すことから、「あくる」「あくる日」という意味になり、「翌日」「翌年」のように使います。' }
      ]
    },
    '律': {
      title: 'なぜ「彳」と「聿」で「りつ」なの？',
      sections: [
        { heading: '道を歩く「彳」と、音の「聿」', body: '「律」は、道を歩くことを表す「彳（ぎょうにんべん）」と、音を表す「聿（イツ）」を合わせた形声文字です。「聿」は筆を手に持った形で、「リツ」という音を表しました。' },
        { heading: '人々の守るきまり', body: '道を行くときの決まりから、「きまり」「のり」という意味になり、「法律」「規律」のように使います。' }
      ]
    },
    '朗': {
      title: 'なぜ「良」と「月」で「ほがらか」なの？',
      sections: [
        { heading: '音を表す「良」と、月の「月」', body: '「朗」は、音を表す「良（リョウ）」と、月を表す「月」を合わせた形声文字です。月が明るく照らす様子を表しました。' },
        { heading: '明るくさわやかな様子', body: '月が明るく光ることから、「ほがらか」「あきらか」という意味になり、「明朗」「朗読」のように、はっきりしていることを表します。' }
      ]
    },
    '論': {
      title: 'なぜ「言」と「侖」で「ろん」なの？',
      sections: [
        { heading: 'ことばの「言」と、音の「侖」', body: '「論」は、ことばを表す「言」と、音を表す「侖（リン）」を合わせた形声文字です。「侖」は竹簡を集めてじゅんに並べる形で、「ロン」という音を表しました。' },
        { heading: '筋道を立てて話す', body: '「言」と合わさって、筋道を立てて物事を述べることを表すようになり、「議論」「論理」のように使います。' }
      ]
    }
  };

  // ------------------------------------------------------------
  // 小6 パート8（23字）
  // ------------------------------------------------------------
  const items = [
    // ==========================================================
    // 亡（3画・会意）— 人がかくしがまえ（匸）の中に身を隠し、見えなくなる様子を表す字
    // ==========================================================
    {
      char: '亡',
      grade: 6,
      gyo: 'な',
      sortKana: 'ない',
      on: ['ボウ', 'モウ'],
      kun: ['な・い'],
      category: '会意',
      memo: '人がかくしがまえ（匸）の中に身を隠し、見えなくなる様子を表す字',
      memoParts: [
        { text: '人がかくしがまえ（匸）の中に身を' },
        { text: '隠し' },
        { text: '、見えなくなる様子を表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' } // 3
      ]
    },

    // ==========================================================
    // 忘（7画・形声 心＋亡）— 心の「心」の意味と、音を表す「ボウ（亡）」を合わせた字
    // ==========================================================
    {
      char: '忘',
      grade: 6,
      gyo: 'わ',
      sortKana: 'わすれる',
      on: ['ボウ'],
      kun: ['わす・れる'],
      category: '形声',
      semanticPart: '心',
      phoneticPart: '亡',
      memo: '心の「心」の意味と、音を表す「ボウ（亡）」を合わせた字',
      memoParts: [
        { text: '心の「心」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ボウ（亡）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        { role: 'phonetic' }, // 1 音部品
        { role: 'phonetic' }, // 2 音部品
        { role: 'phonetic' }, // 3 音部品
        { role: 'semantic' }, // 4 意味部品
        { role: 'semantic' }, // 5 意味部品
        { role: 'semantic' }, // 6 意味部品
        { role: 'semantic' } // 7 意味部品
      ]
    },

    // ==========================================================
    // 棒（12画・形声 木＋奉）— 木の「木」の意味と、音を表す「ボウ（奉）」を合わせた字
    // ==========================================================
    {
      char: '棒',
      grade: 6,
      gyo: 'は',
      sortKana: 'ぼう',
      on: ['ボウ'],
      kun: [],
      category: '形声',
      semanticPart: '木',
      phoneticPart: '奉',
      memo: '木の「木」の意味と、音を表す「ボウ（奉）」を合わせた字',
      memoParts: [
        { text: '木の「木」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ボウ（奉）', role: 'phonetic' },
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
    // 枚（8画・会意）— 木の枝を、手（攵）で折り取って数える様子を表す字
    // ==========================================================
    {
      char: '枚',
      grade: 6,
      gyo: 'ま',
      sortKana: 'まい',
      on: ['マイ'],
      kun: [],
      category: '会意',
      memo: '木の枝を、手（攵）で折り取って数える様子を表す字',
      memoParts: [
        { text: '木' },
        { text: 'の枝を、手（' },
        { text: '攵' },
        { text: '）で折り取って数える様子を表す字' }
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
    // 幕（13画・形声 巾＋莫）— 布の「巾」の意味と、音を表す「マク（莫）」を合わせた字
    // ==========================================================
    {
      char: '幕',
      grade: 6,
      gyo: 'ま',
      sortKana: 'まく',
      on: ['マク', 'バク'],
      kun: [],
      category: '形声',
      semanticPart: '巾',
      phoneticPart: '莫',
      memo: '布の「巾」の意味と、音を表す「マク（莫）」を合わせた字',
      memoParts: [
        { text: '布の「巾」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'マク（莫）', role: 'phonetic' },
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
        { role: 'semantic' } // 13 意味部品
      ]
    },

    // ==========================================================
    // 密（11画・形声 山＋宓）— 山の「山」の意味と、音を表す「ミツ（宓）」を合わせた字
    // ==========================================================
    {
      char: '密',
      grade: 6,
      gyo: 'ま',
      sortKana: 'みつ',
      on: ['ミツ'],
      kun: [],
      category: '形声',
      semanticPart: '山',
      phoneticPart: '宓',
      memo: '山の「山」の意味と、音を表す「ミツ（宓）」を合わせた字',
      memoParts: [
        { text: '山の「山」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ミツ（宓）', role: 'phonetic' },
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
        { role: 'semantic' }, // 9 意味部品
        { role: 'semantic' }, // 10 意味部品
        { role: 'semantic' } // 11 意味部品
      ]
    },

    // ==========================================================
    // 盟（13画・形声 皿＋明）— 器の「皿」の意味と、音を表す「メイ（明）」を合わせた字
    // ==========================================================
    {
      char: '盟',
      grade: 6,
      gyo: 'ま',
      sortKana: 'めい',
      on: ['メイ'],
      kun: [],
      category: '形声',
      semanticPart: '皿',
      phoneticPart: '明',
      memo: '器の「皿」の意味と、音を表す「メイ（明）」を合わせた字',
      memoParts: [
        { text: '器の「皿」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'メイ（明）', role: 'phonetic' },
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
        { role: 'semantic' }, // 9 意味部品
        { role: 'semantic' }, // 10 意味部品
        { role: 'semantic' }, // 11 意味部品
        { role: 'semantic' }, // 12 意味部品
        { role: 'semantic' } // 13 意味部品
      ]
    },

    // ==========================================================
    // 模（14画・形声 木＋莫）— 木の「木」の意味と、音を表す「モ（莫）」を合わせた字
    // ==========================================================
    {
      char: '模',
      grade: 6,
      gyo: 'ま',
      sortKana: 'も',
      on: ['モ', 'ボ'],
      kun: [],
      category: '形声',
      semanticPart: '木',
      phoneticPart: '莫',
      memo: '木の「木」の意味と、音を表す「モ（莫）」を合わせた字',
      memoParts: [
        { text: '木の「木」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'モ（莫）', role: 'phonetic' },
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
        { role: 'phonetic' } // 14 音部品
      ]
    },

    // ==========================================================
    // 訳（11画・形声 言＋尺）— ことばの「言」の意味と、音を表す「ヤク（尺）」を合わせた字
    // ==========================================================
    {
      char: '訳',
      grade: 6,
      gyo: 'わ',
      sortKana: 'わけ',
      on: ['ヤク'],
      kun: ['わけ'],
      category: '形声',
      semanticPart: '言',
      phoneticPart: '尺',
      memo: 'ことばの「言」の意味と、音を表す「ヤク（尺）」を合わせた字',
      memoParts: [
        { text: 'ことばの「言」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ヤク（尺）', role: 'phonetic' },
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
    },

    // ==========================================================
    // 郵（11画・形声 阝＋垂）— 村や土地（阝）の意味と、音を表す「ユウ（垂）」を合わせた字
    // ==========================================================
    {
      char: '郵',
      grade: 6,
      gyo: 'や',
      sortKana: 'ゆうびん',
      on: ['ユウ'],
      kun: [],
      category: '形声',
      semanticPart: '阝',
      phoneticPart: '垂',
      memo: '村や土地（阝）の意味と、音を表す「ユウ（垂）」を合わせた字',
      memoParts: [
        { text: '村や土地（阝）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ユウ（垂）', role: 'phonetic' },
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
        { role: 'semantic' }, // 9 意味部品
        { role: 'semantic' }, // 10 意味部品
        { role: 'semantic' } // 11 意味部品
      ]
    },

    // ==========================================================
    // 優（17画・形声 亻＋憂）— 人（亻）の意味と、音を表す「ユウ（憂）」を合わせた字
    // ==========================================================
    {
      char: '優',
      grade: 6,
      gyo: 'や',
      sortKana: 'やさしい',
      on: ['ユウ'],
      kun: ['やさ・しい', 'すぐ・れる', 'まさ・る'],
      category: '形声',
      semanticPart: '亻',
      phoneticPart: '憂',
      memo: '人（亻）の意味と、音を表す「ユウ（憂）」を合わせた字',
      memoParts: [
        { text: '人（亻）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ユウ（憂）', role: 'phonetic' },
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
        { role: 'phonetic' }, // 13 音部品
        { role: 'phonetic' }, // 14 音部品
        { role: 'phonetic' }, // 15 音部品
        { role: 'phonetic' }, // 16 音部品
        { role: 'phonetic' } // 17 音部品
      ]
    },

    // ==========================================================
    // 預（13画・形声 頁＋予）— 頭の「頁」の意味と、音を表す「ヨ（予）」を合わせた字
    // ==========================================================
    {
      char: '預',
      grade: 6,
      gyo: 'あ',
      sortKana: 'あずける',
      on: ['ヨ'],
      kun: ['あず・ける', 'あず・かる'],
      category: '形声',
      semanticPart: '頁',
      phoneticPart: '予',
      memo: '頭の「頁」の意味と、音を表す「ヨ（予）」を合わせた字',
      memoParts: [
        { text: '頭の「頁」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ヨ（予）', role: 'phonetic' },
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
        { role: 'semantic' }, // 11 意味部品
        { role: 'semantic' }, // 12 意味部品
        { role: 'semantic' } // 13 意味部品
      ]
    },

    // ==========================================================
    // 幼（5画・会意）— 細い糸（幺）と、力の弱い子どもを合わせ、おさないことを表す字
    // ==========================================================
    {
      char: '幼',
      grade: 6,
      gyo: 'あ',
      sortKana: 'おさない',
      on: ['ヨウ'],
      kun: ['おさな・い'],
      category: '会意',
      memo: '細い糸（幺）と、力の弱い子どもを合わせ、おさないことを表す字',
      memoParts: [
        { text: '細い糸（' },
        { text: '幺' },
        { text: '）と、' },
        { text: '力' },
        { text: 'の弱い子どもを合わせ、おさないことを表す字' }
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
    // 欲（11画・形声 欠＋谷）— 息をつく「欠」の意味と、音を表す「ヨク（谷）」を合わせた字
    // ==========================================================
    {
      char: '欲',
      grade: 6,
      gyo: 'は',
      sortKana: 'ほしい',
      on: ['ヨク'],
      kun: ['ほし・い', 'ほっ・する'],
      category: '形声',
      semanticPart: '欠',
      phoneticPart: '谷',
      memo: '息をつく「欠」の意味と、音を表す「ヨク（谷）」を合わせた字',
      memoParts: [
        { text: '息をつく「欠」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ヨク（谷）', role: 'phonetic' },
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
        { role: 'semantic' }, // 8 意味部品
        { role: 'semantic' }, // 9 意味部品
        { role: 'semantic' }, // 10 意味部品
        { role: 'semantic' } // 11 意味部品
      ]
    },

    // ==========================================================
    // 翌（11画・形声 立＋羽）— 立つ「立」の意味と、音を表す「ヨク（羽）」を合わせた字
    // ==========================================================
    {
      char: '翌',
      grade: 6,
      gyo: 'や',
      sortKana: 'よく',
      on: ['ヨク'],
      kun: [],
      category: '形声',
      semanticPart: '立',
      phoneticPart: '羽',
      memo: '立つ「立」の意味と、音を表す「ヨク（羽）」を合わせた字',
      memoParts: [
        { text: '立つ「立」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ヨク（羽）', role: 'phonetic' },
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
    // 乱（7画・会意）— 糸をたぐる手（舌）と、糸をとかす道具（乙）を合わせ、糸が入り乱れることを表す字
    // ==========================================================
    {
      char: '乱',
      grade: 6,
      gyo: 'ま',
      sortKana: 'みだれる',
      on: ['ラン'],
      kun: ['みだ・れる', 'みだ・す'],
      category: '会意',
      memo: '糸をたぐる手（舌）と、糸をとかす道具（乙）を合わせ、糸が入り乱れることを表す字',
      memoParts: [
        { text: '糸をたぐる手（' },
        { text: '舌' },
        { text: '）と、糸をとかす道具（' },
        { text: '乙' },
        { text: '）を合わせ、糸が入り乱れることを表す字' }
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
    // 卵（7画・象形）— 魚の卵や鳥の卵が、二つ並んでわれそうになっている形を表す字
    // ==========================================================
    {
      char: '卵',
      grade: 6,
      gyo: 'た',
      sortKana: 'たまご',
      on: ['ラン'],
      kun: ['たまご'],
      category: '象形',
      memo: '魚の卵や鳥の卵が、二つ並んでわれそうになっている形を表す字',
      memoParts: [
        { text: '魚の' },
        { text: '卵' },
        { text: 'や鳥の卵が、二つ並んでわれそうになっている形を表す字' }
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
    // 覧（17画・形声 見＋監）— 見る「見」の意味と、音を表す「ラン（監）」を合わせた字
    // ==========================================================
    {
      char: '覧',
      grade: 6,
      gyo: 'ら',
      sortKana: 'らん',
      on: ['ラン'],
      kun: [],
      category: '形声',
      semanticPart: '見',
      phoneticPart: '監',
      memo: '見る「見」の意味と、音を表す「ラン（監）」を合わせた字',
      memoParts: [
        { text: '見る「見」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ラン（監）', role: 'phonetic' },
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
        { role: 'semantic' } // 17 意味部品
      ]
    },

    // ==========================================================
    // 裏（13画・会意）— 衣服（衣）の内側に、模様（里）がかくれている形から、うら側を表す字
    // ==========================================================
    {
      char: '裏',
      grade: 6,
      gyo: 'あ',
      sortKana: 'うら',
      on: ['リ'],
      kun: ['うら'],
      category: '会意',
      memo: '衣服（衣）の内側に、模様（里）がかくれている形から、うら側を表す字',
      memoParts: [
        { text: '衣' },
        { text: '服（衣）の内側に、模様（里）がかくれている形から、うら側を表す字' }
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
    // 律（9画・形声 彳＋聿）— 道を歩く「彳」の意味と、音を表す「リツ（聿）」を合わせた字
    // ==========================================================
    {
      char: '律',
      grade: 6,
      gyo: 'ら',
      sortKana: 'りつ',
      on: ['リツ', 'リチ'],
      kun: [],
      category: '形声',
      semanticPart: '彳',
      phoneticPart: '聿',
      memo: '道を歩く「彳」の意味と、音を表す「リツ（聿）」を合わせた字',
      memoParts: [
        { text: '道を歩く「彳」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'リツ（聿）', role: 'phonetic' },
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
    // 臨（18画・会意）— 人がふり返って見る形（臣）と、下から見上げる形を合わせ、のぞむことを表す字
    // ==========================================================
    {
      char: '臨',
      grade: 6,
      gyo: 'な',
      sortKana: 'のぞむ',
      on: ['リン'],
      kun: ['のぞ・む'],
      category: '会意',
      memo: '人がふり返って見る形（臣）と、下から見上げる形を合わせ、のぞむことを表す字',
      memoParts: [
        { text: '人がふり返って見る形（' },
        { text: '臣' },
        { text: '）と、下から見上げる形を合わせ、のぞむことを表す字' }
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
        { role: 'main' }, // 16
        { role: 'main' }, // 17
        { role: 'main' } // 18
      ]
    },

    // ==========================================================
    // 朗（10画・形声 月＋良）— 月の「月」の意味と、音を表す「ロウ（良）」を合わせた字
    // ==========================================================
    {
      char: '朗',
      grade: 6,
      gyo: 'は',
      sortKana: 'ほがらか',
      on: ['ロウ'],
      kun: ['ほが・らか'],
      category: '形声',
      semanticPart: '月',
      phoneticPart: '良',
      memo: '月の「月」の意味と、音を表す「ロウ（良）」を合わせた字',
      memoParts: [
        { text: '月の「月」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ロウ（良）', role: 'phonetic' },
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
        { role: 'semantic' } // 10 意味部品
      ]
    },

    // ==========================================================
    // 論（15画・形声 言＋侖）— ことばの「言」の意味と、音を表す「ロン（侖）」を合わせた字
    // ==========================================================
    {
      char: '論',
      grade: 6,
      gyo: 'ら',
      sortKana: 'ろん',
      on: ['ロン'],
      kun: [],
      category: '形声',
      semanticPart: '言',
      phoneticPart: '侖',
      memo: 'ことばの「言」の意味と、音を表す「ロン（侖）」を合わせた字',
      memoParts: [
        { text: 'ことばの「言」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ロン（侖）', role: 'phonetic' },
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
    }

  ];

  // 現代字形（KanjiVG d100）を全字に適用（画数不一致は例外で検出）
  items.forEach(function (item) {
    Core.withKvgModern(item, item.char);
  });

  Core.registerPart({ items: items, componentOrigins: componentOrigins, originNotes: originNotes });
})();
