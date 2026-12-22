'use strict';

/**
 * app17 漢字原形イラスト（p=0）幾何・背景整合チェッカー（BDD 受け入れゲート）
 *
 * 使い方:
 *   node scripts/tests/bdd/check-app17-glyphs.cjs --audit
 *     全240字を診断し、違反・要注意一覧を出力する（終了コード 0）
 *   node scripts/tests/bdd/check-app17-glyphs.cjs --chars=上,半,元
 *     指定した漢字のみ厳格ゲートを実行し、違反があれば終了コード 1 で失敗する
 *   node scripts/tests/bdd/check-app17-glyphs.cjs --grade=1
 *   node scripts/tests/bdd/check-app17-glyphs.cjs --batch=data/grade3-body.js
 *   node scripts/tests/bdd/check-app17-glyphs.cjs --all
 *     指定学年・未配線バッチまたは全収録字に対して厳格ゲートを実行する
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const MORPH = require(path.join(APP_DIR, 'morph.js'));
const DATA = require(path.join(APP_DIR, 'kanji-data.js'));

// 2次ベジェ曲線上の点をサンプリングする
function sampleQuad(x0, y0, cx, cy, x1, y1, steps = 16) {
  const pts = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    pts.push([
      mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
      mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
    ]);
  }
  return pts;
}

// 3次ベジェ曲線上の点をサンプリングする
function sampleCubic(x0, y0, c1x, c1y, c2x, c2y, x1, y1, steps = 16) {
  const pts = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    pts.push([
      mt * mt * mt * x0 + 3 * mt * mt * t * c1x + 3 * mt * t * t * c2x + t * t * t * x1,
      mt * mt * mt * y0 + 3 * mt * mt * t * c1y + 3 * mt * t * t * c2y + t * t * t * y1,
    ]);
  }
  return pts;
}

// SVG 円弧コマンド (A/a) を W3C SVG 1.1 F.6.5 / F.6.6 に従い点列へ変換する
function sampleArc(x1, y1, rxIn, ryIn, phiDeg, largeArcFlag, sweepFlag, x2, y2, steps = 20) {
  let rx = Math.abs(rxIn);
  let ry = Math.abs(ryIn);
  if (rx < 1e-6 || ry < 1e-6 || (Math.abs(x1 - x2) < 1e-6 && Math.abs(y1 - y2) < 1e-6)) {
    return [[x2, y2]];
  }
  const phi = (phiDeg * Math.PI) / 180;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);

  const dx2 = (x1 - x2) / 2;
  const dy2 = (y1 - y2) / 2;
  const x1p = cosPhi * dx2 + sinPhi * dy2;
  const y1p = -sinPhi * dx2 + cosPhi * dy2;

  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    const s = Math.sqrt(lambda);
    rx *= s;
    ry *= s;
  }

  const rx2 = rx * rx;
  const ry2 = ry * ry;
  const x1p2 = x1p * x1p;
  const y1p2 = y1p * y1p;

  const num = Math.max(0, rx2 * ry2 - rx2 * y1p2 - ry2 * x1p2);
  const den = rx2 * y1p2 + ry2 * x1p2;
  const sign = Boolean(largeArcFlag) === Boolean(sweepFlag) ? -1 : 1;
  const coef = den > 1e-9 ? sign * Math.sqrt(num / den) : 0;

  const cxp = coef * ((rx * y1p) / ry);
  const cyp = coef * (-(ry * x1p) / rx);

  const cx = cosPhi * cxp - sinPhi * cyp + (x1 + x2) / 2;
  const cy = sinPhi * cxp + cosPhi * cyp + (y1 + y2) / 2;

  function vecAngle(ux, uy, vx, vy) {
    const dot = ux * vx + uy * vy;
    const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    if (len < 1e-9) return 0;
    const ang = Math.acos(Math.max(-1, Math.min(1, dot / len)));
    return ux * vy - uy * vx < 0 ? -ang : ang;
  }

  const ux = (x1p - cxp) / rx;
  const uy = (y1p - cyp) / ry;
  const vx = (-x1p - cxp) / rx;
  const vy = (-y1p - cyp) / ry;

  const theta1 = vecAngle(1, 0, ux, uy);
  let dTheta = vecAngle(ux, uy, vx, vy);
  if (!sweepFlag && dTheta > 0) dTheta -= 2 * Math.PI;
  if (sweepFlag && dTheta < 0) dTheta += 2 * Math.PI;

  const pts = [];
  for (let i = 1; i <= steps; i++) {
    const t = theta1 + (dTheta * i) / steps;
    const ct = Math.cos(t);
    const st = Math.sin(t);
    pts.push([
      cosPhi * rx * ct - sinPhi * ry * st + cx,
      sinPhi * rx * ct + cosPhi * ry * st + cy,
    ]);
  }
  return pts;
}

// SVG path の d 文字列を実曲線上のサンプル点列（サブパス単位）に分解する
function parseSvgPathSubpaths(d) {
  const tokens = String(d || '').match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) || [];
  const subpaths = [];
  let current = [];
  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let prevQ = null;
  let prevC = null;

  const nextNum = () => Number(tokens[i++]);
  const hasNum = () => i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i]);

  while (i < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[i])) {
      cmd = tokens[i++];
    }
    const isRel = cmd === cmd.toLowerCase();
    const upper = cmd.toUpperCase();

    if (upper === 'M') {
      let first = true;
      while (hasNum()) {
        const nx = nextNum() + (isRel ? cx : 0);
        const ny = nextNum() + (isRel ? cy : 0);
        cx = nx;
        cy = ny;
        if (first) {
          if (current.length > 0) subpaths.push(current);
          current = [[cx, cy]];
          sx = cx;
          sy = cy;
          first = false;
        } else {
          current.push([cx, cy]);
        }
      }
      prevQ = null;
      prevC = null;
    } else if (upper === 'L') {
      while (hasNum()) {
        cx = nextNum() + (isRel ? cx : 0);
        cy = nextNum() + (isRel ? cy : 0);
        current.push([cx, cy]);
      }
      prevQ = null;
      prevC = null;
    } else if (upper === 'H') {
      while (hasNum()) {
        cx = nextNum() + (isRel ? cx : 0);
        current.push([cx, cy]);
      }
      prevQ = null;
      prevC = null;
    } else if (upper === 'V') {
      while (hasNum()) {
        cy = nextNum() + (isRel ? cy : 0);
        current.push([cx, cy]);
      }
      prevQ = null;
      prevC = null;
    } else if (upper === 'Q') {
      while (hasNum()) {
        const qx = nextNum() + (isRel ? cx : 0);
        const qy = nextNum() + (isRel ? cy : 0);
        const ex = nextNum() + (isRel ? cx : 0);
        const ey = nextNum() + (isRel ? cy : 0);
        current.push(...sampleQuad(cx, cy, qx, qy, ex, ey));
        prevQ = [qx, qy];
        prevC = null;
        cx = ex;
        cy = ey;
      }
    } else if (upper === 'T') {
      while (hasNum()) {
        const qx = prevQ ? 2 * cx - prevQ[0] : cx;
        const qy = prevQ ? 2 * cy - prevQ[1] : cy;
        const ex = nextNum() + (isRel ? cx : 0);
        const ey = nextNum() + (isRel ? cy : 0);
        current.push(...sampleQuad(cx, cy, qx, qy, ex, ey));
        prevQ = [qx, qy];
        prevC = null;
        cx = ex;
        cy = ey;
      }
    } else if (upper === 'C') {
      while (hasNum()) {
        const c1x = nextNum() + (isRel ? cx : 0);
        const c1y = nextNum() + (isRel ? cy : 0);
        const c2x = nextNum() + (isRel ? cx : 0);
        const c2y = nextNum() + (isRel ? cy : 0);
        const ex = nextNum() + (isRel ? cx : 0);
        const ey = nextNum() + (isRel ? cy : 0);
        current.push(...sampleCubic(cx, cy, c1x, c1y, c2x, c2y, ex, ey));
        prevC = [c2x, c2y];
        prevQ = null;
        cx = ex;
        cy = ey;
      }
    } else if (upper === 'S') {
      while (hasNum()) {
        const c1x = prevC ? 2 * cx - prevC[0] : cx;
        const c1y = prevC ? 2 * cy - prevC[1] : cy;
        const c2x = nextNum() + (isRel ? cx : 0);
        const c2y = nextNum() + (isRel ? cy : 0);
        const ex = nextNum() + (isRel ? cx : 0);
        const ey = nextNum() + (isRel ? cy : 0);
        current.push(...sampleCubic(cx, cy, c1x, c1y, c2x, c2y, ex, ey));
        prevC = [c2x, c2y];
        prevQ = null;
        cx = ex;
        cy = ey;
      }
    } else if (upper === 'A') {
      while (hasNum()) {
        const rx = nextNum();
        const ry = nextNum();
        const rot = nextNum();
        const largeArc = nextNum();
        const sweep = nextNum();
        const ex = nextNum() + (isRel ? cx : 0);
        const ey = nextNum() + (isRel ? cy : 0);
        current.push(...sampleArc(cx, cy, rx, ry, rot, largeArc, sweep, ex, ey));
        cx = ex;
        cy = ey;
      }
      prevQ = null;
      prevC = null;
    } else if (upper === 'Z') {
      current.push([sx, sy]);
      cx = sx;
      cy = sy;
      prevQ = null;
      prevC = null;
    } else {
      i++;
    }
  }
  if (current.length > 0) subpaths.push(current);
  return subpaths;
}

function bboxOfPoints(pts) {
  if (!pts || pts.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    w: maxX - minX,
    h: maxY - minY,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

// 点と線分の最短距離を求める
function pointToSegmentDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy;
  if (len2 < 1e-9) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / len2));
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

function minDistToPolyline(cx, cy, pts) {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = pointToSegmentDist(cx, cy, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}

// 的と矢・串に通した玉・太陽内の横線・髪飾りや工具端の鋲など、目視監査で正当なモチーフ重なりと確認済みの文字
const ALLOW_CIRCLE_PIERCE_CHARS = new Set([
  '中', '串', '母', '田', '車', '東', '申', '玉', '白', '犬', '赤',
  '海', '魚', '鳥', '野', '何', '姉', '妹', '工', '国', '室', '知', '走', '買',
]);

// 1文字分の幾何・整合チェックを実行し { errors, warnings, metrics } を返す
function inspectKanjiItem(item) {
  const errors = [];
  const warnings = [];

  // 1. strokes (s0 および全段階) の収集と viewBox 枠内チェック (0..100, 許容誤差 0.8px)
  const VIEW_MIN = -0.8;
  const VIEW_MAX = 100.8;
  const s0Polylines = [];
  const allS0Pts = [];

  for (let idx = 0; idx < item.strokes.length; idx++) {
    const st = item.strokes[idx];
    const p0 = MORPH.interpolateStroke(st, 0).points;
    s0Polylines.push(p0);
    allS0Pts.push(...p0);

    const bb = bboxOfPoints(p0);
    if (bb && (bb.minX < VIEW_MIN || bb.maxX > VIEW_MAX || bb.minY < VIEW_MIN || bb.maxY > VIEW_MAX)) {
      errors.push(
        `stroke[${idx}](s0) が viewBox(0..100) 外へはみ出しています: [${bb.minX.toFixed(1)}, ${bb.minY.toFixed(1)} .. ${bb.maxX.toFixed(1)}, ${bb.maxY.toFixed(1)}]`
      );
    }
  }

  // 2. fills の必須チェック & viewBox 枠内チェック
  const fills = Array.isArray(item.fills) ? item.fills : [];
  if (fills.length === 0) {
    errors.push('背景の塗り (fills) が1つも定義されていません');
  }

  const allBgPts = [];
  const circleParts = [];

  for (let idx = 0; idx < fills.length; idx++) {
    const subpaths = parseSvgPathSubpaths(fills[idx].d);
    const flat = subpaths.flat();
    allBgPts.push(...flat);
    const bb = bboxOfPoints(flat);
    if (bb && (bb.minX < VIEW_MIN || bb.maxX > VIEW_MAX || bb.minY < VIEW_MIN || bb.maxY > VIEW_MAX)) {
      errors.push(
        `fills[${idx}] が viewBox(0..100) 外へはみ出しています: [${bb.minX.toFixed(1)}, ${bb.minY.toFixed(1)} .. ${bb.maxX.toFixed(1)}, ${bb.maxY.toFixed(1)}]`
      );
    }
    for (const sp of subpaths) {
      maybeCollectCirclePart(`fills[${idx}]`, sp, circleParts);
    }
  }

  // 3. auxStrokes の viewBox 枠内チェック & 円形パーツ収集
  const auxList = Array.isArray(item.auxStrokes) ? item.auxStrokes : [];
  for (let idx = 0; idx < auxList.length; idx++) {
    const pts = Array.isArray(auxList[idx].points) ? auxList[idx].points : [];
    allBgPts.push(...pts);
    const bb = bboxOfPoints(pts);
    if (bb && (bb.minX < VIEW_MIN || bb.maxX > VIEW_MAX || bb.minY < VIEW_MIN || bb.maxY > VIEW_MAX)) {
      errors.push(
        `auxStrokes[${idx}] が viewBox(0..100) 外へはみ出しています: [${bb.minX.toFixed(1)}, ${bb.minY.toFixed(1)} .. ${bb.maxX.toFixed(1)}, ${bb.maxY.toFixed(1)}]`
      );
    }
    maybeCollectCirclePart(`auxStrokes[${idx}]`, pts, circleParts);
  }

  // 4. 小円パーツ（目玉・太陽・頭円・飾り玉など）への無関係な主線貫通チェック
  if (!ALLOW_CIRCLE_PIERCE_CHARS.has(item.char)) {
    for (const cp of circleParts) {
      for (let sIdx = 0; sIdx < s0Polylines.length; sIdx++) {
        const poly = s0Polylines[sIdx];
        const minD = minDistToPolyline(cp.cx, cp.cy, poly);
        const startD = Math.hypot(poly[0][0] - cp.cx, poly[0][1] - cp.cy);
        const endD = Math.hypot(poly[poly.length - 1][0] - cp.cx, poly[poly.length - 1][1] - cp.cy);

        if (cp.r <= 4.8) {
          // 目玉など極小円: 始終点とも小円から離れた長ストロークが内部を串刺しに通過したらエラー
          // （腕の先端の手のひら丸や、小円自体を表す短い点画は端点が近いため除外される）
          const bothEndsOutsideSmall = startD > cp.r * 2.4 && endD > cp.r * 2.4;
          if (bothEndsOutsideSmall && minD < cp.r * 0.85) {
            errors.push(
              `小円パーツ ${cp.label} (中心 ${cp.cx.toFixed(1)},${cp.cy.toFixed(1)} r=${cp.r.toFixed(1)}) を stroke[${sIdx}] が貫通しています (最短距離 ${minD.toFixed(1)}px)`
            );
          }
        } else if (cp.r <= 21.0) {
          // 太陽円・頭円・顔円: 両端とも円の外側へ大きく抜けている長ストロークが円の中心深部を横切る場合
          const bothEndsOutside = startD > cp.r * 1.35 && endD > cp.r * 1.35;
          if (bothEndsOutside && minD < cp.r * 0.55) {
            errors.push(
              `円パーツ ${cp.label} (中心 ${cp.cx.toFixed(1)},${cp.cy.toFixed(1)} r=${cp.r.toFixed(1)}) の内部を stroke[${sIdx}] が横断・貫通しています (最短距離 ${minD.toFixed(1)}px)`
            );
          }
        }
      }
    }
  }

  // 5. スケール乖離・端ベタ張り付きの診断メトリクス（audit 用警告 & 極端な置き去りエラー）
  const s0BB = bboxOfPoints(allS0Pts);
  const bgBB = bboxOfPoints(allBgPts);
  let scaleRatioMax = 1;
  let centerOffset = 0;
  if (s0BB && bgBB && bgBB.w > 2 && bgBB.h > 2) {
    scaleRatioMax = Math.max(s0BB.w / bgBB.w, s0BB.h / bgBB.h);
    centerOffset = Math.hypot(s0BB.cx - bgBB.cx, s0BB.cy - bgBB.cy);
    // 背景が小領域に縮こまったまま s0 だけが画面全体(幅・高さ85以上)に膨張している極端ケース
    if (scaleRatioMax >= 2.8 && Math.max(s0BB.w, s0BB.h) >= 84 && Math.max(bgBB.w, bgBB.h) <= 40) {
      errors.push(
        `背景(fills/aux)が小サイズ(${bgBB.w.toFixed(0)}x${bgBB.h.toFixed(0)})のまま s0(${s0BB.w.toFixed(0)}x${s0BB.h.toFixed(0)}) だけが拡大されています (比 ${scaleRatioMax.toFixed(2)})`
      );
    } else if (scaleRatioMax >= 1.45 || centerOffset >= 12) {
      warnings.push(
        `s0 と背景の bbox 差が大きめです (比=${scaleRatioMax.toFixed(2)}, 重心差=${centerOffset.toFixed(1)}) — 部分塗りでなければ要目視`
      );
    }
  }

  return {
    char: item.char,
    grade: item.grade,
    errors,
    warnings,
    metrics: { scaleRatioMax, centerOffset, s0BB, bgBB },
  };
}

function maybeCollectCirclePart(label, pts, out) {
  if (!pts || pts.length < 8) return;
  const closeDist = Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]);
  if (closeDist > 3.2) return;
  const bb = bboxOfPoints(pts);
  if (!bb || bb.w < 2.8 || bb.h < 2.8 || bb.w > 43 || bb.h > 43) return;
  const aspect = bb.w / bb.h;
  if (aspect < 0.72 || aspect > 1.38) return;

  // 各点が中心からほぼ一定距離（円/楕円周上）にあるか確認する
  const rx = bb.w / 2;
  const ry = bb.h / 2;
  let radialErrSum = 0;
  for (const [x, y] of pts) {
    const normR = Math.hypot((x - bb.cx) / rx, (y - bb.cy) / ry);
    radialErrSum += Math.abs(normR - 1);
  }
  const meanRadialErr = radialErrSum / pts.length;
  if (meanRadialErr <= 0.16) {
    out.push({
      label,
      cx: bb.cx,
      cy: bb.cy,
      r: (rx + ry) / 2,
    });
  }
}

function main() {
  const args = process.argv.slice(2);
  const isAudit = args.includes('--audit');
  const isAll = args.includes('--all');
  const charsArg = args.find((a) => a.startsWith('--chars='));
  const gradeArg = args.find((a) => a.startsWith('--grade='));
  const batchArg = args.find((a) => a.startsWith('--batch='));

  let targets = DATA.items;
  if (batchArg) {
    const rel = batchArg.slice('--batch='.length).trim();
    const sandbox = { window: {} };
    sandbox.globalThis = sandbox.window;
    sandbox.self = sandbox.window;
    vm.createContext(sandbox);
    const preScripts = [
      'data/core.js',
      'data/primitives.js',
      'data/grade1-nature.js',
      'data/grade1-living.js',
      'data/grade1-numbers.js',
      'data/grade1-life.js',
      'data/grade2.js',
      'data/grade2-nature.js',
      'data/grade2-living.js',
      'data/grade2-body.js',
      'data/grade2-life.js',
      'data/grade2-motion.js',
      'data/grade2-state.js',
      'data/kvg-grade3.js',
    ];
    for (const p of preScripts) {
      vm.runInContext(fs.readFileSync(path.join(APP_DIR, p), 'utf8'), sandbox, { filename: p });
    }
    const before = new Set(sandbox.window.KanjiOriginCore.finalize().items.map((it) => it.char));
    vm.runInContext(fs.readFileSync(path.join(APP_DIR, rel), 'utf8'), sandbox, { filename: rel });
    targets = sandbox.window.KanjiOriginCore.finalize().items.filter((it) => !before.has(it.char));
    if (targets.length === 0) {
      console.error(`バッチ ${rel} から新規追加された漢字が見つかりません`);
      process.exit(1);
    }
  } else if (charsArg) {
    const wanted = charsArg
      .slice('--chars='.length)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const map = new Map(DATA.items.map((it) => [it.char, it]));
    const missing = wanted.filter((ch) => !map.has(ch));
    if (missing.length > 0) {
      console.error(`未収録の指定漢字があります: ${missing.join(', ')}`);
      process.exit(1);
    }
    targets = wanted.map((ch) => map.get(ch));
  } else if (gradeArg) {
    const g = Number(gradeArg.slice('--grade='.length));
    targets = DATA.items.filter((it) => it.grade === g);
  } else if (!isAudit && !isAll) {
    console.error('引数を指定してください: --audit | --all | --grade=1|2|3 | --batch=data/xxx.js | --chars=字1,字2,...');
    process.exit(1);
  }

  const results = targets.map(inspectKanjiItem);
  const failed = results.filter((r) => r.errors.length > 0);
  const warned = results.filter((r) => r.errors.length === 0 && r.warnings.length > 0);

  if (isAudit) {
    console.log(`=== app17 幾何・整合監査 (${targets.length}字) ===`);
    console.log(`ERROR該当: ${failed.length}字 / WARNのみ: ${warned.length}字 / CLEAN: ${results.length - failed.length - warned.length}字`);
    for (const r of failed) {
      console.log(`[ERROR] 小${r.grade}「${r.char}」: ${r.errors.join(' | ')}`);
    }
    for (const r of warned) {
      console.log(`[WARN]  小${r.grade}「${r.char}」: ${r.warnings.join(' | ')}`);
    }
    return;
  }

  if (failed.length > 0) {
    console.error(`幾何・背景整合ゲート失敗 (${failed.length}/${targets.length}字):`);
    for (const r of failed) {
      for (const e of r.errors) {
        console.error(`  - 小${r.grade}「${r.char}」: ${e}`);
      }
    }
    process.exit(1);
  }

  console.log(`OK: 幾何・背景整合ゲート通過 (${targets.length}字すべて合格)`);
}

if (require.main === module) {
  main();
}

module.exports = {
  inspectKanjiItem,
  parseSvgPathSubpaths,
};
