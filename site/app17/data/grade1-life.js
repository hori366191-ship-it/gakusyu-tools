/* 漢字の成り立ち（app17）— 1年 くらし・学校・色・道具グループ（20字）
 * 音・学・気・玉・金・校・糸・字・車・出・正・青・赤・早・村・町・白・文・本・名
 * 分割パーツとして Core.registerPart で登録する。
 * 再利用プリミティブ（白・車・糸・金・玉・文・正・宀・寸・丁・交）は 0..100 空間の造形を共有し、
 * s0（原形イラスト）⇄ s1（古代文字）⇄ s2（現代漢字）を往復モーフする。
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');
  const stroke = Core.stroke;
  const splitStroke = Core.splitStroke;
  const aux = Core.aux;
  const polar = Core.polar;
  const arcPath = Core.arcPath;

  // 円形の淡塗りを作る小さなヘルパー
  function circleFill(cx, cy, r, role, opacity) {
    return { d: arcPath(cx, cy, r, 0, 360, 26) + ' Z', role: role, opacity: opacity };
  }

  // プリミティブ全体を fromBox から toBox へ非破壊で変換し、0..100 フルキャンバス基準へ正規化
  function normalizePrimitiveBox(prim, fromBox, toBox) {
    (prim.strokes || []).forEach(function (st) {
      const stages = Array.isArray(st.stages) && st.stages.length >= 3
        ? st.stages
        : [st.s0, st.s1, st.s2];
      const mapped = stages.map(function (pts) {
        return Core.transformPoints(pts, toBox, fromBox);
      });
      st.stages = mapped;
      st.s0 = mapped[0];
      st.s1 = mapped[1];
      st.s2 = mapped[mapped.length - 1];
      if (mapped.length === 4) st.s1b = mapped[2];
    });
    (prim.auxStrokes || []).forEach(function (a) {
      a.points = Core.transformPoints(a.points, toBox, fromBox);
    });
    (prim.fills || []).forEach(function (f) {
      f.d = Core.transformPathD(f.d, toBox, fromBox);
    });
    return prim;
  }

  // ============================================================
  // 再利用プリミティブ（すべて 0..100 フルキャンバス基準）
  // ============================================================

  // 白: 白く輝く太陽の光（原形）→ どんぐりの実のような古文字 → 現代漢字の「白」
  const HAKU_PRIMITIVE = {
    strokes: [
      // 0: 撇 ↔ 太陽の上の光 / どんぐりの柄
      stroke(
        'main',
        'M 52 4 Q 54 10 46 16',
        'M 48 8 Q 40 12 36 18',
        'M 52 8 Q 46 13 42 18',
        { w0: 2.9, w1: 3.8, w2: 4.8 }
      ),
      // 1: 左縦 ↔ 太陽の左半分の弧 / 実の左の輪郭
      stroke(
        'main',
        'M 30 26 Q 10 44 16 68 Q 22 86 46 88',
        'M 32 26 Q 24 50 30 72 Q 36 88 50 90',
        'M 24 26 L 24 86',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 2: 横折 ↔ 太陽の上〜右の弧 / 実の上〜右の輪郭
      splitStroke(
        'main',
        ['M 30 26 Q 50 14 70 26', 'M 70 26 Q 90 44 84 68 Q 78 86 54 88'],
        ['M 32 26 Q 50 20 68 26', 'M 68 26 Q 78 50 72 72 Q 66 88 50 90'],
        ['M 24 26 L 76 26', 'M 76 26 L 76 86'],
        [15, 14],
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 3: 中横 ↔ 太陽の内側のきらめき / どんぐりの帽子の線
      stroke(
        'main',
        'M 26 56 Q 50 44 74 56',
        'M 28 40 Q 50 34 72 40',
        'M 24 56 L 76 56',
        { w0: 2.8, w1: 3.7, w2: 4.6 }
      ),
      // 4: 下横 ↔ 太陽の下の弧 / 実の底
      stroke(
        'main',
        'M 26 84 Q 50 98 74 84',
        'M 34 84 Q 50 91 66 84',
        'M 24 86 L 76 86',
        { w0: 2.8, w1: 3.7, w2: 4.6 }
      )
    ],
    auxStrokes: [
      aux('M 50 10 L 50 18', 'main', { anchor: 'start', width: 1.8, delay: 0.02, opacity: 0.7 }),
      aux('M 10 54 L 18 54', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.7 }),
      aux('M 82 54 L 90 54', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.7 }),
      aux('M 50 90 L 50 98', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.7 }),
      aux('M 18 22 L 24 28', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.62 }),
      aux('M 82 22 L 76 28', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.62 }),
      aux('M 18 84 L 24 78', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.62 }),
      aux('M 82 84 L 76 78', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.62 })
    ],
    fills: [
      circleFill(50, 54, 27, 'sun', 0.17),
      circleFill(50, 54, 13, 'sun', 0.16)
    ]
  };

  // 車: 真上から見た二輪の馬車（原形）→ 古代文字の車 → 現代漢字の「車」
  const SHA_PRIMITIVE = {
    strokes: [
      // 0: 上の横 ↔ 左車輪（左の車輪の輪）
      stroke(
        'main',
        'M 3 52 Q 4 40 17 38 Q 29 39 31 52 Q 31 60 27 64',
        'M 7 56 Q 8 45 20 44 Q 31 45 33 56 Q 33 63 29 67',
        'M 16 16 L 84 16',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 1: 日 左縦 ↔ 車箱の左側面
      stroke(
        'main',
        'M 36 34 Q 32 52 36 70',
        'M 38 36 Q 35 52 38 68',
        'M 26 34 L 26 74',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 2: 横折 ↔ 車箱の上辺＋右側面
      splitStroke(
        'main',
        ['M 36 34 Q 50 28 64 34', 'M 64 34 Q 68 52 64 70'],
        ['M 38 36 Q 50 30 62 36', 'M 62 36 Q 66 52 62 68'],
        ['M 26 34 L 74 34', 'M 74 34 L 74 74'],
        [15, 14],
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 3: 日 中横 ↔ 左右の車輪を貫く車軸
      stroke(
        'main',
        'M 14 52 Q 50 50 86 52',
        'M 16 56 Q 50 54 84 56',
        'M 26 54 L 74 54',
        { w0: 2.9, w1: 3.8, w2: 4.7 }
      ),
      // 4: 日 下横 ↔ 車箱の底辺
      stroke(
        'main',
        'M 36 70 Q 50 76 64 70',
        'M 38 68 Q 50 74 62 68',
        'M 26 74 L 74 74',
        { w0: 2.8, w1: 3.8, w2: 4.7 }
      ),
      // 5: 下の長い横 ↔ 右車輪（右の車輪の輪）
      stroke(
        'main',
        'M 69 52 Q 70 40 83 38 Q 95 39 97 52 Q 97 60 93 64',
        'M 67 56 Q 68 45 80 44 Q 91 45 93 56 Q 93 63 89 67',
        'M 12 86 L 88 86',
        { w0: 2.8, w1: 3.8, w2: 4.8 }
      ),
      // 6: 中心の縦 ↔ 前後に伸びる轅（馬につなぐ長い棒）
      stroke(
        'main',
        'M 50 6 Q 48 50 50 94',
        'M 50 8 Q 50 50 50 92',
        'M 50 10 L 50 92',
        { w0: 3.0, w1: 4.0, w2: 5.0 }
      )
    ],
    auxStrokes: [
      // 左車輪の下側の閉じ弧とハブ・スポーク（主ストロークと同心）
      aux('M 27 64 Q 12 68 3 52', 'main', { anchor: 'start', width: 2.0, delay: 0.03, opacity: 0.85 }),
      aux(arcPath(17, 52, 2.6, 0, 360, 12), 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.75 }),
      aux('M 17 52 L 24.8 44.2', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.7 }),
      aux('M 17 52 L 24.8 59.8', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.7 }),
      aux('M 17 52 L 9.2 44.2', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.7 }),
      aux('M 17 52 L 9.2 59.8', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.7 }),
      // 右車輪の下側の閉じ弧とハブ・スポーク
      aux('M 93 64 Q 78 68 69 52', 'main', { anchor: 'start', width: 2.0, delay: 0.03, opacity: 0.85 }),
      aux(arcPath(83, 52, 2.6, 0, 360, 12), 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.75 }),
      aux('M 83 52 L 90.8 44.2', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.7 }),
      aux('M 83 52 L 90.8 59.8', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.7 }),
      aux('M 83 52 L 75.2 44.2', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.7 }),
      aux('M 83 52 L 75.2 59.8', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.7 }),
      // 車箱の窓と乗り場
      aux('M 42 44 Q 50 40 58 44', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.65 }),
      aux('M 42 58 Q 50 54 58 58', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.65 }),
      aux('M 30 52 L 22 52', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.7 }),
      aux('M 70 52 L 78 52', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.7 })
    ],
    fills: [
      circleFill(17, 52, 14, 'earth', 0.2),
      circleFill(83, 52, 14, 'earth', 0.2),
      { d: 'M 36 34 Q 50 28 64 34 Q 68 52 64 70 Q 50 76 36 70 Q 32 52 36 34 Z', role: 'gold', opacity: 0.16 }
    ]
  };

  // 糸: より合わせた絹糸の束（原形）→ 古代文字の糸 → 現代漢字の「糸」
  const ITO_PRIMITIVE = {
    strokes: [
      // 0: 一画目 撇折 ↔ 8の字の上の輪
      splitStroke(
        'main',
        ['M 50 7 Q 30 8 28 18 Q 28 28 50 29', 'M 50 29 Q 72 28 72 18 Q 70 8 50 7'],
        ['M 50 12 Q 36 14 36 22 Q 36 30 50 32', 'M 50 32 Q 62 30 62 22 Q 60 14 50 12'],
        ['M 48 8 L 32 24', 'M 32 24 L 60 30'],
        [13, 16],
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 1: 二画目 撇折 ↔ 8の字の下の輪
      splitStroke(
        'main',
        ['M 50 31 Q 26 32 26 43 Q 26 54 50 54', 'M 50 54 Q 74 53 74 43 Q 74 32 50 31'],
        ['M 50 32 Q 34 34 34 44 Q 34 54 50 54', 'M 50 54 Q 66 53 66 44 Q 66 34 50 32'],
        ['M 56 26 L 26 44', 'M 26 44 L 64 44'],
        [13, 16],
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 2: 点 ↔ 8の字の束ね目の横帯
      stroke(
        'main',
        'M 26 32 Q 50 26 74 32',
        'M 34 36 Q 50 30 66 36',
        'M 66 40 Q 74 46 76 54',
        { w0: 2.9, w1: 3.7, w2: 4.6 }
      ),
      // 3: 竖钩 ↔ 下へ垂れる中央の糸房
      splitStroke(
        'main',
        ['M 50 54 Q 54 72 48 88', 'M 48 88 Q 42 94 36 88'],
        ['M 50 54 L 50 82', 'M 50 82 Q 46 88 42 84'],
        ['M 50 44 L 50 88', 'M 50 88 Q 46 92 40 88'],
        [21, 8],
        { w0: 3.0, w1: 3.9, w2: 4.9 }
      ),
      // 4: 左払い ↔ 左へ垂れる糸房
      stroke(
        'main',
        'M 38 56 Q 28 70 20 88',
        'M 40 56 Q 36 70 30 84',
        'M 34 56 Q 28 70 22 82',
        { w0: 2.8, w1: 3.8, w2: 4.7 }
      ),
      // 5: 右払い ↔ 右へ垂れる糸房
      stroke(
        'main',
        'M 62 56 Q 72 70 80 88',
        'M 60 56 Q 64 70 70 84',
        'M 66 56 Q 72 70 78 82',
        { w0: 2.8, w1: 3.8, w2: 4.7 }
      )
    ],
    auxStrokes: [
      // より糸の編み目（8の字の輪の中）
      aux('M 36 15 L 42 24', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.68 }),
      aux('M 56 13 L 62 22', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.68 }),
      aux('M 34 37 L 42 46', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.68 }),
      aux('M 58 36 L 66 46', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.68 }),
      // 束ね目の結び
      aux('M 46 30 Q 50 34 54 30', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.7 }),
      // 糸房の筋
      aux('M 48 62 Q 46 74 48 84', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.6 }),
      aux('M 56 62 Q 58 74 56 84', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.6 })
    ],
    fills: [
      {
        d: 'M 50 7 Q 30 8 28 18 Q 28 28 50 29 Q 72 28 72 18 Q 70 8 50 7 Z',
        role: 'gold',
        opacity: 0.18
      },
      {
        d: 'M 50 31 Q 26 32 26 43 Q 26 54 50 54 Q 74 53 74 43 Q 74 32 50 31 Z',
        role: 'gold',
        opacity: 0.14
      },
      {
        d: 'M 38 56 Q 50 58 62 56 Q 72 70 80 88 Q 64 78 50 90 Q 36 78 20 88 Q 28 70 38 56 Z',
        role: 'sky',
        opacity: 0.1
      }
    ]
  };

  // 金: 覆い（鋳型）の下の土とキラキラ光る金属の粒（原形）→ 古代文字の金 → 現代漢字の「金」
  const KIN_PRIMITIVE = {
    strokes: [
      // 0: 撇 ↔ 鋳型の屋根の左斜面
      stroke(
        'main',
        'M 52 8 Q 32 12 14 28',
        'M 50 8 Q 36 16 24 26',
        'M 52 8 Q 42 16 28 24',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 1: 捺 ↔ 鋳型の屋根の右斜面
      stroke(
        'main',
        'M 48 10 Q 68 12 86 28',
        'M 50 8 Q 64 16 76 26',
        'M 48 10 Q 60 18 74 24',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 2: 上の横 ↔ 土の上の層
      stroke(
        'main',
        'M 22 36 Q 40 30 54 36 Q 68 42 82 34',
        'M 30 36 L 70 36',
        'M 32 34 L 68 34',
        { w0: 2.8, w1: 3.8, w2: 4.7 }
      ),
      // 3: 中の横 ↔ 土の中の層
      stroke(
        'main',
        'M 18 56 Q 40 48 56 56 Q 70 62 84 54',
        'M 26 56 L 74 56',
        'M 24 54 L 76 54',
        { w0: 2.8, w1: 3.8, w2: 4.7 }
      ),
      // 4: 縦 ↔ 土中の鉱脈から注ぐ金属の筋
      stroke(
        'main',
        'M 50 28 Q 42 58 50 90',
        'M 50 32 L 50 88',
        'M 50 30 L 50 88',
        { w0: 3.0, w1: 4.0, w2: 5.0 }
      ),
      // 5: 左の点 ↔ 左のキラキラ光る金の粒
      stroke(
        'main',
        'M 36 62 Q 30 70 24 76',
        'M 38 60 L 32 70',
        'M 34 62 Q 36 68 40 74',
        { w0: 2.8, w1: 3.7, w2: 4.6 }
      ),
      // 6: 右の点 ↔ 右のキラキラ光る金の粒
      stroke(
        'main',
        'M 66 62 Q 74 70 80 76',
        'M 62 60 L 68 70',
        'M 66 62 Q 64 68 60 74',
        { w0: 2.8, w1: 3.7, w2: 4.6 }
      ),
      // 7: 底の横 ↔ 土の底辺
      stroke(
        'main',
        'M 16 86 Q 50 94 84 86',
        'M 22 86 L 78 86',
        'M 22 86 L 78 86',
        { w0: 2.8, w1: 3.8, w2: 4.8 }
      )
    ],
    auxStrokes: [
      // 金属の粒のキラキラ
      aux('M 26 64 L 30 64', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.8 }),
      aux('M 28 62 L 28 66', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.8 }),
      aux('M 72 64 L 76 64', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.8 }),
      aux('M 74 62 L 74 66', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.8 }),
      aux('M 30 78 L 34 78', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.7 }),
      aux('M 62 78 L 66 78', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.7 }),
      // 鋳型の覆いの縁
      aux('M 22 30 Q 50 22 78 30', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.65 }),
      aux('M 28 46 Q 40 42 52 46', 'main', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.55 }),
      aux('M 56 48 Q 68 44 78 48', 'main', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.55 })
    ],
    fills: [
      { d: 'M 52 8 Q 32 12 14 28 Q 50 24 86 28 Q 68 12 48 10 Z', role: 'gold', opacity: 0.17 },
      { d: 'M 16 60 Q 50 52 84 60 L 84 88 Q 50 96 16 88 Z', role: 'earth', opacity: 0.15 },
      circleFill(38, 68, 7, 'gold', 0.28),
      circleFill(62, 68, 7, 'gold', 0.28)
    ]
  };

  // 玉: ひもを通した3つの宝石（ひすい）（原形）→ 古代文字の玉 → 現代漢字の「玉」
  const GYOKU_PRIMITIVE = {
    strokes: [
      // 0: 上の横 ↔ 首ひもの上の弧
      stroke(
        'main',
        'M 16 20 Q 50 0 84 20',
        'M 28 24 Q 50 18 72 24',
        'M 20 20 L 80 20',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 1: 縦 ↔ 中央の宝玉を貫くひも（正式筆順2:縦）
      stroke(
        'main',
        'M 50 18 Q 84 52 50 88',
        'M 50 16 Q 52 50 50 88',
        'M 50 20 L 50 86',
        { w0: 3.0, w1: 4.0, w2: 5.0 }
      ),
      // 2: 中の横 ↔ 宝石を貫くひもの中段の弧（正式筆順3:中横）
      stroke(
        'main',
        'M 20 52 Q 50 36 80 52',
        'M 30 50 Q 50 44 70 50',
        'M 24 50 L 76 50',
        { w0: 2.8, w1: 3.8, w2: 4.7 }
      ),
      // 3: 下の横 ↔ 首ひもの下の弧
      stroke(
        'main',
        'M 12 86 Q 50 108 88 86',
        'M 26 80 Q 50 74 74 80',
        'M 16 86 L 84 86',
        { w0: 2.8, w1: 3.8, w2: 4.7 }
      ),
      // 4: 点 ↔ 房の結び玉（右）
      stroke(
        'main',
        'M 64 58 Q 82 64 74 78',
        'M 64 58 Q 68 62 68 68',
        'M 66 62 Q 70 68 74 74',
        { w0: 2.8, w1: 3.7, w2: 4.6 }
      )
    ],
    auxStrokes: [
      // 宝玉の光
      aux('M 28 30 L 34 30', 'main', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.75 }),
      aux('M 31 27 L 31 33', 'main', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.75 }),
      aux('M 46 48 L 52 48', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.75 }),
      aux('M 49 45 L 49 51', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.75 }),
      // 房の糸
      aux('M 70 78 Q 68 86 66 90', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.7 }),
      aux('M 72 78 Q 74 86 76 90', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.7 }),
      // ひもの結び目
      aux('M 44 14 Q 50 18 56 14', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.65 })
    ],
    fills: [
      circleFill(32, 35, 9, 'foliage', 0.24),
      circleFill(50, 52, 10, 'foliage', 0.24),
      circleFill(70, 70, 9, 'foliage', 0.22),
      circleFill(51, 12, 4, 'gold', 0.25)
    ]
  };

  // 文: 胸に描かれた交差するあや模様（原形）→ 古代文字の文 → 現代漢字の「文」
  const BUN_PRIMITIVE = {
    strokes: [
      // 0: 点 ↔ 胸元の飾り・首飾りの点
      stroke(
        'main',
        'M 50 6 Q 56 10 52 18',
        'M 50 10 Q 50 14 50 18',
        'M 50 8 Q 52 12 50 18',
        { w0: 2.9, w1: 3.8, w2: 4.7 }
      ),
      // 1: 横 ↔ 肩と胸の上の弧
      stroke(
        'main',
        'M 16 26 Q 50 14 84 26',
        'M 18 28 Q 50 18 82 28',
        'M 16 26 L 84 26',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 2: 撇 ↔ 胸に描いた交差模様（右上→左下）
      stroke(
        'main',
        'M 62 28 Q 76 46 52 60 Q 36 72 18 86',
        'M 66 28 Q 58 46 24 82',
        'M 64 26 Q 52 62 14 88',
        { w0: 3.0, w1: 3.9, w2: 4.9 }
      ),
      // 3: 捺 ↔ 交差模様（左上→右下）
      stroke(
        'main',
        'M 38 28 Q 28 44 48 58 Q 64 70 82 86',
        'M 34 28 Q 42 46 76 82',
        'M 40 26 Q 54 62 86 88',
        { w0: 3.0, w1: 3.9, w2: 4.9 }
      )
    ],
    auxStrokes: [
      // 人の丸い頭
      aux(arcPath(50, 12, 7.5, 0, 360, 20), 'main', { anchor: 'start', width: 2.2, delay: 0.01, count: 22 }),
      // からだの左右の輪郭
      aux('M 22 30 Q 14 52 22 78', 'main', { anchor: 'start', width: 2.2, delay: 0.04 }),
      aux('M 78 30 Q 86 52 78 78', 'main', { anchor: 'start', width: 2.2, delay: 0.04 }),
      // 模様の交点の飾り
      aux('M 45 52 Q 50 48 55 52', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.65 }),
      aux('M 35 30 Q 40 34 38 40', 'main', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.6 }),
      aux('M 65 30 Q 60 34 62 40', 'main', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.6 })
    ],
    fills: [
      {
        d: 'M 16 26 Q 50 12 84 26 Q 90 54 78 84 Q 50 96 22 84 Q 10 54 16 26 Z',
        role: 'sun',
        opacity: 0.14
      },
      circleFill(50, 12, 7.5, 'earth', 0.18)
    ]
  };

  // 正: 目印の線に向かって足がまっすぐ進む形（原形）→ 古代文字の正 → 現代漢字の「正」
  const SEI_PRIMITIVE = {
    strokes: [
      // 0: 上の横 ↔ 目印の線
      stroke(
        'main',
        'M 16 14 Q 50 2 84 14',
        'M 20 14 Q 50 8 80 14',
        'M 16 16 L 84 16',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 1: 中心の縦 ↔ まっすぐ進む足の軸・道
      stroke(
        'main',
        'M 50 18 Q 62 48 46 86',
        'M 50 16 Q 48 48 52 86',
        'M 50 16 L 50 86',
        { w0: 3.0, w1: 4.0, w2: 5.0 }
      ),
      // 2: 右の短い横 ↔ 前へ踏み出す右足のつま先
      stroke(
        'main',
        'M 52 40 Q 70 28 84 44',
        'M 52 42 Q 64 32 78 40',
        'M 52 44 L 78 44',
        { w0: 2.8, w1: 3.8, w2: 4.7 }
      ),
      // 3: 左の縦 ↔ しっかり踏ん張る左足のかかと
      stroke(
        'main',
        'M 26 50 Q 14 66 30 86',
        'M 26 50 Q 22 68 30 86',
        'M 26 52 L 26 86',
        { w0: 2.8, w1: 3.8, w2: 4.7 }
      ),
      // 4: 下の横 ↔ 大地の線
      stroke(
        'main',
        'M 12 88 Q 50 100 88 88',
        'M 12 86 Q 50 92 88 86',
        'M 12 86 L 88 86',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      )
    ],
    auxStrokes: [
      // 足の指
      aux('M 56 34 Q 58 38 56 42', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.75 }),
      aux('M 64 32 Q 66 36 64 40', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.75 }),
      aux('M 72 33 Q 74 37 72 41', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.75 }),
      // 進む動きの線
      aux('M 42 28 Q 40 34 42 38', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.6 }),
      aux('M 42 60 Q 40 66 42 70', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.6 }),
      aux('M 22 62 Q 18 70 22 78', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.6 }),
      // 目印の旗
      aux('M 78 10 L 84 14 L 78 18', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.7 })
    ],
    fills: [
      { d: 'M 12 88 Q 50 98 88 88 Q 80 80 50 82 Q 24 80 12 88 Z', role: 'earth', opacity: 0.16 },
      { d: 'M 20 14 Q 50 4 80 14 Q 50 12 20 14 Z', role: 'sun', opacity: 0.18 }
    ]
  };

  // 宀: 家の屋根と左右に垂れる軒先（3画）
  const U_KANMURI_PRIMITIVE = {
    strokes: [
      // 0: 点 ↔ 屋根の棟の飾り
      stroke(
        'main',
        'M 50 4 Q 56 10 50 18',
        'M 50 8 Q 54 14 50 20',
        'M 50 8 Q 52 13 48 18',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 1: 左の点 ↔ 屋根の左の流れ（軒）
      stroke(
        'main',
        'M 20 20 Q 10 30 8 42',
        'M 16 26 Q 12 32 16 40',
        'M 18 24 Q 14 30 14 38',
        { w0: 2.9, w1: 3.8, w2: 4.7 }
      ),
      // 2: 横钩 ↔ 茅葺きの大きな屋根
      splitStroke(
        'main',
        ['M 12 22 Q 50 4 88 22', 'M 88 22 Q 94 34 84 44'],
        ['M 16 28 Q 50 20 84 28', 'M 84 28 Q 88 34 82 42'],
        ['M 14 26 L 86 26', 'M 86 26 L 82 38'],
        [20, 9],
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      )
    ],
    auxStrokes: [
      aux('M 24 24 Q 36 16 50 14', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.6 }),
      aux('M 50 14 Q 64 16 76 24', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.6 }),
      aux('M 16 30 Q 22 34 20 40', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.6 }),
      aux('M 84 30 Q 78 34 80 40', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.6 })
    ],
    fills: [
      { d: 'M 12 22 Q 50 4 88 22 Q 90 32 84 40 L 16 40 Q 10 32 12 22 Z', role: 'earth', opacity: 0.15 }
    ]
  };

  // 交: 両脚を交差させた人（6画）
  const KOU_PRIMITIVE = {
    strokes: [
      // 0: 点 ↔ 丸みのある小さな頭
      stroke(
        'main',
        'M 69 6 Q 79 6 79 16 Q 78 24 69 24 Q 60 23 60 15 Q 61 8 69 6',
        'M 68 8 Q 75 8 75 16 Q 72 21 66 19 Q 63 13 68 8',
        'M 68 8 Q 72 12 68 18',
        { w0: 2.9, w1: 3.8, w2: 4.7 }
      ),
      // 1: 横 ↔ 左右に広げた両肩・両腕
      stroke(
        'main',
        'M 42 30 Q 68 20 96 30',
        'M 46 26 Q 70 18 94 26',
        'M 46 22 L 94 22',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 2: 短い撇 ↔ 左の肘・胴脇
      stroke(
        'main',
        'M 62 30 Q 46 34 38 48',
        'M 64 28 Q 52 36 44 46',
        'M 64 26 Q 56 36 48 44',
        { w0: 2.8, w1: 3.8, w2: 4.7 }
      ),
      // 3: 短い点 ↔ 右の肘・胴脇
      stroke(
        'main',
        'M 76 30 Q 92 34 100 48',
        'M 76 28 Q 86 36 92 46',
        'M 76 26 Q 84 34 92 42',
        { w0: 2.8, w1: 3.8, w2: 4.7 }
      ),
      // 4: 長い撇 ↔ 正面で交差する左脚
      stroke(
        'main',
        'M 78 46 Q 68 64 50 72 Q 42 78 32 84',
        'M 78 42 Q 64 64 42 88',
        'M 78 42 Q 64 68 46 90',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 5: 長い捺 ↔ 正面で交差する右脚
      stroke(
        'main',
        'M 56 46 Q 66 64 84 72 Q 92 78 100 84',
        'M 58 42 Q 72 66 94 88',
        'M 58 42 Q 74 68 96 90',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      )
    ],
    auxStrokes: [
      // 顔と首
      aux('M 64 14 Q 66 12 68 14', 'main', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.75 }),
      aux('M 71 14 Q 73 12 75 14', 'main', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.75 }),
      aux('M 65 19 Q 69 22 73 19', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.75 }),
      aux('M 66 24 L 66 28', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.65 }),
      aux('M 72 24 L 72 28', 'main', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.65 }),
      // 足先
      aux('M 32 86 Q 28 88 24 86', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.65 }),
      aux('M 100 86 Q 96 88 92 86', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.65 })
    ],
    fills: [
      circleFill(69, 15, 10, 'sun', 0.18),
      { d: 'M 44 28 Q 68 20 96 28 Q 88 38 80 44 Q 88 56 100 82 Q 90 88 78 78 Q 68 68 66 58 Q 62 68 52 78 Q 42 88 32 84 Q 42 62 56 44 Q 48 38 44 28 Z', role: 'sun', opacity: 0.14 }
    ]
  };

  // 寸: 手首の脈を測る手（3画）
  const SUN_PRIMITIVE = {
    strokes: [
      // 0: 横 ↔ 手のひらの弧
      stroke(
        'main',
        'M 50 26 Q 74 4 96 26',
        'M 52 24 Q 74 16 94 24',
        'M 52 24 L 94 24',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 1: 竖钩 ↔ 手首から下へ伸ばす腕
      splitStroke(
        'main',
        ['M 78 12 Q 96 44 70 72', 'M 70 72 Q 76 92 54 84'],
        ['M 74 14 Q 82 46 74 82', 'M 74 82 Q 70 88 62 84'],
        ['M 74 14 L 74 86', 'M 74 86 Q 70 92 62 88'],
        [21, 8],
        { w0: 3.0, w1: 3.9, w2: 4.9 }
      ),
      // 2: 点 ↔ 脈を測る指先
      stroke(
        'main',
        'M 52 44 Q 44 52 58 54 Q 68 56 70 62',
        'M 56 46 Q 62 52 66 58',
        'M 56 44 Q 62 50 66 58',
        { w0: 2.8, w1: 3.7, w2: 4.6 }
      )
    ],
    auxStrokes: [
      // 指の輪郭
      aux('M 58 30 Q 62 40 58 46', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.7 }),
      aux('M 68 28 Q 72 38 68 46', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.7 }),
      aux('M 78 28 Q 82 38 78 46', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.65 }),
      // 脈の波紋
      aux('M 60 66 Q 66 62 72 66', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.7 }),
      aux('M 60 74 Q 66 70 72 74', 'main', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.6 })
    ],
    fills: [
      { d: 'M 52 26 Q 74 6 94 26 Q 86 48 88 72 Q 76 82 62 72 Q 58 46 52 26 Z', role: 'sun', opacity: 0.14 }
    ]
  };

  // 丁: 上に大きな頭を持つ、くぎ（釘）（2画）
  const TEI_PRIMITIVE = {
    strokes: [
      // 0: 横 ↔ くぎの頭
      stroke(
        'main',
        'M 52 24 Q 74 2 96 24',
        'M 54 22 Q 74 14 94 22',
        'M 52 22 L 94 22',
        { w0: 2.9, w1: 3.9, w2: 4.8 }
      ),
      // 1: 竖钩 ↔ しなるくぎの胴
      splitStroke(
        'main',
        ['M 78 18 Q 54 42 80 64', 'M 80 64 Q 92 84 60 88'],
        ['M 74 22 Q 78 54 72 86', 'M 72 86 Q 68 90 62 86'],
        ['M 74 22 L 74 86', 'M 74 86 Q 70 92 62 88'],
        [21, 8],
        { w0: 3.0, w1: 3.9, w2: 4.9 }
      )
    ],
    auxStrokes: [
      aux('M 58 20 Q 70 12 84 18', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.65 }),
      aux('M 70 44 Q 64 54 70 64', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.6 }),
      aux('M 64 78 Q 72 80 78 76', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.6 })
    ],
    fills: [
      { d: 'M 54 22 Q 74 4 94 22 Q 86 40 74 40 Q 60 38 54 22 Z', role: 'gold', opacity: 0.18 }
    ]
  };

  // 交・寸・丁は右半分 (x≈46..96) に寄っていたため、0..100 フルキャンバス基準へ正規化
  normalizePrimitiveBox(KOU_PRIMITIVE, { x: 24, y: 4, w: 76, h: 88 }, { x: 6, y: 4, w: 88, h: 90 });
  normalizePrimitiveBox(SUN_PRIMITIVE, { x: 46, y: 8, w: 54, h: 84 }, { x: 8, y: 8, w: 84, h: 84 });
  normalizePrimitiveBox(TEI_PRIMITIVE, { x: 48, y: 10, w: 52, h: 82 }, { x: 8, y: 8, w: 84, h: 84 });

  const primitives = {
    '白': HAKU_PRIMITIVE,
    '車': SHA_PRIMITIVE,
    '糸': ITO_PRIMITIVE,
    '金': KIN_PRIMITIVE,
    '玉': GYOKU_PRIMITIVE,
    '文': BUN_PRIMITIVE,
    '正': SEI_PRIMITIVE,
    '宀': U_KANMURI_PRIMITIVE,
    '交': KOU_PRIMITIVE,
    '寸': SUN_PRIMITIVE,
    '丁': TEI_PRIMITIVE
  };

  // ============================================================
  // 共通部品の成り立ち説明（既存登録済みのキーは上書きしない）
  // ============================================================
  const componentOrigins = {
    '木': '大地に根をはり、枝を左右に広げて立つ木の形',
    '交': '両脚を大きく交差させた人の形。まじわり合うことを表す',
    '寸': '手首の脈を指先で測る手の形。長さの単位「寸」のもとになった',
    '田': '東西南北に区画された、稲を植える田んぼの形',
    '丁': '上に大きな頭を持つ、くぎ（釘）を真上から見た形',
    '宀': '家の屋根と左右に垂れる軒先を表す形。屋根・家の意味',
    '子': '大きな頭と両手を広げた、生まれたばかりの赤ん坊の形'
  };

  // ============================================================
  // 言語学的補足辞書 originNotes（? ダイアログ）
  // ============================================================
  const originNotes = {
    '出': {
      title: 'なぜ「出」がこの形・意味に？',
      sections: [
        {
          heading: '山が二つ重なった形ではない',
          body: '甲骨文の「出」は、くぼみ・穴を表す「凵（かんにょう）」の中に、足を表す「止」を描いた形でした。足がくぼみから外へ踏み出す様子が「出る」の原点で、山を二つ重ねた「山＋山」ではありません。'
        },
        {
          heading: '形の変化（足の形が省略された）',
          body: 'のちに足の形「止」がくずれ、上と下の二つの枠（山のような形と凵）だけが残って現在の「出」になりました。そのため今の字形だけを見ると、山が二つ重なったように見えてしまいます。'
        },
        {
          heading: '「出」を含む漢字',
          body: '「出」は内から外へ進み出るイメージを持ち、「出口」「外出」「出席」のように、くぼみから外へ踏み出す意味で使われています。'
        }
      ]
    },
    '気': {
      title: 'なぜ「気」がこの形・意味に？',
      sections: [
        {
          heading: '立ちのぼる湯気・雲気の形',
          body: 'もとの字は「气」で、立ちのぼる湯気や雲の流れを三本の曲線で描いた象形文字でした。そこに、ごはんを炊く湯気のエネルギーを表す「米」を組み合わせた旧字「氣」が生まれました。'
        },
        {
          heading: '旧字「氣」から「気」へ',
          body: '戦後に新字体が定められ、「氣」の中の「米」が簡単な「メ」の形に省略されて今の「気」になりました。今の形にはお米の名残はほとんどありませんが、「気力」「元気」のように、目に見えないエネルギーを表す字として使われています。'
        }
      ]
    },
    '金': {
      title: 'なぜ「金」がこの形・意味に？',
      sections: [
        {
          heading: '土の中の光る鉱石',
          body: '古い「金」は、土の中から掘り出したキラキラ光る金属の粒（砂金や銅の塊）を描いた字でした。下の「土」の上に、光る金属の粒を点で表していました。'
        },
        {
          heading: '鋳型の覆いと音「今」',
          body: 'やがて、金属を溶かして型に流し込む「覆い（屋根の形）」と、「今（キン）」の音を組み合わせて、今の「金」の形になりました。今でも「金」の下の二つの点は、光る金属の粒の名残とされています。'
        }
      ]
    },
    '玉': {
      title: 'なぜ「玉」がこの形・意味に？',
      sections: [
        {
          heading: 'ひもに通した宝石（ひすい）',
          body: '甲骨文の「玉」は、ひもに通した三つの美しい石（ひすい）を描いた象形文字でした。三本の横線は宝石、それを貫く縦線はひもを表します。'
        },
        {
          heading: '「王」との見分け方の点',
          body: 'のちに「王」と形がそっくりになったため、区別するために右下に点を一つ打つようになりました。これが今の「玉」です。「王」の三本の横線は間隔がほぼ同じですが、「玉」は右下の点で見分けます。'
        }
      ]
    },
    '名': {
      title: 'なぜ「名」がこの形・意味に？',
      sections: [
        {
          heading: '暗くなった夕暮れに声で名乗る',
          body: '「名」は、夕暮れの三日月を表す「夕」と、口を表す「口」を合わせた会意文字です。明かりのない暗い夕方、相手の顔が見えないので、口で「わたしは〜です」と名前を名乗ったことから「なまえ」の意味になりました。'
        },
        {
          heading: '「夕」と「口」の組み合わせ',
          body: '「夕」は日が暮れて薄暗くなった時刻、「口」は声を出すことを表します。夜になって姿が見えなくなっても、声で自分を示す言葉が「名」だというわけです。'
        }
      ]
    },
    '白': {
      title: 'なぜ「白」が白い色を表すの？',
      sections: [
        {
          heading: 'どんぐりの実・朝の光・頭骨',
          body: '「白」のもとについては諸説あります。皮をむいた白いどんぐりの実の形、朝日がのぼる白く輝く光の形、風化して白くなった頭骨の形など、どれも白い色を連想させる形から生まれたと考えられています。'
        },
        {
          heading: '音の「ハク」が数にも使われる',
          body: '「白」は音「ハク」をもつ字として、100を表す「百」の音の部分にも使われました。「白い色」の意味のほか、何もない・はっきりしたというイメージも広がっていきました。'
        }
      ]
    },
    '文': {
      title: 'なぜ胸の模様が「文」なの？',
      sections: [
        {
          heading: '胸に描いた入れ墨・あや模様',
          body: '「文」の原形は、立つ人の胸もとに、交差する線を描いて入れ墨（体に描くあや模様）を表した姿でした。そこから「美しい飾り」「あや模様」の意味になりました。'
        },
        {
          heading: '言葉のあやから文章・文化へ',
          body: '美しい模様や飾りから、「言葉のあや」「文字」へと意味が広がり、さらに文章・文化・学問を表す言葉へとつながりました。'
        }
      ]
    },
    '正': {
      title: 'なぜ目標へまっすぐ進む形が「正」なの？',
      sections: [
        {
          heading: '目標へ向かってまっすぐ進む足',
          body: '「正」の原形は、城壁や目標（口が「一」に変わった形）に向かって、足（止）がわき道にそれずまっすぐ進む姿を描いた字で、「征」の原字とも言われます。'
        },
        {
          heading: 'ただしい・年の初め「正月」',
          body: 'まっすぐ進んでゆきつくことから「ただしい」の意味になり、転じて年の初め、物事の始まりである「正月」を表すようにもなりました。'
        }
      ]
    },
    '学': {
      title: 'なぜ家＋子が「学」なの？',
      sections: [
        {
          heading: '旧字体「學」の上部は両手で組む形',
          body: '旧字体「學」の上部は、両手（臼）で交差した算木や、建物の木（爻）を組む形でした。手を使って先人の技をまねて組み立て、学ぶ姿を表していました。'
        },
        {
          heading: '3つの点「⺍」への省略',
          body: '上部の複雑な形は、のちに現代の3つの点「⺍」に省略され、屋根の「冖」と子「子」の下に置かれて今の「学」になりました。'
        }
      ]
    },
    '早': {
      title: 'なぜ朝日＋「十」で「早」なの？',
      sections: [
        {
          heading: '太陽の下に伸びる芽・光',
          body: '「早」は、太陽（日）の下に、殻を破って真っ先に芽を出す「甲」の形や、草の先端を表す形を添えた字とされます。朝、日がのぼる早い時刻を表しました。'
        },
        {
          heading: '字形の変化と形声字「草」の音',
          body: '下の部分は文字の整理が進んで「十」のように変化しました。この「早（ソウ）」の音は、形声文字「草」の音の部分にも使われています。'
        }
      ]
    },
    '交': {
      title: 'なぜ足を交差させた人が「交」なの？',
      sections: [
        {
          heading: '足を交差させて立つ人',
          body: '「交」の原形は、両足を大きく交差させて立つ人の姿を描いた字でした。足が組み合わさっていることから「まじわる」「かわす」の意味を表しました。'
        },
        {
          heading: '「校」で学び合う場に',
          body: '木と合わせた「校」では、木を組んだ建物を表し、そこに人々が交わって学び合う場＝学校の意味が生まれました。'
        }
      ]
    },
    '寸': {
      title: 'なぜ手首の脈の印が「寸」なの？',
      sections: [
        {
          heading: '手首から指一本分下の脈',
          body: '「寸」は、手首から指一本分下のところにある脈拍をはかる位置に印をつけた手の形を表しています。ここから長さの単位「一寸」の意味になりました。'
        },
        {
          heading: '手加減・きまりを表す部首に',
          body: '脈をはかる指のわずかな動きから、手加減やきまりを表す部首にもなり、「法」「守」などの字に使われています。'
        }
      ]
    },
    '丁': {
      title: 'なぜくぎの形が「丁」なの？',
      sections: [
        {
          heading: 'くぎの頭を真上から見た形',
          body: '「丁」の原形は、上に大きな頭をもつくぎ（釘）を、真上から見た形でした。くぎを打つときの音「トウ／チョウ」が、この字の音にもつながったとされます。'
        },
        {
          heading: '交わるあぜ道・街区へ',
          body: 'T字・十字に交わるあぜ道や区画を表すようになり、「町」「一丁目」のように街区や長さの単位を示す言葉にも使われるようになりました。'
        }
      ]
    },
    '字': {
      title: 'なぜ屋根＋子が「文字」の意味に？',
      sections: [
        {
          heading: '屋根の下で子を産み育てる',
          body: '「字」は、家の屋根（宀）の下で子ども（子）が生まれ育つ姿を表した字でした。ここから「増える」「名づける」という意味になりました。'
        },
        {
          heading: '記録されて増える「文字」へ',
          body: '生まれた子に名をつけ、その名を書き記すことから、「書き記されて増えていくもの」＝「文字」の意味に広がりました。'
        }
      ]
    },
    '音': {
      title: 'なぜ口＋印で「音」なの？',
      sections: [
        {
          heading: '「言」と同じ口と管楽器の形',
          body: '「音」の原形は、「言」と同じく、口と管楽器（または舌）の形を組み合わせたものでした。そこから声や音を出す様子を表しました。'
        },
        {
          heading: '口の中に横線1本を加える',
          body: '口の中に横線1本の印を加えることで、言葉にならない響き＝「音」を表すようになり、「言」と区別されるようになりました。'
        }
      ]
    },
    '赤': {
      title: 'なぜ「大」＋「火」が「赤」なの？',
      sections: [
        {
          heading: 'もとは「大」＋「火」の形',
          body: '「赤」の原形は、大きく広がる火「大」と「火」を合わせた形で、炎のように赤く燃える様子を表した字でした。'
        },
        {
          heading: '隷書・楷書で形が変化',
          body: '書体が隷書・楷書へ変化する過程で、上部の「大」が「土」に、下部の「火」が4本の線の形に変化し、今の「赤」の形になりました。'
        }
      ]
    },
    '本': {
      title: 'なぜ木に印がつくと「本（書物）」なの？',
      sections: [
        {
          heading: '木の根元に印をつけた「根本」',
          body: '「本」は、木の根元の部分に印（横線）をつけた形で、「ねもと」「根本」を表す字でした。そこから「もとになる大切なもの」の意味が生まれました。'
        },
        {
          heading: '巻物を数える単位から書物へ',
          body: '大切な書物が巻物として一巻ずつまとめられ、それを数える単位「本」として使われるうちに、「書物」そのものを表すようになりました。'
        }
      ]
    },
    '校': {
      title: 'なぜ「木」と「交」で「学校」なの？',
      sections: [
        {
          heading: '木を組んで作った学び舎',
          body: '「校」は、木を表す「木」と、音を表す「交（コウ）」を組み合わせた形声文字です。もとは木を組んで作った囲いや建物を表し、そこから学びのための建物＝学び舎を指すようになりました。'
        },
        {
          heading: '人が交わって学ぶ場所へ',
          body: '「交」は音「コウ」を表すとともに、人と人とが交わるという意味も持っています。先生と子どもたちが同じ建物の中で交わって教え学び合う場所へ意味が広がり、「学校」の「校」として使われるようになりました。'
        }
      ]
    },
    '町': {
      title: 'なぜ「田」と「丁」で「まち」なの？',
      sections: [
        {
          heading: '田んぼを区切るあぜ道と区画',
          body: '「町」は、田んぼを表す「田」と、音を表す「丁（チョウ）」を組み合わせた形声文字です。もとは田んぼの間を区切るあぜ道や、区切られた一画の土地を表していました。'
        },
        {
          heading: '人の集まる区画から街並みへ',
          body: '田んぼの区画が並ぶように家が立ち並ぶ区画を指すようになり、やがて人が集まって暮らす「まち」を表すようになりました。「丁」は音「チョウ」を表し、「一丁目」のような街区の言い方にも名残があります。'
        }
      ]
    },
    '村': {
      title: 'なぜ「木」と「寸」で「むら」なの？',
      sections: [
        {
          heading: '木が集まる場所に生まれた集落',
          body: '「村」は、木を表す「木」と、音を表す「寸（ソン）」を組み合わせた形声文字です。もとは木がたくさん集まって生い茂る場所を表し、そこに人が住みついて暮らす集落を指すようになりました。'
        },
        {
          heading: '音「ソン」を借りて「むら」に',
          body: '「寸」は音「ソン」を表し、木に囲まれた小さな集落という意味を支えています。田畑を耕しながら人々が寄り集まって暮らす場所が「むら」と呼ばれ、今の「村」の字になりました。'
        }
      ]
    }
  };

  // プリミティブ・辞書を先に登録（複合字の展開で参照するため）
  Core.registerPart({
    primitives: primitives,
    componentOrigins: componentOrigins,
    originNotes: originNotes
  });

  // ============================================================
  // 複合ヘルパー
  // ============================================================
  function inst(key, box, role, extra) {
    const opts = { box: box };
    if (role) opts.role = role;
    if (extra) Object.assign(opts, extra);
    return Core.instantiatePrimitive(key, opts);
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

  function memoOf(parts) {
    const mp = parts.map(function (t) {
      return typeof t === 'string' ? { text: t } : t;
    });
    return {
      memo: mp.map(function (p) { return p.text; }).join(''),
      memoParts: mp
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

  // ============================================================
  // 各字の造形（s0: 原形イラスト → s1: 古代文字 → s2: 現代漢字）
  // ============================================================

  // 音: 口・楽器から響きが広がる形（9画）
  const otoPart = {
    strokes: [
      stroke('main',
        'M 50 2 Q 58 4 52 12',
        'M 50 8 Q 56 12 50 18',
        'M 50 6 Q 52 10 48 16',
        { w0: 2.9, w1: 3.8, w2: 4.7 }),
      stroke('main',
        'M 12 26 Q 50 0 88 26',
        'M 24 22 Q 50 16 76 22',
        'M 20 22 L 82 22',
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      stroke('main',
        'M 26 28 Q 14 34 22 42',
        'M 34 28 Q 32 34 36 38',
        'M 34 28 Q 36 32 36 38',
        { w0: 2.8, w1: 3.7, w2: 4.6 }),
      stroke('main',
        'M 74 28 Q 86 34 78 42',
        'M 66 28 Q 68 34 64 38',
        'M 68 28 Q 66 32 64 38',
        { w0: 2.8, w1: 3.7, w2: 4.6 }),
      stroke('main',
        'M 14 48 Q 50 32 86 48',
        'M 20 44 Q 50 38 80 44',
        'M 16 44 L 86 44',
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      stroke('main',
        'M 22 58 Q 8 72 24 88',
        'M 28 54 Q 22 70 30 88',
        'M 28 54 L 28 88',
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      splitStroke('main',
        ['M 22 58 Q 50 42 78 58', 'M 78 58 Q 94 72 76 88'],
        ['M 28 54 Q 50 48 72 54', 'M 72 54 Q 78 70 70 88'],
        ['M 28 54 L 72 54', 'M 72 54 L 72 88'],
        [15, 14],
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      stroke('main',
        'M 34 70 Q 50 60 66 70',
        'M 28 70 L 72 72',
        'M 28 71 L 72 71',
        { w0: 2.8, w1: 3.8, w2: 4.7 }),
      stroke('main',
        'M 24 88 Q 50 100 76 88',
        'M 28 88 Q 50 92 72 88',
        'M 28 88 L 72 88',
        { w0: 2.8, w1: 3.8, w2: 4.7 })
    ],
    auxStrokes: [
      // 口から上へ広がる響きの波紋
      aux('M 28 16 Q 40 8 52 14', 'main', { anchor: 'start', width: 1.7, delay: 0.02, opacity: 0.65 }),
      aux('M 72 16 Q 60 8 48 14', 'main', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.65 }),
      aux('M 32 38 Q 42 30 50 32', 'main', { anchor: 'start', width: 1.6, delay: 0.05, opacity: 0.6 }),
      aux('M 68 38 Q 58 30 50 32', 'main', { anchor: 'start', width: 1.6, delay: 0.05, opacity: 0.6 }),
      // 開いた口の中の響き
      aux('M 36 80 Q 50 86 64 80', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.7 }),
      aux('M 44 74 Q 50 70 56 74', 'main', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.65 }),
      aux('M 4 40 L 12 42', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.6 }),
      aux('M 96 40 L 88 42', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.6 })
    ],
    fills: [
      { d: 'M 14 46 Q 50 4 86 46 Q 50 34 14 46 Z', role: 'sky', opacity: 0.14 },
      { d: 'M 24 60 Q 50 44 76 60 Q 80 74 74 86 Q 50 94 26 86 Q 20 74 24 60 Z', role: 'sun', opacity: 0.16 }
    ]
  };

  // 学: 屋根の下で両手で算木を組む下で子どもが学ぶ形（8画）
  const manabuKo = inst('子', { x: 8, y: 46, w: 84, h: 50 });
  const manabuTop = {
    strokes: [
      stroke('main',
        'M 24 8 Q 38 10 36 22',
        'M 30 12 Q 36 16 34 22',
        'M 28 10 L 34 20',
        { w0: 2.8, w1: 3.8, w2: 4.7 }),
      stroke('main',
        'M 50 2 Q 56 12 50 22',
        'M 50 10 Q 52 16 50 22',
        'M 50 8 L 50 20',
        { w0: 2.9, w1: 3.8, w2: 4.7 }),
      stroke('main',
        'M 76 8 Q 62 10 62 22',
        'M 70 12 Q 66 16 64 22',
        'M 72 8 Q 66 14 60 22',
        { w0: 2.8, w1: 3.8, w2: 4.7 }),
      stroke('main',
        'M 8 30 Q 10 40 22 48',
        'M 16 32 Q 16 38 22 44',
        'M 14 32 L 18 44',
        { w0: 2.8, w1: 3.7, w2: 4.6 }),
      splitStroke('main',
        ['M 10 34 Q 50 10 90 34', 'M 90 34 Q 96 44 84 52'],
        ['M 16 34 Q 50 24 84 34', 'M 84 34 Q 88 40 82 46'],
        ['M 14 34 L 86 34', 'M 86 34 L 84 46'],
        [20, 9],
        { w0: 2.9, w1: 3.9, w2: 4.8 })
    ],
    auxStrokes: [
      // 算木（屋根の下・子どもの顔から十分離した高い位置に小さく）
      aux('M 34 32 L 42 40', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.75 }),
      aux('M 42 32 L 34 40', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.75 }),
      aux('M 54 32 L 62 40', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.75 }),
      aux('M 62 32 L 54 40', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.75 }),
      // 算木を持つ両手
      aux('M 26 28 Q 30 32 34 36', 'main', { anchor: 'start', width: 2.0, delay: 0.05, opacity: 0.7 }),
      aux('M 74 28 Q 70 32 66 36', 'main', { anchor: 'start', width: 2.0, delay: 0.05, opacity: 0.7 })
    ],
    fills: [
      { d: 'M 14 34 Q 50 16 86 34 Q 90 34 86 44 L 14 44 Z', role: 'earth', opacity: 0.15 }
    ]
  };
  const manabuParts = mergeParts(manabuTop, manabuKo);

  // 気: 立ちのぼる雲気・湯気と米のエネルギー（6画）
  const kiPart = {
    strokes: [
      // 0: 第1画 ノ（原形:立ちのぼる湯気 → 古文字:雲気の払い → 篆・隷 → 漢字）
      Core.multiStroke('main', [
        'M 42 8 Q 30 14 22 28',
        'M 34 10 Q 28 18 22 28',
        'M 36 8 Q 30 16 22 26',
        'M 34.63 8.49 C 34.86 9.97 34.4 11.01 33.72 12.39 C 32.69 14.44 25.69 23.17 22.02 26.61'
      ], { w0: 2.9, w1: 3.9, w1b: 4.4, w2: 4.8 }),
      // 1: 第2画 上横
      Core.multiStroke('main', [
        'M 26 24 Q 48 18 74 26',
        'M 30 22 Q 50 16 72 22',
        'M 32 18 Q 48 14 66 16',
        'M 33.49 19.5 C 34.71 19.47 36.5 19.45 37.89 19.2 C 46.33 17.66 54.56 16.03 62.64 14.37 C 64.14 14.06 66.05 13.78 67.42 13.53'
      ], { w0: 2.9, w1: 3.9, w1b: 4.4, w2: 4.8 }),
      // 2: 第3画 中横
      Core.multiStroke('main', [
        'M 22 40 Q 50 32 80 40',
        'M 26 34 Q 48 28 72 34',
        'M 28 32 Q 48 26 66 28',
        'M 28.67 30.05 C 30.05 30.39 31.7 30.28 33.22 30.12 C 40.26 29.36 51.15 27.75 59.95 26.09 C 61.73 25.75 63.29 25.72 64.46 25.68'
      ], { w0: 2.8, w1: 3.8, w1b: 4.3, w2: 4.7 }),
      // 3: 第4画 横折彎鉤（原形:茶碗のふち → 古文字:流れる雲気 → 篆・隷:大きく湾曲して包む → 漢字）
      Core.multiStroke('main', [
        'M 12 48 Q 50 36 86 48 Q 90 68 78 86',
        'M 17 44 Q 50 36 76 42 Q 86 50 80 68 Q 78 78 86 84',
        'M 16 44 Q 46 34 74 40 Q 92 46 84 64 Q 76 84 90 86',
        'M 16.97 43.12 C 18.7 43.81 20.64 43.93 22.71 43.58 C 36.54 41.28 54.82 38.42 66.97 36.24 C 71.31 35.46 72.11 36.67 71.1 41.97 C 67.43 61.24 71.75 78.96 81.65 87.84 C 88.3 93.81 87.61 88.53 87.16 83.03'
      ], { w0: 2.9, w1: 3.9, w1b: 4.4, w2: 4.8 }),
      // 4: 第5画 メのノ（原形:左のお米の粒 → 古文字:米粒の気配 → 篆・隷 → 漢字）
      Core.multiStroke('main', [
        'M 52 48 Q 38 64 24 84',
        'M 50 46 Q 40 64 26 84',
        'M 50 50 Q 38 66 22 84',
        'M 52.29 47.48 C 52.4 48.96 52.14 50.26 51.38 51.83 C 45.41 64.22 36.93 75.92 23.62 85.55'
      ], { w0: 2.9, w1: 3.9, w1b: 4.4, w2: 4.8 }),
      // 5: 第6画 メの点（原形:右のお米の粒 → 古文字:米粒の気配 → 篆・隷 → 漢字）
      Core.multiStroke('main', [
        'M 30 58 Q 44 68 58 84',
        'M 30 58 Q 44 68 58 82',
        'M 30 56 Q 42 70 56 82',
        'M 27.52 58.49 C 38.07 62.39 50 71.56 57.11 83.03'
      ], { w0: 2.9, w1: 3.9, w1b: 4.4, w2: 4.8 })
    ],
    auxStrokes: [
      // 茶碗（縁・胴・高台）
      aux('M 22 70 Q 50 64 78 70', 'main', { anchor: 'start', width: 1.9, delay: 0.05, opacity: 0.75 }),
      aux('M 24 70 Q 30 88 50 92 Q 70 88 76 70', 'main', { anchor: 'start', width: 2.0, delay: 0.06, opacity: 0.75 }),
      aux('M 42 94 L 58 94', 'main', { anchor: 'start', width: 1.9, delay: 0.07, opacity: 0.7 }),
      // ご飯の山の輪郭と米粒の閉じ弧
      aux('M 26 68 Q 34 48 50 44 Q 66 48 74 68', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.65 }),
      aux('M 50 58 Q 50 52 48 48', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.7 }),
      aux('M 72 58 Q 70 52 58 49', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.7 }),
      // 湯気の細い渦と米粒のつぶ
      aux('M 48 34 Q 54 30 60 34', 'main', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.62 }),
      aux('M 36 56 L 39 61', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.65 }),
      aux('M 62 58 L 65 63', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.65 }),
      aux('M 34 80 Q 50 84 66 80', 'main', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.6 })
    ],
    fills: [
      { d: 'M 12 40 Q 2 26 18 16 Q 26 4 44 8 Q 56 0 70 8 Q 88 10 84 26 Q 92 42 74 46 Q 62 54 48 46 Q 34 54 22 46 Q 14 46 12 40 Z', role: 'sky', opacity: 0.18 },
      { d: 'M 50 44 Q 74 44 78 58 Q 78 70 50 72 Q 24 70 22 58 Q 26 44 50 44 Z', role: 'gold', opacity: 0.18 },
      { d: 'M 24 70 Q 50 66 76 70 Q 70 88 50 92 Q 30 88 24 70 Z', role: 'earth', opacity: 0.14 }
    ]
  };

  // 校: 木（意味）＋ 交（音）の形声文字（10画）
  const kouMoku = inst('木', { x: 0, y: 2, w: 46, h: 94 }, 'semantic');
  const kouKou = {
    strokes: [
      stroke('phonetic',
        'M 69 6 Q 79 6 79 16 Q 78 24 69 24 Q 60 23 60 15 Q 61 8 69 6',
        'M 68 8 Q 75 8 75 16 Q 72 21 66 19 Q 63 13 68 8',
        'M 68 8 Q 72 12 68 18',
        { w0: 2.9, w1: 3.8, w2: 4.7 }),
      stroke('phonetic',
        'M 42 30 Q 68 20 96 30',
        'M 46 26 Q 70 18 94 26',
        'M 46 22 L 94 22',
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      stroke('phonetic',
        'M 62 30 Q 46 34 38 48',
        'M 64 28 Q 52 36 44 46',
        'M 64 26 Q 56 36 48 44',
        { w0: 2.8, w1: 3.8, w2: 4.7 }),
      stroke('phonetic',
        'M 76 30 Q 92 34 100 48',
        'M 76 28 Q 86 36 92 46',
        'M 76 26 Q 84 34 92 42',
        { w0: 2.8, w1: 3.8, w2: 4.7 }),
      stroke('phonetic',
        'M 78 46 Q 68 64 50 72 Q 42 78 32 84',
        'M 78 42 Q 64 64 42 88',
        'M 78 42 Q 64 68 46 90',
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      stroke('phonetic',
        'M 56 46 Q 66 64 84 72 Q 92 78 100 84',
        'M 58 42 Q 72 66 94 88',
        'M 58 42 Q 74 68 96 90',
        { w0: 2.9, w1: 3.9, w2: 4.8 })
    ],
    auxStrokes: [
      // 顔と首
      aux('M 64 14 Q 66 12 68 14', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.75 }),
      aux('M 71 14 Q 73 12 75 14', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.03, opacity: 0.75 }),
      aux('M 65 19 Q 69 22 73 19', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.75 }),
      aux('M 66 24 L 66 28', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.65 }),
      aux('M 72 24 L 72 28', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.04, opacity: 0.65 }),
      // 足先
      aux('M 32 86 Q 28 88 24 86', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.65 }),
      aux('M 100 86 Q 96 88 92 86', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.65 })
    ],
    fills: [
      circleFill(69, 15, 10, 'phonetic', 0.2),
      { d: 'M 44 28 Q 68 20 96 28 Q 88 38 80 44 Q 88 56 100 82 Q 90 88 78 78 Q 68 68 66 58 Q 62 68 52 78 Q 42 88 32 84 Q 42 62 56 44 Q 48 38 44 28 Z', role: 'phonetic', opacity: 0.14 }
    ]
  };
  const kouParts = mergeParts(kouMoku, kouKou);

  // 字: 宀（意味）＋ 子（音）の形声文字（6画）
  const jiKan = inst('宀', { x: 2, y: -2, w: 96, h: 115 }, 'semantic');
  const jiKo = inst('子', { x: 8, y: 44, w: 84, h: 50 }, 'phonetic');
  const jiParts = mergeParts(jiKan, jiKo);

  // 出: くぼみ（凵）から足（止）が外へ踏み出す形（5画）
  const deruPart = {
    strokes: [
      // 0: 第1画 中央貫通縦（原形:踏み出す足 → 古文字:上半分に留まる → 篆・隷:下へ伸びる → 漢字）
      Core.multiStroke('main', [
        'M 46 8 Q 56 22 48 38 Q 42 52 50 66',
        'M 50 12 Q 50 28 50 44',
        'M 48 12 Q 50 42 50 72',
        'M 48.4 12.28 C 49.71 13.58 50.11 14.94 50.11 17.15 C 50.11 20.06 50.28 73.85 50.28 79.82'
      ], { w0: 3.0, w1: 3.9, w1b: 4.4, w2: 5.0 }),
      // 1: 第2画 上凵の左縦折
      Core.multiStroke('main', [
        'M 18 26 Q 12 40 24 52 Q 46 58 72 46',
        'M 28 22 Q 20 32 28 42 Q 44 46 58 40',
        'M 24 30 Q 20 44 28 48 Q 50 52 76 45',
        'M 26.62 33.15 C 27.52 34.17 27.75 35.78 27.6 36.85 C 27.23 39.44 26.66 43.89 25.05 49.15 C 24.65 50.44 25.11 51.75 26.47 51.34 C 36.2 48.37 57.57 46.45 77.82 45.58'
      ], { w0: 2.9, w1: 3.9, w1b: 4.4, w2: 4.8 }),
      // 2: 第3画 上凵の右縦
      Core.multiStroke('main', [
        'M 80 22 Q 86 36 76 48',
        'M 74 22 Q 78 32 68 42',
        'M 81 27 Q 82 38 78 47',
        'M 79.18 28.1 C 80.05 29.36 80.26 30.85 80.05 32.57 C 79.48 37.27 79.26 39.06 78.52 44.94 C 78.39 46.03 78.21 46.68 78.06 48.06'
      ], { w0: 2.8, w1: 3.8, w1b: 4.3, w2: 4.7 }),
      // 3: 第4画 下凵の左縦折
      Core.multiStroke('main', [
        'M 16 60 Q 8 76 22 90 Q 50 98 84 84',
        'M 20 66 Q 16 78 26 86 Q 50 92 78 82',
        'M 22 64 Q 18 78 28 86 Q 52 90 78 80',
        'M 23.18 65.26 C 24.2 66.28 24.65 67.77 24.39 69.19 C 23.9 71.76 23.22 77.38 21.61 82.63 C 21.21 83.93 22.13 85.49 23.49 85.06 C 35.32 81.31 61.93 79.36 78.05 78.61'
      ], { w0: 2.9, w1: 3.9, w1b: 4.4, w2: 4.8 }),
      // 4: 第5画 下凵の右縦
      Core.multiStroke('main', [
        'M 84 58 Q 94 74 82 90',
        'M 78 62 Q 82 74 78 86',
        'M 79 61 Q 80 74 79 86',
        'M 78.04 61.36 C 79.01 62.72 79.47 64.22 79.36 66.28 C 79.11 70.69 79.15 74.67 78.94 78.68 C 78.87 80.09 78.79 81.59 78.67 83.26'
      ], { w0: 2.8, w1: 3.8, w1b: 4.3, w2: 4.7 })
    ],
    auxStrokes: [
      // 足の指（つま先の先端に並ぶ）
      aux('M 56 10 Q 60 4 66 8', 'main', { anchor: 'start', width: 1.8, delay: 0.02, opacity: 0.78 }),
      aux('M 66 12 Q 70 6 76 12', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.75 }),
      aux('M 76 16 Q 82 10 88 18', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.7 }),
      // 足の甲の内側の線
      aux('M 46 24 Q 50 34 44 42', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.68 }),
      // 地面の表面（くぼみの縁）
      aux('M 2 58 Q 8 56 14 56', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.65 }),
      aux('M 84 56 Q 92 54 98 56', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.65 })
    ],
    fills: [
      { d: 'M 16 66 Q 50 82 84 66 Q 90 80 82 90 Q 50 98 16 90 Q 8 78 16 66 Z', role: 'earth', opacity: 0.18 },
      { d: 'M 40 16 Q 64 6 82 22 Q 86 34 74 42 Q 56 46 36 44 Q 24 34 40 16 Z', role: 'sun', opacity: 0.15 }
    ]
  };

  // 青: 芽生える草木（生）と澄んだ井戸・丹砂の泉（8画）
  const aoPart = {
    strokes: [
      stroke('main',
        'M 12 18 Q 46 0 84 20',
        'M 20 16 Q 50 8 80 16',
        'M 20 14 L 80 14',
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      // 2画目: 縦（正式筆順2:上縦）
      stroke('main',
        'M 50 8 Q 68 28 48 46',
        'M 50 12 Q 54 30 50 46',
        'M 50 14 L 50 44',
        { w0: 3.0, w1: 4.0, w2: 5.0 }),
      // 3画目: 中横（正式筆順3:中横）
      stroke('main',
        'M 20 34 Q 50 14 80 32',
        'M 26 30 Q 50 22 74 30',
        'M 26 28 L 74 28',
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      stroke('main',
        'M 10 50 Q 50 30 90 46',
        'M 14 46 Q 50 40 86 46',
        'M 14 44 L 86 44',
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      stroke('main',
        'M 26 56 Q 10 72 28 90',
        'M 26 56 Q 20 72 26 88',
        'M 26 56 L 26 88',
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      splitStroke('main',
        ['M 24 56 Q 50 40 76 56', 'M 76 56 Q 92 72 76 90'],
        ['M 26 56 Q 50 50 74 56', 'M 74 56 Q 80 72 74 88'],
        ['M 26 56 L 74 56', 'M 74 56 L 74 88 Q 74 92 66 88'],
        [15, 14],
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      stroke('main',
        'M 18 68 Q 50 56 82 70',
        'M 36 70 Q 50 64 64 70',
        'M 26 70 L 74 70',
        { w0: 2.8, w1: 3.8, w2: 4.7 }),
      stroke('main',
        'M 20 90 Q 50 102 80 88',
        'M 26 88 Q 50 92 74 88',
        'M 26 86 L 74 86',
        { w0: 2.8, w1: 3.8, w2: 4.7 })
    ],
    auxStrokes: [
      // 若草の葉脈
      aux('M 50 26 Q 42 20 34 22', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.65 }),
      aux('M 50 26 Q 58 20 66 22', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.65 }),
      // 井戸の水しぶき
      aux('M 38 64 Q 44 60 50 64', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.7 }),
      aux('M 58 64 Q 64 60 70 64', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.7 }),
      aux('M 46 78 Q 50 74 54 78', 'main', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.6 })
    ],
    fills: [
      { d: 'M 50 10 Q 64 24 58 34 Q 50 26 42 34 Q 36 24 50 10 Z', role: 'foliage', opacity: 0.2 },
      { d: 'M 28 60 Q 50 52 72 60 L 72 86 Q 50 92 28 86 Z', role: 'water', opacity: 0.16 },
      circleFill(50, 72, 7, 'gold', 0.22)
    ]
  };

  // 赤: 大きな火（大＋火）が赤々と燃える形（7画）
  const akaPart = {
    strokes: [
      // 0: 第1画 上横（原形:炎の頂 → 古文字:大の横 → 篆・隷:土の上横 → 漢字）
      Core.multiStroke('main', [
        'M 20 24 Q 50 4 80 24',
        'M 26 18 Q 50 14 74 18',
        'M 28 24 Q 50 20 72 24',
        'M 27.64 26.99 C 29.98 27.58 32.39 27.43 34.76 27.13 C 43.5 26 55.99 23.58 63.76 22.98 C 66.06 22.81 68.26 22.86 70.53 23.21'
      ], { w0: 2.9, w1: 3.9, w1b: 4.4, w2: 4.8 }),
      // 1: 第2画 土縦
      Core.multiStroke('main', [
        'M 48 8 Q 56 22 48 40',
        'M 50 4 L 50 26',
        'M 49 10 Q 49 26 50 42',
        'M 47.93 11.42 C 49.33 12.83 49.77 14.68 49.77 16.06 C 49.77 19.11 49.81 39.17 49.77 40.14'
      ], { w0: 3.0, w1: 4.0, w1b: 4.5, w2: 5.0 }),
      // 2: 第3画 長横（古文字:大の腕 → 篆・隷:土の長横 → 漢字）
      Core.multiStroke('main', [
        'M 10 50 Q 50 30 90 50',
        'M 18 36 Q 50 16 82 36',
        'M 14 46 Q 50 40 86 44',
        'M 13.19 45.11 C 15.61 45.64 17.76 45.94 22.48 45.23 C 39.45 42.66 59.44 39.72 75.91 38.38 C 78.96 38.13 82.14 37.77 85.2 38.1'
      ], { w0: 2.9, w1: 3.9, w1b: 4.4, w2: 4.8 }),
      // 3: 第4画 中央左払い（原形:人の脚 → 古文字:火の左払い → 篆・隷 → 漢字）
      Core.multiStroke('main', [
        'M 44 46 Q 30 64 10 86',
        'M 52 48 Q 40 64 24 78',
        'M 40 48 Q 38 68 30 86',
        'M 39.25 45.77 C 40.14 46.9 40.37 48.61 40.35 49.93 C 40.15 64.44 40.49 73.84 32.35 84.62'
      ], { w0: 2.9, w1: 3.9, w1b: 4.4, w2: 4.8 }),
      // 4: 第5画 中央右縦鉤
      Core.multiStroke('main', [
        'M 50 42 Q 56 64 48 86 Q 44 92 36 86',
        'M 52 48 Q 56 68 52 83 Q 48 89 40 86',
        'M 56 44 Q 58 66 55 82 Q 52 88 44 85',
        'M 55.98 42.96 C 57.26 44.24 57.83 45.64 57.83 47.57 C 57.83 59.97 57.77 75.5 57.77 80.05 C 57.77 91.28 54.37 85.32 51.61 82.57'
      ], { w0: 3.0, w1: 4.0, w1b: 4.5, w2: 5.1 }),
      // 5: 第6画 左外点
      Core.multiStroke('main', [
        'M 30 58 Q 22 68 16 78',
        'M 30 56 Q 24 66 18 76',
        'M 26 60 Q 22 70 18 78',
        'M 26.17 58.61 C 26.5 59.74 26.4 60.73 26.16 61.53 C 24.66 66.51 22.1 70.64 17.66 76.15'
      ], { w0: 2.8, w1: 3.8, w1b: 4.3, w2: 4.6 }),
      // 6: 第7画 右外点
      Core.multiStroke('main', [
        'M 70 58 Q 78 68 84 78',
        'M 70 56 Q 76 66 82 76',
        'M 72 60 Q 78 70 82 78',
        'M 72.27 58.56 C 75.81 62.16 80.62 70.41 82.34 76.15'
      ], { w0: 2.8, w1: 3.8, w1b: 4.3, w2: 4.6 })
    ],
    auxStrokes: [
      // 火の粉
      aux(circleFill(28, 60, 2.6, 'main', 0.05).d, 'main', { anchor: 'start', width: 1.6, delay: 0.04, opacity: 0.75 }),
      aux(circleFill(74, 66, 2.4, 'main', 0.05).d, 'main', { anchor: 'start', width: 1.6, delay: 0.05, opacity: 0.75 }),
      aux(circleFill(60, 84, 2.2, 'main', 0.05).d, 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.65 }),
      // 内炎のゆらめき
      aux('M 42 62 Q 38 74 44 84', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.65 }),
      aux('M 58 62 Q 62 74 56 84', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.65 }),
      // 人の腕（大）
      aux('M 32 34 Q 40 40 42 44', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.6 }),
      aux('M 68 34 Q 60 40 58 44', 'main', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.6 })
    ],
    fills: [
      { d: 'M 50 46 Q 76 44 84 62 Q 88 80 64 90 Q 36 96 20 82 Q 12 66 28 52 Q 36 66 50 46 Z', role: 'sun', opacity: 0.2 },
      circleFill(50, 68, 12, 'gold', 0.18)
    ]
  };

  // 早: 草や甲冑（十）の上にいち早く昇る朝日（日）（6画）
  const hayaiHi = inst('日', { x: 12, y: 2, w: 76, h: 48 }, 'main');
  const hayaiJu = {
    strokes: [
      stroke('main',
        'M 12 66 Q 50 54 88 66',
        'M 14 64 Q 50 58 86 64',
        'M 14 62 L 86 62',
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      stroke('main',
        'M 50 48 Q 62 70 44 92',
        'M 50 48 Q 54 70 50 92',
        'M 50 48 L 50 92',
        { w0: 3.0, w1: 4.0, w2: 5.0 })
    ],
    auxStrokes: [
      // 草の葉と甲冑の縁
      aux('M 30 70 Q 26 78 30 86', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.65 }),
      aux('M 70 70 Q 74 78 70 86', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.65 }),
      aux('M 40 76 Q 44 84 40 90', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.6 }),
      aux('M 60 76 Q 56 84 60 90', 'main', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.6 })
    ],
    fills: [
      { d: 'M 12 66 Q 50 56 88 66 Q 84 84 50 90 Q 16 84 12 66 Z', role: 'foliage', opacity: 0.15 }
    ]
  };
  const hayaiParts = mergeParts(hayaiHi, hayaiJu);

  // 村: 木（意味）＋ 寸（音）の形声文字（7画）
  const muraMoku = inst('木', { x: 0, y: 2, w: 46, h: 94 }, 'semantic');
  const muraSon = {
    strokes: [
      stroke('phonetic',
        'M 48 28 Q 74 -2 98 28',
        'M 52 24 Q 74 16 94 24',
        'M 52 24 L 94 24',
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      splitStroke('phonetic',
        ['M 80 10 Q 100 44 70 72', 'M 70 72 Q 78 94 50 84'],
        ['M 74 14 Q 82 46 74 82', 'M 74 82 Q 70 88 62 84'],
        ['M 74 14 L 74 86', 'M 74 86 Q 70 92 62 88'],
        [21, 8],
        { w0: 3.0, w1: 3.9, w2: 4.9 }),
      stroke('phonetic',
        'M 50 42 Q 38 52 56 54 Q 70 56 72 64',
        'M 56 46 Q 62 52 66 58',
        'M 56 44 Q 62 50 66 58',
        { w0: 2.8, w1: 3.7, w2: 4.6 })
    ],
    auxStrokes: [
      aux('M 58 30 Q 62 40 58 46', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.7 }),
      aux('M 68 28 Q 72 38 68 46', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.7 }),
      aux('M 78 28 Q 82 38 78 46', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.65 }),
      aux('M 60 66 Q 66 62 72 66', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.7 }),
      aux('M 60 74 Q 66 70 72 74', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.6 })
    ],
    fills: [
      { d: 'M 52 26 Q 74 6 94 26 Q 86 48 88 72 Q 76 82 62 72 Q 58 46 52 26 Z', role: 'phonetic', opacity: 0.14 }
    ]
  };
  const muraParts = mergeParts(muraMoku, muraSon);

  // 町: 田（意味）＋ 丁（音）の形声文字（7画）
  const machiTa = inst('田', { x: 0, y: 8, w: 48, h: 84 }, 'semantic');
  // 町の第3画（中縦）・第4画（中横）を KanjiVG['町'] の筆順に合わせる（田の並びに依存せず幾何で判定）
  (function ensureMachiTaStrokeOrder() {
    const st = machiTa.strokes;
    if (!st || st.length !== 5) return;
    const s2 = st[2].s2 || st[2].stages[st[2].stages.length - 1];
    const dx = Math.abs(s2[27][0] - s2[0][0]);
    const dy = Math.abs(s2[27][1] - s2[0][1]);
    if (dy < dx) {
      const tmp = st[2];
      st[2] = st[3];
      st[3] = tmp;
    }
  })();
  const machiTei = {
    strokes: [
      stroke('phonetic',
        'M 50 24 Q 74 -2 98 24',
        'M 52 22 Q 74 10 96 22',
        'M 52 22 L 94 22',
        { w0: 2.9, w1: 3.9, w2: 4.8 }),
      splitStroke('phonetic',
        ['M 78 18 Q 62 46 80 68', 'M 80 68 Q 84 86 56 90'],
        ['M 74 20 Q 82 54 72 86', 'M 72 86 Q 66 92 58 86'],
        ['M 74 22 L 74 86', 'M 74 86 Q 70 92 62 88'],
        [21, 8],
        { w0: 3.0, w1: 3.9, w2: 4.9 })
    ],
    auxStrokes: [
      aux('M 58 20 Q 70 12 84 18', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.65 }),
      aux('M 70 44 Q 64 54 70 64', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.6 }),
      aux('M 64 78 Q 72 80 78 76', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.6 })
    ],
    fills: [
      { d: 'M 54 22 Q 74 4 94 22 Q 86 40 74 40 Q 60 38 54 22 Z', role: 'phonetic', opacity: 0.18 }
    ]
  };
  const machiParts = mergeParts(machiTa, machiTei);

  // 本: 木の根元に印をつけた形（5画）
  const honMoku = inst('木', { x: 0, y: 0, w: 100, h: 100 }, 'main');
  const honMark = {
    strokes: [
      stroke('main',
        'M 50 66 Q 86 68 86 84 Q 50 102 14 84 Q 14 68 50 66',
        'M 30 74 Q 50 64 70 74',
        'M 36 70 L 64 70',
        { w0: 2.9, w1: 3.8, w2: 4.8 })
    ],
    auxStrokes: [
      aux('M 50 90 L 50 98', 'main', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.65 }),
      aux('M 26 88 Q 32 92 30 98', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.6 }),
      aux('M 74 88 Q 68 92 70 98', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.6 })
    ],
    fills: [
      circleFill(50, 84, 15, 'sun', 0.16)
    ]
  };
  const honParts = mergeParts(honMoku, honMark);

  // 名: 夕暮れの三日月（夕）の下で口（口）で名前を名乗る形（6画）
  const naYuu = inst('夕', { x: 14, y: 2, w: 74, h: 46 });
  const naKou = inst('口', { x: 10, y: 50, w: 80, h: 42 });
  const naParts = mergeParts(naYuu, naKou);

  // ============================================================
  // 収録アイテム（20字）
  // ============================================================
  const items = [
    {
      char: '音',
      grade: 1,
      gyo: 'あ',
      sortKana: 'おと',
      on: ['オン', 'イン'],
      kun: ['おと', 'ね'],
      category: '指事',
      memo: '口や楽器から響きが広がる形に、印を加えた字',
      memoParts: [{ text: '口や楽器から響きが広がる形に、印を加えた字' }],
      strokes: otoPart.strokes,
      auxStrokes: otoPart.auxStrokes,
      fills: otoPart.fills
    },
    {
      char: '学',
      grade: 1,
      gyo: 'ま',
      sortKana: 'まなぶ',
      on: ['ガク'],
      kun: ['まな・ぶ'],
      category: '会意',
      memo: '屋根の下で、両手で算木を組んで子どもが学ぶ形',
      memoParts: [
        { text: '屋根の下で、' },
        { text: '両手で算木を組んで' },
        { text: '子どもが学ぶ形' }
      ],
      strokes: manabuParts.strokes,
      auxStrokes: manabuParts.auxStrokes,
      fills: manabuParts.fills
    },
    {
      char: '気',
      grade: 1,
      gyo: 'か',
      sortKana: 'き',
      stageLabels: ['原形', '古文字', '篆・隷', '漢字'],
      on: ['キ', 'ケ'],
      kun: [],
      category: '会意',
      memo: '立ちのぼる雲気や湯気に、米のエネルギーを合わせた字',
      memoParts: [{ text: '立ちのぼる雲気や湯気に、米のエネルギーを合わせた字' }],
      strokes: kiPart.strokes,
      auxStrokes: kiPart.auxStrokes,
      fills: kiPart.fills
    },
    {
      char: '玉',
      grade: 1,
      gyo: 'た',
      sortKana: 'たま',
      on: ['ギョク'],
      kun: ['たま'],
      category: '象形',
      memo: 'ひもに通した三つの宝石（ひすい）の形から生まれた字',
      memoParts: [{ text: 'ひもに通した三つの宝石（ひすい）の形から生まれた字' }],
      strokes: GYOKU_PRIMITIVE.strokes,
      auxStrokes: GYOKU_PRIMITIVE.auxStrokes,
      fills: GYOKU_PRIMITIVE.fills
    },
    {
      char: '金',
      grade: 1,
      gyo: 'か',
      sortKana: 'かね',
      on: ['キン', 'コン'],
      kun: ['かね', 'かな'],
      category: '象形',
      memo: '覆い（鋳型）の下の土と、キラキラ光る金属の粒の形',
      memoParts: [{ text: '覆い（鋳型）の下の土と、キラキラ光る金属の粒の形' }],
      strokes: KIN_PRIMITIVE.strokes,
      auxStrokes: KIN_PRIMITIVE.auxStrokes,
      fills: KIN_PRIMITIVE.fills
    },
    {
      char: '校',
      grade: 1,
      gyo: 'か',
      sortKana: 'こう',
      on: ['コウ'],
      kun: [],
      category: '形声',
      semanticPart: '木',
      phoneticPart: '交',
      memo: '木（きへん）の意味と、音を表す「コウ（交）」を合わせた字',
      memoParts: [
        { text: '木（きへん）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'コウ（交）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: kouParts.strokes,
      auxStrokes: kouParts.auxStrokes,
      fills: kouParts.fills
    },
    {
      char: '糸',
      grade: 1,
      gyo: 'あ',
      sortKana: 'いと',
      on: ['シ'],
      kun: ['いと'],
      category: '象形',
      memo: 'より合わせた絹糸の束の形から生まれた字',
      memoParts: [{ text: 'より合わせた絹糸の束の形から生まれた字' }],
      strokes: ITO_PRIMITIVE.strokes,
      auxStrokes: ITO_PRIMITIVE.auxStrokes,
      fills: ITO_PRIMITIVE.fills
    },
    {
      char: '字',
      grade: 1,
      gyo: 'さ',
      sortKana: 'じ',
      on: ['ジ'],
      kun: ['あざ'],
      category: '形声',
      noteKey: '字',
      semanticPart: '宀',
      phoneticPart: '子',
      memo: '家の屋根（宀）の意味と、音を表す「シ→ジ（子）」を合わせた字',
      memoParts: [
        { text: '家の屋根（宀）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'シ→ジ（子）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: jiParts.strokes,
      auxStrokes: jiParts.auxStrokes,
      fills: jiParts.fills
    },
    {
      char: '車',
      grade: 1,
      gyo: 'か',
      sortKana: 'くるま',
      on: ['シャ'],
      kun: ['くるま'],
      category: '象形',
      memo: '真上から見た二輪の馬車の形から生まれた字',
      memoParts: [{ text: '真上から見た二輪の馬車の形から生まれた字' }],
      strokes: SHA_PRIMITIVE.strokes,
      auxStrokes: SHA_PRIMITIVE.auxStrokes,
      fills: SHA_PRIMITIVE.fills
    },
    {
      char: '出',
      grade: 1,
      gyo: 'た',
      sortKana: 'でる',
      stageLabels: ['原形', '古文字', '篆・隷', '漢字'],
      on: ['シュツ', 'スイ'],
      kun: ['で・る', 'だ・す'],
      category: '会意',
      memo: 'くぼみ（凵）から足（止）が外へ踏み出す形から生まれた字',
      memoParts: [
        { text: 'くぼみ（凵）から' },
        { text: '足（止）が外へ踏み出す形' },
        { text: 'から生まれた字' }
      ],
      strokes: deruPart.strokes,
      auxStrokes: deruPart.auxStrokes,
      fills: deruPart.fills
    },
    {
      char: '正',
      grade: 1,
      gyo: 'た',
      sortKana: 'ただしい',
      on: ['セイ', 'ショウ'],
      kun: ['ただ・しい', 'まさ'],
      category: '会意',
      memo: '目印の線に向かって足がまっすぐ進む形から生まれた字',
      memoParts: [{ text: '目印の線に向かって足がまっすぐ進む形から生まれた字' }],
      strokes: SEI_PRIMITIVE.strokes,
      auxStrokes: SEI_PRIMITIVE.auxStrokes,
      fills: SEI_PRIMITIVE.fills
    },
    {
      char: '青',
      grade: 1,
      gyo: 'あ',
      sortKana: 'あお',
      on: ['セイ', 'ショウ'],
      kun: ['あお', 'あお・い'],
      category: '会意',
      memo: '芽生える草木（生）と澄んだ井戸・丹砂の泉を合わせた字',
      memoParts: [
        { text: '芽生える草木（生）と' },
        { text: '澄んだ井戸・丹砂の泉を合わせた字' }
      ],
      strokes: aoPart.strokes,
      auxStrokes: aoPart.auxStrokes,
      fills: aoPart.fills
    },
    {
      char: '赤',
      grade: 1,
      gyo: 'あ',
      sortKana: 'あか',
      stageLabels: ['原形', '古文字', '篆・隷', '漢字'],
      on: ['セキ', 'シャク'],
      kun: ['あか', 'あか・い'],
      category: '会意',
      memo: '大きな火（大＋火）が赤々と燃える形から生まれた字',
      memoParts: [{ text: '大きな火（大＋火）が赤々と燃える形から生まれた字' }],
      strokes: akaPart.strokes,
      auxStrokes: akaPart.auxStrokes,
      fills: akaPart.fills
    },
    {
      char: '早',
      grade: 1,
      gyo: 'は',
      sortKana: 'はやい',
      on: ['ソウ', 'サッ'],
      kun: ['はや・い', 'はや'],
      category: '会意',
      memo: '草や甲冑（十）の上にいち早く昇る朝日（日）の形',
      memoParts: [
        { text: '草や甲冑（十）の上に' },
        { text: 'いち早く昇る朝日（日）の形' }
      ],
      strokes: hayaiParts.strokes,
      auxStrokes: hayaiParts.auxStrokes,
      fills: hayaiParts.fills
    },
    {
      char: '村',
      grade: 1,
      gyo: 'ま',
      sortKana: 'むら',
      on: ['ソン'],
      kun: ['むら'],
      category: '形声',
      semanticPart: '木',
      phoneticPart: '寸',
      memo: '木（きへん）の意味と、音を表す「ソン（寸）」を合わせた字',
      memoParts: [
        { text: '木（きへん）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'ソン（寸）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: muraParts.strokes,
      auxStrokes: muraParts.auxStrokes,
      fills: muraParts.fills
    },
    {
      char: '町',
      grade: 1,
      gyo: 'ま',
      sortKana: 'まち',
      on: ['チョウ'],
      kun: ['まち'],
      category: '形声',
      semanticPart: '田',
      phoneticPart: '丁',
      memo: '田んぼ（田）の意味と、音を表す「チョウ（丁）」を合わせた字',
      memoParts: [
        { text: '田んぼ（田）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'チョウ（丁）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: machiParts.strokes,
      auxStrokes: machiParts.auxStrokes,
      fills: machiParts.fills
    },
    {
      char: '白',
      grade: 1,
      gyo: 'さ',
      sortKana: 'しろ',
      on: ['ハク', 'ビャク'],
      kun: ['しろ', 'しろ・い'],
      category: '象形',
      memo: '白く輝く太陽の光や、白いどんぐりの実の形から生まれた字',
      memoParts: [{ text: '白く輝く太陽の光や、白いどんぐりの実の形から生まれた字' }],
      strokes: HAKU_PRIMITIVE.strokes,
      auxStrokes: HAKU_PRIMITIVE.auxStrokes,
      fills: HAKU_PRIMITIVE.fills
    },
    {
      char: '文',
      grade: 1,
      gyo: 'は',
      sortKana: 'ぶん',
      on: ['ブン', 'モン'],
      kun: ['ふみ'],
      category: '象形',
      memo: '胸に描かれた交差するあや模様の形から生まれた字',
      memoParts: [{ text: '胸に描かれた交差するあや模様の形から生まれた字' }],
      strokes: BUN_PRIMITIVE.strokes,
      auxStrokes: BUN_PRIMITIVE.auxStrokes,
      fills: BUN_PRIMITIVE.fills
    },
    {
      char: '本',
      grade: 1,
      gyo: 'は',
      sortKana: 'ほん',
      on: ['ホン'],
      kun: ['もと'],
      category: '指事',
      memo: '木の根元に印をつけて、もとを表した字',
      memoParts: [{ text: '木の根元に印をつけて、もとを表した字' }],
      strokes: honParts.strokes,
      auxStrokes: honParts.auxStrokes,
      fills: honParts.fills
    },
    {
      char: '名',
      grade: 1,
      gyo: 'な',
      sortKana: 'な',
      on: ['メイ', 'ミョウ'],
      kun: ['な'],
      category: '会意',
      memo: '夕暮れの三日月（夕）の下で、口（口）で名前を名乗る形',
      memoParts: [
        { text: '夕暮れの三日月（夕）の下で、' },
        { text: '口（口）で名前を名乗る形' }
      ],
      strokes: naParts.strokes,
      auxStrokes: naParts.auxStrokes,
      fills: naParts.fills
    }
  ];

  // ------------------------------------------------------------
  // 単体漢字プリミティブ10種と全20字の最終段階を KanjiVG 現代日本字形へ統一
  // ------------------------------------------------------------
  ['白', '車', '糸', '金', '玉', '文', '正', '交', '寸', '丁'].forEach(function (key) {
    Core.withKvgModern(primitives[key], key);
  });
  items.forEach(function (it) {
    if (it && it.char) Core.withKvgModern(it, it.char);
  });

  Core.registerPart({ items: items });
})();
