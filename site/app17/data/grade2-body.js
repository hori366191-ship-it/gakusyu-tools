/* 漢字の成り立ち（app17）— 2年 からだ・心・思考・言葉グループ（26字）
 * 分割パーツとして Core.registerPart で登録する。
 * 対象: 顔 首 心 体 色 形 声 長 高 太 丸 少 多 思 考 知 言 語 計 記 読 話 答 聞 教 算
 * 原形（s0）は一目で絵・象形と分かる独自イラスト、古文字（s1）は象形の字形化、
 * 最終段階 s2 は KanjiVG 公式現代日本字形（Core.withKvgModern）へ統一。
 * 「心」は原形→古文字→篆・隷→漢字の4段階モーフィング。
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');
  const stroke = Core.stroke;
  const aux = Core.aux;
  const multiStroke = Core.multiStroke;

  function B(x, y, w, h) {
    return { x: x, y: y, w: w, h: h };
  }

  // 0..100 のローカル部品パスを任意ボックスへ写す
  function mapD(d, box) {
    return Core.transformPathD(d, box, { x: 0, y: 0, w: 100, h: 100 });
  }

  // 各画の s0（原形イラスト）・s1（古文字）を KanjiVG の最終段階と同方向・同筆順で組み立てる
  function mkAt(ch, roles, specs, offset) {
    const kvg = Core.getKvgPaths(ch);
    return specs.map(function (sp, i) {
      const idx = offset + i;
      const role = (!Array.isArray(sp) && sp.role) ||
        (typeof roles === 'function' ? roles(i) : (Array.isArray(roles) ? roles[i] : roles));
      const s0 = Array.isArray(sp) ? sp[0] : sp.s0;
      const s1 = Array.isArray(sp) ? sp[1] : sp.s1;
      const widths = (!Array.isArray(sp) && sp.w) || undefined;
      return stroke(role, s0, s1, kvg[idx], widths);
    });
  }

  function mk(ch, roles, specs) {
    return mkAt(ch, roles, specs, 0);
  }

  function prim(key, box0, box1, box2, role) {
    return Core.instantiatePrimitive(key, { box0: box0, box1: box1, box2: box2, role: role });
  }

  function mapSpecs(s0List, s1List, box0, box1, extra) {
    const e = extra || {};
    return s0List.map(function (d, i) {
      const sp = { s0: mapD(d, box0), s1: mapD(s1List[i], box1) };
      if (e.role) sp.role = e.role;
      if (e.w) sp.w = e.w;
      return sp;
    });
  }

  function fill(d, role, opacity) {
    return { d: d, role: role || 'main', opacity: opacity !== undefined ? opacity : 0.12 };
  }

  function a(d, role, opts) {
    return aux(d, role || 'main', opts || {});
  }

  function item(def) {
    const memo = def.memoParts.map(function (p) { return p.text; }).join('');
    return Object.assign({}, def, { memo: memo });
  }

  // ------------------------------------------------------------
  // バッチ共通イラスト部品: 言（7画）
  // 原形・古文字: 口の上に大きな針・刃器（辛）を置いた字形
  // ------------------------------------------------------------
  const YAN_S0 = [
    // 1: ことばの最初のひとしずく（点）
    'M 46 4 Q 53 8 57 17',
    // 2-4: 上方へ広がる3段の音波
    'M 10 34 Q 24 6 50 8 Q 76 6 90 34',
    'M 20 48 Q 34 22 50 24 Q 66 22 80 48',
    'M 32 60 Q 42 40 50 42 Q 58 40 68 60',
    // 5-7: 丸みのある口・唇の輪郭
    'M 22 68 Q 10 80 24 95',
    'M 18 68 Q 50 56 82 68 Q 92 82 76 95',
    'M 24 95 Q 50 102 76 95'
  ];
  // 口・唇の塗り（0..100 ローカル座標。mapD で各枠へ写して使う）
  const YAN_MOUTH_S0 = 'M 23 71 Q 50 59 77 71 Q 86 82 72 93 Q 50 99 28 93 Q 14 82 23 71 Z';
  // 口の内側（舌）の淡い塗り
  const YAN_TONGUE_S0 = 'M 30 74 Q 50 66 70 74 Q 62 88 50 90 Q 38 88 30 74 Z';
  const YAN_S1 = [
    'M 46 6 Q 50 14 52 22',
    'M 14 30 Q 48 22 84 28',
    'M 24 44 Q 50 38 76 42',
    'M 26 57 Q 48 52 72 56',
    'M 22 68 Q 18 80 24 94',
    'M 24 68 Q 50 62 76 68 Q 80 80 74 92',
    'M 26 92 Q 50 96 74 92'
  ];

  function yanSpecs(box0, box1, role) {
    return mapSpecs(YAN_S0, YAN_S1, box0, box1, { role: role });
  }

  // ------------------------------------------------------------
  // 4段階モーフィング「心」（原形の心臓 → 古文字のU字型心室 → 篆・隷の3突起 → 漢字）
  // ------------------------------------------------------------
  function makeKokoroItem() {
    const kvg = Core.getKvgStrokes('心');
    const widths = [3.0, 3.7, 4.3, 5.0];
    const strokes = [
      multiStroke('main', [
        'M 40 20 Q 26 26 18 44 Q 14 60 26 72',
        'M 20 38 Q 16 56 24 68',
        'M 16 52 Q 14 63 13 70',
        kvg[0]
      ], { widths: widths }),
      multiStroke('main', [
        'M 28 44 Q 34 74 56 80 Q 80 82 86 62',
        'M 22 54 Q 32 76 52 78 Q 70 76 78 56',
        'M 24 54 Q 30 72 42 64 Q 52 56 62 68 Q 74 78 88 62',
        kvg[1]
      ], { widths: widths }),
      multiStroke('main', [
        'M 46 14 Q 48 22 54 32',
        'M 46 30 Q 49 40 52 48',
        'M 46 28 Q 50 38 53 46',
        kvg[2]
      ], { widths: [2.9, 3.6, 4.2, 4.9] }),
      multiStroke('main', [
        'M 56 24 Q 74 10 86 26 Q 90 34 88 42',
        'M 76 32 Q 82 38 84 46',
        'M 76 32 Q 83 38 87 46',
        kvg[3]
      ], { widths: [2.9, 3.6, 4.2, 4.9] })
    ];
    return item({
      char: '心',
      grade: 2,
      gyo: 'か',
      sortKana: 'こころ',
      on: ['シン'],
      kun: ['こころ'],
      category: '象形',
      stageLabels: ['原形', '古文字', '篆・隷', '漢字'],
      memoParts: [{ text: '血液を送り出す心臓の形（心室と動脈の輪郭）をかたどった字' }],
      strokes: strokes,
      auxStrokes: [
        a('M 46 15 Q 40 7 32 11', 'main', { width: 2.4, delay: 0.05 }),
        a('M 56 20 Q 62 10 70 12', 'main', { width: 2.4, delay: 0.1 }),
        a('M 34 68 Q 49 78 66 70', 'main', { width: 2.0, opacity: 0.75, delay: 0.15 })
      ],
      fills: [
        fill('M 46 18 Q 30 16 20 34 Q 12 56 28 74 Q 48 90 72 82 Q 90 70 88 46 Q 86 26 70 18 Q 58 16 46 18 Z', 'semantic', 0.16)
      ]
    });
  }

  // ------------------------------------------------------------
  // 収録アイテム（26字）
  // ------------------------------------------------------------
  const items = [

    // ===== 顔（18画: 彦9画=音 + 頁9画=意）=====
    item({
      "char": "顔",
      "grade": 2,
      "gyo": "か",
      "sortKana": "かお",
      "on": ["ガン"],
      "kun": ["かお"],
      "category": "形声",
      "memoParts": [{"text":"人の頭・顔を表す「"},{"text":"頁","role":"semantic"},{"text":"」の意味と、音を表す「"},{"text":"彦","role":"phonetic"},{"text":"（ゲン→ガン）」を合わせた字"}],
      "semanticPart": "頁",
      "phoneticPart": "彦",
      strokes: mk('顔', function (i) { return i < 9 ? 'phonetic' : 'semantic'; }, [
        // 0-8 彦: 左半の額の飾り文様と、なびく長い髪
        ['M 27.7 17.6 Q 28.1 20.7 27.7 26.5', 'M 24 8 Q 30 14 36 24'],
        ['M 15.2 23.9 Q 25.1 21.2 33.6 27', 'M 14 26 Q 32 16 48 24'],
        ['M 17.5 26.1 Q 18.8 31.1 18.5 36.9', 'M 18 26 Q 26 34 30 42'],
        ['M 34.9 27.4 Q 31.8 32.3 26.5 39.5', 'M 44 24 Q 38 34 32 42'],
        ['M 11.3 36.1 Q 20.7 34.6 30.5 40.9', 'M 12 44 Q 32 36 50 42'],
        ['M 15.3 37.4 Q 10.4 47.7 4.3 57.6', 'M 16 42 Q 22 64 14 86'],
        ['M 30.6 45.3 Q 21.7 49.8 9.1 47.3', 'M 44 44 Q 32 56 22 62'],
        ['M 27.9 53.4 Q 17.7 57.5 6.5 55.4', 'M 46 58 Q 32 70 22 74'],
        ['M 24.4 59.7 Q 14.6 62.5 6.1 61.1', 'M 46 68 Q 34 82 20 88'],
        // 9-17 頁: 右半の大きな頭と目を強調した人
        ['M 50.6 12.5 Q 71.7 1.4 91.1 12.6', 'M 50 22 Q 70 10 90 18'],
        ['M 72.7 12.4 Q 83 24.3 69.6 40.3', 'M 70 16 Q 74 26 66 34'],
        ['M 51.4 21.6 Q 46.9 55.1 59 87.2', 'M 54 28 Q 52 50 56 72'],
        ['M 51.4 21.6 Q 81.1 2.4 92.6 29 Q 95.1 58.3 86.5 86.7', 'M 54 28 Q 78 22 86 32 Q 90 54 84 70'],
        ['M 56.6 39.5 Q 73.3 19.6 90.2 44', 'M 56 46 Q 72 38 84 44'],
        ['M 58.2 57.9 Q 75 38 91.8 62.3', 'M 56 52 Q 72 48 84 56'],
        ['M 59.9 76.1 Q 76.5 56.2 93.4 80.5', 'M 56 68 Q 72 60 84 68'],
        ['M 70 86.3 Q 62.9 90.6 55.8 93.1', 'M 66 76 Q 58 84 48 88'],
        ['M 82.8 85.2 Q 90.3 86.4 96 89.5', 'M 74 74 Q 86 78 88 88']
      ]),
      auxStrokes: [
      a('M 23.7 20.8 Q 25.9 23 29.1 22.5', 'phonetic', { width: 1.9, delay: 0.04, opacity: 0.65 }),
      a('M 16.5 28.9 Q 21.5 32 27.3 32.3', 'phonetic', { width: 1.8, delay: 0.05, opacity: 0.7 }),
      a('M 64.2 40.8 Q 75.3 41.6 84.2 38.9', 'semantic', { width: 1.9, delay: 0.06, opacity: 0.65 }),
      a('M 65.4 55.4 Q 76.5 56.2 85.5 53.6', 'semantic', { width: 1.8, delay: 0.07, opacity: 0.65 }),
      a('M 68.6 69.8 Q 76 71.1 83.2 68.6', 'semantic', { width: 1.9, delay: 0.08, opacity: 0.7 })
      ],
      fills: [
      fill('M 15.2 23.9 Q 25.4 19.8 34.9 27.4 Q 31 35 21.5 36.5 Q 14.4 35.6 11.3 36.1 Q 14.8 29.8 15.2 23.9 Z', 'phonetic', 0.1),
      fill('M 16.6 37.8 Q 10 49.1 3.8 58.9 Q 16.4 66 27.5 59.2 Q 22.6 51.7 30.6 45.3 Q 23.3 40 16.6 37.8 Z', 'phonetic', 0.12),
      fill('M 49.2 18.1 Q 71.9 3.2 91.6 18.1 Q 92.2 45.6 91.1 75.3 Q 73.3 82.4 55.2 85.8 Q 45.1 55.3 49.2 18.1 Z', 'semantic', 0.12),
      fill('M 58.7 83.6 Q 75.3 84 91.6 80.7 Q 90.3 86.4 95.9 87.7 Q 77.5 89.3 57.5 91.1 Q 53.5 87.7 58.7 83.6 Z', 'semantic', 0.1)
      ]
    }),

    // ===== 首（9画）=====
    item({
      "char": "首",
      "grade": 2,
      "gyo": "か",
      "sortKana": "くび",
      "on": ["シュ"],
      "kun": ["くび"],
      "category": "象形",
      "memoParts": [{"text":"髪の毛と大きな目を描いた、人の頭部（かしら）の象形"}],
      strokes: mk('首', 'main', [
        // 0-1 束ねた髪の毛（左右の房）
        ['M 24 8 Q 22 22 36 30', 'M 28 10 Q 32 16 38 24'],
        ['M 74 8 Q 78 22 62 30', 'M 66 8 Q 62 18 56 26'],
        // 2 髪飾り・額の横線
        ['M 16 34 Q 50 26 84 34', 'M 18 32 Q 50 24 84 28'],
        // 3 鼻すじ
        ['M 50 36 Q 54 44 46 50', 'M 48 34 Q 46 40 42 46'],
        // 4 左の頬（丸い頭の輪郭・左）
        ['M 34 44 Q 20 68 34 90', 'M 34 46 Q 30 66 34 86'],
        // 5 頭の右まわり
        ['M 34 44 Q 78 36 80 70 Q 78 92 50 92', 'M 36 48 Q 62 40 68 84'],
        // 6-8 中央の大きな目（自）の上・瞳・下
        ['M 28 60 Q 50 46 72 60', 'M 36 59 Q 50 56 66 56'],
        ['M 38 66 Q 50 56 62 66 Q 50 76 38 66', 'M 36 72 Q 50 70 65 69'],
        ['M 30 82 Q 50 92 72 80', 'M 36 84 Q 50 84 65 82']
      ]),
      auxStrokes: [
        a('M 50 8 Q 48 20 50 28', 'main', { width: 2.2, delay: 0.04 }),
        a('M 42 30 Q 46 32 50 30', 'main', { width: 1.7, delay: 0.05, opacity: 0.7 }),
        a('M 40 64 Q 43 62 46 64', 'main', { width: 1.6, delay: 0.06, opacity: 0.7 })
      ],
      fills: [
        fill('M 24 8 Q 34 10 36 28 Q 26 24 22 12 Q 21 9 24 8 Z', 'main', 0.12),
        fill('M 48 6 Q 56 10 52 28 Q 46 20 46 10 Q 46 7 48 6 Z', 'main', 0.12),
        fill('M 74 8 Q 78 18 64 28 Q 68 12 70 8 Q 72 6 74 8 Z', 'main', 0.12),
        fill('M 34 36 Q 50 40 66 36 Q 80 52 78 70 Q 74 90 50 92 Q 28 90 24 70 Q 22 52 34 36 Z', 'main', 0.1),
        fill('M 34 64 Q 50 52 66 64 Q 50 78 34 64 Z', 'main', 0.12),
        fill('M 45 63 Q 52 59 56 66 Q 52 73 45 68 Q 42 65 45 63 Z', 'main', 0.18)
      ]
    }),

    // ===== 心（4段階: 原形→古文字→篆・隷→漢字）=====
    makeKokoroItem(),

    // ===== 体（7画: 亻2画=意 + 本5画=音）=====
    item((function () {
      const strokes = mkAt('体', function (i) { return i < 2 ? 'semantic' : 'phonetic'; }, [
        // 0-1 亻: 左列に立つ人（頭から背・脚へ）
        ['M 35.8 6.1 Q 19.1 45.9 4 93.3', 'M 30 14 Q 18 36 10 52'],
        ['M 25.5 26.9 Q 16.6 63 21.3 93.9', 'M 20 38 Q 26 62 22 84'],
        // 2-6 本: 根元に印のある大きな木
        ['M 42.8 36.9 Q 59.3 13.5 84.3 23', 'M 34 36 Q 58 30 86 34'],
        ['M 58.9 12 Q 74.8 48.2 76.2 85.7', 'M 58 12 Q 64 50 58 88'],
        ['M 66 45.1 Q 58.3 71.4 48.7 88.3', 'M 54 36 Q 40 52 26 66'],
        ['M 69 44.4 Q 84.8 64.1 96 78.2', 'M 60 36 Q 78 50 88 66'],
        ['M 56.7 86.6 Q 75 87.6 89.4 78', 'M 42 76 Q 60 82 78 74']
      ], 0);
      return {
        "char": "体",
      "grade": 2,
      "gyo": "か",
      "sortKana": "からだ",
      "on": ["タイ"],
      "kun": ["からだ"],
      "category": "形声",
      "memoParts": [{"text":"旧字は「體」。骨を表す「"},{"text":"骨","role":"semantic"},{"text":"」の意味と、音を表す「"},{"text":"豊","role":"phonetic"},{"text":"（レイ→タイ）」を合わせた字（新字体で「体」に略字化）"}],
      "semanticPart": "骨",
      "phoneticPart": "豊",
        strokes: strokes,
        auxStrokes: [
        a('M 27.8 17.4 Q 31.5 19.4 35.5 17.6', 'main', { width: 1.9, delay: 0.04, opacity: 0.65 }),
        a('M 51.2 30 Q 58.7 18.6 71.3 24.2', 'main', { width: 1.8, delay: 0.05, opacity: 0.7 }),
        a('M 64.9 17.3 Q 70.7 21 74.9 25.1', 'main', { width: 1.9, delay: 0.06, opacity: 0.65 }),
        a('M 56.8 71.8 Q 63.8 73.6 69.1 75.7', 'main', { width: 1.8, delay: 0.07, opacity: 0.65 }),
        a('M 76.9 65.8 Q 82.7 69.6 86.8 73.6', 'main', { width: 1.9, delay: 0.08, opacity: 0.7 })
        ],
        fills: [
        fill('M 35.8 6.1 Q 29.5 23.1 23 44.1 Q 14.5 68.7 4 93.3 L 11.7 93.6 Q 20.1 72.7 28.7 48.1 Q 35.1 29.1 39.6 8.2 Z', 'main', 0.12),
        fill('M 42.8 36.9 Q 50.8 20.3 58.9 12 Q 72.2 12.5 84.3 23 Q 80 33.9 67.7 38.1 Q 54.1 36.1 42.8 36.9 Z', 'foliage', 0.15),
        fill('M 57.6 13.9 L 64 12.6 Q 78 47.5 77.5 83.9 L 69.6 85.5 Q 62.2 50.8 57.6 13.9 Z', 'foliage', 0.12),
        fill('M 48.7 88.3 Q 70.7 75.3 95.7 76.7 Q 88.8 83.1 74.6 86.1 Q 58.9 89.4 48.7 88.3 Z', 'main', 0.1)
        ]
      };
    })()),

    // ===== 色（6画）=====
    item({
      "char": "色",
      "grade": 2,
      "gyo": "あ",
      "sortKana": "いろ",
      "on": ["ショク","シキ"],
      "kun": ["いろ"],
      "category": "会意",
      "memoParts": [{"text":"立っている人「亻」とひざまずく人「卩」が寄り添う姿から、顔つき・顔色を表す会意字"}],
      strokes: mk('色', 'main', [
        // 0-5 寄り添って顔色をうかがう二人
        ['M 58 0 Q 28 10 8 36', 'M 44 10 Q 32 20 22 34'],
        ['M 36 8 Q 66 12 62 42', 'M 42 18 Q 58 22 60 34'],
        ['M 14 36 Q 44 20 78 58', 'M 26 40 Q 46 34 68 42'],
        ['M 40 28 Q 64 44 44 62', 'M 46 40 Q 44 46 46 52'],
        ['M 12 68 Q 44 44 82 54', 'M 28 56 Q 48 54 66 52'],
        ['M 12 40 Q 8 84 42 96 Q 84 96 92 54', 'M 28 42 Q 34 70 60 78 Q 78 80 82 64']
      ]),
      auxStrokes: [
        a('M 46 26 Q 50 28 54 26', 'main', { width: 1.7, delay: 0.04, opacity: 0.7 }),
        a('M 58 42 Q 62 46 66 42', 'main', { width: 1.7, delay: 0.06, opacity: 0.7 })
      ],
      fills: [
        fill('M 24 36 Q 46 24 70 44 Q 76 74 46 86 Q 18 78 24 36 Z', 'main', 0.12)
      ]
    }),

    // ===== 形（7画: 开4画 + 彡3画）=====
    item({
      "char": "形",
      "grade": 2,
      "gyo": "か",
      "sortKana": "かたち",
      "on": ["ケイ","ギョウ"],
      "kun": ["かたち"],
      "category": "形声",
      "memoParts": [{"text":"美しい文様・線飾りを表す「"},{"text":"彡","role":"semantic"},{"text":"」の意味と、音を表す「"},{"text":"开","role":"phonetic"},{"text":"（ケイ）」を合わせた字"}],
      "semanticPart": "彡",
      "phoneticPart": "开",
      strokes: mk('形', function (i) { return i < 4 ? 'phonetic' : 'semantic'; }, [
        // 0-3 木の枠組み（开）
        ['M 0 12 Q 30 -2 62 24', 'M 16 22 Q 34 18 50 18'],
        ['M 0 66 Q 34 38 66 44', 'M 12 48 Q 34 44 56 42'],
        ['M 38 22 Q 12 58 2 92', 'M 26 34 Q 20 58 16 82'],
        ['M 56 14 Q 68 50 42 96', 'M 42 26 Q 42 56 43 88'],
        // 4-6 毛飾り・模様（彡）の三すじ
        ['M 88 2 Q 98 22 56 36', 'M 76 16 Q 70 26 62 34'],
        ['M 98 20 Q 102 52 50 68', 'M 82 38 Q 74 50 61 59'],
        ['M 100 48 Q 102 88 46 98', 'M 88 60 Q 76 74 58 86']
      ]),
      auxStrokes: [
        a('M 20 28 Q 30 24 40 26', 'phonetic', { width: 1.7, delay: 0.04, opacity: 0.7 }),
        a('M 70 26 Q 76 24 80 26', 'semantic', { width: 1.7, delay: 0.06, opacity: 0.7 })
      ],
      fills: [
        fill('M 64 14 Q 82 12 90 34 Q 86 58 60 82 Q 72 54 66 34 Z', 'semantic', 0.12)
      ]
    }),

    // ===== 声（7画: 磬を棒で打つ）=====
    item({
      "char": "声",
      "grade": 2,
      "gyo": "か",
      "sortKana": "こえ",
      "on": ["セイ"],
      "kun": ["こえ"],
      "category": "会意",
      "memoParts": [{"text":"旧字は「聲」。吊るした石の楽器「磬」をバチで打つ形と、それを聞く「耳」を合わせた会意字（新字体で「声」に略字化）"}],
      strokes: mk('声', 'main', [
        // 0-1 上部の梁と、そこから吊り下げるひも
        ['M 8 16 Q 50 10 92 16', 'M 20 22 Q 48 16 76 20'],
        ['M 50 8 Q 54 20 48 34', 'M 48 10 Q 50 22 50 34'],
        // 2-4 への字形に曲げた石の打楽器（磬）の上縁・下縁・内側の印
        ['M 18 54 L 50 32 L 82 50', 'M 28 36 Q 50 30 74 34'],
        ['M 22 70 L 50 50 L 76 66', 'M 30 46 Q 36 54 70 56'],
        ['M 50 34 Q 52 40 50 46', 'M 50 46 Q 51 52 50 58'],
        // 5 右下へ伸ばす打つ棒
        ['M 68 58 Q 76 70 84 84', 'M 32 62 Q 50 66 68 58'],
        // 6 棒を握る手・腕
        ['M 90 92 Q 80 88 78 80', 'M 30 48 Q 22 68 17 88']
      ]),
      auxStrokes: [
        a('M 88 34 Q 93 44 88 54', 'main', { width: 2.0, delay: 0.06, opacity: 0.7 }),
        a('M 85 39 Q 88 44 85 49', 'main', { width: 1.7, delay: 0.08, opacity: 0.6 }),
        a('M 64 54 Q 70 56 70 62', 'main', { width: 1.8, delay: 0.05, opacity: 0.75 }),
        a('M 76 82 Q 82 84 84 86', 'main', { width: 1.7, delay: 0.07, opacity: 0.7 })
      ],
      fills: [
        fill('M 8 16 Q 50 10 92 16 Q 90 22 50 20 Q 12 22 8 16 Z', 'main', 0.12),
        fill('M 18 54 L 50 32 L 82 50 L 76 66 L 50 50 L 22 70 Z', 'main', 0.14),
        fill('M 74 86 Q 78 76 86 78 Q 90 84 86 90 Q 80 92 74 92 Q 72 90 74 86 Z', 'main', 0.12)
      ]
    }),

    // ===== 長（8画）=====
    item({
      "char": "長",
      "grade": 2,
      "gyo": "な",
      "sortKana": "ながい",
      "on": ["チョウ"],
      "kun": ["なが・い"],
      "category": "象形",
      "memoParts": [{"text":"長い髪をなびかせ杖をつく老人の姿をかたどった字"}],
      strokes: mk('長', 'main', [
        // 0 後ろへ流れる長い髪の輪郭
        ['M 58 10 Q 40 16 38 34 Q 38 50 46 56', 'M 32 14 Q 28 34 33 52'],
        // 1-3 なびく髪の三すじ
        ['M 8 16 Q 32 6 58 12', 'M 34 14 Q 50 10 64 11'],
        ['M 8 28 Q 34 14 60 22', 'M 34 26 Q 50 22 64 24'],
        ['M 10 42 Q 36 26 58 32', 'M 34 38 Q 50 34 64 36'],
        // 4 杖へ伸ばす腕
        ['M 64 42 Q 78 44 88 52', 'M 12 52 Q 50 46 86 48'],
        // 5 後ろへたなびく衣の裾・後ろ脚
        ['M 62 44 Q 44 66 44 88', 'M 28 56 Q 42 68 50 86'],
        // 6 前に垂らした袖・衣
        ['M 78 48 Q 68 58 60 68', 'M 70 52 Q 64 58 58 64'],
        // 7 踏み出す前脚
        ['M 58 66 Q 70 74 82 86', 'M 44 58 Q 68 72 88 86']
      ]),
      auxStrokes: [
        a('M 88 54 Q 93 72 92 92', 'main', { width: 2.6, delay: 0.08 }),
        a('M 84 50 Q 88 47 93 51', 'main', { width: 2.2, delay: 0.07 }),
        a('M 70 20 Q 73 21 74 23', 'main', { width: 1.6, delay: 0.04, opacity: 0.8 }),
        a('M 68 34 Q 70 40 64 44', 'main', { width: 2.0, delay: 0.05, opacity: 0.8 })
      ],
      fills: [
        fill('M 8 16 Q 32 6 58 12 Q 56 20 58 32 Q 36 40 10 44 Q 22 30 8 16 Z', 'main', 0.11),
        fill('M 58 22 Q 62 10 72 12 Q 82 16 80 26 Q 78 34 68 34 Q 58 32 58 22 Z', 'main', 0.12),
        fill('M 62 40 Q 76 44 78 58 Q 74 78 58 88 Q 46 90 44 84 Q 46 62 62 40 Z', 'main', 0.12)
      ]
    }),

    // ===== 高（10画）=====
    item({
      "char": "高",
      "grade": 2,
      "gyo": "た",
      "sortKana": "たかい",
      "on": ["コウ"],
      "kun": ["たか・い"],
      "category": "象形",
      "memoParts": [{"text":"高い土台の上に屋根つきの楼閣が建つ形をかたどった字"}],
      strokes: mk('高', 'main', [
        // 0 三角屋根の頂の飾り
        ['M 50 6 Q 55 10 50 16', 'M 48 10 Q 49 14 49 20'],
        // 1 三角屋根
        ['M 12 38 Q 50 10 88 38', 'M 21 24 Q 50 18 79 20'],
        // 2-4 望楼の左壁・窓欄・床梁
        ['M 26 40 Q 24 48 28 56', 'M 33 32 Q 31 40 36 48'],
        ['M 34 46 Q 50 40 66 46', 'M 36 33 Q 50 28 64 42'],
        ['M 28 56 Q 50 50 72 56', 'M 38 46 Q 50 42 64 44'],
        // 5 下層の左柱
        ['M 24 52 Q 18 72 26 90', 'M 19 55 Q 18 72 23 88'],
        // 6 下層の反り屋根と右柱
        ['M 20 60 Q 50 54 80 60 Q 82 74 74 88', 'M 22 58 Q 48 54 76 70 Q 80 80 80 86'],
        // 7-8 中央の入口（門）の柱とまぐさ
        ['M 38 66 Q 36 76 40 88', 'M 38 66 Q 36 74 41 81'],
        ['M 38 70 Q 50 62 64 72', 'M 40 67 Q 50 62 60 76'],
        // 9 高い石台の底辺
        ['M 14 88 Q 50 94 86 88', 'M 43 80 Q 52 80 61 78']
      ]),
      auxStrokes: [
        a('M 70 40 Q 72 48 68 56', 'main', { width: 1.8, delay: 0.05, opacity: 0.7 }),
        a('M 42 44 Q 50 42 58 44', 'main', { width: 1.6, delay: 0.06, opacity: 0.65 }),
        a('M 62 72 Q 64 80 60 88', 'main', { width: 1.8, delay: 0.07, opacity: 0.7 })
      ],
      fills: [
        fill('M 10 38 Q 46 10 50 10 Q 54 10 90 38 Q 50 34 10 38 Z', 'main', 0.12),
        fill('M 26 38 Q 50 32 74 38 Q 72 52 70 56 Q 50 52 30 56 Q 28 52 26 38 Z', 'main', 0.1),
        fill('M 20 58 Q 50 52 80 58 Q 84 76 80 90 Q 50 94 20 90 Q 16 76 20 58 Z', 'main', 0.08),
        fill('M 40 72 Q 50 66 60 72 Q 60 84 58 88 Q 50 90 42 88 Q 40 84 40 72 Z', 'main', 0.16)
      ]
    }),

    // ===== 太（4画: 大3画 + 点1画）=====
    item((function () {
      const dai = prim('大', B(0, 2, 100, 94), B(12, 10, 76, 80), B(10, 12, 80, 78), 'main');
      const strokes = dai.strokes.concat(mkAt('太', 'main', [
        ['M 36 66 Q 48 74 54 88', 'M 42 74 Q 46 80 51 86']
      ], 3));
      return {
        "char": "太",
      "grade": 2,
      "gyo": "は",
      "sortKana": "ふとい",
      "on": ["タイ","タ"],
      "kun": ["ふと・い"],
      "category": "会意",
      "memoParts": [{"text":"本字は「泰」。手足を広げた人「大」と両手・流れ出る水を合わせた会意字（のちに「大」に点を加えた略形「太」に分化）"}],
        strokes: strokes,
        auxStrokes: dai.auxStrokes.concat([
          a('M 34 68 Q 42 76 46 86', 'main', { width: 1.9, delay: 0.08, opacity: 0.75 })
        ]),
        fills: dai.fills.concat([
          fill('M 34 64 Q 48 74 56 88 Q 46 86 36 74 Z', 'main', 0.18)
        ])
      };
    })()),

    // ===== 丸（3画）=====
    item({
      "char": "丸",
      "grade": 2,
      "gyo": "ま",
      "sortKana": "まるい",
      "on": ["ガン"],
      "kun": ["まる・い"],
      "category": "象形",
      "memoParts": [{"text":"人が体を丸めて傾き転がる姿をかたどった字"}],
      strokes: mk('丸', 'main', [
        // 0 背中を丸めて転がる体
        ['M 46 10 Q 14 26 16 68 Q 16 80 26 86', 'M 42 14 Q 22 40 16 84'],
        // 1 抱え込んだ腕・ぐるりと回る輪
        ['M 22 38 Q 54 20 78 44 Q 92 62 82 76 Q 72 84 60 78', 'M 20 42 Q 52 34 84 70'],
        // 2 のぞく顔・手の内側の線
        ['M 30 50 Q 44 54 50 68', 'M 30 54 Q 38 58 46 66']
      ]),
      auxStrokes: [
        a('M 52 40 Q 58 42 62 40', 'main', { width: 1.8, delay: 0.05, opacity: 0.7 }),
        a('M 66 30 Q 74 28 78 34', 'main', { width: 1.8, delay: 0.07, opacity: 0.65 })
      ],
      fills: [
        fill('M 46 12 Q 14 28 16 70 Q 20 88 42 88 Q 74 88 86 62 Q 88 34 62 20 Q 54 12 46 12 Z', 'main', 0.11)
      ]
    }),

    // ===== 少（4画）=====
    item({
      "char": "少",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "すくない",
      "on": ["ショウ"],
      "kun": ["すく・ない"],
      "category": "指事",
      "memoParts": [{"text":"わずかな小さな砂粒を四つ描いて、数がすくないことを示す指事字"}],
      strokes: mk('少', 'main', [
        // 0-2 小さな粒（小）
        ['M 50 10 Q 58 20 48 32', 'M 49 14 Q 45 34 43 54'],
        ['M 32 36 Q 24 44 14 50', 'M 34 28 Q 26 38 17 48'],
        ['M 62 26 Q 74 30 82 40', 'M 71 29 Q 80 34 87 40'],
        // 3 それをすくい分ける斜めの印線
        ['M 90 34 Q 82 62 52 82 Q 34 92 12 90', 'M 69 40 Q 50 68 23 89']
      ]),
      auxStrokes: [
        a('M 70 62 Q 74 68 72 74', 'main', { width: 1.7, delay: 0.05, opacity: 0.65 }),
        a('M 34 80 Q 38 85 34 88', 'main', { width: 1.7, delay: 0.07, opacity: 0.6 })
      ],
      fills: [
        fill('M 50 8 Q 57 14 55 24 Q 53 33 47 32 Q 41 30 44 22 Q 46 13 50 8 Z', 'main', 0.14),
        fill('M 32 34 Q 33 42 26 48 Q 20 53 14 50 Q 10 47 15 41 Q 22 35 32 34 Z', 'main', 0.14),
        fill('M 62 24 Q 72 26 80 34 Q 85 39 81 42 Q 75 44 68 39 Q 61 33 62 24 Z', 'main', 0.14),
        fill('M 86 38 Q 80 62 52 80 Q 34 90 16 88 Q 38 82 58 68 Q 76 54 86 38 Z', 'main', 0.08)
      ]
    }),

    // ===== 多（6画: 肉を二つ重ねる）=====
    item({
      "char": "多",
      "grade": 2,
      "gyo": "あ",
      "sortKana": "おおい",
      "on": ["タ"],
      "kun": ["おお・い"],
      "category": "会意",
      "memoParts": [{"text":"切り身の「肉」を二つ重ねて、量が多いことを表した会意字"}],
      strokes: mk('多', 'main', [
        // 0-2 上段の肉の切り身（夕）
        ['M 46 8 Q 20 12 10 38', 'M 42 12 Q 34 22 26 30'],
        ['M 12 18 Q 56 10 60 32 Q 56 48 18 46', 'M 44 16 Q 56 26 44 40 Q 34 48 24 52'],
        ['M 30 20 Q 42 24 46 34', 'M 37 26 Q 41 30 44 34'],
        // 3-5 下段の肉の切り身（夕）
        ['M 74 54 Q 48 56 36 78', 'M 54 40 Q 44 52 32 64'],
        ['M 40 62 Q 88 54 92 76 Q 88 94 42 92', 'M 55 46 Q 66 60 50 76 Q 38 86 24 92'],
        ['M 56 68 Q 68 72 72 80', 'M 44 58 Q 48 62 52 66']
      ]),
      auxStrokes: [
        a('M 22 26 Q 30 28 34 34', 'main', { width: 1.7, delay: 0.05, opacity: 0.65 }),
        a('M 36 40 Q 44 42 50 38', 'main', { width: 1.6, delay: 0.06, opacity: 0.6 }),
        a('M 52 66 Q 60 68 64 74', 'main', { width: 1.7, delay: 0.07, opacity: 0.65 })
      ],
      fills: [
        fill('M 44 8 Q 20 12 10 36 Q 24 46 44 44 Q 59 42 60 31 Q 56 12 44 8 Z', 'main', 0.13),
        fill('M 72 54 Q 48 56 36 78 Q 48 92 72 92 Q 92 90 92 76 Q 88 56 72 54 Z', 'main', 0.11)
      ]
    }),

    // ===== 思（9画: 田5画=頭蓋骨 + 心4画）=====
    item((function () {
      const strokes = mk('思', 'main', [
        // 0-4 頭蓋骨（丸い頭の骨と、ひよめきの縫い目）
        ['M 28 10 Q 4 30 28 54', 'M 24 18 Q 20 34 30 50'],
        ['M 26 12 Q 50 -4 74 14 Q 84 34 68 52', 'M 26 19 Q 50 10 75 30 Q 84 42 70 47'],
        ['M 48 8 Q 56 28 50 50', 'M 49 18 Q 51 32 50 44'],
        ['M 22 32 Q 50 22 78 32', 'M 29 33 Q 50 29 72 29'],
        ['M 24 54 Q 52 64 76 50', 'M 31 47 Q 51 50 71 44'],
        // 5-8 心臓（左のふくらみ・下と右のふくらみ・中央の血管・右の突起）
        ['M 42 58 Q 20 60 14 82', 'M 28 62 Q 21 70 17 82'],
        ['M 28 64 Q 24 92 50 96 Q 78 98 84 74', 'M 32 60 Q 42 78 60 76 Q 72 74 78 66'],
        ['M 44 56 Q 60 58 54 74', 'M 51 58 Q 54 62 57 66'],
        ['M 68 56 Q 90 60 88 80', 'M 76 58 Q 82 62 86 68']
      ]);
      return {
        "char": "思",
      "grade": 2,
      "gyo": "あ",
      "sortKana": "おもう",
      "on": ["シ"],
      "kun": ["おも・う"],
      "category": "会意",
      "memoParts": [{"text":"頭蓋骨を表す「囟」と「心」を合わせ、頭と心で考えることを表す会意字"}],
        strokes: strokes,
        auxStrokes: [
          a('M 20 14 Q 50 -2 80 14', 'main', { width: 2.2, delay: 0.02, opacity: 0.8 }),
          a('M 32 8 Q 46 4 60 6', 'main', { width: 1.8, delay: 0.04, opacity: 0.7 }),
          a('M 46 80 Q 52 84 58 80', 'main', { width: 1.8, delay: 0.08, opacity: 0.7 })
        ],
        fills: [
          fill('M 16 10 Q 50 -6 82 12 Q 92 34 78 52 Q 50 60 22 50 Q 6 30 16 10 Z', 'earth', 0.14),
          fill('M 30 58 Q 44 46 62 54 Q 84 62 86 78 Q 82 94 54 96 Q 28 94 20 76 Q 22 64 30 58 Z', 'semantic', 0.13)
        ]
      };
    })()),

    // ===== 考（6画）=====
    item({
      "char": "考",
      "grade": 2,
      "gyo": "か",
      "sortKana": "かんがえる",
      "on": ["コウ"],
      "kun": ["かんが・える"],
      "category": "会意",
      "memoParts": [{"text":"長い髪の老人が杖をつく姿をかたどった字"}],
      strokes: mk('考', 'main', [
        // 0-3 長い髪の老人の頭・なびく髪と丸めた背中
        ['M 60.4 6.7 Q 74.9 0.4 89.5 8.7', 'M 32 22 Q 48 18 64 22'],
        ['M 72.9 4.6 Q 77 17 74.9 33.7', 'M 48 10 Q 50 22 50 34'],
        ['M 10.5 62.8 Q 45.8 25.4 93.6 27.4', 'M 14 38 Q 50 34 88 36'],
        ['M 83.2 6.7 Q 45.8 52.4 6.4 87.7', 'M 74 14 Q 48 38 14 66'],
        // 4 杖を握る腕
        ['M 89.5 44.1 Q 81.2 52.4 70.8 58.6', 'M 70 46 Q 60 52 50 54'],
        // 5 杖・踏ん張る足
        ['M 70.8 56.5 Q 74.9 77.3 79.1 96', 'M 50 48 Q 54 68 56 86']
      ]),
      auxStrokes: [
      a('M 72.9 10.8 Q 77 13.9 81.2 10.8', 'main', { width: 1.9, delay: 0.04, opacity: 0.65 }),
      a('M 43.8 39.9 Q 54.2 31.6 64.5 31.6', 'main', { width: 1.8, delay: 0.05, opacity: 0.7 }),
      a('M 72.9 66.9 Q 74.9 75.2 77 83.5', 'main', { width: 1.9, delay: 0.06, opacity: 0.65 })
      ],
      fills: [
      fill('M 87.4 4.6 Q 91.6 12.9 87.4 21.2 Q 58.3 56.5 23 85.6 Q 12.6 93.9 6.4 89.8 Q 31.3 58.6 60.4 27.4 Q 72.9 10.8 87.4 4.6 Z', 'main', 0.12),
      fill('M 10.5 62.8 Q 31.3 33.7 60.4 25.4 Q 81.2 21.2 93.6 27.4 Q 87.4 42 77 50.3 Q 79.1 71.1 81.2 93.9 Q 68.7 96 66.6 91.8 Q 66.6 73.1 70.8 58.6 Q 54.2 54.4 35.5 66.9 Q 23 73.1 10.5 62.8 Z', 'main', 0.11)
      ]
    }),

    // ===== 知（8画: 矢5画 + 口3画）=====
    item((function () {
      const kou = prim('口', B(4, 30, 54, 64), B(52, 40, 34, 36), B(52, 39, 34, 34), 'main');
      const arrow = mkAt('知', 'main', [
        // 0-4 矢じり・なえ・羽根のついた矢（右上へ飛ぶ）
        ['M 90 6 Q 78 16 66 28', 'M 28 14 Q 22 26 17 41'],
        ['M 64 26 Q 82 22 98 12', 'M 27 31 Q 38 27 48 28'],
        ['M 14 86 Q 52 52 94 14', 'M 11 52 Q 30 48 50 49'],
        ['M 44 62 Q 28 72 14 90', 'M 35 33 Q 24 60 13 85'],
        ['M 24 66 Q 40 70 48 84', 'M 36 60 Q 44 66 49 76']
      ], 0);
      return {
        "char": "知",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "しる",
      "on": ["チ"],
      "kun": ["し・る"],
      "category": "会意",
      "memoParts": [{"text":"矢のようにはっきりと口から出る言葉を表す会意字"}],
        strokes: arrow.concat(kou.strokes),
        auxStrokes: kou.auxStrokes.concat([
          a('M 30 70 Q 36 76 42 78', 'main', { width: 1.9, delay: 0.04, opacity: 0.75 }),
          a('M 74 16 Q 82 12 88 16', 'main', { width: 1.8, delay: 0.07, opacity: 0.65 })
        ]),
        fills: kou.fills.concat([
          fill('M 94 4 Q 84 12 66 28 Q 82 26 98 12 Z', 'main', 0.16)
        ])
      };
    })()),

    // ===== 言（7画）=====
    item({
      "char": "言",
      "grade": 2,
      "gyo": "あ",
      "sortKana": "いう",
      "on": ["ゲン","ゴン"],
      "kun": ["い・う"],
      "category": "会意",
      "memoParts": [{"text":"口の上に大きな針・刃器（辛）を置き、厳しい誓いの言葉・はっきりとした言葉を表す字"}],
      strokes: mk('言', 'main', yanSpecs(B(4, 3, 92, 94), B(14, 8, 72, 84), 'main')),
      auxStrokes: [
        a('M 12 22 Q 9 17 12 12', 'main', { width: 1.8, delay: 0.04, opacity: 0.7 }),
        a('M 88 20 Q 92 16 91 11', 'main', { width: 1.8, delay: 0.06, opacity: 0.7 }),
        a('M 17 52 Q 11 49 10 43', 'main', { width: 1.7, delay: 0.08, opacity: 0.65 })
      ],
      fills: [
        fill(mapD(YAN_MOUTH_S0, B(4, 3, 92, 94)), 'main', 0.12),
        fill(mapD(YAN_TONGUE_S0, B(4, 3, 92, 94)), 'main', 0.07)
      ]
    }),

    // ===== 語（14画: 言7画 + 吾7画）=====
    item({
      "char": "語",
      "grade": 2,
      "gyo": "か",
      "sortKana": "かたる",
      "on": ["ゴ"],
      "kun": ["かた・る"],
      "category": "形声",
      "memoParts": [{"text":"言葉を表す「"},{"text":"言","role":"semantic"},{"text":"」の意味と、音を表す「"},{"text":"吾","role":"phonetic"},{"text":"（ゴ）」を合わせた字"}],
      "semanticPart": "言",
      "phoneticPart": "吾",
      strokes: mk('語', function (i) { return i < 7 ? 'semantic' : 'phonetic'; },
        yanSpecs(B(6, 6, 30, 88), B(10, 13, 24, 74), 'semantic').concat([
          // 7-10 吾の五: 交差する五本の棒
          ['M 44 18 Q 66 4 90 14', 'M 48 16 Q 64 13 80 14'],
          ['M 84 12 Q 80 36 52 54', 'M 64 20 Q 60 36 56 48'],
          ['M 44 42 Q 66 24 90 50', 'M 48 34 Q 62 40 76 48'],
          ['M 42 64 Q 68 48 94 56', 'M 46 54 Q 66 50 88 52'],
          // 11-13 吾の口: 受け答える口
          ['M 54 62 Q 42 78 54 94', 'M 52 64 Q 51 76 53 88'],
          ['M 48 64 Q 68 54 86 66 Q 96 78 82 94', 'M 51 66 Q 64 60 78 66 Q 82 76 78 86'],
          ['M 54 93 Q 68 101 82 91', 'M 53 86 Q 64 90 78 86']
        ])),
      auxStrokes: [
        a('M 62 24 Q 67 26 71 22', 'phonetic', { width: 1.7, delay: 0.05, opacity: 0.7 }),
        a('M 88 18 Q 92 22 91 27', 'phonetic', { width: 1.7, delay: 0.07, opacity: 0.65 }),
        a('M 8 74 Q 11 80 9 87', 'semantic', { width: 1.6, delay: 0.04, opacity: 0.6 })
      ],
      fills: [
        fill('M 56 67 Q 68 58 80 67 Q 87 78 79 90 Q 68 96 57 90 Q 52 78 56 67 Z', 'phonetic', 0.12),
        fill('M 46 16 Q 66 5 88 13 Q 66 18 46 18 Z', 'phonetic', 0.1),
        fill(mapD(YAN_MOUTH_S0, B(6, 6, 30, 88)), 'semantic', 0.1)
      ]
    }),

    // ===== 計（9画: 言7画 + 十2画）=====
    item((function () {
      const specs = yanSpecs(B(6, 6, 30, 88), B(10, 13, 24, 74), 'semantic').concat([
        // 7-8 十: 縦横きっちり交差する数取り棒
        ['M 44 60 Q 68 30 94 40', 'M 48 50 Q 68 46 88 46'],
        ['M 60 6 Q 84 48 70 96', 'M 69 12 Q 70 50 70 88']
      ]);
      return {
        "char": "計",
      "grade": 2,
      "gyo": "は",
      "sortKana": "はかる",
      "on": ["ケイ"],
      "kun": ["はか・る"],
      "category": "会意",
      "memoParts": [{"text":"言葉を表す「言」と、すべて集める・数のまとまりを表す「十」を合わせ、言葉を尽くして数えはかる会意字"}],
        strokes: mk('計', function (i) { return i < 7 ? 'semantic' : 'phonetic'; }, specs),
        auxStrokes: [
          a('M 54 44 Q 54 39 54 34', 'phonetic', { width: 1.7, delay: 0.05, opacity: 0.7 }),
          a('M 82 43 Q 82 38 82 33', 'phonetic', { width: 1.7, delay: 0.07, opacity: 0.65 }),
          a('M 76 62 Q 80 62 85 62', 'phonetic', { width: 1.7, delay: 0.09, opacity: 0.65 })
        ],
        fills: [
          fill('M 48 50 Q 70 36 92 47 Q 70 46 48 50 Z', 'phonetic', 0.1),
          fill('M 65 10 Q 82 48 68 92 Q 68 48 63 10 Z', 'phonetic', 0.09),
          fill(mapD(YAN_MOUTH_S0, B(6, 6, 30, 88)), 'semantic', 0.1)
        ]
      };
    })()),

    // ===== 記（10画: 言7画 + 己3画）=====
    item({
      "char": "記",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "しるす",
      "on": ["キ"],
      "kun": ["しる・す"],
      "category": "形声",
      "memoParts": [{"text":"言葉を表す「"},{"text":"言","role":"semantic"},{"text":"」の意味と、音を表す「"},{"text":"己","role":"phonetic"},{"text":"（キ）」を合わせた字"}],
      "semanticPart": "言",
      "phoneticPart": "己",
      strokes: mk('記', function (i) { return i < 7 ? 'semantic' : 'phonetic'; },
        yanSpecs(B(6, 6, 30, 88), B(10, 13, 24, 74), 'semantic').concat([
          // 7-9 己: 目印をつけた巻き糸・紐
          ['M 44 24 Q 68 12 88 26 Q 94 38 82 48', 'M 50 24 Q 66 22 78 42'],
          ['M 46 50 Q 66 40 86 48', 'M 50 46 Q 64 44 78 44'],
          ['M 46 50 Q 40 74 56 88 Q 74 98 88 84 Q 96 74 88 60', 'M 52 48 Q 56 70 62 84 Q 76 86 86 74']
        ])),
      auxStrokes: [
        a('M 58 34 Q 64 36 68 32', 'phonetic', { width: 1.7, delay: 0.05, opacity: 0.7 }),
        a('M 64 68 Q 70 70 74 66', 'phonetic', { width: 1.7, delay: 0.07, opacity: 0.65 }),
        a('M 8 74 Q 11 80 9 87', 'semantic', { width: 1.6, delay: 0.04, opacity: 0.6 })
      ],
      fills: [
        fill('M 56 56 Q 68 50 80 58 Q 84 70 80 80 Q 70 86 60 80 Q 52 70 56 56 Z', 'phonetic', 0.11),
        fill('M 86 14 Q 94 16 92 26 Q 86 28 84 22 Z', 'phonetic', 0.1),
        fill(mapD(YAN_MOUTH_S0, B(6, 6, 30, 88)), 'semantic', 0.1)
      ]
    }),

    // ===== 読（14画: 言7画 + 売7画）=====
    item({
      "char": "読",
      "grade": 2,
      "gyo": "や",
      "sortKana": "よむ",
      "on": ["ドク"],
      "kun": ["よ・む"],
      "category": "形声",
      "memoParts": [{"text":"旧字は「讀」。言葉を表す「"},{"text":"言","role":"semantic"},{"text":"」の意味と、音を表す「"},{"text":"賣","role":"phonetic"},{"text":"（トク・イク）」を合わせた字（新字体で「読」に略字化）"}],
      "semanticPart": "言",
      "phoneticPart": "賣",
      strokes: mk('読', function (i) { return i < 7 ? 'semantic' : 'phonetic'; },
        yanSpecs(B(6, 6, 30, 88), B(10, 13, 24, 74), 'semantic').concat([
          // 7-13 売: 屋根（士）・軒（冖）・掲げた書札（口）と読み上げる脚（儿）
          ['M 42 30 Q 64 8 90 22', 'M 43 25 Q 62 21 82 22'],
          ['M 72 4 Q 52 20 66 40', 'M 60 13 Q 61 24 62 34'],
          ['M 42 44 Q 64 22 86 36', 'M 48 35 Q 62 33 76 34'],
          ['M 46 44 Q 36 52 43 64', 'M 42 44 Q 40 52 40 57'],
          ['M 42 48 Q 66 30 88 44 Q 100 50 88 60', 'M 43 46 Q 64 42 84 46'],
          ['M 58 72 Q 46 88 42 92', 'M 55 80 Q 48 86 44 90'],
          ['M 68 80 Q 78 94 90 88 Q 100 84 93 72', 'M 66 80 Q 76 86 88 86']
        ])),
      auxStrokes: [
        a('M 60 64 Q 65 66 70 64', 'phonetic', { width: 1.5, delay: 0.05, opacity: 0.65 }),
        a('M 60 72 Q 66 74 72 72', 'phonetic', { width: 1.5, delay: 0.07, opacity: 0.6 })
      ],
      fills: [
        fill('M 46 44 Q 68 32 88 44 Q 70 52 46 50 Z', 'phonetic', 0.12),
        fill('M 54 58 Q 68 50 84 58 Q 86 68 84 78 Q 68 86 54 78 Q 52 68 54 58 Z', 'phonetic', 0.1),
        fill('M 46 24 Q 64 10 86 19 Q 64 25 46 26 Z', 'phonetic', 0.09),
        fill(mapD(YAN_MOUTH_S0, B(6, 6, 30, 88)), 'semantic', 0.1)
      ]
    }),

    // ===== 話（13画: 言7画 + 舌6画）=====
    item({
      "char": "話",
      "grade": 2,
      "gyo": "は",
      "sortKana": "はなす",
      "on": ["ワ"],
      "kun": ["はな・す"],
      "category": "形声",
      "memoParts": [{"text":"言葉を表す「"},{"text":"言","role":"semantic"},{"text":"」の意味と、音を表す「"},{"text":"舌","role":"phonetic"},{"text":"」を合わせた字"}],
      "semanticPart": "言",
      "phoneticPart": "舌",
      strokes: mk('話', function (i) { return i < 7 ? 'semantic' : 'phonetic'; },
        yanSpecs(B(6, 6, 30, 88), B(10, 13, 24, 74), 'semantic').concat([
          // 7-12 舌: 口からぺろりと差し出す舌
          ['M 92 4 Q 58 10 42 40', 'M 74 14 Q 58 22 47 29'],
          ['M 42 52 Q 68 28 94 44', 'M 43 42 Q 66 38 89 40'],
          ['M 76 8 Q 50 38 66 68', 'M 63 26 Q 64 44 65 62'],
          ['M 52 56 Q 34 76 54 96', 'M 48 62 Q 49 74 52 86'],
          ['M 42 64 Q 66 46 86 64 Q 102 78 82 96', 'M 50 64 Q 66 58 78 82'],
          ['M 54 94 Q 68 101 82 93', 'M 52 84 Q 66 86 80 82']
        ])),
      auxStrokes: [
        a('M 78 56 Q 82 58 85 62', 'phonetic', { width: 1.5, delay: 0.05, opacity: 0.7 }),
        a('M 60 30 Q 66 32 70 28', 'phonetic', { width: 1.7, delay: 0.07, opacity: 0.65 }),
        a('M 26 9 Q 30 11 30 16', 'semantic', { width: 1.6, delay: 0.04, opacity: 0.6 })
      ],
      fills: [
        fill('M 68 68 Q 74 42 90 48 Q 94 62 86 70 Q 78 74 74 72', 'phonetic', 0.13),
        fill('M 56 68 Q 68 54 80 68 Q 88 79 79 92 Q 68 98 57 92 Q 50 79 56 68 Z', 'phonetic', 0.12),
        fill('M 46 46 Q 68 28 90 42 Q 68 44 46 47 Z', 'phonetic', 0.09),
        fill(mapD(YAN_MOUTH_S0, B(6, 6, 30, 88)), 'semantic', 0.1)
      ]
    }),

    // ===== 答（12画: 竹6画 + 合6画）=====
    item((function () {
      const take = prim('竹', B(7.05, 3.81, 82.23, 27.41), B(12, 8, 76, 24), B(14, 10, 72, 22), 'semantic');
      const gō = mkAt('答', 'phonetic', [
        // 6-11 合: ふたがぴったり合う器
        ['M 57.6 36.7 Q 35.5 42.7 14 46.7', 'M 47 36 Q 34 50 16 64'],
        ['M 57.6 36.7 Q 76.2 50.2 88 65.8', 'M 48 36 Q 70 46 86 58'],
        ['M 15.9 47.2 Q 54.1 41.9 83.1 68.5', 'M 36 58 Q 50 54 64 56'],
        ['M 20 54.4 Q 6.8 64.9 16.6 80', 'M 32 68 Q 31 80 36 90'],
        ['M 20 54.4 Q 55.2 52.4 82.8 76.5 Q 85.3 89.5 66.2 92.1', 'M 34 69 Q 52 63 65 82'],
        ['M 24.2 82.1 Q 44.4 90 66.7 90.3', 'M 37 88 Q 52 90 66 86']
      ], 6);
      return {
        "char": "答",
      "grade": 2,
      "gyo": "か",
      "sortKana": "こたえる",
      "on": ["トウ"],
      "kun": ["こた・える"],
      "category": "形声",
      "memoParts": [{"text":"本字は「荅」。草を表す「"},{"text":"艹","role":"semantic"},{"text":"」の意味と、音を表す「"},{"text":"合","role":"phonetic"},{"text":"（ゴウ→トウ）」を合わせた字（のち竹かんむりの「答」に分化）"}],
      "semanticPart": "艹",
      "phoneticPart": "合",
        strokes: take.strokes.concat(gō),
        auxStrokes: take.auxStrokes.concat([
        a('M 49 38.4 Q 55.2 38.1 60.3 41.6', 'phonetic', { width: 1.9, delay: 0.04, opacity: 0.65 }),
        a('M 35 73 Q 43.3 79.5 53.8 78.4', 'phonetic', { width: 1.8, delay: 0.05, opacity: 0.7 }),
        a('M 67.3 59.9 Q 70.5 62.8 74.8 62.1', 'phonetic', { width: 1.9, delay: 0.06, opacity: 0.65 })
        ]),
        fills: take.fills.concat([
        fill('M 57.6 36.7 Q 75.6 52.1 88 65.8 Q 52.5 47.5 13.5 48.5 Q 36.6 38.9 57.6 36.7 Z', 'phonetic', 0.12),
        fill('M 20 54.4 Q 55.7 50.4 82.8 76.5 Q 86.6 91.9 65.6 94.1 Q 43.9 91.8 22.3 81.6 Q 8.1 67.3 20 54.4 Z', 'phonetic', 0.12)
        ])
      };
    })()),

    // ===== 聞（14画: 門8画 + 耳6画）=====
    item((function () {
      const mimi = prim('耳', B(10, 22, 74, 76), B(28, 42, 40, 48), B(29, 42, 38, 47), 'semantic');
      const mon = mkAt('聞', 'phonetic', [
        // 0-3 左の開き戸
        ['M 8 4 Q -4 50 18 96', 'M 15 16 Q 12 50 16 86'],
        ['M 10 10 Q 42 -4 48 36', 'M 17 18 Q 28 24 38 38'],
        ['M 12 22 Q 34 4 50 34', 'M 17 28 Q 26 25 38 25'],
        ['M 10 54 Q 32 26 52 22', 'M 16 39 Q 26 37 37 36'],
        // 4-7 右の開き戸
        ['M 68 2 Q 52 24 62 44', 'M 61 13 Q 60 22 62 36'],
        ['M 68 8 Q 102 24 88 80 Q 84 90 76 96', 'M 63 15 Q 76 40 80 82'],
        ['M 60 10 Q 80 2 98 38', 'M 63 24 Q 72 21 84 21'],
        ['M 58 52 Q 82 30 100 22', 'M 63 34 Q 72 31 84 31']
      ], 0);
      return {
        "char": "聞",
      "grade": 2,
      "gyo": "か",
      "sortKana": "きく",
      "on": ["ブン","モン"],
      "kun": ["き・く"],
      "category": "形声",
      "memoParts": [{"text":"耳を表す「"},{"text":"耳","role":"semantic"},{"text":"」の意味と、音を表す「"},{"text":"門","role":"phonetic"},{"text":"（ブン）」を合わせた字"}],
      "semanticPart": "耳",
      "phoneticPart": "門",
        strokes: mon.concat(mimi.strokes),
        auxStrokes: mimi.auxStrokes.concat([
          a('M 20 42 Q 26 40 28 44', 'phonetic', { width: 1.8, delay: 0.05, opacity: 0.7 }),
          a('M 74 44 Q 80 42 84 46', 'phonetic', { width: 1.8, delay: 0.07, opacity: 0.65 })
        ]),
        fills: mimi.fills.concat([
          fill('M 10 10 Q 22 6 40 30 Q 42 62 36 88 Q 14 90 10 84 Q 2 50 10 10 Z', 'phonetic', 0.1),
          fill('M 62 10 Q 86 26 86 78 Q 84 88 74 88 Q 62 56 62 10 Z', 'phonetic', 0.1)
        ])
      };
    })()),

    // ===== 教（11画）=====
    item({
      "char": "教",
      "grade": 2,
      "gyo": "あ",
      "sortKana": "おしえる",
      "on": ["キョウ"],
      "kun": ["おし・える"],
      "category": "会意",
      "memoParts": [{"text":"算木や交差模様「爻」と「子」に、むちを持つ手「攵」を添え、子どもに教え導く会意字"}],
      strokes: mk('教', 'main', [
        // 0-3 孝（算木を学ぶ子ども）左半の上半分: 交差する算木
        ['M 19.5 14.5 Q 30.7 11.7 40.1 17.2', 'M 15 28 Q 27 24 40 25'],
        ['M 29.4 9.6 Q 27.9 16.3 24.5 24.4', 'M 27 12 Q 28 24 29 38'],
        ['M 17.3 24.7 Q 28.5 21.8 37.6 29', 'M 12 41 Q 30 38 49 38'],
        ['M 42.1 15.8 Q 29.8 23.8 16.3 29.7', 'M 45 20 Q 28 42 10 62'],
        // 4-6 子ども（子）: 頭・体・差し出す手
        ['M 17.4 49.3 Q 30 39.7 38.9 55.7', 'M 27 50 Q 34 52 36 58'],
        ['M 38.6 57.3 Q 27.5 76.1 15.9 89.5', 'M 30 62 Q 26 76 28 86'],
        ['M 4 71.1 Q 27.1 62 46.6 60.8', 'M 18 72 Q 32 68 46 64'],
        // 7-10 攵: 右半で教え導く棒を持つ手
        ['M 76.8 10.2 Q 70.3 33.4 57.3 56.9', 'M 66 14 Q 58 32 52 50'],
        ['M 51.6 48.6 Q 66.4 31.2 83.3 33', 'M 59 37 Q 72 34 86 33'],
        ['M 79.6 37.3 Q 77.9 65.8 66.8 90.4', 'M 74 40 Q 64 64 52 86'],
        ['M 54.9 54.3 Q 78.4 67.3 95.8 82.1', 'M 53 50 Q 72 68 88 86']
      ]),
      auxStrokes: [
      a('M 24.1 50.8 Q 27.8 49.7 30.9 52.2', 'main', { width: 1.9, delay: 0.04, opacity: 0.65 }),
      a('M 21.7 29.1 Q 26.4 31.8 31.8 31.2', 'main', { width: 1.8, delay: 0.05, opacity: 0.7 }),
      a('M 65.3 33.2 Q 69 34.6 72.9 31', 'main', { width: 1.9, delay: 0.06, opacity: 0.65 }),
      a('M 65.3 56.3 Q 72.2 57.6 77.5 52.8', 'main', { width: 1.8, delay: 0.07, opacity: 0.65 })
      ],
      fills: [
      fill('M 16.1 13.9 Q 33.1 8.7 44.8 20 Q 37.9 27.3 41.2 36.7 Q 27.5 26.8 12.2 32.4 Q 17.7 23 16.1 13.9 Z', 'main', 0.1),
      fill('M 17.8 47.6 Q 32.1 38.4 40.2 57.7 Q 32.6 77.2 17.6 89.8 Q 12.3 81.7 18.5 68.9 Q 16 56 17.8 47.6 Z', 'main', 0.12),
      fill('M 73.7 11 Q 83.1 26.4 83.3 44.5 Q 90.6 63.9 96.4 78.7 Q 83.6 85.6 67.1 85.4 Q 71.4 66 59.9 54.6 Q 63.3 32.1 73.7 11 Z', 'main', 0.1)
      ]
    }),

    // ===== 算（14画: 竹6画 + 算木・両手8画）=====
    item((function () {
      const take = prim('竹', B(6.1, 3.92, 87.79, 25.94), B(12, 8, 76, 20), B(14, 10, 72, 18), 'main');
      const soroban = mkAt('算', 'main', [
        // 6-10 目: 縦横の算木を並べた盤
        ['M 13 42.2 Q 8.5 54.2 17.3 64.7', 'M 31 33 Q 30 46 32 60'],
        ['M 14.7 40.1 Q 47.8 29.1 84.4 32.9 Q 91.5 45.4 85.1 57.6', 'M 34 33 Q 50 30 66 34 Q 68 48 66 58'],
        ['M 17.6 49.4 Q 39.6 41.3 62.8 44.6', 'M 34 40 Q 50 38 65 39'],
        ['M 33.3 54.4 Q 59.2 46 86.2 49.8', 'M 33 49 Q 49 47 65 48'],
        ['M 15.1 62.1 Q 44.6 53.2 77.3 56.5', 'M 34 58 Q 50 56 65 57'],
        // 11-13 廾: 下段の横棒と、左右から添える両手
        ['M 13.1 83.5 Q 50 73 86.9 83.5', 'M 20 72 Q 50 68 80 72'],
        ['M 39.4 74.8 Q 27.2 83.5 13.1 92.3', 'M 39 64 Q 30 78 22 92'],
        ['M 60.6 74.8 Q 74.5 83.5 72.8 92.3', 'M 60 62 Q 62 76 62 92']
      ], 6);
      return {
        "char": "算",
      "grade": 2,
      "gyo": "さ",
      "sortKana": "さん",
      "on": ["サン"],
      "kun": [],
      "category": "会意",
      "memoParts": [{"text":"竹製の算木「竹」と計算道具の枠「具」を合わせ、算木を並べて数を数える会意字"}],
        strokes: take.strokes.concat(soroban),
        auxStrokes: take.auxStrokes.concat([
        a('M 34.3 45.7 Q 34.7 49.5 35.1 53.3', 'main', { width: 1.9, delay: 0.04, opacity: 0.65 }),
        a('M 49.2 42.2 Q 49.6 46 50 49.8', 'main', { width: 1.8, delay: 0.05, opacity: 0.7 }),
        a('M 64.5 42.5 Q 64.9 46.3 65.3 50.1', 'main', { width: 1.9, delay: 0.06, opacity: 0.65 }),
        a('M 41.2 83.5 Q 46.5 87 51.8 83.5', 'main', { width: 1.8, delay: 0.07, opacity: 0.65 })
        ]),
        fills: take.fills.concat([
        fill('M 14.9 42 Q 47.6 27.2 84.6 34.8 Q 91.5 45.4 85.1 57.6 Q 50.8 57.4 17.3 64.7 Q 8.5 54.2 14.9 42 Z', 'main', 0.1),
        fill('M 13.1 83.5 Q 50 71.2 86.9 83.5 Q 78.1 92.3 62.3 94 Q 44.7 94 30.6 92.3 Q 16.7 88.7 13.1 83.5 Z', 'main', 0.09)
        ])
      };
    })())
  ];

  // 全収録字の最終段階を KanjiVG 公式現代字形へ統一
  items.forEach(function (it) {
    Core.withKvgModern(it, it.char);
  });

  // ------------------------------------------------------------
  // 形声部品・成り立ち辞書（8文字以上で未登録キーを補完）
  // ------------------------------------------------------------
  const componentOrigins = {
    彦: '額の上の冠飾りと、美しい三筋の文様を表した形。音を表す（ゲン→ガン）。',
    骨: '関節が組み合わさる骨の形。からだの骨格を表す。',
    豊: '礼器に玉や供物を盛った形。音を表す（レイ→タイ）。',
    彡: '美しい文様や線飾りが三すじ並ぶ形。形や飾りを表す。',
    开: '二本の柱を横木でつないだ平らな枠台の形。音を表す（ケイ）。',
    吾: '五（交差した道具）と口を合わせた形。音を表す（ゴ）。',
    十: '縦と横の線が交差した形。数のまとまり・すべて集めることを表す。',
    己: '糸筋をほどき分ける曲がった印の形。音を表す（キ）。',
    賣: '品物を並べて貝とやり取りする形。音を表す（トク・イク）。',
    舌: '木や青銅のさすまた・杵と器を合わせた形（本来の音符「𠯑」）。音を表す（カツ→ワ）。',
    艹: '芽吹く二株の若草の形。草や植物を表す。',
    合: '器のふたと本体がぴったり合わさった形。音を表す（ゴウ→トウ）。'
  };

  // ------------------------------------------------------------
  // 言語学的補足辞書 originNotes（？アイコン説明）
  // ------------------------------------------------------------
  const originNotes = {
    思: {
      title: 'なぜ「思」は「田」と「心」でできている？',
      sections: [
        {
          heading: '上の「田」は田んぼではない',
          body: '「思」の上の部分は、田んぼの「田」ではなく、赤ちゃんの頭の骨でまだ閉じていない所（ひよめき＝大泉門）を表す「囟（しん）」という字が変化したものです。篆文では「田」の真ん中が突き抜けたり、頭蓋骨の形に描かれていました。つまり「思」は頭を表す部分と心を組み合わせた字で、頭で考えることと心で感じることを合わせて「おもう」を表しました。'
        },
        {
          heading: '頭と心を合わせて考える',
          body: '古人は、考えることは心だけでなく頭（脳）の働きでもあると考えました。上の「囟」が頭、下の「心」が心臓の形で、両方で「おもう」という意味を表す会意文字です。現代の「思」では上の部分が「田」の形に整い、下の「心」も明快な三つの点と曲げ鉤の形になりました。'
        },
        {
          heading: '字の形の変化',
          body: '甲骨文・金文では頭の形と心の形がそのまま描かれていました。篆文で「囟＋心」の形が整い、隷書から楷書へ移る中で「囟」が「田」と書かれるようになり、今の「思」になりました。'
        }
      ]
    },
    算: {
      title: 'なぜ「算」が数える・計算の意味に？',
      sections: [
        {
          heading: '竹の数取り棒「算木」と道具をそろえる「具」',
          body: '「算」の上にある「竹」は、竹を細く割って作った数取り棒の「算木（さんぎ）」を表します。下の「具」は、もともと青銅の器（鼎）や道具を両手「廾（きょう）」で捧げ持ってそろえる形から生まれ、竹の算木を両手で並べて数を数える様子を一つの字に表しています。'
        },
        {
          heading: '棒を並べて数を数える',
          body: '中国の古代では、竹や木の棒を縦横に並べて数を表しました。算木を台の上に置いて数を数え、計算する様子が「算」の成り立ちです。そこから「計算する」「はかる」「かぞえる」という意味になり、やがて算数・計算の「算」として使われるようになりました。'
        },
        {
          heading: '形の変化',
          body: '篆文では竹の葉の下に目の形と両手の形が描かれました。隷書・楷書で竹かんむりと「目」「廾」が整い、今の「算」の形になりました。'
        }
      ]
    },
    色: {
      title: 'なぜ「色」が顔色・色彩を表す？',
      sections: [
        {
          heading: '二人の人が寄り添う姿から生まれた字',
          body: '「色」の小篆は、上の「人（亻）」と、下にひざまずく人「卩」を組み合わせた会意字です。人の後ろから別の人が寄り添う姿や、そこから表れる人の顔つき・表情を表しました。'
        },
        {
          heading: '顔色から「いろ」へ',
          body: '顔に表れる色（顔色）という意味から、しだいに物の色・色彩全般を表すようになりました。日本語でも「顔色」「声色」「色を出す」など、表情や様子を表す言葉に古い意味が残っています。'
        },
        {
          heading: '形の変化',
          body: '小篆の「人＋卩」の形が、隷書から楷書へ整えられる中で、上の「ク」と下の「巴」の形になり、今の「色」に定着しました。'
        }
      ]
    },
    声: {
      title: 'なぜ「声」は石の楽器「磬」から？',
      sections: [
        {
          heading: '吊るした石の楽器「磬」',
          body: '旧字体の「聲」は、石で作った打楽器「磬（けい）」を吊るし、手に持った棒で打って音を出す様子を表します。左上の「声」の部分は磬とその音、右上の「殳」は手に棒を持つ形、下の「耳」はその音を聞くことを表していました。'
        },
        {
          heading: 'いちばん古い甲骨文には「耳」がなかった',
          body: 'いちばん古い甲骨文では、吊るした石の楽器をバチで打つ「殸」だけで描かれており、下の「耳」はまだ入っていませんでした。のちの小篆「聲」の時代に、響く音を聞く「耳」が加わって「殸＋耳」の形に整い、現代の新字体で上部だけを残した「声」に略されました。',
          figure: {
            viewBox: '0 0 300 300',
            markup: '<g fill="currentColor"><path d="m 205.6,284.04 c -1.69,-1.97 -2.81,-4.77 -3.61,-8.43 -28.09,4.72 -60.77,-4.17 -74.42,-28.17 -11.21,-19.71 -9.83,-41.9 5.61,-59.98 11.76,-13.77 28.73,-24.32 42.04,-30.97 0.66,-3.46 4.16,-3.71 5.64,-2.16 6.37,6.69 10.53,21.11 12.24,33.72 0.83,6.14 -6.85,6.17 -7.65,1.08 -1.79,-11.34 -3.3,-17.24 -6.67,-23.12 -12.73,4.93 -26.2,14.3 -34.64,25.73 l 28.27,13.08 c 4.48,2.07 15.07,6.32 12.77,12.32 -1.48,3.6 -45.83,31.11 -45.83,31.11 12.5,17.3 43.22,21.68 61.73,17.09 -0.07,-3.2 1.84,-25.29 5.13,-22.35 3.02,2.7 6.08,16.58 6.36,26.22 0.29,9.88 -0.43,11.64 -0.72,13.94 -0.21,1.69 -4.72,2.68 -6.27,0.88 z m -31.08,-67.03 -38.12,-14.92 c -7.28,9.07 -9.03,24.8 -1.78,37.52 z m -86.49,20.17 9.71,-98.6 c 0.65,-6.59 0.38,-12.75 5.29,-14.51 L 120.48,117.82 119.1,97.33 103.46,81 C 99.27,76.63 85.07,59.23 90.28,55.16 c 1.42,-1.08 7.28,-0.78 8.73,0.83 l 18.68,20.11 c -1.19,-15.45 -2.96,-44.28 0.77,-58.77 1.76,-6.82 11.22,3.15 10.88,6.45 -1.49,16.45 -1.05,29.63 0.21,48.17 l 10.57,-10.58 c 6.36,-6.36 10.79,-10.66 12.58,-10.66 0.68,0 0.97,1.04 0.97,3.49 0,3.43 -0.2,3.66 -10.6,16.34 l -12.42,15.07 1.88,28.15 c 6.36,-1.7 10.93,-2.91 17.81,0.23 4.91,2.24 0.85,8.69 -4.52,7.15 -1.66,-0.48 -3.76,-0.58 -7.45,0.73 l -24.28,8.6 c -2.11,0.75 -5.13,1.51 -5.39,3.99 L 97.66,239.95 c -0.38,3.64 -2.02,14.01 -4.67,20.71 -3.36,8.49 -5.07,6.2 -5.46,-0.09 -0.47,-7.64 0.05,-16.53 0.5,-23.41 z" style="fill:currentColor;stroke-width:0.72" /></g>',
            label: '甲骨文の「声」',
            caption: '甲骨文（石の楽器をバチで打つ「殸」。下の「耳」はまだない）'
          }
        },
        {
          heading: '棒で打って響かせる音',
          body: '磬を棒で打つと、澄んだ音が響きます。その「音を出す」「聞こえる声」という意味から、「こえ」「こわね」を表す字になりました。現在の「声」は旧字体「聲」を簡略化した形で、石の楽器や耳の部分が省かれ、磬の上部を残しています。'
        }
      ]
    },
    多: {
      title: 'なぜ「多」は肉を二つ重ねる？',
      sections: [
        {
          heading: '二つの肉を重ねた形',
          body: '「多」は、肉を切ったような形（夕）を上下に二つ重ねた字です。肉が重なっている様子から、量が多く集まっていることを表しました。'
        },
        {
          heading: '夕と日の区別',
          body: '同じ形の「夕」は夕方の意味にも使われますが、古い字形では肉を表す形と夕方の形はもとは別でした。二つ重ねて「おおい」を表す用法が定着し、今の「多」になりました。'
        }
      ]
    },
    丸: {
      title: 'なぜ「丸」は丸い形を表す？',
      sections: [
        {
          heading: '人が体を丸める姿',
          body: '「丸」は、人がひざを曲げ、体を丸くして転がるような姿をかたどった字だといわれます。曲がって丸くなる形から「まるい」「まるめる」という意味になりました。'
        },
        {
          heading: '九と点の形',
          body: '今の字形では「九」と点の組み合わせに見えますが、もとは背中を曲げた人の形と、丸みを示す印が一体になったものです。篆文・隷書を経て、曲げ鉤と点の形に落ち着きました。'
        }
      ]
    },
    長: {
      title: 'なぜ「長」が長い・年長の意味に？',
      sections: [
        {
          heading: '長い髪をなびかせる老人',
          body: '「長」は、頭の上に長い髪をなびかせ、杖をついて立つ老人の姿をかたどった象形文字です。髪が長く伸びている姿から「ながい」という意味が生まれました。'
        },
        {
          heading: '年長者から「おさ」へ',
          body: '髪の長い老人は、年を重ねた経験豊かな人でもあります。そこから「年長」「かしら」「おさ」という意味も表すようになりました。今の字形は、上下の横画と長い横画、下の払いが整った形です。'
        }
      ]
    },
    知: {
      title: 'なぜ「知」は矢と口でできている？',
      sections: [
        {
          heading: '矢のように届くことば',
          body: '「知」は、弓から放たれた矢を表す「矢」と、口を表す「口」を合わせた字です。ことばが矢のようにまっすぐ相手に届き、物事をはっきり理解することを表しました。'
        },
        {
          heading: '「しる」から「ちえ」へ',
          body: '相手にことばが届いて分かり合うことから、「しる」「しらせる」「ちえ」という意味に広がりました。矢の形が左上に、口の形が右下にくる今の字形は、篆文・隷書を経て整えられたものです。'
        }
      ]
    },
    高: {
      title: 'なぜ「高」は高い楼門の形？',
      sections: [
        {
          heading: '屋根の高い楼門',
          body: '「高」は、高台の上に建てられた、屋根の高い楼門や見張りの建物を正面から見た形をかたどった象形文字です。上の屋根、下の入り口の門、その周りの柱を表す部分が重なっています。'
        },
        {
          heading: '高い建物から「たかい」へ',
          body: '高い建物を見上げる姿から「たかい」「たかさ」「たかめる」という意味になりました。篆文では建物の形が左右対称に整い、隷書・楷書で今の「高」の形になりました。'
        }
      ]
    },
    首: {
      title: 'なぜ「首」は頭の形を表す？',
      sections: [
        {
          heading: '長い髪の毛と目を大きく描いた頭',
          body: '「首」は、長い髪の毛がなびく人の頭部と大きな目をかたどった象形文字です。上の二点は髪の毛、横画は額や髪紐、下の「自」にあたる部分は顔の輪郭と大きな目や鼻すじを表しています。'
        },
        {
          heading: '頭から「くび」へ',
          body: 'もともとは頭全体を表しましたが、やがて頭と体をつなぐ「くび」の意味にも使われるようになりました。今の字形は、上の二点と長い横画、下の「自」の形からできています。'
        }
      ]
    },
    形: {
      title: 'なぜ「形」は「开」と「彡」で「かたち」？',
      sections: [
        {
          heading: '「彡」は筆で描いた飾り模様',
          body: '「形」の右側にある「彡」は、筆で引いた美しい筋目や、物の表面に描いた飾り模様を表します。毛を3本並べたような形から生まれた部品で、物の輪郭や姿をかたどるはたらきをしています。'
        },
        {
          heading: '「开」は音を表す部品',
          body: '左側の「开」は音「ケイ」を表す部品です。「彡」の飾り模様でかたどった姿と合わさって、物の輪郭や見た目を表す「かたち」という意味になりました。'
        }
      ]
    },
    体: {
      title: 'なぜ「体」のもとの字は「體」？',
      sections: [
        {
          heading: '旧字は「骨」と「豊」の「體」',
          body: '「体」の旧字は「體」です。からだの骨格を表す意符「骨」と、礼器に供物を盛った形で音を表す音符「豊（レイ→タイ）」を合わせた形声字で、骨と肉が整った「からだ」を表しました。'
        },
        {
          heading: '別字の略字「体」が新字体に',
          body: '現代の「体」は「亻（人）」と「本」から生まれたように見えますが、「亻＋本」は俗説です。もともとは別の意味の字だった画数の少ない「体」が「體」の略字として使われ、戦後に新字体として採用されました。'
        }
      ]
    },
    太: {
      title: 'なぜ「太」のもとの字は「泰」？',
      sections: [
        {
          heading: '本字は「大＋両手＋水」の「泰」',
          body: '「太」の本字は「泰」です。手足を大きく広げた人「大」と、両手「廾」、そして流れ出る豊かな水「水（氺）」を合わせた会意字で、水がゆたかに満ちるさま・はなはだ大きいさまを表しました。'
        },
        {
          heading: '「大」に点を加えた略形「太」へ分化',
          body: 'のちに「大」に1点を加えた簡単な形の「太」が生まれ、「ふとい・はなはだ・おおきい」の意味を受け持つ字として「泰」から分かれました。'
        }
      ]
    },
    言: {
      title: 'なぜ「言」の上には針や刃器（辛）がある？',
      sections: [
        {
          heading: '口の上に置いた誓いの刃器「辛」',
          body: '甲骨文や小篆の「言」は、「口」の上に「辛（しん）」という大きな針・刃器を置いた形をしています。もし偽りの言葉を言ったら罰を受けるという、厳かな誓いの言葉・はっきりとした言葉を表しました。'
        },
        {
          heading: '誓いから「ことば」全般へ',
          body: '厳粛な誓いの言葉というもともとの意味から、やがて人が口に出す言葉全般「いう・ことば」を表すようになりました。'
        }
      ]
    },
    考: {
      title: 'なぜ「考」は長い髪の老人の姿で「かんがえる」？',
      sections: [
        {
          heading: '「老」と同じ起源をもつ字',
          body: '甲骨文の「考」は、長い髪の老人が杖をついて歩く姿を描いており、もともとは「老（おいる）」と同じ起源をもつ字でした。長く生きて知恵を積んだ年長者や、亡き父・長寿を表しました。'
        },
        {
          heading: '音符「丂（コウ）」の分化と「かんがえる」',
          body: 'のちに下部に音を表す「丂（コウ）」が加わって「老」と分化し、「考」の形が定着しました。年長者が落ち着いて思いを巡らせることから、「かんがえる」の意味で使われるようになりました。'
        }
      ]
    },
    答: {
      title: 'なぜ「答」のもとの字は「荅」？',
      sections: [
        {
          heading: '本字は「艹（くさ）」と「合」の「荅」',
          body: '「答」の本字は、草を表す意符「艹」と音を表す音符「合（ゴウ→トウ）」を合わせた形声字「荅」です。本来は小豆（あずき）など豆の類を表す字でした。'
        },
        {
          heading: '仮借から竹かんむりの「答」へ分化',
          body: '中国古代で音が同じだったことから「こたえる」の意味に借りて使われるようになり（仮借）、もとの植物の意味と区別するために、のちに上を竹かんむりに変えた「答」に分化しました。'
        }
      ]
    },
    記: {
      title: 'なぜ「記」は「言」と「己」で「しるす」？',
      sections: [
        {
          heading: '言葉を書きとめる「言」',
          body: '「記」の左の「言」は言葉を表します。あとで消えないように言葉を書きとめて残すことから、「しるす」「きろくする」という意味になりました。'
        },
        {
          heading: '右の「己」は自分ではない',
          body: '右の「己」は「自分」という意味ではなく、音「キ」を表す部品です。もとは糸を解き分ける印の形から生まれた字で、「記」全体では「言」が意味、「己」が音を受けもっています。'
        }
      ]
    },
    計: {
      title: 'なぜ「計」は「言」と「十」で「はかる」？',
      sections: [
        {
          heading: '言葉を尽くして数をまとめる',
          body: '「計」の左の「言」は言葉、右の「十」は数をすべて集めたまとまりを表します。言葉を尽くして数を一つずつ数え上げ、まとめることから、「はかる」「計算する」という意味の会意字になりました。'
        },
        {
          heading: '形の変化',
          body: '小篆の「言＋十」の形が、そのまま隷書・楷書へと受け継がれ、今の「計」になっています。'
        }
      ]
    },
    読: {
      title: 'なぜ「読」のもとの字は「讀」？',
      sections: [
        {
          heading: '旧字は「言」と「賣」の「讀」',
          body: '「読」の旧字は「讀」です。言葉を表す意符「言」と、品物を並べてやり取りする形で音を表す音符「賣（トク・イク）」を合わせた形声字で、書かれた言葉を声に出して読むことを表しました。'
        },
        {
          heading: '新字体で右側を「売」に省略',
          body: '現代の新字体では画数の多い右側の「賣」を簡単な「売」に略して「読」と書くようになりました。物を売るという意味ではなく、もとの音符「賣」の略形です。'
        }
      ]
    },
    顔: {
      title: 'なぜ「彦」と「頁」で「かお」なの？',
      sections: [
        {
          heading: '大きな頭「頁」と音符「彦」の形声文字',
          body: '「顔」は、人の大きな頭や顔を表す意符「頁（おおがい）」と、額の飾り文様をかたどり音「ゲン→ガン」を受け持つ音符「彦」を組み合わせた形声文字です。もともとは眉間やひたい、転じて顔全体を表しました。'
        },
        {
          heading: 'より古い金文では縦に並べて書かれた例もある',
          body: '小篆では左に「彦」、右に「頁」を並べる今の左右配置になっていますが、より古い金文では上に「彦」、下に「頁」を縦一列に並べて書かれた字形も見られます。',
          figure: {
            viewBox: '0 0 300 300',
            markup: '<g fill="currentColor"><g transform="translate(0,-752.36)"> <path style="fill:currentColor" d="m 142.01,1035.5 c -11.81,-2.67 -17,-21.496 -10.34,-37.45 3.72,-8.9 7.44,-12.6 15.96,-15.87 8.63,-3.31 12.27,-14.77 10.82,-33.99 -1.15,-15.14 -0.91,-16.28 5.22,-25.19 11.2,-16.27 34.33,-24.33 36,-12.54 0.79,5.56 -2.54,8.59 -9.49,8.64 -5.78,0.041 -15.48,11.4 -15.48,18.12 0,4.72 0.8,5.11 10.42,5.11 5.73,0 11.05,1.01 11.81,2.25 0.85,1.38 3.56,-0.083 6.98,-3.77 8.29,-8.93 15.24,-11.37 19.84,-6.95 3.52,3.39 3.46,3.85 -1.4,9.5 -5.14,5.99 -5.77,8.92 -9.25,43.26 -1.84,18.14 -5.98,27.18 -15.72,34.37 -14.51,10.7 -41.22,17.68 -55.36,14.48 z m 18.86,-15.43 c 4.14,-1.89 4.83,-3.08 3.02,-5.25 -1.28,-1.548 -3.56,-6.38 -5.06,-10.74 -1.5,-4.36 -3.52,-7.93 -4.48,-7.93 -0.97,0 -3.31,3.29 -5.21,7.3 -3.46,7.33 -2.31,13.25 3.41,17.45 2.67,1.96 2.06,2.024 8.32,-0.83 z m 29.54,-17.27 c 6.39,-8.38 6.82,-11.93 1.43,-11.93 -2.18,0 -6.92,-0.59 -10.55,-1.32 -6.07,-1.21 -6.59,-0.87 -6.59,4.35 0,5.42 5.76,15.75 8.86,15.89 0.81,0.035 3.9,-3.11 6.86,-6.99 z m 6.26,-30.16 c 3.22,-8.4 -5.82,-15.7 -17.19,-13.88 -3.94,0.63 -4.58,1.85 -3.93,7.47 0.64,5.48 1.64,6.61 5.42,6.18 2.55,-0.29 6.21,0.39 8.15,1.52 4.91,2.87 6.04,2.67 7.56,-1.28 z m -98.97,5.55 c -2.41,-3.9 1.13,-10.04 7.26,-12.58 10.53,-4.36 15.63,-11.47 13.95,-19.45 -3.08,-14.67 -3.67,-27.46 -1.38,-29.75 1.28,-1.28 2.33,-4.81 2.33,-7.84 0,-4.24 1.95,-6.62 8.45,-10.26 9.29,-5.22 16.87,-4.46 16.87,1.69 0,2.07 -2.72,7.81 -6.05,12.77 -5.21,7.757 -5.8,10.07 -4.27,16.66 2.63,11.34 2.13,34.6 -0.82,38.24 -7.47,9.19 -32.65,16.49 -36.33,10.53 z m -5.76,-34.26 c -6.12,-4.73 -12.53,-20.24 -13.7,-33.14 -1.08,-11.93 2.4,-31.72 5.58,-31.72 0.76,0 3,-2.74 4.98,-6.09 2.47,-4.18 6.58,-6.97 13.13,-8.9 8.82,-2.6 22.15,-14.86 22.15,-20.36 0,-1.02 -2.54,-4.07 -5.66,-6.77 -5.1,-4.43 -6.3,-4.66 -12.13,-2.27 -19.16,7.85 -23.19,8.8 -28,6.61 -7.54,-3.44 -5.72,-7.13 6.27,-12.69 14.1,-6.55 27.64,-15.66 38.99,-26.23 7.76,-7.23 8.96,-9.53 8.96,-17.11 0,-10.25 6.23,-18.69 12.14,-16.45 6.31,2.39 8.95,6.35 8.95,13.41 0,7.35 5.45,15.65 19.79,30.14 10.38,10.49 20.3,24.63 20.26,28.86 -0.07,7.07 -3.28,8.9 -9.71,5.56 -3.34,-1.74 -8.32,-5.56 -11.07,-8.5 l -4.98,-5.34 -7.1,4.61 c -3.9,2.53 -7.59,5.86 -8.19,7.39 -1.16,2.97 8.31,21.5 12.31,24.08 1.32,0.85 5.23,1.56 8.68,1.58 5.59,0.03 20.82,5.01 34.32,11.22 6.64,3.06 5.93,8.91 -1.47,11.97 -5.46,2.26 -7.69,1.89 -18.46,-3.1 -18.19,-8.43 -47.56,-12.95 -69.12,-10.646 -12.66,1.36 -14.14,2.04 -17.18,7.91 -3.96,7.65 -4.27,34.58 -0.53,44.94 4.09,11.31 -1,17.4 -9.23,11.05 z m 49.01,-81.61 c 0,-3.94 -4.7,-4.77 -8.04,-1.43 -3.15,3.15 -2.96,3.41 2.31,3.41 3.15,0 5.73,-0.89 5.73,-1.98 z m 7.59,-36.13 9.41,-6.47 -5.34,-6.34 c -2.94,-3.49 -5.34,-7.22 -5.34,-8.29 0,-4.31 -5.64,-1.51 -11.85,5.89 l -6.58,7.84 4.47,6.9 c 2.46,3.8 4.77,6.92 5.14,6.93 0.37,0.01 4.91,-2.89 10.08,-6.45 z" /> </g></g>',
            label: '金文の「顔」',
            caption: '金文（上に「彦」、下に「頁」を縦に並べた配置）'
          }
        }
      ]
    }
  };

  Core.registerPart({
    componentOrigins: componentOrigins,
    originNotes: originNotes,
    items: items
  });
})();

