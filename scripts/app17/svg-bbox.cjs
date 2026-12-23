'use strict';

/**
 * SVG マークアップの実インク BBox 計測共通モジュール
 *
 * - path（M/L/H/V/C/S/Q/T/A/Z、相対コマンド対応）をサンプリングして実インク範囲を求める
 * - circle / ellipse / rect / line / polygon / polyline に対応
 * - 親 <g transform="..."> の連鎖（matrix / translate / scale / rotate / skewX / skewY）を適用
 *
 * engine.js（ブラウザ側）・generate-ancient-glyphs.cjs・check-v2.cjs・audit スクリプトから利用し、
 * 同じ計測基準（BDD 受け入れテストの独立実装と同等のサンプリング）で inkBox を算出する。
 */

const IDENTITY = [1, 0, 0, 1, 0, 0];

function mul(m1, m2) {
  return [
    m1[0] * m2[0] + m1[2] * m2[1], m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3], m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4], m1[1] * m2[4] + m1[3] * m2[5] + m1[5]
  ];
}

function pt(mat, x, y) {
  return [mat[0] * x + mat[2] * y + mat[4], mat[1] * x + mat[3] * y + mat[5]];
}

function parseTransform(str) {
  if (!str) return IDENTITY;
  let res = IDENTITY;
  const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
  let mm;
  while ((mm = re.exec(str)) !== null) {
    const fn = mm[1];
    const nums = mm[2].trim().split(/[\s,]+/).filter(Boolean).map(Number);
    let t = IDENTITY;
    if (fn === 'matrix' && nums.length === 6) t = nums;
    else if (fn === 'translate') t = [1, 0, 0, 1, nums[0] || 0, nums[1] || 0];
    else if (fn === 'scale') t = [nums[0], 0, 0, nums.length > 1 ? nums[1] : nums[0], 0, 0];
    else if (fn === 'rotate') {
      const a = (nums[0] || 0) * Math.PI / 180;
      const c = Math.cos(a);
      const s = Math.sin(a);
      if (nums.length >= 3) {
        t = mul(mul([1, 0, 0, 1, nums[1], nums[2]], [c, s, -s, c, 0, 0]), [1, 0, 0, 1, -nums[1], -nums[2]]);
      } else {
        t = [c, s, -s, c, 0, 0];
      }
    } else if (fn === 'skewX') {
      t = [1, 0, Math.tan((nums[0] || 0) * Math.PI / 180), 1, 0, 0];
    } else if (fn === 'skewY') {
      t = [1, Math.tan((nums[0] || 0) * Math.PI / 180), 0, 1, 0, 0];
    }
    res = mul(res, t);
  }
  return res;
}

function samplePath(d, mat, onPt) {
  const tokens = String(d || '').match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return;
  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let pcx = 0;
  let pcy = 0;
  let lastCmd = '';
  const num = () => Number(tokens[i++]);
  const emit = (x, y) => {
    const p = pt(mat, x, y);
    onPt(p[0], p[1]);
  };
  while (i < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    if (C === 'M') {
      let x = num();
      let y = num();
      if (rel) { x += cx; y += cy; }
      cx = sx = x;
      cy = sy = y;
      emit(cx, cy);
      cmd = rel ? 'l' : 'L';
    } else if (C === 'L') {
      let x = num();
      let y = num();
      if (rel) { x += cx; y += cy; }
      for (let k = 1; k <= 4; k++) emit(cx + (x - cx) * k / 4, cy + (y - cy) * k / 4);
      cx = x;
      cy = y;
    } else if (C === 'H') {
      let x = num();
      if (rel) x += cx;
      emit((cx + x) / 2, cy);
      emit(x, cy);
      cx = x;
    } else if (C === 'V') {
      let y = num();
      if (rel) y += cy;
      emit(cx, (cy + y) / 2);
      emit(cx, y);
      cy = y;
    } else if (C === 'C') {
      let x1 = num();
      let y1 = num();
      let x2 = num();
      let y2 = num();
      let x = num();
      let y = num();
      if (rel) { x1 += cx; y1 += cy; x2 += cx; y2 += cy; x += cx; y += cy; }
      for (let k = 1; k <= 6; k++) {
        const t = k / 6;
        const u = 1 - t;
        emit(
          u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
          u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y
        );
      }
      pcx = x2; pcy = y2; cx = x; cy = y;
    } else if (C === 'S') {
      let x2 = num();
      let y2 = num();
      let x = num();
      let y = num();
      if (rel) { x2 += cx; y2 += cy; x += cx; y += cy; }
      const x1 = (lastCmd === 'C' || lastCmd === 'S') ? 2 * cx - pcx : cx;
      const y1 = (lastCmd === 'C' || lastCmd === 'S') ? 2 * cy - pcy : cy;
      for (let k = 1; k <= 6; k++) {
        const t = k / 6;
        const u = 1 - t;
        emit(
          u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
          u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y
        );
      }
      pcx = x2; pcy = y2; cx = x; cy = y;
    } else if (C === 'Q') {
      let x1 = num();
      let y1 = num();
      let x = num();
      let y = num();
      if (rel) { x1 += cx; y1 += cy; x += cx; y += cy; }
      for (let k = 1; k <= 5; k++) {
        const t = k / 5;
        const u = 1 - t;
        emit(u * u * cx + 2 * u * t * x1 + t * t * x, u * u * cy + 2 * u * t * y1 + t * t * y);
      }
      pcx = x1; pcy = y1; cx = x; cy = y;
    } else if (C === 'T') {
      let x = num();
      let y = num();
      if (rel) { x += cx; y += cy; }
      const x1 = (lastCmd === 'Q' || lastCmd === 'T') ? 2 * cx - pcx : cx;
      const y1 = (lastCmd === 'Q' || lastCmd === 'T') ? 2 * cy - pcy : cy;
      for (let k = 1; k <= 5; k++) {
        const t = k / 5;
        const u = 1 - t;
        emit(u * u * cx + 2 * u * t * x1 + t * t * x, u * u * cy + 2 * u * t * y1 + t * t * y);
      }
      pcx = x1; pcy = y1; cx = x; cy = y;
    } else if (C === 'A') {
      // 半径・回転・フラグはサンプリング簡略化（中間点＋終点を採用）
      num(); num(); num(); num(); num();
      let x = num();
      let y = num();
      if (rel) { x += cx; y += cy; }
      emit((cx + x) / 2, (cy + y) / 2);
      emit(x, y);
      cx = x; cy = y;
    } else if (C === 'Z') {
      cx = sx; cy = sy; emit(cx, cy);
    } else {
      break;
    }
    lastCmd = C;
  }
}

function parseAttrs(s) {
  const out = {};
  const re = /([a-zA-Z0-9:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let mm;
  while ((mm = re.exec(s)) !== null) out[mm[1]] = mm[2] !== undefined ? mm[2] : mm[3];
  return out;
}

function measureMarkupBBox(markup) {
  if (!markup) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const onPt = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };
  const stack = [IDENTITY];
  const tagRe = /<\/?([a-zA-Z0-9:_-]+)([^>]*?)(\/?)>/g;
  let mm;
  while ((mm = tagRe.exec(markup)) !== null) {
    const full = mm[0];
    const tag = mm[1].toLowerCase();
    const attrStr = mm[2];
    const selfClose = mm[3] === '/';
    if (full.startsWith('</')) {
      if (stack.length > 1) stack.pop();
      continue;
    }
    const attrs = parseAttrs(attrStr);
    const curM = mul(stack[stack.length - 1], parseTransform(attrs.transform));
    if (!selfClose) stack.push(curM);
    if (tag === 'path' && attrs.d) {
      samplePath(attrs.d, curM, onPt);
    } else if (tag === 'circle') {
      const cx = +attrs.cx || 0, cy = +attrs.cy || 0, r = +attrs.r || 0;
      for (let a = 0; a < 16; a++) {
        const ang = a * Math.PI / 8;
        const p = pt(curM, cx + r * Math.cos(ang), cy + r * Math.sin(ang));
        onPt(p[0], p[1]);
      }
    } else if (tag === 'ellipse') {
      const cx = +attrs.cx || 0, cy = +attrs.cy || 0, rx = +attrs.rx || 0, ry = +attrs.ry || 0;
      for (let a = 0; a < 16; a++) {
        const ang = a * Math.PI / 8;
        const p = pt(curM, cx + rx * Math.cos(ang), cy + ry * Math.sin(ang));
        onPt(p[0], p[1]);
      }
    } else if (tag === 'rect') {
      const x = +attrs.x || 0, y = +attrs.y || 0, w = +attrs.width || 0, h = +attrs.height || 0;
      [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([px, py]) => {
        const p = pt(curM, px, py);
        onPt(p[0], p[1]);
      });
    } else if (tag === 'line') {
      const x1 = +attrs.x1 || 0, y1 = +attrs.y1 || 0, x2 = +attrs.x2 || 0, y2 = +attrs.y2 || 0;
      [[x1, y1], [x2, y2]].forEach(([px, py]) => {
        const p = pt(curM, px, py);
        onPt(p[0], p[1]);
      });
    } else if (tag === 'polygon' || tag === 'polyline') {
      const nums = String(attrs.points || '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
      for (let k = 0; k + 1 < nums.length; k += 2) {
        const p = pt(curM, nums[k], nums[k + 1]);
        onPt(p[0], p[1]);
      }
    }
  }
  if (!Number.isFinite(minX)) return null;
  return { x: minX, y: minY, w: Math.max(0.1, maxX - minX), h: Math.max(0.1, maxY - minY) };
}

function parseViewBox(vb) {
  const ns = String(vb || '0 0 300 300').trim().split(/[\s,]+/).map(Number);
  if (ns.length === 4 && ns.every(Number.isFinite) && ns[2] > 0 && ns[3] > 0) {
    return { x: ns[0], y: ns[1], w: ns[2], h: ns[3] };
  }
  return { x: 0, y: 0, w: 300, h: 300 };
}

function round2(v) {
  return Math.round(v * 100) / 100;
}

/**
 * マークアップの実インクBBoxを元 viewBox 範囲内にクランプして [x, y, w, h]（2桁丸め）で返す。
 * 計測不能時は viewBox 全体を返す。
 */
function measureInkBox(markup, viewBox) {
  const vb = parseViewBox(viewBox);
  const ink = measureMarkupBBox(markup);
  if (!ink) return [round2(vb.x), round2(vb.y), round2(vb.w), round2(vb.h)];
  const x0 = Math.max(vb.x, ink.x);
  const y0 = Math.max(vb.y, ink.y);
  const x1 = Math.min(vb.x + vb.w, ink.x + ink.w);
  const y1 = Math.min(vb.y + vb.h, ink.y + ink.h);
  if (!(x1 > x0 && y1 > y0)) return [round2(vb.x), round2(vb.y), round2(vb.w), round2(vb.h)];
  return [round2(x0), round2(y0), round2(Math.max(0.1, x1 - x0)), round2(Math.max(0.1, y1 - y0))];
}

module.exports = {
  IDENTITY,
  mul,
  pt,
  parseTransform,
  samplePath,
  parseAttrs,
  parseViewBox,
  measureMarkupBBox,
  measureInkBox,
  round2
};
