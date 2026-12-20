/*!
 * site/app12/renderers.js — 学習プリントの追加教材レンダラー
 *
 * 対応する page.kind:
 *   circuit-worksheet / answer-sheet / convex-lens / chemistry-summary /
 *   quiz-sheet / pronoun-guide / english-vocab-guide / romaji-table /
 *   japan-prefectures / weather-guide / modal-verbs-guide
 *
 * app.js の pageBodyHtml() は既存3種（tense-table / irregular-verbs /
 * history-chronology）を自前で処理し、それ以外をここへ委譲する。
 * UMD形式で、Node の require とブラウザの window.GakusyuPrintRenderers
 * の両方に対応する。全出力はHTMLエスケープし、SVGの色はCSSクラスで制御する。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GakusyuPrintRenderers = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ------------------------------------------------------------ 共通ヘルパー
  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(v, fallback) {
    var n = Number(v);
    return isFinite(n) ? n : fallback;
  }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function pick(obj, keys) {
    if (!obj) return undefined;
    for (var i = 0; i < keys.length; i++) {
      if (obj[keys[i]] !== undefined && obj[keys[i]] !== null) return obj[keys[i]];
    }
    return undefined;
  }
  function txt(obj, keys) {
    var v = pick(obj, keys);
    return v === undefined ? '' : String(v);
  }
  // 座標の丸め（SVG属性を短く保つ）
  function r2(v) { return String(Math.round(Number(v) * 100) / 100); }

  // 化学式の表記ゆれ（H_2O / SO_4^{2-} / Cl^- / H^+ など）を sub/sup へ変換する。
  // 先にHTMLエスケープしてから変換するので、入力にHTMLが含まれても安全。
  function formatFormulaHtml(str) {
    var s = esc(str);
    // 下付き・上付きを先に変換する。sub変換後は直前が ">" になるため、
    // 上付き変換では直前文字に依存せず ^ 自体を対象にする（NH_4^+ の ^ 残り対策）。
    s = s.replace(/_\{([^}]+)\}/g, '<sub>$1</sub>');
    s = s.replace(/_(\d+)/g, '<sub>$1</sub>');
    s = s.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>');
    s = s.replace(/\^([+-])/g, '<sup>$1</sup>');
    s = s.replace(/\^(\d+[+-]?)/g, '<sup>$1</sup>');
    return s;
  }
  function looksFormula(str) {
    var s = String(str || '');
    return /_\d|_\{|\^\{|[A-Za-z\)][\^_][+-]/.test(s) ||
      /[A-Za-z]\d+[+-]$/.test(s) || /(2|3|4)?[+-]$/.test(s) && /[A-Za-z]/.test(s);
  }
  function valHtml(value, forceFormula) {
    var s = String(value === null || value === undefined ? '' : value);
    if (forceFormula || looksFormula(s)) return formatFormulaHtml(s);
    return esc(s);
  }

  // ラベル位置（top/bottom/left/right）からオフセットとアンカーを返す
  function labelOffset(pos, dx, dy) {
    var o = { x: dx || 0, y: dy || 0, anchor: 'middle' };
    if (pos === 'top') { o.y = -(dy || 7); }
    else if (pos === 'bottom') { o.y = (dy || 12); }
    else if (pos === 'left') { o.x = -(dx || 7); o.y = dy || 3; o.anchor = 'end'; }
    else if (pos === 'right') { o.x = (dx || 7); o.y = dy || 3; o.anchor = 'start'; }
    return o;
  }
  function svgText(x, y, cls, anchor, content) {
    return '<text class="' + cls + '" x="' + r2(x) + '" y="' + r2(y) + '" text-anchor="'
      + esc(anchor || 'middle') + '">' + content + '</text>';
  }

  // 電気回路の物理量記号（I, V, R, I_1, V_2, R_1 等）をSVGの斜体＋下付きtspanへ整形する
  function svgCircuitLabel(str, allowVar) {
    var raw = String(str === null || str === undefined ? '' : str);
    if (!allowVar) return esc(raw);
    var s = esc(raw);
    // I_1 / V_2 / R_1 のような添字付き物理量記号
    s = s.replace(/(^|[\s（(])([IVR])_(\d+)(?=$|[\s）)＝=])/g,
      '$1<tspan class="lp-svg-var">$2</tspan><tspan class="lp-svg-sub" dy="2.4">$3</tspan><tspan dy="-2.4"></tspan>');
    // 単独の物理量記号（I / V / R。後ろに単位が続く "6 V" 等の V には当てない）
    s = s.replace(/(^|[\s（(全抵抗圧流])([IVR])(?=$|[\s）)＝=])/g, function (m, pre, sym) {
      if (/\d\s*$/.test(raw.slice(0, raw.indexOf(sym)))) return m;
      return pre + '<tspan class="lp-svg-var">' + sym + '</tspan>';
    });
    return s;
  }

  // HTML解答欄・解答ページ用の物理量記号整形（点名 P〜Z や単位は立体のまま）
  function htmlCircuitLabel(str, allowVar) {
    var raw = String(str === null || str === undefined ? '' : str);
    if (!allowVar) return esc(raw);
    var s = esc(raw);
    s = s.replace(/(^|[\s（(])([IVR])_(\d+)(?=$|[\s）)＝=])/g,
      '$1<var class="lp-var">$2</var><sub class="lp-varsub">$3</sub>');
    s = s.replace(/(^|[\s（(])([IVR])(?=$|[\s）)＝=])/g,
      '$1<var class="lp-var">$2</var>');
    return s;
  }

  // ============================================================ 電気回路
  function cwSmallArrowHead(x, y, dirName) {
    // 中学物理の回路図向けの小ぶりで鋭角な矢じり
    var pts = {
      right: [[0, 0], [-4.4, -1.9], [-4.4, 1.9]],
      left: [[0, 0], [4.4, -1.9], [4.4, 1.9]],
      down: [[0, 0], [-1.9, -4.4], [1.9, -4.4]],
      up: [[0, 0], [-1.9, 4.4], [1.9, 4.4]]
    };
    var p = pts[dirName] || pts.right;
    var s = '';
    for (var i = 0; i < p.length; i++) s += (i ? ' ' : '') + r2(x + p[i][0]) + ',' + r2(y + p[i][1]);
    return '<polygon class="lp-svg-arrowhead" points="' + s + '"/>';
  }

  function cwComponent(comp) {
    var x = num(comp.x, 0), y = num(comp.y, 0);
    var vert = comp.dir === 'v';
    var inner = '';
    if (comp.type === 'battery') {
      // 極板間を白マスクで抜き、貫通導線と二重描画にならないようにする
      var rightPlus = comp.polarity === 'right-plus';
      var plusX = rightPlus ? x + 3 : x - 3;
      var minusX = rightPlus ? x - 3 : x + 3;
      inner += '<rect class="lp-svg-mask" x="' + r2(x - 3) + '" y="' + r2(y - 12) + '" width="6" height="24"/>';
      inner += '<line class="lp-svg-battery-plus" x1="' + r2(plusX) + '" y1="' + r2(y - 11.5) + '" x2="' + r2(plusX) + '" y2="' + r2(y + 11.5) + '"/>';
      inner += '<line class="lp-svg-battery-minus" x1="' + r2(minusX) + '" y1="' + r2(y - 5.5) + '" x2="' + r2(minusX) + '" y2="' + r2(y + 5.5) + '"/>';
    } else if (comp.type === 'bulb') {
      // 円内の×は r / √2 で円周にぴったり接する（JIS標準）
      var br = num(comp.r, 10);
      var d = br * Math.SQRT1_2;
      inner += '<circle class="lp-svg-bulb" cx="' + r2(x) + '" cy="' + r2(y) + '" r="' + r2(br) + '"/>';
      inner += '<line class="lp-svg-bulb-x" x1="' + r2(x - d) + '" y1="' + r2(y - d) + '" x2="' + r2(x + d) + '" y2="' + r2(y + d) + '"/>';
      inner += '<line class="lp-svg-bulb-x" x1="' + r2(x + d) + '" y1="' + r2(y - d) + '" x2="' + r2(x - d) + '" y2="' + r2(y + d) + '"/>';
    } else if (comp.type === 'resistor') {
      var rw = num(comp.w || comp.length || comp.len, 34), rh = num(comp.h, 11);
      inner += '<rect class="lp-svg-resistor" x="' + r2(x - rw / 2) + '" y="' + r2(y - rh / 2) + '" width="' + r2(rw) + '" height="' + r2(rh) + '"/>';
    } else {
      inner += '<circle class="lp-svg-node-dot" cx="' + r2(x) + '" cy="' + r2(y) + '" r="2"/>';
    }
    var label = txt(comp, ['label']);
    var out = '<g class="lp-svg-comp lp-svg-comp--' + esc(comp.type || 'unknown') + '"'
      + (vert ? ' transform="rotate(90 ' + r2(x) + ' ' + r2(y) + ')"' : '') + '>' + inner + '</g>';
    if (label) {
      var pos = comp.labelPos || (vert ? 'left' : 'top');
      var dx = num(comp.labelDx, 0), dy = num(comp.labelDy, 0);
      var baseDx = 7, baseDy = 7;
      if (comp.type === 'battery') {
        if (pos === 'left' || pos === 'right') baseDx = 14;
        else if (pos === 'bottom') baseDy = 20;
        else if (pos === 'top') baseDy = 15;
      } else if (comp.type === 'resistor') {
        if (pos === 'top') baseDy = 9.5;
        else if (pos === 'bottom') baseDy = 16;
        else if (pos === 'right' || pos === 'left') baseDx = 10;
      } else if (comp.type === 'bulb') {
        var br2 = num(comp.r, 10);
        if (pos === 'top') baseDy = br2 + 4;
        else if (pos === 'bottom') baseDy = br2 + 11;
      }
      var o = labelOffset(pos, baseDx, baseDy);
      var allowVar = comp.isVar !== false && (/^[IVR](_\d+)?$/.test(label.trim()));
      out += svgText(x + o.x + dx, y + o.y + dy, 'lp-svg-label', o.anchor, svgCircuitLabel(label, allowVar));
    }
    return out;
  }

  function cwArrow(arrow) {
    // 導線上の測定点(x,y)に小さな黒点を打ち、導線から少し離した脇に平行な小矢印を添える
    var x = num(arrow.x, 0), y = num(arrow.y, 0), dirName = arrow.dir || 'right';
    var horiz = dirName === 'right' || dirName === 'left';
    var d = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] }[dirName] || [1, 0];
    var len = num(arrow.len || arrow.length, 13);
    var side = arrow.arrowSide || arrow.side || (horiz ? 'bottom' : 'right');
    var offset = num(arrow.offset, 5.5);
    var ox = 0, oy = 0;
    if (side === 'top') oy = -offset;
    else if (side === 'bottom') oy = offset;
    else if (side === 'left') ox = -offset;
    else if (side === 'right') ox = offset;

    var out = '';
    if (arrow.dot !== false) {
      out += '<circle class="lp-svg-node-dot" cx="' + r2(x) + '" cy="' + r2(y) + '" r="2"/>';
    }
    var ax = x + ox, ay = y + oy;
    var x1 = ax - d[0] * len / 2, y1 = ay - d[1] * len / 2;
    var x2 = ax + d[0] * len / 2, y2 = ay + d[1] * len / 2;
    out += '<line class="lp-svg-arrow" x1="' + r2(x1) + '" y1="' + r2(y1) + '" x2="' + r2(x2) + '" y2="' + r2(y2) + '"/>';
    out += cwSmallArrowHead(x2, y2, dirName);

    var label = txt(arrow, ['label', 'value']);
    if (label) {
      var lpos = arrow.labelPos || side;
      var lx = x, ly = y, anchor = 'middle';
      if (lpos === 'top') {
        ly = (side === 'top' ? ay - 4.5 : y - 5.5);
      } else if (lpos === 'bottom') {
        ly = (side === 'bottom' ? ay + 10.5 : y + 11.5);
      } else if (lpos === 'left') {
        lx = (side === 'left' ? ax - 4.5 : x - 5.5);
        ly = y + 3.2;
        anchor = 'end';
      } else if (lpos === 'right') {
        lx = (side === 'right' ? ax + 4.5 : x + 5.5);
        ly = y + 3.2;
        anchor = 'start';
      }
      lx += num(arrow.labelDx, 0);
      ly += num(arrow.labelDy, 0);
      var allowVar = arrow.isVar !== false && (/^[IVR](_\d+)?$/.test(label.trim()));
      out += svgText(lx, ly, 'lp-svg-label', anchor, svgCircuitLabel(label, allowVar));
    }
    return out;
  }

  function cwSpan(span) {
    // 電圧の区間表示：両端から短い破線を引き出し、中央を白抜きにした両向き矢印（← 5 V → / ← V₁ →）
    var x1 = num(pick(span, ['x1', 'from']), 0), x2 = num(pick(span, ['x2', 'to']), 0);
    var y1 = num(pick(span, ['y1', 'y']), 0), y2 = num(span.y2, y1);
    var side = span.side || 'bottom';
    var dist = num(span.dist, 16);
    var sign = side === 'top' ? -1 : 1;
    var sy = y1 + sign * dist;
    var guideEnd = sy + sign * 2.5;
    var gStart = num(span.guideStart, 0);
    var out = '';
    out += '<line class="lp-svg-span-guide" x1="' + r2(x1) + '" y1="' + r2(y1 + sign * gStart) + '" x2="' + r2(x1) + '" y2="' + r2(guideEnd) + '"/>';
    out += '<line class="lp-svg-span-guide" x1="' + r2(x2) + '" y1="' + r2(y2 + sign * gStart) + '" x2="' + r2(x2) + '" y2="' + r2(guideEnd) + '"/>';
    out += '<line class="lp-svg-span" x1="' + r2(x1) + '" y1="' + r2(sy) + '" x2="' + r2(x2) + '" y2="' + r2(sy) + '"/>';
    out += cwSmallArrowHead(x1, sy, 'left') + cwSmallArrowHead(x2, sy, 'right');

    var label = txt(span, ['label', 'value']);
    if (label) {
      var mx = (x1 + x2) / 2;
      var spanW = Math.abs(x2 - x1);
      // テキスト幅に応じた白マスクで両向き矢印の中央を綺麗に抜く
      var estW = Math.max(12, label.replace(/_/g, '').length * 5.6 + 5);
      var maskW = Math.min(Math.max(10, spanW - 11), estW);
      out += '<rect class="lp-svg-mask" x="' + r2(mx - maskW / 2) + '" y="' + r2(sy - 5.5) + '" width="' + r2(maskW) + '" height="11"/>';
      var allowVar = span.isVar !== false && (/^[IVR](_\d+)?$/.test(label.trim()));
      out += svgText(mx, sy + 3.3, 'lp-svg-span-label', 'middle', svgCircuitLabel(label, allowVar));
    }
    return out;
  }

  function circuitSvg(circuit) {
    var vb = circuit.viewBox || circuit.viewbox || [230, 126];
    var vw = Array.isArray(vb) ? num(vb[0], 230) : num(circuit.width || circuit.w, 230);
    var vh = Array.isArray(vb) ? num(vb[1], 126) : num(circuit.height || circuit.h, 126);
    var vx = Array.isArray(vb) ? num(vb[2] || 0, 0) : 0;
    var vy = Array.isArray(vb) ? num(vb[3] || 0, 0) : 0;
    var s = '<svg class="lp-cw-svg" viewBox="' + r2(vx) + ' ' + r2(vy) + ' ' + r2(vw) + ' ' + r2(vh)
      + '" role="img" aria-hidden="true">';
    arr(circuit.wires).forEach(function (w) {
      if (Array.isArray(w)) {
        s += '<line class="lp-svg-wire" x1="' + r2(w[0]) + '" y1="' + r2(w[1]) + '" x2="' + r2(w[2]) + '" y2="' + r2(w[3]) + '"/>';
      } else {
        s += '<line class="lp-svg-wire" x1="' + r2(pick(w, ['x1', 'fromX'])) + '" y1="' + r2(pick(w, ['y1', 'fromY'])) + '" x2="' + r2(pick(w, ['x2', 'toX'])) + '" y2="' + r2(pick(w, ['y2', 'toY'])) + '"/>';
      }
    });
    // 電圧区間（破線と両矢印）は部品・黒点の背面に描く
    arr(circuit.spans).forEach(function (sp) { s += cwSpan(sp); });
    arr(circuit.components).forEach(function (c) { s += cwComponent(c); });
    arr(circuit.nodes).forEach(function (n) {
      if (n.dot !== false) {
        s += '<circle class="lp-svg-node-dot" cx="' + r2(n.x) + '" cy="' + r2(n.y) + '" r="2"/>';
      }
      var label = txt(n, ['label', 'name']);
      if (label) {
        var o = labelOffset(n.labelPos || 'top', num(n.dx, 5.5), num(n.dy, 5.5));
        s += svgText(num(n.x, 0) + o.x + num(n.labelDx, 0), num(n.y, 0) + o.y + num(n.labelDy, 0),
          'lp-svg-node-label', o.anchor, esc(label));
      }
    });
    arr(circuit.arrows).forEach(function (a) { s += cwArrow(a); });
    arr(circuit.texts).forEach(function (t) {
      var content = svgCircuitLabel(txt(t, ['text', 'label']), t.isVar !== false);
      s += svgText(num(t.x, 0), num(t.y, 0), t.cls || 'lp-svg-caption', t.anchor || 'middle', content);
    });
    if (circuit.caption) {
      s += svgText(vx + vw / 2, vy + vh - 3, 'lp-svg-caption', 'middle', svgCircuitLabel(circuit.caption, true));
    }
    return s + '</svg>';
  }

  // ------------------------------------------------------------ 電気回路：オームの法則 新レイアウト
  // 物理量記号（I, V, R, R_1, V_全体 等）を斜体＋下付きへ整形する。
  // 単位の V（"12 V" 等）は立体のまま残す。
  function circuitOhmFmt(input) {
    var s = esc(input);
    var store = [];
    function put(html) {
      store.push(html);
      return '\u0001' + (store.length - 1) + '\u0002';
    }
    s = s.replace(/([IVR])_([0-9]+)/g, function (m, v, d) {
      return put('<var class="lp-var">' + v + '</var><sub class="lp-varsub">' + d + '</sub>');
    });
    s = s.replace(/([IVR])_(全体)/g, function (m, v, d) {
      return put('<var class="lp-var">' + v + '</var><sub class="lp-varsub">' + d + '</sub>');
    });
    s = s.replace(/(^|[^A-Za-z0-9_])([IVR])(?![A-Za-z0-9_])/g, function (m, pre, sym, offset, whole) {
      var before = whole.slice(0, offset + pre.length);
      if (/\d\s*$/.test(before)) return m;
      return pre + put('<var class="lp-var">' + sym + '</var>');
    });
    return s.replace(/\u0001(\d+)\u0002/g, function (m, idx) { return store[Number(idx)]; });
  }

  // 上部まとめバー（横長モノクロ整理枠）
  function circuitRulebarHtml(cells, cols) {
    var inner = arr(cells).map(function (cell) {
      var lines = arr(cell.lines).map(function (line) {
        return '<div class="lp-ruleline">' + circuitOhmFmt(line) + '</div>';
      }).join('');
      return '<section class="lp-rulecell">'
        + '<h3 class="lp-rulecell-title">' + esc(cell.title) + '</h3>'
        + '<div class="lp-rulecell-lines">' + lines + '</div>'
        + '</section>';
    }).join('');
    return '<div class="lp-rulebar lp-rulebar--' + esc(cols || 3) + '">' + inner + '</div>';
  }

  // V・I・R 整理表（mode: 'problem' は既知のみ印字＋空欄 / 'answer-mini' は解答付き）
  function circuitVirCell(row, key, mode) {
    var given = row.given && row.given[key] !== undefined && row.given[key] !== null ? row.given[key] : null;
    if (mode === 'answer-mini') {
      if (given !== null) return '<td class="lp-vir-given">' + esc(given) + '</td>';
      var val = row.answer ? row.answer[key] : '';
      return '<td class="lp-vir-ans">' + esc(val === undefined || val === null ? '' : val) + '</td>';
    }
    if (given !== null) return '<td class="lp-vir-given">' + esc(given) + '</td>';
    return '<td class="lp-vir-blank"></td>';
  }

  function circuitVirTableHtml(problem, mode) {
    var cls = 'lp-vir-tbl' + (mode === 'answer-mini' ? ' lp-vir-tbl--mini' : '');
    var head = '<thead><tr>'
      + '<th scope="col" class="lp-vir-part">部分</th>'
      + '<th scope="col">電圧 <var class="lp-var">V</var>〔V〕</th>'
      + '<th scope="col">電流 <var class="lp-var">I</var>〔A〕</th>'
      + '<th scope="col">抵抗 <var class="lp-var">R</var>〔Ω〕</th>'
      + '</tr></thead>';
    var body = '<tbody>' + arr(problem.rows).map(function (row) {
      var isTotal = row.label === '全体';
      return '<tr' + (isTotal ? ' class="lp-vir-total"' : '') + '>'
        + '<th scope="row">' + circuitOhmFmt(row.label) + '</th>'
        + circuitVirCell(row, 'V', mode)
        + circuitVirCell(row, 'I', mode)
        + circuitVirCell(row, 'R', mode)
        + '</tr>';
    }).join('') + '</tbody>';
    return '<table class="' + cls + '">' + head + body + '</table>';
  }

  // Page 3 上段：基本3問（番号＋単一抵抗回路＋式・答え記入欄）
  function circuitBasicItemHtml(item) {
    return '<section class="lp-basic-item">'
      + '<h3 class="lp-basic-no">' + esc(item.no) + '</h3>'
      + '<div class="lp-basic-fig">' + circuitSvg(item.circuit) + '</div>'
      + '<div class="lp-basic-ans">'
      + '<div class="lp-basic-row"><span class="lp-basic-k">式</span><span class="lp-basic-line"></span></div>'
      + '<div class="lp-basic-row"><span class="lp-basic-k"><var class="lp-var">' + esc(item.ansLabel) + '</var> =</span>'
      + '<span class="lp-basic-line"></span><span class="lp-basic-u">' + esc(item.unit) + '</span></div>'
      + '</div>'
      + '</section>';
  }

  // Page 3・4：左44%に回路図＋右56%にV・I・R整理表
  function circuitVirRowHtml(problem) {
    return '<section class="lp-vir-row">'
      + '<div class="lp-vir-left">'
      + '<h3 class="lp-cw-no">' + esc(problem.no) + '</h3>'
      + '<div class="lp-vir-fig">' + circuitSvg(problem.circuit) + '</div>'
      + '</div>'
      + '<div class="lp-vir-right">' + circuitVirTableHtml(problem, 'problem') + '</div>'
      + '</section>';
  }

  function circuitOhmBasic(page) {
    var basics = arr(page.basics).map(circuitBasicItemHtml).join('');
    var rows = arr(page.problems).map(circuitVirRowHtml).join('');
    return '<div class="lp-proto-page lp-proto-page--p3">'
      + circuitRulebarHtml(page.summary, 3)
      + '<p class="lp-proto-lead">' + esc(page.lead) + '</p>'
      + '<div class="lp-basic-grid">' + basics + '</div>'
      + '<div class="lp-vir-list">' + rows + '</div>'
      + '</div>';
  }

  function circuitOhmParallel(page) {
    var rows = arr(page.problems).map(circuitVirRowHtml).join('');
    return '<div class="lp-proto-page lp-proto-page--p4">'
      + circuitRulebarHtml(page.summary, 2)
      + '<p class="lp-proto-lead">' + esc(page.lead) + '</p>'
      + '<div class="lp-vir-list">' + rows + '</div>'
      + '</div>';
  }

  // Page 6 解答（③基本3問は式＋答え／ミニ整理表＋簡潔なメモ）
  function circuitAnsBasicItemHtml(item) {
    return '<div class="lp-ans-basic-item">'
      + '<span class="lp-ans-basic-no">' + esc(item.no) + '</span>'
      + '<div class="lp-ans-basic-exprs">'
      + '<div class="lp-ans-basic-expr">式：' + esc(item.expr) + '</div>'
      + (item.expr2 ? '<div class="lp-ans-basic-expr">' + esc(item.expr2) + '</div>' : '')
      + '</div>'
      + '<span class="lp-ans-basic-val"><var class="lp-var">' + esc(item.ansLabel) + '</var> ＝ <strong>'
      + esc(item.ans) + '</strong> ' + esc(item.unit) + '</span>'
      + '</div>';
  }

  function circuitAnswerCardHtml(problem) {
    return '<section class="lp-vir-card">'
      + '<div class="lp-vir-card-head">'
      + '<span class="lp-vir-card-no">' + esc(problem.no) + '</span>'
      + '<p class="lp-vir-card-memo">' + circuitOhmFmt(problem.memo) + '</p>'
      + '</div>'
      + circuitVirTableHtml(problem, 'answer-mini')
      + '</section>';
  }

  function circuitAnswerTableHtml(page) {
    var basic = arr(page.basic).map(circuitAnsBasicItemHtml).join('');
    var seriesCards = arr(page.series).map(circuitAnswerCardHtml).join('');
    var parallelCards = arr(page.parallel).map(circuitAnswerCardHtml).join('');
    return '<div class="lp-answer-sheet lp-answer-sheet--vir lp-proto-page lp-proto-page--p6">'
      + '<section class="lp-ans-block">'
      + '<h3 class="lp-ans-title">' + esc(page.seriesTitle) + '</h3>'
      + '<div class="lp-ans-basic-grid">' + basic + '</div>'
      + '<div class="lp-vir-card-grid lp-vir-card-grid--2">' + seriesCards + '</div>'
      + '</section>'
      + '<section class="lp-ans-block">'
      + '<h3 class="lp-ans-title">' + esc(page.parallelTitle) + '</h3>'
      + '<div class="lp-vir-card-grid lp-vir-card-grid--2">' + parallelCards + '</div>'
      + '</section>'
      + '</div>';
  }

  function circuitWorksheet(page) {
    if (arr(page.basics).length) return circuitOhmBasic(page);
    if (arr(page.summary).length) return circuitOhmParallel(page);
    var cols = num(page.columns || page.cols, 1) === 2 ? 2 : 1;
    var allowVar = page.varLabels === true;
    var head = '';
    if (page.lead || page.formulaHint) {
      head = '<div class="lp-cw-head">';
      if (page.lead) head += '<p class="lp-cw-lead">' + esc(page.lead) + '</p>';
      if (page.formulaHint) {
        var hints = Array.isArray(page.formulaHint) ? page.formulaHint : [page.formulaHint];
        head += '<p class="lp-cw-hint">' + hints.map(function (h) { return esc(h); }).join('　') + '</p>';
      }
      head += '</div>';
    }
    var problems = arr(page.problems);
    var defaultBlankCols = cols === 1 ? num(page.blankCols, 3) : 1;
    var body = problems.map(function (pr) {
      var blanks = arr(pr.blanks).length ? pr.blanks : arr(pr.circuit && pr.circuit.blanks);
      var layout = pr.layout || (cols === 2 ? 'side' : 'side');
      var bCols = num(pr.blankCols, layout === 'stack' ? 2 : defaultBlankCols);
      var blankHtml = blanks.map(function (b) {
        if (typeof b === 'string') {
          return '<div class="lp-cw-blank"><span class="lp-cw-blank-line"></span></div>';
        }
        var label = txt(b, ['label', 'name']);
        var sep = txt(b, ['sep']);
        var unit = txt(b, ['unit']);
        var useVar = b.isVar !== undefined ? !!b.isVar : allowVar;
        return '<div class="lp-cw-blank">'
          + (label ? '<span class="lp-cw-blank-label">' + htmlCircuitLabel(label, useVar) + '</span>' : '')
          + (sep ? '<span class="lp-cw-blank-sep">' + esc(sep) + '</span>' : '')
          + '<span class="lp-cw-blank-line"></span>'
          + (unit ? '<span class="lp-cw-blank-unit">' + esc(unit) + '</span>' : '')
          + '</div>';
      }).join('');
      var probCls = 'lp-cw-prob lp-cw-prob--' + esc(layout);
      var blanksStyle = bCols > 1 ? ' style="--lp-bcols:' + esc(bCols) + '"' : '';
      return '<section class="' + probCls + '">'
        + '<h3 class="lp-cw-no">' + esc(txt(pr, ['no'])) + '</h3>'
        + '<div class="lp-cw-fig">' + circuitSvg(pr.circuit || {}) + '</div>'
        + (blankHtml ? '<div class="lp-cw-blanks"' + blanksStyle + '>' + blankHtml + '</div>' : '')
        + '</section>';
    }).join('');
    return head + '<div class="lp-cw-grid lp-cw-grid--' + cols + '">' + body + '</div>';
  }

  // ============================================================ 解答シート
  function answerItemsHtml(items, cols, varLabels) {
    return '<div class="lp-ans-grid" style="--lp-cols:' + esc(cols) + '">' + items.map(function (it) {
      var no = txt(it, ['no']);
      var inner = '';
      if (Array.isArray(it.answers)) {
        inner = '<div class="lp-ans-pairs">' + it.answers.map(function (a) {
          var label = txt(a, ['label', 'name']);
          var value = pick(a, ['value', 'answer', 'text']);
          var useVar = a.isVar !== undefined ? !!a.isVar : !!varLabels;
          return '<div class="lp-ans-row">'
            + (label ? '<span class="lp-ans-label">' + htmlCircuitLabel(label, useVar) + '</span>' : '')
            + '<span class="lp-ans-value">' + valHtml(value === undefined ? '' : value, !!a.isFormula) + '</span></div>';
        }).join('') + '</div>';
      } else {
        var prompt = txt(it, ['prompt', 'ja', 'label', 'question', 'text']);
        var value2 = pick(it, ['value', 'answer', 'en']);
        inner = (prompt ? '<span class="lp-ans-prompt">' + esc(prompt) + '</span>' : '')
          + '<span class="lp-ans-value">' + valHtml(value2 === undefined ? '' : value2, !!it.isFormula) + '</span>';
      }
      var note = txt(it, ['note']);
      return '<div class="lp-ans-item">'
        + (no ? '<span class="lp-ans-no">' + esc(no) + '</span>' : '')
        + '<div class="lp-ans-main">' + inner
        + (note ? '<div class="lp-ans-note">' + esc(note) + '</div>' : '')
        + '</div></div>';
    }).join('') + '</div>';
  }
  function fillRowsHtml(rows, cols, showAnswers) {
    return '<div class="lp-fill-grid lp-fill-grid--' + esc(cols) + '">' + rows.map(function (it) {
      var no = txt(it, ['no']);
      var hint = txt(it, ['hint']);
      var ans = showAnswers ? txt(it, ['answer', 'value']) : '';
      var slot = showAnswers
        ? '<span class="lp-fill-slot lp-fill-slot--filled"><span class="lp-fill-word">' + esc(ans) + '</span></span>'
        : '<span class="lp-fill-slot"><span class="lp-fill-hint">' + (hint ? '(' + esc(hint) + ')' : '') + '</span></span>';
      return '<div class="lp-fill-item">'
        + (no ? '<span class="lp-fill-no">' + esc(no) + '</span>' : '')
        + '<span class="lp-fill-before">' + esc(txt(it, ['before'])) + '</span>'
        + slot
        + '<span class="lp-fill-after">' + esc(txt(it, ['after'])) + '</span></div>';
    }).join('') + '</div>';
  }
  function quizTableHtml(section, filled) {
    var headers = arr(section.headers);
    var head = headers.length
      ? '<thead><tr>' + headers.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead>' : '';
    var rows = arr(section.rows).map(function (row) {
      var cells = arr(row.cells);
      var tds = cells.map(function (cell) {
        if (cell && typeof cell === 'object') {
          if (cell.dash) return '<td class="lp-qt-dash">—</td>';
          if (!filled && cell.hint) {
            return '<td class="lp-qt-hintcell"><span class="lp-qt-hint">' + esc(cell.hint) + '</span><span class="lp-qt-blank lp-qt-blank--hint"></span></td>';
          }
          var v = txt(cell, ['value', 'answer', 'text']);
          var k = txt(cell, ['kana']);
          if (v && k) {
            return '<td class="lp-qt-anscell"><strong class="lp-qt-answord">' + esc(v) + '</strong><span class="lp-qt-anskana">' + esc(k) + '</span></td>';
          }
          return '<td>' + (v ? esc(v) : '<span class="lp-qt-blank"></span>') + '</td>';
        }
        if (cell === '—' || cell === '―' || cell === '-') return '<td class="lp-qt-dash">—</td>';
        return '<td>' + (filled && cell ? esc(cell) : '<span class="lp-qt-blank"></span>') + '</td>';
      }).join('');
      return '<tr><th scope="row">' + esc(txt(row, ['label', 'name'])) + '</th>' + tds + '</tr>';
    }).join('');
    var compactCls = section.compact ? ' lp-qt-table--compact' : '';
    return '<table class="lp-qt-table' + compactCls + '">' + head + '<tbody>' + rows + '</tbody></table>';
  }

  function answerSectionHtml(section) {
    var title = txt(section, ['title', 'heading']);
    var out = '<section class="lp-ans-section">'
      + (title ? '<h3 class="lp-ans-title">' + formatFormulaHtml(title) + '</h3>' : '');
    var kind = section.kind || '';
    if (kind === 'table' && Array.isArray(section.rows)) {
      out += quizTableHtml(section, true);
    } else if (kind === 'fill' && (section.rows || section.items)) {
      out += fillRowsHtml(section.rows || section.items, num(section.columns || section.cols, 2), true);
    } else if (Array.isArray(section.items)) {
      out += answerItemsHtml(section.items, num(section.columns || section.cols, 2), section.varLabels === true);
    } else if (Array.isArray(section.rows)) {
      out += answerItemsHtml(section.rows, num(section.columns || section.cols, 2), section.varLabels === true);
    }
    var note = txt(section, ['note']);
    if (note) out += '<p class="lp-ans-secnote">' + esc(note) + '</p>';
    return out + '</section>';
  }
  function answerSheet(page) {
    if (Array.isArray(page.series) && Array.isArray(page.parallel)) return circuitAnswerTableHtml(page);
    return '<div class="lp-answer-sheet">' + arr(page.sections).map(answerSectionHtml).join('') + '</div>';
  }

  // ============================================================ 凸レンズ
  // レンズ作図用の小さな矢じり（viewBox単位が小さいため回路図用とは別サイズ）
  function lensArrowHead(x, y, dirName, cls) {
    var pts = { right: [[0, 0], [-0.95, -0.36], [-0.95, 0.36]], left: [[0, 0], [0.95, -0.36], [0.95, 0.36]], down: [[0, 0], [-0.36, -0.95], [0.36, -0.95]], up: [[0, 0], [-0.36, 0.95], [0.36, 0.95]] };
    var p = pts[dirName] || pts.up;
    var s = '';
    for (var i = 0; i < p.length; i++) s += (i ? ' ' : '') + r2(x + p[i][0]) + ',' + r2(y + p[i][1]);
    return '<polygon class="' + cls + '" points="' + s + '"/>';
  }

  function lensCaseSvg(cs, isAnswer) {
    var g = cs.grid || {};
    var cols = num(g.cols, 26), rows = num(g.rows, 10);
    var lensX = num(g.lensX, cols / 2), f = num(g.f, 4);
    var objX = num(g.objX, lensX - 6), objH = num(g.objH, 3);
    var axisY = rows / 2;
    var topY = axisY - objH;
    var s = '<svg class="lp-lens-svg" viewBox="0 0 ' + r2(cols) + ' ' + r2(rows) + '" role="img" aria-hidden="true">';
    var i;
    for (i = 1; i < cols; i++) {
      s += '<line class="lp-lens-gridline" x1="' + i + '" y1="0" x2="' + i + '" y2="' + r2(rows) + '"/>';
    }
    for (i = 1; i < rows; i++) {
      s += '<line class="lp-lens-gridline" x1="0" y1="' + i + '" x2="' + r2(cols) + '" y2="' + i + '"/>';
    }
    s += '<line class="lp-lens-axis" x1="0" y1="' + r2(axisY) + '" x2="' + r2(cols) + '" y2="' + r2(axisY) + '"/>';
    // 凸レンズ（両凸）
    var lensTop = axisY - rows * 0.42, lensBot = axisY + rows * 0.42, bulge = Math.max(0.7, f * 0.22);
    s += '<path class="lp-lens-glass" d="M' + r2(lensX) + ' ' + r2(lensTop)
      + ' Q' + r2(lensX + bulge) + ' ' + r2(axisY) + ' ' + r2(lensX) + ' ' + r2(lensBot)
      + ' Q' + r2(lensX - bulge) + ' ' + r2(axisY) + ' ' + r2(lensX) + ' ' + r2(lensTop) + ' Z"/>';
    s += '<line class="lp-lens-center" x1="' + r2(lensX) + '" y1="' + r2(lensTop) + '" x2="' + r2(lensX) + '" y2="' + r2(lensBot) + '"/>';
    // 焦点 F / 2F
    [[lensX - f, 'F'], [lensX + f, 'F'], [lensX - 2 * f, '2F'], [lensX + 2 * f, '2F']].forEach(function (fl) {
      if (fl[0] < 0.2 || fl[0] > cols - 0.2) return;
      s += '<circle class="lp-lens-focus" cx="' + r2(fl[0]) + '" cy="' + r2(axisY) + '" r="0.22"/>';
      s += svgText(fl[0], axisY + 0.85, 'lp-svg-label lp-lens-focuslabel', 'middle', esc(fl[1]));
    });
    // 物体（太い上向き矢印）
    s += '<line class="lp-lens-object" x1="' + r2(objX) + '" y1="' + r2(axisY) + '" x2="' + r2(objX) + '" y2="' + r2(topY) + '"/>';
    s += lensArrowHead(objX, topY, 'up', 'lp-lens-objecthead');
    if (!isAnswer) return s + '</svg>';

    var a = lensX - objX;
    function line(cls, x1, y1, x2, y2) {
      return '<line class="' + cls + '" x1="' + r2(x1) + '" y1="' + r2(y1) + '" x2="' + r2(x2) + '" y2="' + r2(y2) + '"/>';
    }
    function ray2(cls, pts) {
      var d = '';
      for (var k = 0; k < pts.length; k++) d += (k ? 'L' : 'M') + r2(pts[k][0]) + ' ' + r2(pts[k][1]);
      return '<path class="' + cls + '" d="' + d + '"/>';
    }
    // (x0,y0) から方向 (dx,dy) へ進み描画枠の縁で止まる点
    function edgePoint(x0, y0, dx, dy) {
      var t = Infinity, k;
      if (dx > 0) t = Math.min(t, (cols - 0.4 - x0) / dx);
      if (dx < 0) t = Math.min(t, (0.4 - x0) / dx);
      if (dy > 0) t = Math.min(t, (rows - 0.4 - y0) / dy);
      if (dy < 0) t = Math.min(t, (0.4 - y0) / dy);
      if (!isFinite(t) || t < 0) t = 0;
      return [x0 + dx * t, y0 + dy * t];
    }
    if (Math.abs(a - f) < 1e-9) {
      // 焦点上: 2本の光線は平行に進む
      var e1 = edgePoint(lensX, topY, f, objH);
      var e2 = edgePoint(lensX, axisY, a, objH);
      s += ray2('lp-lens-ray', [[objX, topY], [lensX, topY], e1]);
      s += ray2('lp-lens-ray', [[objX, topY], [lensX, axisY], e2]);
      s += svgText((lensX + e1[0]) / 2, Math.max(0.8, e1[1] - 0.6), 'lp-lens-note', 'middle', '像はできない');
    } else {
      var b = (a * f) / (a - f);
      var imgX = lensX + b;
      var imgTipY = axisY + objH * b / a; // b<0 のとき虚像先端はレンズ左上に来る
      var real = b > 0;
      if (real) {
        // 光線1: 光軸に平行 → レンズで屈折 → 右焦点を通って像の先端へ
        s += ray2('lp-lens-ray', [[objX, topY], [lensX, topY], [imgX, imgTipY], edgePoint(imgX, imgTipY, imgX - lensX, imgTipY - topY)]);
        // 光線2: レンズの中心を通って直進 → 像の先端へ
        s += ray2('lp-lens-ray', [[objX, topY], [lensX, axisY], [imgX, imgTipY], edgePoint(imgX, imgTipY, imgX - objX, imgTipY - topY)]);
        // 光線3: 左焦点を通ってレンズへ → レンズで屈折して光軸に平行に像の先端へ
        if (lensX - f > objX) {
          s += ray2('lp-lens-ray lp-lens-ray--thin', [[objX, topY], [lensX - f, axisY], [lensX, imgTipY], [imgX, imgTipY], edgePoint(imgX, imgTipY, 1, 0)]);
        }
        // 実像（倒立・太実線）
        s += '<line class="lp-lens-image" x1="' + r2(imgX) + '" y1="' + r2(axisY) + '" x2="' + r2(imgX) + '" y2="' + r2(imgTipY) + '"/>';
        s += lensArrowHead(imgX, imgTipY, 'down', 'lp-lens-imagehead');
        s += svgText(imgX, axisY + (imgTipY > axisY ? -0.55 : 1.05), 'lp-lens-note', 'middle', '実像');
      } else {
        // 光線1: 光軸に平行 → レンズで屈折 → 右焦点(lensX+f, axisY)を通って右下へ
        s += ray2('lp-lens-ray', [[objX, topY], [lensX, topY], edgePoint(lensX, topY, f, objH)]);
        // 光線2: レンズの中心を通ってそのまま直進
        s += ray2('lp-lens-ray', [[objX, topY], [lensX, axisY], edgePoint(lensX, axisY, a, objH)]);
        // 虚像先端へ向かう逆延長の破線（2本の屈折後光線と一直線）
        s += ray2('lp-lens-ray-ext', [[lensX, topY], [imgX, imgTipY]]);
        s += ray2('lp-lens-ray-ext', [[objX, topY], [imgX, imgTipY]]);
        s += '<line class="lp-lens-image lp-lens-image--virtual" x1="' + r2(imgX) + '" y1="' + r2(axisY) + '" x2="' + r2(imgX) + '" y2="' + r2(imgTipY) + '"/>';
        s += lensArrowHead(imgX, imgTipY, 'up', 'lp-lens-imagehead lp-lens-imagehead--virtual');
        s += svgText(imgX, Math.max(0.75, imgTipY - 0.5), 'lp-lens-note', 'middle', '虚像');
      }
    }
    return s + '</svg>';
  }
  function convexLens(page) {
    var isAnswer = page.isAnswer === true || page.answer === true;
    var out = '';
    if (page.lead) out += '<p class="lp-lens-lead">' + esc(page.lead) + '</p>';
    out += '<div class="lp-lens-cases">';
    arr(page.cases).forEach(function (cs, ci) {
      var prompts = arr(cs.prompts).length ? cs.prompts : arr(cs.blanks || cs.items || cs.questions);
      var items = prompts.map(function (p) {
        var label = txt(p, ['label', 'prompt', 'title']);
        var answer = txt(p, ['answer', 'value']);
        var unit = txt(p, ['unit']);
        if (isAnswer) {
          return '<div class="lp-lens-item"><span class="lp-lens-item-label">' + esc(label) + '</span>'
            + '<span class="lp-lens-item-line lp-lens-item-line--filled">' + esc(answer) + esc(unit ? ' ' + unit : '') + '</span></div>';
        }
        return '<div class="lp-lens-item"><span class="lp-lens-item-label">' + esc(label) + '</span>'
          + '<span class="lp-lens-item-line"></span>' + (unit ? '<span class="lp-lens-item-unit">' + esc(unit) + '</span>' : '') + '</div>';
      }).join('');
      var title = txt(cs, ['title', 'label', 'name']);
      out += '<section class="lp-lens-case">'
        + '<div class="lp-lens-left">'
        + '<h3 class="lp-lens-title">' + esc((ci + 1) + '. ' + title) + '</h3>'
        + '<div class="lp-lens-items">' + items + '</div>'
        + (txt(cs, ['note']) ? '<p class="lp-lens-casenote">' + esc(txt(cs, ['note'])) + '</p>' : '')
        + '</div>'
        + '<div class="lp-lens-right">' + lensCaseSvg(cs, isAnswer) + '</div>'
        + '</section>';
    });
    return out + '</div>';
  }

  // ============================================================ 化学まとめ
  function chemistryGroupTable(rows, gcols, heading, colHeaders, symPct) {
    var list = arr(rows);
    var cols = Math.max(1, num(gcols, 2));
    var sp = num(symPct, 34);
    var np = Math.round((100 / cols) * (100 - sp) / 100 * 100) / 100;
    var wp = Math.round((100 / cols) * sp / 100 * 100) / 100;
    var cg = '<colgroup>';
    for (var c = 0; c < cols; c++) {
      cg += '<col style="width:' + np + '%"><col style="width:' + wp + '%">';
    }
    cg += '</colgroup>';

    var thead = '<thead>';
    if (heading) {
      thead += '<tr class="lp-chem-grphead"><th colspan="' + (cols * 2) + '">' + esc(heading) + '</th></tr>';
    }
    if (Array.isArray(colHeaders) && colHeaders.length >= 2) {
      thead += '<tr class="lp-chem-colhead">';
      for (var h = 0; h < cols; h++) {
        var pairCls = h > 0 ? ' class="lp-chem-pairstart"' : '';
        thead += '<th scope="col"' + pairCls + '>' + esc(colHeaders[0]) + '</th>'
          + '<th scope="col" class="lp-chem-symhead">' + esc(colHeaders[1]) + '</th>';
      }
      thead += '</tr>';
    }
    thead += '</thead>';

    var rowCount = Math.ceil(list.length / cols);
    var tbody = '<tbody>';
    for (var r = 0; r < rowCount; r++) {
      tbody += '<tr>';
      for (var k = 0; k < cols; k++) {
        var idx = r * cols + k;
        var pairCls2 = k > 0 ? ' lp-chem-pairstart' : '';
        if (idx < list.length) {
          var it = list[idx];
          var name = typeof it === 'string' ? it : txt(it, ['name', 'label']);
          var symbol = typeof it === 'string' ? '' : txt(it, ['symbol', 'formula', 'value']);
          tbody += '<td class="lp-chem-namecell' + pairCls2 + '">' + esc(name) + '</td>'
            + '<td class="lp-chem-symcell">' + formatFormulaHtml(symbol) + '</td>';
        } else {
          tbody += '<td class="lp-chem-empty' + pairCls2 + '"></td><td class="lp-chem-empty"></td>';
        }
      }
      tbody += '</tr>';
    }
    tbody += '</tbody>';
    return '<table class="lp-chem-tbl">' + cg + thead + tbody + '</table>';
  }

  function chemistrySummary(page) {
    return '<div class="lp-chem">' + arr(page.sections).map(function (section) {
      var title = txt(section, ['title', 'heading']);
      var groups = arr(section.groups);
      var colHeaders = section.colHeaders || null;
      var out = '<section class="lp-chem-section">'
        + (title ? '<h3 class="lp-chem-title">' + esc(title) + '</h3>' : '');
      if (groups.length) {
        out += '<div class="lp-chem-groups">' + groups.map(function (g) {
          var heading = txt(g, ['heading', 'title', 'label']);
          var rows = g.rows || g.items || [];
          var gcols = num(g.cols || g.columns, 2);
          var grpCls = 'lp-chem-group' + (g.fullWidth ? ' lp-chem-group--full' : '');
          return '<div class="' + grpCls + '">'
            + chemistryGroupTable(rows, gcols, heading, g.colHeaders || colHeaders, g.symPct || section.symPct)
            + '</div>';
        }).join('') + '</div>';
      } else if (Array.isArray(section.items) || Array.isArray(section.rows)) {
        var its = section.items || section.rows;
        out += '<div class="lp-chem-group lp-chem-group--full">'
          + chemistryGroupTable(its, num(section.columns || section.cols, 3), '', colHeaders, section.symPct)
          + '</div>';
      }
      return out + '</section>';
    }).join('') + '</div>';
  }

  // 羽賀の鬼イラスト（人称代名詞の格順「は・が・の・お(を)・に・のもの」覚え方コーナー：シュール板書風）
  function hagaOniHtml(section) {
    var caption = txt(section, ['caption']) || '羽賀の鬼';
    var speech = txt(section, ['speech']) || 'これは俺のものだ！';
    var svg = '<svg class="lp-oni-svg" viewBox="0 0 280 148" role="img" aria-label="本とペンを抱えて「これは俺のものだ！」と主張する羽賀の鬼">'
      // ゆる手描き四角吹き出し
      + '<path class="lp-oni-bubble" d="M138 16 Q198 13 262 17 Q266 38 261 60 Q204 63 152 60 L124 68 L142 54 Q136 36 138 16 Z"/>'
      + '<text class="lp-oni-speech" x="200" y="43" text-anchor="middle">' + esc(speech) + '</text>'
      // ゆる細い体（お豆シルエット）
      + '<path class="lp-oni-face" d="M52 72 Q50 96 54 112 L90 112 Q94 96 92 72 Q72 68 52 72 Z"/>'
      // ゆる虎柄パンツ
      + '<path class="lp-oni-pants" d="M53 98 Q72 101 91 98 L90 112 L54 112 Z"/>'
      + '<path class="lp-oni-line" d="M62 100 L64 111 M74 100 L72 111 M84 100 L86 111"/>'
      // ちょこん足
      + '<path class="lp-oni-limb" d="M63 112 L62 122 L56 122 M81 112 L82 122 L88 122"/>'
      // ちょこん小角2本
      + '<path class="lp-oni-horn" d="M58 26 L54 12 L64 24 Z"/>'
      + '<path class="lp-oni-horn" d="M86 26 L90 12 L80 24 Z"/>'
      // ゆる楕円顔
      + '<path class="lp-oni-face" d="M47 46 C46 28 58 24 72 24 C86 24 98 28 97 46 C96 64 85 71 72 71 C59 71 48 64 47 46 Z"/>'
      // ぐるぐる落書き前髪
      + '<path class="lp-oni-limb" d="M52 30 C54 22 61 23 62 30 C66 21 78 21 82 30 C84 23 91 23 92 30"/>'
      // 真顔ジト目
      + '<line class="lp-oni-limb" x1="54" y1="43" x2="66" y2="43"/>'
      + '<circle class="lp-oni-eye" cx="60" cy="46" r="1.8"/>'
      + '<line class="lp-oni-limb" x1="78" y1="43" x2="90" y2="43"/>'
      + '<circle class="lp-oni-eye" cx="84" cy="46" r="1.8"/>'
      // 無表情な真一文字口＋ちいさな牙1本
      + '<line class="lp-oni-limb" x1="62" y1="57" x2="82" y2="57"/>'
      + '<polygon class="lp-oni-fang" points="75,57 79,57 77,61.5"/>'
      // ガッチリ抱えた本
      + '<rect class="lp-oni-book" x="57" y="75" width="30" height="26" rx="1.5"/>'
      + '<line class="lp-oni-line" x1="63" y1="75" x2="63" y2="101"/>'
      + '<text class="lp-oni-booktext" x="75" y="92" text-anchor="middle">本</text>'
      // 細長い両腕で本をガード＆右手でペン
      + '<path class="lp-oni-limb" d="M52 78 Q42 86 58 88"/>'
      + '<path class="lp-oni-limb" d="M92 78 Q106 82 104 64"/>'
      + '<g transform="translate(106,50) rotate(16)">'
      + '<rect class="lp-oni-item" x="-2.6" y="-13" width="5.2" height="24" rx="1"/>'
      + '<polygon class="lp-oni-item" points="-2.6,-13 2.6,-13 0,-20"/>'
      + '<polygon class="lp-oni-eye" points="-1,-17.5 1,-17.5 0,-20"/>'
      + '</g>'
      + '<circle class="lp-oni-item" cx="104" cy="63" r="3.8"/>'
      // 鬼の絵の真下に「羽賀の鬼」
      + '<text class="lp-oni-cap-svg" x="72" y="140" text-anchor="middle">' + esc(caption) + '</text>'
      + '</svg>';

    var steps = [
      { key: 'は・が', sub: '羽賀', role: '主格（〜は・〜が）' },
      { key: 'の', sub: 'の', role: '所有格（〜の）' },
      { key: 'お(を)・に', sub: '鬼', role: '目的格（〜を・〜に）' },
      { key: 'のもの', sub: 'のもの', role: '所有代名詞（〜のもの）' }
    ];
    var guide = '<div class="lp-oni-guide">'
      + '<div class="lp-oni-guide-title">覚え方：は・が・の・お(を)・に・のもの</div>'
      + '<div class="lp-oni-steps">'
      + steps.map(function (st) {
        return '<div class="lp-oni-step"><span class="lp-oni-key">' + esc(st.key) + '</span>'
          + '<span class="lp-oni-sub">（' + esc(st.sub) + '）</span>'
          + '<span class="lp-oni-arrow">→</span>'
          + '<span class="lp-oni-role">' + esc(st.role) + '</span></div>';
      }).join('')
      + '</div></div>';

    return '<div class="lp-oni-box">'
      + '<div class="lp-oni-fig">' + svg + '</div>'
      + guide + '</div>';
  }

  // ============================================================ 確認テスト
  function quizSectionHtml(section) {
    var title = txt(section, ['title', 'heading']);
    var kind = section.kind || 'grid';
    if (kind === 'haga-oni') {
      return '<section class="lp-qs-section lp-qs-section--oni">'
        + (title ? '<h3 class="lp-qs-title">' + esc(title) + '</h3>' : '')
        + hagaOniHtml(section)
        + '</section>';
    }
    var out = '<section class="lp-qs-section">'
      + (title ? '<h3 class="lp-qs-title">' + esc(title) + '</h3>' : '');
    if (kind === 'table') {
      out += quizTableHtml(section, false);
    } else if (kind === 'fill') {
      out += fillRowsHtml(section.items || section.rows || [], num(section.columns || section.cols, 2), false);
    } else {
      var cols = num(section.columns || section.cols, 2);
      var items = section.items || section.rows || [];
      out += '<div class="lp-qs-grid" style="--lp-cols:' + esc(cols) + '">' + arr(items).map(function (it) {
        var no = txt(it, ['no']);
        var prompt = txt(it, ['prompt', 'ja', 'text', 'label', 'question']);
        return '<div class="lp-qs-item">'
          + '<span class="lp-qs-item-head">' + (no ? '<span class="lp-qs-no">' + esc(no) + '</span>' : '')
          + esc(prompt) + '</span>'
          + '<span class="lp-qs-line"></span></div>';
      }).join('') + '</div>';
    }
    return out + '</section>';
  }
  function quizSheet(page) {
    var out = '';
    if (page.lead) out += '<p class="lp-qs-lead">' + esc(page.lead) + '</p>';
    return out + arr(page.sections).map(quizSectionHtml).join('');
  }

  // ============================================================ 人称代名詞
  function pronounGuide(page) {
    var headers = arr(page.headers);
    var head = headers.length
      ? '<thead><tr>' + headers.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead>' : '';
    var prevGroup = null;
    var rows = arr(page.rows).map(function (row) {
      var group = txt(row, ['group']);
      var cls = group && group !== prevGroup ? ' class="lp-pronoun-groupstart"' : '';
      prevGroup = group || prevGroup;
      var cells = arr(row.forms).map(function (f) {
        var kana = txt(f, ['kana']);
        return '<td><span class="lp-pronoun-top"><strong class="lp-pronoun-word">' + esc(txt(f, ['word', 'value'])) + '</strong>'
          + (kana ? '<span class="lp-pronoun-kana">' + esc(kana) + '</span>' : '') + '</span>'
          + '<span class="lp-pronoun-ja">' + esc(txt(f, ['ja', 'label'])) + '</span></td>';
      }).join('');
      return '<tr' + cls + '><th scope="row"><span class="lp-pronoun-group">' + esc(group) + '</span>'
        + esc(txt(row, ['label', 'name'])) + '</th>' + cells + '</tr>';
    }).join('');
    var out = '<table class="lp-pronoun-table">' + head + '<tbody>' + rows + '</tbody></table>';
    if (page.note) out += '<p class="lp-pronoun-note">' + esc(page.note) + '</p>';
    var pr = page.practice;
    if (pr) {
      out += '<section class="lp-pronoun-practice">'
        + (txt(pr, ['title']) ? '<h3 class="lp-pronoun-practice-title">' + esc(txt(pr, ['title'])) + '</h3>' : '')
        + fillRowsHtml(pr.items || pr.rows || [], num(pr.cols || pr.columns, 2), false)
        + '</section>';
    }
    return out;
  }

  // ============================================================ 英語まとめ
  function englishVocabGuide(page) {
    var mode = page.mode || 'guide'; // 'guide' | 'quiz' | 'answer'
    var leadHtml = page.lead ? '<p class="lp-vocab-lead">' + esc(page.lead) + '</p>' : '';
    var wrapCls = 'lp-vocab' + (mode !== 'guide' ? ' lp-vocab--' + esc(mode) : '');
    return leadHtml + '<div class="' + wrapCls + '">' + arr(page.sections).map(function (section) {
      var title = txt(section, ['title', 'heading']);
      var cols = num(section.cols || section.columns, 3);
      var items = arr(section.items);
      return '<section class="lp-vocab-section">'
        + (title ? '<h3 class="lp-vocab-title">' + esc(title) + '</h3>' : '')
        + '<div class="lp-vocab-grid" data-lp-cols="' + esc(cols) + '" style="--lp-cols:' + esc(cols) + '">'
        + items.map(function (it) {
          var ja = txt(it, ['ja', 'jp', 'label', 'name', 'num']);
          var en = txt(it, ['en', 'word', 'value', 'text']);
          var sub = txt(it, ['sub']);
          var tip = txt(it, ['tip', 'note']);
          var brk = it.newRow ? ' lp-vocab-item--break' : '';
          if (mode === 'quiz') {
            return '<div class="lp-vocab-item lp-vocab-item--quiz' + brk + '">'
              + '<span class="lp-vocab-rowline"><span class="lp-vocab-ja">' + esc(ja) + '</span>'
              + '<span class="lp-vocab-blank"></span></span></div>';
          }
          if (mode === 'answer') {
            return '<div class="lp-vocab-item lp-vocab-item--ans' + brk + '">'
              + '<span class="lp-vocab-rowline"><span class="lp-vocab-ja">' + esc(ja) + '</span>'
              + '<span class="lp-vocab-en lp-ans-value"><strong>' + esc(en) + '</strong></span></span></div>';
          }
          return '<div class="lp-vocab-item lp-ev-item' + brk + '">'
            + '<span class="lp-vocab-rowline lp-ev-rowline"><span class="lp-vocab-ja">' + esc(ja) + '</span>'
            + '<span class="lp-vocab-en"><strong>' + esc(en) + '</strong>'
            + (sub ? '<span class="lp-vocab-sub">' + esc(sub) + '</span>' : '')
            + '</span></span>'
            + (tip ? '<span class="lp-vocab-tip lp-ev-tip">' + esc(tip) + '</span>' : '')
            + '</div>';
        }).join('')
        + '</div></section>';
    }).join('') + '</div>';
  }

  // ============================================================ ローマ字表
  function romajiCell(cell, isPractice) {
    if (!cell) return '<td class="lp-romaji-empty"></td>';
    if (typeof cell === 'string') {
      return isPractice
        ? '<td class="lp-romaji-writecell"><span class="lp-romaji-writebox"></span></td>'
        : '<td><strong class="lp-romaji-main">' + esc(cell) + '</strong></td>';
    }
    var kana = txt(cell, ['kana']);
    if (isPractice) {
      return '<td class="lp-romaji-writecell"><span class="lp-romaji-kana lp-romaji-kana--prompt">' + esc(kana) + '</span>'
        + '<span class="lp-romaji-writebox"></span></td>';
    }
    var main = txt(cell, ['hepburn', 'main', 'romaji', 'value']);
    var kunrei = txt(cell, ['kunrei']);
    return '<td><span class="lp-romaji-kana">' + esc(kana) + '</span>'
      + '<strong class="lp-romaji-main">' + esc(main) + '</strong>'
      + (kunrei && kunrei !== main ? '<span class="lp-romaji-kunrei">（' + esc(kunrei) + '）</span>' : '')
      + '</td>';
  }
  function romajiTable(page) {
    var isPractice = page.mode === 'practice';
    var vowels = arr(page.vowels);
    var out = '<div class="lp-romaji' + (isPractice ? ' lp-romaji--practice' : '') + '">';
    if (page.note) out += '<p class="lp-romaji-note">' + esc(page.note) + '</p>';
    var head = '<thead><tr><th scope="col" class="lp-romaji-corner"></th>';
    vowels.forEach(function (v) {
      head += '<th scope="col"><span class="lp-romaji-vowelkana">' + esc(txt(v, ['kana'])) + '</span>'
        + (isPractice ? '' : '<span class="lp-romaji-vowelromaji">' + esc(txt(v, ['upper'])) + ' / ' + esc(txt(v, ['lower'])) + '</span>')
        + '</th>';
    });
    if (arr(page.rows).some(function (r) { return arr(r.yoon).length; })) {
      head += '<th scope="col" colspan="3" class="lp-romaji-yoonhead">拗音</th>';
    }
    head += '</tr></thead>';
    var body = arr(page.rows).map(function (row) {
      var mainCells = arr(row.main);
      var cells = '';
      for (var i = 0; i < 5; i++) cells += romajiCell(mainCells[i] || null, isPractice);
      var yoon = arr(row.yoon);
      for (var j = 0; j < 3; j++) {
        // 拗音の無い行も空セル3つを必ず出力し、右端の外枠を揃える
        if (yoon[j]) cells += romajiCell(yoon[j], isPractice);
        else cells += '<td class="lp-romaji-empty"></td>';
      }
      return '<tr><th scope="row" class="lp-romaji-rowhead"><span class="lp-romaji-rowkana">'
        + esc(txt(row, ['label', 'kana'])) + '</span>'
        + (isPractice ? '' : '<span class="lp-romaji-rowromaji">' + esc(txt(row, ['upper'])) + ' / ' + esc(txt(row, ['lower'])) + '</span>')
        + '</th>' + cells + '</tr>';
    }).join('');
    out += '<table class="lp-romaji-table' + (isPractice ? ' lp-romaji-table--practice' : '') + '">' + head + '<tbody>' + body + '</tbody></table>';
    var rules = arr(page.rules);
    if (rules.length) {
      out += '<div class="lp-romaji-rules">' + rules.map(function (rule) {
        return '<section class="lp-romaji-rule"><h3 class="lp-romaji-ruletitle">' + esc(txt(rule, ['title']))
          + '</h3><p class="lp-romaji-ruletext">' + esc(txt(rule, ['text'])) + '</p>'
          + (txt(rule, ['example']) ? '<p class="lp-romaji-ruleex">' + esc(txt(rule, ['example'])) + '</p>' : '')
          + '</section>';
      }).join('') + '</div>';
    }
    return out + '</div>';
  }

  // ============================================================ 都道府県
  function pathBounds(d) {
    var nums = String(d || '').match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (var i = 0; i + 1 < nums.length; i += 2) {
      var x = Number(nums[i]), y = Number(nums[i + 1]);
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    return { minX: minX, minY: minY, maxX: maxX, maxY: maxY };
  }
  function japanPrefectures(page, material) {
    var map = page.map || {};
    if (!map.prefectures && material && material.map) map = material.map;
    var prefs = arr(map.prefectures).slice().sort(function (a, b) {
      return num(a.code || a.no || a.id, 0) - num(b.code || b.no || b.id, 0);
    });
    var isAnswer = page.isAnswer === true || page.answer === true;
    var viewBox = page.viewBox || map.viewBox || '0 0 540 500';
    var out = '';
    if (page.lead) out += '<p class="lp-jp-lead">' + esc(page.lead) + '</p>';
    var svg = '<svg class="lp-jp-map" viewBox="' + esc(viewBox) + '" role="img" aria-hidden="true">';
    // 引き出し線（下地）
    prefs.forEach(function (p) {
      var leader = p.leader;
      if (Array.isArray(leader) && leader.length >= 2) {
        svg += '<line class="lp-jp-leader" x1="' + r2(leader[0]) + '" y1="' + r2(leader[1]) + '" x2="' + r2(p.labelX) + '" y2="' + r2(p.labelY) + '"/>';
      } else if (leader && typeof leader === 'object') {
        var lx = pick(leader, ['x1', 'x', 'fromX']), ly = pick(leader, ['y1', 'y', 'fromY']);
        var tx = pick(leader, ['x2', 'labelX']), ty = pick(leader, ['y2', 'labelY']);
        svg += '<line class="lp-jp-leader" x1="' + r2(lx) + '" y1="' + r2(ly) + '" x2="' + r2(tx === undefined ? p.labelX : tx) + '" y2="' + r2(ty === undefined ? p.labelY : ty) + '"/>';
      }
    });
    prefs.forEach(function (p) {
      svg += '<path class="lp-jp-pref" d="' + esc(txt(p, ['d', 'path'])) + '"/>';
    });
    var inset = map.insetBox || page.insetBox;
    if (inset) {
      svg += '<rect class="lp-jp-inset" x="' + r2(inset.x) + '" y="' + r2(inset.y) + '" width="' + r2(inset.w) + '" height="' + r2(inset.h) + '"/>';
      // 問題ページでは都道府県名のネタバレになるためインセットの県名ラベルは解答ページのみ表示する
      if (isAnswer && inset.label) svg += svgText(num(inset.x, 0) + num(inset.w, 0) / 2, num(inset.y, 0) + 10, 'lp-jp-insetlabel', 'middle', esc(inset.label));
    }
    prefs.forEach(function (p) {
      if (p.insetBox) {
        var ib = p.insetBox;
        svg += '<rect class="lp-jp-inset" x="' + r2(ib.x) + '" y="' + r2(ib.y) + '" width="' + r2(ib.w) + '" height="' + r2(ib.h) + '"/>';
      }
      var no = txt(p, ['code', 'no', 'id']);
      var lx = num(p.labelX, NaN), ly = num(p.labelY, NaN);
      if (!isFinite(lx)) {
        var b = pathBounds(p.d), lp = (p.label && typeof p.label === 'object') ? p.label : {};
        lx = num(pick(p, ['labelX']) !== undefined ? p.labelX : lp.x, (b.minX + b.maxX) / 2);
        ly = num(pick(p, ['labelY']) !== undefined ? p.labelY : lp.y, (b.minY + b.maxY) / 2);
      }
      if (no) svg += svgText(lx, ly, 'lp-jp-label', 'middle', esc(no));
    });
    svg += '</svg>';
    // 解答欄は地方単位で列をまたがないよう縦3列へ振り分ける（47都道府県では 14 / 16 / 17）
    var hasRegion = prefs.some(function (p) { return !!txt(p, ['region']); });
    var cols = [[], [], []];
    if (hasRegion) {
      var groups = [];
      prefs.forEach(function (p) {
        var reg = txt(p, ['region']);
        var last = groups[groups.length - 1];
        if (!last || last.region !== reg) groups.push({ region: reg, items: [p] });
        else last.items.push(p);
      });
      var target = Math.ceil(prefs.length / 3);
      var colIdx = 0;
      groups.forEach(function (g, gi) {
        if (colIdx < 2 && cols[colIdx].length > 0) {
          var remainingGroups = groups.length - gi;
          var remainingCols = 3 - colIdx;
          if (remainingGroups <= remainingCols - 1 || cols[colIdx].length + g.items.length > target + 1) {
            colIdx += 1;
          }
        }
        g.items.forEach(function (item, ii) {
          // 列内の先頭行には余白を入れず、同一列内で新しい地方が始まる先頭行のみ余白区切りを付ける
          var isNew = ii === 0 && cols[colIdx].length > 0;
          cols[colIdx].push({ pref: item, newRegion: isNew });
        });
      });
    } else {
      var rowsPerCol = Math.max(1, Math.ceil(prefs.length / 3));
      prefs.forEach(function (p, i) {
        var ci = Math.min(2, Math.floor(i / rowsPerCol));
        cols[ci].push({ pref: p, newRegion: false });
      });
    }
    var colHtml = cols.map(function (col) {
      var itemsHtml = col.map(function (entry) {
        var p = entry.pref;
        var no = txt(p, ['code', 'no', 'id']);
        var cls = (entry.newRegion ? ' lp-jp-ans--newregion' : '') + (isAnswer ? ' lp-jp-ans--solved' : '');
        var nameHtml;
        if (isAnswer) {
          var kana = txt(p, ['kana', 'reading', 'furigana']);
          nameHtml = '<span class="lp-jp-name">'
            + (kana
              ? '<ruby class="lp-jp-ruby">' + esc(txt(p, ['name'])) + '<rt>' + esc(kana) + '</rt></ruby>'
              : '<span>' + esc(txt(p, ['name'])) + '</span>')
            + '</span>';
        } else {
          nameHtml = '<span class="lp-jp-blank"></span>';
        }
        return '<div class="lp-jp-ans' + cls + '"><span class="lp-jp-no">' + esc(no) + '</span>' + nameHtml + '</div>';
      }).join('');
      return '<div class="lp-jp-col">' + itemsHtml + '</div>';
    }).join('');
    return out + '<div class="lp-jp-layout"><div class="lp-jp-mapwrap">' + svg + '</div>'
      + '<div class="lp-jp-answers">' + colHtml + '</div></div>';
  }

  // ============================================================ 天気記号・風力・雲のミニ図鑑
  function wxSymbolSvg(type, cls, ariaLabel) {
    // 気象庁・日本式天気記号（viewBox 0 0 44 44、外円 cx=22 cy=22 r=16、完全モノクロ）
    var inner = '';
    if (type === 'clear') {
      // 快晴：白丸
      inner = '<circle cx="22" cy="22" r="16" fill="#fff" stroke="#111" stroke-width="2.2"/>';
    } else if (type === 'sunny') {
      // 晴れ：白丸に中央縦線1本
      inner = '<circle cx="22" cy="22" r="16" fill="#fff"/>'
        + '<line x1="22" y1="6" x2="22" y2="38" stroke="#111" stroke-width="2.2" clip-path="url(#lp-wx-clip)"/>'
        + '<circle cx="22" cy="22" r="16" fill="none" stroke="#111" stroke-width="2.2"/>';
    } else if (type === 'cloudy') {
      // くもり：二重丸
      inner = '<circle cx="22" cy="22" r="16" fill="#fff" stroke="#111" stroke-width="2.2"/>'
        + '<circle cx="22" cy="22" r="9.5" fill="none" stroke="#111" stroke-width="2.2"/>';
    } else if (type === 'rain') {
      // 雨：全体を黒塗り
      inner = '<circle cx="22" cy="22" r="16" fill="#111" stroke="#111" stroke-width="2.2"/>';
    } else if (type === 'snow') {
      // 雪：水平線1本（横）＋斜め2本（60°・120°）の3本交差（縦線は入れない）
      inner = '<circle cx="22" cy="22" r="16" fill="#fff"/>'
        + '<g stroke="#111" stroke-width="2.1" clip-path="url(#lp-wx-clip)">'
        + '<line x1="6" y1="22" x2="38" y2="22"/>'
        + '<line x1="14" y1="8.14" x2="30" y2="35.86"/>'
        + '<line x1="14" y1="35.86" x2="30" y2="8.14"/>'
        + '</g>'
        + '<circle cx="22" cy="22" r="16" fill="none" stroke="#111" stroke-width="2.2"/>';
    } else if (type === 'fog') {
      // 霧：白丸の中心に小さい黒丸（外円半径の約0.35倍）
      inner = '<circle cx="22" cy="22" r="16" fill="#fff" stroke="#111" stroke-width="2.2"/>'
        + '<circle cx="22" cy="22" r="5.6" fill="#111"/>';
    } else if (type === 'graupel') {
      // あられ：3頂点が円周に内接する白抜き正三角形 △
      inner = '<circle cx="22" cy="22" r="16" fill="#fff"/>'
        + '<g clip-path="url(#lp-wx-clip)">'
        + '<polygon points="22,6.2 8.32,29.9 35.68,29.9" fill="#fff" stroke="#111" stroke-width="2.1" stroke-linejoin="miter"/>'
        + '</g>'
        + '<circle cx="22" cy="22" r="16" fill="none" stroke="#111" stroke-width="2.2"/>';
    } else if (type === 'hail') {
      // ひょう：3頂点が円周に内接する黒塗り正三角形 ▲
      inner = '<circle cx="22" cy="22" r="16" fill="#fff"/>'
        + '<g clip-path="url(#lp-wx-clip)">'
        + '<polygon points="22,6.2 8.32,29.9 35.68,29.9" fill="#111" stroke="#111" stroke-width="1.6" stroke-linejoin="miter"/>'
        + '</g>'
        + '<circle cx="22" cy="22" r="16" fill="none" stroke="#111" stroke-width="2.2"/>';
    } else if (type === 'thunder') {
      // 雷：上半分が白、下半分が黒塗り
      inner = '<circle cx="22" cy="22" r="16" fill="#fff"/>'
        + '<g clip-path="url(#lp-wx-clip)">'
        + '<rect x="6" y="22" width="32" height="16" fill="#111"/>'
        + '<line x1="6" y1="22" x2="38" y2="22" stroke="#111" stroke-width="1.8"/>'
        + '</g>'
        + '<circle cx="22" cy="22" r="16" fill="none" stroke="#111" stroke-width="2.2"/>';
    } else if (type === 'drizzle') {
      // 霧雨：黒丸（●）の右下にカタカナ「キ」
      inner = '<circle cx="17.5" cy="19.5" r="13.2" fill="#111" stroke="#111" stroke-width="2"/>'
        + '<text x="35.2" y="38.8" text-anchor="middle" font-size="14.5" font-weight="800" fill="#111">キ</text>';
    } else if (type === 'sleet') {
      // みぞれ：下半分黒塗り、上半分は中心から左上(120°)と右上(60°)への斜め2本（V字）のみ
      inner = '<circle cx="22" cy="22" r="16" fill="#fff"/>'
        + '<g clip-path="url(#lp-wx-clip)">'
        + '<rect x="6" y="22" width="32" height="16" fill="#111"/>'
        + '<line x1="6" y1="22" x2="38" y2="22" stroke="#111" stroke-width="1.8"/>'
        + '<line x1="22" y1="22" x2="14" y2="8.14" stroke="#111" stroke-width="2.1"/>'
        + '<line x1="22" y1="22" x2="30" y2="8.14" stroke="#111" stroke-width="2.1"/>'
        + '</g>'
        + '<circle cx="22" cy="22" r="16" fill="none" stroke="#111" stroke-width="2.2"/>';
    } else if (type === 'haze') {
      // 煙霧：白丸の中に横向きの「∞」（左右の楕円2つが中央で接する形）
      inner = '<circle cx="22" cy="22" r="16" fill="#fff" stroke="#111" stroke-width="2.2"/>'
        + '<ellipse cx="15.8" cy="22" rx="6.2" ry="4.6" fill="none" stroke="#111" stroke-width="2"/>'
        + '<ellipse cx="28.2" cy="22" rx="6.2" ry="4.6" fill="none" stroke="#111" stroke-width="2"/>';
    }
    return '<svg class="' + esc(cls) + '" viewBox="0 0 44 44" role="img" aria-label="' + esc(ariaLabel) + '">' + inner + '</svg>';
  }

  function wxForceSvg(force) {
    // 日本式矢羽根（北の風の例・風力0〜6）。風力1は先端より内側、風力2〜6は先端から等間隔に同じ長さの羽を右側へ
    if (force === 0) {
      return '<svg class="lp-wx-force-svg" viewBox="0 0 46 74" role="img" aria-label="風力0 無風">'
        + '<text x="23" y="30" text-anchor="middle" font-size="8.8" font-weight="700" fill="#666">無風</text>'
        + '<circle cx="23" cy="60" r="7" fill="#fff" stroke="#111" stroke-width="2.1"/>'
        + '</svg>';
    }
    var barbs = '';
    if (force === 1) {
      // 風力1：棒の先端(y=8)より約18%内側(y=16.5)に羽1本
      barbs = '<line x1="15" y1="16.5" x2="34.5" y2="12.5"/>';
    } else {
      // 風力2〜6：先端(y=9.5)から等間隔(6.8)で同じ長さの羽を右側へ
      for (var i = 0; i < force; i++) {
        var y = 9.5 + i * 6.8;
        barbs += '<line x1="15" y1="' + r2(y) + '" x2="34.5" y2="' + r2(y - 4) + '"/>';
      }
    }
    return '<svg class="lp-wx-force-svg" viewBox="0 0 46 74" role="img" aria-label="風力' + force + ' 羽' + force + '本">'
      + '<g stroke="#111" stroke-width="2.1" stroke-linecap="round">'
      + '<line x1="15" y1="53" x2="15" y2="8"/>'
      + barbs
      + '</g>'
      + '<circle cx="15" cy="60" r="7" fill="#fff" stroke="#111" stroke-width="2.1"/>'
      + '</svg>';
  }

  function weatherGuide(page) {
    var symbols = [
      { type: 'clear', name: '快晴', hint: '白丸（雲量 0〜1）' },
      { type: 'sunny', name: '晴れ', hint: '縦線1本（雲量 2〜8）' },
      { type: 'cloudy', name: 'くもり', hint: '二重丸（雲量 9〜10）' },
      { type: 'rain', name: '雨', hint: '全体を黒塗り' },
      { type: 'snow', name: '雪', hint: '横線＋斜め2本の米印' },
      { type: 'fog', name: '霧', hint: '白丸の中心に小黒丸' },
      { type: 'graupel', name: 'あられ', hint: '円に内接する白抜き△' },
      { type: 'hail', name: 'ひょう', hint: '円に内接する黒塗り▲' },
      { type: 'thunder', name: '雷', hint: '上＝白・下半分を黒塗り' },
      { type: 'drizzle', name: '霧雨', hint: '黒丸の右下に「キ」' },
      { type: 'sleet', name: 'みぞれ', hint: '上＝V字2本・下＝黒塗り' },
      { type: 'haze', name: '煙霧', hint: '白丸の中に横向きの∞' }
    ];
    var forces = [
      { n: 0, label: '無風' },
      { n: 1, label: '羽1（内側）' },
      { n: 2, label: '羽2本' },
      { n: 3, label: '羽3本' },
      { n: 4, label: '羽4本' },
      { n: 5, label: '羽5本' },
      { n: 6, label: '羽6本' }
    ];
    var checks = [
      { no: '(1)', type: 'cloudy', label: '問題1の天気記号' },
      { no: '(2)', type: 'thunder', label: '問題2の天気記号' },
      { no: '(3)', type: 'sleet', label: '問題3の天気記号' }
    ];

    // 共通の円内クリップ定義（IDは lp-wx- プレフィックスで衝突回避）
    var defsSvg = '<svg class="lp-wx-defs" width="0" height="0" aria-hidden="true">'
      + '<defs><clipPath id="lp-wx-clip"><circle cx="22" cy="22" r="16"/></clipPath></defs>'
      + '</svg>';

    // セクション01：天気記号 4列×3行
    var sec1 = '<section class="lp-wx-sec">'
      + '<div class="lp-wx-sechead"><span class="lp-wx-secnum">01</span>'
      + '<h3 class="lp-wx-sectitle">天気記号（気象庁・日本式 12種）</h3><span class="lp-wx-secrule"></span></div>'
      + '<div class="lp-wx-grid">'
      + symbols.map(function (s) {
        return '<div class="lp-wx-card">'
          + wxSymbolSvg(s.type, 'lp-wx-icon', s.name + 'の天気記号')
          + '<div class="lp-wx-cardtext">'
          + '<span class="lp-wx-name">' + esc(s.name) + '</span>'
          + '<span class="lp-wx-hint">' + esc(s.hint) + '</span>'
          + '</div></div>';
      }).join('')
      + '</div></section>';

    // セクション02：風向・風力の読み方（左：北西の風・風力4 / 右：風力0〜6一覧）
    var windDirSvg = '<svg class="lp-wx-wind-svg" viewBox="0 0 252 146" role="img" aria-label="北西の風・風力4の読み方図解">'
      + '<defs>'
      + '<marker id="lp-wx-wind-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">'
      + '<path d="M 1 1.5 L 8.5 5 L 1 8.5 Z" fill="#333"/>'
      + '</marker>'
      + '</defs>'
      // 16方位コンパス（中心 68, 75）
      + '<circle cx="68" cy="75" r="46" fill="#fff" stroke="#bbb" stroke-width="1.2"/>'
      + '<circle cx="68" cy="75" r="32" fill="none" stroke="#ddd" stroke-width="0.9" stroke-dasharray="2.5 2.5"/>'
      + '<g stroke="#bbb" stroke-width="0.9">'
      + '<line x1="68" y1="29" x2="68" y2="121"/>'
      + '<line x1="22" y1="75" x2="114" y2="75"/>'
      + '<line x1="35.5" y1="42.5" x2="100.5" y2="107.5"/>'
      + '<line x1="100.5" y1="42.5" x2="35.5" y2="107.5"/>'
      + '</g>'
      + '<g stroke="#e0e0e0" stroke-width="0.8">'
      + '<line x1="50.4" y1="32.5" x2="85.6" y2="117.5"/>'
      + '<line x1="85.6" y1="32.5" x2="50.4" y2="117.5"/>'
      + '<line x1="25.5" y1="57.4" x2="110.5" y2="92.6"/>'
      + '<line x1="25.5" y1="92.6" x2="110.5" y2="57.4"/>'
      + '</g>'
      // 方位ラベル
      + '<text x="68" y="21" text-anchor="middle" font-size="10" font-weight="800" fill="#111">北</text>'
      + '<text x="68" y="135" text-anchor="middle" font-size="9.5" font-weight="700" fill="#555">南</text>'
      + '<text x="13" y="78.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="#555">西</text>'
      + '<text x="123" y="78.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="#555">東</text>'
      // 北西ハイライトピル（モノクロ黒）
      + '<rect x="5" y="19" width="28" height="14" rx="7" fill="#111"/>'
      + '<text x="19" y="29.2" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff">北西</text>'
      // 風の流れ破線矢印（北西→南東）
      + '<line x1="25" y1="54" x2="87" y2="116" stroke="#444" stroke-width="1.9" stroke-dasharray="4 2.5" marker-end="url(#lp-wx-wind-arrow)"/>'
      // 北西の風・風力4の矢羽根（棒：中心から北西へ、羽：進行方向の左側＝右上側へ同じ長さの羽4本）
      + '<g stroke="#111" stroke-width="2.2" stroke-linecap="round">'
      + '<line x1="61.3" y1="68.3" x2="34" y2="41"/>'
      + '<line x1="34" y1="41" x2="43.5" y2="28.5"/>'
      + '<line x1="38.2" y1="45.2" x2="47.7" y2="32.7"/>'
      + '<line x1="42.4" y1="49.4" x2="51.9" y2="36.9"/>'
      + '<line x1="46.6" y1="53.6" x2="56.1" y2="41.1"/>'
      + '</g>'
      // 中心の天気記号（晴れ）
      + '<circle cx="68" cy="75" r="9.5" fill="#fff" stroke="#111" stroke-width="2.1"/>'
      + '<line x1="68" y1="65.5" x2="68" y2="84.5" stroke="#111" stroke-width="2.1"/>'
      // 右側解説テキスト（モノクロ）
      + '<rect x="135" y="10" width="112" height="21" rx="3.5" fill="#111"/>'
      + '<text x="191" y="24" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">北西の風・風力4</text>'
      + '<circle cx="140" cy="48" r="2.5" fill="#111"/>'
      + '<text x="147" y="51.2" font-size="9" font-weight="800" fill="#111">風向（16方位）</text>'
      + '<text x="140" y="65.5" font-size="8.2" fill="#333">吹いてくる向きに</text>'
      + '<text x="140" y="77.5" font-size="8.2" fill="#333">矢羽根を伸ばす。</text>'
      + '<circle cx="140" cy="96.5" r="2.5" fill="#111"/>'
      + '<text x="147" y="99.7" font-size="9" font-weight="800" fill="#111">風力（0〜12）</text>'
      + '<text x="140" y="114" font-size="8.2" fill="#333">羽の本数で表す</text>'
      + '<text x="140" y="126" font-size="7.7" fill="#333">（1〜6は進行方向の左側、</text>'
      + '<text x="144" y="137" font-size="7.7" fill="#333">7〜12は両側）</text>'
      + '</svg>';

    var sec2 = '<section class="lp-wx-sec">'
      + '<div class="lp-wx-sechead"><span class="lp-wx-secnum">02</span>'
      + '<h3 class="lp-wx-sectitle">風向・風力の読み方（日本式・矢羽根 0〜6）</h3><span class="lp-wx-secrule"></span></div>'
      + '<div class="lp-wx-wind">'
      + '<div class="lp-wx-wind-dir">' + windDirSvg + '</div>'
      + '<div class="lp-wx-wind-force">'
      + '<div class="lp-wx-force-head"><span>風力 0〜6 の矢羽根（北の風の例）</span>'
      + '<span class="lp-wx-force-note">羽の本数＝風力（7以上は両側）</span></div>'
      + '<div class="lp-wx-force-grid">'
      + forces.map(function (f) {
        return '<div class="lp-wx-force-card">'
          + '<span class="lp-wx-force-badge">' + f.n + '</span>'
          + wxForceSvg(f.n)
          + '<span class="lp-wx-force-label">' + esc(f.label) + '</span>'
          + '</div>';
      }).join('')
      + '</div></div></div></section>';

    // セクション03：雲の種類と高度（断面図・完全モノクロ階調・乱層雲は下層〜中層下部2〜4kmまで厚み）
    var cloudSvg = '<svg class="lp-wx-cloud-svg" viewBox="0 0 744 282" role="img" aria-label="雲の種類と高度の断面イラスト">'
      + '<defs>'
      + '<linearGradient id="lp-wx-sky-grad" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="#e5e5e5"/><stop offset="50%" stop-color="#f3f3f3"/><stop offset="100%" stop-color="#ffffff"/>'
      + '</linearGradient>'
      + '<linearGradient id="lp-wx-nimbostratus-grad" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="#dedede"/><stop offset="55%" stop-color="#bdbdbd"/><stop offset="100%" stop-color="#8c8c8c"/>'
      + '</linearGradient>'
      + '<linearGradient id="lp-wx-cumulonimbus-grad" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#efefef"/><stop offset="85%" stop-color="#c8c8c8"/><stop offset="100%" stop-color="#8f8f8f"/>'
      + '</linearGradient>'
      + '<linearGradient id="lp-wx-cumulus-grad" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="#ffffff"/><stop offset="76%" stop-color="#ffffff"/><stop offset="100%" stop-color="#dfdfdf"/>'
      + '</linearGradient>'
      + '<linearGradient id="lp-wx-ground-grad" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="#555555"/><stop offset="100%" stop-color="#2b2b2b"/>'
      + '</linearGradient>'
      + '</defs>'
      // 空背景と高度軸サイドバー
      + '<rect x="86" y="0" width="658" height="260" fill="url(#lp-wx-sky-grad)"/>'
      + '<rect x="0" y="0" width="86" height="282" fill="#f7f7f7"/>'
      + '<line x1="86" y1="0" x2="86" y2="282" stroke="#888" stroke-width="1.2"/>'
      // 高度層バー（濃淡モノクロ）
      + '<rect x="6" y="16" width="4" height="116" rx="2" fill="#222"/>'
      + '<text x="20" y="54" font-size="11" font-weight="800" fill="#111">上層</text>'
      + '<text x="20" y="68" font-size="9" font-weight="700" fill="#444">5〜13 km</text>'
      + '<rect x="12" y="96" width="4" height="104" rx="2" fill="#666"/>'
      + '<text x="20" y="152" font-size="11" font-weight="800" fill="#222">中層</text>'
      + '<text x="20" y="166" font-size="9" font-weight="700" fill="#444">2〜7 km</text>'
      + '<rect x="6" y="200" width="4" height="60" rx="2" fill="#999"/>'
      + '<text x="20" y="226" font-size="11" font-weight="800" fill="#333">下層</text>'
      + '<text x="20" y="240" font-size="9" font-weight="700" fill="#444">0〜2 km</text>'
      // 高度目盛り・ガイド線
      + '<g font-size="8.8" font-weight="700" fill="#444" text-anchor="end">'
      + '<line x1="81" y1="16" x2="744" y2="16" stroke="#999" stroke-width="0.9" stroke-dasharray="4 3"/>'
      + '<text x="79" y="19.5">13km</text>'
      + '<line x1="81" y1="96" x2="744" y2="96" stroke="#999" stroke-width="0.9" stroke-dasharray="4 3"/>'
      + '<text x="79" y="99.5">7km</text>'
      + '<line x1="81" y1="132" x2="744" y2="132" stroke="#bbb" stroke-width="0.8" stroke-dasharray="3 3"/>'
      + '<text x="79" y="135.5">5km</text>'
      + '<line x1="81" y1="200" x2="744" y2="200" stroke="#999" stroke-width="0.9" stroke-dasharray="4 3"/>'
      + '<text x="79" y="203.5">2km</text>'
      + '<text x="79" y="263" fill="#111">0km</text>'
      + '</g>'
      // 1. 巻雲（すじ雲・上層 5〜13km）
      + '<g>'
      + '<path d="M 114 66 C 146 54, 194 50, 248 44 C 272 41, 290 35, 302 26 C 284 42, 256 51, 214 57 C 172 62, 138 66, 114 66 Z" fill="#fff" stroke="#555" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M 142 80 C 182 72, 228 66, 282 58 C 304 55, 322 47, 336 39 C 316 56, 288 65, 246 71 C 202 77, 170 81, 142 80 Z" fill="#fff" stroke="#555" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M 188 48 C 214 41, 242 37, 272 29 C 250 39, 220 45, 188 48 Z" fill="#fff" stroke="#777" stroke-width="1"/>'
      + '<rect x="112" y="22" width="96" height="20" rx="10" fill="#fff" stroke="#222" stroke-width="1.2"/>'
      + '<text x="160" y="35.5" text-anchor="middle" font-size="10.2" font-weight="800" fill="#111">巻雲（すじ雲）</text>'
      + '</g>'
      // 2. 高積雲（ひつじ雲・中層上部 4〜7km付近に配置し、下の乱層雲と明瞭に分離）
      + '<g>'
      + '<g fill="#fff" stroke="#555" stroke-width="1.2">'
      + '<path d="M 244 122 C 244 115, 254 112, 262 115 C 268 110, 281 112, 283 120 C 288 122, 286 128, 279 128 L 248 128 C 243 128, 241 124, 244 122 Z"/>'
      + '<path d="M 296 117 C 297 110, 308 107, 315 111 C 322 106, 334 109, 336 116 C 340 119, 338 124, 331 124 L 301 124 C 295 124, 293 120, 296 117 Z"/>'
      + '<path d="M 348 122 C 350 116, 360 113, 367 116 C 374 112, 385 115, 387 121 C 391 124, 389 129, 382 129 L 352 129 C 347 129, 345 125, 348 122 Z"/>'
      + '<path d="M 218 136 C 219 129, 230 126, 238 129 C 245 124, 258 127, 260 135 C 265 137, 263 144, 256 144 L 223 144 C 217 144, 215 139, 218 136 Z"/>'
      + '<path d="M 272 135 C 274 127, 286 124, 294 128 C 302 123, 316 126, 318 134 C 324 137, 322 144, 314 144 L 278 144 C 271 144, 269 139, 272 135 Z"/>'
      + '<path d="M 328 136 C 330 129, 341 126, 348 129 C 355 125, 367 128, 369 135 C 373 138, 371 144, 364 144 L 332 144 C 326 144, 325 139, 328 136 Z"/>'
      + '<path d="M 378 137 C 380 131, 390 129, 396 132 C 402 129, 412 131, 413 137 C 417 139, 415 144, 409 144 L 382 144 C 377 144, 376 140, 378 137 Z"/>'
      + '</g>'
      + '<g stroke="#bbb" stroke-width="1.5" stroke-linecap="round">'
      + '<line x1="224" y1="142" x2="254" y2="142"/>'
      + '<line x1="279" y1="142" x2="313" y2="142"/>'
      + '<line x1="333" y1="142" x2="363" y2="142"/>'
      + '<line x1="383" y1="142" x2="408" y2="142"/>'
      + '</g>'
      + '<rect x="268" y="82" width="114" height="20" rx="10" fill="#fff" stroke="#222" stroke-width="1.2"/>'
      + '<text x="325" y="95.5" text-anchor="middle" font-size="10.2" font-weight="800" fill="#111">高積雲（ひつじ雲）</text>'
      + '</g>'
      // 3. 積雲（わた雲・下層 0〜2km）
      + '<g>'
      + '<path d="M 118 236 C 111 236, 108 229, 113 223 C 113 214, 124 208, 134 211 C 139 199, 157 196, 168 204 C 176 195, 196 197, 202 209 C 214 207, 226 214, 226 224 C 232 228, 230 236, 222 236 Z" fill="url(#lp-wx-cumulus-grad)" stroke="#333" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<rect x="116" y="172" width="98" height="20" rx="10" fill="#fff" stroke="#222" stroke-width="1.2"/>'
      + '<text x="165" y="185.5" text-anchor="middle" font-size="10.2" font-weight="800" fill="#111">積雲（わた雲）</text>'
      + '</g>'
      // 4. 乱層雲（雨雲・下層〜中層下部 2〜4km付近まで厚みを持って広がる姿）
      + '<g>'
      + '<g stroke="#444" stroke-width="1.35" stroke-linecap="round">'
      + '<line x1="316" y1="221" x2="308" y2="254"/>'
      + '<line x1="334" y1="221" x2="326" y2="254"/>'
      + '<line x1="352" y1="221" x2="344" y2="254"/>'
      + '<line x1="370" y1="221" x2="362" y2="254"/>'
      + '<line x1="388" y1="221" x2="380" y2="254"/>'
      + '<line x1="406" y1="221" x2="398" y2="254"/>'
      + '<line x1="424" y1="221" x2="416" y2="254"/>'
      + '<line x1="442" y1="221" x2="434" y2="254"/>'
      + '<line x1="460" y1="221" x2="452" y2="254"/>'
      + '<line x1="478" y1="221" x2="470" y2="254"/>'
      + '</g>'
      // 下層(y=220)から中層下部(y=152、高度約4km)まで分厚く広がる乱層雲
      + '<path d="M 294 220 C 284 220, 282 206, 292 198 C 292 182, 306 168, 324 166 C 334 152, 362 147, 384 154 C 402 146, 434 148, 450 160 C 470 158, 490 169, 492 186 C 504 192, 504 220, 488 220 Z" fill="url(#lp-wx-nimbostratus-grad)" stroke="#333" stroke-width="1.45" stroke-linejoin="round"/>'
      // 厚みを示す内部の層状陰影線
      + '<path d="M 314 186 C 348 182, 398 182, 468 186" fill="none" stroke="#888" stroke-width="1.1" stroke-linecap="round" opacity="0.65"/>'
      + '<line x1="302" y1="215" x2="484" y2="215" stroke="#444" stroke-width="1.9" stroke-linecap="round"/>'
      // 乱層雲ラベル（雲本体の中央上部に白ピル黒枠で明瞭配置）
      + '<rect x="342" y="168" width="102" height="20" rx="10" fill="#fff" stroke="#222" stroke-width="1.2"/>'
      + '<text x="393" y="181.5" text-anchor="middle" font-size="10.2" font-weight="800" fill="#111">乱層雲（雨雲）</text>'
      + '</g>'
      // 5. 積乱雲（入道雲・下層〜上層かなとこ雲）
      + '<g>'
      + '<g stroke="#222" stroke-width="1.6" stroke-linecap="round">'
      + '<line x1="566" y1="226" x2="558" y2="255"/>'
      + '<line x1="582" y1="226" x2="574" y2="255"/>'
      + '<line x1="598" y1="226" x2="590" y2="255"/>'
      + '<line x1="636" y1="226" x2="628" y2="255"/>'
      + '<line x1="652" y1="226" x2="644" y2="255"/>'
      + '<line x1="668" y1="226" x2="660" y2="255"/>'
      + '</g>'
      + '<path d="M 550 224 C 538 224, 535 210, 545 202 C 542 187, 554 174, 567 172 C 558 156, 566 138, 581 132 C 572 116, 578 96, 594 89 C 582 76, 562 63, 540 55 C 526 50, 526 36, 544 32 C 574 26, 636 24, 686 28 C 716 30, 728 40, 718 51 C 706 63, 684 71, 668 83 C 684 93, 688 114, 677 129 C 692 139, 695 160, 683 175 C 697 181, 702 197, 692 209 C 698 216, 693 224, 682 224 Z" fill="url(#lp-wx-cumulonimbus-grad)" stroke="#222" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<g fill="none" stroke="#888" stroke-width="1.1" stroke-linecap="round">'
      + '<path d="M 594 89 C 606 84, 619 88, 624 98"/>'
      + '<path d="M 581 132 C 594 126, 610 131, 615 142"/>'
      + '<path d="M 652 127 C 640 123, 629 130, 627 141"/>'
      + '<path d="M 567 172 C 584 166, 600 172, 606 184"/>'
      + '</g>'
      + '<path d="M 552 220 L 680 220" stroke="#333" stroke-width="2.2" stroke-linecap="round"/>'
      // 白黒印刷で際立つ白抜き太黒枠の稲妻
      + '<polygon points="617,216 606,236 615,236 608,256 628,232 619,232 626,216" fill="#fff" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/>'
      + '<rect x="406" y="38" width="114" height="20" rx="10" fill="#fff" stroke="#111" stroke-width="1.2"/>'
      + '<text x="463" y="51.5" text-anchor="middle" font-size="10.2" font-weight="800" fill="#111">積乱雲（入道雲）</text>'
      + '</g>'
      // 地表シルエット
      + '<path d="M 86 262 Q 155 252, 220 259 T 360 258 T 520 256 T 650 259 T 744 255 L 744 282 L 86 282 Z" fill="url(#lp-wx-ground-grad)"/>'
      + '<line x1="86" y1="260" x2="744" y2="260" stroke="#333" stroke-width="1" opacity="0.45"/>'
      + '<g fill="#111" opacity="0.72">'
      + '<circle cx="132" cy="254" r="4"/><rect x="131" y="256" width="2" height="4"/>'
      + '<circle cx="142" cy="255" r="3.2"/><rect x="141" y="257" width="2" height="3"/>'
      + '<rect x="242" y="251" width="16" height="8"/><polygon points="240,251 250,245 260,251"/>'
      + '<rect x="262" y="254" width="10" height="5"/>'
      + '<circle cx="508" cy="253" r="3.8"/><circle cx="517" cy="254" r="3"/>'
      + '</g>'
      + '<text x="734" y="274" text-anchor="end" font-size="9" font-weight="700" fill="#e5e5e5">地上（0 km）</text>'
      + '</svg>';

    var sec3 = '<section class="lp-wx-sec">'
      + '<div class="lp-wx-sechead"><span class="lp-wx-secnum">03</span>'
      + '<h3 class="lp-wx-sectitle">雲の種類と高度（断面図）</h3><span class="lp-wx-secrule"></span></div>'
      + '<div class="lp-wx-cloud-frame">' + cloudSvg + '</div>'
      + '</section>';

    // セクション04：確認ミニチェック（3問）
    var sec4 = '<section class="lp-wx-sec">'
      + '<div class="lp-wx-sechead"><span class="lp-wx-secnum">04</span>'
      + '<h3 class="lp-wx-sectitle">確認ミニチェック（記号の天気名を書こう）</h3><span class="lp-wx-secrule"></span></div>'
      + '<div class="lp-wx-check">'
      + '<div class="lp-wx-check-grid">'
      + checks.map(function (c) {
        return '<div class="lp-wx-check-item">'
          + '<span class="lp-wx-check-num">' + esc(c.no) + '</span>'
          + wxSymbolSvg(c.type, 'lp-wx-check-icon', c.label)
          + '<span class="lp-wx-check-line"></span>'
          + '</div>';
      }).join('')
      + '</div>'
      + '<div class="lp-wx-check-foot">'
      + '<span>※ 気象庁の日本式天気記号・16方位・ビューフォート風力階級（0〜12）に基づく</span>'
      + '<span class="lp-wx-check-key">こたえ：(1) くもり　(2) 雷　(3) みぞれ</span>'
      + '</div></div></section>';

    return '<div class="lp-wx">' + defsSvg + sec1 + sec2 + sec3 + sec4 + '</div>';
  }

  // ============================================================ 高校英語 助動詞のまとめ
  // 先に HTML エスケープしてから **強調** と `語句` を安全にタグ化する
  function mvRichText(str) {
    var s = esc(str);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong class="lp-mv-em">$1</strong>');
    s = s.replace(/`([^`]+)`/g, '<code class="lp-mv-code">$1</code>');
    return s;
  }

  // 全ページ・独立セクションで完全同一の列幅を共有する <colgroup>
  var MV_COLGROUP = '<colgroup>'
    + '<col class="lp-mv-col-expr">'
    + '<col class="lp-mv-col-mean">'
    + '<col class="lp-mv-col-ex">'
    + '</colgroup>';

  function mvMeanHtml(row) {
    var tag = row.tag ? '<span class="lp-mv-tag">【' + esc(row.tag) + '】</span>' : '';
    var main = '<span class="lp-mv-mtxt">' + mvRichText(row.meaning || '') + '</span>';
    var note = row.note ? '<span class="lp-mv-note">（' + mvRichText(row.note) + '）</span>' : '';
    return tag + main + note;
  }

  function mvExprHtml(row, branchLabel, branchKind) {
    var pill = branchLabel
      ? '<span class="lp-mv-bpill lp-mv-bpill--' + esc(branchKind || 'basic') + '">' + esc(branchLabel) + '</span>'
      : '';
    var sub = row.sub ? ' <span class="lp-mv-expr-sub">' + esc(row.sub) + '</span>' : '';
    return '<div class="lp-mv-expr-in">' + pill
      + '<span class="lp-mv-expr-main">' + esc(row.expr || '') + '</span>'
      + sub + '</div>';
  }

  function mvGroupTbodyHtml(group) {
    var out = '<tbody class="lp-mv-group' + (group.subGroup ? ' lp-mv-group--sub' : '') + '">';
    if (group.sectionBanner) {
      var sb = group.sectionBanner;
      out += '<tr class="lp-mv-secbanner"><th scope="colgroup" colspan="3">'
        + '<span class="lp-mv-secbanner-in">'
        + (sb.no ? '<span class="lp-mv-secno">' + esc(sb.no) + '</span>' : '')
        + '<span class="lp-mv-sectitle">' + esc(sb.title || '') + '</span>'
        + '</span></th></tr>';
    }
    var gno = group.no ? '<span class="lp-mv-gno">' + esc(group.no) + '</span>' : '';
    var gsub = group.titleSub ? '<span class="lp-mv-gsub">' + esc(group.titleSub) + '</span>' : '';
    out += '<tr class="lp-mv-parent' + (group.subGroup ? ' lp-mv-parent--sub' : '') + '">'
      + '<th scope="rowgroup" colspan="3">'
      + '<span class="lp-mv-parent-in">'
      + '<span class="lp-mv-node" aria-hidden="true"></span>'
      + gno
      + '<span class="lp-mv-gtitle">' + esc(group.title || '') + '</span>'
      + gsub
      + '</span></th></tr>';

    var branches = arr(group.branches);
    // グループ内の全行数を数え、最終行を └（下端止め）にする
    var flat = [];
    for (var bi = 0; bi < branches.length; bi += 1) {
      var br = branches[bi] || {};
      var brows = arr(br.rows);
      for (var ri = 0; ri < brows.length; ri += 1) {
        flat.push({
          row: brows[ri] || {},
          isFirstInBranch: ri === 0,
          isBranchBreak: bi > 0 && ri === 0,
          branchLabel: ri === 0 ? (br.label || '') : '',
          branchKind: br.kind || 'basic'
        });
      }
    }
    for (var i = 0; i < flat.length; i += 1) {
      var item = flat[i];
      var isLast = i === flat.length - 1;
      var cls = 'lp-mv-row'
        + (item.isBranchBreak ? ' lp-mv-row--bbreak' : '')
        + (isLast ? ' lp-mv-row--last' : '');
      out += '<tr class="' + cls + '">'
        + '<th scope="row" class="lp-mv-expr">' + mvExprHtml(item.row, item.branchLabel, item.branchKind) + '</th>'
        + '<td class="lp-mv-mean">' + mvMeanHtml(item.row) + '</td>'
        + '<td class="lp-mv-ex">' + mvRichText(item.row.example || '') + '</td>'
        + '</tr>';
    }
    return out + '</tbody>';
  }

  function mvStandaloneHtml(st) {
    if (!st) return '';
    var rows = arr(st.rows);
    var bodyRows = rows.map(function (row, idx) {
      var isLast = idx === rows.length - 1;
      var cls = 'lp-mv-row lp-mv-row--st' + (isLast ? ' lp-mv-row--last' : '');
      return '<tr class="' + cls + '">'
        + '<th scope="row" class="lp-mv-expr">' + mvExprHtml(row, '', '') + '</th>'
        + '<td class="lp-mv-mean">' + mvMeanHtml(row) + '</td>'
        + '<td class="lp-mv-ex">' + mvRichText(row.example || '') + '</td>'
        + '</tr>';
    }).join('');
    return '<section class="lp-mv-standalone" aria-label="' + esc(st.title || '助動詞＋完了形') + '">'
      + '<div class="lp-mv-st-head">'
      + '<span class="lp-mv-st-left">'
      + (st.no ? '<span class="lp-mv-st-no">' + esc(st.no) + '</span>' : '')
      + '<span class="lp-mv-st-title">' + esc(st.title || '') + '</span>'
      + (st.subtitle ? '<span class="lp-mv-st-sub">— ' + esc(st.subtitle) + '</span>' : '')
      + '</span>'
      + '</div>'
      + '<table class="lp-mv-tbl lp-mv-tbl--standalone">' + MV_COLGROUP
      + '<tbody>' + bodyRows + '</tbody>'
      + '</table>'
      + '</section>';
  }

  function mvScaleBarHtml(bar) {
    if (!bar) return '';
    var items = arr(bar.items).map(function (it, idx) {
      var sep = idx > 0 ? '<span class="lp-mv-scale-sep" aria-hidden="true">＞</span>' : '';
      var suf = it.suffix ? '<span class="lp-mv-scale-suf">' + esc(it.suffix) + '</span>' : '';
      return sep + '<span class="lp-mv-scale-item lp-mv-scale-item--' + esc(it.level || 'mid') + '">'
        + '<span class="lp-mv-scale-word">' + esc(it.word || '') + '</span>' + suf + '</span>';
    }).join('');
    return '<div class="lp-mv-scale">'
      + '<span class="lp-mv-scale-label">' + esc(bar.label || '推量の確信度') + '</span>'
      + '<div class="lp-mv-scale-track">' + items + '</div>'
      + '</div>';
  }

  function modalVerbsGuide(page) {
    var headers = arr(page.headers);
    if (headers.length < 3) headers = ['助動詞・表現', '意味・ポイント', '例文'];
    var groups = arr(page.groups);
    var headRow = '<thead><tr>'
      + '<th scope="col">' + esc(headers[0]) + '</th>'
      + '<th scope="col">' + esc(headers[1]) + '</th>'
      + '<th scope="col">' + esc(headers[2]) + '</th>'
      + '</tr></thead>';
    var mainTable = '<table class="lp-mv-tbl">' + MV_COLGROUP + headRow
      + groups.map(mvGroupTbodyHtml).join('')
      + '</table>';
    var standalone = page.standalone ? mvStandaloneHtml(page.standalone) : '';
    var scaleBar = page.scaleBar ? mvScaleBarHtml(page.scaleBar) : '';
    return '<div class="lp-mv' + (page.standalone ? ' lp-mv--p2' : ' lp-mv--p1') + '">'
      + mainTable + standalone + scaleBar + '</div>';
  }

  // ============================================================ 文の要素（SVOCM）のまとめ
  // 先に HTML エスケープしてから **強調** と `語句` を安全にタグ化する
  function seRichText(str) {
    var s = esc(str);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong class="lp-se-em">$1</strong>');
    s = s.replace(/`([^`]+)`/g, '<code class="lp-se-code">$1</code>');
    return s;
  }

  var SE_COLGROUP = '<colgroup>'
    + '<col class="lp-se-col-form">'
    + '<col class="lp-se-col-point">'
    + '<col class="lp-se-col-ex">'
    + '</colgroup>';

  function seSeatHtml(seat) {
    return '<div class="lp-se-seat lp-se-seat--' + esc(seat.tone || 'noun') + '">'
      + '<div class="lp-se-seattop">'
      + '<span class="lp-se-seatel">' + esc(seat.el || '') + '</span>'
      + '<span class="lp-se-seatname">' + esc(seat.name || '') + '</span>'
      + '</div>'
      + '<div class="lp-se-seatcan">' + seRichText(seat.can || '') + '</div>'
      + '</div>';
  }

  function seMapHtml(map) {
    if (!map) return '';
    var seats = arr(map.seats).map(seSeatHtml).join('');
    var defs = arr(map.defs).map(function (d) {
      return '<span class="lp-se-def"><span class="lp-se-defkey">' + esc(d.term || '') + '</span>＝'
        + seRichText(d.text || '') + '</span>';
    }).join('');
    return '<div class="lp-se-map">'
      + '<div class="lp-se-maphead">'
      + '<span class="lp-se-maptitle">' + seRichText(map.title || '席（文の要素）と座れる品詞・句・節') + '</span>'
      + (map.lead ? '<span class="lp-se-maplead">' + seRichText(map.lead) + '</span>' : '')
      + '</div>'
      + '<div class="lp-se-seats">' + seats + '</div>'
      + (defs ? '<div class="lp-se-defs">' + defs + '</div>' : '')
      + '</div>';
  }

  function seRowHtml(row) {
    return '<tr class="lp-se-row">'
      + '<th scope="row" class="lp-se-form">' + seRichText(row.form || '') + '</th>'
      + '<td class="lp-se-point">' + seRichText(row.point || '') + '</td>'
      + '<td class="lp-se-ex">' + seRichText(row.example || '') + '</td>'
      + '</tr>';
  }

  function seBranchHtml(branch) {
    var rows = arr(branch.rows).map(seRowHtml).join('');
    return '<tbody class="lp-se-branch lp-se-branch--' + esc(branch.kind || 'noun') + '">'
      + '<tr class="lp-se-branchrow"><th scope="colgroup" colspan="3">'
      + '<span class="lp-se-branchin">'
      + (branch.label ? '<span class="lp-se-branchpill">' + esc(branch.label) + '</span>' : '')
      + '<span class="lp-se-branchname">' + esc(branch.name || '') + '</span>'
      + (branch.sub ? '<span class="lp-se-branchsub">' + seRichText(branch.sub) + '</span>' : '')
      + '</span></th></tr>'
      + rows + '</tbody>';
  }

  function seNotesHtml(notes) {
    var items = arr(notes);
    if (!items.length) return '';
    return '<tbody class="lp-se-memobody"><tr class="lp-se-memo"><td colspan="3">'
      + '<div class="lp-se-memoin">'
      + '<ul class="lp-se-memolist">'
      + items.map(function (n) { return '<li>' + seRichText(n) + '</li>'; }).join('')
      + '</ul></div></td></tr></tbody>';
  }

  function seSectionHtml(sec, headers) {
    var h = arr(headers);
    if (h.length < 3) h = ['品詞・カタチ', 'ポイント', '例文'];
    var body = '';
    if (arr(sec.branches).length) {
      body = arr(sec.branches).map(seBranchHtml).join('');
    } else {
      body = '<tbody class="lp-se-rows">' + arr(sec.rows).map(seRowHtml).join('') + '</tbody>';
    }
    body += seNotesHtml(sec.notes);
    return '<section class="lp-se-sec lp-se-sec--' + esc(sec.no || '') + '">'
      + '<div class="lp-se-sechead">'
      + '<div class="lp-se-secmain">'
      + '<span class="lp-se-secno">' + esc(sec.no || '') + '</span>'
      + '<span class="lp-se-sectitle">' + seRichText(sec.title || '') + '</span>'
      + (sec.seat ? '<span class="lp-se-secseat">' + seRichText(sec.seat) + '</span>' : '')
      + '</div>'
      + (sec.lead ? '<div class="lp-se-seclead">' + seRichText(sec.lead) + '</div>' : '')
      + '</div>'
      + '<table class="lp-se-tbl">' + SE_COLGROUP
      + '<thead><tr>'
      + '<th scope="col">' + esc(h[0]) + '</th>'
      + '<th scope="col">' + esc(h[1]) + '</th>'
      + '<th scope="col">' + esc(h[2]) + '</th>'
      + '</tr></thead>'
      + body + '</table></section>';
  }

  function seRulesHtml(rules) {
    var items = arr(rules);
    if (!items.length) return '';
    return '<div class="lp-se-rules">' + items.map(function (r) {
      return '<div class="lp-se-rule">'
        + '<div class="lp-se-rulehead">'
        + '<span class="lp-se-ruletitle">' + seRichText(r.title || '') + '</span>'
        + '</div>'
        + '<p class="lp-se-rulebody">' + seRichText(r.body || '') + '</p>'
        + '</div>';
    }).join('') + '</div>';
  }

  function sePatternsHtml(patterns) {
    if (!patterns) return '';
    var items = arr(patterns.items).map(function (it) {
      return '<div class="lp-se-pat">'
        + '<div class="lp-se-pathead">第' + esc(it.no || '') + '文型</div>'
        + '<div class="lp-se-patmain">' + esc(it.main || '') + '</div>'
        + '<div class="lp-se-patsub">' + seRichText(it.sub || '') + '</div>'
        + '</div>';
    }).join('');
    return '<div class="lp-se-patterns">'
      + '<div class="lp-se-patlabel">' + esc(patterns.label || '5文型の見分け') + '</div>'
      + '<div class="lp-se-pattrack">' + items + '</div>'
      + '</div>';
  }

  function sentenceElementsGuide(page) {
    var p = page || {};
    var isP2 = String(p.part) === '2' || /-p2$/.test(String(p.id || ''));
    var parts = '';
    if (p.map) parts += seMapHtml(p.map);
    parts += arr(p.sections).map(function (sec) { return seSectionHtml(sec, p.headers); }).join('');
    if (p.rules) parts += seRulesHtml(p.rules);
    if (p.patterns) parts += sePatternsHtml(p.patterns);
    return '<div class="lp-se ' + (isP2 ? 'lp-se--p2' : 'lp-se--p1')
      + (p.variant === 'basic' ? ' lp-se--basic' : '') + '">' + parts + '</div>';
  }

  // ============================================================ 振り分け
  function renderPageBody(page, material) {
    if (!page) return '';
    switch (page.kind) {
      case 'circuit-worksheet': return circuitWorksheet(page);
      case 'answer-sheet': return answerSheet(page);
      case 'convex-lens': return convexLens(page);
      case 'chemistry-summary': return chemistrySummary(page);
      case 'quiz-sheet': return quizSheet(page);
      case 'pronoun-guide': return pronounGuide(page);
      case 'english-vocab-guide': return englishVocabGuide(page);
      case 'romaji-table': return romajiTable(page);
      case 'japan-prefectures': return japanPrefectures(page, material);
      case 'weather-guide': return weatherGuide(page);
      case 'modal-verbs-guide': return modalVerbsGuide(page);
      case 'sentence-elements-guide': return sentenceElementsGuide(page);
      default: return '';
    }
  }

  return {
    renderPageBody: renderPageBody,
    formatFormulaHtml: formatFormulaHtml,
    esc: esc,
    circuitWorksheet: circuitWorksheet,
    answerSheet: answerSheet,
    convexLens: convexLens,
    chemistrySummary: chemistrySummary,
    quizSheet: quizSheet,
    pronounGuide: pronounGuide,
    englishVocabGuide: englishVocabGuide,
    romajiTable: romajiTable,
    japanPrefectures: japanPrefectures,
    weatherGuide: weatherGuide,
    modalVerbsGuide: modalVerbsGuide,
    sentenceElementsGuide: sentenceElementsGuide
  };
});
