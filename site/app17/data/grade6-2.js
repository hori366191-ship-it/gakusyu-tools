/* 漢字の成り立ち（app17）— 小学6年生 軽量v1メタデータ パート2（24字）
 * 収録字（五十音順）: 疑・吸・供・胸・郷・勤・筋・系・敬・警・劇・激・穴・券・絹・権・憲・源・厳・己・呼・誤・后・孝
 * 内訳: 形声 15字 / 会意 7字 / 象形 2字 / 指事 0字 ・ 合計 267画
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
    '共': '両手で物をそろえて高くささげ持つ形。「ともに」「とも」の意味と「キョウ」の音を表す部品。',
    '匈': '胸のあたりを包む形に、高いくぼみを添えた形。「キョウ」の音を表す部品。',
    '卿': '向かい合って食卓をかこむ人の形。「ケイ」「キョウ」の音を表す部品。',
    '菫': '土の上に立つ人が、目の前の火を頼りに働く形。「キン」の音を表す部品。',
    '苟': '羊の角の形の上に、目を大きく見ひらき気をつける姿を合わせた形。「ケイ」の音を表す部品。',
    '豦': 'ねこ科の猛獣（虍）と、いのしし（豕）が組み合う形。「ゲキ」の音を表す部品。',
    '敫': '白く光る日の光と、人が向き合う形。「ゲキ」の音を表す部品。',
    '肙': '小さな口（口）と、細い肉（月）を合わせた形。「ケン」の音を表す部品。',
    '雚': 'くちばしの長い水鳥（かん）の形。「ケン」の音を表す部品。',
    '敢': '手に道具を持って、勇ましく進むさまを表した形。「カン」の音を表す部品。',
    '乎': '息を吐く口の上に、出入りのしるしを添えた形。「コ」の音を表す部品。',
    '呉': '大きな口を開けて、わめきたてる人の形。「ゴ」の音を表す部品。'
  };

  // ------------------------------------------------------------
  // 詳しい成り立ち解説（主要字）
  // ------------------------------------------------------------
  const originNotes = {
    '疑': {
      title: 'なぜ「疑」が「うたがう」なの？',
      sections: [
        { heading: '道で立ち止まる人と、行き先をたしかめる印', body: '「疑」は、人の形と、歩く足の形、行き先を告げるしるしを組み合わせた会意文字です。人が道の途中で立ち止まり、こっちへ行こうか、それともやめようかと迷う様子を表しました。' },
        { heading: '決めかねる気持ち', body: 'はっきり決められない様子から、「うたがう」「あやしむ」という意味になりました。「疑問」「疑惑」のように使います。' }
      ]
    },
    '郷': {
      title: 'なぜ「郷」が「さと」なの？',
      sections: [
        { heading: '音を表す「卿」と、土地の「阝」', body: '「郷」は、音を表す「卿（ケイ）」と、村や土地を表す「阝（むらざとへん）」を合わせた形声文字です。「卿」の音が「キョウ」にうつり、人々が集まって住む土地を表しました。' },
        { heading: 'ふるさと・村', body: 'むらざとへんの意味と合わさって、「さと」「ふるさと」を表すようになりました。「郷土」「近郷」のように使います。' }
      ]
    },
    '敬': {
      title: 'なぜ「敬」が「うやまう」なの？',
      sections: [
        { heading: '目をひんむいて気を引きしめる', body: '「敬」は、羊の角のような形の上に、目を大きく見ひらいて気をつける人の姿を描いた「苟」と、手にむちを持つ形の「攵（ぼくづくり）」を合わせた会意文字です。' },
        { heading: '相手に向き合って心を引きしめる', body: '目をひんむいて気を引きしめ、むちを手にして姿勢を正す様子から、相手をうやまい大事にする気持ちを表す字になりました。「尊敬」「敬語」のように使います。' }
      ]
    },
    '劇': {
      title: 'なぜ「劇」が「はげしい」なの？',
      sections: [
        { heading: '刀（刂）と、音を表す「豦」', body: '「劇」は、刀を表す「刂（りっとう）」と、音を表す「豦（ゲキ）」を合わせた形声文字です。「豦」は猛獣といのししが激しく組み合う形で、「ゲキ」という音を表しました。' },
        { heading: '激しく切りこむ', body: '刀で激しく切りこむことから、程度がはなはだしいことを表すようになり、演劇のように人の心を強くゆさぶるものにも使われるようになりました。' }
      ]
    },
    '己': {
      title: 'なぜ「己」が「おのれ」なの？',
      sections: [
        { heading: '糸を巻き取る道具の形', body: '「己」は、糸を巻きつけてととのえる道具が、くねって曲がった形を表す象形文字です。三本の画が、たたんだ糸の段になった様子を表しています。' },
        { heading: '「おのれ」「己」から「自分の」へ', body: 'もとは糸巻きの道具でしたが、そこから転じて、自分自身を指す「おのれ」という意味に使われるようになりました。「自己」「利己」のように使います。' }
      ]
    },
    '誤': {
      title: 'なぜ「言」と「呉」で「あやまる」なの？',
      sections: [
        { heading: 'ことばの「言」と、音の「呉」', body: '「誤」は、ことばを表す「言」と、音を表す「呉（ゴ）」を合わせた形声文字です。「呉」は大きな口を開けてわめく形で、「ゴ」という音を表しました。' },
        { heading: '言いちがえる・まちがえる', body: '「言」と合わさって、言うことが食いちがったり、正しいことからはずれたりすることを表すようになりました。「誤り」「誤解」のように使います。' }
      ]
    },
    '后': {
      title: 'なぜ「后」が「きさき」なの？',
      sections: [
        { heading: '人と口の形', body: '「后」は、人の体を表す形の下に、大きく開いた口を添えた会意文字です。人の上に立って、口で命令を下す人の様子を表しました。' },
        { heading: '王の妻・きさき', body: '命令を下すほどの高い身分の人から転じて、王の妻である「きさき」を表すようになりました。「皇后」のように使います。' }
      ]
    },
    '孝': {
      title: 'なぜ「老」と「子」で「こう」なの？',
      sections: [
        { heading: 'お年寄りを子が支える', body: '「孝」は、杖をついたお年寄りの形「老（耂）」と、子どもの形「子」を合わせた会意文字です。お年寄りの体を、子どもが背負って支える様子を表しました。' },
        { heading: '親を大切にする心', body: 'そこから、親や年上の人を大切にしてつかえることを表すようになりました。「親孝行」「孝行」のように使います。' }
      ]
    }
  };

  // ------------------------------------------------------------
  // 小6 パート2（24字）
  // ------------------------------------------------------------
  const items = [
    // ==========================================================
    // 疑（14画・会意）— 人が道で立ち止まり、この先へ進むかどうか迷う様子を表す字
    // ==========================================================
    {
      char: '疑',
      grade: 6,
      gyo: 'あ',
      sortKana: 'うたがう',
      on: ['ギ'],
      kun: ['うたが・う'],
      category: '会意',
      memo: '人が道で立ち止まり、この先へ進むかどうか迷う様子を表す字',
      memoParts: [
        { text: '人が道で立ち止まり、この先へ進むかどうか' },
        { text: '迷う' },
        { text: '様子を表す字' }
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
        { role: 'main' } // 14
      ]
    },

    // ==========================================================
    // 吸（6画・形声 口＋及）— 口の「口」の意味と、音を表す「キュウ（及）」を合わせた字
    // ==========================================================
    {
      char: '吸',
      grade: 6,
      gyo: 'さ',
      sortKana: 'すう',
      on: ['キュウ'],
      kun: ['す・う'],
      category: '形声',
      semanticPart: '口',
      phoneticPart: '及',
      memo: '口の「口」の意味と、音を表す「キュウ（及）」を合わせた字',
      memoParts: [
        { text: '口の「口」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'キュウ（及）', role: 'phonetic' },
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
    // 供（8画・形声 亻＋共）— 人（亻）の意味と、音を表す「キョウ（共）」を合わせた字
    // ==========================================================
    {
      char: '供',
      grade: 6,
      gyo: 'さ',
      sortKana: 'そなえる',
      on: ['キョウ', 'ク'],
      kun: ['そな・える', 'とも'],
      category: '形声',
      semanticPart: '亻',
      phoneticPart: '共',
      memo: '人（亻）の意味と、音を表す「キョウ（共）」を合わせた字',
      memoParts: [
        { text: '人（亻）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'キョウ（共）', role: 'phonetic' },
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
        { role: 'phonetic' } // 8 音部品
      ]
    },

    // ==========================================================
    // 胸（10画・形声 月＋匈）— 体の「月（肉）」の意味と、音を表す「キョウ（匈）」を合わせた字
    // ==========================================================
    {
      char: '胸',
      grade: 6,
      gyo: 'ま',
      sortKana: 'むね',
      on: ['キョウ'],
      kun: ['むね', 'むな'],
      category: '形声',
      semanticPart: '月',
      phoneticPart: '匈',
      memo: '体の「月（肉）」の意味と、音を表す「キョウ（匈）」を合わせた字',
      memoParts: [
        { text: '体の「月（肉）」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'キョウ（匈）', role: 'phonetic' },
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
        { role: 'phonetic' } // 10 音部品
      ]
    },

    // ==========================================================
    // 郷（11画・形声 阝＋卿）— 村や土地（阝）の意味と、音を表す「キョウ（卿）」を合わせた字
    // ==========================================================
    {
      char: '郷',
      grade: 6,
      gyo: 'か',
      sortKana: 'きょう',
      on: ['キョウ', 'ゴウ'],
      kun: [],
      category: '形声',
      semanticPart: '阝',
      phoneticPart: '卿',
      memo: '村や土地（阝）の意味と、音を表す「キョウ（卿）」を合わせた字',
      memoParts: [
        { text: '村や土地（阝）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'キョウ（卿）', role: 'phonetic' },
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
    // 勤（12画・形声 力＋菫）— 力の「力」の意味と、音を表す「キン（菫）」を合わせた字
    // ==========================================================
    {
      char: '勤',
      grade: 6,
      gyo: 'た',
      sortKana: 'つとめる',
      on: ['キン', 'ゴン'],
      kun: ['つと・める', 'つと・まる'],
      category: '形声',
      semanticPart: '力',
      phoneticPart: '菫',
      memo: '力の「力」の意味と、音を表す「キン（菫）」を合わせた字',
      memoParts: [
        { text: '力の「力」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'キン（菫）', role: 'phonetic' },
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
    // 筋（12画・会意）— 竹のしなやかさと、体の肉（肉）が力を出す（力）形を合わせ、体の中を走るすじを表す字
    // ==========================================================
    {
      char: '筋',
      grade: 6,
      gyo: 'さ',
      sortKana: 'すじ',
      on: ['キン'],
      kun: ['すじ'],
      category: '会意',
      memo: '竹のしなやかさと、体の肉（肉）が力を出す（力）形を合わせ、体の中を走るすじを表す字',
      memoParts: [
        { text: '竹' },
        { text: 'のしなやかさと、体の' },
        { text: '肉' },
        { text: '（肉）が' },
        { text: '力' },
        { text: 'を出す（力）形を合わせ、体の中を走るすじを表す字' }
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
    // 系（7画・会意）— 糸の先に手を添え、糸をたぐりよせてつなぐ様子を表す字
    // ==========================================================
    {
      char: '系',
      grade: 6,
      gyo: 'か',
      sortKana: 'けい',
      on: ['ケイ'],
      kun: [],
      category: '会意',
      memo: '糸の先に手を添え、糸をたぐりよせてつなぐ様子を表す字',
      memoParts: [
        { text: '糸' },
        { text: 'の先に手を添え、糸をたぐりよせてつなぐ様子を表す字' }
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
    // 敬（12画・会意）— 目を大きく見ひらいて気を引きしめる形と、手にむち（攵）を持つ形を合わせ、うやまう心を表す字
    // ==========================================================
    {
      char: '敬',
      grade: 6,
      gyo: 'あ',
      sortKana: 'うやまう',
      on: ['ケイ'],
      kun: ['うやま・う'],
      category: '会意',
      memo: '目を大きく見ひらいて気を引きしめる形と、手にむち（攵）を持つ形を合わせ、うやまう心を表す字',
      memoParts: [
        { text: '目を大きく見ひらいて気を引きしめる形と、手にむち（' },
        { text: '攵' },
        { text: '）を持つ形を合わせ、うやまう心を表す字' }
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
    // 警（19画・形声 言＋敬）— ことばの「言」の意味と、音を表す「ケイ（敬）」を合わせた字
    // ==========================================================
    {
      char: '警',
      grade: 6,
      gyo: 'か',
      sortKana: 'けい',
      on: ['ケイ'],
      kun: [],
      category: '形声',
      semanticPart: '言',
      phoneticPart: '敬',
      memo: 'ことばの「言」の意味と、音を表す「ケイ（敬）」を合わせた字',
      memoParts: [
        { text: 'ことばの「言」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ケイ（敬）', role: 'phonetic' },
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
        { role: 'phonetic' }, // 12 音部品
        { role: 'semantic' }, // 13 意味部品
        { role: 'semantic' }, // 14 意味部品
        { role: 'semantic' }, // 15 意味部品
        { role: 'semantic' }, // 16 意味部品
        { role: 'semantic' }, // 17 意味部品
        { role: 'semantic' }, // 18 意味部品
        { role: 'semantic' } // 19 意味部品
      ]
    },

    // ==========================================================
    // 劇（15画・形声 刀＋豦）— 刀（刂）の意味と、音を表す「ゲキ（豦）」を合わせた字
    // ==========================================================
    {
      char: '劇',
      grade: 6,
      gyo: 'か',
      sortKana: 'げき',
      on: ['ゲキ'],
      kun: [],
      category: '形声',
      semanticPart: '刀',
      phoneticPart: '豦',
      memo: '刀（刂）の意味と、音を表す「ゲキ（豦）」を合わせた字',
      memoParts: [
        { text: '刀（刂）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ゲキ（豦）', role: 'phonetic' },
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
        { role: 'phonetic' }, // 12 音部品
        { role: 'phonetic' }, // 13 音部品
        { role: 'semantic' }, // 14 意味部品
        { role: 'semantic' } // 15 意味部品
      ]
    },

    // ==========================================================
    // 激（16画・形声 氵＋敫）— 水（氵）の意味と、音を表す「ゲキ（敫）」を合わせた字
    // ==========================================================
    {
      char: '激',
      grade: 6,
      gyo: 'は',
      sortKana: 'はげしい',
      on: ['ゲキ'],
      kun: ['はげ・しい'],
      category: '形声',
      semanticPart: '氵',
      phoneticPart: '敫',
      memo: '水（氵）の意味と、音を表す「ゲキ（敫）」を合わせた字',
      memoParts: [
        { text: '水（氵）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ゲキ（敫）', role: 'phonetic' },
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
    // 穴（5画・象形）— 家の屋根（宀）の下に、人の通れるほら穴の口が開いている形を表す字
    // ==========================================================
    {
      char: '穴',
      grade: 6,
      gyo: 'あ',
      sortKana: 'あな',
      on: ['ケツ'],
      kun: ['あな'],
      category: '象形',
      memo: '家の屋根（宀）の下に、人の通れるほら穴の口が開いている形を表す字',
      memoParts: [
        { text: '家の' },
        { text: '屋根' },
        { text: '（宀）の下に、人の通れる' },
        { text: 'ほら穴' },
        { text: 'の口が開いている形を表す字' }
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
    // 券（8画・形声 刀＋𠔉）— 刀の「刀」の意味と、音を表す「ケン（𠔉）」を合わせた字
    // ==========================================================
    {
      char: '券',
      grade: 6,
      gyo: 'か',
      sortKana: 'けん',
      on: ['ケン'],
      kun: [],
      category: '形声',
      semanticPart: '刀',
      phoneticPart: '𠔉',
      memo: '刀の「刀」の意味と、音を表す「ケン（𠔉）」を合わせた字',
      memoParts: [
        { text: '刀の「刀」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ケン（𠔉）', role: 'phonetic' },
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
    // 絹（13画・形声 糸＋肙）— 糸の「糸」の意味と、音を表す「ケン（肙）」を合わせた字
    // ==========================================================
    {
      char: '絹',
      grade: 6,
      gyo: 'か',
      sortKana: 'きぬ',
      on: ['ケン'],
      kun: ['きぬ'],
      category: '形声',
      semanticPart: '糸',
      phoneticPart: '肙',
      memo: '糸の「糸」の意味と、音を表す「ケン（肙）」を合わせた字',
      memoParts: [
        { text: '糸の「糸」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ケン（肙）', role: 'phonetic' },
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
        { role: 'phonetic' } // 13 音部品
      ]
    },

    // ==========================================================
    // 権（15画・形声 木＋雚）— 木の「木」の意味と、音を表す「ケン（雚）」を合わせた字
    // ==========================================================
    {
      char: '権',
      grade: 6,
      gyo: 'か',
      sortKana: 'けん',
      on: ['ケン', 'ゴン'],
      kun: [],
      category: '形声',
      semanticPart: '木',
      phoneticPart: '雚',
      memo: '木の「木」の意味と、音を表す「ケン（雚）」を合わせた字',
      memoParts: [
        { text: '木の「木」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ケン（雚）', role: 'phonetic' },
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
        { role: 'phonetic' } // 15 音部品
      ]
    },

    // ==========================================================
    // 憲（16画・会意）— 屋根の下に、法律を記した文（害の上部）と、正しい心（心）を合わせた字
    // ==========================================================
    {
      char: '憲',
      grade: 6,
      gyo: 'か',
      sortKana: 'けん',
      on: ['ケン'],
      kun: [],
      category: '会意',
      memo: '屋根の下に、法律を記した文（害の上部）と、正しい心（心）を合わせた字',
      memoParts: [
        { text: '屋根の下に、法律を記した文（害の上部）と、正しい' },
        { text: '心' },
        { text: '（心）を合わせた字' }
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
    // 源（13画・形声 氵＋原）— 水（氵）の意味と、音を表す「ゲン（原）」を合わせた字
    // ==========================================================
    {
      char: '源',
      grade: 6,
      gyo: 'ま',
      sortKana: 'みなもと',
      on: ['ゲン'],
      kun: ['みなもと'],
      category: '形声',
      semanticPart: '氵',
      phoneticPart: '原',
      memo: '水（氵）の意味と、音を表す「ゲン（原）」を合わせた字',
      memoParts: [
        { text: '水（氵）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ゲン（原）', role: 'phonetic' },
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
    // 厳（17画・形声 吅＋敢）— 口を二つ重ねた「吅」の意味と、音を表す「ゲン（敢）」を合わせた字
    // ==========================================================
    {
      char: '厳',
      grade: 6,
      gyo: 'あ',
      sortKana: 'おごそか',
      on: ['ゲン', 'ゴン'],
      kun: ['おごそ・か', 'きび・しい'],
      category: '形声',
      semanticPart: '吅',
      phoneticPart: '敢',
      memo: '口を二つ重ねた「吅」の意味と、音を表す「ゲン（敢）」を合わせた字',
      memoParts: [
        { text: '口を二つ重ねた「吅」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ゲン（敢）', role: 'phonetic' },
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
        { role: 'phonetic' }, // 16 音部品
        { role: 'phonetic' } // 17 音部品
      ]
    },

    // ==========================================================
    // 己（3画・象形）— 糸を巻き取る道具が、くねって曲がった形を表す字
    // ==========================================================
    {
      char: '己',
      grade: 6,
      gyo: 'あ',
      sortKana: 'おのれ',
      on: ['コ', 'キ'],
      kun: ['おのれ'],
      category: '象形',
      memo: '糸を巻き取る道具が、くねって曲がった形を表す字',
      memoParts: [
        { text: '糸を巻き取る' },
        { text: '道具' },
        { text: 'が、くねって曲がった形を表す字' }
      ],
      strokes: [
        { role: 'main' }, // 1
        { role: 'main' }, // 2
        { role: 'main' } // 3
      ]
    },

    // ==========================================================
    // 呼（8画・形声 口＋乎）— 口の「口」の意味と、音を表す「コ（乎）」を合わせた字
    // ==========================================================
    {
      char: '呼',
      grade: 6,
      gyo: 'や',
      sortKana: 'よぶ',
      on: ['コ'],
      kun: ['よ・ぶ'],
      category: '形声',
      semanticPart: '口',
      phoneticPart: '乎',
      memo: '口の「口」の意味と、音を表す「コ（乎）」を合わせた字',
      memoParts: [
        { text: '口の「口」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'コ（乎）', role: 'phonetic' },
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
    // 誤（14画・形声 言＋呉）— ことばの「言」の意味と、音を表す「ゴ（呉）」を合わせた字
    // ==========================================================
    {
      char: '誤',
      grade: 6,
      gyo: 'あ',
      sortKana: 'あやまる',
      on: ['ゴ'],
      kun: ['あやま・る'],
      category: '形声',
      semanticPart: '言',
      phoneticPart: '呉',
      memo: 'ことばの「言」の意味と、音を表す「ゴ（呉）」を合わせた字',
      memoParts: [
        { text: 'ことばの「言」', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ゴ（呉）', role: 'phonetic' },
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
    // 后（6画・会意）— 人の体（尸）に、大きく開いた口を添えて、命令を下す人の様子を表す字
    // ==========================================================
    {
      char: '后',
      grade: 6,
      gyo: 'か',
      sortKana: 'きさき',
      on: ['コウ', 'ゴ'],
      kun: ['きさき'],
      category: '会意',
      memo: '人の体（尸）に、大きく開いた口を添えて、命令を下す人の様子を表す字',
      memoParts: [
        { text: '人の体（尸）に、大きく開いた' },
        { text: '口' },
        { text: 'を添えて、命令を下す人の様子を表す字' }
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
    // 孝（7画・会意）— 老いた人（老）の体を、子が背負って支える様子を表す字
    // ==========================================================
    {
      char: '孝',
      grade: 6,
      gyo: 'か',
      sortKana: 'こう',
      on: ['コウ'],
      kun: [],
      category: '会意',
      memo: '老いた人（老）の体を、子が背負って支える様子を表す字',
      memoParts: [
        { text: '老' },
        { text: 'いた人（老）の体を、' },
        { text: '子' },
        { text: 'が背負って支える様子を表す字' }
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
    }

  ];

  // 現代字形（KanjiVG d100）を全字に適用（画数不一致は例外で検出）
  items.forEach(function (item) {
    Core.withKvgModern(item, item.char);
  });

  Core.registerPart({ items: items, componentOrigins: componentOrigins, originNotes: originNotes });
})();
