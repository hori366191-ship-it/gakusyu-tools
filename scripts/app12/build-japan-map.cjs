#!/usr/bin/env node
/**
 * scripts/app12/build-japan-map.cjs
 *
 * 47都道府県テストの白地図データを Natural Earth から生成する。
 *
 *   入力: Natural Earth ne_10m_admin_1_states_provinces.geojson（Public Domain）
 *         https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
 *   出力: site/app12/japan-map-data.js
 *
 * 巨大な元 GeoJSON（約40MB）は OS の一時領域にだけダウンロードして処理し、
 * 完了後（異常時も含む）に削除する。リポジトリ内には残さない。
 * 市販教材やスキャン画像は一切使わない（出典は Natural Earth のみ）。
 *
 * 生成物は ES5 互換の IIFE で、window.GakusyuPrintExtraMaterials へ
 * 47都道府県テスト教材を pushUnique する（materials.js より先に読み込む想定）。
 *
 * 実行: node scripts/app12/build-japan-map.cjs
 */
'use strict';

var fs = require('fs');
var os = require('os');
var path = require('path');
var https = require('https');

var SOURCE_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson';
var OUTPUT = path.join(__dirname, '..', '..', 'site', 'app12', 'japan-map-data.js');

var VIEW_BOX = '0 0 540 500';
var MAINLAND_BOX = { x: 15, y: 12, w: 505, h: 476 };   // 本土（1〜46）の配置枠
var INSET_BOX = { x: 350, y: 365, w: 175, h: 120, label: '沖縄県' }; // 沖縄インセット
var INSET_PAD = 6;
var LAT_REF_MAINLAND = 35; // 本土の正距円筒投影で基準緯度35度
var LAT_REF_OKINAWA = 26;  // 沖縄インセットの基準緯度
var MIN_LABEL_DIST = 13;   // ラベル間最小距離(px)
var TARGET_MAX_BYTES = 175 * 1024; // 生成サイズの目安（上限204KB未満に収める）

/* ---------- 都道府県マスタ（JIS X 0401 コード順・ふりがな正確表記） ---------- */
var PREFECTURES = [
  { code: 1,  name: '北海道',   kana: 'ほっかいどう', en: 'Hokkaido', region: '北海道' },
  { code: 2,  name: '青森県',   kana: 'あおもりけん', en: 'Aomori', region: '東北' },
  { code: 3,  name: '岩手県',   kana: 'いわてけん',   en: 'Iwate', region: '東北' },
  { code: 4,  name: '宮城県',   kana: 'みやぎけん',   en: 'Miyagi', region: '東北' },
  { code: 5,  name: '秋田県',   kana: 'あきたけん',   en: 'Akita', region: '東北' },
  { code: 6,  name: '山形県',   kana: 'やまがたけん', en: 'Yamagata', region: '東北' },
  { code: 7,  name: '福島県',   kana: 'ふくしまけん', en: 'Fukushima', region: '東北' },
  { code: 8,  name: '茨城県',   kana: 'いばらきけん', en: 'Ibaraki', region: '関東' },
  { code: 9,  name: '栃木県',   kana: 'とちぎけん',   en: 'Tochigi', region: '関東' },
  { code: 10, name: '群馬県',   kana: 'ぐんまけん',   en: 'Gunma', region: '関東' },
  { code: 11, name: '埼玉県',   kana: 'さいたまけん', en: 'Saitama', region: '関東' },
  { code: 12, name: '千葉県',   kana: 'ちばけん',     en: 'Chiba', region: '関東' },
  { code: 13, name: '東京都',   kana: 'とうきょうと', en: 'Tokyo', region: '関東' },
  { code: 14, name: '神奈川県', kana: 'かながわけん', en: 'Kanagawa', region: '関東' },
  { code: 15, name: '新潟県',   kana: 'にいがたけん', en: 'Niigata', region: '中部' },
  { code: 16, name: '富山県',   kana: 'とやまけん',   en: 'Toyama', region: '中部' },
  { code: 17, name: '石川県',   kana: 'いしかわけん', en: 'Ishikawa', region: '中部' },
  { code: 18, name: '福井県',   kana: 'ふくいけん',   en: 'Fukui', region: '中部' },
  { code: 19, name: '山梨県',   kana: 'やまなしけん', en: 'Yamanashi', region: '中部' },
  { code: 20, name: '長野県',   kana: 'ながのけん',   en: 'Nagano', region: '中部' },
  { code: 21, name: '岐阜県',   kana: 'ぎふけん',     en: 'Gifu', region: '中部' },
  { code: 22, name: '静岡県',   kana: 'しずおかけん', en: 'Shizuoka', region: '中部' },
  { code: 23, name: '愛知県',   kana: 'あいちけん',   en: 'Aichi', region: '中部' },
  { code: 24, name: '三重県',   kana: 'みえけん',     en: 'Mie', region: '近畿' },
  { code: 25, name: '滋賀県',   kana: 'しがけん',     en: 'Shiga', region: '近畿' },
  { code: 26, name: '京都府',   kana: 'きょうとふ',   en: 'Kyoto', region: '近畿' },
  { code: 27, name: '大阪府',   kana: 'おおさかふ',   en: 'Osaka', region: '近畿' },
  { code: 28, name: '兵庫県',   kana: 'ひょうごけん', en: 'Hyogo', region: '近畿' },
  { code: 29, name: '奈良県',   kana: 'ならけん',     en: 'Nara', region: '近畿' },
  { code: 30, name: '和歌山県', kana: 'わかやまけん', en: 'Wakayama', region: '近畿' },
  { code: 31, name: '鳥取県',   kana: 'とっとりけん', en: 'Tottori', region: '中国' },
  { code: 32, name: '島根県',   kana: 'しまねけん',   en: 'Shimane', region: '中国' },
  { code: 33, name: '岡山県',   kana: 'おかやまけん', en: 'Okayama', region: '中国' },
  { code: 34, name: '広島県',   kana: 'ひろしまけん', en: 'Hiroshima', region: '中国' },
  { code: 35, name: '山口県',   kana: 'やまぐちけん', en: 'Yamaguchi', region: '中国' },
  { code: 36, name: '徳島県',   kana: 'とくしまけん', en: 'Tokushima', region: '四国' },
  { code: 37, name: '香川県',   kana: 'かがわけん',   en: 'Kagawa', region: '四国' },
  { code: 38, name: '愛媛県',   kana: 'えひめけん',   en: 'Ehime', region: '四国' },
  { code: 39, name: '高知県',   kana: 'こうちけん',   en: 'Kochi', region: '四国' },
  { code: 40, name: '福岡県',   kana: 'ふくおかけん', en: 'Fukuoka', region: '九州' },
  { code: 41, name: '佐賀県',   kana: 'さがけん',     en: 'Saga', region: '九州' },
  { code: 42, name: '長崎県',   kana: 'ながさきけん', en: 'Nagasaki', region: '九州' },
  { code: 43, name: '熊本県',   kana: 'くまもとけん', en: 'Kumamoto', region: '九州' },
  { code: 44, name: '大分県',   kana: 'おおいたけん', en: 'Oita', region: '九州' },
  { code: 45, name: '宮崎県',   kana: 'みやざきけん', en: 'Miyazaki', region: '九州' },
  { code: 46, name: '鹿児島県', kana: 'かごしまけん', en: 'Kagoshima', region: '九州' },
  { code: 47, name: '沖縄県',   kana: 'おきなわけん', en: 'Okinawa', region: '九州' }
];

/*
 * ラベル位置のオフセット[dx,dy]（県内代表点からの移動量）。
 * 密集県は海・余白側へ逃がし、leader（代表点への細い引き出し線）を引く。
 * 関東・関西・北陸・中部・四国・中国・九州の小県同士が重ならないよう調整する。
 */
var LABEL_OFFSETS = {
  8:  [8, -4],     // 茨城県: 東へ（太平洋側）
  10: [-8, -6],    // 群馬県: 北西へ
  11: [-14, 0],    // 埼玉県: 西へ
  12: [10, 10],    // 千葉県: 南東の太平洋へ
  // 東京都(13)は代表点のまま（埼玉のラベルを西へ逃がしたため干渉なし・引き出し線なし）
  14: [-10, 12],   // 神奈川県: 南西の相模湾側へ
  16: [12, -10],   // 富山県: 北東の富山湾へ
  17: [-6, -8],    // 石川県: 北の富山湾側へ
  18: [-12, -8],   // 福井県: 北西の若狭湾側へ
  19: [-16, 4],    // 山梨県: 西へ
  22: [0, 10],     // 静岡県: 南の駿河湾・遠州灘側へ
  23: [12, 2],     // 愛知県: 東の三河湾側へ
  24: [20, 14],    // 三重県: 南東の熊野灘側へ
  25: [-8, -6],    // 滋賀県: 琵琶湖側へ（湖面上で滋賀県を指す）
  26: [-12, -6],   // 京都府: 北西へ
  27: [-15, 6],    // 大阪府: 西の大阪湾上へ（湾側へすっきり出す）
  28: [-8, -2],    // 兵庫県: 西へ
  29: [18, 16],    // 奈良県: 南東へ
  30: [-4, 10],    // 和歌山県: 南の紀伊水道・太平洋側へ
  31: [0, -10],    // 鳥取県: 北の日本海へ
  34: [0, 10],     // 広島県: 南の瀬戸内・周防灘側へ
  37: [4, -8],     // 香川県: 北東の瀬戸内海側（小豆島付近の海上。岡山・徳島の海上側で中国地方内陸へ飛ばさない）
  38: [-14, -2],   // 愛媛県: 西へ
  41: [-8, -8],    // 佐賀県: 北西の有明海・玄界灘側へ
  42: [-10, 6]     // 長崎県: 西の五島灘・東シナ海側へ
};

/* 都道府県ごとの残す最低緯度（本土のバウンディングボックスを歪める遠隔離島を除く） */
var MIN_LATITUDE = {
  13: 34.5, // 東京都: 伊豆・小笠原諸島（34.5度以南）を除外
  46: 30.0  // 鹿児島県: トカラ列島以南（30度以南）を除外（種子島・屋久島は残す）
};
var DEFAULT_MIN_LATITUDE = 28.0; // 本土・主要島（佐渡・淡路・対馬・五島・隠岐・壱岐・天草・種子島・屋久島程度）を残し、28度以南の極小離島を除外

var MIN_AREA_MAINLAND = 2.0;  // 投影後面積(px^2)がこれ未満の豆粒島は除く
var MIN_AREA_OKINAWA = 2.5;

/* ---------------- ユーティリティ ---------------- */

function normalizeEn(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').replace(/^(.*?)\s+(Prefecture|Metropolis)$/i, '$1').trim();
}

function round1(v) { return Math.round(v * 10) / 10; }

function ringAreaAbs(ring) {
  var a = 0;
  for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return Math.abs(a / 2);
}

function ringBBox(ring) {
  var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (var i = 0; i < ring.length; i++) {
    var p = ring[i];
    if (p[0] < minX) minX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] > maxY) maxY = p[1];
  }
  return { minX: minX, minY: minY, maxX: maxX, maxY: maxY };
}

function ringCentroid(ring) {
  var a = 0, cx = 0, cy = 0;
  for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    var cross = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    a += cross;
    cx += (ring[j][0] + ring[i][0]) * cross;
    cy += (ring[j][1] + ring[i][1]) * cross;
  }
  a /= 2;
  if (Math.abs(a) < 1e-12) {
    var b = ringBBox(ring);
    return [(b.minX + b.maxX) / 2, (b.minY + b.maxY) / 2];
  }
  return [cx / (6 * a), cy / (6 * a)];
}

function pointInRing(x, y, ring) {
  var inside = false;
  for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    var intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInPolygon(x, y, polygon) {
  if (!pointInRing(x, y, polygon[0])) return false;
  for (var i = 1; i < polygon.length; i++) {
    if (pointInRing(x, y, polygon[i])) return false;
  }
  return true;
}

/* 面積重心が凹部に出る県のために、ポリゴン内で重心に最も近い格子点を代表点にする */
function representativePoint(polygon) {
  var c = ringCentroid(polygon[0]);
  if (pointInPolygon(c[0], c[1], polygon)) return c;
  var b = ringBBox(polygon[0]);
  var w = b.maxX - b.minX, h = b.maxY - b.minY;
  var step = Math.max(0.6, Math.min(w, h) / 36);
  var best = null, bestD = Infinity;
  for (var x = b.minX + step / 2; x <= b.maxX; x += step) {
    for (var y = b.minY + step / 2; y <= b.maxY; y += step) {
      if (!pointInPolygon(x, y, polygon)) continue;
      var d = (x - c[0]) * (x - c[0]) + (y - c[1]) * (y - c[1]);
      if (d < bestD) { bestD = d; best = [x, y]; }
    }
  }
  return best || c;
}

/* Douglas-Peucker（閉じたリングは最遠点で二分して簡略化） */
function perpDist(p, a, b) {
  var dx = b[0] - a[0], dy = b[1] - a[1];
  var len = Math.sqrt(dx * dx + dy * dy);
  if (len < 1e-12) return Math.sqrt((p[0] - a[0]) * (p[0] - a[0]) + (p[1] - a[1]) * (p[1] - a[1]));
  return Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / len;
}

function dpChain(points, epsilon, keep) {
  if (points.length <= 2) {
    for (var i0 = 0; i0 < points.length; i0++) keep[i0] = true;
    return;
  }
  keep[0] = true; keep[points.length - 1] = true;
  var stack = [[0, points.length - 1]];
  while (stack.length) {
    var seg = stack.pop();
    var a = points[seg[0]], b = points[seg[1]];
    var maxD = -1, maxI = -1;
    for (var i = seg[0] + 1; i < seg[1]; i++) {
      var d = perpDist(points[i], a, b);
      if (d > maxD) { maxD = d; maxI = i; }
    }
    if (maxD > epsilon && maxI > 0) {
      keep[maxI] = true;
      stack.push([seg[0], maxI], [maxI, seg[1]]);
    }
  }
}

function simplifyRing(ring, epsilon) {
  // 閉重複点を除去
  var pts = ring.slice();
  if (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
  if (pts.length < 3) return null;
  if (pts.length === 3) return pts;
  // 始点から最も遠い点でリングを二分割
  var farI = 0, farD = -1;
  for (var i = 1; i < pts.length; i++) {
    var d = (pts[i][0] - pts[0][0]) * (pts[i][0] - pts[0][0]) + (pts[i][1] - pts[0][1]) * (pts[i][1] - pts[0][1]);
    if (d > farD) { farD = d; farI = i; }
  }
  var chain1 = pts.slice(0, farI + 1);
  var chain2 = pts.slice(farI).concat([pts[0]]);
  var keep1 = [], keep2 = [], out = [], k;
  dpChain(chain1, epsilon, keep1);
  dpChain(chain2, epsilon, keep2);
  for (k = 0; k < chain1.length; k++) if (keep1[k]) out.push(chain1[k]);
  for (k = 1; k < chain2.length - 1; k++) if (keep2[k]) out.push(chain2[k]);
  if (out.length < 3) return pts;
  return out;
}

function pathFromPolygons(polygons, epsilon) {
  var d = '';
  polygons.forEach(function (polygon) {
    polygon.forEach(function (ring) {
      var simple = simplifyRing(ring, epsilon);
      if (!simple || simple.length < 3) return;
      d += 'M' + simple.map(function (p) { return round1(p[0]) + ' ' + round1(p[1]); }).join('L') + 'Z';
    });
  });
  return d;
}

/* ---------------- 投影 ---------------- */

function projectPolygons(polygons, cosRef) {
  return polygons.map(function (polygon) {
    return polygon.map(function (ring) {
      return ring.map(function (pt) { return [pt[0] * cosRef, pt[1]]; });
    });
  });
}

function boundsOf(polygons) {
  var b = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  polygons.forEach(function (polygon) {
    polygon.forEach(function (ring) {
      var rb = ringBBox(ring);
      if (rb.minX < b.minX) b.minX = rb.minX;
      if (rb.minY < b.minY) b.minY = rb.minY;
      if (rb.maxX > b.maxX) b.maxX = rb.maxX;
      if (rb.maxY > b.maxY) b.maxY = rb.maxY;
    });
  });
  return b;
}

function fitTransform(bounds, box) {
  var w = bounds.maxX - bounds.minX, h = bounds.maxY - bounds.minY;
  var scale = Math.min(box.w / w, box.h / h);
  var contentW = w * scale, contentH = h * scale;
  var ox = box.x + (box.w - contentW) / 2 - bounds.minX * scale;
  var oy = box.y + (box.h - contentH) / 2 + bounds.maxY * scale; // y は -lat 方向（緯度最大が上に来る）
  return { scale: scale, ox: ox, oy: oy };
}

function applyTransform(polygons, t) {
  return polygons.map(function (polygon) {
    return polygon.map(function (ring) {
      return ring.map(function (p) { return [p[0] * t.scale + t.ox, t.oy - p[1] * t.scale]; });
    });
  });
}

/* ---------------- 入力抽出 ---------------- */

function extractJapan(geojson) {
  var features = (geojson && geojson.features) || [];
  var jp = [];
  features.forEach(function (f) {
    var p = f.properties || {};
    if (p.iso_a2 !== 'JP') return;
    var m = /^JP-(\d{2})$/.exec(p.iso_3166_2 || '');
    if (!m) throw new Error('iso_3166_2 を解釈できません: ' + p.iso_3166_2 + ' (' + p.name + ')');
    var code = parseInt(m[1], 10);
    var master = null;
    PREFECTURES.forEach(function (pf) { if (pf.code === code) master = pf; });
    if (!master) throw new Error('JISコード範囲外です: ' + code);
    // 英語名の照合（二重確認。発音記号・アクセントは除去して比較）
    if (normalizeEn(p.name) !== master.en) {
      throw new Error('英語名が不一致です code=' + code + ' NE=' + p.name + ' master=' + master.en);
    }
    if (!f.geometry || !f.geometry.coordinates) throw new Error('ジオメトリがありません code=' + code);
    var polygons = f.geometry.type === 'Polygon' ? [f.geometry.coordinates]
      : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : null;
    if (!polygons) throw new Error('未対応のジオメトリ種別です code=' + code + ' ' + f.geometry.type);
    jp.push({ code: code, master: master, polygons: polygons });
  });
  jp.sort(function (a, b) { return a.code - b.code; });
  if (jp.length !== 47) throw new Error('抽出件数が47ではありません: ' + jp.length);
  jp.forEach(function (item, idx) {
    if (item.code !== idx + 1) throw new Error('コードの欠落・重複があります: index=' + idx + ' code=' + item.code);
  });
  return jp;
}

function filterPolygonsByLatitude(item) {
  var minLat = Object.prototype.hasOwnProperty.call(MIN_LATITUDE, item.code) ? MIN_LATITUDE[item.code] : DEFAULT_MIN_LATITUDE;
  if (item.code === 47) minLat = -Infinity; // 沖縄はインセットでG別処理
  return item.polygons.filter(function (polygon) {
    var b = ringBBox(polygon[0]);
    var centerLat = (b.minY + b.maxY) / 2; // 投影前は [lon,lat]
    return centerLat >= minLat;
  });
}

function filterTinyPolygons(projectedPolygons, scale, minAreaPx) {
  return projectedPolygons.filter(function (polygon) {
    var areaPx = ringAreaAbs(polygon[0]) * scale * scale;
    if (areaPx < minAreaPx) return false;
    var b = ringBBox(polygon[0]);
    var wPx = (b.maxX - b.minX) * scale, hPx = (b.maxY - b.minY) * scale;
    return Math.max(wPx, hPx) >= 2.0;
  });
}

function buildPrefecture(item, cosRef, box, minArea, epsilon) {
  var filtered = filterPolygonsByLatitude(item);
  if (!filtered.length) throw new Error('緯度フィルタ後にポリゴンが残りません code=' + item.code);
  var projected = projectPolygons(filtered, cosRef);
  var provBounds = boundsOf(projected);
  var provScale = Math.min(box.w / (provBounds.maxX - provBounds.minX), box.h / (provBounds.maxY - provBounds.minY));
  var kept = filterTinyPolygons(projected, provScale, minArea);
  if (!kept.length) {
    // 豆粒フィルタで消えそうな具合でも都道府県自体は落とさない（最小ポリゴンを残す）
    var largest = filtered[0], largestArea = -1;
    filtered.forEach(function (pg) { var a = ringAreaAbs(pg[0]); if (a > largestArea) { largestArea = a; largest = pg; } });
    kept = [projectPolygons([largest], cosRef)[0]];
  }
  return { keptProjected: kept, epsilon: epsilon, box: box, minArea: minArea };
}

/* ---------------- ダウンロード（一時領域のみ） ---------------- */

function downloadToTmp(url, dest, redirectsLeft) {
  return new Promise(function (resolve, reject) {
    var req = https.get(url, function (res) {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        if (redirectsLeft <= 0) { reject(new Error('リダイレクト回数が多すぎます')); return; }
        resolve(downloadToTmp(new URL(res.headers.location, url).toString(), dest, redirectsLeft - 1));
        return;
      }
      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error('ダウンロードに失敗しましたHTTP ' + res.statusCode + ' ' + url));
        return;
      }
      var out = fs.createWriteStream(dest);
      res.pipe(out);
      out.on('finish', function () { resolve(dest); });
      out.on('error', reject);
    });
    req.on('error', reject);
    req.setTimeout(120000, function () { req.destroy(new Error('ダウンロードがタイムアウトしました')); });
  });
}

/* ---------------- 生成本体 ---------------- */

function build(geojson) {
  var items = extractJapan(geojson);
  var cosMain = Math.cos(LAT_REF_MAINLAND * Math.PI / 180);
  var cosOki = Math.cos(LAT_REF_OKINAWA * Math.PI / 180);
  var insetInner = { x: INSET_BOX.x + INSET_PAD, y: INSET_BOX.y + INSET_PAD, w: INSET_BOX.w - INSET_PAD * 2, h: INSET_BOX.h - INSET_PAD * 2 };

  // 本土（1〜46）と沖縄（47）を別々に投影・配置する
  var mainlandItems = items.filter(function (it) { return it.code !== 47; });
  var okinawaItem = items.filter(function (it) { return it.code === 47; })[0];

  function prepare(item, cosRef, box, minArea, epsilon) {
    var base = buildPrefecture(item, cosRef, box, minArea, epsilon);
    // 配置確定のために全県共通の変換を後段で作り直すため、ここでは保持した投影済みポリゴンと epsilon を返す
    return base;
  }

  // 本土全体の共通変換（県ごとのバラつきを出さない）
  var mainlandPrepared = mainlandItems.map(function (it) { return { item: it, base: prepare(it, cosMain, MAINLAND_BOX, MIN_AREA_MAINLAND, 0) }; });
  var allMainlandProjected = [];
  mainlandPrepared.forEach(function (mp) { mp.base.keptProjected.forEach(function (pg) { allMainlandProjected.push(pg); }); });
  var mainlandBounds = boundsOf(allMainlandProjected);
  var mainlandTransform = fitTransform(mainlandBounds, MAINLAND_BOX);

  var okiBase = prepare(okinawaItem, cosOki, insetInner, MIN_AREA_OKINAWA, 0);
  var okiBounds = boundsOf(okiBase.keptProjected);
  var okiTransform = fitTransform(okiBounds, insetInner);

  function finalize(item, keptProjected, transform, epsilon) {
    var placed = applyTransform(keptProjected, transform);
    // 代表点: 最大ポリゴン内部の視覚中心
    var largest = placed[0], largestArea = -1;
    placed.forEach(function (pg) { var a = ringAreaAbs(pg[0]); if (a > largestArea) { largestArea = a; largest = pg; } });
    var anchor = representativePoint(largest);
    var d = pathFromPolygons(placed, epsilon);
    if (!d) throw new Error('簡略化後にパスが空です code=' + item.code);
    var offset = LABEL_OFFSETS[item.code] || [0, 0];
    var labelX = round1(anchor[0] + offset[0]);
    var labelY = round1(anchor[1] + offset[1]);
    var hasLeader = Math.sqrt(offset[0] * offset[0] + offset[1] * offset[1]) >= 8;
    return {
      code: item.code,
      name: item.master.name,
      kana: item.master.kana,
      region: item.master.region,
      d: d,
      labelX: labelX,
      labelY: labelY,
      leader: hasLeader ? [round1(anchor[0]), round1(anchor[1])] : null,
      _anchor: [round1(anchor[0]), round1(anchor[1])]
    };
  }

  function renderWithEpsilon(epsilon) {
    var prefs = mainlandPrepared.map(function (mp) {
      return finalize(mp.item, mp.base.keptProjected, mainlandTransform, epsilon);
    });
    var oki = finalize(okinawaItem, okiBase.keptProjected, okiTransform, epsilon * 0.8);
    prefs.push(oki);
    prefs.sort(function (a, b) { return a.code - b.code; });
    return prefs;
  }

  // サイズが80〜220KB程度に収まるよう epsilon を候補から選ぶ
  var candidates = [0.08, 0.12, 0.18, 0.25, 0.35, 0.45, 0.6, 0.75, 0.9, 1.1, 1.35, 1.65, 2.0];
  var chosen = null, chosenEpsilon = candidates[candidates.length - 1];
  for (var i = 0; i < candidates.length; i++) {
    var attempt = renderWithEpsilon(candidates[i]);
    var bytes = estimateBytes(attempt);
    if (!chosen) { chosen = attempt; chosenEpsilon = candidates[i]; }
    if (bytes <= TARGET_MAX_BYTES) { chosen = attempt; chosenEpsilon = candidates[i]; break; }
    chosen = attempt; chosenEpsilon = candidates[i];
  }

  // 検証: 47件・パス非空・ラベル範囲内・ラベル間距離
  if (chosen.length !== 47) throw new Error('都道府県数が47ではありません: ' + chosen.length);
  if (process.env.APP12_JAPAN_MAP_DEBUG === '1') {
    chosen.forEach(function (p) { console.log('code ' + p.code + ' anchor=' + p._anchor.join(',') + ' label=' + p.labelX + ',' + p.labelY); });
  }
  chosen.forEach(function (p, idx) {
    if (p.code !== idx + 1) throw new Error('コード順が不正です index=' + idx + ' code=' + p.code);
    if (!p.d || p.d.indexOf('M') !== 0 || p.d.indexOf('Z') < 0) throw new Error('パスが不正です code=' + p.code);
    if (p.labelX < 4 || p.labelX > 536 || p.labelY < 4 || p.labelY > 496) {
      throw new Error('ラベルが紙面外です code=' + p.code + ' (' + p.labelX + ',' + p.labelY + ')');
    }
  });
  var minPair = null;
  var closePairs = [];
  for (var a = 0; a < chosen.length; a++) {
    for (var b = a + 1; b < chosen.length; b++) {
      var dx = chosen[a].labelX - chosen[b].labelX;
      var dy = chosen[a].labelY - chosen[b].labelY;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (!minPair || dist < minPair.dist) minPair = { dist: dist, a: chosen[a].code, b: chosen[b].code };
      if (dist < MIN_LABEL_DIST) closePairs.push('code ' + chosen[a].code + ' と ' + chosen[b].code + ': ' + dist.toFixed(1) + 'px');
    }
  }
  if (closePairs.length) {
    throw new Error('ラベルが近すぎます（' + MIN_LABEL_DIST + 'px未満）:\n' + closePairs.join('\n'));
  }

  var prefecturesForOutput = chosen.map(function (p) {
    return { code: p.code, name: p.name, kana: p.kana, region: p.region, d: p.d, labelX: p.labelX, labelY: p.labelY, leader: p.leader };
  });

  var mapData = {
    viewBox: VIEW_BOX,
    insetBox: INSET_BOX,
    prefectures: prefecturesForOutput
  };

  return {
    mapData: mapData,
    epsilon: chosenEpsilon,
    minLabelDist: minPair ? minPair.dist : null,
    minPair: minPair,
    anchors: chosen.map(function (p) { return { code: p.code, anchor: p._anchor, label: [p.labelX, p.labelY] }; })
  };
}

var OVERHEAD_PER_PREF = 220; // code/name/kana/region/label等の概算
function estimateBytes(prefs) {
  var total = 2048 + OVERHEAD_PER_PREF * prefs.length;
  prefs.forEach(function (p) { total += Buffer.byteLength(p.d, 'utf8'); });
  return total;
}

function render(result) {
  var lines = [];
  lines.push('/*!');
  lines.push(' * site/app12/japan-map-data.js — 47都道府県テスト白地図（自動生成・手で編集しない）');
  lines.push(' *');
  lines.push(' * 生成: node scripts/app12/build-japan-map.cjs');
  lines.push(' * 出典: Natural Earth（Public Domain）ne_10m_admin_1_states_provinces.geojson');
  lines.push(' *       https://www.naturalearthdata.com/ から取得し、投影・簡略化して生成。');
  lines.push(' *       元データは一時領域でのみ処理し、リポジトリ内には残していない。');
  lines.push(' *');
  lines.push(' * materials.js より先に読み込み、window.GakusyuPrintExtraMaterials へ');
  lines.push(' * pushUnique で教材を追加する。47都道府県すべてを含む。');
  lines.push(' */');
  lines.push('(function (root) {');
  lines.push("  'use strict';");
  lines.push('  if (!root) return;');
  lines.push('');
  lines.push('  /* 白地図データ: 本土（1〜46）は緯度35度基準の正距円筒投影、沖縄（47）は右下インセット */');
  lines.push('  var MAP_DATA = ' + JSON.stringify(result.mapData, null, 2) + ';');
  lines.push('');
  lines.push('  var JAPAN_PREFECTURES = {');
  lines.push("    id: 'japan-prefectures',");
  lines.push("    slug: 'japan-prefectures',");
  lines.push("    title: '47都道府県テスト',");
  lines.push("    subject: 'social',");
  lines.push("    orientation: 'landscape',");
  lines.push('    pages: [');
  lines.push('      {');
  lines.push("        id: 'pref-quiz',");
  lines.push("        kind: 'japan-prefectures',");
  lines.push("        caption: '問題',");
  lines.push('        isAnswer: false,');
  lines.push("        lead: '地図の番号（1〜47）に当てはまる都道府県名を書きなさい。',");
  lines.push('        map: MAP_DATA');
  lines.push('      },');
  lines.push('      {');
  lines.push("        id: 'pref-answer',");
  lines.push("        kind: 'japan-prefectures',");
  lines.push("        caption: '解答',");
  lines.push('        isAnswer: true,');
  lines.push('        answer: true,');
  lines.push("        lead: '47都道府県テスト 解答（ふりがな付き）',");
  lines.push('        map: MAP_DATA');
  lines.push('      }');
  lines.push('    ]');
  lines.push('  };');
  lines.push('');
  lines.push('  var extra = root.GakusyuPrintExtraMaterials;');
  lines.push("  if (extra && typeof extra.pushUnique === 'function') {");
  lines.push('    extra.pushUnique(JAPAN_PREFECTURES);');
  lines.push('  } else {');
  lines.push("    if (!extra || typeof extra.length !== 'number') {");
  lines.push('      extra = [];');
  lines.push('      root.GakusyuPrintExtraMaterials = extra;');
  lines.push('    }');
  lines.push('    var exists = false;');
  lines.push('    for (var i = 0; i < extra.length; i++) {');
  lines.push('      if (extra[i] && extra[i].id === JAPAN_PREFECTURES.id) { exists = true; break; }');
  lines.push('    }');
  lines.push('    if (!exists) extra.push(JAPAN_PREFECTURES);');
  lines.push('  }');
  lines.push('})(window);');
  lines.push('');
  return lines.join('\n');
}

function main() {
  var tmpFile = path.join(os.tmpdir(), 'gakusyu-app12-ne10m-' + process.pid + '-' + Date.now() + '.geojson');
  var cleanup = function () {
    try { if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile); } catch (e) { /* 削除失敗は警告のみ */ }
  };
  var debugAnchors = process.env.APP12_JAPAN_MAP_DEBUG === '1';
  downloadToTmp(SOURCE_URL, tmpFile, 5)
    .then(function () {
      var geojson = JSON.parse(fs.readFileSync(tmpFile, 'utf8'));
      var result = build(geojson);
      var text = render(result);
      var bytes = Buffer.byteLength(text, 'utf8');
      if (bytes < 80 * 1024 || bytes > 220 * 1024) {
        throw new Error('生成サイズが範囲外です: ' + bytes + ' bytes（80KB〜220KBが目安）epsilon=' + result.epsilon);
      }
      fs.writeFileSync(OUTPUT, text, 'utf8');
      console.log('生成完了: ' + OUTPUT);
      console.log('サイズ: ' + bytes + ' bytes / epsilon=' + result.epsilon);
      console.log('ラベル最小距離: ' + (result.minLabelDist ? result.minLabelDist.toFixed(1) : '-') + 'px' +
        (result.minPair ? '（code ' + result.minPair.a + ' - ' + result.minPair.b + '）' : ''));
      if (debugAnchors) {
        result.anchors.forEach(function (a) {
          console.log('code ' + a.code + ' anchor=' + a.anchor.join(',') + ' label=' + a.label.join(','));
        });
      }
    })
    .catch(function (err) {
      console.error('生成失敗: ' + (err && err.stack ? err.stack : err));
      process.exitCode = 1;
    })
    .then(function () { cleanup(); }, function () { cleanup(); });
}

if (require.main === module) main();

module.exports = {
  SOURCE_URL: SOURCE_URL,
  OUTPUT: OUTPUT,
  PREFECTURES: PREFECTURES,
  LABEL_OFFSETS: LABEL_OFFSETS,
  extractJapan: extractJapan,
  build: build,
  render: render
};
