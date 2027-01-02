#!/usr/bin/env node
'use strict';

/**
 * app17 v2 形声文字 赤（意符）・青（音符）分離解析 + phono-splits.js 生成スクリプト
 *
 * 使い方:
 *   node scripts/app17/analyze-phono-splits.cjs                 # 解析して site/app17/v2/phono-splits.js を生成
 *   node scripts/app17/analyze-phono-splits.cjs --dry           # 生成せず結果だけ表示
 *   node scripts/app17/analyze-phono-splits.cjs --grades=1,2,3  # 対象学年を限定（既定 1,2,3）
 *   node scripts/app17/analyze-phono-splits.cjs --report=out.txt
 *   node scripts/app17/analyze-phono-splits.cjs --out=path/to/phono-splits.js
 *
 * - 小1〜小3（将来は小4〜小6も --grades 拡張で対応可）の形声文字のうち、統一全体経路（isPhono=false）かつ
 *   単一 SVG 古文字の時代について、SVG パスの実座標（全パスコマンド展開＋group transform 適用）から
 *   インクを横切らないクリーンな分割（lr / tb / rect / paths）を厳格基準で判定する。
 * - 境界が融合して綺麗に切れない時代は出力しない（エンジン側で ink フォールバック）。
 * - compositeRoles には自動照合で漏れる複合パーツ（数・語・姉・様・想・深 等）の明示定義と、
 *   複合パーツ古文字を持つ形声文字の役割マップを含める。
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..', '..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const INDEX_HTML = path.join(APP_DIR, 'index.html');
const OUT_DEFAULT = path.join(APP_DIR, 'v2', 'phono-splits.js');
const SCRIPT_RE = /<script\s+src="\.\/((?:data\/[^"]+|kanji-data|morph|v2\/[^"]+)\.js)"><\/script>/g;

// ---------------------------------------------------------------------------
// 0. app17 全体を VM に読み込む（check-v2.cjs と同じ方式）
// ---------------------------------------------------------------------------

function loadApp17Vm() {
  const indexHtml = fs.readFileSync(INDEX_HTML, 'utf8');
  const matched = [];
  let m;
  while ((m = SCRIPT_RE.exec(indexHtml)) !== null) matched.push(m[1]);
  SCRIPT_RE.lastIndex = 0;
  const ctx = {
    window: { matchMedia: () => ({ matches: false }) },
    console,
    Math,
    Number,
    String,
    Array,
    Object,
    JSON,
    Set,
    Map,
    RegExp,
    parseFloat,
    parseInt,
    isNaN,
    isFinite
  };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const rel of matched) {
    // 生成対象の phono-splits.js がまだ無い / 古い場合でも解析は成立させる
    const code = fs.readFileSync(path.join(APP_DIR, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  return ctx.window;
}

// ---------------------------------------------------------------------------
// 1. SVG パス幾何（transform + 全コマンド展開 + サブパス分割）
// ---------------------------------------------------------------------------

function mulM(a, b) {
  return [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5]
  ];
}

function applyM(m, x, y) {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

function parseTransformList(str) {
  let m = [1, 0, 0, 1, 0, 0];
  if (!str) return m;
  const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
  let mm;
  while ((mm = re.exec(str)) !== null) {
    const name = mm[1];
    const args = mm[2].trim().split(/[\s,]+/).map(Number).filter((v) => Number.isFinite(v));
    let t = null;
    if (name === 'matrix' && args.length === 6) t = args;
    else if (name === 'translate') t = [1, 0, 0, 1, args[0] || 0, args[1] || 0];
    else if (name === 'scale') {
      const sx = args[0] === undefined ? 1 : args[0];
      const sy = args[1] === undefined ? sx : args[1];
      t = [sx, 0, 0, sy, 0, 0];
    } else if (name === 'rotate') {
      const a = ((args[0] || 0) * Math.PI) / 180;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      if (args.length >= 3) {
        const cx = args[1];
        const cy = args[2];
        t = [cos, sin, -sin, cos, cx - cos * cx + sin * cy, cy - sin * cx - cos * cy];
      } else {
        t = [cos, sin, -sin, cos, 0, 0];
      }
    } else if (name === 'skewX') t = [1, 0, Math.tan(((args[0] || 0) * Math.PI) / 180), 1, 0, 0];
    else if (name === 'skewY') t = [1, Math.tan(((args[0] || 0) * Math.PI) / 180), 0, 1, 0, 0];
    if (t) m = mulM(m, t);
  }
  return m;
}

const ARG_COUNTS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

function arcPoints(x1, y1, rx, ry, phiDeg, largeArc, sweep, x2, y2) {
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const pts = [];
  if (rx < 1e-9 || ry < 1e-9) {
    pts.push([x2, y2]);
    return pts;
  }
  const phi = (phiDeg * Math.PI) / 180;
  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const x1p = cosP * dx + sinP * dy;
  const y1p = -sinP * dx + cosP * dy;
  const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lam > 1) {
    const s = Math.sqrt(lam);
    rx *= s;
    ry *= s;
  }
  const sign = (largeArc ? 1 : 0) === (sweep ? 1 : 0) ? -1 : 1;
  let num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  if (num < 0) num = 0;
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  const coef = den > 0 ? sign * Math.sqrt(num / den) : 0;
  const cxp = coef * ((rx * y1p) / ry);
  const cyp = coef * (-(ry * x1p) / rx);
  const cx = cosP * cxp - sinP * cyp + (x1 + x2) / 2;
  const cy = sinP * cxp + cosP * cyp + (y1 + y2) / 2;
  function ang(ux, uy, vx, vy) {
    const dot = ux * vx + uy * vy;
    const len = Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy)) || 1;
    let a = Math.acos(Math.max(-1, Math.min(1, dot / len)));
    if (ux * vy - uy * vx < 0) a = -a;
    return a;
  }
  const ux = (x1p - cxp) / rx;
  const uy = (y1p - cyp) / ry;
  const vx = (-x1p - cxp) / rx;
  const vy = (-y1p - cyp) / ry;
  const theta1 = ang(1, 0, ux, uy);
  let dTheta = ang(ux, uy, vx, vy);
  if (!sweep && dTheta > 0) dTheta -= 2 * Math.PI;
  if (sweep && dTheta < 0) dTheta += 2 * Math.PI;
  const steps = Math.max(6, Math.ceil(Math.abs(dTheta) / 0.2));
  for (let s = 1; s <= steps; s++) {
    const a = theta1 + (dTheta * s) / steps;
    const px = cosP * rx * Math.cos(a) - sinP * ry * Math.sin(a) + cx;
    const py = sinP * rx * Math.cos(a) + cosP * ry * Math.sin(a) + cy;
    pts.push([px, py]);
  }
  return pts;
}

function parsePathSubpaths(d) {
  const toks = String(d).match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [];
  const subs = [];
  let sub = null;
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let i = 0;
  let cmd = null;
  let prevCtrl = null;
  let prevCmd = '';
  function newSub(x, y) {
    sub = { pts: [[x, y]] };
    subs.push(sub);
  }
  function push(x, y) {
    if (!sub) newSub(cx, cy);
    sub.pts.push([x, y]);
  }
  while (i < toks.length) {
    const t = toks[i];
    if (/^[a-zA-Z]$/.test(t)) {
      cmd = t;
      i++;
    } else {
      if (!cmd) break;
      if (cmd === 'M') cmd = 'L';
      else if (cmd === 'm') cmd = 'l';
    }
    const C = cmd;
    const up = C.toUpperCase();
    const rel = C !== up;
    if (up === 'Z') {
      cx = sx;
      cy = sy;
      prevCtrl = null;
      prevCmd = up;
      continue;
    }
    const need = ARG_COUNTS[up];
    if (need === undefined) break;
    if (i + need > toks.length) break;
    const a = toks.slice(i, i + need).map(Number);
    i += need;
    if (up === 'M') {
      let x = a[0];
      let y = a[1];
      if (rel) {
        x += cx;
        y += cy;
      }
      cx = x;
      cy = y;
      sx = x;
      sy = y;
      newSub(x, y);
      prevCtrl = null;
    } else if (up === 'L') {
      let x = a[0];
      let y = a[1];
      if (rel) {
        x += cx;
        y += cy;
      }
      for (let s = 1; s <= 3; s++) push(cx + ((x - cx) * s) / 3, cy + ((y - cy) * s) / 3);
      cx = x;
      cy = y;
      prevCtrl = null;
    } else if (up === 'H') {
      let x = a[0];
      if (rel) x += cx;
      for (let s = 1; s <= 3; s++) push(cx + ((x - cx) * s) / 3, cy);
      cx = x;
      prevCtrl = null;
    } else if (up === 'V') {
      let y = a[0];
      if (rel) y += cy;
      for (let s = 1; s <= 3; s++) push(cx, cy + ((y - cy) * s) / 3);
      cy = y;
      prevCtrl = null;
    } else if (up === 'C' || up === 'S') {
      let x1, y1, x2, y2, x, y;
      if (up === 'C') {
        x1 = a[0];
        y1 = a[1];
        x2 = a[2];
        y2 = a[3];
        x = a[4];
        y = a[5];
        if (rel) {
          x1 += cx;
          y1 += cy;
          x2 += cx;
          y2 += cy;
          x += cx;
          y += cy;
        }
      } else {
        const cont = (prevCmd === 'C' || prevCmd === 'S') && prevCtrl;
        x1 = cont ? 2 * cx - prevCtrl[0] : cx;
        y1 = cont ? 2 * cy - prevCtrl[1] : cy;
        x2 = a[0];
        y2 = a[1];
        x = a[2];
        y = a[3];
        if (rel) {
          x2 += cx;
          y2 += cy;
          x += cx;
          y += cy;
        }
      }
      const N = 18;
      for (let s = 1; s <= N; s++) {
        const u = s / N;
        const v = 1 - u;
        const px = v * v * v * cx + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x;
        const py = v * v * v * cy + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y;
        push(px, py);
      }
      prevCtrl = [x2, y2];
      cx = x;
      cy = y;
    } else if (up === 'Q' || up === 'T') {
      let x1, y1, x, y;
      if (up === 'Q') {
        x1 = a[0];
        y1 = a[1];
        x = a[2];
        y = a[3];
        if (rel) {
          x1 += cx;
          y1 += cy;
          x += cx;
          y += cy;
        }
      } else {
        const cont = (prevCmd === 'Q' || prevCmd === 'T') && prevCtrl;
        x1 = cont ? 2 * cx - prevCtrl[0] : cx;
        y1 = cont ? 2 * cy - prevCtrl[1] : cy;
        x = a[0];
        y = a[1];
        if (rel) {
          x += cx;
          y += cy;
        }
      }
      const N = 14;
      for (let s = 1; s <= N; s++) {
        const u = s / N;
        const v = 1 - u;
        const px = v * v * cx + 2 * v * u * x1 + u * u * x;
        const py = v * v * cy + 2 * v * u * y1 + u * u * y;
        push(px, py);
      }
      prevCtrl = [x1, y1];
      cx = x;
      cy = y;
    } else if (up === 'A') {
      let x = a[5];
      let y = a[6];
      if (rel) {
        x += cx;
        y += cy;
      }
      const pts = arcPoints(cx, cy, a[0], a[1], a[2], a[3] ? 1 : 0, a[4] ? 1 : 0, x, y);
      for (const p of pts) push(p[0], p[1]);
      cx = x;
      cy = y;
      prevCtrl = null;
    }
    prevCmd = up;
  }
  return subs.filter((s) => s.pts.length > 1);
}

function bboxOfPoints(pts) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

function parseMarkupPaths(markup) {
  const paths = [];
  const stack = [[1, 0, 0, 1, 0, 0]];
  const re = /<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g;
  let mm;
  while ((mm = re.exec(markup)) !== null) {
    const closing = mm[1] === '/';
    const tag = mm[2].toLowerCase();
    const attrs = mm[3];
    const selfClose = mm[4] === '/';
    if (tag === 'g' || tag === 'svg' || tag === 'symbol') {
      if (closing) {
        if (stack.length > 1) stack.pop();
        continue;
      }
      let m = [1, 0, 0, 1, 0, 0];
      const tm = /transform\s*=\s*"([^"]*)"/.exec(attrs);
      if (tm) m = parseTransformList(tm[1]);
      const cur = mulM(stack[stack.length - 1], m);
      if (!selfClose) stack.push(cur);
      continue;
    }
    if (tag === 'path' && !closing) {
      const dm = /\sd\s*=\s*"([^"]*)"/.exec(attrs);
      if (!dm) continue;
      const tm = /transform\s*=\s*"([^"]*)"/.exec(attrs);
      let m = stack[stack.length - 1];
      if (tm) m = mulM(m, parseTransformList(tm[1]));
      const raw = parsePathSubpaths(dm[1]);
      const subs = raw
        .map((s) => {
          const pts = s.pts.map((p) => applyM(m, p[0], p[1]));
          return { pts, bbox: bboxOfPoints(pts) };
        })
        .filter((s) => Number.isFinite(s.bbox.minX));
      if (!subs.length) continue;
      const all = [];
      for (const s of subs) for (const p of s.pts) all.push(p);
      paths.push({ index: paths.length, subpaths: subs, bbox: bboxOfPoints(all) });
    }
  }
  return paths;
}

// ---------------------------------------------------------------------------
// 2. クリップ線（インクを横切らない空白バンド）解析
// ---------------------------------------------------------------------------

function collectEdges(paths) {
  const edges = [];
  for (const p of paths) {
    for (const s of p.subpaths) {
      const pts = s.pts;
      for (let i = 1; i < pts.length; i++) {
        edges.push([pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]]);
      }
    }
  }
  return edges;
}

function axisBlocked(edges, axis, count, lo, hi, step) {
  const n = Math.ceil((hi - lo) / step) + 1;
  const diff = new Float64Array(n + 1);
  const idx = axis === 'x' ? 0 : 1;
  for (const e of edges) {
    const a = e[idx];
    const b = e[idx + 2];
    let mn = Math.min(a, b);
    let mx = Math.max(a, b);
    if (mx - mn < 1e-9) mx = mn + 1e-6;
    const i0 = Math.max(0, Math.floor((mn - lo) / step));
    const i1 = Math.min(n - 1, Math.ceil((mx - lo) / step));
    if (i1 < 0 || i0 > n - 1) continue;
    diff[i0] += 1;
    diff[i1 + 1] -= 1;
  }
  const blocked = new Uint8Array(n);
  let cur = 0;
  for (let i = 0; i < n; i++) {
    cur += diff[i];
    blocked[i] = cur > 0 ? 1 : 0;
  }
  return { blocked, lo, hi, step, n };
}

function findFreeBands(info, minWidth) {
  const { blocked, lo, step, n } = info;
  const bands = [];
  let start = -1;
  for (let i = 0; i < n; i++) {
    if (!blocked[i]) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      const w = (i - start) * step;
      if (w >= minWidth - 1e-9) bands.push({ lo: lo + start * step, hi: lo + i * step, w });
      start = -1;
    }
  }
  if (start >= 0) {
    const w = (n - start) * step;
    if (w >= minWidth - 1e-9) bands.push({ lo: lo + start * step, hi: lo + n * step, w });
  }
  return bands;
}

function rectIntersectsEdges(edges, x0, y0, x1, y1) {
  for (const e of edges) {
    const ax = e[0];
    const ay = e[1];
    const bx = e[2];
    const by = e[3];
    if (Math.max(ax, bx) <= x0 || Math.min(ax, bx) >= x1 || Math.max(ay, by) <= y0 || Math.min(ay, by) >= y1) continue;
    let t0 = 0;
    let t1 = 1;
    const dx = bx - ax;
    const dy = by - ay;
    const p = [-dx, dx, -dy, dy];
    const q = [ax - x0, x1 - ax, ay - y0, y1 - ay];
    let ok = true;
    for (let i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-12) {
        if (q[i] < 0) {
          ok = false;
          break;
        }
      } else {
        const r = q[i] / p[i];
        if (p[i] < 0) {
          if (r > t1) {
            ok = false;
            break;
          }
          if (r > t0) t0 = r;
        } else {
          if (r < t0) {
            ok = false;
            break;
          }
          if (r < t1) t1 = r;
        }
      }
    }
    if (ok && t1 - t0 > 1e-9) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// 3. 現代漢字ストロークから意符・音符の配置を推定
// ---------------------------------------------------------------------------

function strokesBBox(list) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const s of list) {
    for (const p of s.s2 || s.s1 || s.s0 || []) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
}

function modernLayout(v1Item) {
  if (!v1Item || !Array.isArray(v1Item.strokes)) return null;
  const sem = v1Item.strokes.filter((s) => s.role === 'semantic');
  const pho = v1Item.strokes.filter((s) => s.role === 'phonetic');
  if (!sem.length || !pho.length) return null;
  const sb = strokesBBox(sem);
  const pb = strokesBBox(pho);
  const all = strokesBBox(v1Item.strokes);
  const covers = (a, b) =>
    a.w >= 0.8 * b.w && a.h >= 0.8 * b.h &&
    a.minX <= b.minX + 1.5 && a.maxX >= b.maxX - 1.5 &&
    a.minY <= b.minY + 1.5 && a.maxY >= b.maxY - 1.5;
  let pos;
  if (covers(sb, all) && !covers(pb, all)) pos = 'outside';
  else if (covers(pb, all) && !covers(sb, all)) pos = 'inside';
  else {
    const dx = sb.cx - pb.cx;
    const dy = sb.cy - pb.cy;
    if (Math.abs(dx) >= Math.abs(dy)) pos = dx < 0 ? 'left' : 'right';
    else pos = dy < 0 ? 'top' : 'bottom';
  }
  let boundary = 0.5;
  if (pos === 'left') boundary = (sb.maxX + pb.minX) / 200;
  else if (pos === 'right') boundary = (pb.maxX + sb.minX) / 200;
  else if (pos === 'top') boundary = (sb.maxY + pb.minY) / 200;
  else if (pos === 'bottom') boundary = (pb.maxY + sb.minY) / 200;
  boundary = Math.max(0.15, Math.min(0.85, boundary));
  return { pos, boundary };
}

// ---------------------------------------------------------------------------
// 4. 単一 SVG 古文字の分割判定
// ---------------------------------------------------------------------------

function parseViewBox(vb) {
  const p = String(vb || '0 0 300 300').trim().split(/[\s,]+/).map(Number);
  if (p.length === 4 && p.every(Number.isFinite) && p[2] > 0 && p[3] > 0) {
    return { x: p[0], y: p[1], w: p[2], h: p[3] };
  }
  return { x: 0, y: 0, w: 300, h: 300 };
}

function round3(v) {
  return Math.round(v * 1000) / 1000;
}

function flattenSubpaths(paths) {
  const list = [];
  for (const p of paths) {
    for (const s of p.subpaths) list.push(s);
  }
  return list;
}

// サブパス（輪郭）の包含関係: 穴（カウンター）は外側輪郭のグループへ継承
function containmentParents(subs) {
  const n = subs.length;
  const parent = new Array(n).fill(-1);
  for (let i = 0; i < n; i++) {
    const a = subs[i].bbox;
    const areaA = a.w * a.h;
    let best = -1;
    let bestArea = Infinity;
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const b = subs[j].bbox;
      const areaB = b.w * b.h;
      if (areaB <= areaA) continue;
      if (b.minX <= a.minX + 0.5 && b.maxX >= a.maxX - 0.5 && b.minY <= a.minY + 0.5 && b.maxY >= a.maxY - 0.5) {
        if (areaB < bestArea) {
          bestArea = areaB;
          best = j;
        }
      }
    }
    parent[i] = best;
  }
  return parent;
}

function subCentroid(sub) {
  let sx = 0;
  let sy = 0;
  for (const p of sub.pts) {
    sx += p[0];
    sy += p[1];
  }
  return [sx / sub.pts.length, sy / sub.pts.length];
}

function groupBBox(subs, indices) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const i of indices) {
    const b = subs[i].bbox;
    if (b.minX < minX) minX = b.minX;
    if (b.minY < minY) minY = b.minY;
    if (b.maxX > maxX) maxX = b.maxX;
    if (b.maxY > maxY) maxY = b.maxY;
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

function axisOfPos(pos) {
  if (pos === 'left' || pos === 'right') return 'x';
  if (pos === 'top' || pos === 'bottom') return 'y';
  return null;
}

function semanticIsLow(pos) {
  return pos === 'left' || pos === 'top';
}

// --- A) 複数 <path> 要素のパス単位分割 ---
function tryPathElementSplit(paths, layout, vb) {
  if (paths.length < 2) return null;
  const axis = axisOfPos(layout.pos);
  if (!axis) return null;
  const dim = axis === 'x' ? vb.w : vb.h;
  const origin = axis === 'x' ? vb.x : vb.y;
  const boundaryAbs = origin + dim * layout.boundary;
  const wantLow = semanticIsLow(layout.pos);
  const semPaths = [];
  const phoPaths = [];
  for (let i = 0; i < paths.length; i++) {
    const b = paths[i].bbox;
    const lo = axis === 'x' ? b.minX : b.minY;
    const hi = axis === 'x' ? b.maxX : b.maxY;
    if (hi <= boundaryAbs) {
      (wantLow ? semPaths : phoPaths).push(i);
    } else if (lo >= boundaryAbs) {
      (wantLow ? phoPaths : semPaths).push(i);
    } else {
      return null;
    }
  }
  if (!semPaths.length || !phoPaths.length) return null;
  // flatten 後のサブパス index に変換
  const semSet = new Set(semPaths);
  const semantic = [];
  let flatIdx = 0;
  for (const p of paths) {
    for (let k = 0; k < p.subpaths.length; k++) {
      if (semSet.has(p.index)) semantic.push(flatIdx);
      flatIdx++;
    }
  }
  return { type: 'paths', semantic };
}

// --- B) クリップ線（空白バンド）分割 lr / tb ---
function tryClipSplit(paths, edges, layout, vb) {
  const pos = layout.pos;
  const axis = axisOfPos(pos);
  if (!axis) return null;
  const dim = axis === 'x' ? vb.w : vb.h;
  const origin = axis === 'x' ? vb.x : vb.y;
  const minGap = Math.max(3, 0.01 * dim);
  const info = axisBlocked(edges, axis, dim, origin, origin + dim, 0.25);
  const allBands = findFreeBands(info, minGap);
  const bands = allBands.filter(
    (b) => b.lo > origin + 0.05 * dim && b.hi < origin + 0.95 * dim
  );
  if (!bands.length) return null;
  const target = origin + dim * layout.boundary;
  let best = null;
  for (const b of bands) {
    const mid = (b.lo + b.hi) / 2;
    const dist = Math.abs(mid - target);
    if (!best || dist < best.dist) best = { band: b, mid, dist };
  }
  if (!best) return null;
  if (best.dist > 0.25 * dim) return null;
  // 両側に実インクがあること
  const idx = axis === 'x' ? 0 : 1;
  let loMin = Infinity;
  let loMax = -Infinity;
  let hiMin = Infinity;
  let hiMax = -Infinity;
  for (const e of edges) {
    const a = Math.min(e[idx], e[idx + 2]);
    const b = Math.max(e[idx], e[idx + 2]);
    if (b <= best.band.lo) {
      if (a < loMin) loMin = a;
      if (b > loMax) loMax = b;
    } else if (a >= best.band.hi) {
      if (a < hiMin) hiMin = a;
      if (b > hiMax) hiMax = b;
    }
  }
  if (!Number.isFinite(loMin) || !Number.isFinite(hiMin)) return null;
  if (loMax - loMin < 0.06 * dim || hiMax - hiMin < 0.06 * dim) return null;
  const cutNorm = round3((best.mid - origin) / dim);
  if (axis === 'x') {
    return { type: 'lr', x: cutNorm, semantic: layout.pos === 'left' ? 'left' : 'right' };
  }
  return { type: 'tb', y: cutNorm, semantic: layout.pos === 'top' ? 'top' : 'bottom' };
}

// --- C) 輪郭（サブパス）クラスタリングによる paths 分割 ---
function tryClusterSplit(paths, layout) {
  const pos = layout.pos;
  const axis = axisOfPos(pos);
  if (!axis) return null;
  const subs = flattenSubpaths(paths);
  if (subs.length < 2) return null;
  const parent = containmentParents(subs);
  const tops = [];
  for (let i = 0; i < subs.length; i++) if (parent[i] === -1) tops.push(i);
  if (tops.length < 2) return null;

  const all = groupBBox(subs, subs.map((_, i) => i));
  const allW = all.w;
  const allH = all.h;
  const dim = axis === 'x' ? allW : allH;
  if (!(dim > 0)) return null;
  // 全体を覆う1塊の輪郭がある場合は分割不能
  for (const i of tops) {
    const b = subs[i].bbox;
    if (b.w >= 0.85 * allW && b.h >= 0.85 * allH) return null;
  }

  const cen = tops
    .map((i) => ({ i, c: subCentroid(subs[i])[axis === 'x' ? 0 : 1] }))
    .sort((a, b) => a.c - b.c);
  let splitK = -1;
  let maxGap = -Infinity;
  for (let k = 1; k < cen.length; k++) {
    const g = cen[k].c - cen[k - 1].c;
    if (g > maxGap) {
      maxGap = g;
      splitK = k;
    }
  }
  if (maxGap < 0.15 * dim) return null;
  const lowTop = cen.slice(0, splitK).map((x) => x.i);
  const highTop = cen.slice(splitK).map((x) => x.i);
  const lowB = groupBBox(subs, lowTop);
  const highB = groupBBox(subs, highTop);
  if (lowB.w < 0.08 * allW || lowB.h < 0.08 * allH) return null;
  if (highB.w < 0.08 * allW || highB.h < 0.08 * allH) return null;
  const lowC = axis === 'x' ? (lowB.minX + lowB.maxX) / 2 : (lowB.minY + lowB.maxY) / 2;
  const highC = axis === 'x' ? (highB.minX + highB.maxX) / 2 : (highB.minY + highB.maxY) / 2;
  if (!(lowC < highC)) return null;

  const wantLow = semanticIsLow(pos);
  const lowSet = new Set(wantLow ? lowTop : highTop);
  const highSet = new Set(wantLow ? highTop : lowTop);
  // 穴（カウンター）は親のグループへ継承
  for (let i = 0; i < subs.length; i++) {
    if (parent[i] === -1) continue;
    let root = parent[i];
    while (parent[root] !== -1) root = parent[root];
    if (lowSet.has(root)) lowSet.add(i);
    else if (highSet.has(root)) highSet.add(i);
  }
  const semantic = [...lowSet].sort((a, b) => a - b);
  const phonetic = [...highSet].sort((a, b) => a - b);
  if (!semantic.length || !phonetic.length) return null;
  return { type: 'paths', semantic, _gap: maxGap };
}

// --- D) 内外（rect）分割: 囲み部首（意符=外側） ---
function tryRectSplit(paths, edges, layout, vb) {
  if (layout.pos !== 'outside' && layout.pos !== 'inside') return null;
  const subs = flattenSubpaths(paths);
  if (subs.length < 2) return null;
  const parent = containmentParents(subs);
  let outerIdx = -1;
  let bestArea = -1;
  for (let i = 0; i < subs.length; i++) {
    if (parent[i] !== -1) continue;
    const b = subs[i].bbox;
    const area = b.w * b.h;
    if (area > bestArea) {
      bestArea = area;
      outerIdx = i;
    }
  }
  if (outerIdx < 0) return null;
  const outer = subs[outerIdx].bbox;
  const all = groupBBox(subs, subs.map((_, i) => i));
  if (outer.w < 0.72 * all.w || outer.h < 0.72 * all.h) return null;
  const inner = [];
  for (let i = 0; i < subs.length; i++) {
    if (i === outerIdx) continue;
    const b = subs[i].bbox;
    if (
      b.minX > outer.minX + 0.12 * vb.w && b.maxX < outer.maxX - 0.12 * vb.w &&
      b.minY > outer.minY + 0.12 * vb.h && b.maxY < outer.maxY - 0.12 * vb.h
    ) inner.push(i);
  }
  if (!inner.length) return null;
  const innerB = groupBBox(subs, inner);
  const pad = Math.max(2, 0.02 * vb.w);
  const x0 = Math.max(vb.x + 1, innerB.minX - pad);
  const y0 = Math.max(vb.y + 1, innerB.minY - pad);
  const x1 = Math.min(vb.x + vb.w - 1, innerB.maxX + pad);
  const y1 = Math.min(vb.y + vb.h - 1, innerB.maxY + pad);
  if (!(x1 - x0 > 0.08 * vb.w && y1 - y0 > 0.08 * vb.h)) return null;
  // 内側矩形の内側に外側（囲み）輪郭の点が入っていないこと
  const innerSet = new Set(inner);
  for (let i = 0; i < subs.length; i++) {
    if (innerSet.has(i)) continue;
    const s = subs[i];
    const se = [];
    for (let k = 1; k < s.pts.length; k++) {
      se.push([s.pts[k - 1][0], s.pts[k - 1][1], s.pts[k][0], s.pts[k][1]]);
    }
    if (rectIntersectsEdges(se, x0, y0, x1, y1)) return null;
  }
  const rect = {
    x: round3((x0 - vb.x) / vb.w),
    y: round3((y0 - vb.y) / vb.h),
    w: round3((x1 - x0) / vb.w),
    h: round3((y1 - y0) / vb.h)
  };
  if (rect.w <= 0.05 || rect.h <= 0.05) return null;
  // 意符が外側（outside）なら semantic='outside'、意符が内側（inside）なら 'inside'
  const semanticSide = layout.pos === 'outside' ? 'outside' : 'inside';
  return { type: 'rect', rect, semantic: semanticSide };
}

function decideSplit(markup, viewBoxStr, layout) {
  const vb = parseViewBox(viewBoxStr);
  const paths = parseMarkupPaths(markup);
  if (!paths.length) return null;
  const edges = collectEdges(paths);
  const pathEl = tryPathElementSplit(paths, layout, vb);
  if (pathEl) return pathEl;
  const clip = tryClipSplit(paths, edges, layout, vb);
  if (clip) return clip;
  const cluster = tryClusterSplit(paths, layout);
  if (cluster) {
    const out = { type: 'paths', semantic: cluster.semantic };
    return out;
  }
  const rect = tryRectSplit(paths, edges, layout, vb);
  if (rect) return rect;
  return null;
}

// ---------------------------------------------------------------------------
// 5. compositeRoles（複合パーツの役割）
// ---------------------------------------------------------------------------

// 自動照合で漏れる・将来の複合パーツ用の明示定義
// 目視検品（visual_verify）で線が不自然に分断・混色することが確認できた時代は無理に分割せず ink に戻す
const SKIP_SPLITS = {
  // 甲骨文: 晶（星の円）と生の配置が現代字の意符（日）配置と一致せず、意符/音符が逆転するため
  星: ['oracle'],
  // 辶（意符）が複数の輪郭に分かれ、袁（音符）の一部が混色するため
  遠: ['oracle', 'seal'],
  // 辶（意符）の下部が音符側へ分離されるため
  週: ['bigseal'],
  // 小3（目視検品 2026-12-22 追記）------------------------------------------------
  // 甲骨文（溫）: 沐浴の象形で、水（意符）と昷（音符）の配置が現代字と一致しない
  温: ['oracle'],
  // 甲骨文: 力（意符）と重（音符）の左右が現代字と逆転
  動: ['oracle'],
  // 小篆: 舟（音符）側が意符色に混色する
  勝: ['seal'],
  // 金文: 水（意符）と堇（音符）の左右が現代字と逆転
  漢: ['bronze'],
  // 金文: 其（音符）と月/日（意符）が現代字と一致せず分離混色
  期: ['bronze'],
  // 金文: 广（意符）と廷（音符）の輪郭が混在
  庭: ['bronze'],
  // 甲骨文: 示（意符）と畐（音符）の左右が逆転
  福: ['oracle'],
  // 甲骨文（禮）: 豊（一連の器）の一部の細片だけが音符側へ分離され不自然
  礼: ['oracle'],
  // 小4（目視検品 2026-12-22 追記）------------------------------------------------
  // 金文・小篆: 與（音符）の舁（両手）が手（意符）側へ混色するため
  挙: ['bronze', 'seal'],
  // 小篆: 化（音符）の亻が貝（意符）側へ混色するため
  貨: ['seal'],
  // 小篆（鹽）: 現代字の意符「土」が古代字形（鹽）に存在せず、番号付けが不適切
  塩: ['seal'],
  // 金文・小篆: 昭（音符）の口・日が灬（意符）側へ混色するため
  照: ['bronze', 'seal'],
  // 小6（目視検品 2026-12-22 追記）------------------------------------------------
  // 甲骨文（鄉）: 邑（阝）が無い象形で、右側の人物画が意符色になるため
  郷: ['oracle'],
  // 小篆（將）: 月/夕（音符・主画）が寸（意符）側へ混色するため
  将: ['seal'],
  // 小篆: 烝（音符）の一部が艹（意符）側へ混色するため
  蒸: ['seal'],
  // 小5（目視検品 2026-12-22 追記）------------------------------------------------
  // 甲骨文・小篆: 行（意符）の左右2辺のうち片側が音符側へ混色するため
  衛: ['oracle', 'seal'],
  // 金文: 言（意符）の本体が音符側へ混色するため
  識: ['bronze'],
  // 金文・小篆: 余（音符）の一部が口（意符）側へ混色するため
  舎: ['bronze', 'seal'],
  // 金文: 尚（音符）の本体が巾（意符）側へ混色するため
  常: ['bronze'],
  // 金文・小篆: 尚（音符）の一部が土（意符）側へ混色するため
  堂: ['bronze', 'seal'],
  // 金文: 尚（音符）の本体が貝（意符）側へ混色するため
  賞: ['bronze'],
  // 甲骨文: 亻（意符）と器（音符）の左右が逆転するため
  備: ['oracle'],
  // 甲骨文: 水（意符）の本体が音符側へ混色するため
  河: ['oracle'],
  // 小篆: 道（音符）の本体が寸（意符）側へ混色するため
  導: ['seal'],
  // 小篆: 隹（音符の一部）が衣（意符）側へ混色するため
  雑: ['seal']
};

// 自動分割（lr / tb / paths）では境界の隙間不足等で一部ストロークが誤分類される時代の明示オーバーライド
const EXPLICIT_ERA_SPLITS = {
  // 小篆「雲」: 雨かんむり（サブパス 2,3,4,5）と「云」の上横棒（サブパス 1）の隙間が狭く tb 分割だと上横棒が赤側に含まれるため、サブパス単位で明示指定
  雲: {
    0: { type: 'paths', semantic: [2, 3, 4, 5] }
  }
};

const EXPLICIT_COMPOSITE_ROLES = {
  数: { 中: 'phonetic', 女: 'phonetic', 攵: 'semantic' },
  理: { 玉: 'semantic', 里: 'phonetic' },
  姉: { 女: 'semantic', 姉: 'phonetic' },
  語: { 言: 'semantic', 五: 'phonetic', 口: 'phonetic' },
  様: { 木: 'semantic', 羊: 'phonetic', 永: 'phonetic' },
  想: { 木: 'phonetic', 目: 'phonetic', 心: 'semantic' },
  深: { 氵: 'semantic', 穴: 'phonetic', 木: 'phonetic' }
};

const RADICAL_EQUIV_GROUPS = [
  ['艹', '艸', '⺿', '⺾'],
  ['水', '氵', '氺'],
  ['言', '訁', '讠'],
  ['糸', '糹', '纟'],
  ['金', '釒', '钅'],
  ['手', '扌', '龵'],
  ['心', '忄', '㣺'],
  ['火', '灬'],
  ['犬', '犭'],
  ['玉', '王', '𤣩'],
  ['肉', '月'],
  ['辵', '辶', '⻌', '⻍'],
  ['示', '礻'],
  ['衣', '衤'],
  ['食', '飠', '饣'],
  ['刀', '刂'],
  ['人', '亻'],
  ['竹', '⺮'],
  ['攵', '攴'],
  ['阜', '阝', '⻖'],
  ['邑', '阝', '⻏'],
  ['老', '耂'],
  ['爪', '爫'],
  ['牛', '牜'],
  ['欠', '⺈']
];

function normalizeRadical(s) {
  const str = String(s == null ? '' : s).trim();
  if (!str) return '';
  for (const g of RADICAL_EQUIV_GROUPS) {
    if (g.includes(str)) return g[0];
  }
  return str;
}

function sameRadical(a, b) {
  const na = normalizeRadical(a);
  const nb = normalizeRadical(b);
  return Boolean(na && nb && na === nb);
}

function directPartRole(v1Item, glyphRef) {
  if (!v1Item || typeof glyphRef !== 'string') return null;
  if (v1Item.semanticPart && sameRadical(v1Item.semanticPart, glyphRef)) return 'semantic';
  if (v1Item.phoneticPart && sameRadical(v1Item.phoneticPart, glyphRef)) return 'phonetic';
  return null;
}

function deriveCompositeRoles(v1Item, parts) {
  if (!v1Item || !Array.isArray(parts) || !parts.length) return null;
  const roles = parts.map((p) => directPartRole(v1Item, p && p.glyphRef));
  const semCount = roles.filter((r) => r === 'semantic').length;
  const phoCount = roles.filter((r) => r === 'phonetic').length;
  if (semCount > 0 && phoCount > 0) {
    // 未確定パーツは、片側が1つだけなら他方へ補完
    return roles.map((r) => r || (semCount === 1 ? 'phonetic' : phoCount === 1 ? 'semantic' : null));
  }
  if (semCount > 0) return roles.map((r) => r || 'phonetic');
  if (phoCount > 0) return roles.map((r) => r || 'semantic');
  return null;
}

// ---------------------------------------------------------------------------
// 6. メイン解析
// ---------------------------------------------------------------------------

function parseGrades(value) {
  if (value === null || value === undefined || value === '') return [1, 2, 3, 4, 5, 6];
  const raw = String(value).trim().toLowerCase();
  if (raw === 'all') return [1, 2, 3, 4, 5, 6];
  const out = [];
  for (const part of raw.split(',')) {
    const n = Number(part.trim());
    if (Number.isInteger(n) && n >= 1 && n <= 6 && !out.includes(n)) out.push(n);
  }
  return out.length ? out : [1, 2, 3, 4, 5, 6];
}

function parseArgs(argv) {
  const out = { grades: [1, 2, 3, 4, 5, 6], dry: false, report: null, outPath: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry') { out.dry = true; continue; }
    if (a.startsWith('--grades=')) { out.grades = parseGrades(a.slice('--grades='.length)); continue; }
    if (a === '--grades' && argv[i + 1] !== undefined) { out.grades = parseGrades(argv[++i]); continue; }
    if (a.startsWith('--report=')) { out.report = a.slice('--report='.length); continue; }
    if (a === '--report' && argv[i + 1] !== undefined) { out.report = argv[++i]; continue; }
    if (a.startsWith('--out=')) { out.outPath = a.slice('--out='.length); continue; }
    if (a === '--out' && argv[i + 1] !== undefined) { out.outPath = argv[++i]; continue; }
  }
  return out;
}

function analyze(opts) {
  const win = loadApp17Vm();
  const engine = win.APP17V2Engine;
  const v1Items = (win.KANJI_ORIGIN_DATA && win.KANJI_ORIGIN_DATA.items) || [];
  const v1ByChar = Object.fromEntries(v1Items.map((it) => [it.char, it]));
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS || {};
  const grades = opts.grades || [1, 2, 3];

  const erasOut = {};
  const compositeRoles = {};
  const reportLines = [];
  const stats = { composite: 0, split: 0, ink: 0, byType: {}, splitByGrade: {}, chars: 0 };
  const decisions = [];

  for (const v1 of v1Items) {
    const ch = v1 && v1.char;
    if (!ch || !grades.includes(v1.grade)) continue;
    if (v1.category !== '形声') continue;
    const entry = engine.getV2Entry(ch);
    if (!entry) continue;
    if (entry.mode !== 'phono') continue;
    const plan = engine.buildStagePlan(entry);
    if (plan.isPhono) continue; // 旧形声（湖・暗）は対象外
    stats.chars++;

    const g = glyphs[ch];
    if (!g) continue;
    const eras = Array.isArray(g.eras) && g.eras.length ? g.eras : [g];
    const layout = modernLayout(v1);
    reportLines.push(`## ${ch} sem=${v1.semanticPart} pho=${v1.phoneticPart} pos=${layout ? layout.pos : '?'} boundary=${layout ? layout.boundary.toFixed(2) : '?'}`);

    // compositeRoles: 明示定義 or 複合パーツからの自動導出
    let compositeParts = null;
    for (const era of eras) {
      if (era && Array.isArray(era.parts) && era.parts.length) {
        compositeParts = era.parts;
        break;
      }
    }

    for (let i = 0; i < eras.length; i++) {
      const era = eras[i];
      if (!era) continue;
      const item = plan.items[i + 1];
      if (!item || item.kind !== 'ancient') continue;
      const glyph = item.glyph;
      if (!glyph) { stats.ink++; continue; }
      if (Array.isArray(glyph.compositeParts) && glyph.compositeParts.length) {
        stats.composite++;
        reportLines.push(`  [${item.label}] composite parts=${glyph.compositeParts.map((p) => p.glyphRef).join('+')}`);
        continue;
      }
      if (typeof glyph.markup !== 'string' || !glyph.markup.trim()) { stats.ink++; continue; }
      if (!layout) { stats.ink++; reportLines.push(`  [${item.label}] ink (no layout)`); continue; }
      const skipScripts = SKIP_SPLITS[ch];
      if (Array.isArray(skipScripts) && era && skipScripts.includes(era.script)) {
        stats.ink++;
        reportLines.push(`  [${item.label}] ink (skip: ${era.script})`);
        continue;
      }
      const explicitEra = EXPLICIT_ERA_SPLITS[ch] && (EXPLICIT_ERA_SPLITS[ch][i] || EXPLICIT_ERA_SPLITS[ch][String(i)]);
      const def = explicitEra
        ? JSON.parse(JSON.stringify(explicitEra))
        : decideSplit(glyph.markup, glyph.viewBox || g.viewBox || '0 0 300 300', layout);
      if (def) {
        stats.split++;
        stats.byType[def.type] = (stats.byType[def.type] || 0) + 1;
        stats.splitByGrade[v1.grade] = (stats.splitByGrade[v1.grade] || 0) + 1;
        if (!erasOut[ch]) erasOut[ch] = {};
        erasOut[ch][String(i)] = def;
        reportLines.push(`  [${item.label}] SPLIT ${JSON.stringify(def)}`);
        decisions.push({ char: ch, eraIndex: i, label: item.label, def });
      } else {
        stats.ink++;
        reportLines.push(`  [${item.label}] ink`);
      }
    }

    // compositeRoles
    if (compositeParts) {
      if (EXPLICIT_COMPOSITE_ROLES[ch]) {
        compositeRoles[ch] = Object.assign({}, EXPLICIT_COMPOSITE_ROLES[ch]);
      } else {
        const roles = deriveCompositeRoles(v1, compositeParts);
        if (roles && roles.every(Boolean)) {
          const map = {};
          compositeParts.forEach((p, idx) => {
            if (p && typeof p.glyphRef === 'string' && !Object.prototype.hasOwnProperty.call(map, p.glyphRef)) {
              map[p.glyphRef] = roles[idx];
            }
          });
          if (Object.keys(map).length) compositeRoles[ch] = map;
        }
      }
    }
  }

  // 明示定義は複合パーツがない将来字でも常に含める
  for (const ch of Object.keys(EXPLICIT_COMPOSITE_ROLES)) {
    if (!compositeRoles[ch]) compositeRoles[ch] = Object.assign({}, EXPLICIT_COMPOSITE_ROLES[ch]);
  }

  return { erasOut, compositeRoles, stats, reportLines };
}

function buildModuleSource(result) {
  const lines = [];
  lines.push('/* app17 v2 形声文字 赤（意符）・青（音符）色分け定義 — scripts/app17/analyze-phono-splits.cjs が自動生成 */');
  lines.push('window.APP17_V2_PHONO_SPLITS = {');
  lines.push('  compositeRoles: ' + JSON.stringify(result.compositeRoles, null, 2).replace(/\n/g, '\n  ') + ',');
  lines.push('  eras: ' + JSON.stringify(result.erasOut, null, 2).replace(/\n/g, '\n  '));
  lines.push('};');
  lines.push('');
  return lines.join('\n');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const result = analyze(opts);
  const src = buildModuleSource(result);
  if (opts.report) {
    fs.writeFileSync(opts.report, result.reportLines.join('\n'), 'utf8');
  }
  if (opts.dry) {
    process.stdout.write(src);
    return;
  }
  const outPath = opts.outPath ? path.resolve(opts.outPath) : OUT_DEFAULT;
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, src, 'utf8');
  const chCount = Object.keys(result.erasOut).length;
  console.log(
    'OK analyze-phono-splits: chars=' + result.stats.chars +
    ' composite=' + result.stats.composite +
    ' split=' + result.stats.split +
    ' (eras chars=' + chCount + ', types=' + JSON.stringify(result.stats.byType) + ')' +
    ' ink=' + result.stats.ink +
    ' -> ' + path.relative(ROOT, outPath)
  );
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error('FATAL:', err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
}

module.exports = {
  loadApp17Vm,
  parsePathSubpaths,
  parseMarkupPaths,
  parseTransformList,
  decideSplit,
  modernLayout,
  deriveCompositeRoles,
  EXPLICIT_ERA_SPLITS,
  EXPLICIT_COMPOSITE_ROLES,
  normalizeRadical,
  sameRadical
};
