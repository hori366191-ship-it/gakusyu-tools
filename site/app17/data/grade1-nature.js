/* 漢字の成り立ち（app17）— 1年 自然・天体・植物グループ
 * 分割パーツとして Core.registerPart で登録する。
 * 雨・火・花・空・月・山・森・水・生・石・川・草・竹・田・土・天・日・木・夕・林 の20字。
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');
  const stroke = Core.stroke;
  const splitStroke = Core.splitStroke;
  const aux = Core.aux;
  const polar = Core.polar;
  const arcPath = Core.arcPath;

  const FULL = { x: 0, y: 0, w: 100, h: 100 };
  const LOCAL = { x: 0, y: 0, w: 100, h: 100 };

  // ------------------------------------------------------------
  // 共通部品の成り立ち説明（自然バッチで使う形声の部品）
  // ------------------------------------------------------------
  const componentOrigins = {
    '艹': '草が寄り集まって芽を出した、二つの若草の形',
    '化': '立つ人と、上下さかさまになった人が背を向け合い、姿を変える形',
    '穴': '手前が丸くくぼんだ、岩穴・ほら穴の形',
    '工': '上下に刃と枠を持つ、穴を突き通したり材を削ったりする工具の形',
    '早': '朝日（日）の下に、大地からのびる芽や光を添えた形'
  };

  // ------------------------------------------------------------
  // 言語学的補足（一見由来が分かりにくい漢字・部品）
  // ------------------------------------------------------------
  const originNotes = {
    '化': {
      title: 'なぜ「化」がこの形・意味に？',
      sections: [
        {
          heading: '形の変化',
          body: '甲骨文字では、立っている人の横に、上下さかさまにした人を並べて描きました。人の姿が逆さまに変わる様子が「かわる・ばける」という意味のもとです。後に、左の人が「亻（にんべん）」、右の逆さまの人が「匕」の形に整理されて、今の「化」になりました。'
        },
        {
          heading: 'なぜ「花」の音を表すの？',
          body: '「化（カ）」は音読みが「カ」で、「花（カ）」の音をそのまま借りています。草を表す「艹」と組み合わさって、しぼまずに姿を変えながら咲き開く草花を表すようになりました。'
        },
        {
          heading: '「化学」などへの広がり',
          body: '「姿や性質が別のものに変わる」というイメージから、物質が変わる「化学」、人を育て変える「教化」、行儀や作法を整える「化」など、変化の意味を広く表すようになりました。'
        }
      ]
    },
    '工': {
      title: 'なぜ「工」がこの形・意味に？',
      sections: [
        {
          heading: '工具の形',
          body: '甲骨文・金文の「工」は、上下に刃（または定規の端）を持つ、穴を突き通したり材を平らに削ったりする工具の形を表します。上下の横画が工具の刃や枠、中央の縦画が柄や貫く部分です。'
        },
        {
          heading: '「たくみ・わざ」への広がり',
          body: '工具を使って物を作る人や仕事を表すようになり、「大工（たくみ）」「工芸」「工作」のように、技や製作を表す意味へ広がりました。'
        },
        {
          heading: 'なぜ「空」の音を表すの？',
          body: '「工（コウ）」は「空（クウ）」と古い音が近く、「空」の音を表す部品に使われています。岩穴を表す「穴」と、穴を突き通す工具の「工」が組み合わさり、中がからっぽに抜け通る「空」の意味を表します。'
        }
      ]
    },
    '天': {
      title: 'なぜ「天」がこの形・意味に？',
      sections: [
        {
          heading: '人の頭のてっぺんを示す印',
          body: '「天」は、正面に立って両手を広げた人の形「大」の頭のてっぺんを、丸や横線の印で示した指事文字です。頭のてっぺんを表す印が、やがて頭上の広い「空」を表すようになりました。'
        },
        {
          heading: '形の変化',
          body: '甲骨文では人の頭（または頭上の四角い印）で頭頂を示しましたが、青銅器時代の金文で頭の上の印が横画になり、篆文を経て今の「天」の字形に落ち着きました。'
        },
        {
          heading: '「そら・あま」と読みの広がり',
          body: '「天気」「天国」のように空そのものを表すほか、「天の川（あまのがわ）」「天つ神（あまつかみ）」のように、天に属するもの・神聖なものへと意味が広がっています。'
        }
      ]
    },
    '生': {
      title: 'なぜ「生」がこの形・意味に？',
      sections: [
        {
          heading: '土から芽が出る形',
          body: '甲骨文の「生」は、大地を表す横線の上に、若草が芽を出して伸びる形「屮」を描いた象形文字です。土から新しい命が生え出る様子が原点です。'
        },
        {
          heading: 'なぜ「生きる・なま・うぶ」の意味に？',
          body: '「芽が出る」という形から、「生える」「生まれる」「生きる」へと広がり、さらに切り取らずに新しいままのもの（生野菜）、経験が浅く新しいもの（生兵法、先生の「生」＝先に生まれた人）など、数多くの意味に分かれました。'
        },
        {
          heading: '「青」にも使われる形',
          body: '芽生える若草の形は、色の「青」の上半分にも使われています。青々と元気に育つ草の色と、澄んだ鉱物の色を重ねて「青」が生まれました。'
        }
      ]
    },
    '空': {
      title: 'なぜ「空」がそら・からっぽを表すの？',
      sections: [
        {
          heading: '岩穴の奥にひろがる何もない空間',
          body: '「空」は、岩穴を表す「穴」と、音を表す「工」を組み合わせた形声文字です。もとは岩穴の奥にひろがる、何もさえぎるもののない「からっぽの空間」を表していました。'
        },
        {
          heading: '「からっぽ」から見上げる大空へ',
          body: '中に何もない「からっぽ」の意味から、何もさえぎるもののない広い場所へ広がり、頭の上にどこまでもひろがる「そら」を表すようになりました。「工」は音（クウに近いコウ）を受け持ちます。'
        }
      ]
    },
    '花': {
      title: 'なぜ草かんむりと「化」で「花」なの？',
      sections: [
        {
          heading: '草かんむりの下で姿を変えて咲く',
          body: '「花」は、草を表す「艹（くさかんむり）」と、音を表す「化」を組み合わせた形声文字です。草花がつぼみから姿を変えて、色とりどりの花びらを開く様子を表しました。'
        },
        {
          heading: '音「カ」を借りて花の意味に',
          body: '「化」は「かわる」と読み、花の音「カ」を表すとともに、姿を変えて咲くというイメージも重なっています。草かんむりが植物を、化が姿を変えて開くことを示し、やがて「はな」そのものを表す字になりました。'
        }
      ]
    }
  };

  // ------------------------------------------------------------
  // 再利用プリミティブ（0..100 フルキャンバス正規化）
  // 日・木 は primitives.js に登録済み。ここでは残り10種を登録する。
  // ------------------------------------------------------------

  // 月: 三日月の淡い黄金色の光 → 古文字の細い月 → 現代漢字の「月」
  const MONTH_PRIMITIVE = {
    strokes: [
      // 0: 現代「月」左払い ↔ 三日月の外側の弧（上→下）
      splitStroke(
        'main',
        ['M 62 8 Q 12 28 16 52', 'M 16 52 Q 20 76 62 92'],
        ['M 48 12 Q 20 30 22 52', 'M 22 52 Q 24 74 48 88'],
        ['M 22 12 L 22 56', 'M 22 56 Q 21 76 11 88'],
        [14, 15],
        { w0: 3.0, w1: 3.9, w2: 4.9 }
      ),
      // 1: 現代「月」横折钩 ↔ 三日月の内側の弧
      splitStroke(
        'main',
        ['M 62 8 Q 36 28 40 52', 'M 40 52 Q 38 74 62 92'],
        ['M 52 16 Q 34 32 36 52', 'M 36 52 Q 36 70 52 84'],
        ['M 22 14 L 76 14', 'M 76 14 L 76 84 Q 76 90 67 86'],
        [14, 15],
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      ),
      // 2: 現代「月」上の横 ↔ 月面のやわらかな輝き
      stroke(
        'main',
        'M 28 38 Q 34 33 40 38',
        'M 32 40 Q 42 36 52 40',
        'M 22 38 L 76 38',
        { w0: 2.8, w1: 3.6, w2: 4.6 }
      ),
      // 3: 現代「月」下の横 ↔ 月面下の輝き
      stroke(
        'main',
        'M 26 64 Q 32 69 38 64',
        'M 32 62 Q 42 66 52 62',
        'M 22 60 L 76 60',
        { w0: 2.8, w1: 3.6, w2: 4.6 }
      )
    ],
    auxStrokes: [
      aux('M 74 34 Q 86 52 74 70', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.58 }),
      aux('M 80 14 L 80 26', 'main', { anchor: 'start', width: 1.9, delay: 0.02, opacity: 0.72 }),
      aux('M 74 20 L 86 20', 'main', { anchor: 'start', width: 1.9, delay: 0.02, opacity: 0.72 }),
      aux('M 84 68 L 84 76', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.68 }),
      aux('M 80 72 L 88 72', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.68 })
    ],
    fills: [
      {
        d: 'M 62 8 Q 12 28 16 52 Q 20 76 62 92 Q 38 74 40 52 Q 36 28 62 8 Z',
        role: 'gold',
        opacity: 0.22
      }
    ]
  };

  // 火: 立ち上る炎 → 古文字の三つの炎 → 現代漢字の「火」
  const FIRE_PRIMITIVE = {
    strokes: [
      // 0: 左の点 ↔ 左の外炎
      stroke(
        'main',
        'M 48 12 Q 22 30 26 60 Q 28 76 38 88',
        'M 36 20 Q 22 40 26 64',
        'M 36 26 Q 30 34 24 44',
        { w0: 2.9, w1: 3.8, w2: 4.7 }
      ),
      // 1: 右の点 ↔ 右の外炎
      stroke(
        'main',
        'M 52 12 Q 78 30 74 60 Q 72 76 62 88',
        'M 64 20 Q 78 40 74 64',
        'M 62 24 Q 70 32 76 42',
        { w0: 2.9, w1: 3.8, w2: 4.7 }
      ),
      // 2: 左払い ↔ 中央の炎（左の縁）
      stroke(
        'main',
        'M 50 24 Q 40 44 44 64 Q 46 78 40 86',
        'M 50 8 Q 36 32 40 58 Q 42 74 36 84',
        'M 50 30 Q 46 62 16 88',
        { w0: 3.0, w1: 3.9, w2: 4.8 }
      ),
      // 3: 右払い ↔ 中央の炎（右の縁）
      stroke(
        'main',
        'M 50 28 Q 60 46 56 66 Q 54 78 60 86',
        'M 50 8 Q 64 32 60 58 Q 58 74 64 84',
        'M 50 36 Q 56 64 88 88',
        { w0: 3.0, w1: 3.9, w2: 4.8 }
      )
    ],
    auxStrokes: [
      aux('M 20 20 Q 16 14 18 8', 'main', { anchor: 'start', width: 1.9, delay: 0.02, opacity: 0.72 }),
      aux('M 80 18 Q 84 12 82 6', 'main', { anchor: 'start', width: 1.9, delay: 0.03, opacity: 0.72 }),
      aux('M 34 12 Q 32 8 34 4', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.62 }),
      aux('M 14 74 Q 10 80 12 86', 'main', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.58 }),
      aux('M 86 74 Q 90 80 88 86', 'main', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.58 })
    ],
    fills: [
      {
        d: 'M 50 6 Q 40 22 42 30 Q 24 40 26 62 Q 28 80 40 90 Q 50 94 60 90 Q 72 80 74 62 Q 76 40 58 30 Q 60 22 50 6 Z',
        role: 'sun',
        opacity: 0.19
      }
    ]
  };

  // 水: 流れる水脈と波しぶき → 古文字の流れとしずく → 現代漢字の「水」
  const WATER_PRIMITIVE = {
    strokes: [
      // 0: 中央の縦钩 ↔ 中央の流れ
      stroke(
        'main',
        'M 52 6 Q 32 24 50 42 Q 68 60 48 76 Q 40 82 46 94',
        'M 52 10 Q 40 26 52 42 Q 64 58 52 72 Q 46 80 48 90',
        'M 50 10 L 50 80 Q 50 91 40 86',
        { w0: 3.1, w1: 4.0, w2: 5.0 }
      ),
      // 1: 左の横撇 ↔ 左の波
      splitStroke(
        'main',
        ['M 16 22 Q 8 32 16 40', 'M 16 40 Q 32 54 18 78'],
        ['M 22 18 Q 14 28 22 36', 'M 22 36 Q 32 54 22 72'],
        ['M 14 36 L 30 34', 'M 30 34 Q 24 58 10 76'],
        [10, 19],
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      ),
      // 2: 右上の短い払い ↔ 右上のしぶき
      stroke(
        'main',
        'M 78 14 Q 86 26 76 40',
        'M 76 18 Q 72 28 64 36',
        'M 66 26 Q 56 40 44 54',
        { w0: 2.8, w1: 3.7, w2: 4.6 }
      ),
      // 3: 右の払い ↔ 右の波
      stroke(
        'main',
        'M 66 50 Q 88 62 78 86',
        'M 68 52 Q 78 66 86 84',
        'M 46 40 Q 62 60 90 84',
        { w0: 2.8, w1: 3.8, w2: 4.8 }
      )
    ],
    auxStrokes: [
      aux('M 30 10 Q 28 16 32 20', 'main', { anchor: 'start', width: 1.8, delay: 0.02, opacity: 0.68 }),
      aux('M 40 14 Q 38 19 41 22', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.58 }),
      aux('M 86 44 Q 88 50 84 54', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.58 }),
      aux('M 26 84 Q 31 88 37 86', 'main', { anchor: 'start', width: 1.7, delay: 0.08, opacity: 0.52 }),
      aux('M 62 88 Q 68 90 74 86', 'main', { anchor: 'start', width: 1.7, delay: 0.08, opacity: 0.52 })
    ],
    fills: [
      {
        d: 'M 14 24 Q 34 14 54 26 Q 74 38 88 26 Q 88 48 74 62 Q 56 78 42 92 Q 34 76 20 64 Q 6 46 14 24 Z',
        role: 'water',
        opacity: 0.17
      }
    ]
  };

  // 土: 地面に盛られた土の塊 → 古文字の土の山 → 現代漢字の「土」
  const EARTH_PRIMITIVE = {
    strokes: [
      // 0: 上の横 ↔ 土の山の左の稜線
      stroke(
        'main',
        'M 12 86 Q 26 46 50 34',
        'M 24 78 Q 34 42 50 32',
        'M 30 28 L 70 28',
        { w0: 3.0, w1: 3.9, w2: 5.0 }
      ),
      // 1: 縦 ↔ 土の山の右の稜線
      stroke(
        'main',
        'M 50 34 Q 74 46 88 86',
        'M 50 32 Q 66 42 76 78',
        'M 50 10 L 50 84',
        { w0: 3.0, w1: 3.9, w2: 5.0 }
      ),
      // 2: 下の横 ↔ 地面の線
      stroke(
        'main',
        'M 4 88 Q 50 92 96 88',
        'M 10 84 Q 50 88 90 84',
        'M 16 84 L 84 84',
        { w0: 2.9, w1: 3.9, w2: 5.1 }
      )
    ],
    auxStrokes: [
      aux('M 44 34 Q 42 28 38 24', 'main', { anchor: 'start', width: 1.9, delay: 0.02, opacity: 0.68 }),
      aux('M 56 34 Q 58 28 62 24', 'main', { anchor: 'start', width: 1.9, delay: 0.02, opacity: 0.68 }),
      aux('M 32 58 Q 37 63 32 68', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.58 }),
      aux('M 66 60 Q 71 65 66 70', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.58 }),
      aux('M 48 72 Q 52 76 48 80', 'main', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.5 })
    ],
    fills: [
      {
        d: 'M 12 86 Q 26 46 50 34 Q 74 46 88 86 Z',
        role: 'earth',
        opacity: 0.2
      }
    ]
  };

  // 田: あぜ道で区切られた田んぼ → 古文字の区画された田 → 現代漢字の「田」
  const FIELD_PRIMITIVE = {
    strokes: [
      // 0: 左の縦 ↔ 左のあぜ
      stroke(
        'main',
        'M 14 22 Q 6 50 14 82',
        'M 22 18 Q 18 50 22 84',
        'M 18 14 L 18 86',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 1: 上の横〜右の縦（横折） ↔ 上辺と右辺のあぜ
      splitStroke(
        'main',
        ['M 14 22 Q 50 12 86 22', 'M 86 22 Q 94 50 86 82'],
        ['M 22 16 Q 50 10 78 16', 'M 78 16 Q 82 50 78 84'],
        ['M 18 14 L 82 14', 'M 82 14 L 82 86'],
        [14, 15],
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 2: 中央の縦 ↔ 区画を仕切る縦のあぜ（正式筆順3画目）
      stroke(
        'main',
        'M 48 16 Q 52 50 48 84',
        'M 47 14 Q 50 50 47 84',
        'M 50 14 L 50 86',
        { w0: 2.8, w1: 3.8, w2: 4.6 }
      ),
      // 3: 中の横 ↔ 区画を仕切る横のあぜ（正式筆順4画目）
      stroke(
        'main',
        'M 10 50 Q 50 44 90 50',
        'M 20 48 Q 50 44 80 48',
        'M 18 50 L 82 50',
        { w0: 2.8, w1: 3.8, w2: 4.6 }
      ),
      // 4: 下の横 ↔ 下辺のあぜ
      stroke(
        'main',
        'M 14 82 Q 50 90 86 82',
        'M 22 84 Q 50 88 78 84',
        'M 18 86 L 82 86',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      )
    ],
    auxStrokes: [
      // 苗の芽（四つの区画）
      aux('M 30 38 Q 28 32 26 28', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.68 }),
      aux('M 30 38 Q 32 32 34 28', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.68 }),
      aux('M 64 38 Q 62 32 60 28', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.68 }),
      aux('M 64 38 Q 66 32 68 28', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.68 }),
      aux('M 32 66 Q 30 60 28 56', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.68 }),
      aux('M 32 66 Q 34 60 36 56', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.68 }),
      aux('M 66 66 Q 64 60 62 56', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.68 }),
      aux('M 66 66 Q 68 60 70 56', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.68 })
    ],
    fills: [
      {
        d: 'M 14 22 Q 50 12 86 22 Q 94 50 86 82 Q 50 90 14 82 Q 6 50 14 22 Z',
        role: 'earth',
        opacity: 0.13
      },
      { d: 'M 22 26 Q 34 24 46 26 L 46 46 Q 34 44 20 46 Q 18 36 22 26 Z', role: 'water', opacity: 0.2 },
      { d: 'M 54 26 Q 66 24 78 26 Q 82 36 80 46 Q 66 44 54 46 Z', role: 'water', opacity: 0.2 },
      { d: 'M 20 54 Q 34 52 46 54 L 46 78 Q 34 80 22 78 Q 16 66 20 54 Z', role: 'water', opacity: 0.2 },
      { d: 'M 54 54 Q 66 52 80 54 Q 84 66 78 78 Q 66 80 54 78 Z', role: 'water', opacity: 0.2 }
    ]
  };

  // 石: がけの下に転がる岩 → 古文字の崖と岩 → 現代漢字の「石」
  const STONE_PRIMITIVE = {
    strokes: [
      // 0: 上の横 ↔ がけの上辺
      stroke(
        'main',
        'M 8 16 Q 44 8 88 16',
        'M 10 20 Q 50 10 90 22',
        'M 14 16 L 84 16',
        { w0: 3.0, w1: 3.9, w2: 4.9 }
      ),
      // 1: 左払い ↔ がけの斜面
      stroke(
        'main',
        'M 22 12 Q 30 36 12 54',
        'M 24 18 Q 24 50 6 76',
        'M 22 18 Q 20 44 8 70',
        { w0: 3.0, w1: 3.9, w2: 4.9 }
      ),
      // 2: 口の左縦 ↔ 岩の左側
      stroke(
        'main',
        'M 42 60 Q 34 72 40 86',
        'M 38 42 Q 32 60 36 80',
        'M 36 42 L 36 84',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 3: 口の横折 ↔ 岩の上辺〜右側
      splitStroke(
        'main',
        ['M 42 58 Q 58 42 80 52', 'M 80 52 Q 92 68 80 86'],
        ['M 38 42 Q 58 36 78 42', 'M 78 42 Q 84 62 78 82'],
        ['M 36 42 L 78 42', 'M 78 42 L 78 84'],
        [14, 15],
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 4: 口の下の横 ↔ 岩の下辺
      stroke(
        'main',
        'M 40 86 Q 60 92 80 86',
        'M 36 82 Q 58 88 78 82',
        'M 36 84 L 78 84',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      )
    ],
    auxStrokes: [
      aux('M 34 18 L 30 30', 'main', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.55 }),
      aux('M 52 14 L 50 26', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.55 }),
      aux('M 54 62 Q 60 70 56 78', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.58 }),
      aux('M 20 82 Q 24 78 28 82', 'main', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.55 }),
      aux('M 26 88 Q 30 84 34 88', 'main', { anchor: 'start', width: 1.6, delay: 0.08, opacity: 0.5 })
    ],
    fills: [
      {
        d: 'M 8 16 Q 44 8 88 16 Q 46 22 22 16 Q 24 36 12 54 Q 16 34 20 16 Z',
        role: 'earth',
        opacity: 0.14
      },
      {
        d: 'M 42 58 Q 58 42 80 52 Q 92 68 80 86 Q 60 92 40 86 Q 34 72 42 58 Z',
        role: 'mountain',
        opacity: 0.22
      }
    ]
  };

  // 雨: 空の雲から落ちる雨粒 → 古文字の空と雨粒 → 現代漢字の「雨」
  const RAIN_PRIMITIVE = {
    strokes: [
      // 0: 上の横 ↔ 雲の上辺
      stroke(
        'main',
        'M 14 22 Q 26 8 40 16 Q 50 6 62 14 Q 76 8 86 22',
        'M 8 14 Q 50 6 92 16',
        'M 14 14 L 86 14',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 1: 左の縦 ↔ 雲の左ふくらみ
      stroke(
        'main',
        'M 14 22 Q 8 34 18 46',
        'M 18 20 Q 12 32 20 44',
        'M 22 24 L 22 84',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 2: 横折钩 ↔ 雲の下辺〜右ふくらみ
      splitStroke(
        'main',
        ['M 18 46 Q 44 56 68 48', 'M 68 48 Q 84 44 86 30', 'M 86 30 Q 88 26 86 22'],
        ['M 20 22 Q 50 16 80 22', 'M 80 22 Q 86 34 78 46', 'M 78 46 Q 72 52 64 48'],
        ['M 22 24 L 78 24', 'M 78 24 L 78 84', 'M 78 84 Q 78 90 70 86'],
        [10, 12, 8],
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 3: 中央の縦 ↔ 中央の長い雨粒
      stroke(
        'main',
        'M 50 54 Q 48 70 50 88',
        'M 50 34 Q 48 60 50 88',
        'M 50 24 L 50 88',
        { w0: 3.0, w1: 4.0, w2: 5.0 }
      ),
      // 4: 左上の点 ↔ 左の上の雨粒
      stroke(
        'main',
        'M 34 56 Q 31 64 34 72',
        'M 33 46 Q 30 54 32 62',
        'M 32 40 Q 36 44 38 49',
        { w0: 2.8, w1: 3.6, w2: 4.4 }
      ),
      // 5: 左の下の点 ↔ 左の下の雨粒
      stroke(
        'main',
        'M 30 76 Q 28 82 30 88',
        'M 33 70 Q 30 78 32 86',
        'M 31 61 Q 35 65 37 70',
        { w0: 2.8, w1: 3.6, w2: 4.4 }
      ),
      // 6: 右の上の点 ↔ 右の上の雨粒
      stroke(
        'main',
        'M 66 56 Q 69 64 66 72',
        'M 67 46 Q 70 54 68 62',
        'M 62 40 Q 66 44 68 49',
        { w0: 2.8, w1: 3.6, w2: 4.4 }
      ),
      // 7: 右の下の点 ↔ 右の下の雨粒
      stroke(
        'main',
        'M 70 76 Q 72 82 70 88',
        'M 67 70 Q 70 78 68 86',
        'M 61 61 Q 65 65 67 70',
        { w0: 2.8, w1: 3.6, w2: 4.4 }
      )
    ],
    auxStrokes: [
      aux('M 34 26 Q 40 20 46 26', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.62 }),
      aux('M 58 24 Q 64 18 70 24', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.62 }),
      aux('M 42 60 L 42 76', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.5 }),
      aux('M 58 60 L 58 76', 'main', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.5 })
    ],
    fills: [
      {
        d: 'M 14 22 Q 26 8 40 16 Q 50 6 62 14 Q 76 8 86 22 Q 88 32 84 38 Q 78 48 68 48 Q 40 56 18 46 Q 8 34 14 22 Z',
        role: 'sky',
        opacity: 0.2
      },
      {
        d: 'M 34 52 Q 50 56 66 52 Q 62 76 68 90 Q 50 94 32 90 Q 38 76 34 52 Z',
        role: 'water',
        opacity: 0.12
      }
    ]
  };

  // 竹: 節と笹の葉が垂れる2本の竹 → 古文字の垂れた竹の葉 → 現代漢字の「竹」
  const BAMBOO_PRIMITIVE = {
    strokes: [
      // 0: 左の払い ↔ 左の外葉
      stroke(
        'main',
        'M 32 10 Q 8 22 6 52',
        'M 32 8 Q 14 26 16 52',
        'M 28 10 Q 20 24 14 40',
        { w0: 2.9, w1: 3.8, w2: 4.7 }
      ),
      // 1: 左の横 ↔ 左の内葉
      stroke(
        'main',
        'M 32 10 Q 54 24 50 54',
        'M 32 8 Q 46 28 44 54',
        'M 15 43 L 46 40',
        { w0: 2.9, w1: 3.8, w2: 4.7 }
      ),
      // 2: 左の縦 ↔ 左の竹の幹
      stroke(
        'main',
        'M 28 36 L 26 90',
        'M 30 48 L 28 88',
        'M 31 41 L 31 84',
        { w0: 3.1, w1: 4.0, w2: 5.0 }
      ),
      // 3: 右の払い ↔ 右の内葉
      stroke(
        'main',
        'M 68 10 Q 46 24 48 54',
        'M 68 8 Q 54 28 56 54',
        'M 72 12 Q 64 24 58 40',
        { w0: 2.9, w1: 3.8, w2: 4.7 }
      ),
      // 4: 右の横 ↔ 右の外葉
      stroke(
        'main',
        'M 68 10 Q 90 22 94 52',
        'M 68 8 Q 86 26 84 52',
        'M 56 43 L 88 40',
        { w0: 2.9, w1: 3.8, w2: 4.7 }
      ),
      // 5: 右の縦钩 ↔ 右の竹の幹
      stroke(
        'main',
        'M 72 36 Q 73 62 73 86 Q 74 92 66 90',
        'M 70 48 Q 71 66 71 84 Q 72 90 64 88',
        'M 72 41 L 72 82 Q 72 90 62 86',
        { w0: 3.1, w1: 4.0, w2: 5.0 }
      )
    ],
    auxStrokes: [
      aux('M 23 58 Q 27 55 32 58', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.62 }),
      aux('M 22 76 Q 26 73 30 76', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.62 }),
      aux('M 67 58 Q 71 55 76 58', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.62 }),
      aux('M 68 76 Q 72 73 76 76', 'main', { anchor: 'start', width: 1.8, delay: 0.07, opacity: 0.62 }),
      aux('M 30 16 Q 20 28 14 42', 'main', { anchor: 'start', width: 1.6, delay: 0.03, opacity: 0.55 }),
      aux('M 70 16 Q 80 28 86 42', 'main', { anchor: 'start', width: 1.6, delay: 0.04, opacity: 0.55 })
    ],
    fills: [
      {
        d: 'M 32 8 Q 8 22 6 52 Q 26 46 38 26 Z',
        role: 'foliage',
        opacity: 0.17
      },
      {
        d: 'M 68 8 Q 92 22 94 52 Q 74 46 62 26 Z',
        role: 'foliage',
        opacity: 0.17
      },
      { d: 'M 22 34 L 33 34 L 31 92 L 20 92 Z', role: 'foliage', opacity: 0.15 },
      { d: 'M 68 34 L 79 34 L 80 92 L 69 92 Z', role: 'foliage', opacity: 0.15 }
    ]
  };

  // 夕: 夕暮れに傾く三日月 → 古文字の三日月 → 現代漢字の「夕」
  const EVENING_PRIMITIVE = {
    strokes: [
      // 0: 左の払い ↔ 三日月の外側の弧
      stroke(
        'main',
        'M 60 8 Q 20 28 22 54 Q 24 78 58 92',
        'M 56 12 Q 22 30 22 52 Q 22 74 54 88',
        'M 40 10 Q 30 24 22 38',
        { w0: 3.0, w1: 3.9, w2: 4.8 }
      ),
      // 1: 横撇 ↔ 三日月の内側の弧
      splitStroke(
        'main',
        ['M 58 6 Q 40 26 42 52', 'M 42 52 Q 42 74 56 88'],
        ['M 56 14 Q 36 30 36 50', 'M 36 50 Q 36 70 56 86'],
        ['M 26 40 L 64 30', 'M 64 30 Q 52 60 16 88'],
        [10, 19],
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      ),
      // 2: 点 ↔ 夕暮れに光る星
      stroke(
        'main',
        'M 46 44 Q 51 48 50 55',
        'M 44 40 Q 52 34 58 42',
        'M 42 52 Q 48 58 52 64',
        { w0: 2.9, w1: 3.7, w2: 4.6 }
      )
    ],
    auxStrokes: [
      aux('M 70 28 Q 76 24 82 28', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.58 }),
      aux('M 66 62 Q 72 58 78 62', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.55 }),
      aux('M 82 12 L 82 18', 'main', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.68 }),
      aux('M 79 15 L 85 15', 'main', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.68 }),
      aux('M 30 22 L 32 28', 'main', { anchor: 'start', width: 1.6, delay: 0.05, opacity: 0.6 })
    ],
    fills: [
      {
        d: 'M 60 8 Q 20 28 22 54 Q 24 78 58 92 Q 42 72 42 52 Q 40 28 60 8 Z',
        role: 'gold',
        opacity: 0.22
      },
      {
        d: 'M 8 82 Q 40 72 92 82 Q 60 92 8 82 Z',
        role: 'sun',
        opacity: 0.12
      }
    ]
  };

  // 艹（くさかんむり）: 並ぶ若草の芽 → 古文字の二つの芽 → 現代漢字の「艹」
  const GRASS_CROWN_PRIMITIVE = {
    strokes: [
      // 0: 横 ↔ 地面の線
      stroke(
        'main',
        'M 4 88 Q 50 80 96 88',
        'M 8 84 Q 50 78 92 84',
        'M 6 52 L 94 52',
        { w0: 2.9, w1: 3.8, w2: 4.6 }
      ),
      // 1: 左の縦 ↔ 左の若草
      stroke(
        'main',
        'M 12 14 Q 24 30 28 44 Q 22 64 30 88',
        'M 16 16 Q 22 28 30 34 Q 28 60 30 86',
        'M 30 8 L 30 92',
        { w0: 2.9, w1: 3.8, w2: 4.7 }
      ),
      // 2: 右の縦 ↔ 右の若草
      stroke(
        'main',
        'M 88 14 Q 76 30 72 44 Q 78 64 70 88',
        'M 84 16 Q 78 28 70 34 Q 72 60 70 86',
        'M 70 8 L 70 92',
        { w0: 2.9, w1: 3.8, w2: 4.7 }
      )
    ],
    auxStrokes: [
      aux('M 46 88 Q 44 78 48 70', 'main', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.58 }),
      aux('M 54 88 Q 56 80 52 72', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.58 }),
      aux('M 20 30 Q 19 34 22 36', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.52 }),
      aux('M 80 30 Q 81 34 78 36', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.52 })
    ],
    fills: [
      {
        d: 'M 30 12 Q 14 22 6 44 Q 20 42 28 48 Q 26 30 30 12 Z',
        role: 'foliage',
        opacity: 0.17
      },
      {
        d: 'M 70 12 Q 86 22 94 44 Q 80 42 72 48 Q 74 30 70 12 Z',
        role: 'foliage',
        opacity: 0.17
      }
    ]
  };

  const PRIMITIVES = {
    '月': MONTH_PRIMITIVE,
    '火': FIRE_PRIMITIVE,
    '水': WATER_PRIMITIVE,
    '土': EARTH_PRIMITIVE,
    '田': FIELD_PRIMITIVE,
    '石': STONE_PRIMITIVE,
    '雨': RAIN_PRIMITIVE,
    '竹': BAMBOO_PRIMITIVE,
    '夕': EVENING_PRIMITIVE,
    '艹': GRASS_CROWN_PRIMITIVE
  };

  // 単体漢字プリミティブの最終段階を KanjiVG 公式現代字形へ統一（再利用プリミティブは標準3段階を維持）
  ['月', '火', '水', '土', '田', '石', '雨', '竹', '夕'].forEach(function (key) {
    Core.withKvgModern(PRIMITIVES[key], key);
  });

  Core.registerPart({
    primitives: PRIMITIVES,
    componentOrigins: componentOrigins,
    originNotes: originNotes
  });

  // ------------------------------------------------------------
  // プリミティブ合成ヘルパー
  // ------------------------------------------------------------
  function inst(key, box0, box1, box2, extra) {
    return Core.instantiatePrimitive(key, Object.assign({ box0: box0, box1: box1, box2: box2 }, extra || {}));
  }

  function mergeParts() {
    const out = { strokes: [], auxStrokes: [], fills: [] };
    for (let i = 0; i < arguments.length; i++) {
      const p = arguments[i];
      if (!p) continue;
      if (p.strokes) out.strokes = out.strokes.concat(p.strokes);
      if (p.auxStrokes) out.auxStrokes = out.auxStrokes.concat(p.auxStrokes);
      if (p.fills) out.fills = out.fills.concat(p.fills);
    }
    return out;
  }

  // 木プリミティブを1本分合成。leftDot=true で現代漢字側の右払いを点に変える（林・森の左の木）
  function treePart(box0, box1, box2, leftDot) {
    const p = inst('木', box0, box1, box2);
    if (leftDot) {
      const dotLocal = Core.resamplePath('M 50 42 Q 58 50 62 58', 28);
      p.strokes[3].s2 = Core.transformPoints(dotLocal, box2, LOCAL);
    }
    return p;
  }

  // ------------------------------------------------------------
  // items（20字）
  // ------------------------------------------------------------

  // 雨（8画）: 雲から降る雨粒 → 古文字の雨 → 現代漢字
  const rainItem = mergeParts(inst('雨', FULL, FULL, FULL));

  // 火（4画）: 立ち上る炎 → 古文字の炎 → 現代漢字
  const fireItem = mergeParts(inst('火', FULL, FULL, FULL));

  // 月（4画）: 三日月 → 古文字の月 → 現代漢字
  const monthItem = mergeParts(inst('月', FULL, FULL, FULL));

  // 水（4画）: 流れる水 → 古文字の水 → 現代漢字
  const waterItem = mergeParts(inst('水', FULL, FULL, FULL));

  // 石（5画）: がけ下の岩 → 古文字の石 → 現代漢字
  const stoneItem = mergeParts(inst('石', FULL, FULL, FULL));

  // 田（5画）: あぜ道の田んぼ → 古文字の田 → 現代漢字
  const fieldItem = mergeParts(inst('田', FULL, FULL, FULL));

  // 土（3画）: 盛られた土 → 古文字の土 → 現代漢字
  const earthItem = mergeParts(inst('土', FULL, FULL, FULL));

  // 日（4画）: 太陽 → 古文字の日 → 現代漢字（既存プリミティブを役割 main で合成）
  const dayItem = mergeParts(
    inst('日', { x: -4, y: -4, w: 108, h: 108 }, { x: 8, y: 10, w: 84, h: 82 }, { x: 10, y: 8, w: 80, h: 84 }, { role: 'main' })
  );

  // 木（4画）: 木 → 古文字の木 → 現代漢字
  const treeItem = mergeParts(
    inst('木', { x: -6, y: -4, w: 112, h: 112 }, { x: 10, y: 8, w: 80, h: 84 }, { x: 12, y: 6, w: 76, h: 88 })
  );

  // 竹（6画）: 2本の竹と笹の葉 → 古文字の竹 → 現代漢字
  const bambooItem = mergeParts(inst('竹', FULL, FULL, FULL));

  // 夕（3画）: 夕暮れの三日月 → 古文字の夕 → 現代漢字
  const eveningItem = mergeParts(inst('夕', FULL, FULL, FULL));

  // 花（7画）: 双葉の草冠（艹=semantic）+ 咲く花びらと変化する人（化=phonetic）
  const hanaGrass = inst(
    '艹',
    { x: 12, y: 4, w: 76, h: 26 },
    { x: 12, y: 4, w: 76, h: 26 },
    { x: 14, y: 4, w: 72, h: 24 },
    { role: 'semantic', widthScale: 0.8 }
  );
  const hanaKa = {
    strokes: [
      // 亻一画目（左払い）↔ 前かがみに変わる人の腕
      stroke(
        'phonetic',
        'M 34 36 Q 20 42 12 56',
        'M 36 38 Q 22 48 14 62',
        'M 32 38 Q 28 54 14 68',
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      ),
      // 亻二画目（縦）↔ 人の胴
      stroke(
        'phonetic',
        'M 24 50 Q 22 72 18 92',
        'M 28 52 Q 24 72 20 92',
        'M 28 58 L 24 94',
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      ),
      // 匕一画目（短い払い）↔ 花びらの一枚
      stroke(
        'phonetic',
        'M 80 38 Q 62 44 52 60',
        'M 82 54 Q 68 66 52 78',
        'M 80 40 Q 64 56 46 72',
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      ),
      // 匕二画目（竖弯钩）↔ 咲き開く花びらの曲線
      stroke(
        'phonetic',
        'M 66 44 Q 86 50 86 66 Q 84 82 68 86 Q 58 86 60 76',
        'M 72 38 Q 62 58 64 76 Q 68 88 84 92',
        'M 66 44 Q 60 62 60 74 Q 60 90 82 90 Q 90 90 88 80',
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      )
    ],
    auxStrokes: [
      aux('M 30 44 Q 40 46 48 54', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.62 }),
      aux('M 60 58 Q 74 46 84 50', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.62 }),
      aux('M 60 64 Q 76 74 78 84', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.58 }),
      aux(arcPath(60, 64, 4.5, 0, 340, 12), 'phonetic', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.58 }),
      aux('M 28 40 Q 34 34 40 38', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.58 })
    ],
    fills: [
      {
        d: 'M 80 36 Q 58 46 52 62 Q 58 70 64 72 Q 64 86 76 88 Q 88 84 86 70 Q 90 54 80 36 Z',
        role: 'phonetic',
        opacity: 0.15
      },
      {
        d: 'M 34 36 Q 20 42 12 58 Q 20 58 26 52 Q 22 72 18 92 L 28 92 Q 30 72 32 56 Z',
        role: 'phonetic',
        opacity: 0.11
      }
    ]
  };
  const hanaParts = mergeParts(hanaGrass, hanaKa);

  // 空（8画）: 岩穴（穴=semantic）+ 突き抜く工具（工=phonetic）
  const kuuAna = {
    strokes: [
      // 点（穴の頂上）↔ 岩のてっぺん
      stroke(
        'semantic',
        'M 40 10 Q 50 0 60 10',
        'M 42 12 Q 50 4 58 12',
        'M 48 8 Q 52 12 51 18',
        { w0: 2.9, w1: 3.8, w2: 4.6 }
      ),
      // 左の点 ↔ 岩の左肩
      stroke(
        'semantic',
        'M 24 16 Q 12 24 16 36',
        'M 24 18 Q 14 26 18 36',
        'M 26 20 Q 22 26 18 32',
        { w0: 2.9, w1: 3.8, w2: 4.6 }
      ),
      // 横钩（屋根）↔ 岩穴のアーチ
      splitStroke(
        'semantic',
        ['M 14 34 Q 50 22 86 34', 'M 86 34 Q 94 44 84 50'],
        ['M 16 34 Q 50 26 84 34', 'M 84 34 Q 88 42 80 46'],
        ['M 14 32 L 78 32', 'M 78 32 Q 84 33 80 42'],
        [16, 13],
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      ),
      // 八の左払い ↔ 岩穴の左の壁
      stroke(
        'semantic',
        'M 38 44 Q 26 50 20 62',
        'M 40 42 Q 30 46 24 56',
        'M 38 42 Q 32 50 24 58',
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      ),
      // 八の右の点 ↔ 岩穴の右の壁
      stroke(
        'semantic',
        'M 62 44 Q 74 50 80 62',
        'M 60 42 Q 70 46 76 56',
        'M 62 42 Q 68 50 76 58',
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      )
    ],
    auxStrokes: [
      aux('M 26 22 Q 30 26 28 32', 'semantic', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.55 }),
      aux('M 70 22 Q 66 26 68 32', 'semantic', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.55 }),
      aux('M 46 28 Q 52 26 56 30', 'semantic', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.5 })
    ],
    fills: [
      {
        d: 'M 6 36 Q 24 10 50 8 Q 76 10 94 36 Q 96 46 84 50 Q 74 30 50 26 Q 26 30 16 50 Q 4 46 6 36 Z',
        role: 'semantic',
        opacity: 0.15
      },
      {
        d: 'M 20 50 Q 50 36 80 50 Q 84 64 74 74 Q 50 82 26 74 Q 16 64 20 50 Z',
        role: 'mountain',
        opacity: 0.14
      }
    ]
  };
  const kuuKou = {
    strokes: [
      // 上の横 ↔ 突き通す工具の刃
      stroke(
        'phonetic',
        'M 26 58 Q 50 50 74 58',
        'M 24 60 Q 50 56 76 60',
        'M 26 62 L 74 62',
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      ),
      // 縦 ↔ 工具の柄
      stroke(
        'phonetic',
        'M 50 54 Q 48 74 46 92',
        'M 50 60 Q 48 76 50 90',
        'M 50 62 L 50 88',
        { w0: 3.0, w1: 3.9, w2: 5.0 }
      ),
      // 下の横 ↔ 工具の握り
      stroke(
        'phonetic',
        'M 34 90 L 66 90',
        'M 14 88 Q 50 92 86 88',
        'M 16 88 L 84 88',
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      )
    ],
    auxStrokes: [
      aux('M 18 58 L 8 54', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.02, opacity: 0.68 }),
      aux('M 82 58 L 92 54', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.02, opacity: 0.68 }),
      aux('M 22 68 L 12 72', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.62 }),
      aux('M 78 68 L 88 72', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.62 }),
      aux('M 50 48 L 50 40', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.58 })
    ],
    fills: [
      {
        d: 'M 24 56 Q 50 46 76 56 Q 78 62 72 64 Q 50 58 28 64 Q 22 62 24 56 Z',
        role: 'phonetic',
        opacity: 0.17
      },
      { d: 'M 47 58 L 53 58 L 50 92 L 44 92 Z', role: 'phonetic', opacity: 0.15 }
    ]
  };
  const skyParts = mergeParts(kuuAna, kuuKou);

  // 草（9画）: 若草の草冠（艹=semantic）+ 朝日と地平の光（早=phonetic）
  const kusaGrass = inst(
    '艹',
    { x: 12, y: 4, w: 76, h: 26 },
    { x: 12, y: 4, w: 76, h: 26 },
    { x: 14, y: 4, w: 72, h: 24 },
    { role: 'semantic', widthScale: 0.8 }
  );
  const kusaSun = inst(
    '日',
    { x: 26, y: 32, w: 48, h: 32 },
    { x: 26, y: 32, w: 48, h: 32 },
    { x: 26, y: 34, w: 48, h: 34 },
    { role: 'phonetic', fillRole: 'sun' }
  );
  const kusaJu = {
    strokes: [
      // 十の横 ↔ 朝日の昇る地平線
      stroke(
        'phonetic',
        'M 12 78 Q 50 72 88 78',
        'M 18 74 Q 50 70 82 74',
        'M 24 74 L 76 74',
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      ),
      // 十の縦 ↔ 朝日から差す光の柱
      stroke(
        'phonetic',
        'M 50 64 Q 48 80 50 96',
        'M 50 60 Q 48 76 50 92',
        'M 50 64 L 50 94',
        { w0: 3.0, w1: 3.9, w2: 5.0 }
      )
    ],
    auxStrokes: [
      aux('M 20 84 Q 18 78 16 72', 'semantic', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.62 }),
      aux('M 24 84 Q 24 76 26 70', 'semantic', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.62 }),
      aux('M 76 84 Q 78 78 80 72', 'semantic', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.62 }),
      aux('M 80 84 Q 80 76 78 70', 'semantic', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.62 }),
      aux('M 62 46 Q 68 42 74 46', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.52 }),
      aux('M 76 52 Q 82 48 88 52', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.5 })
    ],
    fills: [
      {
        d: 'M 8 82 Q 30 74 50 78 Q 70 74 92 82 Q 90 94 50 95 Q 10 94 8 82 Z',
        role: 'foliage',
        opacity: 0.17
      }
    ]
  };
  const grassParts = mergeParts(kusaGrass, kusaSun, kusaJu);

  // 林（8画）: 2本の木を並べた林
  const forestLeft = treePart(
    { x: -4, y: 4, w: 54, h: 94 },
    { x: 6, y: 14, w: 40, h: 78 },
    { x: 8, y: 12, w: 38, h: 84 },
    true
  );
  const forestRight = treePart(
    { x: 48, y: 0, w: 56, h: 96 },
    { x: 56, y: 12, w: 40, h: 80 },
    { x: 52, y: 8, w: 44, h: 86 },
    false
  );
  const woodsParts = mergeParts(forestLeft, forestRight);

  // 森（12画）: 3本の木を重ねた森
  const forestTop = treePart(
    { x: 22, y: -1, w: 56, h: 58 },
    { x: 32, y: 6, w: 36, h: 40 },
    { x: 28, y: 2, w: 44, h: 46 },
    false
  );
  const forestBL = treePart(
    { x: -4, y: 36, w: 54, h: 64 },
    { x: 10, y: 48, w: 34, h: 40 },
    { x: 4, y: 44, w: 44, h: 50 },
    true
  );
  const forestBR = treePart(
    { x: 50, y: 36, w: 54, h: 64 },
    { x: 56, y: 48, w: 34, h: 40 },
    { x: 52, y: 44, w: 44, h: 50 },
    false
  );
  const forestParts = mergeParts(forestTop, forestBL, forestBR);

  const items = [
    {
      char: '山',
      grade: 1,
      gyo: 'さ',
      sortKana: 'さん',
      on: ['サン'],
      kun: ['やま'],
      category: '象形',
      memo: '三つの高い峰がならぶ山の形',
      memoParts: [{ text: '三つの高い峰がならぶ山の形' }],
      strokes: [
        // 0: 中央縦画（折り畳み一筆で裏返りゼロ）→ 裾野が左右に開いて雄大な主峰へ
        splitStroke(
          'main',
          ['M 35 64 Q 43 39 50 18', 'M 50 18 Q 57 39 65 64'],
          ['M 37 73 L 50 22', 'M 50 22 L 63 73'],
          ['M 50 81 L 50 13', 'M 50 13 L 50 81'],
          [14, 15],
          { w0: 3.1, w1: 4.1, w2: 5.2 }
        ),
        // 1: 左縦〜底横折れ（左縦折り返しで頂点を一致）→ 左峰＋連なる裾野
        splitStroke(
          'main',
          ['M 8 79 Q 17 53 25 40', 'M 25 40 Q 30 53 35 64', 'M 35 64 Q 52 79 92 79'],
          ['M 14 75 L 22 43', 'M 22 43 L 34 75', 'M 34 75 L 85 75'],
          ['M 19 81 L 19 33', 'M 19 33 L 19 81', 'M 19 81 L 81 81'],
          [9, 9, 12],
          { w0: 3.1, w1: 4.1, w2: 5.2 }
        ),
        // 2: 右縦画（折り畳み一筆で裏返りゼロ）→ 裾野が左右に開いて雄大な右峰へ
        splitStroke(
          'main',
          ['M 65 64 Q 71 49 77 38', 'M 77 38 Q 84 54 92 79'],
          ['M 63 73 L 76 44', 'M 76 44 L 86 75'],
          ['M 81 87 L 81 33', 'M 81 33 L 81 87'],
          [14, 15],
          { w0: 3.1, w1: 4.1, w2: 5.2 }
        )
      ],
      auxStrokes: [
        // 主峰の尾根と繊細な冠雪ライン
        aux('M 50 19 Q 53 40 48 61', 'main', { anchor: 'start', width: 1.9, delay: 0.02, opacity: 0.7 }),
        aux('M 44 35 Q 47 39 50 35 Q 53 39 56 35', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.65 }),
        // 左右の峰の尾根陰影線
        aux('M 25 41 Q 28 54 26 67', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.58 }),
        aux('M 77 39 Q 79 53 77 67', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.58 })
      ],
      fills: [
        // 谷座標（35,64 と 65,64）に完全一致する三連峰の淡い山肌シルエット
        {
          d: 'M 8 79 Q 17 53 25 40 Q 30 53 35 64 Q 43 39 50 18 Q 57 39 65 64 Q 71 49 77 38 Q 84 54 92 79 Z',
          role: 'mountain',
          opacity: 0.17
        }
      ]
    },
    {
      char: '雨',
      grade: 1,
      gyo: 'あ',
      sortKana: 'あめ',
      on: ['ウ'],
      kun: ['あめ'],
      category: '象形',
      memo: '空から雨のしずくが落ちてくる様子をえがいた字',
      memoParts: [{ text: '空から雨のしずくが落ちてくる様子をえがいた字' }],
      strokes: rainItem.strokes,
      auxStrokes: rainItem.auxStrokes,
      fills: rainItem.fills
    },
    {
      char: '火',
      grade: 1,
      gyo: 'は',
      sortKana: 'ひ',
      on: ['カ'],
      kun: ['ひ'],
      category: '象形',
      memo: 'もえあがる炎と、ちる火の粉の形から生まれた字',
      memoParts: [{ text: 'もえあがる炎と、ちる火の粉の形から生まれた字' }],
      strokes: fireItem.strokes,
      auxStrokes: fireItem.auxStrokes,
      fills: fireItem.fills
    },
    {
      char: '花',
      grade: 1,
      gyo: 'は',
      sortKana: 'はな',
      on: ['カ'],
      kun: ['はな'],
      category: '形声',
      semanticPart: '艹',
      phoneticPart: '化',
      memo: '草（艹）の意味と、音を表す「カ（化）」を合わせた字',
      memoParts: [
        { text: '草（艹）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'カ（化）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: hanaParts.strokes,
      auxStrokes: hanaParts.auxStrokes,
      fills: hanaParts.fills
    },
    {
      char: '空',
      grade: 1,
      gyo: 'か',
      sortKana: 'くう',
      on: ['クウ'],
      kun: ['そら', 'あく', 'から'],
      category: '形声',
      semanticPart: '穴',
      phoneticPart: '工',
      memo: '岩穴（穴）の意味と、音を表す「クウ（工）」を合わせた字',
      memoParts: [
        { text: '岩穴（穴）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'クウ（工）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: skyParts.strokes,
      auxStrokes: skyParts.auxStrokes,
      fills: skyParts.fills
    },
    {
      char: '月',
      grade: 1,
      gyo: 'た',
      sortKana: 'つき',
      on: ['ゲツ', 'ガツ'],
      kun: ['つき'],
      category: '象形',
      memo: '三日月のように細い月の形をかたどった字',
      memoParts: [{ text: '三日月のように細い月の形をかたどった字' }],
      strokes: monthItem.strokes,
      auxStrokes: monthItem.auxStrokes,
      fills: monthItem.fills
    },
    {
      char: '森',
      grade: 1,
      gyo: 'ま',
      sortKana: 'もり',
      on: ['シン'],
      kun: ['もり'],
      category: '会意',
      memo: '三つの木を組み合わせて、木がたくさん茂る森を表す字',
      memoParts: [{ text: '三つの木を組み合わせて、木がたくさん茂る森を表す字' }],
      strokes: forestParts.strokes,
      auxStrokes: forestParts.auxStrokes,
      fills: forestParts.fills
    },
    {
      char: '水',
      grade: 1,
      gyo: 'ま',
      sortKana: 'みず',
      on: ['スイ'],
      kun: ['みず'],
      category: '象形',
      memo: '川の流れと、はねる水しぶきの形をかたどった字',
      memoParts: [{ text: '川の流れと、はねる水しぶきの形をかたどった字' }],
      strokes: waterItem.strokes,
      auxStrokes: waterItem.auxStrokes,
      fills: waterItem.fills
    },
    {
      char: '生',
      grade: 1,
      gyo: 'あ',
      sortKana: 'いきる',
      on: ['セイ', 'ショウ'],
      kun: ['いきる', 'うまれる', 'なま'],
      category: '象形',
      memo: '土の上に芽がのび出す形から、生命が生まれることを表す字',
      memoParts: [{ text: '土の上に芽がのび出す形から、生命が生まれることを表す字' }],
      strokes: [
        // 0: 左上の短い払い ↔ 左の双葉
        stroke(
          'main',
          'M 46 30 Q 30 22 14 14',
          'M 48 46 Q 34 36 22 24',
          'M 34 10 Q 30 20 22 32',
          { w0: 2.9, w1: 3.8, w2: 4.7 }
        ),
        // 1: 上の横 ↔ 右の双葉
        stroke(
          'main',
          'M 54 30 Q 70 22 86 14',
          'M 52 46 Q 66 36 78 24',
          'M 28 30 L 72 30',
          { w0: 2.9, w1: 3.8, w2: 4.7 }
        ),
        // 2: 中央の縦 ↔ 大地にのびる茎（正式筆順3画目）
        stroke(
          'main',
          'M 50 28 L 50 88',
          'M 50 14 L 50 84',
          'M 50 30 L 50 82',
          { w0: 3.1, w1: 4.0, w2: 5.0 }
        ),
        // 3: 中の横 ↔ 芽の中心の小さな葉（正式筆順4画目）
        stroke(
          'main',
          'M 40 46 Q 50 38 60 46',
          'M 38 32 Q 50 24 62 32',
          'M 31 50 L 69 50',
          { w0: 2.9, w1: 3.8, w2: 4.7 }
        ),
        // 4: 下の横 ↔ 大地の線
        stroke(
          'main',
          'M 10 88 Q 50 84 90 88',
          'M 12 84 L 88 84',
          'M 16 82 L 84 82',
          { w0: 2.9, w1: 3.9, w2: 5.1 }
        )
      ],
      auxStrokes: [
        aux('M 22 46 Q 26 42 30 46', 'main', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.58 }),
        aux('M 70 46 Q 74 42 78 46', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.58 }),
        aux('M 34 86 Q 40 82 46 86', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.5 }),
        aux('M 56 86 Q 62 82 68 86', 'main', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.5 })
      ],
      fills: [
        {
          d: 'M 46 30 Q 30 22 14 14 Q 34 12 48 24 Z',
          role: 'foliage',
          opacity: 0.18
        },
        {
          d: 'M 54 30 Q 70 22 86 14 Q 66 12 52 24 Z',
          role: 'foliage',
          opacity: 0.18
        },
        {
          d: 'M 10 88 Q 50 82 90 88 L 90 95 L 10 95 Z',
          role: 'earth',
          opacity: 0.16
        }
      ]
    },
    {
      char: '石',
      grade: 1,
      gyo: 'あ',
      sortKana: 'いし',
      on: ['セキ', 'シャク'],
      kun: ['いし'],
      category: '象形',
      memo: 'がけの下に大きな岩が転がっている形からできた字',
      memoParts: [{ text: 'がけの下に大きな岩が転がっている形からできた字' }],
      strokes: stoneItem.strokes,
      auxStrokes: stoneItem.auxStrokes,
      fills: stoneItem.fills
    },
    {
      char: '川',
      grade: 1,
      gyo: 'か',
      sortKana: 'かわ',
      on: ['セン'],
      kun: ['かわ'],
      category: '象形',
      memo: '大地をくねりながら流れる川の流れをえがいた字',
      memoParts: [{ text: '大地をくねりながら流れる川の流れをえがいた字' }],
      strokes: [
        // 0: 左の払い ↔ 左の流れ
        stroke(
          'main',
          'M 20 6 Q 4 28 20 50 Q 36 70 16 94',
          'M 24 12 Q 14 32 24 50 Q 34 68 20 88',
          'M 22 18 Q 20 50 12 84',
          { w0: 3.0, w1: 3.9, w2: 5.0 }
        ),
        // 1: 中央の縦 ↔ 中央の流れ
        stroke(
          'main',
          'M 52 8 Q 34 30 52 52 Q 68 72 48 94',
          'M 50 16 Q 40 36 50 54 Q 60 72 48 86',
          'M 48 20 L 48 80',
          { w0: 3.0, w1: 3.9, w2: 4.9 }
        ),
        // 2: 右の縦 ↔ 右の流れ
        stroke(
          'main',
          'M 84 6 Q 66 28 82 50 Q 94 70 78 94',
          'M 78 10 Q 68 32 78 52 Q 86 70 76 90',
          'M 76 14 L 76 88',
          { w0: 3.0, w1: 4.0, w2: 5.1 }
        )
      ],
      auxStrokes: [
        aux('M 30 34 Q 36 28 42 34', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.62 }),
        aux('M 60 58 Q 66 52 72 58', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.6 }),
        aux('M 34 10 Q 32 16 36 20', 'main', { anchor: 'start', width: 1.7, delay: 0.02, opacity: 0.62 }),
        aux('M 66 12 Q 64 18 68 22', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.58 })
      ],
      fills: [
        {
          d: 'M 20 6 Q 52 18 84 6 Q 94 34 78 54 Q 60 78 48 94 Q 34 74 18 52 Q 4 32 20 6 Z',
          role: 'water',
          opacity: 0.17
        }
      ]
    },
    {
      char: '草',
      grade: 1,
      gyo: 'か',
      sortKana: 'くさ',
      on: ['ソウ'],
      kun: ['くさ'],
      category: '形声',
      semanticPart: '艹',
      phoneticPart: '早',
      memo: '草（艹）の意味と、音を表す「ソウ（早）」を合わせた字',
      memoParts: [
        { text: '草（艹）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ソウ（早）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: grassParts.strokes,
      auxStrokes: grassParts.auxStrokes,
      fills: grassParts.fills
    },
    {
      char: '竹',
      grade: 1,
      gyo: 'た',
      sortKana: 'たけ',
      on: ['チク'],
      kun: ['たけ'],
      category: '象形',
      memo: '節のある竹の幹と、たれさがる笹の葉の形をかたどった字',
      memoParts: [{ text: '節のある竹の幹と、たれさがる笹の葉の形をかたどった字' }],
      strokes: bambooItem.strokes,
      auxStrokes: bambooItem.auxStrokes,
      fills: bambooItem.fills
    },
    {
      char: '田',
      grade: 1,
      gyo: 'た',
      sortKana: 'た',
      on: ['デン'],
      kun: ['た'],
      category: '象形',
      memo: 'あぜ道で四角く区切られた田んぼの形をそのままえがいた字',
      memoParts: [{ text: 'あぜ道で四角く区切られた田んぼの形をそのままえがいた字' }],
      strokes: fieldItem.strokes,
      auxStrokes: fieldItem.auxStrokes,
      fills: fieldItem.fills
    },
    {
      char: '土',
      grade: 1,
      gyo: 'た',
      sortKana: 'つち',
      on: ['ド', 'ト'],
      kun: ['つち'],
      category: '象形',
      memo: '地面の上に土をこんもりと盛り上げた形をかたどった字',
      memoParts: [{ text: '地面の上に土をこんもりと盛り上げた形をかたどった字' }],
      strokes: earthItem.strokes,
      auxStrokes: earthItem.auxStrokes,
      fills: earthItem.fills
    },
    {
      char: '天',
      grade: 1,
      gyo: 'た',
      sortKana: 'てん',
      on: ['テン'],
      kun: ['あま', 'あめ'],
      category: '指事',
      memo: '正面に立つ人の頭のてっぺんを示し、そこから頭上の広い空を表した字',
      memoParts: [{ text: '正面に立つ人の頭のてっぺんを示し、そこから頭上の広い空を表した字' }],
      stageLabels: ['原形', '古文字', '篆・隷', '漢字'],
      strokes: (function () {
        const kvg = Core.getKvgPaths('天');
        const widths = { w0: 3.0, w1: 3.9, w1b: 4.4, w2: 5.0 };
        return [
          // 0: 上の横 ↔ 頭上にひろがる大空（原形）→ 古文字 → 篆・隷の「一」→ 現代「天」上横
          Core.multiStroke(
            'main',
            [
              'M 8 16 Q 50 2 92 16',
              'M 24 14 Q 50 6 76 14',
              'M 20 18 Q 50 12 80 18',
              kvg[0]
            ],
            widths
          ),
          // 1: 下の横 ↔ 両腕を広げた人の頭と肩 → 古文字 → 篆・隷の「大」の横 → 現代「天」下横
          Core.multiSplitStroke(
            'main',
            [
              ['M 38 34 Q 50 10 62 34', 'M 62 34 Q 50 58 38 34'],
              ['M 10 46 Q 30 38 50 42', 'M 50 42 Q 70 38 90 46'],
              ['M 26 42 Q 38 40 50 41', 'M 50 41 Q 62 40 74 42'],
              ['M 23 47 L 50 45', 'M 50 45 L 76 43']
            ],
            [10, 19],
            widths
          ),
          // 2: 左払い ↔ 人の左脚 → 古文字 → 篆・隷の「大」の左脚 → 上横線から貫く現代「天」の左払い
          Core.multiStroke(
            'main',
            [
              'M 50 46 Q 44 70 20 84',
              'M 50 40 Q 30 54 8 74',
              'M 48 46 Q 40 66 18 84',
              kvg[2]
            ],
            widths
          ),
          // 3: 右払い ↔ 人の右脚 → 古文字 → 篆・隷の「大」の右脚 → 現代「天」の右払い
          Core.multiStroke(
            'main',
            [
              'M 50 46 Q 56 70 80 84',
              'M 50 40 Q 70 54 92 74',
              'M 50 46 Q 60 66 82 84',
              kvg[3]
            ],
            widths
          )
        ];
      })(),
      auxStrokes: [
        aux('M 50 44 Q 36 48 26 44', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.62 }),
        aux('M 50 44 Q 64 48 74 44', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.62 }),
        aux('M 12 88 L 88 88', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.5 })
      ],
      fills: [
        {
          d: 'M 8 16 Q 50 2 92 16 Q 88 40 72 46 Q 50 40 28 46 Q 12 40 8 16 Z',
          role: 'sky',
          opacity: 0.16
        },
        {
          d: 'M 38 34 Q 50 10 62 34 Q 50 58 38 34 Z',
          role: 'earth',
          opacity: 0.24
        }
      ]
    },
    {
      char: '日',
      grade: 1,
      gyo: 'は',
      sortKana: 'ひ',
      on: ['ニチ', 'ジツ'],
      kun: ['ひ', 'か'],
      category: '象形',
      memo: '空にかがやく太陽を、丸い輪と中の線でえがいた字',
      memoParts: [{ text: '空にかがやく太陽を、丸い輪と中の線でえがいた字' }],
      strokes: dayItem.strokes,
      auxStrokes: dayItem.auxStrokes,
      fills: dayItem.fills
    },
    {
      char: '木',
      grade: 1,
      gyo: 'か',
      sortKana: 'き',
      on: ['モク', 'ボク'],
      kun: ['き'],
      category: '象形',
      memo: '大地に根をはり、枝を左右に広げて立つ木の形をかたどった字',
      memoParts: [{ text: '大地に根をはり、枝を左右に広げて立つ木の形をかたどった字' }],
      strokes: treeItem.strokes,
      auxStrokes: treeItem.auxStrokes,
      fills: treeItem.fills
    },
    {
      char: '夕',
      grade: 1,
      gyo: 'や',
      sortKana: 'ゆう',
      on: ['セキ'],
      kun: ['ゆう'],
      category: '象形',
      memo: '夕暮れの空にかかる、細い三日月の形をかたどった字',
      memoParts: [{ text: '夕暮れの空にかかる、細い三日月の形をかたどった字' }],
      strokes: eveningItem.strokes,
      auxStrokes: eveningItem.auxStrokes,
      fills: eveningItem.fills
    },
    {
      char: '林',
      grade: 1,
      gyo: 'は',
      sortKana: 'はやし',
      on: ['リン'],
      kun: ['はやし'],
      category: '会意',
      memo: '二つの木を左右に並べて、木がたくさん集まる林を表す字',
      memoParts: [{ text: '二つの木を左右に並べて、木がたくさん集まる林を表す字' }],
      strokes: woodsParts.strokes,
      auxStrokes: woodsParts.auxStrokes,
      fills: woodsParts.fills
    }
  ];

  // 全収録字（複合字・仮名部品を含む）の最終段階を KanjiVG 公式現代字形へ統一
  items.forEach(function (item) {
    Core.withKvgModern(item, item.char);
  });

  Core.registerPart({ items: items });
})();
