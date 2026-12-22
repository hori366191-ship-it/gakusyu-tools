/* 漢字の成り立ち（app17）— 2年 暮らし・学校・建物・道具グループ（27字）
 * 分割パーツとして Core.registerPart で登録する。
 * 原形・古文字は絵・象形として独自に造形し、最終段階は KanjiVG 現代日本字形へ withKvgModern で統一する。
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');
  const stroke = Core.stroke;
  const multiStroke = Core.multiStroke;
  const aux = Core.aux;
  const arcPath = Core.arcPath;
  const DUMMY = 'M 10 10 L 90 90';

  // 構成パーツを組み立てる（プリミティブは原形・古文字の絵をそのまま取り込む）
  function makeItem(meta, parts, extras) {
    const strokes = [];
    const auxStrokes = [];
    const fills = [];
    parts.forEach(function (p) {
      if (p.prim) {
        // useBox: 指定ボックスへ拡縮して配置（左右分離用のオプトイン。未指定は従来どおり）
        const primOpts = p.useBox
          ? { box: { x: p.box[0], y: p.box[1], w: p.box[2], h: p.box[3] }, role: p.role }
          : { x: p.box[0], y: p.box[1], w: p.box[2], h: p.box[3], role: p.role };
        const r = Core.instantiatePrimitive(p.prim, primOpts);
        for (let i = 0; i < r.strokes.length; i++) strokes.push(r.strokes[i]);
        for (let i = 0; i < r.auxStrokes.length; i++) auxStrokes.push(r.auxStrokes[i]);
        for (let i = 0; i < r.fills.length; i++) fills.push(r.fills[i]);
      } else if (p.s1b) {
        strokes.push(multiStroke(p.role, [p.s0, p.s1, p.s1b, DUMMY], p.opts || {}));
      } else {
        strokes.push(stroke(p.role, p.s0, p.s1, DUMMY, p.opts || {}));
      }
    });
    if (extras && extras.aux) {
      for (let i = 0; i < extras.aux.length; i++) auxStrokes.push(extras.aux[i]);
    }
    if (extras && extras.fills) {
      for (let i = 0; i < extras.fills.length; i++) fills.push(extras.fills[i]);
    }
    const item = Object.assign({}, meta, {
      strokes: strokes,
      auxStrokes: auxStrokes,
      fills: fills
    });
    return item;
  }

  const items = [
    makeItem({
      "char": "家",
      "grade": 2,
      "gyo": "あ",
      "sortKana": "いえ",
      "stageLabels": [
        "原形",
        "古文字",
        "篆・隷",
        "漢字"
      ],
      "on": [
        "カ",
        "ケ"
      ],
      "kun": [
        "いえ",
        "や"
      ],
      "category": "会意",
      "noteKey": "家",
      "memo": "屋根（宀）の下に豚（豕）がいる形から生まれた字",
      "memoParts": [
        {
          "text": "屋根（宀）の下に豚（豕）がいる形から生まれた字"
        }
      ]
    }, [
      { role: "main", s0: "M 50 2 Q 56 10 50 20", s1: "M 50 8 Q 52 14 50 20", s1b: "M 49 8 Q 52 14 50 22" },
      { role: "main", s0: "M 32 14 Q 16 26 4 42", s1: "M 28 20 Q 20 28 12 38", s1b: "M 25 20 Q 18 28 14 38" },
      { role: "main", s0: "M 46 6 Q 74 10 96 42", s1: "M 26 22 Q 50 8 74 22 L 80 30", s1b: "M 24 24 Q 50 12 76 22 Q 76 30 72 34" },
      { role: "main", s0: "M 26 40 Q 48 26 74 38", s1: "M 30 36 L 64 34", s1b: "M 28 38 Q 48 32 66 36" },
      { role: "main", s0: "M 46 36 Q 28 34 14 44 Q 4 52 14 60 Q 24 62 34 56", s1: "M 46 38 Q 32 42 24 52", s1b: "M 48 38 Q 36 44 26 54" },
      { role: "main", s0: "M 40 46 Q 60 52 64 66 Q 68 80 58 90", s1: "M 44 46 Q 50 64 48 82", s1b: "M 44 45 Q 52 62 50 82 Q 48 88 38 86" },
      { role: "main", s0: "M 42 52 Q 30 64 22 74 Q 18 82 18 90", s1: "M 44 52 L 26 68", s1b: "M 46 52 Q 38 60 28 66" },
      { role: "main", s0: "M 46 60 Q 38 72 30 80 Q 26 86 26 92", s1: "M 46 60 L 24 78", s1b: "M 48 60 Q 38 72 24 82" },
      { role: "main", s0: "M 72 38 Q 90 32 94 46 Q 94 62 78 62 Q 64 60 52 54", s1: "M 70 42 Q 80 44 76 54 Q 68 58 56 54", s1b: "M 70 42 Q 74 48 62 54" },
      { role: "main", s0: "M 58 58 Q 72 68 88 82", s1: "M 54 58 L 82 80", s1b: "M 54 58 Q 68 68 82 80" },
    ], {
      aux: [
        aux('M 42 34 Q 34 42 28 50', 'main', { anchor: 'start', width: 2.2, delay: 0.02, count: 12 }),
        aux(arcPath(31, 45, 1.7, 0, 360, 12), 'main', { anchor: 'start', width: 2.2, delay: 0.04, count: 12 }),
        aux('M 18 50 L 20 54', 'main', { anchor: 'start', width: 2.0, delay: 0.05, count: 8 }),
        aux('M 22 58 Q 28 58 34 55', 'main', { anchor: 'start', width: 1.9, delay: 0.06, count: 10 }),
        aux('M 14 88 L 24 88', 'main', { anchor: 'start', width: 2.2, delay: 0.08, count: 8 }),
        aux('M 22 90 L 32 90', 'main', { anchor: 'start', width: 2.2, delay: 0.08, count: 8 }),
        aux('M 54 88 L 64 88', 'main', { anchor: 'start', width: 2.2, delay: 0.08, count: 8 }),
        aux('M 84 82 L 94 80', 'main', { anchor: 'start', width: 2.2, delay: 0.08, count: 8 }),
        aux('M 26 22 Q 18 30 10 40', 'main', { anchor: 'start', width: 1.8, delay: 0.1, opacity: 0.7 }),
        aux('M 60 14 Q 76 24 88 38', 'main', { anchor: 'start', width: 1.8, delay: 0.1, opacity: 0.7 }),
        aux('M 84 42 Q 92 48 86 56 Q 78 58 78 50', 'main', { anchor: 'start', width: 2.0, delay: 0.09, opacity: 0.8 }),
        aux('M 8 94 Q 50 98 94 90', 'main', { anchor: 'start', width: 1.8, delay: 0.11, opacity: 0.55 }),
      ],
      fills: [
        { d: "M 46 6 Q 74 10 96 42 Q 52 34 4 42 Q 16 26 32 14 Z", role: "earth", opacity: 0.14 },
        { d: "M 46 36 Q 28 34 14 44 Q 6 52 14 60 Q 24 62 34 56 Q 44 68 62 66 Q 78 64 86 56 Q 92 42 72 38 Q 60 28 46 36 Z", role: "main", opacity: 0.11 },
      ]
    }),

    makeItem({
      "char": "戸",
      "grade": 2,
      "gyo": "た",
      "sortKana": "と",
      "on": [
        "コ"
      ],
      "kun": [
        "と"
      ],
      "category": "象形",
      "memo": "片開きの扉と、そのわく（戸）を描いた形",
      "memoParts": [
        {
          "text": "片開きの扉と、そのわく（戸）を描いた形"
        }
      ]
    }, [
      { role: "main", s0: "M 8 22 Q 50 0 94 18", s1: "M 22 22 Q 50 10 80 20" },
      { role: "main", s0: "M 22 30 L 78 26 Q 90 38 84 52 L 68 64", s1: "M 26 34 Q 48 26 72 34 Q 76 44 66 52" },
      { role: "main", s0: "M 18 64 Q 44 44 70 58 L 84 54", s1: "M 25 58 Q 50 50 78 58" },
      { role: "main", s0: "M 30 18 Q 6 50 14 72 Q 8 82 0 92", s1: "M 26 30 Q 10 56 10 86" },
    ], {
      aux: [
        aux('M 24 32 Q 18 58 22 82', 'main', { anchor: 'start', width: 2.2, delay: 0.02 }),
        aux('M 76 34 Q 86 58 78 84', 'main', { anchor: 'start', width: 2.2, delay: 0.02 }),
        aux('M 20 82 Q 50 90 82 80', 'main', { anchor: 'start', width: 2.4, delay: 0.04 }),
        aux(arcPath(64, 50, 2.6, 0, 360, 14), 'main', { anchor: 'start', width: 2.2, delay: 0.05, count: 14 }),
        aux('M 44 34 Q 42 54 44 74', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.55 }),
        aux('M 56 34 Q 56 54 56 74', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.55 }),
        aux('M 10 90 Q 50 96 90 88', 'main', { anchor: 'start', width: 1.8, delay: 0.08, opacity: 0.6 }),
      ],
      fills: [
        { d: "M 24 28 Q 50 18 78 30 Q 86 44 74 60 Q 78 74 74 82 Q 50 88 22 84 Q 16 60 26 30 Z", role: "earth", opacity: 0.12 },
        { d: "M 12 18 Q 50 4 90 16 L 88 24 Q 50 12 14 26 Z", role: "earth", opacity: 0.16 },
      ]
    }),

    makeItem({
      "char": "門",
      "grade": 2,
      "gyo": "ま",
      "sortKana": "もん",
      "on": [
        "モン"
      ],
      "kun": [
        "かど"
      ],
      "category": "象形",
      "memo": "左右に開いた両開きの門と、その屋根を描いた形",
      "memoParts": [
        {
          "text": "左右に開いた両開きの門と、その屋根を描いた形"
        }
      ]
    }, [
      { role: "main", s0: "M 14 10 Q 2 40 20 60 L 22 76 Q 12 84 6 92", s1: "M 20 14 Q 12 50 18 86" },
      { role: "main", s0: "M 16 14 Q 34 0 50 18 L 46 34 Q 40 42 44 50", s1: "M 20 18 Q 32 10 40 20 L 38 40" },
      { role: "main", s0: "M 16 28 Q 30 16 44 26 L 42 34", s1: "M 20 28 L 38 26" },
      { role: "main", s0: "M 18 44 Q 32 54 42 42", s1: "M 20 40 L 38 38" },
      { role: "main", s0: "M 56 8 Q 64 24 52 40", s1: "M 56 14 L 58 40" },
      { role: "main", s0: "M 60 14 Q 78 0 94 18 L 96 42 Q 92 60 86 72 L 72 92", s1: "M 60 16 Q 76 10 82 18 Q 84 50 82 76 L 74 84" },
      { role: "main", s0: "M 58 24 Q 72 12 88 24 L 86 32", s1: "M 60 26 L 82 24" },
      { role: "main", s0: "M 58 38 Q 72 50 86 34", s1: "M 60 36 L 82 34" },
    ], {
      aux: [
        aux('M 8 12 Q 50 0 92 12', 'main', { anchor: 'start', width: 2.4, delay: 0.02 }),
        aux(arcPath(34, 50, 2.4, 0, 360, 14), 'main', { anchor: 'start', width: 2.1, delay: 0.05, count: 14 }),
        aux(arcPath(68, 50, 2.4, 0, 360, 14), 'main', { anchor: 'start', width: 2.1, delay: 0.05, count: 14 }),
        aux('M 46 28 Q 50 54 44 84', 'main', { anchor: 'start', width: 1.8, delay: 0.07, opacity: 0.6 }),
        aux('M 14 90 Q 50 96 88 88', 'main', { anchor: 'start', width: 2.0, delay: 0.08, opacity: 0.65 }),
        aux('M 30 62 Q 34 66 30 70', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.5 }),
        aux('M 70 62 Q 66 66 70 70', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.5 }),
      ],
      fills: [
        { d: "M 16 14 Q 34 4 46 18 Q 46 30 42 42 L 42 68 Q 40 82 32 86 Q 18 90 14 84 Q 10 50 16 14 Z", role: "earth", opacity: 0.12 },
        { d: "M 60 14 Q 76 4 88 18 Q 92 50 84 76 Q 80 86 70 86 Q 62 86 60 76 Q 58 50 60 14 Z", role: "earth", opacity: 0.12 },
        { d: "M 8 12 Q 50 0 92 12 L 90 18 Q 50 8 10 18 Z", role: "earth", opacity: 0.16 },
      ]
    }),

    makeItem({
      "char": "室",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "しつ",
      "on": [
        "シツ"
      ],
      "kun": [
        "むろ"
      ],
      "category": "形声",
      "semanticPart": "宀",
      "phoneticPart": "至",
      "memo": "家の屋根（宀）の意味と、音を表す「シツ（至）」を合わせた、部屋の字",
      "memoParts": [
        {
          "text": "家の屋根（宀）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "シツ（至）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた、部屋の字"
        }
      ]
    }, [
      { prim: "宀", box: [10,6,80,28], role: "semantic" },
      { role: "phonetic", s0: "M 24 36 Q 46 28 70 34", s1: "M 30 36 L 66 34" },
      { role: "phonetic", s0: "M 48 36 Q 36 44 28 52 Q 42 58 58 52 Q 64 50 70 46", s1: "M 46 38 L 40 50 L 46 54 L 64 50" },
      { role: "phonetic", s0: "M 58 42 Q 68 48 74 58", s1: "M 62 44 L 70 54" },
      { prim: "土", box: [14,64,72,28], role: "phonetic" },
    ], {
      aux: [
        aux('M 20 40 Q 30 34 40 38', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.65 }),
        aux('M 52 62 L 62 70 L 52 70', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.08, opacity: 0.65 }),
        aux('M 24 18 Q 50 12 76 18', 'semantic', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.6 }),
        aux('M 66 30 Q 72 34 78 40', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.55 }),
      ],
      fills: [
        { d: "M 10 20 Q 50 2 90 20 L 86 36 Q 50 24 14 38 Z", role: "earth", opacity: 0.15 },
        { d: "M 24 52 Q 40 44 54 52 Q 60 64 48 76 L 30 76 Q 18 64 24 52 Z", role: "sky", opacity: 0.1 },
      ]
    }),

    makeItem({
      "char": "店",
      "grade": 2,
      "gyo": "た",
      "sortKana": "てん",
      "on": [
        "テン"
      ],
      "kun": [
        "みせ"
      ],
      "category": "形声",
      "semanticPart": "广",
      "phoneticPart": "占",
      "memo": "崖の下の家（广）の意味と、音を表す「テン（占）」を合わせた、店の字",
      "memoParts": [
        {
          "text": "崖の下の家（广）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "テン（占）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた、店の字"
        }
      ]
    }, [
      { role: "semantic", s0: "M 50 8 Q 56 14 54 24", s1: "M 52 12 L 54 22" },
      { role: "semantic", s0: "M 12 28 Q 48 14 88 24", s1: "M 24 26 L 80 22" },
      { role: "semantic", s0: "M 28 24 Q 26 54 8 86", s1: "M 27 28 Q 24 54 14 82" },
      { role: "phonetic", s0: "M 52 28 Q 60 46 54 68", s1: "M 54 30 L 54 64" },
      { role: "phonetic", s0: "M 52 46 Q 66 38 82 44", s1: "M 54 48 L 78 44" },
      { prim: "口", box: [32,62,52,30], role: "phonetic" },
    ], {
      aux: [
        aux('M 12 32 Q 40 22 66 28', 'semantic', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.6 }),
        aux('M 56 50 Q 66 46 76 48', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.6 }),
        aux('M 58 52 L 58 66', 'phonetic', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.55 }),
        aux('M 12 86 Q 50 92 90 84', 'semantic', { anchor: 'start', width: 1.8, delay: 0.08, opacity: 0.55 }),
      ],
      fills: [
        { d: "M 14 26 Q 50 12 90 24 Q 70 34 40 34 Q 28 38 22 40 Z", role: "earth", opacity: 0.15 },
        { d: "M 52 44 Q 68 36 82 42 L 80 52 Q 64 48 52 52 Z", role: "sky", opacity: 0.12 },
      ]
    }),

    makeItem({
      "char": "市",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "し",
      "on": [
        "シ"
      ],
      "kun": [
        "いち"
      ],
      "category": "会意",
      "memo": "布（巾）を竿（亠）に掛けて、市の目印にした形から生まれた字",
      "memoParts": [
        {
          "text": "布（巾）を竿（亠）に掛けて、市の目印にした形から生まれた字"
        }
      ]
    }, [
      { role: "main", s0: "M 50 3 Q 60 7 52 12 Q 46 16 50 22", s1: "M 50 8 L 50 20" },
      { role: "main", s0: "M 5 12 Q 20 27 50 26 Q 80 27 95 12", s1: "M 14 22 Q 50 25 86 22" },
      { role: "main", s0: "M 30 32 Q 25 60 28 88", s1: "M 34 34 L 32 82" },
      { role: "main", s0: "M 30 32 Q 50 28 70 32 Q 75 60 72 88", s1: "M 34 34 L 66 34 L 68 82" },
      { role: "main", s0: "M 50 22 Q 46 50 53 70 Q 55 82 48 92", s1: "M 50 20 L 50 84" },
    ], {
      aux: [
        aux('M 5 8 L 5 16 M 95 8 L 95 16', 'main', { anchor: 'start', width: 2.0, delay: 0.03, opacity: 0.7 }),
        aux('M 34 24 L 34 32 M 66 24 L 66 32', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.7 }),
        aux('M 28 88 Q 50 91 72 88', 'main', { anchor: 'start', width: 1.9, delay: 0.06, opacity: 0.7 }),
        aux('M 41 38 Q 38 62 41 86 M 59 38 Q 62 62 59 86', 'main', { anchor: 'start', width: 1.5, delay: 0.07, opacity: 0.5 }),
      ],
      fills: [
        { d: "M 30 32 Q 50 28 70 32 Q 75 60 72 88 Q 50 91 28 88 Q 25 60 30 32 Z", role: "gold", opacity: 0.16 },
        { d: "M 5 12 Q 20 27 50 26 Q 80 27 95 12 L 95 16 Q 80 31 50 30 Q 20 31 5 16 Z", role: "earth", opacity: 0.14 },
        { d: "M 47 3 Q 50 2 53 3 L 54 22 L 46 22 Z", role: "earth", opacity: 0.16 },
      ]
    }),

    makeItem({
      "char": "京",
      "grade": 2,
      "gyo": "か",
      "sortKana": "きょう",
      "on": [
        "キョウ",
        "ケイ"
      ],
      "kun": [
        "みやこ"
      ],
      "category": "象形",
      "memo": "高台の上に建てた物見の建物の形から生まれた、みやこの字",
      "memoParts": [
        {
          "text": "高台の上に建てた物見の建物の形から生まれた、みやこの字"
        }
      ]
    }, [
      { role: "main", s0: "M 50 3 Q 55 8 50 14", s1: "M 50 10 L 50 20" },
      { role: "main", s0: "M 8 26 L 50 10 L 92 26", s1: "M 16 32 L 50 16 L 84 32" },
      { role: "main", s0: "M 22 28 Q 19 45 22 61", s1: "M 26 36 L 26 58" },
      { role: "main", s0: "M 78 28 Q 81 45 78 61", s1: "M 74 36 L 74 58" },
      { role: "main", s0: "M 16 62 Q 50 67 84 62", s1: "M 20 60 L 80 60" },
      { role: "main", s0: "M 38 34 L 62 34 L 62 52 L 38 52 L 38 36", s1: "M 42 40 L 58 40 L 58 52 L 42 52 L 42 42" },
      { role: "main", s0: "M 20 66 Q 14 80 8 94", s1: "M 24 64 Q 17 78 12 90" },
      { role: "main", s0: "M 80 66 Q 86 80 92 94", s1: "M 76 64 Q 83 78 88 90" },
    ], {
      aux: [
        aux('M 50 34 L 50 52 M 38 43 L 62 43', 'main', { anchor: 'start', width: 1.6, delay: 0.05, opacity: 0.6 }),
        aux('M 30 22 Q 36 17 42 14 M 58 14 Q 64 17 70 22', 'main', { anchor: 'start', width: 1.6, delay: 0.05, opacity: 0.5 }),
        aux('M 20 66 Q 50 70 80 66', 'main', { anchor: 'start', width: 1.9, delay: 0.07, opacity: 0.65 }),
        aux('M 15 78 Q 50 82 85 78', 'main', { anchor: 'start', width: 1.8, delay: 0.08, opacity: 0.6 }),
        aux('M 34 68 L 32 78 M 64 68 L 66 78 M 24 80 L 22 90 M 50 80 L 50 92 M 76 80 L 78 90', 'main', { anchor: 'start', width: 1.5, delay: 0.09, opacity: 0.55 }),
        aux('M 8 94 Q 50 97 92 94', 'main', { anchor: 'start', width: 1.9, delay: 0.1, opacity: 0.65 }),
      ],
      fills: [
        { d: "M 50 9 L 92 26 Q 50 21 8 26 Z", role: "gold", opacity: 0.16 },
        { d: "M 20 24 Q 50 20 80 24 L 78 63 Q 50 67 22 63 Z", role: "sky", opacity: 0.12 },
        { d: "M 20 66 Q 50 70 80 66 L 92 94 Q 50 97 8 94 Z", role: "earth", opacity: 0.16 },
      ]
    }),

    makeItem({
      "char": "国",
      "grade": 2,
      "gyo": "か",
      "sortKana": "こく",
      "on": [
        "コク"
      ],
      "kun": [
        "くに"
      ],
      "category": "会意",
      "noteKey": "国",
      "memo": "土地を囲む堀（囗）の中に、宝の玉（玉）を置いた形",
      "memoParts": [
        {
          "text": "土地を囲む堀（囗）の中に、宝の玉（玉）を置いた形"
        }
      ]
    }, [
      { role: "main", s0: "M 16 14 Q 6 50 18 90", s1: "M 18 16 Q 14 50 19 88" },
      { role: "main", s0: "M 16 14 Q 50 4 86 16 Q 94 52 82 88", s1: "M 20 18 Q 52 10 82 20 Q 86 54 82 86" },
      { prim: "玉", box: [26,24,50,58], role: "main" },
      { role: "main", s0: "M 18 86 Q 50 94 84 84", s1: "M 20 85 Q 50 88 80 83" },
    ], {
      aux: [
        aux('M 24 12 L 24 20 M 38 8 L 38 18 M 52 6 L 52 16 M 66 8 L 66 18 M 80 12 L 80 20', 'main', { anchor: 'start', width: 1.9, delay: 0.03, opacity: 0.65 }),
        aux('M 44 82 Q 50 70 56 82', 'main', { anchor: 'start', width: 2.2, delay: 0.05 }),
        aux('M 8 92 Q 30 96 48 94 Q 68 96 92 90', 'main', { anchor: 'start', width: 1.8, delay: 0.07, opacity: 0.55 }),
      ],
      fills: [
        { d: "M 16 14 Q 50 4 86 16 Q 94 52 82 88 Q 50 94 18 86 Q 6 50 16 14 Z", role: "earth", opacity: 0.1 },
      ]
    }),

    makeItem({
      "char": "社",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "しゃ",
      "on": [
        "シャ"
      ],
      "kun": [
        "やしろ"
      ],
      "category": "形声",
      "noteKey": "社",
      "semanticPart": "礻",
      "phoneticPart": "土",
      "memo": "神の祭壇（礻）の意味と、音を表す「ト（土）」を合わせた字",
      "memoParts": [
        {
          "text": "神の祭壇（礻）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ト（土）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた字"
        }
      ]
    }, [
      { role: "semantic", s0: "M 24 10 Q 32 16 38 24", s1: "M 24 12 Q 30 16 38 22" },
      { role: "semantic", s0: "M 10 38 Q 24 26 38 34 Q 36 44 26 50 Q 18 56 12 64", s1: "M 12 34 Q 24 26 36 32" },
      { role: "semantic", s0: "M 28 48 Q 22 68 30 90", s1: "M 24 40 Q 18 60 22 82" },
      { role: "semantic", s0: "M 34 48 Q 38 54 44 62", s1: "M 36 42 Q 42 52 46 62" },
      { prim: "土", box: [42,42,50,42], role: "phonetic" },
    ], {
      aux: [
        aux('M 12 42 Q 24 34 34 40', 'semantic', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.6 }),
        aux('M 22 68 Q 34 74 46 68', 'semantic', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.55 }),
        aux('M 10 90 Q 50 96 92 88', 'semantic', { anchor: 'start', width: 1.8, delay: 0.08, opacity: 0.55 }),
        aux('M 50 32 Q 66 26 84 32', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.55 }),
      ],
      fills: [
        { d: "M 12 34 Q 24 24 38 30 Q 40 44 30 52 Q 34 68 28 86 Q 18 86 20 68 Q 12 54 12 34 Z", role: "sky", opacity: 0.11 },
      ]
    }),

    makeItem({
      "char": "寺",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "じ",
      "on": [
        "ジ"
      ],
      "kun": [
        "てら"
      ],
      "category": "形声",
      "noteKey": "寺",
      "semanticPart": "寸",
      "phoneticPart": "止",
      "memo": "手（寸）の意味と、音を表す「ジ（止・之）」を合わせた、役所から寺になった字",
      "memoParts": [
        {
          "text": "手（寸）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ジ（止・之）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた、役所から寺になった字"
        }
      ]
    }, [
      { prim: "土", box: [10,4,80,40], role: "phonetic" },
      { prim: "寸", box: [14,40,76,50], role: "semantic" },
    ], {
      aux: [
        aux('M 10 46 Q 50 38 90 44', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.55 }),
        aux('M 60 50 Q 66 60 62 72', 'semantic', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.55 }),
        aux('M 20 84 Q 50 90 84 84', 'semantic', { anchor: 'start', width: 1.8, delay: 0.08, opacity: 0.55 }),
      ],
      fills: [
        { d: "M 20 12 Q 50 2 80 12 Q 86 26 72 34 Q 50 40 28 34 Q 14 26 20 12 Z", role: "earth", opacity: 0.13 },
      ]
    }),

    makeItem({
      "char": "園",
      "grade": 2,
      "gyo": "あ",
      "sortKana": "えん",
      "on": [
        "エン"
      ],
      "kun": [
        "その"
      ],
      "category": "形声",
      "semanticPart": "囗",
      "phoneticPart": "袁",
      "memo": "囲い（囗）の意味と、音を表す「エン（袁）」を合わせた、庭の字",
      "memoParts": [
        {
          "text": "囲い（囗）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "エン（袁）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた、庭の字"
        }
      ]
    }, [
      { role: "semantic", s0: "M 14 14 Q 4 50 16 90", s1: "M 18 16 Q 14 52 18 86" },
      { role: "semantic", s0: "M 16 14 Q 50 4 86 16 Q 94 52 84 88", s1: "M 20 18 Q 52 10 82 22 Q 86 54 82 85" },
      { prim: "土", box: [26,20,48,30], role: "phonetic" },
      { prim: "口", box: [28,52,44,22], role: "phonetic" },
      { role: "phonetic", s0: "M 46 54 Q 36 64 24 76", s1: "M 46 56 Q 34 62 24 74" },
      { role: "phonetic", s0: "M 46 58 Q 54 70 48 82", s1: "M 46 60 Q 56 68 50 80" },
      { role: "phonetic", s0: "M 68 56 Q 60 62 54 68", s1: "M 68 56 Q 58 60 52 68" },
      { role: "phonetic", s0: "M 50 60 Q 60 70 72 80", s1: "M 48 60 Q 62 66 74 80" },
      { role: "semantic", s0: "M 16 86 Q 50 94 86 84", s1: "M 20 84 Q 50 88 80 83" },
    ], {
      aux: [
        aux('M 16 14 Q 50 4 86 16 L 84 24 Q 50 12 16 22 Z', 'semantic', { anchor: 'start', width: 1.8, delay: 0.03, opacity: 0.55 }),
        aux(arcPath(36, 34, 3.2, 0, 360, 14), 'phonetic', { anchor: 'start', width: 1.9, delay: 0.05, opacity: 0.55, count: 14 }),
        aux(arcPath(60, 34, 3.2, 0, 360, 14), 'phonetic', { anchor: 'start', width: 1.9, delay: 0.05, opacity: 0.55, count: 14 }),
        aux('M 56 66 Q 62 72 66 78', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.55 }),
        aux('M 32 68 Q 40 72 44 80', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.55 }),
        aux('M 40 44 L 40 52 M 54 44 L 54 52', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.6 }),
      ],
      fills: [
        { d: "M 16 14 Q 50 4 86 16 Q 94 52 84 88 Q 50 96 16 86 Q 4 50 16 14 Z", role: "earth", opacity: 0.09 },
      ]
    }),

    makeItem({
      "char": "場",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "じょう",
      "on": [
        "ジョウ"
      ],
      "kun": [
        "ば"
      ],
      "category": "形声",
      "semanticPart": "土",
      "phoneticPart": "易",
      "memo": "地面（土）の意味と、音を表す「ジョウ（易）」を合わせた字",
      "memoParts": [
        {
          "text": "地面（土）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ジョウ（易）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた字"
        }
      ]
    }, [
      { prim: "土", box: [4,28,34,44], role: "semantic" },
      { role: "phonetic", s0: "M 46 10 Q 52 22 50 36", s1: "M 48 14 Q 50 24 50 34" },
      { role: "phonetic", s0: "M 46 16 Q 60 6 76 14 Q 80 24 74 34", s1: "M 50 16 Q 62 10 74 14 Q 76 24 72 32" },
      { role: "phonetic", s0: "M 48 24 Q 60 18 74 22", s1: "M 52 24 L 72 22" },
      { role: "phonetic", s0: "M 48 34 Q 60 28 74 32", s1: "M 52 34 L 72 32" },
      { role: "phonetic", s0: "M 34 46 Q 62 36 92 42", s1: "M 42 44 L 86 42" },
      { role: "phonetic", s0: "M 50 46 Q 42 54 32 66", s1: "M 50 46 L 36 62" },
      { role: "phonetic", s0: "M 50 52 Q 70 48 88 58 Q 84 72 66 86", s1: "M 52 56 Q 70 52 82 58 Q 80 72 66 82" },
      { role: "phonetic", s0: "M 56 56 Q 48 66 36 76", s1: "M 58 58 L 40 74" },
      { role: "phonetic", s0: "M 70 54 Q 60 68 44 88", s1: "M 70 56 L 48 84" },
    ], {
      aux: [
        aux('M 44 34 Q 52 40 60 34', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.6 }),
        aux('M 20 34 L 32 34 M 26 20 L 26 44 M 16 62 L 34 54', 'semantic', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.55 }),
        aux('M 10 90 Q 50 94 92 86', 'semantic', { anchor: 'start', width: 1.8, delay: 0.08, opacity: 0.55 }),
        aux(arcPath(58, 24, 5, 0, 360, 18), 'phonetic', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.55, count: 18 }),
      ],
      fills: [
        { d: "M 44 16 Q 60 8 76 16 Q 80 26 74 34 Q 60 36 48 34 Q 44 24 44 16 Z", role: "sun", opacity: 0.2 },
        { d: "M 34 46 Q 62 36 92 42 L 76 86 Q 42 92 24 82 Q 34 64 34 46 Z", role: "earth", opacity: 0.09 },
      ]
    }),

    makeItem({
      "char": "広",
      "grade": 2,
      "gyo": "か",
      "sortKana": "こう",
      "on": [
        "コウ"
      ],
      "kun": [
        "ひろ・い"
      ],
      "category": "形声",
      "semanticPart": "广",
      "phoneticPart": "厶",
      "memo": "崖の下の家（广）の意味と、音を表す「コウ（厶）」を合わせた字",
      "memoParts": [
        {
          "text": "崖の下の家（广）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "コウ（厶）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた字"
        }
      ]
    }, [
      { role: "semantic", s0: "M 50 4 Q 58 14 52 28", s1: "M 51 14 L 52 26" },
      { role: "semantic", s0: "M 2 32 Q 46 8 98 26", s1: "M 18 26 Q 50 34 86 24" },
      { role: "semantic", s0: "M 26 26 Q 34 56 2 90", s1: "M 22 26 Q 34 56 8 86" },
      { role: "phonetic", s0: "M 58 34 Q 34 50 24 74 Q 36 94 60 86 Q 78 78 90 64", s1: "M 56 38 Q 34 60 26 82 Q 52 90 84 70" },
      { role: "phonetic", s0: "M 62 58 Q 76 70 90 90", s1: "M 62 58 Q 78 74 86 88" },
    ], {
      aux: [
        aux('M 10 32 Q 34 22 58 26', 'semantic', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.6 }),
        aux('M 34 38 Q 32 56 20 78', 'semantic', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.55 }),
        aux(arcPath(68, 72, 4, 0, 360, 14), 'phonetic', { anchor: 'start', width: 1.8, delay: 0.07, opacity: 0.55, count: 14 }),
        aux('M 8 88 Q 50 94 90 86', 'semantic', { anchor: 'start', width: 1.8, delay: 0.08, opacity: 0.55 }),
      ],
      fills: [
        { d: "M 10 30 Q 50 14 90 28 L 84 38 Q 50 26 14 40 Z", role: "earth", opacity: 0.13 },
        { d: "M 56 40 Q 42 60 32 78 Q 46 86 60 80 Q 72 74 78 68 Q 68 56 56 40 Z", role: "sky", opacity: 0.12 },
      ]
    }),

    makeItem({
      "char": "間",
      "grade": 2,
      "gyo": "か",
      "sortKana": "かん",
      "on": [
        "カン",
        "ケン"
      ],
      "kun": [
        "あいだ",
        "ま"
      ],
      "category": "会意",
      "memo": "門のすき間から光がさしこんで、間（あいだ）が見える形",
      "memoParts": [
        {
          "text": "門のすき間から光がさしこんで、間（あいだ）が見える形"
        }
      ]
    }, [
      { role: "main", s0: "M 14 10 Q 4 50 16 88", s1: "M 17 14 Q 12 50 18 86" },
      { role: "main", s0: "M 16 14 Q 30 4 44 16 Q 48 26 42 40", s1: "M 18 16 Q 30 10 40 18 L 38 38" },
      { role: "main", s0: "M 18 26 Q 28 20 40 26", s1: "M 18 28 L 38 26" },
      { role: "main", s0: "M 18 38 Q 28 32 40 38", s1: "M 18 40 L 38 38" },
      { role: "main", s0: "M 58 12 Q 64 20 58 40", s1: "M 58 12 L 59 38" },
      { role: "main", s0: "M 60 14 Q 74 4 88 16 Q 94 50 86 74 Q 82 82 74 86", s1: "M 60 14 Q 76 10 82 18 Q 84 50 82 76 L 75 84" },
      { role: "main", s0: "M 60 24 Q 72 18 84 24", s1: "M 60 25 L 82 23" },
      { role: "main", s0: "M 60 34 Q 72 28 84 34", s1: "M 60 36 L 82 34" },
      { prim: "日", box: [35,44,27,38], role: "main" },
    ], {
      aux: [
        aux('M 8 12 Q 50 0 92 12', 'main', { anchor: 'start', width: 2.4, delay: 0.02 }),
        aux(arcPath(34, 48, 2.2, 0, 360, 12), 'main', { anchor: 'start', width: 2.0, delay: 0.05, count: 12 }),
        aux(arcPath(68, 48, 2.2, 0, 360, 12), 'main', { anchor: 'start', width: 2.0, delay: 0.05, count: 12 }),
        aux('M 14 90 Q 50 96 88 88', 'main', { anchor: 'start', width: 2.0, delay: 0.07, opacity: 0.65 }),
        aux('M 36 42 L 30 36 M 60 42 L 66 36 M 48 42 L 48 34', 'main', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.55 }),
      ],
      fills: [
        { d: "M 16 14 Q 30 4 44 16 Q 48 28 42 42 L 42 68 Q 40 82 32 86 Q 18 90 14 84 Q 10 50 16 14 Z", role: "earth", opacity: 0.1 },
        { d: "M 60 14 Q 74 4 88 16 Q 94 50 84 76 Q 80 86 70 86 Q 62 86 60 76 Q 58 50 60 14 Z", role: "earth", opacity: 0.1 },
      ]
    }),

    makeItem({
      "char": "台",
      "grade": 2,
      "gyo": "た",
      "sortKana": "だい",
      "on": [
        "ダイ",
        "タイ"
      ],
      "kun": [],
      "category": "形声",
      "noteKey": "台",
      "semanticPart": "口",
      "phoneticPart": "厶",
      "memo": "「口」の意味と、音を表す「イ（厶）」を合わせた字。もとは「臺」と書いた",
      "memoParts": [
        {
          "text": "「口」",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "イ（厶）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた字。もとは「臺」と書いた"
        }
      ]
    }, [
      { role: "phonetic", s0: "M 46 6 Q 30 18 18 36 Q 44 46 78 32", s1: "M 46 14 L 28 44 L 70 36" },
      { role: "phonetic", s0: "M 60 22 Q 72 34 84 50", s1: "M 63 28 L 78 46" },
      { prim: "口", box: [22,54,56,34], role: "semantic" },
    ], {
      aux: [
        aux('M 16 40 Q 40 48 74 34', 'phonetic', { anchor: 'start', width: 2.0, delay: 0.04 }),
        aux('M 44 10 L 52 16 L 44 20', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.6 }),
        aux('M 24 72 Q 50 68 76 72', 'semantic', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.55 }),
        aux('M 14 90 Q 50 96 88 88', 'semantic', { anchor: 'start', width: 1.8, delay: 0.08, opacity: 0.55 }),
      ],
      fills: [
        { d: "M 46 6 Q 30 18 18 36 Q 44 46 78 32 Q 72 20 60 22 Q 54 12 46 6 Z", role: "sky", opacity: 0.13 },
      ]
    }),

    makeItem({
      "char": "弓",
      "grade": 2,
      "gyo": "か",
      "sortKana": "きゅう",
      "on": [
        "キュウ"
      ],
      "kun": [
        "ゆみ"
      ],
      "category": "象形",
      "memo": "弦をはった、しなりのある弓の形から生まれた字",
      "memoParts": [
        {
          "text": "弦をはった、しなりのある弓の形から生まれた字"
        }
      ]
    }, [
      { role: "main", s0: "M 28 20 Q 8 2 40 4 Q 62 6 72 24", s1: "M 26 18 Q 48 4 72 16 Q 76 24 62 30" },
      { role: "main", s0: "M 28 32 Q 52 26 74 30", s1: "M 28 32 Q 50 34 70 30" },
      { role: "main", s0: "M 32 32 Q 44 52 66 46 Q 78 50 76 70 Q 72 84 50 88", s1: "M 30 32 Q 36 56 68 44 Q 74 66 50 86" },
    ], {
      aux: [
        aux('M 72 24 Q 68 58 50 88', 'main', { anchor: 'start', width: 1.9, delay: 0.04, opacity: 0.75 }),
        aux('M 74 30 L 88 26 L 82 37 Z', 'main', { anchor: 'start', width: 2.0, delay: 0.05, count: 12 }),
        aux('M 30 32 L 20 24 M 30 32 L 18 40', 'main', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.7 }),
        aux('M 26 22 Q 20 32 28 40', 'main', { anchor: 'start', width: 2.2, delay: 0.07, opacity: 0.8 }),
        aux(arcPath(52, 62, 7, 0, 360, 18), 'main', { anchor: 'start', width: 1.4, delay: 0.08, opacity: 0.25, count: 18 }),
      ],
      fills: [
        { d: "M 40 4 Q 62 6 72 24 Q 68 44 66 46 Q 44 52 32 32 Q 16 18 28 20 Q 28 8 40 4 Z", role: "earth", opacity: 0.11 },
      ]
    }),

    makeItem({
      "char": "矢",
      "grade": 2,
      "gyo": "や",
      "sortKana": "や",
      "on": [
        "シ"
      ],
      "kun": [
        "や"
      ],
      "category": "象形",
      "memo": "矢じり・なえ・羽根のついた矢を描いた形から生まれた字",
      "memoParts": [
        {
          "text": "矢じり・なえ・羽根のついた矢を描いた形から生まれた字"
        }
      ]
    }, [
      { role: "main", s0: "M 50 6 Q 40 16 27 32", s1: "M 46 12 Q 38 22 28 34" },
      { role: "main", s0: "M 27 32 Q 50 27 73 32 Q 62 18 50 6", s1: "M 30 34 L 50 30 L 70 34 L 50 10" },
      { role: "main", s0: "M 50 26 L 50 94", s1: "M 50 24 L 50 92" },
      { role: "main", s0: "M 50 58 Q 30 66 24 90 Q 36 92 42 82 Q 46 74 50 70", s1: "M 50 62 L 26 88 L 50 74" },
      { role: "main", s0: "M 50 58 Q 70 66 76 90 Q 64 92 58 82 Q 54 74 50 70", s1: "M 50 62 L 74 88 L 50 74" },
    ], {
      aux: [
        aux('M 50 12 L 50 24', 'main', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.55 }),
        aux('M 46 64 L 34 72 M 44 76 L 30 84 M 54 64 L 66 72 M 56 76 L 71 84', 'main', { anchor: 'start', width: 1.6, delay: 0.06, opacity: 0.6 }),
        aux('M 45 91 L 50 95 L 55 91', 'main', { anchor: 'start', width: 1.8, delay: 0.08, opacity: 0.65 }),
      ],
      fills: [
        { d: "M 50 6 Q 62 18 73 32 Q 50 26 27 32 Q 40 16 50 6 Z", role: "earth", opacity: 0.14 },
        { d: "M 47 28 L 53 28 L 53 60 Q 72 68 77 90 Q 62 93 52 78 L 52 94 L 48 94 L 48 78 Q 38 93 23 90 Q 28 68 47 60 Z", role: "earth", opacity: 0.12 },
      ]
    }),

    makeItem({
      "char": "刀",
      "grade": 2,
      "gyo": "た",
      "sortKana": "とう",
      "on": [
        "トウ"
      ],
      "kun": [
        "かたな"
      ],
      "category": "象形",
      "memo": "反り（そり）のある、かたなの刃と柄を描いた形",
      "memoParts": [
        {
          "text": "反り（そり）のある、かたなの刃と柄を描いた形"
        }
      ]
    }, [
      { role: "main", s0: "M 16 26 Q 18 8 40 10 Q 60 4 80 12 Q 94 18 92 30 Q 84 38 74 34 Q 78 54 62 80 Q 50 94 26 90", s1: "M 22 24 Q 52 16 82 28 Q 78 56 56 78" },
      { role: "main", s0: "M 46 22 Q 34 34 40 42 Q 28 54 34 62 Q 22 72 8 88", s1: "M 46 28 Q 34 50 16 82" },
    ], {
      aux: [
        aux('M 74 18 Q 84 24 80 34 M 78 26 Q 84 30 82 38', 'main', { anchor: 'start', width: 2.2, delay: 0.04, opacity: 0.75 }),
        aux('M 36 36 Q 54 40 68 54', 'main', { anchor: 'start', width: 1.6, delay: 0.05, opacity: 0.45 }),
        aux('M 40 78 Q 34 86 28 88', 'main', { anchor: 'start', width: 2.0, delay: 0.06, opacity: 0.7 }),
        aux('M 12 88 Q 26 92 38 88', 'main', { anchor: 'start', width: 2.4, delay: 0.07, opacity: 0.8 }),
      ],
      fills: [
        { d: "M 18 22 Q 50 8 86 24 Q 86 50 62 76 Q 50 88 34 88 Q 30 72 24 56 Q 34 44 46 24 Q 32 24 18 22 Z", role: "sky", opacity: 0.13 },
      ]
    }),

    makeItem({
      "char": "工",
      "grade": 2,
      "gyo": "か",
      "sortKana": "こう",
      "on": [
        "コウ",
        "ク"
      ],
      "kun": [],
      "category": "象形",
      "memo": "上と下に刃のある大工道具（のみ・工具）を表す形から生まれた字",
      "memoParts": [
        {
          "text": "上と下に刃のある大工道具（のみ・工具）を表す形から生まれた字"
        }
      ]
    }, [
      { role: "main", s0: "M 6 32 Q 30 4 60 22 Q 78 34 96 18", s1: "M 20 24 Q 46 14 76 20 L 80 28" },
      { role: "main", s0: "M 44 14 Q 66 44 42 70 Q 34 84 56 94", s1: "M 50 26 Q 44 52 52 76" },
      { role: "main", s0: "M 4 84 Q 26 68 52 86 Q 72 98 98 76", s1: "M 8 80 Q 44 70 86 78" },
    ], {
      aux: [
        aux(arcPath(12, 26, 3.5, 0, 360, 14), 'main', { anchor: 'start', width: 2.0, delay: 0.03, count: 14 }),
        aux(arcPath(88, 24, 3.5, 0, 360, 14), 'main', { anchor: 'start', width: 2.0, delay: 0.03, count: 14 }),
        aux('M 52 30 L 62 30 M 52 40 L 62 40 M 52 50 L 62 50 M 52 60 L 62 60 M 52 70 L 62 70', 'main', { anchor: 'start', width: 1.5, delay: 0.06, opacity: 0.55 }),
        aux(arcPath(6, 82, 3.5, 0, 360, 14), 'main', { anchor: 'start', width: 2.0, delay: 0.07, count: 14 }),
        aux(arcPath(94, 78, 3.5, 0, 360, 14), 'main', { anchor: 'start', width: 2.0, delay: 0.07, count: 14 }),
        aux('M 24 18 Q 48 10 72 16', 'main', { anchor: 'start', width: 1.6, delay: 0.05, opacity: 0.5 }),
      ],
      fills: [
        { d: "M 12 26 Q 50 10 88 24 L 86 34 Q 50 24 14 36 Z", role: "earth", opacity: 0.13 },
        { d: "M 6 82 Q 50 96 94 78 L 92 90 Q 50 100 8 92 Z", role: "earth", opacity: 0.13 },
      ]
    }),

    makeItem({
      "char": "船",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "せん",
      "on": [
        "セン"
      ],
      "kun": [
        "ふね"
      ],
      "category": "形声",
      "semanticPart": "舟",
      "phoneticPart": "㕣",
      "memo": "ふね（舟）の意味と、音を表す「エン（㕣）」を合わせた字",
      "memoParts": [
        {
          "text": "ふね（舟）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "エン（㕣）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた字"
        }
      ]
    }, [
      { role: "semantic", s0: "M 30 4 Q 38 14 26 28", s1: "M 30 12 L 27 24" },
      { role: "semantic", s0: "M 18 22 Q -4 50 6 82 Q 12 92 22 92", s1: "M 18 26 Q 6 58 14 86" },
      { role: "semantic", s0: "M 20 26 Q 46 14 54 34 Q 58 60 44 76 Q 36 86 24 88", s1: "M 20 28 Q 40 24 44 36 Q 46 60 40 74 Q 36 82 28 84" },
      { role: "semantic", s0: "M 24 32 Q 38 34 44 48", s1: "M 27 35 Q 34 36 38 44" },
      { role: "semantic", s0: "M 28 46 Q 42 62 30 80", s1: "M 27 50 Q 36 62 30 76" },
      { role: "semantic", s0: "M 2 58 Q 26 40 50 50", s1: "M 8 54 Q 26 46 46 46" },
      { role: "phonetic", s0: "M 62 16 Q 54 34 46 52", s1: "M 58 22 Q 54 34 48 46" },
      { role: "phonetic", s0: "M 66 12 Q 84 28 94 52", s1: "M 66 16 Q 78 28 90 44" },
      { role: "phonetic", s0: "M 48 54 Q 66 60 64 80 Q 60 90 50 88", s1: "M 50 58 Q 62 68 58 82" },
      { role: "phonetic", s0: "M 54 58 Q 66 46 84 54 Q 94 66 82 82", s1: "M 54 60 Q 68 54 82 58 Q 84 68 78 80" },
      { role: "phonetic", s0: "M 50 88 Q 68 76 90 84", s1: "M 56 82 Q 68 78 84 80" },
    ], {
      aux: [
        aux('M 4 90 Q 20 82 36 90 Q 52 96 68 88 Q 80 84 94 88', 'semantic', { anchor: 'start', width: 2.0, delay: 0.04, opacity: 0.7 }),
        aux('M 28 30 Q 34 24 42 30 Z', 'semantic', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.65, count: 12 }),
        aux('M 22 44 L 38 42 M 20 62 L 36 60', 'semantic', { anchor: 'start', width: 1.5, delay: 0.06, opacity: 0.5 }),
        aux('M 64 68 Q 70 64 74 70 Q 70 76 64 72 Z', 'phonetic', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.6, count: 12 }),
        aux('M 66 20 L 58 44', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.05, opacity: 0.65 }),
      ],
      fills: [
        { d: "M 20 28 Q 42 20 46 34 Q 48 58 42 74 Q 38 82 30 86 Q 10 92 10 88 Q 2 54 18 26 Z", role: "water", opacity: 0.13 },
        { d: "M 46 48 Q 70 44 90 46 Q 86 66 82 80 Q 68 76 56 82 Q 52 64 46 48 Z", role: "water", opacity: 0.1 },
      ]
    }),

    makeItem({
      "char": "紙",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "し",
      "on": [
        "シ"
      ],
      "kun": [
        "かみ"
      ],
      "category": "形声",
      "semanticPart": "糸",
      "phoneticPart": "氏",
      "memo": "細い絹糸（糸）の意味と、音を表す「シ（氏）」を合わせた、かみの字",
      "memoParts": [
        {
          "text": "細い絹糸（糸）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "シ（氏）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた、かみの字"
        }
      ]
    }, [
      { prim: "糸", box: [-4, 1, 50, 100], role: "semantic", useBox: true },
      { role: "phonetic", s0: "M 80 12 Q 62 16 46 30", s1: "M 76 14 Q 62 19 48 31" },
      { role: "phonetic", s0: "M 48 30 Q 42 46 48 64 Q 54 74 68 72", s1: "M 50 32 Q 45 47 51 62 Q 57 71 69 69" },
      { role: "phonetic", s0: "M 46 46 Q 66 38 90 42", s1: "M 49 45 Q 66 40 87 43" },
      { role: "phonetic", s0: "M 62 20 Q 78 46 90 82", s1: "M 61 23 Q 76 47 88 79" },
    ], {
      aux: [
        aux('M 70 26 Q 78 44 83 62', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.55 }),
        aux('M 54 34 Q 58 46 62 56', 'phonetic', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.5 }),
        aux('M 68 77 Q 76 81 85 79', 'phonetic', { anchor: 'start', width: 1.6, delay: 0.08, opacity: 0.55 }),
      ],
      fills: [
        { d: "M 46 30 Q 62 14 80 12 Q 72 24 62 30 Q 80 48 90 82 Q 72 68 62 54 Q 52 44 46 30 Z", role: "sky", opacity: 0.12 },
      ]
    }),

    makeItem({
      "char": "細",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "さい",
      "on": [
        "サイ"
      ],
      "kun": [
        "ほそ・い",
        "こま・か"
      ],
      "category": "形声",
      "semanticPart": "糸",
      "phoneticPart": "田",
      "memo": "細い糸（糸）の意味と、音を表す「サイ（田）」を合わせた、ほそいの字",
      "memoParts": [
        {
          "text": "細い糸（糸）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "サイ（田）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた、ほそいの字"
        }
      ]
    }, [
      { prim: "糸", box: [-4, 1, 50, 100], role: "semantic", useBox: true },
      { prim: "田", box: [34.7, 5.3, 66.7, 93.6], role: "phonetic", useBox: true },
    ], {
      aux: [
      ],
      fills: [
      ]
    }),

    makeItem({
      "char": "線",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "せん",
      "on": [
        "セン"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "糸",
      "phoneticPart": "泉",
      "memo": "細い糸（糸）の意味と、音を表す「セン（泉）」を合わせた字",
      "memoParts": [
        {
          "text": "細い糸（糸）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セン（泉）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた字"
        }
      ]
    }, [
      { prim: "糸", box: [-4, 1, 50, 100], role: "semantic", useBox: true },
      { prim: "白", box: [34.1, 2.2, 67.9, 46], role: "phonetic", useBox: true },
      { prim: "水", box: [36.1, 44.9, 66, 52.3], role: "phonetic", useBox: true },
    ], {
      aux: [
      ],
      fills: [
      ]
    }),

    makeItem({
      "char": "組",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "そ",
      "on": [
        "ソ"
      ],
      "kun": [
        "く・む",
        "くみ"
      ],
      "category": "形声",
      "semanticPart": "糸",
      "phoneticPart": "且",
      "memo": "糸を組む（糸）の意味と、音を表す「ソ（且）」を合わせた字",
      "memoParts": [
        {
          "text": "糸を組む（糸）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ソ（且）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた字"
        }
      ]
    }, [
      { prim: "糸", box: [-4, 1, 50, 100], role: "semantic", useBox: true },
      { role: "phonetic", s0: "M 50 12 Q 46 50 44 88", s1: "M 50 14 Q 47 50 47 86" },
      { role: "phonetic", s0: "M 50 12 Q 70 10 86 14 Q 88 50 90 88", s1: "M 52 15 Q 70 13 84 16 Q 85 50 88 86" },
      { role: "phonetic", s0: "M 48 38 Q 68 36 88 38", s1: "M 50 40 Q 68 38 86 40" },
      { role: "phonetic", s0: "M 46 63 Q 68 61 89 63", s1: "M 48 64 Q 68 62 87 64" },
      { role: "phonetic", s0: "M 40 88 Q 68 85 94 88", s1: "M 44 87 Q 68 85 92 87" },
    ], {
      aux: [
        aux(arcPath(56, 25, 3, 0, 360, 14), 'phonetic', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.55, count: 14 }),
        aux(arcPath(77, 25, 3, 0, 360, 14), 'phonetic', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.55, count: 14 }),
        aux(arcPath(55, 50, 3, 0, 360, 14), 'phonetic', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.55, count: 14 }),
        aux(arcPath(78, 50, 3, 0, 360, 14), 'phonetic', { anchor: 'start', width: 1.7, delay: 0.06, opacity: 0.55, count: 14 }),
        aux(arcPath(54, 75, 3, 0, 360, 14), 'phonetic', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.55, count: 14 }),
        aux(arcPath(78, 75, 3, 0, 360, 14), 'phonetic', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.55, count: 14 }),
        aux('M 44 92 Q 68 88 92 92', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.08, opacity: 0.5 }),
      ],
      fills: [
        { d: "M 50 14 Q 68 12 86 16 Q 87 26 86 36 Q 68 34 48 36 Q 49 24 50 14 Z", role: "sky", opacity: 0.12 },
        { d: "M 48 40 Q 68 38 87 40 Q 88 50 88 61 Q 68 59 46 61 Q 47 50 48 40 Z", role: "sky", opacity: 0.1 },
        { d: "M 46 65 Q 68 63 89 65 Q 90 76 91 86 Q 68 83 42 86 Q 43 76 46 65 Z", role: "sky", opacity: 0.09 },
      ]
    }),

    makeItem({
      "char": "絵",
      "grade": 2,
      "gyo": "か",
      "sortKana": "かい",
      "on": [
        "カイ",
        "エ"
      ],
      "kun": [],
      "category": "形声",
      "semanticPart": "糸",
      "phoneticPart": "会",
      "memo": "細い糸（糸）の意味と、音を表す「カイ（会）」を合わせた、えの字",
      "memoParts": [
        {
          "text": "細い糸（糸）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "カイ（会）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた、えの字"
        }
      ]
    }, [
      { prim: "糸", box: [-4, 1, 50, 100], role: "semantic", useBox: true },
      { role: "phonetic", s0: "M 66 10 Q 54 24 42 42", s1: "M 64 13 Q 54 25 44 40" },
      { role: "phonetic", s0: "M 64 10 Q 80 26 94 42", s1: "M 67 13 Q 80 26 91 40" },
      { role: "phonetic", s0: "M 48 48 Q 66 43 84 48", s1: "M 51 47 Q 66 44 81 47" },
      { role: "phonetic", s0: "M 42 64 Q 66 57 92 62", s1: "M 46 62 Q 66 58 89 61" },
      { role: "phonetic", s0: "M 60 66 Q 50 78 44 90 Q 66 86 82 78", s1: "M 62 67 Q 53 78 48 88 Q 66 84 80 78" },
      { role: "phonetic", s0: "M 76 68 Q 84 78 88 92", s1: "M 76 68 Q 83 78 86 90" },
    ], {
      aux: [
        aux('M 48 22 Q 56 14 66 12', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.55 }),
        aux('M 70 13 Q 80 22 88 34', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.05, opacity: 0.55 }),
        aux('M 54 54 Q 60 52 66 54 M 72 54 Q 78 52 84 54', 'phonetic', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.5 }),
        aux('M 56 80 Q 64 78 74 76', 'phonetic', { anchor: 'start', width: 1.6, delay: 0.07, opacity: 0.5 }),
        aux('M 44 92 Q 66 90 90 88', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.08, opacity: 0.5 }),
      ],
      fills: [
        { d: "M 66 8 Q 82 24 94 44 Q 80 46 64 42 Q 52 44 42 44 Q 55 22 66 8 Z", role: "sun", opacity: 0.12 },
        { d: "M 42 64 Q 66 56 92 62 Q 86 84 66 92 Q 48 86 42 64 Z", role: "foliage", opacity: 0.1 },
      ]
    }),

    makeItem({
      "char": "画",
      "grade": 2,
      "gyo": "か",
      "sortKana": "が",
      "on": [
        "ガ",
        "カク"
      ],
      "kun": [
        "えが・く",
        "かぎ・る",
        "はか・る"
      ],
      "category": "会意",
      "memo": "田の区画を筆でかき分けて、絵や区切りを描く形から生まれた字",
      "memoParts": [
        {
          "text": "田の区画を筆でかき分けて、絵や区切りを描く形から生まれた字"
        }
      ]
    }, [
      { role: "main", s0: "M 6 26 L 6 12 Q 30 -2 50 14 Q 74 0 94 16 L 94 28", s1: "M 16 22 Q 50 12 84 20" },
      { role: "main", s0: "M 30 30 Q 8 48 36 76", s1: "M 26 34 Q 18 52 30 70" },
      { role: "main", s0: "M 22 30 Q 52 8 84 34 Q 98 58 62 78", s1: "M 28 36 Q 50 26 74 36 Q 78 50 66 68" },
      { role: "main", s0: "M 48 10 Q 68 42 44 76", s1: "M 48 20 Q 54 42 50 66" },
      { role: "main", s0: "M 18 56 Q 50 34 84 56", s1: "M 32 52 Q 50 44 70 50" },
      { role: "main", s0: "M 18 82 Q 50 58 84 76", s1: "M 32 68 Q 50 60 70 66" },
      { role: "main", s0: "M 6 30 Q -8 66 24 90 Q 56 100 96 84 L 96 72", s1: "M 12 42 Q 6 68 30 84 Q 58 80 86 80" },
      { role: "main", s0: "M 94 24 Q 104 56 82 90 L 70 90", s1: "M 86 32 Q 94 56 84 84" },
    ], {
      aux: [
        aux('M 76 20 Q 82 8 90 10 Q 88 18 80 24 Z', 'main', { anchor: 'start', width: 1.9, delay: 0.04, opacity: 0.7, count: 12 }),
        aux('M 80 22 L 88 34', 'main', { anchor: 'start', width: 2.0, delay: 0.05, opacity: 0.75 }),
        aux('M 40 40 L 50 40 L 50 50 L 40 50 Z', 'main', { anchor: 'start', width: 1.3, delay: 0.06, opacity: 0.35 }),
        aux('M 58 42 L 66 42 L 66 50 L 58 50 Z', 'main', { anchor: 'start', width: 1.3, delay: 0.06, opacity: 0.35 }),
        aux('M 40 60 L 50 60 L 50 66 L 40 66 Z', 'main', { anchor: 'start', width: 1.3, delay: 0.06, opacity: 0.35 }),
        aux('M 58 62 L 66 62 L 66 68 L 58 68 Z', 'main', { anchor: 'start', width: 1.3, delay: 0.06, opacity: 0.35 }),
        aux('M 16 22 Q 16 12 22 14 Q 26 18 22 24', 'main', { anchor: 'start', width: 1.7, delay: 0.07, opacity: 0.6 }),
      ],
      fills: [
        { d: "M 26 32 Q 52 16 80 34 Q 90 54 64 74 Q 40 78 28 72 Q 10 50 26 32 Z", role: "foliage", opacity: 0.1 },
        { d: "M 8 36 Q -2 68 26 88 Q 56 96 92 80 L 84 88 Q 56 100 24 92 Q -2 70 8 36 Z", role: "earth", opacity: 0.12 },
      ]
    }),

    makeItem({
      "char": "図",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "ず",
      "on": [
        "ズ",
        "ト"
      ],
      "kun": [
        "はか・る"
      ],
      "category": "会意",
      "noteKey": "図",
      "memo": "囲い（囗）の中に、地図や絵のしるしを書きこんだ形から生まれた字",
      "memoParts": [
        {
          "text": "囲い（囗）の中に、地図や絵のしるしを書きこんだ形から生まれた字"
        }
      ]
    }, [
      { role: "main", s0: "M 12 10 Q 9 50 12 90", s1: "M 14 14 L 14 86" },
      { role: "main", s0: "M 12 10 Q 50 7 88 10 Q 91 50 88 90", s1: "M 14 14 L 86 14 L 86 86" },
      { role: "main", s0: "M 24 24 L 44 24 L 44 42 L 24 42 L 24 26", s1: "M 26 26 L 42 26 L 42 40 L 26 40 L 26 26" },
      { role: "main", s0: "M 52 38 L 52 28 L 61 21 L 70 28 L 70 38", s1: "M 54 38 L 54 30 L 62 23 L 70 30 L 70 38" },
      { role: "main", s0: "M 76 42 Q 56 48 48 58 Q 38 70 20 78", s1: "M 74 44 Q 56 50 48 60 Q 38 72 22 78" },
      { role: "main", s0: "M 62 62 L 82 62 L 82 82 L 62 82 L 62 64", s1: "M 64 64 L 80 64 L 80 80 L 64 80 L 64 64" },
      { role: "main", s0: "M 12 90 Q 50 93 88 90", s1: "M 14 86 L 86 86" },
    ], {
      aux: [
        aux('M 34 24 L 34 42 M 24 33 L 44 33', 'main', { anchor: 'start', width: 1.6, delay: 0.04, opacity: 0.55 }),
        aux('M 58 38 L 58 33 L 64 33 L 64 38', 'main', { anchor: 'start', width: 1.6, delay: 0.05, opacity: 0.6 }),
        aux('M 79 48 Q 62 54 54 64 Q 44 75 24 83', 'main', { anchor: 'start', width: 1.9, delay: 0.06, opacity: 0.7 }),
        aux('M 58 50 L 62 47 M 42 66 L 46 63', 'main', { anchor: 'start', width: 1.5, delay: 0.07, opacity: 0.55 }),
        aux('M 72 62 L 72 82 M 62 72 L 82 72', 'main', { anchor: 'start', width: 1.6, delay: 0.08, opacity: 0.55 }),
      ],
      fills: [
        { d: "M 12 10 Q 50 7 88 10 Q 91 50 88 90 Q 50 93 12 90 Q 9 50 12 10 Z", role: "sky", opacity: 0.1 },
        { d: "M 76 42 Q 56 48 48 58 Q 38 70 20 78 L 24 84 Q 44 76 56 64 Q 64 54 82 48 Z", role: "water", opacity: 0.22 },
        { d: "M 22 22 Q 46 20 76 22 Q 66 40 46 46 Q 30 42 22 22 Z", role: "foliage", opacity: 0.12 },
      ]
    }),

  ];

  // 全収録字の最終段階を KanjiVG 公式現代字形へ統一
  items.forEach(function (item) {
    Core.withKvgModern(item, item.char);
  });

  Core.registerPart({
    componentOrigins: {
      "至": "飛んできた鳥が地上にとどまる形から、目的地に「いたる」ことを表す",
      "占": "ひび割れた亀の甲羅（卜）をのぞきこんで、うらないの結果を口に告げる形",
      "易": "太陽（日）から光の筋がさし出す形から、うつり変わることを表す",
      "袁": "長く垂れた衣の形を表し、「遠」や「園」で音を表す音符になった",
      "厶": "腕を曲げて自分のものを囲いこむ形から、私的なものを表す",
      "㕣": "「八」と「口」を合わせた形で、川の水が集まる河口を表す",
      "氏": "先のとがった刃物、または根を張った木の形で、一族の名「うじ」にも使われる",
      "泉": "岩のすき間から白くわき出て、流れ落ちる水の形を表す",
      "且": "まつりの供物を積み重ねた台、または組んだ板の形を表す",
      "会": "ふた付きの器に食べ物や穀物を集め入れた形で、集まる・出会うことを表す"
    },
    originNotes: {
      "家": {
        "title": "なぜ屋根の下にブタ「豕」がいると「いえ」なのか？",
        "sections": [
          {
            "heading": "屋根の下に豚を飼った暮らし",
            "body": "「家」は、屋根と軒先を表す「宀」の下に、ブタの「豕」を置いた形です。古代の中国では、人の住む家の下の段でブタを飼い、大切な財産として育てていました。屋根の下にブタがいる、という風景がそのまま「いえ」を表す文字になったのです。"
          },
          {
            "heading": "ブタは「富」や「家族」のしるし",
            "body": "ブタは肉や皮、糞尿まで使える暮らしの糧であり、家の中にブタがいることは家族が安定して暮らしている証拠でもありました。そのため「家」は、単なる建物ではなく、家族や暮らしそのものを表す字として使われるようになりました。"
          }
        ]
      },
      "社": {
        "title": "なぜ神の祭壇「礻」と土地の神「土」で「やしろ」なのか？",
        "sections": [
          {
            "heading": "土地の神を祭る場所",
            "body": "「社」は、神を祭る祭壇を表す「礻（示）」と、大地・土地を表す「土」を合わせた形声文字です。その土地を守る神（産土神）をまつる場所が「やしろ」で、のちに人々が集まる組織やむらを表すようになりました。"
          },
          {
            "heading": "「会社」という言葉へ",
            "body": "土地の神をまつる共同体を「社」と呼んだことから、人々が目的のために集まってつくる組織も「社」と呼ばれるようになりました。「会社」「社会」「神社」など、日本語の「社」はこの「やしろ」の意味から広がっています。"
          }
        ]
      },
      "寺": {
        "title": "なぜ手「寸」と足あと「之（止）」から「お寺」になったのか？",
        "sections": [
          {
            "heading": "もとは役所を表す字",
            "body": "「寺」は、手を表す「寸」と、歩み・足あとを表す「之（止）」を合わせた形声文字です。手を使って仕事をする場所、つまり役所や役人たちが政務を行う役所の建物を表していました。"
          },
          {
            "heading": "仏教伝来で「お寺」の意味に",
            "body": "やがて仏教が伝わると、外国の僧侶が滞在し経典を翻訳した官営の施設「白馬寺」などの例にならって、僧侶が住んで仏教を学ぶ建物を「寺」と呼ぶようになりました。現在の「お寺」という意味は、この役所の意味から変化したものです。"
          }
        ]
      },
      "台": {
        "title": "なぜ高い物見台「臺」の簡単な代用字が「台」になったのか？",
        "sections": [
          {
            "heading": "もとは「臺」と書いた",
            "body": "もともと高い物見台や建物の土台を表す字は「臺」と書きました。しかし画数が多く書きにくかったため、音が同じ「台」を簡単な代用字として使うようになり、日本でも新字体として「台」を採用しました。"
          },
          {
            "heading": "「口」と「厶」の形",
            "body": "現在の「台」は、器・くちを表す「口」と、囲いこむ形の「厶」を合わせた形声文字として説明されます。高く積み上がった土台や、台の上に乗ることを表す「台」の意味は、もとの「臺」から受け継がれています。"
          }
        ]
      },
      "国": {
        "title": "旧字「國」から王を囲む「国」へ",
        "sections": [
          {
            "heading": "土地を囲む「囗」と玉・王",
            "body": "もともと国は「國」と書き、囲い（囗）の中に、刃物（戈）と口を置いて、武力で土地を守る形を表していました。日本では新字体として、囲いの中に宝の「玉」を置いた「国」を使うようになりました。"
          },
          {
            "heading": "「玉」を囲む意味",
            "body": "新しい「国」は、囲い（囗）の中に大切な宝の玉を納めた形で、守るべき大切な領土を表すと説明されます。四角い囲いが、国の境界や城壁を表していると考えると覚えやすくなります。"
          }
        ]
      },
      "図": {
        "title": "旧字「圖」からの新字体「図」",
        "sections": [
          {
            "heading": "囲いの中に書きこむ計画",
            "body": "もともと「圖」と書き、囲い（囗）の中に、土地の区画や計画を表す「啚」を置いていました。地図や設計図のように、囲いの中に絵やしるしを書きこんだものを表す字です。"
          },
          {
            "heading": "新字体「図」の形",
            "body": "日本では複雑な「圖」を省いて、囲いの中に「冬」のような形を入れた「図」を新字体として使うようになりました。中の形は、地図に書きこまれた道やしるしの名残と考えることができます。"
          }
        ]
      },
      "絵": {
        "title": "なぜ糸へん「糸」と「会」で「え」なのか？",
        "sections": [
          {
            "heading": "色とりどりの糸で描いた模様",
            "body": "「絵」は、糸へんの「糸」と、音カイを表す「会」を合わせた形声文字です。むかしは色とりどりの絹糸を刺しゅうして模様を描いたり、絹の布に絵を描いたりしたため、「糸」が意味を表すと考えられています。"
          },
          {
            "heading": "もとは「繪」と書いた",
            "body": "もともとは「繪」と書き、「会」は音カイを表していました。のちに画数の多い部分を簡単にした「絵」が使われるようになり、今日の「絵」という字になりました。"
          }
        ]
      },
      "京": {
        "title": "なぜ高い物見の建物が「みやこ」を表すのか？",
        "sections": [
          {
            "heading": "遠くまで見渡せる高い建物",
            "body": "「京」は、丘の上に遠くまで見渡せる高い物見の建物が建っている姿を表す象形文字です。むかしの王の都の中心には、そうした立派な高い建物や門が建てられていました。"
          },
          {
            "heading": "立派な都の姿から「みやこ」へ",
            "body": "都の中心にそびえる高い建物の姿が、いつしか「みやこ」そのものを表すようになりました。東京や京都のように、都を意味する地名に使われています。"
          }
        ]
      },
      "広": {
        "title": "なぜ屋根の「广」と「厶」で「ひろい」なのか？",
        "sections": [
          {
            "heading": "大きな家の中がゆったりと広い",
            "body": "「広」は、屋根のある大きな家を表す「广」と「厶」を合わせた字です。もともとは「廣」と書き、大きな建物の中がゆったりと広い様子を表していました。"
          },
          {
            "heading": "「厶」は「黄」を簡単にした形",
            "body": "現在の「広」にある「厶」は、もとの「廣」の中の部品「黄（音コウ）」を簡単にした形とされています。「廣」を省いて書きやすくした字が「広」です。"
          }
        ]
      },
      "細": {
        "title": "なぜ糸へん「糸」と「田」で「ほそい」なのか？",
        "sections": [
          {
            "heading": "細い糸のすがたがもと",
            "body": "「細」は、糸へんの「糸」と、音サイを表す「田」を合わせた形声文字です。細い糸のすがたを思い浮かべると分かるとおり、「糸」が細かい・ほそい意味を表しています。"
          },
          {
            "heading": "「田」はたんぼの意味ではない",
            "body": "右の「田」は、田んぼの意味ではなく、音サイを表すための部品です。もともとは人の頭のてっぺんや細かく分かれた形を表す部品が変わったものと説明されています。"
          }
        ]
      },
      "紙": {
        "title": "なぜ糸へん「糸」と「氏」で「かみ」なのか？",
        "sections": [
          {
            "heading": "絹糸のくずから紙を作った",
            "body": "「紙」は、糸へんの「糸」と、音シを表す「氏」を合わせた形声文字です。むかし中国で紙が作られ始めたころ、絹糸のくずや植物の繊維を水に溶かしてすいて紙にしたため、「糸」へんが付きました。"
          },
          {
            "heading": "「氏」は音シを表す部品",
            "body": "右の「氏」は「かみ」の意味ではなく、音シを表す部品です。材料に絹糸のくずを使っていたことが、今の「紙」の字に残っています。"
          }
        ]
      },
      "線": {
        "title": "なぜ糸へん「糸」と「泉」で「せん」なのか？",
        "sections": [
          {
            "heading": "ぴんと張った糸のような細長い筋",
            "body": "「線」は、糸へんの「糸」と、音センを表す「泉」を合わせた形声文字です。ぴんと張った糸のようにまっすぐ細長い筋を表すため、「糸」が意味を表しています。"
          },
          {
            "heading": "「泉」はわき水の意味ではない",
            "body": "右の「泉」は、わき水の意味を表しているのではなく、音センを表すための部品です。糸のように細く続く筋が、電線や直線といった「線」の意味につながっています。"
          }
        ]
      },
      "組": {
        "title": "なぜ糸へん「糸」と「且」で「くむ・くみ」なのか？",
        "sections": [
          {
            "heading": "糸を編み合わせた「組みひも」",
            "body": "「組」は、糸へんの「糸」と、音ソを表す「且」を合わせた形声文字です。何本もの糸をきれいに編み合わせる「組みひも」がもとになり、そこから人や物をまとめる「組・組み合わせ」へ意味が広がりました。"
          },
          {
            "heading": "「且」は音ソを表す部品",
            "body": "右の「且」は「くむ」の意味ではなく、音ソを表す部品です。糸を幾重にも組み合わせる姿から、仲間や集まりを「組」と呼ぶようになりました。"
          }
        ]
      }
    },
    items: items
  });
})();
