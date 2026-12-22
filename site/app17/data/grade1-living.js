/* 漢字の成り立ち（app17）— 1年 人・身体・動物グループ（20字）
 * 分割パーツとして Core.registerPart で登録する。
 * 再利用プリミティブ（人・口・目・耳・手・足・子・女・立・力・王・貝・虫 ほか）と同じ
 * 0..100 空間の造形を共有し、s0（原形イラスト）⇄ s1（古代文字）⇄ s2（現代漢字）を往復モーフする。
 * 最終段階 s2 は KanjiVG 公式現代日本字形（Core.withKvgModern）へ統一。
 * 歴史的変形の大きい 立・足・女・子 は4段階（原形→古文字→篆・隷→漢字）で収録する。
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');
  const stroke = Core.stroke;
  const splitStroke = Core.splitStroke;
  const aux = Core.aux;
  const arcPath = Core.arcPath;
  const multiStroke = Core.multiStroke;

  // 円形の淡塗りを作る小さなヘルパー（放物線・円弧パス）
  function circleFill(cx, cy, r, role, opacity) {
    return { d: arcPath(cx, cy, r, 0, 360, 26) + ' Z', role: role, opacity: opacity };
  }

  // ------------------------------------------------------------
  // 再利用プリミティブ定義（すべて 0..100 フルキャンバス基準）
  // ------------------------------------------------------------

  // 人: 横向きに立つ人（2画）
  function makeHito() {
    return {
      strokes: [
        stroke('main',
          'M 56 8 Q 42 16 40 30 Q 42 46 46 60 Q 46 76 32 88',
          'M 58 10 Q 44 30 46 54 Q 48 74 36 88',
          'M 50 10 Q 40 48 16 86',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 58 10 Q 68 22 62 38 Q 58 52 68 68 Q 76 78 84 88',
          'M 48 34 Q 60 56 76 88',
          'M 50 10 Q 62 48 86 86',
          { w0: 3.0, w1: 4.0, w2: 5.0 })
      ],
      auxStrokes: [
        aux(arcPath(53, 16, 9.5, 0, 360, 22), 'main', { anchor: 'start', width: 2.4, delay: 0.01, count: 24 }),
        aux('M 49 14 L 49 17', 'main', { anchor: 'start', width: 1.8, delay: 0.04 }),
        aux('M 57 14 L 57 17', 'main', { anchor: 'start', width: 1.8, delay: 0.04 }),
        aux('M 50 20 Q 53 22 56 20', 'main', { anchor: 'start', width: 1.6, delay: 0.06 }),
        aux('M 40 44 Q 48 46 56 42', 'main', { anchor: 'start', width: 1.8, delay: 0.05 }),
        aux('M 34 88 L 28 88', 'main', { anchor: 'start', width: 2.0, delay: 0.07, opacity: 0.65 })
      ],
      fills: [
        circleFill(53, 16, 9.5, 'earth', 0.2),
        { d: 'M 46 24 Q 58 22 62 36 Q 62 50 68 62 Q 76 76 86 86 Q 76 90 66 80 Q 56 68 52 54 Q 44 44 42 34 Q 42 26 46 24 Z', role: 'sun', opacity: 0.14 }
      ]
    };
  }

  // 口: 開いた口とくちびる（3画）
  function makeKou() {
    return {
      strokes: [
        stroke('main',
          'M 28 34 Q 12 48 20 64 Q 26 74 34 66',
          'M 22 30 Q 19 55 25 76',
          'M 24 22 L 24 78',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        splitStroke('main',
          ['M 28 34 Q 38 24 50 29 Q 62 24 72 34', 'M 72 34 Q 88 48 80 64 Q 74 74 66 66'],
          ['M 22 30 Q 50 21 78 30', 'M 78 30 Q 81 55 75 76'],
          ['M 24 22 L 76 22', 'M 76 22 L 76 78'],
          [14, 15],
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 34 66 Q 50 86 66 66',
          'M 25 76 Q 50 83 75 76',
          'M 24 78 L 76 78',
          { w0: 2.9, w1: 3.9, w2: 4.9 })
      ],
      auxStrokes: [
        aux('M 37 34 L 36 44', 'main', { anchor: 'start', width: 1.9, delay: 0.03 }),
        aux('M 44 32 L 43 42', 'main', { anchor: 'start', width: 1.9, delay: 0.03 }),
        aux('M 56 32 L 57 42', 'main', { anchor: 'start', width: 1.9, delay: 0.05 }),
        aux('M 63 34 L 64 44', 'main', { anchor: 'start', width: 1.9, delay: 0.05 }),
        aux('M 38 62 Q 50 74 62 62', 'main', { anchor: 'start', width: 2.0, delay: 0.06 }),
        aux('M 33 50 Q 50 44 67 50', 'main', { anchor: 'start', width: 1.7, delay: 0.08, opacity: 0.6 }),
        aux('M 44 74 Q 50 80 56 74', 'main', { anchor: 'start', width: 1.8, delay: 0.1, opacity: 0.7 })
      ],
      fills: [
        { d: 'M 28 34 Q 50 18 72 34 Q 88 50 68 66 Q 50 86 32 66 Q 12 50 28 34 Z', role: 'sun', opacity: 0.18 },
        { d: 'M 34 50 Q 50 40 66 50 Q 58 68 50 70 Q 42 68 34 50 Z', role: 'main', opacity: 0.22 }
      ]
    };
  }

  // 目: まぶたと黒目・瞳（5画）
  function makeMoku() {
    return {
      strokes: [
        stroke('main',
          'M 32 28 Q 16 38 12 52 Q 16 68 34 76',
          'M 20 40 Q 8 50 20 60',
          'M 26 12 L 26 88',
          { w0: 3.1, w1: 4.1, w2: 5.1 }),
        splitStroke('main',
          ['M 32 28 Q 50 18 68 28', 'M 68 28 Q 84 38 88 52 Q 84 68 66 76'],
          ['M 20 40 Q 50 24 80 40', 'M 80 40 Q 88 60 74 80'],
          ['M 26 12 L 74 12', 'M 74 12 L 74 88'],
          [14, 15],
          { w0: 3.1, w1: 4.1, w2: 5.1 }),
        stroke('main',
          'M 36 52 Q 50 34 64 52',
          'M 38 50 Q 50 38 62 50',
          'M 26 38 L 74 38',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 36 52 Q 50 70 64 52',
          'M 38 50 Q 50 62 62 50',
          'M 26 62 L 74 62',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 34 76 Q 50 84 66 76',
          'M 20 60 Q 50 76 80 60',
          'M 26 88 L 74 88',
          { w0: 3.0, w1: 4.0, w2: 5.0 })
      ],
      auxStrokes: [
        aux(arcPath(50, 52, 5, 0, 360, 16), 'main', { anchor: 'start', width: 2.2, delay: 0.02, count: 18 }),
        aux('M 24 22 L 15 14', 'main', { anchor: 'start', width: 2.0, delay: 0.05 }),
        aux('M 34 19 L 30 9', 'main', { anchor: 'start', width: 2.0, delay: 0.06 }),
        aux('M 48 17 L 48 6', 'main', { anchor: 'start', width: 2.0, delay: 0.07 }),
        aux('M 62 19 L 66 9', 'main', { anchor: 'start', width: 2.0, delay: 0.06 }),
        aux('M 72 22 L 81 15', 'main', { anchor: 'start', width: 2.0, delay: 0.05 }),
        aux('M 44 46 Q 47 42 52 43', 'main', { anchor: 'start', width: 1.7, delay: 0.1, opacity: 0.7 })
      ],
      fills: [
        { d: 'M 36 52 Q 50 34 64 52 Q 50 70 36 52 Z', role: 'sky', opacity: 0.22 },
        circleFill(50, 52, 5.5, 'main', 0.3)
      ]
    };
  }

  // 耳: 耳たぶと耳の穴の輪郭（6画）— 正式筆順: 上横→左縦→中上横→中下横→下横→右縦
  function makeJi() {
    return {
      strokes: [
        stroke('main',
          'M 34 26 Q 54 10 76 28',
          'M 26 20 Q 54 6 82 24',
          'M 18 16 L 82 16',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 34 26 Q 18 48 26 72 Q 32 84 48 88',
          'M 26 20 Q 14 50 30 82',
          'M 24 16 L 24 84',
          { w0: 3.1, w1: 4.1, w2: 5.1 }),
        stroke('main',
          'M 42 40 Q 54 34 64 44',
          'M 36 40 Q 52 32 66 44',
          'M 24 38 L 76 38',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 42 60 Q 52 56 60 62',
          'M 36 62 Q 52 56 64 66',
          'M 24 58 L 76 58',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 30 80 Q 48 94 68 82',
          'M 30 82 Q 50 94 68 84',
          'M 14 84 L 88 84',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 72 28 Q 86 50 76 72 Q 72 84 64 88',
          'M 70 24 Q 80 50 72 72 Q 68 84 62 88',
          'M 76 16 L 76 84',
          { w0: 3.0, w1: 4.0, w2: 5.0 })
      ],
      auxStrokes: [
        aux('M 38 52 Q 46 44 54 52 Q 48 62 38 52', 'main', { anchor: 'start', width: 2.0, delay: 0.03 }),
        aux('M 28 70 Q 34 78 44 82', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.7 }),
        aux('M 56 26 Q 68 34 74 48', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.65 })
      ],
      fills: [
        { d: 'M 34 26 Q 54 10 76 28 Q 86 46 78 66 Q 70 84 52 90 Q 32 88 22 72 Q 14 48 34 26 Z', role: 'earth', opacity: 0.16 }
      ]
    };
  }

  // 手: 5本の指を広げた手（4画）
  function makeTe() {
    return {
      strokes: [
        stroke('main',
          'M 66 54 Q 42 44 24 28 Q 16 36 28 46 Q 44 58 60 64',
          'M 72 10 Q 52 20 30 22',
          'M 72 12 Q 54 18 32 22',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 40 50 Q 34 30 42 14 Q 50 12 50 32 L 52 50',
          'M 18 38 Q 50 22 82 38',
          'M 22 34 L 78 34',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 48 50 Q 52 26 60 10 Q 68 12 64 34 L 62 50',
          'M 10 62 Q 50 44 90 58',
          'M 12 55 L 88 55',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        splitStroke('main',
          ['M 42 50 Q 28 60 34 74 Q 42 86 52 90', 'M 52 90 L 52 96'],
          ['M 54 16 Q 60 52 50 86', 'M 50 86 Q 42 92 34 84'],
          ['M 50 14 L 50 82', 'M 50 82 Q 49 89 39 86'],
          [20, 9],
          { w0: 3.0, w1: 4.0, w2: 5.0 })
      ],
      auxStrokes: [
        aux('M 60 50 Q 68 30 74 18 Q 80 20 74 42 L 68 52', 'main', { anchor: 'start', width: 2.7, delay: 0.02 }),
        aux('M 68 52 Q 78 38 86 30 Q 90 34 82 46 L 74 56', 'main', { anchor: 'start', width: 2.5, delay: 0.04 }),
        aux('M 62 50 Q 78 56 74 72 Q 68 84 56 88', 'main', { anchor: 'start', width: 2.6, delay: 0.05 }),
        aux('M 44 64 Q 54 60 62 68', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.65 }),
        aux('M 38 76 Q 46 72 54 76', 'main', { anchor: 'start', width: 1.7, delay: 0.08, opacity: 0.55 }),
        aux('M 46 16 Q 50 12 54 16', 'main', { anchor: 'start', width: 1.6, delay: 0.08, opacity: 0.6 })
      ],
      fills: [
        { d: 'M 36 50 Q 48 40 66 50 Q 78 62 72 78 Q 60 90 42 86 Q 30 74 36 50 Z', role: 'earth', opacity: 0.15 }
      ]
    };
  }

  // 足: ひざから下と足の指・かかと（7画）
  function makeFoot() {
    return {
      strokes: [
        stroke('main',
          'M 34 8 Q 26 16 34 24',
          'M 30 10 Q 20 22 32 36',
          'M 28 12 L 28 34',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        splitStroke('main',
          ['M 34 8 Q 50 4 62 8', 'M 62 8 Q 72 16 66 24'],
          ['M 30 10 Q 50 2 70 10', 'M 70 10 Q 80 22 68 36'],
          ['M 28 12 L 72 12', 'M 72 12 L 72 34'],
          [14, 15],
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 34 24 Q 50 28 66 24',
          'M 32 36 Q 50 42 68 36',
          'M 28 34 L 72 34',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 52 26 Q 50 46 52 60',
          'M 50 38 Q 54 58 50 78',
          'M 50 34 L 50 76',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 52 60 Q 70 56 80 66',
          'M 50 62 Q 66 58 82 66',
          'M 50 54 L 74 54',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 36 66 Q 28 74 20 84',
          'M 42 52 Q 34 68 22 82',
          'M 28 56 L 28 84',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 16 86 Q 50 84 82 86',
          'M 18 86 Q 50 92 86 84',
          'M 14 84 Q 50 86 86 84',
          { w0: 2.9, w1: 3.9, w2: 4.9 })
      ],
      auxStrokes: [
        // ひざの丸みとすねの線
        aux('M 42 10 Q 50 6 58 10', 'main', { anchor: 'start', width: 2.0, delay: 0.02 }),
        aux('M 50 30 Q 48 46 50 58', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.65 }),
        // 足首の丸み
        aux(arcPath(52, 60, 4.5, 180, 360, 10), 'main', { anchor: 'start', width: 2.0, delay: 0.05 }),
        // 足の指の区切り
        aux('M 24 74 L 24 82', 'main', { anchor: 'start', width: 1.8, delay: 0.06 }),
        aux('M 32 73 L 32 82', 'main', { anchor: 'start', width: 1.8, delay: 0.07 }),
        aux('M 40 73 L 40 82', 'main', { anchor: 'start', width: 1.8, delay: 0.08 }),
        // かかとの丸みと地面
        aux('M 70 78 Q 76 78 82 82', 'main', { anchor: 'start', width: 1.9, delay: 0.06 }),
        aux('M 8 88 Q 50 92 92 88', 'main', { anchor: 'start', width: 1.7, delay: 0.1, opacity: 0.55 })
      ],
      fills: [
        { d: 'M 34 8 Q 50 2 66 10 Q 72 18 66 26 Q 58 32 58 44 Q 60 54 58 62 Q 76 60 82 74 Q 80 82 68 84 L 16 86 Q 12 78 24 76 Q 34 68 44 62 Q 46 48 42 36 Q 32 24 34 8 Z', role: 'earth', opacity: 0.16 }
      ]
    };
  }

  // 子: 両手を広げた赤ちゃん（3画）
  function makeKo() {
    return {
      strokes: [
        splitStroke('main',
          ['M 36 16 Q 42 8 50 8 Q 58 8 64 16', 'M 64 16 Q 72 30 58 38 Q 44 42 36 34 Q 30 26 36 16'],
          ['M 26 26 Q 50 6 74 24', 'M 74 24 Q 56 26 44 32'],
          ['M 26 16 L 70 16', 'M 70 16 Q 58 30 46 44'],
          [11, 18],
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        splitStroke('main',
          ['M 50 38 Q 48 60 46 72', 'M 46 72 Q 40 80 30 84'],
          ['M 52 28 Q 58 56 48 82', 'M 48 82 Q 42 88 36 82'],
          ['M 52 14 L 52 82', 'M 52 82 Q 51 89 41 86'],
          [20, 9],
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 18 54 Q 34 48 50 52 Q 66 48 82 54',
          'M 16 50 Q 50 44 84 50',
          'M 12 56 L 88 56',
          { w0: 2.9, w1: 3.9, w2: 4.9 })
      ],
      auxStrokes: [
        aux('M 50 68 Q 56 78 64 84', 'main', { anchor: 'start', width: 2.6, delay: 0.03 }),
        aux('M 38 84 Q 30 86 24 84', 'main', { anchor: 'start', width: 2.4, delay: 0.05 }),
        aux('M 44 30 Q 50 35 56 30', 'main', { anchor: 'start', width: 1.8, delay: 0.04 }),
        aux(arcPath(43, 22, 2.2, 0, 360, 10), 'main', { anchor: 'start', width: 2.0, delay: 0.05 }),
        aux(arcPath(57, 22, 2.2, 0, 360, 10), 'main', { anchor: 'start', width: 2.0, delay: 0.06 }),
        aux('M 50 8 Q 52 3 57 3', 'main', { anchor: 'start', width: 2.1, delay: 0.04 }),
        aux('M 30 48 Q 26 42 20 42', 'main', { anchor: 'start', width: 2.2, delay: 0.05 }),
        aux('M 70 48 Q 74 42 80 42', 'main', { anchor: 'start', width: 2.2, delay: 0.07 }),
        aux('M 44 62 Q 50 66 56 62', 'main', { anchor: 'start', width: 1.7, delay: 0.09, opacity: 0.6 })
      ],
      fills: [
        circleFill(50, 23, 14, 'earth', 0.18),
        { d: 'M 44 40 Q 52 36 58 42 Q 62 54 60 68 Q 72 74 82 62 L 84 68 Q 72 82 58 82 Q 46 86 34 82 Q 44 74 44 64 Q 38 50 44 40 Z', role: 'sun', opacity: 0.14 }
      ]
    };
  }

  // 女: ひざまずいて両手を重ねた人（3画）
  function makeOnna() {
    return {
      strokes: [
        splitStroke('main',
          ['M 56 12 Q 40 18 38 36', 'M 38 36 Q 44 58 62 78'],
          ['M 56 12 Q 42 20 36 40', 'M 36 40 Q 48 62 66 82'],
          ['M 48 12 Q 40 30 33 48', 'M 33 48 Q 46 68 70 86'],
          [11, 18],
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 64 30 Q 50 40 32 54',
          'M 66 28 Q 52 40 32 52',
          'M 66 12 Q 50 52 20 86',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 14 80 Q 50 72 86 82',
          'M 24 72 Q 52 66 82 72',
          'M 12 54 L 88 54',
          { w0: 2.9, w1: 3.9, w2: 4.9 })
      ],
      auxStrokes: [
        aux(arcPath(53, 15, 9, 0, 360, 20), 'main', { anchor: 'start', width: 2.3, delay: 0.01, count: 22 }),
        aux('M 48 8 Q 52 3 58 5', 'main', { anchor: 'start', width: 2.0, delay: 0.04 }),
        aux('M 49 15 L 49 17', 'main', { anchor: 'start', width: 1.7, delay: 0.05 }),
        aux('M 57 15 L 57 17', 'main', { anchor: 'start', width: 1.7, delay: 0.06 }),
        aux('M 50 20 Q 53 22 56 20', 'main', { anchor: 'start', width: 1.6, delay: 0.07 }),
        aux('M 48 42 Q 42 50 36 56', 'main', { anchor: 'start', width: 2.0, delay: 0.05 }),
        aux('M 44 62 Q 52 70 62 78', 'main', { anchor: 'start', width: 1.8, delay: 0.07, opacity: 0.65 })
      ],
      fills: [
        circleFill(53, 15, 9, 'earth', 0.2),
        { d: 'M 54 22 Q 64 30 58 46 Q 48 54 46 64 Q 58 74 68 84 Q 50 92 16 80 Q 34 72 36 56 Q 36 36 54 22 Z', role: 'sun', opacity: 0.15 }
      ]
    };
  }

  // 立: 地面の上に両足で立つ人（5画）
  function makeRitsu() {
    return {
      strokes: [
        stroke('main',
          'M 42 14 Q 50 4 58 14 Q 50 24 42 14',
          'M 46 8 Q 52 12 54 22',
          'M 48 9 Q 51 15 54 22',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 16 34 Q 32 28 50 34 Q 68 28 84 34',
          'M 18 30 Q 50 24 82 30',
          'M 20 30 L 80 30',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 44 40 Q 34 56 26 74',
          'M 40 40 Q 38 58 36 74',
          'M 42 38 Q 36 52 28 66',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 56 40 Q 66 56 74 74',
          'M 60 40 Q 62 58 64 74',
          'M 58 38 Q 64 52 72 66',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 8 84 Q 50 88 92 84',
          'M 14 84 Q 50 90 86 84',
          'M 12 84 L 88 84',
          { w0: 2.9, w1: 3.9, w2: 4.9 })
      ],
      auxStrokes: [
        aux('M 46 14 L 46 16', 'main', { anchor: 'start', width: 1.8, delay: 0.04 }),
        aux('M 54 14 L 54 16', 'main', { anchor: 'start', width: 1.8, delay: 0.04 }),
        aux('M 47 19 Q 50 22 53 19', 'main', { anchor: 'start', width: 1.7, delay: 0.06 }),
        aux('M 50 24 L 50 30', 'main', { anchor: 'start', width: 2.2, delay: 0.03 }),
        aux('M 50 34 L 50 42', 'main', { anchor: 'start', width: 2.4, delay: 0.04 }),
        aux('M 50 46 Q 44 56 40 66', 'main', { anchor: 'start', width: 1.9, delay: 0.05 }),
        aux('M 50 46 Q 56 56 60 66', 'main', { anchor: 'start', width: 1.9, delay: 0.06 }),
        aux('M 20 76 Q 24 78 30 76', 'main', { anchor: 'start', width: 2.2, delay: 0.07 }),
        aux('M 70 76 Q 76 78 80 76', 'main', { anchor: 'start', width: 2.2, delay: 0.08 }),
        aux('M 14 88 L 10 85', 'main', { anchor: 'start', width: 1.7, delay: 0.1, opacity: 0.55 }),
        aux('M 30 88 L 28 84', 'main', { anchor: 'start', width: 1.7, delay: 0.1, opacity: 0.55 }),
        aux('M 72 88 L 76 84', 'main', { anchor: 'start', width: 1.7, delay: 0.1, opacity: 0.55 })
      ],
      fills: [
        circleFill(50, 14, 8, 'earth', 0.2),
        { d: 'M 44 28 Q 50 24 56 28 Q 64 40 74 66 L 80 76 L 62 76 Q 54 56 50 44 Q 46 56 38 76 L 20 76 Q 30 56 38 38 Z', role: 'sun', opacity: 0.14 },
        { d: 'M 6 84 L 94 84 L 94 88 L 6 88 Z', role: 'mountain', opacity: 0.14 }
      ]
    };
  }

  // 力: 田を耕すすきの農具（2画）
  function makeChikara() {
    return {
      strokes: [
        splitStroke('main',
          ['M 18 30 Q 50 18 80 34', 'M 80 34 Q 78 68 48 86 Q 38 91 28 84'],
          ['M 26 30 Q 50 20 76 32', 'M 76 32 Q 76 66 56 88 Q 48 94 40 88'],
          ['M 30 30 L 72 30', 'M 72 30 Q 70 62 56 84 Q 50 90 42 84'],
          [12, 17],
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 66 8 Q 50 48 14 86',
          'M 56 10 Q 44 52 14 88',
          'M 54 16 Q 46 58 18 88',
          { w0: 3.1, w1: 4.1, w2: 5.1 })
      ],
      auxStrokes: [
        // 刃の切れ味を表す細い並行線
        aux('M 72 42 Q 68 64 46 80', 'main', { anchor: 'start', width: 2.0, delay: 0.03, opacity: 0.75 }),
        // 柄の握り線
        aux('M 56 20 L 50 34', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.7 }),
        aux('M 48 34 L 42 48', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.7 }),
        // 土を掘り返した畝と土くれ
        aux('M 8 88 Q 28 80 48 88', 'main', { anchor: 'start', width: 1.9, delay: 0.05, opacity: 0.7 }),
        aux('M 26 92 Q 46 86 66 92', 'main', { anchor: 'start', width: 1.8, delay: 0.07, opacity: 0.6 }),
        aux(arcPath(20, 76, 2.4, 0, 360, 8), 'main', { anchor: 'start', width: 1.7, delay: 0.08, opacity: 0.65 }),
        aux(arcPath(76, 84, 2.2, 0, 360, 8), 'main', { anchor: 'start', width: 1.7, delay: 0.09, opacity: 0.6 })
      ],
      fills: [
        { d: 'M 18 30 Q 50 18 80 34 Q 78 68 48 86 Q 38 91 28 84 Q 58 70 62 48 Q 50 38 18 30 Z', role: 'gold', opacity: 0.22 },
        { d: 'M 8 88 Q 28 80 48 88 Q 28 94 8 88 Z', role: 'earth', opacity: 0.2 }
      ]
    };
  }

  // 王: 刃を下に向けた大きなまさかり（4画）— 正式筆順: 上横→中央縦→中横→下横
  function makeKing() {
    return {
      strokes: [
        stroke('main',
          'M 30 14 Q 50 8 70 14',
          'M 30 16 Q 50 10 70 16',
          'M 20 18 L 80 18',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 50 10 L 50 86',
          'M 50 14 Q 51 50 50 84',
          'M 50 18 L 50 84',
          { w0: 3.4, w1: 4.2, w2: 5.2 }),
        stroke('main',
          'M 20 40 Q 50 34 80 40',
          'M 22 42 Q 50 36 78 42',
          'M 26 48 L 74 48',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 8 76 C 18 96 36 100 50 100 C 64 100 82 96 92 76',
          'M 10 76 Q 50 94 90 76',
          'M 12 84 L 88 84',
          { w0: 3.2, w1: 4.2, w2: 5.2 })
      ],
      auxStrokes: [
        // 斧の刃（頭部）の左右の輪郭
        aux('M 20 40 L 8 76', 'main', { anchor: 'start', width: 2.8, delay: 0.02 }),
        aux('M 80 40 L 92 76', 'main', { anchor: 'start', width: 2.8, delay: 0.02 }),
        // 柄の木目
        aux('M 46 24 L 46 82', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.55 }),
        aux('M 54 24 L 54 82', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.55 }),
        // 柄と刃を結ぶ縛り紐
        aux('M 22 48 Q 50 55 78 48', 'main', { anchor: 'start', width: 2.0, delay: 0.05, opacity: 0.75 }),
        aux('M 24 56 Q 50 63 76 56', 'main', { anchor: 'start', width: 1.9, delay: 0.07, opacity: 0.7 }),
        // 刃先のきらめき
        aux('M 38 86 Q 50 92 62 86', 'main', { anchor: 'start', width: 1.8, delay: 0.09, opacity: 0.6 })
      ],
      fills: [
        { d: 'M 20 40 L 80 40 L 92 76 C 82 96 64 100 50 100 C 36 100 18 96 8 76 Z', role: 'gold', opacity: 0.2 },
        { d: 'M 45 14 L 55 14 L 55 86 L 45 86 Z', role: 'earth', opacity: 0.14 }
      ]
    };
  }

  // 貝: 二枚貝（タカラガイ）の割れ目と模様（7画）
  function makeShell() {
    return {
      strokes: [
        stroke('main',
          'M 40 8 Q 20 24 22 54 Q 24 74 36 82',
          'M 36 10 Q 24 36 32 64',
          'M 28 10 L 28 62',
          { w0: 3.1, w1: 4.1, w2: 5.1 }),
        splitStroke('main',
          ['M 40 8 Q 50 4 60 8', 'M 60 8 Q 80 24 78 54 Q 76 74 64 82'],
          ['M 36 10 Q 50 4 64 10', 'M 64 10 Q 78 36 68 64'],
          ['M 28 10 L 72 10', 'M 72 10 L 72 62'],
          [14, 15],
          { w0: 3.1, w1: 4.1, w2: 5.1 }),
        stroke('main',
          'M 34 32 Q 50 42 66 32',
          'M 32 27 Q 50 24 68 27',
          'M 28 27 L 72 27',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 32 56 Q 50 68 68 56',
          'M 31 45 Q 50 42 69 45',
          'M 28 44 L 72 44',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 36 82 Q 50 90 64 82',
          'M 32 64 Q 50 70 68 64',
          'M 28 62 L 72 62',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 38 84 Q 30 88 22 92',
          'M 46 68 Q 42 80 30 88',
          'M 42 64 Q 34 80 14 90',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 62 84 Q 70 88 78 92',
          'M 54 68 Q 58 80 70 88',
          'M 58 64 Q 66 80 86 90',
          { w0: 2.9, w1: 3.9, w2: 4.9 })
      ],
      auxStrokes: [
        // 貝の割れ目（縦のスリット）
        aux('M 48 18 Q 45 46 48 76', 'main', { anchor: 'start', width: 2.2, delay: 0.02 }),
        aux('M 52 18 Q 55 46 52 76', 'main', { anchor: 'start', width: 2.2, delay: 0.02 }),
        // 割れ目に並ぶ歯のような模様
        aux('M 44 28 L 56 28', 'main', { anchor: 'start', width: 1.7, delay: 0.04 }),
        aux('M 43 38 L 57 38', 'main', { anchor: 'start', width: 1.7, delay: 0.05 }),
        aux('M 43 48 L 57 48', 'main', { anchor: 'start', width: 1.7, delay: 0.06 }),
        aux('M 44 58 L 56 58', 'main', { anchor: 'start', width: 1.7, delay: 0.07 }),
        aux('M 45 68 L 55 68', 'main', { anchor: 'start', width: 1.7, delay: 0.08 }),
        // 貝殻のつや
        aux('M 32 22 Q 28 34 31 46', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.6 }),
        aux('M 68 24 Q 72 36 69 48', 'main', { anchor: 'start', width: 1.8, delay: 0.07, opacity: 0.55 })
      ],
      fills: [
        { d: 'M 40 8 Q 60 4 72 12 Q 82 30 78 54 Q 74 76 58 88 Q 46 92 32 86 Q 20 72 22 54 Q 22 24 40 8 Z', role: 'gold', opacity: 0.22 },
        { d: 'M 48 20 Q 45 46 48 76 Q 51 46 48 20 Z', role: 'main', opacity: 0.16 }
      ]
    };
  }

  // 虫: 三角の頭のマムシがとぐろを巻く形（6画）
  function makeBug() {
    return {
      strokes: [
        stroke('main',
          'M 50 10 Q 36 14 26 24',
          'M 50 10 Q 38 16 30 26',
          'M 28 22 L 28 46',
          { w0: 3.1, w1: 4.1, w2: 5.1 }),
        splitStroke('main',
          ['M 50 10 Q 64 14 74 24', 'M 74 24 Q 78 40 64 54'],
          ['M 50 10 Q 62 16 70 26', 'M 70 26 Q 76 44 64 58'],
          ['M 28 22 L 72 22', 'M 72 22 L 72 46'],
          [12, 17],
          { w0: 3.1, w1: 4.1, w2: 5.1 }),
        stroke('main',
          'M 26 24 Q 50 36 74 24',
          'M 30 26 Q 50 34 70 26',
          'M 28 46 L 72 46',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 50 32 Q 40 54 48 70',
          'M 50 32 Q 44 54 52 72',
          'M 50 10 L 50 82',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 18 76 Q 46 90 80 76',
          'M 22 78 Q 50 86 74 74',
          'M 20 80 Q 50 78 82 68',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 72 58 Q 86 62 88 84',
          'M 70 60 Q 80 66 82 84',
          'M 78 76 Q 82 82 85 90',
          { w0: 2.9, w1: 3.9, w2: 4.9 })
      ],
      auxStrokes: [
        // 三角の頭の目（縦長の瞳）
        aux(arcPath(41, 20, 3, 0, 360, 10), 'main', { anchor: 'start', width: 2.0, delay: 0.03 }),
        aux(arcPath(59, 20, 3, 0, 360, 10), 'main', { anchor: 'start', width: 2.0, delay: 0.04 }),
        aux('M 41 18 L 41 22', 'main', { anchor: 'start', width: 1.8, delay: 0.06 }),
        aux('M 59 18 L 59 22', 'main', { anchor: 'start', width: 1.8, delay: 0.06 }),
        // 牙と舌先
        aux('M 43 27 L 41 34', 'main', { anchor: 'start', width: 1.9, delay: 0.05 }),
        aux('M 57 27 L 59 34', 'main', { anchor: 'start', width: 1.9, delay: 0.07 }),
        aux('M 50 34 L 50 42 L 46 46', 'main', { anchor: 'start', width: 1.7, delay: 0.08, opacity: 0.75 }),
        aux('M 50 42 L 54 46', 'main', { anchor: 'start', width: 1.7, delay: 0.08, opacity: 0.75 }),
        // 胴のうろこ模様
        aux('M 36 54 Q 42 60 48 54', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.6 }),
        aux('M 34 64 Q 40 70 46 64', 'main', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.6 }),
        aux('M 54 58 Q 60 64 66 58', 'main', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.6 }),
        // 地面の影
        aux('M 12 86 Q 50 94 88 84', 'main', { anchor: 'start', width: 1.7, delay: 0.1, opacity: 0.5 })
      ],
      fills: [
        { d: 'M 50 10 L 26 24 Q 50 36 74 24 Z', role: 'foliage', opacity: 0.22 },
        { d: 'M 24 74 Q 48 86 76 74 Q 86 92 48 94 Q 14 92 24 74 Z', role: 'foliage', opacity: 0.16 }
      ]
    };
  }

  // 小: 三つの小さなつぶ（砂つぶ・しずく）（3画）
  function makeSho() {
    return {
      strokes: [
        splitStroke('main',
          ['M 50 18 Q 42 38 46 56', 'M 46 56 Q 52 64 58 54'],
          ['M 50 34 L 50 44', 'M 50 44 L 50 52'],
          ['M 50 10 L 50 82', 'M 50 82 Q 49 90 39 86'],
          [20, 9],
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 30 40 Q 22 54 18 70',
          'M 34 44 L 26 62',
          'M 31 30 Q 29 44 22 58',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 70 40 Q 78 54 82 70',
          'M 66 44 L 74 62',
          'M 68 30 Q 72 44 80 58',
          { w0: 2.9, w1: 3.9, w2: 4.9 })
      ],
      auxStrokes: [
        // まわりに散る小さな粒
        aux(arcPath(18, 26, 2.4, 0, 360, 8), 'main', { anchor: 'start', width: 1.9, delay: 0.04, opacity: 0.8 }),
        aux(arcPath(84, 28, 2.2, 0, 360, 8), 'main', { anchor: 'start', width: 1.9, delay: 0.05, opacity: 0.8 }),
        aux(arcPath(20, 80, 2.2, 0, 360, 8), 'main', { anchor: 'start', width: 1.8, delay: 0.07, opacity: 0.7 }),
        aux(arcPath(82, 82, 2.4, 0, 360, 8), 'main', { anchor: 'start', width: 1.8, delay: 0.08, opacity: 0.7 }),
        aux('M 48 34 Q 51 38 54 34', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.7 }),
        aux('M 28 52 Q 30 56 33 52', 'main', { anchor: 'start', width: 1.5, delay: 0.08, opacity: 0.65 }),
        aux('M 67 52 Q 70 56 72 52', 'main', { anchor: 'start', width: 1.5, delay: 0.09, opacity: 0.65 })
      ],
      fills: [
        { d: 'M 50 18 Q 40 38 46 56 Q 52 66 58 54 Q 62 38 50 18 Z', role: 'water', opacity: 0.2 },
        circleFill(30, 54, 7, 'water', 0.18),
        circleFill(70, 54, 7, 'water', 0.18)
      ]
    };
  }

  // 大: 両手両足を大きく広げて立つ人（3画）
  function makeDai() {
    return {
      strokes: [
        stroke('main',
          'M 10 36 Q 30 30 50 36 Q 70 30 90 36',
          'M 14 32 Q 50 24 86 32',
          'M 14 40 L 86 40',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 50 10 Q 42 28 44 52 Q 40 74 18 88',
          'M 50 10 Q 52 34 40 58 Q 32 74 14 86',
          'M 50 14 Q 44 56 16 88',
          { w0: 3.1, w1: 4.1, w2: 5.1 }),
        stroke('main',
          'M 50 10 Q 58 28 56 52 Q 60 74 82 88',
          'M 50 10 Q 48 34 60 58 Q 68 74 86 86',
          'M 50 14 Q 58 56 86 88',
          { w0: 3.1, w1: 4.1, w2: 5.1 })
      ],
      auxStrokes: [
        aux(arcPath(50, 14, 9, 0, 360, 20), 'main', { anchor: 'start', width: 2.4, delay: 0.01, count: 22 }),
        aux('M 46 12 L 46 15', 'main', { anchor: 'start', width: 1.8, delay: 0.04 }),
        aux('M 54 12 L 54 15', 'main', { anchor: 'start', width: 1.8, delay: 0.04 }),
        aux('M 46 18 Q 50 22 54 18', 'main', { anchor: 'start', width: 1.7, delay: 0.06 }),
        aux(arcPath(12, 36, 4, 0, 360, 10), 'main', { anchor: 'start', width: 2.2, delay: 0.03 }),
        aux(arcPath(88, 36, 4, 0, 360, 10), 'main', { anchor: 'start', width: 2.2, delay: 0.03 }),
        aux('M 50 26 L 50 46', 'main', { anchor: 'start', width: 2.2, delay: 0.04, opacity: 0.8 }),
        aux('M 24 88 L 16 89', 'main', { anchor: 'start', width: 2.2, delay: 0.07 }),
        aux('M 76 88 L 84 89', 'main', { anchor: 'start', width: 2.2, delay: 0.07 })
      ],
      fills: [
        circleFill(50, 14, 9, 'earth', 0.2),
        { d: 'M 42 28 Q 50 24 58 28 Q 66 44 64 56 Q 70 72 84 86 L 70 86 Q 58 74 54 60 L 46 60 Q 42 74 30 86 L 16 86 Q 32 70 36 56 Q 34 44 42 28 Z', role: 'sun', opacity: 0.14 }
      ]
    };
  }

  // 入: 三角の屋根・入り口の中へ入る形（2画）
  function makeIru() {
    return {
      strokes: [
        stroke('main',
          'M 50 8 Q 30 22 10 46 Q 16 48 20 46',
          'M 50 12 Q 34 44 22 86',
          'M 48 14 Q 34 32 16 54',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 50 8 Q 70 24 90 46 Q 82 50 76 48',
          'M 50 12 Q 64 46 80 88',
          'M 42 28 Q 60 54 86 86',
          { w0: 3.0, w1: 4.0, w2: 5.0 })
      ],
      auxStrokes: [
        // 幕舎の入り口（アーチ）と垂れ幕
        aux('M 38 78 L 38 46 Q 50 32 62 46 L 62 78', 'main', { anchor: 'start', width: 2.4, delay: 0.02 }),
        aux('M 30 78 L 70 78', 'main', { anchor: 'start', width: 2.0, delay: 0.04 }),
        // 中へ入っていく人の頭とからだ
        aux(arcPath(50, 54, 4.5, 0, 360, 12), 'main', { anchor: 'start', width: 2.1, delay: 0.05 }),
        aux('M 50 59 L 50 72', 'main', { anchor: 'start', width: 2.1, delay: 0.06 }),
        aux('M 50 64 L 43 70', 'main', { anchor: 'start', width: 1.9, delay: 0.07 }),
        aux('M 50 64 L 57 70', 'main', { anchor: 'start', width: 1.9, delay: 0.07 }),
        // 屋根のひさしと地面
        aux('M 18 44 L 24 52', 'main', { anchor: 'start', width: 1.9, delay: 0.06, opacity: 0.75 }),
        aux('M 82 44 L 76 52', 'main', { anchor: 'start', width: 1.9, delay: 0.06, opacity: 0.75 }),
        aux('M 6 88 Q 50 90 94 88', 'main', { anchor: 'start', width: 1.7, delay: 0.1, opacity: 0.5 })
      ],
      fills: [
        { d: 'M 50 8 Q 30 22 10 46 L 90 46 Q 70 24 50 8 Z', role: 'sun', opacity: 0.15 },
        { d: 'M 38 78 L 38 46 Q 50 32 62 46 L 62 78 Z', role: 'main', opacity: 0.16 }
      ]
    };
  }

  // 犬: 耳と巻いたしっぽを立てて走る犬（4画）
  function makeInu() {
    return {
      strokes: [
        stroke('main',
          'M 22 34 Q 46 26 70 38',
          'M 14 34 Q 26 24 40 32 Q 56 30 74 42',
          'M 18 44 L 82 44',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 36 40 Q 32 62 20 82',
          'M 42 34 Q 38 58 32 86',
          'M 50 14 Q 44 56 16 88',
          { w0: 3.1, w1: 4.1, w2: 5.1 }),
        stroke('main',
          'M 62 44 Q 72 64 84 80',
          'M 66 40 Q 70 62 82 86',
          'M 50 14 Q 58 56 86 88',
          { w0: 3.1, w1: 4.1, w2: 5.1 }),
        stroke('main',
          'M 68 14 Q 84 18 80 36',
          'M 66 16 Q 80 22 78 36',
          'M 68 16 L 78 30',
          { w0: 3.0, w1: 4.0, w2: 5.0 })
      ],
      auxStrokes: [
        // 耳・目・鼻・口
        aux('M 32 30 L 26 15 L 40 26', 'main', { anchor: 'start', width: 2.3, delay: 0.02 }),
        aux(arcPath(28, 31, 2.2, 0, 360, 10), 'main', { anchor: 'start', width: 2.0, delay: 0.04 }),
        aux(arcPath(16, 36, 2.6, 0, 360, 10), 'main', { anchor: 'start', width: 2.2, delay: 0.04 }),
        aux('M 22 42 Q 27 46 32 42', 'main', { anchor: 'start', width: 1.9, delay: 0.05 }),
        // 反対側の前足と後ろ足
        aux('M 30 50 Q 26 66 32 78', 'main', { anchor: 'start', width: 2.3, delay: 0.05 }),
        aux('M 56 50 Q 58 66 70 76', 'main', { anchor: 'start', width: 2.3, delay: 0.06 }),
        // しっぽの毛束と首輪
        aux('M 78 24 Q 82 20 84 24', 'main', { anchor: 'start', width: 1.8, delay: 0.07 }),
        aux('M 38 36 Q 42 42 38 48', 'main', { anchor: 'start', width: 2.0, delay: 0.06, opacity: 0.75 }),
        // 走る犬の足もと
        aux('M 12 88 Q 50 92 90 86', 'main', { anchor: 'start', width: 1.7, delay: 0.1, opacity: 0.5 })
      ],
      fills: [
        { d: 'M 20 34 Q 46 22 72 38 Q 86 52 82 70 Q 60 78 44 68 Q 26 62 20 34 Z', role: 'earth', opacity: 0.17 }
      ]
    };
  }

  // 田: あぜ道のある田んぼ（5画）— 正式筆順: 左縦→横折→中縦→中横→底横
  function makeTa() {
    return {
      strokes: [
        stroke('main',
          'M 32 22 Q 24 50 14 80',
          'M 28 24 Q 20 50 28 76',
          'M 22 22 L 22 78',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        splitStroke('main',
          ['M 32 22 Q 50 18 68 22', 'M 68 22 Q 76 50 86 80'],
          ['M 28 24 Q 50 16 72 24', 'M 72 24 Q 80 50 72 76'],
          ['M 22 22 L 78 22', 'M 78 22 L 78 78'],
          [14, 15],
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 50 20 L 50 80',
          'M 50 18 Q 48 50 50 78',
          'M 50 22 L 50 78',
          { w0: 3.0, w1: 4.0, w2: 5.0 }),
        stroke('main',
          'M 22 48 Q 50 44 80 48',
          'M 24 50 Q 50 46 76 50',
          'M 22 50 L 78 50',
          { w0: 2.9, w1: 3.9, w2: 4.9 }),
        stroke('main',
          'M 14 80 Q 50 84 86 80',
          'M 28 76 Q 50 82 72 76',
          'M 22 78 L 78 78',
          { w0: 3.0, w1: 4.0, w2: 5.0 })
      ],
      auxStrokes: [
        // あぜ道の線と水のきらめき
        aux('M 30 36 Q 50 32 70 36', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.7 }),
        aux('M 26 64 Q 50 60 74 64', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.7 }),
        aux('M 36 58 Q 40 56 44 58', 'main', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.6 }),
        aux('M 56 72 Q 60 70 64 72', 'main', { anchor: 'start', width: 1.6, delay: 0.08, opacity: 0.6 }),
        // 田に生えた若い苗
        aux('M 32 34 L 30 26', 'main', { anchor: 'start', width: 1.9, delay: 0.05 }),
        aux('M 62 30 L 64 22', 'main', { anchor: 'start', width: 1.9, delay: 0.06 }),
        aux('M 36 66 L 34 58', 'main', { anchor: 'start', width: 1.9, delay: 0.07 }),
        aux('M 66 68 L 68 60', 'main', { anchor: 'start', width: 1.9, delay: 0.08 })
      ],
      fills: [
        { d: 'M 32 22 Q 50 18 68 22 Q 76 50 86 80 Q 50 84 14 80 Q 24 50 32 22 Z', role: 'water', opacity: 0.16 }
      ]
    };
  }

  // ------------------------------------------------------------
  // 再利用プリミティブの登録
  // ------------------------------------------------------------
  const primitives = {
    人: makeHito(),
    口: makeKou(),
    目: makeMoku(),
    耳: makeJi(),
    手: makeTe(),
    足: makeFoot(),
    子: makeKo(),
    女: makeOnna(),
    立: makeRitsu(),
    力: makeChikara(),
    王: makeKing(),
    貝: makeShell(),
    虫: makeBug(),
    小: makeSho(),
    大: makeDai(),
    入: makeIru(),
    犬: makeInu(),
    田: makeTa()
  };

  // 全18プリミティブの最終段階（s2）を KanjiVG 公式現代日本字形へ統一
  // （他ファイルの3段階複合字から instantiatePrimitive で参照されるため、プリミティブは標準3段階のまま）
  Object.keys(primitives).forEach(function (key) {
    Core.withKvgModern(primitives[key], key);
  });

  // ------------------------------------------------------------
  // 4段階モーフィング造形（立・足・女・子）
  // stages: [0]=原形イラスト / [1]=古文字(甲骨・金文) / [2]=篆・隷 / [3]=漢字(KanjiVG)
  // ------------------------------------------------------------
  function makeRitsuItem() {
    const base = primitives['立'];
    const kvg = Core.getKvgStrokes('立');
    return {
      strokes: [
        // 1画目（点）: 頭 → 小さな点 → 亠の点 → KanjiVG
        multiStroke('main', [
          'M 42 14 Q 50 4 58 14 Q 50 24 42 14',
          'M 48 8 L 50 24',
          'M 47 13 Q 49 19 50 28',
          kvg[0]
        ], { widths: [3.0, 3.7, 4.3, 5.0] }),
        // 2画目（横）: 広げた腕 → 大の腕 → 亠の横 → KanjiVG
        multiStroke('main', [
          'M 16 34 Q 32 28 50 34 Q 68 28 84 34',
          'M 14 36 Q 50 26 86 36',
          'M 22 32 Q 50 28 78 30',
          kvg[1]
        ], { widths: [2.9, 3.6, 4.2, 4.9] }),
        // 3画目（左脚）: 外開き / → 外開きの左脚 → 内向きに立ち上がる \ → KanjiVG
        multiStroke('main', [
          'M 44 40 Q 34 56 26 74',
          'M 48 38 Q 36 58 22 82',
          'M 36 44 Q 35 60 37 74',
          kvg[2]
        ], { widths: [3.0, 3.7, 4.3, 5.0] }),
        // 4画目（右脚）: 外開き \ → 外開きの右脚 → 内向きにすぼまる / → KanjiVG
        multiStroke('main', [
          'M 56 40 Q 66 56 74 74',
          'M 52 38 Q 64 58 78 82',
          'M 64 42 Q 62 60 60 76',
          kvg[3]
        ], { widths: [3.0, 3.7, 4.3, 5.0] }),
        // 5画目（地面）: 地面 → 一 → 底横 → KanjiVG
        multiStroke('main', [
          'M 8 84 Q 50 88 92 84',
          'M 12 86 L 88 84',
          'M 14 82 L 87 81',
          kvg[4]
        ], { widths: [2.9, 3.6, 4.2, 4.9] })
      ],
      auxStrokes: base.auxStrokes,
      fills: base.fills
    };
  }

  function makeFootItem() {
    const base = primitives['足'];
    const kvg = Core.getKvgStrokes('足');
    return {
      strokes: [
        // 1画目（口の左縦）
        multiStroke('main', [
          'M 34 8 Q 26 16 34 24',
          'M 28 12 Q 22 26 31 40',
          'M 26 14 L 26 40',
          kvg[0]
        ], { widths: [3.0, 3.7, 4.3, 5.0] }),
        // 2画目（口の横折）
        multiStroke('main', [
          'M 34 8 Q 50 4 62 8 Q 72 16 66 24',
          'M 28 12 Q 50 2 72 16 Q 76 28 64 38',
          'M 26 14 L 70 14 L 70 40',
          kvg[1]
        ], { widths: [3.0, 3.7, 4.3, 5.0] }),
        // 3画目（口の底横）
        multiStroke('main', [
          'M 34 24 Q 50 28 66 24',
          'M 31 40 Q 50 48 66 40',
          'M 26 40 L 70 40',
          kvg[2]
        ], { widths: [2.9, 3.6, 4.2, 4.9] }),
        // 4画目（止の縦）
        multiStroke('main', [
          'M 52 26 Q 50 46 52 60',
          'M 50 40 Q 50 56 50 74',
          'M 48 38 L 48 76',
          kvg[3]
        ], { widths: [3.0, 3.7, 4.3, 5.0] }),
        // 5画目（止の右横）
        multiStroke('main', [
          'M 52 60 Q 70 56 80 66',
          'M 50 58 Q 62 54 76 60',
          'M 50 55 L 72 54',
          kvg[4]
        ], { widths: [2.9, 3.6, 4.2, 4.9] }),
        // 6画目（止の左払い）
        multiStroke('main', [
          'M 36 66 Q 28 74 20 84',
          'M 34 52 Q 26 66 18 84',
          'M 36 48 L 24 84',
          kvg[5]
        ], { widths: [2.9, 3.6, 4.2, 4.9] }),
        // 7画目（止の右払い・底）
        multiStroke('main', [
          'M 16 86 Q 50 84 82 86',
          'M 26 74 Q 56 82 84 86',
          'M 24 82 L 86 86',
          kvg[6]
        ], { widths: [2.9, 3.6, 4.2, 4.9] })
      ],
      auxStrokes: base.auxStrokes,
      fills: base.fills
    };
  }

  function makeOnnaItem() {
    const base = primitives['女'];
    const kvg = Core.getKvgStrokes('女');
    return {
      strokes: [
        // 1画目（く→曲線）: ひざまずく人 → 甲骨の曲線 → 左の「く」＋右への払い → KanjiVG
        multiStroke('main', [
          'M 56 12 Q 40 18 38 36 Q 44 58 62 78',
          'M 50 10 Q 40 16 38 30 Q 40 56 58 74 Q 64 80 72 86',
          'M 49 16 Q 42 34 32 52 Q 44 56 56 66 Q 64 74 72 82',
          kvg[0]
        ], { widths: [3.0, 3.7, 4.3, 5.0] }),
        // 2画目（右からの曲線）: 重ねた腕 → 交差する腕 → 交差する曲線 → KanjiVG
        multiStroke('main', [
          'M 64 30 Q 50 40 32 54',
          'M 62 24 Q 56 44 42 62 Q 34 74 24 84',
          'M 66 34 Q 64 48 54 62 Q 42 76 26 84',
          kvg[1]
        ], { widths: [3.0, 3.7, 4.3, 5.0] }),
        // 3画目（横線）: 腰の腕 → 交差した腕 → 横に広がる腕 → KanjiVG
        multiStroke('main', [
          'M 14 80 Q 50 72 86 82',
          'M 18 50 Q 50 42 84 52',
          'M 12 44 Q 50 54 88 44',
          kvg[2]
        ], { widths: [2.9, 3.6, 4.2, 4.9] })
      ],
      auxStrokes: base.auxStrokes,
      fills: base.fills
    };
  }

  function makeKoItem() {
    const base = primitives['子'];
    const kvg = Core.getKvgStrokes('子');
    return {
      strokes: [
        // 1画目（頭→フ）: 赤ちゃんの丸い頭 → 甲骨の丸い頭 → 折り畳まれた「フ」 → KanjiVG
        multiStroke('main', [
          'M 36 16 Q 42 8 50 8 Q 58 8 64 16 Q 72 30 58 38 Q 44 42 36 34 Q 30 26 36 16',
          'M 39 18 Q 39 8 50 8 Q 61 8 61 18 Q 61 28 50 28 Q 39 28 39 18',
          'M 28 16 Q 48 12 66 18 Q 62 28 48 38',
          kvg[0]
        ], { widths: [3.0, 3.7, 4.3, 5.0] }),
        // 2画目（胴と足）: 胴体 → 甲骨の胴＋脚 → 湾曲した胴 → KanjiVG
        multiStroke('main', [
          'M 50 38 Q 48 60 46 72 Q 40 80 30 84',
          'M 50 28 Q 54 50 50 76 Q 46 86 36 88',
          'M 52 34 Q 60 54 52 82 Q 48 88 38 86',
          kvg[1]
        ], { widths: [3.0, 3.7, 4.3, 5.0] }),
        // 3画目（両腕）: 広げた両手 → 甲骨の腕 → 横に広がる腕 → KanjiVG
        multiStroke('main', [
          'M 18 54 Q 34 48 50 52 Q 66 48 82 54',
          'M 12 50 Q 50 44 88 50',
          'M 12 50 Q 50 44 88 46',
          kvg[2]
        ], { widths: [2.9, 3.6, 4.2, 4.9] })
      ],
      auxStrokes: base.auxStrokes,
      fills: base.fills
    };
  }

  // ------------------------------------------------------------
  // 言語学的補足辞書 originNotes（? ダイアログ）
  // ------------------------------------------------------------
  const originNotes = {
    王: {
      title: 'なぜ「王」がこの形・意味に？',
      sections: [
        {
          heading: '形の変化（斧から王へ）',
          body: '甲骨文字の「王」は、刃を下に向けた大きなまさかり（斧）の形でした。上の横線が柄の頭、真ん中の横線と下の大きくふくらんだ弧が刃先にあたります。戦いや祭祀（おまつり）で力を持つ武器である斧は、軍を率いる者の権威の象徴となり、やがて「おうさま」を表す字として使われるようになりました。'
        },
        {
          heading: '天地人をつらぬく王',
          body: 'のちに、上下の横線を「天」と「地」、まん中の横線を「人」に見立て、縦線がこの三つ（天地人）をつらぬく形として「おうの徳が天地人のすべてに通じる」と説明されるようになりました。これは字源そのものではなく、後から生まれた解釈です。'
        },
        {
          heading: '「玉」とのちがい',
          body: '「王」と形がそっくりな「玉」は、もとひもで通した美しい石（宝石）の形です。のちに区別するため、玉の右下に点が加わりました。'
        }
      ]
    },
    貝: {
      title: 'なぜ「貝」がお金の漢字に？',
      sections: [
        {
          heading: 'タカラガイという宝物',
          body: '古代中国の黄河の中流では手に入りにくい、南の海にすむタカラガイ（子安貝）が、たいへん貴重な宝物として大切にされていました。甲骨文の「貝」は、その二枚貝の殻の形をそのままえがいた象形文字です。'
        },
        {
          heading: 'お金として使われた貝',
          body: '殷（いん）や周の時代には、タカラガイがお金（貨幣）として使われました。漢字の「貝」はその名残で、「買う」「財」「貯める」「販」「貿」「貨」など、お金や取引・財産に関わる字の多くに「貝」がついています。'
        },
        {
          heading: '今の「貝」の形',
          body: '殻の内側の歯のようなもようが、胴体の「目」の部分と下の2画（八）になりました。字の下の2画は、貝の足やひげに見立てられています。'
        }
      ]
    },
    虫: {
      title: 'なぜ「虫」が小さな生き物の意味に？',
      sections: [
        {
          heading: 'もとになったのはマムシ（へび）',
          body: '「虫」はもともと、三角の頭をもつマムシ（毒へび）がとぐろを巻いた姿をえがいた象形文字でした。甲骨文では、三角形の頭、うずくまる胴体、先が曲がったしっぽがはっきり描かれています。'
        },
        {
          heading: 'へびから「虫」全般へ',
          body: '古代中国ではへびを含む爬虫類を「虫（ちゅう）」と呼び、のちに小さな生き物全般を表すようになりました。だから「蚊」「蜂」「蝶」など昆虫を表す字にも、虫へんが使われています。'
        },
        {
          heading: '部首としての「虫」',
          body: '部首としての「虫」は「むしへん」と読みますが、もとは「き」と読み、へびなどを指しました。'
        }
      ]
    },
    男: {
      title: 'なぜ「男」が田んぼと力なの？',
      sections: [
        {
          heading: '田んぼを耕す力',
          body: '「男」は「田」（たんぼ）と「力」を組み合わせた会意文字です。もとの「力」は、土を掘り起こす農具「すき」の形をえがいたもの。つまり「田をすきで耕す人＝おとこ」という意味を、絵のように表しています。'
        },
        {
          heading: '「力」が腕に変わった',
          body: '農具の「すき」の形だった「力」は、のちに筋肉を使う「ちから」の意味にも使われるようになり、今では力こぶの腕のようにも書かれます。'
        }
      ]
    },
    入: {
      title: 'なぜ「入」は入り口の形？',
      sections: [
        {
          heading: '屋根・幕舎の入り口',
          body: '甲骨文の「入」は、とがった三角の屋根（または陣営の幕舎）と、その内側へ入りこむ入り口の形を表す象形文字・指事文字と考えられています。上で尖った屋根のすきまから中へはいる様子が、今の2画の「入」になりました。'
        },
        {
          heading: '「人」とのちがい',
          body: '「人」は横向きに立つ人の形で、左の払いが上から下まで長く伸びます。一方「入」は入り口を表し、右の画が左の画より下から始まるように書きます。'
        }
      ]
    },
    足: {
      title: 'なぜ「口」のような部分が足なの？',
      sections: [
        {
          heading: '上部の「口」は食べる口ではない',
          body: '「足」の上部にある「口」は、食べる口ではなく、膝頭（ひざ）やふくらはぎの丸い輪郭を四角く整えた形です。下の部分は、地面を踏む足先の形を表しています。'
        },
        {
          heading: '足全体の形から「あし」に',
          body: '膝から足先までをまとめて描いた姿から、からだの「あし」を表す象形文字になりました。のちに「たりる」という意味にも使われるようになりました。'
        }
      ]
    },
    力: {
      title: 'なぜ「力」がすき・腕の形なの？',
      sections: [
        {
          heading: '農具のすき（耒）説',
          body: '一説では、大地を耕す農具「すき（耒）」の形をかたどった字とされています。土をぐっと起こす道具の力強さから「ちから」の意味になりました。'
        },
        {
          heading: '腕の筋肉・腱説',
          body: '別の説では、力を込めて曲げた腕の筋肉や腱の形を表したとされます。どちらの説でも、力強い動きや働きを表す字として「ちから」になったと考えられています。'
        }
      ]
    }
  };

  // プリミティブと補足辞書を先に登録（複合字の展開で参照するため）
  Core.registerPart({ primitives: primitives, originNotes: originNotes });

  // ------------------------------------------------------------
  // 複合字の組み立て（Core.instantiatePrimitive を活用）
  // ------------------------------------------------------------
  // 見: 目（上）＋ 儿（下）の7画
  function makeKenParts() {
    const eye = Core.instantiatePrimitive('目', {
      box: { x: 4.2, y: 2.7, w: 91.7, h: 52.6 },
      widthScale: 0.92
    });
    const legStrokes = [
      stroke('main',
        'M 40 56 Q 34 72 26 86',
        'M 46 54 Q 36 70 30 86',
        'M 42 54 Q 38 74 18 88',
        { w0: 3.0, w1: 4.0, w2: 5.0 }),
      splitStroke('main',
        ['M 52 56 Q 60 74 76 88', 'M 76 88 Q 84 90 86 84', 'M 86 84 L 80 80'],
        ['M 52 54 Q 58 72 74 86', 'M 74 86 Q 80 88 82 82', 'M 82 82 L 76 78'],
        ['M 54 54 L 54 84', 'M 54 84 Q 56 88 64 88', 'M 64 88 L 84 88 Q 88 86 86 80'],
        [16, 6, 8],
        { w0: 3.0, w1: 4.0, w2: 5.0 })
    ];
    const legAux = [
      // ひざまずく人の頭と手・衣
      aux(arcPath(46, 58, 5.5, 0, 360, 14), 'main', { anchor: 'start', width: 2.2, delay: 0.02 }),
      aux('M 44 63 Q 38 70 32 76', 'main', { anchor: 'start', width: 2.0, delay: 0.04 }),
      aux('M 48 70 Q 54 76 60 78', 'main', { anchor: 'start', width: 1.9, delay: 0.05, opacity: 0.75 }),
      aux('M 30 84 Q 38 88 46 86', 'main', { anchor: 'start', width: 2.0, delay: 0.06 }),
      aux('M 62 84 Q 72 88 82 86', 'main', { anchor: 'start', width: 2.0, delay: 0.06 })
    ];
    const legFills = [
      circleFill(46, 58, 5.5, 'earth', 0.18),
      { d: 'M 42 56 Q 50 54 56 58 Q 62 72 76 86 L 84 86 Q 82 90 72 88 Q 56 78 46 64 Z', role: 'sun', opacity: 0.14 }
    ];
    return {
      strokes: eye.strokes.concat(legStrokes),
      auxStrokes: eye.auxStrokes.concat(legAux),
      fills: eye.fills.concat(legFills)
    };
  }

  // 男: 田（上）＋ 力（下）の7画
  function makeOtokoParts() {
    const ta = Core.instantiatePrimitive('田', {
      box: { x: 3.3, y: -5.3, w: 93.4, h: 66.6 },
      widthScale: 0.95
    });
    const chikara = Core.instantiatePrimitive('力', {
      box: { x: 1.3, y: 44.8, w: 114.8, h: 51.4 },
      widthScale: 0.9
    });
    return {
      strokes: ta.strokes.concat(chikara.strokes),
      auxStrokes: ta.auxStrokes.concat(chikara.auxStrokes),
      fills: ta.fills.concat(chikara.fills)
    };
  }

  // ------------------------------------------------------------
  // 収録アイテム（20字）
  // ------------------------------------------------------------
  function memoOf(parts) {
    return {
      memo: parts.join(''),
      memoParts: parts.map(function (t) { return { text: t }; })
    };
  }

  function fromPrimitive(ch, meta, prim, memoParts) {
    const m = memoOf(memoParts);
    return Object.assign({ char: ch, grade: 1 }, meta, m, {
      strokes: prim.strokes,
      auxStrokes: prim.auxStrokes || [],
      fills: prim.fills || []
    });
  }

  // 4段階モーフィング用アイテム（原形→古文字→篆・隷→漢字）
  function fromFourStage(ch, meta, build, memoParts) {
    const built = build();
    const m = memoOf(memoParts);
    return Object.assign({
      char: ch,
      grade: 1,
      stageLabels: ['原形', '古文字', '篆・隷', '漢字']
    }, meta, m, {
      strokes: built.strokes,
      auxStrokes: built.auxStrokes || [],
      fills: built.fills || []
    });
  }

  const items = [
    {
      char: '休',
      grade: 1,
      gyo: 'か',
      sortKana: 'きゅう',
      on: ['キュウ'],
      kun: ['やす・む'],
      category: '会意',
      memo: '木のよこで人がからだを休める形',
      memoParts: [{ text: '木のよこで人がからだを休める形' }],
      strokes: [
        // 0: 亻 一画目（左払い）→ 横向きにたたずむ人の肩〜背中
        stroke(
          'main',
          'M 27 30 Q 21 36 19 51',
          'M 34 21 Q 25 32 18 47',
          'M 35 13 Q 27 34 12 56',
          { w0: 2.9, w1: 3.9, w2: 4.9 }
        ),
        // 1: 亻 二画目（縦画）→ 人の胴と軸脚
        stroke(
          'main',
          'M 23 44 Q 22 65 20 85',
          'M 26 36 Q 24 61 24 85',
          'M 26 35 L 26 88',
          { w0: 2.9, w1: 3.9, w2: 5.0 }
        ),
        // 2: 木 一画目（横画）→ 樹冠の中で広がる左右の枝
        stroke(
          'main',
          'M 45 36 Q 55 43 63 44 Q 71 43 81 35',
          'M 43 32 Q 63 45 83 31',
          'M 39 36 L 87 36',
          { w0: 2.9, w1: 3.9, w2: 4.9 }
        ),
        // 3: 木 二画目（縦画）→ まっすぐ立つ木の幹
        stroke(
          'main',
          'M 63 26 Q 64 55 63 85',
          'M 63 16 Q 64 50 63 86',
          'M 63 12 L 63 88',
          { w0: 3.4, w1: 4.0, w2: 5.1 }
        ),
        // 4: 木 三画目（左払い）→ 大地に張る左の根
        stroke(
          'main',
          'M 62 65 Q 52 73 41 84',
          'M 62 56 Q 53 69 44 82',
          'M 62 37 Q 52 59 36 77',
          { w0: 2.8, w1: 3.8, w2: 4.7 }
        ),
        // 5: 木 四画目（右払い）→ 大地に張る右の根
        stroke(
          'main',
          'M 64 65 Q 74 73 85 84',
          'M 64 56 Q 73 69 82 82',
          'M 64 37 Q 74 59 89 77',
          { w0: 2.8, w1: 3.8, w2: 4.7 }
        )
      ],
      auxStrokes: [
        // 人の丸い頭（首の上にぴったり繋がる横顔輪郭）
        aux(arcPath(26.5, 25, 4.6, 80, 440, 22), 'main', { anchor: 'start', width: 2.4, delay: 0.01, count: 22 }),
        // 人の前に組む腕
        aux('M 23 48 Q 30 53 36 50', 'main', { anchor: 'start', width: 2.3, delay: 0.05 }),
        // 人の前の脚（軽く曲げてくつろぐ姿勢）
        aux('M 22 65 Q 30 73 30 85', 'main', { anchor: 'start', width: 2.5, delay: 0.05 }),
        // 木の上枝（樹冠の中に優雅に収める）
        aux('M 63 35 Q 55 29 49 24', 'main', { anchor: 'start', width: 2.2, delay: 0.04 }),
        aux('M 63 35 Q 71 28 77 23', 'main', { anchor: 'start', width: 2.2, delay: 0.04 }),
        // 小枝の分岐
        aux('M 52 40 L 48 31', 'main', { anchor: 'start', width: 1.9, delay: 0.08 }),
        aux('M 74 40 L 78 31', 'main', { anchor: 'start', width: 1.9, delay: 0.08 }),
        // 大地の柔らかな地面線
        aux('M 11 86 Q 50 84 90 86', 'main', { anchor: 'start', width: 1.8, delay: 0.08, opacity: 0.62 })
      ],
      fills: [
        // 枝先をゆったり包み込む淡い樹冠シルエット
        {
          d: 'M 43 41 C 34 36 35 20 48 17 C 53 9 73 9 78 17 C 91 20 92 36 83 41 C 74 48 52 48 43 41 Z',
          role: 'foliage',
          opacity: 0.18
        }
      ]
    },
    fromFourStage('足', {
      gyo: 'あ', sortKana: 'あし',
      on: ['ソク'], kun: ['あし', 'たり・る'], category: '会意'
    }, makeFootItem, ['ひざ（口）と足の形（止）を合わせた、', 'あしの字']),
    fromPrimitive('犬', {
      gyo: 'あ', sortKana: 'いぬ',
      on: ['ケン'], kun: ['いぬ'], category: '象形'
    }, primitives['犬'], ['耳を立ててしっぽを巻いた', '犬の形']),
    fromPrimitive('王', {
      gyo: 'あ', sortKana: 'おう',
      on: ['オウ'], kun: [], category: '象形'
    }, primitives['王'], ['刃を下に向けた', '大きなまさかり（斧）の形']),
    fromPrimitive('貝', {
      gyo: 'か', sortKana: 'かい',
      on: ['バイ'], kun: ['かい'], category: '象形'
    }, primitives['貝'], ['海のタカラガイ（子安貝）の形。', '古代のお金']),
    fromPrimitive('口', {
      gyo: 'か', sortKana: 'くち',
      on: ['コウ', 'ク'], kun: ['くち'], category: '象形'
    }, primitives['口'], ['大きく開いた口と', 'くちびるの形']),
    fromFourStage('子', {
      gyo: 'か', sortKana: 'こ',
      on: ['シ', 'ス'], kun: ['こ'], category: '象形'
    }, makeKoItem, ['両手を広げた', '赤ちゃんの形']),
    fromPrimitive('耳', {
      gyo: 'ま', sortKana: 'みみ',
      on: ['ジ'], kun: ['みみ'], category: '象形'
    }, primitives['耳'], ['耳たぶと耳の穴の輪郭を', 'えがいた耳の形']),
    fromPrimitive('手', {
      gyo: 'た', sortKana: 'て',
      on: ['シュ'], kun: ['て'], category: '象形'
    }, primitives['手'], ['5本の指を広げた', '手の形']),
    fromFourStage('女', {
      gyo: 'あ', sortKana: 'おんな',
      on: ['ジョ', 'ニョ'], kun: ['おんな'], category: '象形'
    }, makeOnnaItem, ['ひざまずいて両手を重ねた、', 'しなやかな人の形']),
    fromPrimitive('小', {
      gyo: 'た', sortKana: 'ちいさい',
      on: ['ショウ'], kun: ['ちい・さい', 'こ'], category: '象形'
    }, primitives['小'], ['三つの小さなつぶ', '（砂つぶ・しずく）の形']),
    fromPrimitive('人', {
      gyo: 'は', sortKana: 'ひと',
      on: ['ジン', 'ニン'], kun: ['ひと'], category: '象形'
    }, primitives['人'], ['横向きに立つ', '人の形']),
    fromPrimitive('大', {
      gyo: 'あ', sortKana: 'おおきい',
      on: ['ダイ', 'タイ'], kun: ['おお・きい'], category: '象形'
    }, primitives['大'], ['両手両足を大きく広げて', '立つ人の形']),
    fromPrimitive('男', {
      gyo: 'あ', sortKana: 'おとこ',
      on: ['ダン', 'ナン'], kun: ['おとこ'], category: '会意'
    }, makeOtokoParts(), ['田んぼ（田）と', '土を耕すすき（力）を合わせた字']),
    fromPrimitive('入', {
      gyo: 'は', sortKana: 'はいる',
      on: ['ニュウ'], kun: ['はい・る', 'い・れる'], category: '象形'
    }, primitives['入'], ['三角の屋根・入り口の', '中へ入りこむ形']),
    fromPrimitive('見', {
      gyo: 'ま', sortKana: 'みる',
      on: ['ケン'], kun: ['み・る', 'み・える', 'み・せる'], category: '会意'
    }, makeKenParts(), ['大きな目（目）をのせた、', 'ひざまずく人（儿）の形']),
    fromPrimitive('虫', {
      gyo: 'ま', sortKana: 'むし',
      on: ['チュウ'], kun: ['むし'], category: '象形'
    }, primitives['虫'], ['三角の頭のマムシ（へび）が', 'とぐろを巻く形']),
    fromPrimitive('目', {
      gyo: 'ま', sortKana: 'め',
      on: ['モク', 'ボク'], kun: ['め'], category: '象形'
    }, primitives['目'], ['まぶたと黒目・瞳を', 'えがいた目の形']),
    fromFourStage('立', {
      gyo: 'た', sortKana: 'たつ',
      on: ['リツ', 'リュウ'], kun: ['た・つ', 'た・てる'], category: '象形'
    }, makeRitsuItem, ['地面の上に両足で', '立つ人の形']),
    fromPrimitive('力', {
      gyo: 'た', sortKana: 'ちから',
      on: ['リョク', 'リキ'], kun: ['ちから'], category: '象形'
    }, primitives['力'], ['田んぼを耕す', 'すき（農具）の形'])
  ];

  // 収録全20字の最終段階（s2 / stages[last]）を KanjiVG 公式現代日本字形へ統一
  // （複合字の 男・見・休 や4段階モーフィングの 立・足・女・子 も含む）
  items.forEach(function (item) {
    Core.withKvgModern(item, item.char);
  });

  // withParts は参照不要
  Core.registerPart({ items: items });
})();
