/* 漢字の成り立ち（app17）— データ基盤コア（パス生成・ボックス変換・プリミティブ合成・分割登録）
 * ブラウザ（window.KanjiOriginCore）と Node CommonJS（module.exports）の両対応。
 * 各主ストロークは SVG パス記述（M / L / Q / C）から等弧長 28 点へリサンプリングし、
 * s0（原形イラスト）⇄ s1（古代文字）⇄ s2（現代漢字）でねじれのない補間を行う。
 */
(function (root, factory) {
  'use strict';
  const Core = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = Core;
  }
  if (root) {
    root.KanjiOriginCore = Core;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  const SAMPLE_COUNT = 28;

  // SVGパス文字列（M/L/H/V/C/S/Q/T/Z の絶対・相対コマンド）をトークン配列に分解
  function tokenizePath(d) {
    return String(d || '').match(/[MmLlHhVvCcSsQqTtZz]|-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g) || [];
  }

  // 単一パス文字列を細かい折れ線（セグメント列）に展開
  function flattenPath(d, stepsPerCurve) {
    const tokens = tokenizePath(d);
    const pts = [];
    let i = 0;
    let cmd = '';
    let cx = 0;
    let cy = 0;
    let sx = 0;
    let sy = 0;
    let lastCmd = '';
    let lastCtrlX = 0;
    let lastCtrlY = 0;
    const steps = stepsPerCurve || 24;

    function nextNum() {
      return parseFloat(tokens[i++]);
    }

    function pushPoint(x, y) {
      if (pts.length === 0) {
        pts.push([x, y]);
      } else {
        const last = pts[pts.length - 1];
        if (Math.hypot(x - last[0], y - last[1]) > 1e-4) {
          pts.push([x, y]);
        }
      }
    }

    while (i < tokens.length) {
      if (/^[MmLlHhVvCcSsQqTtZz]$/.test(tokens[i])) {
        cmd = tokens[i++];
      }
      if (!cmd) break;
      const originalCmd = cmd;
      const upper = cmd.toUpperCase();
      const rel = cmd !== upper;

      if (upper === 'M' || upper === 'L') {
        const x = nextNum();
        const y = nextNum();
        cx = rel ? cx + x : x;
        cy = rel ? cy + y : y;
        pushPoint(cx, cy);
        if (upper === 'M') {
          sx = cx;
          sy = cy;
          // 以降の座標対は暗黙の L / l として解釈
          cmd = rel ? 'l' : 'L';
        }
      } else if (upper === 'H') {
        const x = nextNum();
        cx = rel ? cx + x : x;
        pushPoint(cx, cy);
      } else if (upper === 'V') {
        const y = nextNum();
        cy = rel ? cy + y : y;
        pushPoint(cx, cy);
      } else if (upper === 'Q' || upper === 'T') {
        let ax1;
        let ay1;
        let ax2;
        let ay2;
        if (upper === 'Q') {
          const x1 = nextNum();
          const y1 = nextNum();
          const x2 = nextNum();
          const y2 = nextNum();
          ax1 = rel ? cx + x1 : x1;
          ay1 = rel ? cy + y1 : y1;
          ax2 = rel ? cx + x2 : x2;
          ay2 = rel ? cy + y2 : y2;
        } else {
          const x2 = nextNum();
          const y2 = nextNum();
          const smooth = lastCmd === 'Q' || lastCmd === 'q' || lastCmd === 'T' || lastCmd === 't';
          ax1 = smooth ? 2 * cx - lastCtrlX : cx;
          ay1 = smooth ? 2 * cy - lastCtrlY : cy;
          ax2 = rel ? cx + x2 : x2;
          ay2 = rel ? cy + y2 : y2;
        }
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const u = 1 - t;
          const x = u * u * cx + 2 * u * t * ax1 + t * t * ax2;
          const y = u * u * cy + 2 * u * t * ay1 + t * t * ay2;
          pushPoint(x, y);
        }
        lastCtrlX = ax1;
        lastCtrlY = ay1;
        cx = ax2;
        cy = ay2;
      } else if (upper === 'C' || upper === 'S') {
        let ax1;
        let ay1;
        let ax2;
        let ay2;
        let ax3;
        let ay3;
        if (upper === 'C') {
          const x1 = nextNum();
          const y1 = nextNum();
          const x2 = nextNum();
          const y2 = nextNum();
          const x3 = nextNum();
          const y3 = nextNum();
          ax1 = rel ? cx + x1 : x1;
          ay1 = rel ? cy + y1 : y1;
          ax2 = rel ? cx + x2 : x2;
          ay2 = rel ? cy + y2 : y2;
          ax3 = rel ? cx + x3 : x3;
          ay3 = rel ? cy + y3 : y3;
        } else {
          const x2 = nextNum();
          const y2 = nextNum();
          const x3 = nextNum();
          const y3 = nextNum();
          const smooth = lastCmd === 'C' || lastCmd === 'c' || lastCmd === 'S' || lastCmd === 's';
          ax1 = smooth ? 2 * cx - lastCtrlX : cx;
          ay1 = smooth ? 2 * cy - lastCtrlY : cy;
          ax2 = rel ? cx + x2 : x2;
          ay2 = rel ? cy + y2 : y2;
          ax3 = rel ? cx + x3 : x3;
          ay3 = rel ? cy + y3 : y3;
        }
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const u = 1 - t;
          const x = u * u * u * cx + 3 * u * u * t * ax1 + 3 * u * t * t * ax2 + t * t * t * ax3;
          const y = u * u * u * cy + 3 * u * u * t * ay1 + 3 * u * t * t * ay2 + t * t * t * ay3;
          pushPoint(x, y);
        }
        lastCtrlX = ax2;
        lastCtrlY = ay2;
        cx = ax3;
        cy = ay3;
      } else if (upper === 'Z') {
        pushPoint(sx, sy);
        cx = sx;
        cy = sy;
        cmd = '';
      } else {
        break;
      }
      lastCmd = originalCmd;
    }
    return pts;
  }

  // 座標列を指定点数の等弧長点列へリサンプリング
  function resamplePath(d, count) {
    const n = count || SAMPLE_COUNT;
    const raw = flattenPath(d, 28);
    if (raw.length === 0) return [];
    if (raw.length === 1) {
      return Array.from({ length: n }, () => [round2(raw[0][0]), round2(raw[0][1])]);
    }
    const cum = [0];
    let total = 0;
    for (let i = 1; i < raw.length; i++) {
      total += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
      cum.push(total);
    }
    if (total < 1e-4) {
      return Array.from({ length: n }, () => [round2(raw[0][0]), round2(raw[0][1])]);
    }
    const out = [];
    let seg = 0;
    for (let i = 0; i < n; i++) {
      const target = (total * i) / (n - 1);
      while (seg < cum.length - 2 && cum[seg + 1] < target) seg++;
      const segLen = cum[seg + 1] - cum[seg];
      const frac = segLen > 1e-6 ? (target - cum[seg]) / segLen : 0;
      const x = raw[seg][0] + (raw[seg + 1][0] - raw[seg][0]) * frac;
      const y = raw[seg][1] + (raw[seg + 1][1] - raw[seg][1]) * frac;
      out.push([round2(x), round2(y)]);
    }
    return out;
  }

  function round2(v) {
    return Math.round(v * 100) / 100;
  }

  // 主ストロークを生成するヘルパー
  function stroke(role, s0d, s1d, s2d, widths) {
    const w = widths || {};
    const s0 = resamplePath(s0d, SAMPLE_COUNT);
    const s1 = resamplePath(s1d, SAMPLE_COUNT);
    const s2 = resamplePath(s2d, SAMPLE_COUNT);
    return {
      role,
      s0: s0,
      s1: s1,
      s2: s2,
      stages: [s0, s1, s2],
      w0: w.w0 !== undefined ? w.w0 : 2.9,
      w1: w.w1 !== undefined ? w.w1 : 3.9,
      w2: w.w2 !== undefined ? w.w2 : 4.9
    };
  }

  // 折れ角の位置を保ちたいストローク用（セグメントごとに点数を配分）
  function splitStroke(role, s0Parts, s1Parts, s2Parts, counts, widths) {
    function build(parts) {
      const merged = [];
      for (let i = 0; i < parts.length; i++) {
        const sub = resamplePath(parts[i], counts[i]);
        for (let j = i === 0 ? 0 : 1; j < sub.length; j++) {
          merged.push(sub[j]);
        }
      }
      return merged;
    }
    const w = widths || {};
    const s0 = build(s0Parts);
    const s1 = build(s1Parts);
    const s2 = build(s2Parts);
    return {
      role,
      s0: s0,
      s1: s1,
      s2: s2,
      stages: [s0, s1, s2],
      w0: w.w0 !== undefined ? w.w0 : 2.9,
      w1: w.w1 !== undefined ? w.w1 : 3.9,
      w2: w.w2 !== undefined ? w.w2 : 4.9
    };
  }

  // 可変段階（N>=3）用の線幅配列を正規化
  function normalizeStageWidths(count, opts) {
    const o = opts || {};
    const base = [];
    if (count === 3) {
      base.push(2.9, 3.9, 4.9);
    } else if (count === 4) {
      base.push(2.9, 3.9, 4.4, 4.9);
    } else {
      for (let i = 0; i < count; i++) {
        base.push(round2(2.9 + ((4.9 - 2.9) * i) / (count - 1)));
      }
    }
    let widths;
    if (Array.isArray(o.widths) && o.widths.length > 0) {
      widths = [];
      for (let i = 0; i < count; i++) {
        widths.push(o.widths[i] !== undefined ? o.widths[i] : base[i]);
      }
    } else {
      widths = base.slice();
      if (typeof o.w0 === 'number') widths[0] = o.w0;
      if (typeof o.w1 === 'number') widths[1] = o.w1;
      if (typeof o.w2 === 'number') widths[count - 1] = o.w2;
      if (count === 4 && typeof o.w1b === 'number') widths[2] = o.w1b;
    }
    return widths;
  }

  function buildMultiStageStroke(role, stages, widths) {
    const n = stages.length;
    const out = {
      role: role,
      stages: stages,
      s0: stages[0],
      s1: stages[1],
      s2: stages[n - 1],
      widths: widths.slice(),
      w0: widths[0],
      w1: widths[1],
      w2: widths[n - 1]
    };
    if (n === 4) {
      out.s1b = stages[2];
      out.w1b = widths[2];
    }
    return out;
  }

  // 可変段階ストロークを生成（stagePathList は SVG パス文字列または28点座標配列の配列）
  function multiStroke(role, stagePathList, opts) {
    if (!Array.isArray(stagePathList) || stagePathList.length < 3) {
      throw new Error('multiStroke requires at least 3 stages');
    }
    const stages = stagePathList.map(function (item) {
      if (Array.isArray(item)) {
        return item.map(function (pt) { return [pt[0], pt[1]]; });
      }
      return resamplePath(item, SAMPLE_COUNT);
    });
    return buildMultiStageStroke(role, stages, normalizeStageWidths(stages.length, opts));
  }

  // 分割パーツを可変段階（N>=3）で合成してストロークを生成
  function multiSplitStroke(role, stagePartsList, counts, opts) {
    if (!Array.isArray(stagePartsList) || stagePartsList.length < 3) {
      throw new Error('multiSplitStroke requires at least 3 stages');
    }
    const stages = stagePartsList.map(function (parts) {
      const merged = [];
      for (let p = 0; p < parts.length; p++) {
        const sub = resamplePath(parts[p], counts[p]);
        for (let j = p === 0 ? 0 : 1; j < sub.length; j++) {
          merged.push(sub[j]);
        }
      }
      return merged;
    });
    return buildMultiStageStroke(role, stages, normalizeStageWidths(stages.length, opts));
  }

  // 原形イラスト側でのみアンカーから伸びる収束補助ストロークを生成
  function aux(d, role, opts) {
    const o = opts || {};
    return {
      role: role || 'main',
      points: resamplePath(d, o.count || 18),
      anchor: o.anchor || 'start',
      width: o.width !== undefined ? o.width : 2.0,
      delay: o.delay !== undefined ? o.delay : 0,
      opacity: o.opacity !== undefined ? o.opacity : 0.9
    };
  }

  // 円周上の点（度 → [x, y]）を返すヘルパー（真円の太陽と光線生成用）
  function polar(cx, cy, r, deg) {
    const rad = (deg * Math.PI) / 180;
    return [round2(cx + Math.cos(rad) * r), round2(cy + Math.sin(rad) * r)];
  }

  // 円弧（中心 cx, cy, 半径 r, 開始角〜終了角）を滑らかな折れ線パス文字列にする
  function arcPath(cx, cy, r, startDeg, endDeg, segs) {
    const n = segs || 16;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = startDeg + ((endDeg - startDeg) * i) / n;
      pts.push(polar(cx, cy, r, a));
    }
    return 'M ' + pts.map((p) => p[0] + ' ' + p[1]).join(' L ');
  }

  // ------------------------------------------------------------
  // ボックス変換ユーティリティ（0..100 標準空間 → 任意矩形）
  // ------------------------------------------------------------
  const DEFAULT_BOX = { x: 0, y: 0, w: 100, h: 100 };

  // 点列 [[x, y], ...] を fromBox から toBox へ線形マッピング（元配列は非破壊）
  function transformPoints(points, toBox, fromBox) {
    const fb = fromBox || DEFAULT_BOX;
    const tb = toBox || fb;
    const sx = tb.w / fb.w;
    const sy = tb.h / fb.h;
    return (points || []).map(function (pt) {
      return [
        round2(tb.x + (pt[0] - fb.x) * sx),
        round2(tb.y + (pt[1] - fb.y) * sy)
      ];
    });
  }

  // SVG パス文字列（M/m L/l H/h V/v Q/q C/c S/s T/t A/a Z/z 対応）を非破壊でボックス変換
  function transformPathD(d, toBox, fromBox) {
    const fb = fromBox || DEFAULT_BOX;
    const tb = toBox || fb;
    const sx = tb.w / fb.w;
    const sy = tb.h / fb.h;
    const tokens = String(d || '').match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g) || [];
    const out = [];
    let i = 0;
    let cmd = '';

    function readNums(count) {
      const arr = [];
      for (let k = 0; k < count && i < tokens.length; k++) {
        arr.push(parseFloat(tokens[i++]));
      }
      return arr;
    }
    function mapX(v, rel) {
      return round2(rel ? v * sx : tb.x + (v - fb.x) * sx);
    }
    function mapY(v, rel) {
      return round2(rel ? v * sy : tb.y + (v - fb.y) * sy);
    }

    while (i < tokens.length) {
      if (/^[a-zA-Z]$/.test(tokens[i])) {
        cmd = tokens[i++];
        if (cmd === 'Z' || cmd === 'z') {
          out.push(cmd);
          continue;
        }
      }
      if (!cmd) break;
      const C = cmd.toUpperCase();
      const rel = cmd !== C;
      if (C === 'M' || C === 'L') {
        const a = readNums(2);
        out.push(cmd + ' ' + mapX(a[0], rel) + ' ' + mapY(a[1], rel));
        if (C === 'M') cmd = rel ? 'l' : 'L'; // 以降の座標対は暗黙の L / l
      } else if (C === 'H') {
        const a = readNums(1);
        out.push(cmd + ' ' + mapX(a[0], rel));
      } else if (C === 'V') {
        const a = readNums(1);
        out.push(cmd + ' ' + mapY(a[0], rel));
      } else if (C === 'Q') {
        const a = readNums(4);
        out.push(cmd + ' ' + mapX(a[0], rel) + ' ' + mapY(a[1], rel) + ' ' + mapX(a[2], rel) + ' ' + mapY(a[3], rel));
      } else if (C === 'C') {
        const a = readNums(6);
        const parts = [];
        for (let k = 0; k < 6; k += 2) {
          parts.push(mapX(a[k], rel), mapY(a[k + 1], rel));
        }
        out.push(cmd + ' ' + parts.join(' '));
      } else if (C === 'S' || C === 'T') {
        const count = C === 'S' ? 4 : 2;
        const a = readNums(count);
        const parts = [];
        for (let k = 0; k < count; k += 2) {
          parts.push(mapX(a[k], rel), mapY(a[k + 1], rel));
        }
        out.push(cmd + ' ' + parts.join(' '));
      } else if (C === 'A') {
        const a = readNums(7);
        out.push(
          cmd + ' ' +
          round2(Math.abs(a[0]) * sx) + ' ' +
          round2(Math.abs(a[1]) * sy) + ' ' +
          a[2] + ' ' + a[3] + ' ' + a[4] + ' ' +
          mapX(a[5], rel) + ' ' + mapY(a[6], rel)
        );
      } else {
        break;
      }
    }
    return out.join(' ');
  }

  // ------------------------------------------------------------
  // 分割パーツ登録・共通プリミティブ展開
  // ------------------------------------------------------------
  const state = {
    primitives: {},
    componentOrigins: {
      '黄': '大の字に立つ人の胸に、光り輝く玉（黄）をつけた形。光り輝く黄色や、横などの音を表す部品。',
      '夕': '夕方の西の空に浮かぶ三日月の形。ゆうがた・よるの意味を表す'
    },
    originNotes: {},
    items: [],
    itemChars: {},
    kvg: {},
    kvgStrokeCache: {}
  };

  // 各分割ファイルから辞書・プリミティブ・アイテムを蓄積登録
  function registerPart(part) {
    const p = part || {};
    if (p.primitives) {
      Object.keys(p.primitives).forEach(function (key) {
        state.primitives[key] = p.primitives[key];
      });
    }
    if (p.componentOrigins) {
      Object.keys(p.componentOrigins).forEach(function (key) {
        // 先勝ち保護: 精査済み学年（小1・小2等）の部品説明を後続学年ファイルが上書きするのを防ぐ
        if (!Object.prototype.hasOwnProperty.call(state.componentOrigins, key)) {
          state.componentOrigins[key] = p.componentOrigins[key];
        }
      });
    }
    if (p.originNotes) {
      Object.keys(p.originNotes).forEach(function (key) {
        // 先勝ち保護: 共通辞書や精査済み学年の補足説明を後続ファイルが上書きするのを防ぐ
        if (!Object.prototype.hasOwnProperty.call(state.originNotes, key)) {
          state.originNotes[key] = p.originNotes[key];
        }
      });
    }
    if (Array.isArray(p.items)) {
      p.items.forEach(function (item) {
        const ch = item && item.char;
        if (ch !== undefined && ch !== null && ch !== '') {
          if (state.itemChars[ch]) {
            throw new Error('Duplicate kanji item registration: ' + ch);
          }
          state.itemChars[ch] = true;
        }
        state.items.push(item);
      });
    }
  }

  function getPrimitive(key) {
    return Object.prototype.hasOwnProperty.call(state.primitives, key) ? state.primitives[key] : undefined;
  }

  // KanjiVG 現代字形辞書（{ [char]: d100Array }）を登録
  function registerKvg(kvgMap) {
    if (!kvgMap || typeof kvgMap !== 'object') return;
    Object.keys(kvgMap).forEach(function (ch) {
      const entry = kvgMap[ch];
      const d100 = Array.isArray(entry)
        ? entry
        : (entry && Array.isArray(entry.d100) ? entry.d100 : null);
      if (d100) {
        state.kvg[ch] = d100.map(function (d) { return String(d); });
        delete state.kvgStrokeCache[ch];
      }
    });
  }

  // 登録済みの KanjiVG d100 パス文字列配列のコピーを返す（未登録は null）
  function getKvgPaths(char) {
    return Object.prototype.hasOwnProperty.call(state.kvg, char)
      ? state.kvg[char].slice()
      : null;
  }

  // 各 d100 を 28 点へリサンプリングした点列リストを返す（未登録は null）
  function getKvgStrokes(char) {
    if (!Object.prototype.hasOwnProperty.call(state.kvg, char)) return null;
    if (!state.kvgStrokeCache[char]) {
      state.kvgStrokeCache[char] = state.kvg[char].map(function (d) {
        return resamplePath(d, SAMPLE_COUNT);
      });
    }
    return state.kvgStrokeCache[char];
  }

  // アイテム／プリミティブの最終段階を KanjiVG 現代字形へ差し替えて返す
  function withKvgModern(target, char) {
    if (!target || !Array.isArray(target.strokes)) {
      throw new Error('withKvgModern: target.strokes is required');
    }
    const kvgStrokes = getKvgStrokes(char);
    if (!kvgStrokes) {
      throw new Error('withKvgModern: no KanjiVG data for ' + char);
    }
    if (kvgStrokes.length !== target.strokes.length) {
      throw new Error('withKvgModern: stroke count mismatch for ' + char);
    }
    for (let i = 0; i < target.strokes.length; i++) {
      const st = target.strokes[i];
      const pts = kvgStrokes[i].map(function (pt) { return [pt[0], pt[1]]; });
      st.s2 = pts;
      if (Array.isArray(st.stages) && st.stages.length > 0) {
        st.stages[st.stages.length - 1] = pts;
      }
    }
    return target;
  }

  // プリミティブ定義をステージ別ボックス・ロールへ展開（元定義は非破壊）
  function instantiatePrimitive(primOrKey, opts) {
    const o = opts || {};
    let prim = primOrKey;
    if (typeof primOrKey === 'string') {
      prim = getPrimitive(primOrKey);
      if (!prim) throw new Error('Unknown primitive: ' + primOrKey);
    } else if (primOrKey && typeof primOrKey.key === 'string' && primOrKey.strokes === undefined) {
      prim = getPrimitive(primOrKey.key);
      if (!prim) throw new Error('Unknown primitive: ' + primOrKey.key);
    }
    if (!prim) throw new Error('Primitive definition is required');

    const fromBox = o.fromBox || prim.fromBox || DEFAULT_BOX;
    const boxList = Array.isArray(o.boxes) && o.boxes.length > 0 ? o.boxes : null;
    const box0 = (boxList && boxList[0]) || o.box0 || o.box || fromBox;
    const box1 = (boxList && boxList[1]) || o.box1 || o.box || fromBox;
    const box2 = (boxList && boxList[boxList.length - 1]) || o.box2 || o.box || fromBox;
    const box1b = (boxList && boxList[2]) || o.box1b || o.box2 || o.box || fromBox;

    let widthScale = o.widthScale;
    if (typeof widthScale !== 'number' || !isFinite(widthScale)) {
      const ratio = Math.min(box0.w / fromBox.w, box0.h / fromBox.h);
      widthScale = Math.min(1.12, Math.max(0.72, Math.sqrt(Math.max(ratio, 0))));
    }
    function scaleW(v) {
      return typeof v === 'number' ? round2(v * widthScale) : v;
    }

    let hasFourStage = false;
    const strokes = (prim.strokes || []).map(function (st) {
      const sourceStages = Array.isArray(st.stages) && st.stages.length >= 3
        ? st.stages
        : [st.s0, st.s1, st.s2];
      const count = sourceStages.length;
      const stageBoxes = [];
      for (let k = 0; k < count; k++) {
        if (boxList) {
          stageBoxes.push(boxList[k] || boxList[boxList.length - 1] || o.box || fromBox);
        } else if (k === 0) {
          stageBoxes.push(box0);
        } else if (k === 1) {
          stageBoxes.push(box1);
        } else if (k === count - 1) {
          stageBoxes.push(box2);
        } else {
          stageBoxes.push(box1b);
        }
      }
      const stages = sourceStages.map(function (pts, k) {
        return transformPoints(pts, stageBoxes[k], fromBox);
      });
      const out = {
        role: o.role || st.role,
        stages: stages,
        s0: stages[0],
        s1: stages[1],
        s2: stages[count - 1],
        w0: scaleW(st.w0),
        w1: scaleW(st.w1),
        w2: scaleW(st.w2)
      };
      if (count === 4) out.s1b = stages[2];
      if (st.w1b !== undefined) out.w1b = scaleW(st.w1b);
      if (Array.isArray(st.widths)) out.widths = st.widths.map(scaleW);
      if (count === 4) hasFourStage = true;
      return out;
    });

    const auxStrokes = o.includeAux === false ? [] : (prim.auxStrokes || []).map(function (a) {
      return {
        role: o.role || a.role,
        points: transformPoints(a.points, box0, fromBox),
        anchor: a.anchor,
        width: scaleW(a.width),
        delay: a.delay,
        opacity: a.opacity
      };
    });

    const fillRole = o.fillRole !== undefined
      ? o.fillRole
      : (o.role === 'semantic' || o.role === 'phonetic' ? o.role : null);

    const fills = o.includeFills === false ? [] : (prim.fills || []).map(function (f) {
      return {
        d: transformPathD(f.d, box0, fromBox),
        role: fillRole || f.role,
        opacity: f.opacity
      };
    });

    const result = {
      role: o.role || prim.role || 'main',
      fromBox: fromBox,
      box0: box0,
      box1: box1,
      box2: box2,
      strokes: strokes,
      auxStrokes: auxStrokes,
      fills: fills
    };
    if (hasFourStage) {
      result.box1b = box1b;
    }
    return result;
  }

  // 実行環境の Array コンストラクタ。
  // Node の vm など別レルムから読み込まれた場合でも、呼び出し側と同一レルムの配列を返せるようにする。
  function resolveArrayCtor() {
    try {
      if (typeof window !== 'undefined' && window && window.constructor && window.constructor.constructor) {
        const HostFunction = window.constructor.constructor;
        if (HostFunction !== Function) {
          const HostArray = HostFunction('return Array')();
          if (typeof HostArray === 'function' && Array.isArray(HostArray.from([1]))) {
            return HostArray;
          }
        }
      }
    } catch (err) {
      // フォールバック（同一レルムの Array を使用）
    }
    return Array;
  }

  // 学年昇順 → 同一学年内あいうえお順に整列して確定データを返す
  function finalize() {
    const ArrayCtor = resolveArrayCtor();
    const source = ArrayCtor === Array ? state.items.slice() : ArrayCtor.from(state.items);
    const items = source.sort(function (a, b) {
      if (a.grade !== b.grade) return a.grade - b.grade;
      return String(a.sortKana || '').localeCompare(String(b.sortKana || ''), 'ja');
    });
    return {
      grades: [1, 2, 3, 4, 5, 6],
      gyoOrder: ['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ'],
      sampleCount: SAMPLE_COUNT,
      primitives: Object.assign({}, state.primitives),
      componentOrigins: Object.assign({}, state.componentOrigins),
      originNotes: Object.assign({}, state.originNotes),
      items: items
    };
  }

  return {
    SAMPLE_COUNT: SAMPLE_COUNT,
    tokenizePath: tokenizePath,
    flattenPath: flattenPath,
    resamplePath: resamplePath,
    round2: round2,
    stroke: stroke,
    splitStroke: splitStroke,
    multiStroke: multiStroke,
    multiSplitStroke: multiSplitStroke,
    aux: aux,
    polar: polar,
    arcPath: arcPath,
    transformPoints: transformPoints,
    transformPathD: transformPathD,
    instantiatePrimitive: instantiatePrimitive,
    registerPart: registerPart,
    getPrimitive: getPrimitive,
    registerKvg: registerKvg,
    getKvgPaths: getKvgPaths,
    getKvgStrokes: getKvgStrokes,
    withKvgModern: withKvgModern,
    finalize: finalize
  };
});
