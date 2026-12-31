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
      "memo": "屋根（宀）の下に家畜の豚（豕）を飼う姿から生まれた字",
      "memoParts": [
        {
          "text": "屋根（宀）の下に家畜の豚（豕）を飼う姿から生まれた字"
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
      "noteKey": "戸",
      "memo": "片開きの木の扉1枚を描いた形。旧字は「戶」",
      "memoParts": [
        {
          "text": "片開きの木の扉1枚を描いた形。旧字は「戶」"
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
      "memo": "左右一対の扉を並べた、両開きの門を描いた形",
      "memoParts": [
        {
          "text": "左右一対の扉を並べた、両開きの門を描いた形"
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
      "memo": "屋根（宀）の意味と、音を表す「シ→シツ（至）」を合わせた、奥まで落ち着く部屋の字",
      "memoParts": [
        {
          "text": "屋根（宀）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "シ→シツ（至）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた、奥まで落ち着く部屋の字"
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
      "memo": "屋根のある建物（广）の意味と、音を表す「セン→テン（占）」を合わせた、店の字",
      "memoParts": [
        {
          "text": "屋根のある建物（广）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "セン→テン（占）",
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
      "noteKey": "市",
      "memo": "行き来する足（止・之）と区画の囲いを合わせた、人が集まり物を交換する広場の字",
      "memoParts": [
        {
          "text": "行き来する足（止・之）と区画の囲いを合わせた、人が集まり物を交換する広場の字"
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
      "memo": "囲い（囗）と、ほこ（戈）で町を守る「或」を合わせた旧字「國」から、新字体で「国」になった字",
      "memoParts": [
        {
          "text": "囲い（囗）と、ほこ（戈）で町を守る「或」を合わせた旧字「國」から、新字体で「国」になった字"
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
      "memo": "手（寸）の意味と、音を表す「ジ（止＝之）」を合わせた、役所から寺になった字",
      "memoParts": [
        {
          "text": "手（寸）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ジ（止＝之）",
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
      "noteKey": "場",
      "semanticPart": "土",
      "phoneticPart": "昜",
      "memo": "地面（土）の意味と、音を表す「ヨウ→ジョウ（昜）」を合わせた字",
      "memoParts": [
        {
          "text": "地面（土）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "ヨウ→ジョウ（昜）",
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
      "noteKey": "広",
      "semanticPart": "广",
      "phoneticPart": "黄",
      "memo": "大きな屋根の建物（广）の意味と、音を表す「コウ（黄）」を合わせた旧字「廣」から、新字体で「広」になった字",
      "memoParts": [
        {
          "text": "大きな屋根の建物（广）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "コウ（黄）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた旧字「廣」から、新字体で「広」になった字"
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
      "noteKey": "間",
      "memo": "本字は「閒」。門のすき間から月の光が差し込む姿を表し、のちに「日」と書かれるようになった字",
      "memoParts": [
        {
          "text": "本字は「閒」。門のすき間から月の光が差し込む姿を表し、のちに「日」と書かれるようになった字"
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
      "category": "象形",
      "noteKey": "台",
      "memo": "高く築いた物見台の姿を描いた本字「臺」の略字として、同じ音の別字「台」を当てた字",
      "memoParts": [
        {
          "text": "高く築いた物見台の姿を描いた本字「臺」の略字として、同じ音の別字「台」を当てた字"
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
      "memo": "弦を張ってしなる弓の形から生まれた字",
      "memoParts": [
        {
          "text": "弦を張ってしなる弓の形から生まれた字"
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
      "memo": "矢じり・軸・羽根を備えた矢の形から生まれた字",
      "memoParts": [
        {
          "text": "矢じり・軸・羽根を備えた矢の形から生まれた字"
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
      "memo": "刃と柄を備えた古代の片刃の小刀を描いた形",
      "memoParts": [
        {
          "text": "刃と柄を備えた古代の片刃の小刀を描いた形"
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
      "memo": "工作に使う定規・差し金などの大工道具の形から生まれた字",
      "memoParts": [
        {
          "text": "工作に使う定規・差し金などの大工道具の形から生まれた字"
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
      "memo": "ふね（舟）の意味と、音を表す「エン→セン（㕣）」を合わせた字",
      "memoParts": [
        {
          "text": "ふね（舟）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "エン→セン（㕣）",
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
      "memo": "絹糸・繊維（糸）の意味と、音を表す「シ（氏）」を合わせた、かみの字",
      "memoParts": [
        {
          "text": "絹糸・繊維（糸）",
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
      "noteKey": "細",
      "semanticPart": "糸",
      "phoneticPart": "囟",
      "memo": "細い糸（糸）の意味と、音を表す「シン→サイ（囟）」を合わせた、ほそいの字",
      "memoParts": [
        {
          "text": "細い糸（糸）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "シン→サイ（囟）",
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
      "noteKey": "線",
      "semanticPart": "糸",
      "phoneticPart": "泉",
      "memo": "ひとすじの糸（糸）の意味と、音を表す「セン（泉）」を合わせた字",
      "memoParts": [
        {
          "text": "ひとすじの糸（糸）",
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
      "noteKey": "組",
      "semanticPart": "糸",
      "phoneticPart": "且",
      "memo": "組みひも・糸（糸）の意味と、音を表す「ソ（且）」を合わせた字",
      "memoParts": [
        {
          "text": "組みひも・糸（糸）",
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
      "noteKey": "絵",
      "semanticPart": "糸",
      "phoneticPart": "會",
      "memo": "色糸（糸）の意味と、音を表す「カイ→エ（會）」を合わせた旧字「繪」から、新字体で「絵」になった字",
      "memoParts": [
        {
          "text": "色糸（糸）",
          "role": "semantic"
        },
        {
          "text": "の意味と、音を表す「"
        },
        {
          "text": "カイ→エ（會）",
          "role": "phonetic"
        },
        {
          "text": "」を合わせた旧字「繪」から、新字体で「絵」になった字"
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
      "noteKey": "画",
      "memo": "筆を持つ手（聿）で田畑（田）の境界線を引く旧字「畫」から、新字体で「画」になった字",
      "memoParts": [
        {
          "text": "筆を持つ手（聿）で田畑（田）の境界線を引く旧字「畫」から、新字体で「画」になった字"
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
      "memo": "囲い（囗）の中に穀倉・区画（啚）を入れた旧字「圖」から、新字体で「図」になった字",
      "memoParts": [
        {
          "text": "囲い（囗）の中に穀倉・区画（啚）を入れた旧字「圖」から、新字体で「図」になった字"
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
      "至": "矢が地面に突き刺さり行き着く形から、目的地に「いたる」ことを表す",
      "占": "ひび割れた亀の甲羅（卜）をのぞきこんで、うらないの結果を口に告げる形",
      "昜": "祭壇の上から太陽が照り、光が広がる形を表し、「場」「陽」などの音符になった",
      "或": "城壁の町（口）をほこ（戈）で守る形を表し、旧字「國」の音と意味を担う",
      "袁": "長く垂れた衣の形を表し、「遠」や「園」で音を表す音符になった",
      "㕣": "山あいのくぼ地・沼を表す形で、「船」「沿」などの音符になった",
      "氏": "先のとがった刃具、または根を張った木の形で、一族の名「うじ」にも使われる",
      "囟": "赤ん坊の頭のひよめき・頭蓋骨の形を表し、「思」「細」の部品になった",
      "泉": "岩のすき間から白くわき出て、流れ落ちる水の形を表す",
      "且": "まつりの供物を積み重ねた台の形を表す",
      "會": "三角形のふたをかぶせた蒸し器に穀物を集める形で、集まる・合わせることを表す",
      "啚": "高く築いた穀倉や土地の区画を表し、旧字「圖」の内側に入った部品"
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
      "戸": {
        "title": "旧字「戶」と片開きの木の扉",
        "sections": [
          {
            "heading": "1枚の木の扉をかたどった象形",
            "body": "「戸」の旧字は「戶」と書き、古代の木造の片開き扉1枚をかたどった象形文字です。左右一対の扉を並べた「門」の片側にあたります。"
          },
          {
            "heading": "旧字「戶」から新字体「戸」へ",
            "body": "現代の新字体では上の払い線が横画に整えられて「戸」になりました。建物の出入り口から、家や世帯を数える言葉にも使われています。"
          }
        ]
      },
      "市": {
        "title": "人が集まり物を交換する広場「市」",
        "sections": [
          {
            "heading": "区画と行き来する足を表す古文字",
            "body": "金文や小篆の「市」は、まちの区画・囲いの中に、人が行き来する足（止）や音符「之」を組み合わせた形をしています。人々が集まって品物を交換する広場を表した字です。"
          },
          {
            "heading": "「竿に掛けた布」はのちの俗説",
            "body": "現代の字形から「竿に布を掛けた目印」と説明されることもありますが、古文字の実際の形とは異なります。古文字の形では、人が集い行き来する取引の場（いち）がもとになっています。"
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
            "body": "「寺」は、手を表す「寸」と、歩み・足あとを表す音符「之（止）」を合わせた形声文字です。手を使って政務を行う場所、つまり役所の建物を表していました。"
          },
          {
            "heading": "仏教伝来で「お寺」の意味に",
            "body": "やがて仏教が伝わると、外国の僧侶が滞在し経典を翻訳した官営の施設「白馬寺」などの例にならって、僧侶が住んで仏教を学ぶ建物を「寺」と呼ぶようになりました。現在の「お寺」という意味は、この役所の意味から変化したものです。"
          }
        ]
      },
      "場": {
        "title": "右側は「易」ではなく「昜」",
        "sections": [
          {
            "heading": "土地「土」＋音符「昜」の形声文字",
            "body": "「場」は、地面や土地を表す「土」に、音ヨウ→ジョウを表す「昜」を合わせた形声文字です。もともとは神をまつるために平らにならした広場を表しました。"
          },
          {
            "heading": "「易」とは別の部品",
            "body": "右側の「昜」は、祭壇の上から太陽が照り光が広がる形に由来し、「陽」「湯」「揚」などにも使われる部品です。「易（エキ・イ）」とは横線1本が異なる別の部品です。"
          }
        ]
      },
      "間": {
        "title": "もとは門のすき間の月光「閒」だった",
        "sections": [
          {
            "heading": "本字は「門」と「月」の「閒」",
            "body": "「間」の本字は「閒」です。小篆では、閉じた「門」のわずかなすき間から「月」の光が差し込む姿を表した会意文字で、すき間・あいだを意味しました。"
          },
          {
            "heading": "より古い金文では門の上に「月」があった",
            "body": "より古い金文の「閒」では、門の両扉のあいだではなく、門の上に「月」を置いた配置で描かれていました。のちの小篆の時代に、門の両扉のすき間中央に月が収まる今の配置へと整いました。",
            "figure": {
              "viewBox": "0 0 300 300",
              "markup": "<g fill=\"currentColor\"><g transform=\"translate(0,-752.36)\"> <path style=\"fill:currentColor\" d=\"m 81.53,1032.93 c -0.61,-1.58 -0.61,-11.99 -0.02,-23.15 0.6,-11.15 1.39,-33.41 1.77,-49.46 1.61,-68.73 2.97,-94.22 5.17,-96.53 3.37,-3.55 7.48,5.94 7.48,17.3 0,6.54 0.62,9.23 2.09,8.98 1.15,-0.19 8.27,0.25 15.82,0.97 11.85,1.14 14.42,1.97 18.69,6.05 6.7,6.4 8.52,14.47 7.67,33.95 -1.01,23.18 -3.59,32 -11.78,40.23 -6.61,6.65 -12.62,9.14 -27.81,11.55 -5.91,0.94 -6.2,1.3 -7.16,8.84 -0.55,4.33 -1.39,9.74 -1.87,12.04 -0.48,2.29 -1.28,8.65 -1.77,14.13 -0.98,11.01 -6.2,20.51 -8.28,15.09 z m 36.32,-62.35 c 5.52,-2.1 7.06,-4.41 10.58,-15.92 2.94,-9.6 2.93,-9.92 -0.14,-12.22 -2.452,-1.84 -6.33,-2.11 -17.34,-1.23 -7.8,0.62 -14.3,1.24 -14.45,1.38 -0.48,0.44 -0.9,13.39 -0.73,22.55 l 0.16,8.95 8.92,-0.97 c 4.91,-0.54 10.76,-1.67 13,-2.52 z m 12.07,-40.28 c 0.84,-0.81 0.84,-6.2 0,-12.62 -1.91,-14.69 -5.38,-17.57 -21.65,-17.95 l -11.5,-0.27 -0.48,16.15 -0.48,16.15 4.65,0.74 c 6.64,1.05 27.73,-0.51 29.46,-2.18 z m 69.09,77.19 c -0.43,-13.09 -0.82,-14.63 -3.82,-15.13 -1.84,-0.3 -5.59,-1.56 -8.34,-2.8 -2.75,-1.24 -7.82,-2.77 -11.26,-3.41 -3.44,-0.64 -6.26,-1.74 -6.26,-2.45 0,-0.71 -1.42,-1.66 -3.17,-2.12 -6.64,-1.74 -8.89,-8.57 -10.16,-30.88 -0.92,-16.265 -0.68,-22.54 1.05,-26.85 1.24,-3.09 2.26,-7.67 2.26,-10.18 0,-5.86 6.34,-15.27 12.18,-18.08 2.504,-1.2 11.38,-2.53 19.73,-2.94 8.35,-0.41 15.84,-1.16 16.65,-1.66 0.81,-0.5 1.48,-4.62 1.48,-9.15 0,-8.11 0.78,-9.39 4.27,-6.97 2.56,1.78 6.24,11.59 5.06,13.49 -1.73,2.8 -8.11,69.43 -7.93,82.82 0.07,5.29 -3.13,42.98 -4.01,47.13 -0.49,2.33 -2.02,3.75 -4.03,3.75 -2.92,0 -3.29,-1.42 -3.72,-14.578 z m 4.04,-34.82 c 0.67,-4.69 0.67,-11.77 -0.01,-15.74 -1.44,-8.44 -3.22,-9.24 -23.94,-10.71 l -13.1,-0.93 0,9.95 c 0,5.47 0.83,11.77 1.85,14.01 2.76,6.05 17.31,12.83 26.49,12.34 l 7.49,-0.4 1.22,-8.53 z m 1.42,-34.43 c 0.06,-0.23 0.49,-8.03 0.97,-17.34 0.59,-11.64 0.27,-17.28 -1.02,-18.08 -2.78,-1.72 -23.78,-2.17 -27.02,-0.59 -1.53,0.75 -3.32,3.78 -3.97,6.74 -0.65,2.96 -1.75,6.53 -2.44,7.94 -5.25,10.64 -5.51,11.76 -3.67,15.79 1.47,3.22 3.38,4.22 9.03,4.73 9.1,0.82 27.99,1.36 28.13,0.81 z m -95.7,-77.49 c -6.2,-1.608 -1.46,-4.69 7.98,-5.18 l 9.71,-0.51 -1.28,-21.18 c -0.71,-11.65 -1.49,-24.18 -1.75,-27.85 -0.26,-3.67 -0.54,-9.78 -0.64,-13.58 -0.15,-6.04 -0.74,-7.07 -4.76,-8.22 -2.52,-0.72 -7.03,-1.27 -10.01,-1.23 -8.75,0.13 -6.32,-3.77 3.75,-6.02 13.26,-2.97 46.48,-6.71 60.11,-6.77 19.98,-0.09 22.05,3.81 19.09,36.079 -1.93,21.09 -3.07,24.8 -10.38,33.93 -10.05,12.55 -14.64,15.27 -33.39,19.78 -7.7,1.85 -32.32,2.33 -38.44,0.74 z m 45.44,-11.76 c 13.02,-5.44 24.7,-16.74 25.27,-24.48 1.02,-13.7 -0.01,-43.21 -1.56,-44.76 -1.2,-1.2 -5.49,-1.16 -13.92,0.13 -6.7,1.03 -15.55,2.32 -19.66,2.88 -4.11,0.56 -8.16,1.44 -9,1.96 -0.9,0.55 -1.09,12.07 -0.47,27.8 0.58,14.77 1.07,30.08 1.08,34.03 l 0.02,7.17 6.26,-1.17 c 3.44,-0.64 8.84,-2.25 11.99,-3.56 z m -1.56,-16.01 c 0,-3.07 -0.42,-12.27 -0.94,-20.44 -1.09,-17.26 0.18,-20.67 6.58,-17.75 4.01,1.83 4.22,2.58 4.19,15.52 -0.02,7.48 -0.65,14.83 -1.4,16.334 -0.75,1.5 -2.34,4.8 -3.52,7.32 -2.89,6.19 -4.92,5.78 -4.92,-0.99 z\" /> </g></g>",
              "label": "金文の「間」",
              "caption": "金文（本字「閒」。門の上に「月」を置いた配置）"
            }
          },
          {
            "heading": "「月」から「日」へ変わった経緯",
            "body": "のちに門の中の「月」が「日」と書き換えられるようになり、現代の「間」が広く定着しました。現在でも「時間」「空間」など、あいだを表す言葉に広く使われています。"
          }
        ]
      },
      "台": {
        "title": "本字は高く築いた物見台「臺」、別字「台」を略字に代用",
        "sections": [
          {
            "heading": "本字「臺」は高い物見台の象形",
            "body": "高く築いた土台の上に建つ物見台を表す本字は「臺」です。小篆では、高い土台の上に広く張り出したひさしと屋根つきの楼閣を備えた姿が描かれています。"
          },
          {
            "heading": "いちばん古い甲骨文の「臺」",
            "body": "いちばん古い甲骨文の「臺」は、高い屋根と柱を立てた縦長のやぐらのような姿で描かれていました。のちの小篆の時代に、張り出したひさしと幅広い基壇（至）を備えたどっしりした「臺」の形へ整いました。",
            "figure": {
              "viewBox": "0 0 164 162",
              "markup": "<g fill=\"currentColor\"><g><path style=\"opacity:0.715\" fill=\"currentColor\" d=\"M 95.5,6.5 C 103.577,6.03 105.243,8.86 100.5,15C 101.592,20.13 101.759,25.29 101,30.5C 98.244,33.087 96.08,36.087 94.5,39.5C 94.99,42.51 95.32,45.51 95.5,48.5C 94.93,50.06 94.26,51.56 93.5,53C 96,54.22 98.67,54.55 101.5,54C 112.982,58.01 113.148,61.84 102,65.5C 98.31,62.33 94.14,61.33 89.5,62.5C 89.51,65.85 90.51,68.85 92.5,71.5C 92.29,72.086 91.96,72.586 91.5,73C 94.25,77.58 96.41,82.41 98,87.5C 102.499,90.35 106.665,93.512 110.5,97C 113.949,102.055 112.616,105.055 106.5,106C 106.957,106.414 107.291,106.914 107.5,107.5C 106.349,117.276 104.349,126.609 101.5,135.5C 103.349,140.165 103.516,144.832 102,149.5C 99.146,152.016 96.48,151.683 94,148.5C 93.26,146.559 93.42,144.726 94.5,143C 93.64,142.311 92.98,141.478 92.5,140.5C 93.4,137.654 94.4,134.82 95.5,132C 94.58,128.805 94.91,125.639 96.5,122.5C 95.95,119.369 96.28,116.203 97.5,113C 96.79,110.069 96.79,107.069 97.5,104C 97.05,101.045 96.21,98.21 95,95.5C 92.03,90.64 88.7,85.97 85,81.5C 85.65,79.1 84.82,77.1 82.5,75.5C 77.94,81.436 72.94,86.936 67.5,92C 65.47,93.88 63.14,95.046 60.5,95.5C 59.99,101.455 60.99,107.122 63.5,112.5C 62.13,115.656 62.46,118.656 64.5,121.5C 63.696,122.941 63.03,124.441 62.5,126C 64.83,128.905 65.16,132.072 63.5,135.5C 65.02,138.289 65.68,141.123 65.5,144C 64.02,147.665 61.35,149.498 57.5,149.5C 57.19,146.72 56.19,144.22 54.5,142C 53.92,134.161 53.92,126.161 54.5,118C 51.8,109.074 50.8,100.074 51.5,91C 56,89.8 60,87.8 63.5,85C 69.037,78.11 74.7,71.28 80.5,64.5C 78.89,64.97 77.39,64.3 76,62.5C 71.27,64.853 66.6,64.853 62,62.5C 61.57,59.07 63.07,56.73 66.5,55.5C 69.652,55.71 72.99,55.71 76.5,55.5C 74.84,47.5 73.17,39.5 71.5,31.5C 72.94,29.08 74.94,27.08 77.5,25.5C 80.61,28.04 82.27,31.37 82.5,35.5C 83.67,35.08 84.67,34.41 85.5,33.5C 84.5,32.17 83.5,30.83 82.5,29.5C 83.85,28.32 83.69,27.32 82,26.5C 81.5,23.854 81.34,21.19 81.5,18.5C 84.18,17.99 86.84,17.83 89.5,18C 91.02,20.6 91.85,23.43 92,26.5C 94.47,24.94 94.97,22.94 93.5,20.5C 94.04,19.25 94.71,18.09 95.5,17C 94.7,13.67 94.7,10.17 95.5,6.5 Z M 85.5,44.5 C 86.782,45.71 86.782,47.04 85.5,48.5C 83.07,46.85 83.07,45.52 85.5,44.5 Z\"/></g></g>",
              "label": "甲骨文の「台」",
              "caption": "甲骨文（本字「臺」。高い屋根と柱をもつ縦長の物見台）"
            }
          },
          {
            "heading": "同じ音の別字「台」を略字として採用",
            "body": "「臺」は画数が多いため、同じ読みを持つ別字の「台（厶＋口、本来はよろこぶ・われの意）」が略字として代用され、日本の新字体でも「台」が採用されました。"
          }
        ]
      },
      "国": {
        "title": "旧字「國（囗＋或）」から新字体「国」へ",
        "sections": [
          {
            "heading": "囲い「囗」と町を守る「或」からなる旧字「國」",
            "body": "「国」の旧字は「國」です。領土の境界を表す囲い「囗」の中に、城壁の町（口）をほこ（戈）で守る姿「或（音コク）」を合わせた字で、城壁と武器で守られたクニを表していました。"
          },
          {
            "heading": "新字体で中を「玉」に省略",
            "body": "「國」は画数が多いため、古くから行われていた略字のひとつ（中を「玉」にした形）が現代日本の新字体「国」として採用されました。もともとの成り立ちは「玉」ではなく「或」です。"
          }
        ]
      },
      "画": {
        "title": "旧字「畫（聿＋田＋境界）」から新字体「画」へ",
        "sections": [
          {
            "heading": "筆で田畑の境界を引く旧字「畫」",
            "body": "「画」の旧字は「畫」です。筆を持つ手「聿」で、田畑「田」のまわりに区切りの境界線を引く姿を表した会意文字で、区切る・えがく・計画する意味を持ちます。"
          },
          {
            "heading": "いちばん古い甲骨文にはまだ「田」がなかった",
            "body": "いちばん古い甲骨文では、筆を持つ手「聿」が模様や区切りを描く姿だけで表されており、下の「田」はまだ入っていませんでした。のちの小篆「畫」の時代に「田」と境界線が加わって、今の構成に整いました。",
            "figure": {
              "viewBox": "0 0 300 300",
              "markup": "<g fill=\"currentColor\"><g transform=\"translate(0,-752.36)\"> <path style=\"fill:currentColor\" d=\"m 150.39,1032.56 c -0.37,-0.6 -0.18,-1.882 0.43,-2.86 0.6,-0.97 0.55,-4 -0.11,-6.73 -6.6,-27.16 -7.89,-39.62 -4.11,-39.62 1.99,0 5.29,8.77 8.43,22.34 l 3.11,13.44 2.69,-3.28 c 2.91,-3.55 17.27,-32.79 17.27,-35.17 0,-1.69 -19.8,-21.8 -21.47,-21.8 -0.62,0 -2.32,1.07 -3.78,2.38 -1.46,1.31 -6.01,5.24 -10.11,8.73 -4.1,3.49 -11.56,10.22 -16.58,14.95 l -9.13,8.6 1.08,7.82 c 1.59,11.45 1.93,11.51 9.37,1.7 0.57,-0.75 2.03,-2.89 3.24,-4.758 3.88,-5.97 7.96,-10.08 7.97,-8.02 0.01,4.75 -6.17,22.63 -8.88,25.7 -1.65,1.87 -3.4,5.08 -3.89,7.137 -0.48,2.06 -1.79,3.74 -2.89,3.74 -1.11,0 -2.01,0.61 -2.01,1.36 0,2.47 -3.39,1.41 -5.45,-1.7 -1.11,-1.68 -2.43,-5.2 -2.92,-7.82 -0.49,-2.62 -1.82,-8.41 -2.95,-12.87 -1.34,-5.28 -1.62,-8.93 -0.81,-10.45 0.69,-1.28 1.25,-3.62 1.25,-5.19 0,-1.57 1.07,-3.23 2.38,-3.7 1.31,-0.47 6.05,-4.27 10.54,-8.45 9.04,-8.42 15.12,-13.49 22.74,-18.93 2.79,-1.99 5.08,-4.29 5.1,-5.11 0.016,-0.82 -2.57,-4.29 -5.75,-7.71 -3.18,-3.43 -8.07,-8.71 -10.88,-11.75 -3.84,-4.16 -5.1,-6.68 -5.1,-10.22 0,-2.58 0.5,-5 1.11,-5.38 0.61,-0.38 1.94,-5.612 2.96,-11.64 1.02,-6.02 2.02,-10.95 2.22,-10.95 1.08,0 23.62,23.56 23.62,24.69 0,0.73 0.92,2.25 2.04,3.37 1.81,1.81 2.2,1.61 3.47,-1.8 0.79,-2.11 2.66,-6.22 4.17,-9.14 1.51,-2.92 3.68,-8.12 4.84,-11.56 2.53,-7.53 2.26,-7.19 5.01,-6.13 1.23,0.47 2.23,1.96 2.23,3.32 0,1.35 0.46,2.66 1.02,2.91 0.56,0.25 3.01,4.24 5.44,8.87 5.42,10.32 5.71,15.57 1.03,18.64 -4.99,3.27 -25.16,21.86 -25.16,23.19 0,0.37 4.59,5.27 10.2,10.88 5.61,5.61 10.2,11.09 10.2,12.18 0,1.09 0.61,2.36 1.36,2.821 2.63,1.62 1.3,5.8 -5.44,17.12 -3.74,6.28 -6.8,12.19 -6.8,13.12 -5.4e-4,0.93 -0.61,1.7 -1.36,1.7 -0.75,0 -1.36,1.22 -1.36,2.72 0,1.5 -0.46,2.72 -1.02,2.72 -0.56,0 -2.5,2.79 -4.31,6.2 -4.58,8.63 -11.96,14.02 -14.21,10.38 z m 16.25,-93.06 c 4.47,-4.67 10.11,-10.98 12.53,-14.02 4.33,-5.43 4.37,-5.59 2.21,-9.92 -1.77,-3.54 -2.56,-4.08 -4.1,-2.81 -1.05,0.87 -1.91,2.43 -1.91,3.46 0,1.03 -0.61,1.87 -1.36,1.87 -0.75,0 -1.36,0.76 -1.36,1.7 -2e-5,0.93 -2.11,3.38 -4.69,5.44 -4.66,3.72 -8.91,4.89 -8.91,2.47 0,-0.7 -1.26,-1.67 -2.8,-2.16 -1.54,-0.49 -5.5,-3.59 -8.8,-6.89 -3.3,-3.3 -6.24,-6 -6.54,-6 -0.3,0 -1.3,2.73 -2.24,6.07 -1.62,5.79 -1.53,6.27 1.99,10.54 6.46,7.82 16.32,18.58 17.09,18.66 0.41,0.04 4.4,-3.74 8.87,-8.42 z m -8.77,-46.9 c -0.71,-2.8 -1.69,-8 -2.17,-11.56 -0.49,-3.55 -1.46,-6.46 -2.16,-6.46 -0.7,0 -1.29,0.46 -1.32,1.02 -0.08,1.94 -7.94,9.7 -10.26,10.12 -3.35,0.6 -3.76,-2.02 -0.84,-5.39 1.38,-1.6 3.61,-5.53 4.95,-8.74 1.34,-3.21 3.13,-7.32 3.97,-9.14 1.78,-3.83 1.52,-30.82 -0.45,-46.32 -1.14,-8.99 -1.93,-27.59 -1.54,-36.36 0.39,-8.75 8.29,1.83 8.29,11.11 0,5.86 0.33,6.24 8.71,10.1 0.72,0.33 0.9,-5.69 0.43,-14.57 -0.84,-15.84 0.04,-18.2 4.71,-12.76 3.49,4.07 4.2,7.37 4.62,21.78 0.34,11.47 0.91,14.67 3.2,17.88 1.53,2.15 2.79,4.8 2.79,5.88 0,1.08 0.98,3.93 2.19,6.35 5.03,10.08 8.01,31.32 4.68,33.37 -1.7,1.05 -4.15,-3.64 -4.15,-7.96 0,-1.88 -0.56,-4.83 -1.25,-6.55 -1.37,-3.42 -2.17,-5.54 -5.49,-14.58 -2.66,-7.24 -5.06,-8.46 -6.34,-3.25 -2.13,8.66 -8.67,13.66 -8.67,6.63 0,-1.83 0.61,-3.7 1.36,-4.16 0.75,-0.46 1.36,-4.69 1.36,-9.39 0,-6.9 -0.54,-9.03 -2.8,-11.08 -2.4,-2.17 -2.98,-2.25 -4.05,-0.55 -0.68,1.09 -0.96,2.91 -0.61,4.04 0.35,1.13 1.23,9.08 1.95,17.67 2.93,34.81 2.06,31.84 12.5,42.68 8.97,9.31 10.62,11.68 8.15,11.68 -1.37,0 -14.01,-9.38 -15.47,-11.48 -0.55,-0.79 -1.02,3.15 -1.04,8.76 -0.06,16.02 -2.65,21.55 -5.26,11.22 z\" /> </g></g>",
              "label": "甲骨文の「画」",
              "caption": "甲骨文（旧字「畫」。筆を持つ手のみで、下の「田」はまだない）"
            }
          },
          {
            "heading": "新字体「画」への省略",
            "body": "現代の新字体では上の「聿」を横線1本に略し、田のまわりの囲い（凵）を残した「画」になりました。"
          }
        ]
      },
      "図": {
        "title": "旧字「圖（囗＋啚）」から新字体「図」へ",
        "sections": [
          {
            "heading": "囲い「囗」の中に穀倉・区画「啚」を納めた旧字「圖」",
            "body": "「図」の旧字は「圖」です。境界の囲い「囗」の中に、穀倉や土地の区画を表す「啚」を入れた字で、土地の計画や見取り図・はかりごとを表しました。"
          },
          {
            "heading": "新字体「図」への省略",
            "body": "複雑な「啚」を簡略化し、囲いの中に短い画を入れた「図」が現代の新字体として定着しました。"
          }
        ]
      },
      "絵": {
        "title": "旧字「繪（糸＋會）」と色糸の刺しゅう",
        "sections": [
          {
            "heading": "色とりどりの絹糸で模様を描く旧字「繪」",
            "body": "「絵」の旧字は「繪」です。絹糸を表す「糸」に、音カイ→エを表す「會（蒸し器・集める）」を合わせた形声文字で、もともとは五色の絹糸を集めて刺しゅうや彩色の模様を描くことを表しました。"
          },
          {
            "heading": "新字体で「會」を「会」に省略",
            "body": "現代の新字体では右側の「會」を「会」に略した「絵」が使われています。"
          }
        ]
      },
      "京": {
        "title": "なぜ高い物見の建物が「みやこ」を表すのか？",
        "sections": [
          {
            "heading": "遠くまで見渡せる高い楼閣",
            "body": "「京」は、高台の上に遠くまで見渡せる物見の楼閣が建つ姿を表す象形文字です。古代の王都の中心には、このような高床の建物や城門が築かれました。"
          },
          {
            "heading": "都の象徴から「みやこ」へ",
            "body": "都の中心にそびえる高い建物の姿が、そのまま「みやこ」を表すようになりました。東京や京都のように、都を意味する地名に使われています。"
          }
        ]
      },
      "広": {
        "title": "旧字「廣（广＋黄）」から新字体「広」へ",
        "sections": [
          {
            "heading": "大きな屋根の建物「广」＋音符「黄」",
            "body": "「広」の旧字は「廣」です。大きな屋根のある建物を表す「广」に、音コウを表す「黄」を合わせた形声文字で、奥行きがゆったりと広い建物を表していました。"
          },
          {
            "heading": "いちばん古い甲骨文の「廣」は左右対称の切妻屋根だった",
            "body": "いちばん古い甲骨文の「廣」では、今の片屋根「广」ではなく、左右対称の大きな切妻屋根（宀型）の下に音符「黄」を収めた姿で書かれていました。のちの小篆の時代に片屋根の「广」と「黄」の形に整いました。",
            "figure": {
              "viewBox": "0 0 300 300",
              "markup": "<g fill=\"currentColor\"><path d=\"m 176.53,283.6 c 0,-0.96 -1.08,-3.99 -2.4,-6.72 -2.03,-4.2 -2.47,-6 -2.85,-11.54 -0.25,-3.61 -1.16,-9.99 -2.04,-14.18 -1.86,-8.86 -2.2,-17.37 -1.43,-35.61 0.73,-17.27 0.04,-20.38 -8.86,-40.09 -2.14,-4.75 -4.08,-9.79 -4.31,-11.21 -0.23,-1.42 -0.96,-3.07 -1.63,-3.68 -1.14,-1.03 -1.62,-0.65 -7.28,5.67 -12.89,14.41 -18.28,22.47 -20.77,31.02 -1.07,3.69 -1.11,5.07 -0.36,13.449 0.69,7.73 0.65,12.43 -0.26,27.32 -1.87,30.87 -2.24,34.08 -4.37,38.33 -2.12,4.22 -3.24,5 -3.85,2.68 -0.23,-0.87 -0.22,-14.03 0.02,-29.25 0.38,-24.04 0.29,-28.16 -0.66,-31.47 -0.91,-3.18 -0.99,-5.39 -0.47,-13.49 0.86,-8.65 2.24,-18.82 4.44,-23.11 0.61,-1.18 5.28,-7.97 10.37,-15.1 l 9.27,-12.96 -4.38,-4.54 c -3.76,-3.89 -4.45,-5.02 -4.88,-7.88 -0.75,-5.03 0.02,-19.1 1.08,-19.76 0.48,-0.3 4.58,-0.77 9.11,-1.04 5.36,-0.32 8.55,-0.82 9.15,-1.42 0.96,-0.96 1.16,-1.98 2.82,-14.48 1.54,-11.63 1.7,-10.99 -2.56,-10.49 -2.89,0.34 -3.92,0.83 -5.19,2.46 -0.88,1.12 -3.58,3.45 -6.01,5.19 -2.43,1.73 -6.7,5.68 -9.48,8.76 -5.76,6.38 -7.06,7.2 -12.37,7.85 -3.79,0.46 -3.82,0.45 -4.62,-1.68 -0.76,-2.03 -0.69,-2.21 1.39,-3.48 1.21,-0.74 3.18,-1.34 4.366,-1.35 1.75,-0.002 2.68,-0.64 4.82,-3.29 1.46,-1.81 6.06,-6.78 10.22,-11.06 5.58,-5.74 8.84,-8.48 12.47,-10.47 7.64,-4.19 8.6,-5.76 9.42,-15.2 0.82,-9.47 1.47,-10.54 4.77,-7.87 1.852,1.5 2.77,5.29 2.79,11.53 0.02,4.76 0.03,4.8 2.91,7.26 4.5,3.84 21.35,20.33 21.96,21.49 0.3,0.57 0.76,2.47 1.01,4.22 0.42,2.92 0.31,3.29 -1.35,4.37 l -1.81,1.19 -3.92,-4.13 c -3.81,-4.02 -8.86,-7.59 -14.11,-9.98 -2.53,-1.15 -2.59,-1.14 -3.41,0.36 -0.61,1.12 -2.1,18.07 -1.67,18.94 0.03,0.06 2.23,0.93 4.9,1.93 9.58,3.6 13.41,8.17 12.51,14.95 -0.48,3.58 -2.74,11.4 -3.76,12.96 -3.33,3.7 -1.31,1.38 -5.64,6 -1.9,2.03 -3.85,2.2 -5.74,0.52 -1.33,-1.19 -1.35,-1.14 -1.05,2.59 0.31,3.75 2.98,10.39 9.61,23.86 1.5,3.04 3.21,7.87 3.81,10.72 1.36,6.5 0.16,14.96 0.32,18.97 -0.3,9.09 1.28,18.22 0.35,25.08 -1.2,8.75 -1.2,8.99 0.22,16.13 2.49,12.52 3.59,27.77 2.19,30.38 -1.14,2.13 -2.79,2.32 -2.79,0.32 z M 165.63,146 c 2.66,-0.91 3.36,-1.53 4.27,-3.82 0.6,-1.504 1.09,-4.39 1.09,-6.4 0,-4.34 -1.73,-6.48 -5.78,-7.14 -2.4,-0.39 -2.57,-0.28 -3.62,2.23 -1.24,2.98 -2.09,11.67 -1.4,14.41 0.53,2.1 1.14,2.18 5.43,0.72 z m -17.09,-3.93 c 1.77,-5.77 2.06,-10.97 0.76,-13.49 -0.93,-1.79 -1.66,-2.24 -4.29,-2.64 -1.74,-0.26 -3.44,-0.2 -3.77,0.13 -1,1 -2.75,8.63 -2.75,12.01 0,2.94 1.25,5.82 3.07,7.09 0.4,0.28 1.89,0.51 3.3,0.52 2.5,0.01 2.6,-0.09 3.68,-3.62 z m 59.44,72.69 c -0.3,-3.79 -1.05,-7.55 -1.87,-9.41 -1.31,-2.95 -1.36,-4.52 -1.19,-35.69 0.15,-28.53 0.027,-33.39 -1.02,-38.86 -0.87,-4.58 -1.11,-8.38 -0.87,-14.18 0.18,-4.36 0.35,-9.17 0.37,-10.7 0.02,-1.53 0.83,-6.42 1.79,-10.88 0.53,-21.57 -5.12,-21.75 -16.98,-36.04 -3.9,-4.94 -9.58,-8.71 -13.08,-12.99 -2.47,-3.06 -6.58,-7.41 -9.13,-9.68 -3.7,-3.29 -4.93,-4.92 -6.1,-8.06 -0.8,-2.16 -1.94,-4.67 -2.51,-5.56 -1.29,-1.99 -0.7,-4.95 0.98,-4.93 4.67,0.06 13.64,7.02 24.2,18.79 7.9,8.43 16.16,19.26 21.97,26.67 8.69,14.56 9.67,17.3 9.64,27.13 -0.51,14.13 -1.29,17.74 -0.68,33.67 2.49,20.17 3.02,31.96 1.71,38.05 -0.47,2.19 -0.51,8.16 -0.13,17.5 0.19,11.54 2.07,27.91 -1.43,36.07 -1.46,3.27 -3.39,5.42 -4.87,5.42 -0.17,0 -0.54,-2.84 -0.82,-6.319 z M 88,205.49 c -1.16,-2.4 -1.62,-4.8 -1.82,-9.54 -1.08,-18.99 -1.25,-38.57 -0.96,-54.74 -0.29,-15.32 0.85,-31.82 3.87,-45.51 5.04,-9.33 8.11,-13.03 15,-21.78 3.81,-4.83 7.55,-10.19 8.31,-11.9 0.76,-1.71 3.62,-5.45 6.37,-8.3 3.99,-5.49 7.27,-10.62 10.56,-15.29 5.43,-7.28 7,-9.53 12.32,-15.83 2.94,-4.18 5.59,-7.6 5.89,-7.6 1,0 3.5,4.11 4.85,7.95 2.08,5.91 1.63,11.41 -0.92,11.41 -2.27,0 -5.7,2.53 -8.693,6.41 -1.54,1.99 -3.73,4.52 -4.88,5.61 -3.5,2.95 -4.14,3.52 -7.84,6.51 -2.64,1.82 -5.11,5.4 -16.97,24.63 l -13.88,22.5 -0.47,9.88 c -0.3,6.29 -0.96,11.69 -1.82,14.86 -1.19,4.36 -1.32,6.77 -1.12,19.36 0.13,7.91 0.67,19.6 1.2,25.97 1.38,16.46 0.46,25.73 -3.28,32.97 -1.46,2.83 -2.99,5.25 -3.41,5.39 -0.42,0.14 -1.46,-1.19 -2.31,-2.95 z\" style=\"fill:currentColor;stroke-width:0.69\" /></g>",
              "label": "甲骨文の「広」",
              "caption": "甲骨文（旧字「廣」。左右対称の屋根の下に「黄」を収めた形）"
            }
          },
          {
            "heading": "中の「黄」を「厶」に省略した新字体",
            "body": "現在の「広」の中にある「厶」は、旧字「廣」の部品「黄」を簡略化した形です。画数を減らして書きやすくした字が新字体の「広」です。"
          }
        ]
      },
      "細": {
        "title": "右側は田んぼではなく、頭蓋骨・ひよめき「囟」",
        "sections": [
          {
            "heading": "細い糸「糸」＋音符「囟」の形声文字",
            "body": "「細」は、細い絹糸を表す「糸」と、音シン→サイを表す「囟」を合わせた形声文字です。糸のように細くこまやかな様子を表しています。"
          },
          {
            "heading": "「囟」がのちに「田」の形へ変化",
            "body": "右側の「田」は田んぼの意味ではなく、本来は赤ん坊の頭のひよめき・頭蓋骨を表す「囟」でした（「思」の上部と同じ部品）。書きやすさの変化で今の「田」の形になりました。"
          }
        ]
      },
      "紙": {
        "title": "なぜ糸へん「糸」と「氏」で「かみ」なのか？",
        "sections": [
          {
            "heading": "絹糸のくずから紙を作った",
            "body": "「紙」は、糸へんの「糸」と、音シを表す「氏」を合わせた形声文字です。古代中国で紙が作られ始めたころ、絹糸のくずや植物の繊維を水に溶かしてすいたため、「糸」が意味を表しています。"
          },
          {
            "heading": "「氏」は音シを表す部品",
            "body": "右の「氏」は紙すきの意味ではなく、音シを表すための音符です。材料に絹糸の繊維を使っていた歴史が、今の「紙」の字に残っています。"
          }
        ]
      },
      "線": {
        "title": "なぜ糸へん「糸」と「泉」で「せん」なのか？",
        "sections": [
          {
            "heading": "ぴんと張った糸のような細長い筋",
            "body": "「線」は、ひとすじの糸を表す「糸」と、音センを表す「泉」を合わせた形声文字です。ぴんと張った糸のように細長く続く筋を表すため、「糸」が意味を担っています。"
          },
          {
            "heading": "「泉」はわき水の意味ではない",
            "body": "右の「泉」は、わき水の意味を表しているのではなく、音センを表すための音符です。糸のように細く続く筋が、直線や境界線といった「線」の意味につながっています。"
          }
        ]
      },
      "組": {
        "title": "なぜ糸へん「糸」と「且」で「くむ・くみ」なのか？",
        "sections": [
          {
            "heading": "糸を編み合わせた「組みひも」",
            "body": "「組」は、糸へんの「糸」と、音ソを表す「且（供物を載せる台）」を合わせた形声文字です。何本もの糸をきれいに編み合わせる「組みひも」がもとになり、人や物をまとめる「組・組み合わせ」へ意味が広がりました。"
          },
          {
            "heading": "「且」は音ソを表す部品",
            "body": "右の「且」は「くむ」の意味ではなく、音ソを表すための音符です。糸を幾重にも組み合わせる姿から、仲間や集まりを「組」と呼ぶようになりました。"
          }
        ]
      }
    },
    items: items
  });
})();
