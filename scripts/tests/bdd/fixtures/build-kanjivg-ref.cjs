'use strict';

/**
 * KanjiVG 公式リポジトリ（CC BY-SA 3.0, Copyright (C) Ulrich Apel）から
 * app17 収録漢字（小1全80字＋小2試作3字）および4段階中間字（旧字体等）・主要部品の
 * ストロークパスを取得し、0..109 -> 0..100 正規化パスと28点基準座標列を生成するスクリプト。
 */
const fs = require('node:fs');
const path = require('node:path');

const GRADE1_CHARS = [
  // 小1 全80字
  '一', '右', '雨', '円', '王', '音', '下', '火', '花', '貝',
  '学', '気', '九', '休', '玉', '金', '空', '月', '犬', '見',
  '五', '口', '校', '左', '三', '山', '子', '四', '糸', '字',
  '耳', '七', '車', '手', '十', '出', '女', '小', '上', '森',
  '人', '水', '正', '生', '青', '夕', '石', '赤', '千', '川',
  '先', '早', '草', '足', '村', '大', '男', '竹', '中', '虫',
  '町', '天', '田', '土', '二', '日', '入', '年', '白', '八',
  '百', '文', '木', '本', '名', '目', '立', '力', '林', '六',
];

const GRADE2_CHARS = [
  // 小2 全160字
  '引', '羽', '雲', '園', '遠', '何', '科', '夏', '家', '歌',
  '画', '回', '会', '海', '絵', '外', '角', '楽', '活', '間',
  '丸', '岩', '顔', '汽', '記', '帰', '弓', '牛', '魚', '京',
  '強', '教', '近', '兄', '形', '計', '元', '言', '原', '戸',
  '古', '午', '後', '語', '工', '公', '広', '交', '光', '考',
  '行', '高', '黄', '合', '谷', '国', '黒', '今', '才', '細',
  '作', '算', '止', '市', '矢', '姉', '思', '紙', '寺', '自',
  '時', '室', '社', '弱', '首', '秋', '週', '春', '書', '少',
  '場', '色', '食', '心', '新', '親', '図', '数', '西', '声',
  '星', '晴', '切', '雪', '船', '線', '前', '組', '走', '多',
  '太', '体', '台', '地', '池', '知', '茶', '昼', '長', '鳥',
  '朝', '直', '通', '弟', '店', '点', '電', '刀', '冬', '当',
  '東', '答', '頭', '同', '道', '読', '内', '南', '肉', '馬',
  '売', '買', '麦', '半', '番', '父', '風', '分', '聞', '米',
  '歩', '母', '方', '北', '毎', '妹', '万', '明', '鳴', '毛',
  '門', '夜', '野', '友', '用', '曜', '来', '里', '理', '話',
];

const GRADE3_CHARS = [
  // 小3 全200字（文部科学省 現行学年別漢字配当表 第3学年）
  '悪', '安', '暗', '医', '委', '意', '育', '員', '院', '飲',
  '運', '泳', '駅', '央', '横', '屋', '温', '化', '荷', '界',
  '開', '階', '寒', '感', '漢', '館', '岸', '起', '期', '客',
  '究', '急', '級', '宮', '球', '去', '橋', '業', '曲', '局',
  '銀', '区', '苦', '具', '君', '係', '軽', '血', '決', '研',
  '県', '庫', '湖', '向', '幸', '港', '号', '根', '祭', '皿',
  '仕', '死', '使', '始', '指', '歯', '詩', '次', '事', '持',
  '式', '実', '写', '者', '主', '守', '取', '酒', '受', '州',
  '拾', '終', '習', '集', '住', '重', '宿', '所', '暑', '助',
  '昭', '消', '商', '章', '勝', '乗', '植', '申', '身', '神',
  '真', '深', '進', '世', '整', '昔', '全', '相', '送', '想',
  '息', '速', '族', '他', '打', '対', '待', '代', '第', '題',
  '炭', '短', '談', '着', '注', '柱', '丁', '帳', '調', '追',
  '定', '庭', '笛', '鉄', '転', '都', '度', '投', '豆', '島',
  '湯', '登', '等', '動', '童', '農', '波', '配', '倍', '箱',
  '畑', '発', '反', '坂', '板', '皮', '悲', '美', '鼻', '筆',
  '氷', '表', '秒', '病', '品', '負', '部', '服', '福', '物',
  '平', '返', '勉', '放', '味', '命', '面', '問', '役', '薬',
  '由', '油', '有', '遊', '予', '羊', '洋', '葉', '陽', '様',
  '落', '流', '旅', '両', '緑', '礼', '列', '練', '路', '和',
];

const EXTRA_CHARS = [
  // 4段階中間候補（旧字体・字源補助）および主要単体部品
  '氣', '气', '學', '圓', '靑', '交', '寸', '丁', '化', '工', '穴', '毎', '止',
  '袁', '可', '斗', '豕', '欠', '舌', '頁', '己', '斤', '泉', '吾', '羊',
  '氏', '至', '示', '周', '易', '辛', '豆', '且', '也', '占', '甬', '采',
  '甫', '未', '翟', '予', '尺', '匕', '卜', '巾', '干', '戈', '亡', '包', '句',
  '惡', '醫', '驛', '溫', '縣', '號', '齒', '實', '寫', '乘', '眞', '對',
  '鐵', '轉', '發', '藥', '兩', '綠', '禮',
];

const TARGET_CHARS = Array.from(new Set([...GRADE1_CHARS, ...GRADE2_CHARS, ...GRADE3_CHARS, ...EXTRA_CHARS]));

const SCALE = 100 / 109;

function round2(v) {
  return Math.round(v * 100) / 100;
}

// SVG d 属性トークナイザ（M/L/H/V/C/S/Q/T/Z 大文字小文字すべて対応）
function tokenizeSvgPath(d) {
  return String(d || '').match(/[MLHVCSQTAZmlhvcsqtaz]|-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi) || [];
}

// 任意の SVG パスを絶対座標の M / L / C / Q のみ＆ 0..100 スケールへ正規化したパス文字列と細密折れ線に変換
function parseAndNormalizeSvgPath(d, scale = SCALE, stepsPerCurve = 32) {
  const tokens = tokenizeSvgPath(d);
  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let prevCmd = '';
  let lastCtrlX = 0;
  let lastCtrlY = 0;

  const normOps = [];
  const pts = [];

  function nextNum() {
    return parseFloat(tokens[i++]);
  }

  function pushPt(x, y) {
    const nx = x * scale;
    const ny = y * scale;
    if (pts.length === 0) {
      pts.push([nx, ny]);
    } else {
      const last = pts[pts.length - 1];
      if (Math.hypot(nx - last[0], ny - last[1]) > 1e-4) {
        pts.push([nx, ny]);
      }
    }
  }

  while (i < tokens.length) {
    if (/^[A-Za-z]$/.test(tokens[i])) {
      cmd = tokens[i++];
    }
    const upper = cmd.toUpperCase();
    const rel = cmd !== upper;

    if (upper === 'M') {
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      cx = sx = x;
      cy = sy = y;
      pushPt(cx, cy);
      normOps.push(`M ${round2(cx * scale)} ${round2(cy * scale)}`);
      prevCmd = 'M';
      cmd = rel ? 'l' : 'L';
    } else if (upper === 'L') {
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      cx = x;
      cy = y;
      pushPt(cx, cy);
      normOps.push(`L ${round2(cx * scale)} ${round2(cy * scale)}`);
      prevCmd = 'L';
    } else if (upper === 'H') {
      const x = (rel ? cx : 0) + nextNum();
      cx = x;
      pushPt(cx, cy);
      normOps.push(`L ${round2(cx * scale)} ${round2(cy * scale)}`);
      prevCmd = 'H';
    } else if (upper === 'V') {
      const y = (rel ? cy : 0) + nextNum();
      cy = y;
      pushPt(cx, cy);
      normOps.push(`L ${round2(cx * scale)} ${round2(cy * scale)}`);
      prevCmd = 'V';
    } else if (upper === 'C') {
      const x1 = (rel ? cx : 0) + nextNum();
      const y1 = (rel ? cy : 0) + nextNum();
      const x2 = (rel ? cx : 0) + nextNum();
      const y2 = (rel ? cy : 0) + nextNum();
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      for (let s = 1; s <= stepsPerCurve; s++) {
        const t = s / stepsPerCurve;
        const u = 1 - t;
        const px = u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x;
        const py = u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y;
        pushPt(px, py);
      }
      normOps.push(
        `C ${round2(x1 * scale)} ${round2(y1 * scale)} ${round2(x2 * scale)} ${round2(y2 * scale)} ${round2(x * scale)} ${round2(y * scale)}`
      );
      lastCtrlX = x2;
      lastCtrlY = y2;
      cx = x;
      cy = y;
      prevCmd = 'C';
    } else if (upper === 'S') {
      const x1 = (prevCmd === 'C' || prevCmd === 'S') ? (2 * cx - lastCtrlX) : cx;
      const y1 = (prevCmd === 'C' || prevCmd === 'S') ? (2 * cy - lastCtrlY) : cy;
      const x2 = (rel ? cx : 0) + nextNum();
      const y2 = (rel ? cy : 0) + nextNum();
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      for (let s = 1; s <= stepsPerCurve; s++) {
        const t = s / stepsPerCurve;
        const u = 1 - t;
        const px = u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x;
        const py = u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y;
        pushPt(px, py);
      }
      normOps.push(
        `C ${round2(x1 * scale)} ${round2(y1 * scale)} ${round2(x2 * scale)} ${round2(y2 * scale)} ${round2(x * scale)} ${round2(y * scale)}`
      );
      lastCtrlX = x2;
      lastCtrlY = y2;
      cx = x;
      cy = y;
      prevCmd = 'S';
    } else if (upper === 'Q') {
      const x1 = (rel ? cx : 0) + nextNum();
      const y1 = (rel ? cy : 0) + nextNum();
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      for (let s = 1; s <= stepsPerCurve; s++) {
        const t = s / stepsPerCurve;
        const u = 1 - t;
        const px = u * u * cx + 2 * u * t * x1 + t * t * x;
        const py = u * u * cy + 2 * u * t * y1 + t * t * y;
        pushPt(px, py);
      }
      normOps.push(`Q ${round2(x1 * scale)} ${round2(y1 * scale)} ${round2(x * scale)} ${round2(y * scale)}`);
      lastCtrlX = x1;
      lastCtrlY = y1;
      cx = x;
      cy = y;
      prevCmd = 'Q';
    } else if (upper === 'T') {
      const x1 = (prevCmd === 'Q' || prevCmd === 'T') ? (2 * cx - lastCtrlX) : cx;
      const y1 = (prevCmd === 'Q' || prevCmd === 'T') ? (2 * cy - lastCtrlY) : cy;
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      for (let s = 1; s <= stepsPerCurve; s++) {
        const t = s / stepsPerCurve;
        const u = 1 - t;
        const px = u * u * cx + 2 * u * t * x1 + t * t * x;
        const py = u * u * cy + 2 * u * t * y1 + t * t * y;
        pushPt(px, py);
      }
      normOps.push(`Q ${round2(x1 * scale)} ${round2(y1 * scale)} ${round2(x * scale)} ${round2(y * scale)}`);
      lastCtrlX = x1;
      lastCtrlY = y1;
      cx = x;
      cy = y;
      prevCmd = 'T';
    } else if (upper === 'Z') {
      cx = sx;
      cy = sy;
      pushPt(cx, cy);
      normOps.push(`L ${round2(cx * scale)} ${round2(cy * scale)}`);
      prevCmd = 'Z';
    } else {
      throw new Error(`Unsupported SVG command "${cmd}" in path: ${d}`);
    }
  }

  return {
    d100: normOps.join(' '),
    densePoints: pts,
  };
}

function resampleDensePoints(raw, n = 28) {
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

async function fetchChar(ch) {
  const hex = ch.codePointAt(0).toString(16).padStart(5, '0');
  const url = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${hex}.svg`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${ch} (${hex}): HTTP ${res.status}`);
  }
  const svg = await res.text();
  // StrokePaths グループ内の <path ... d="..."> を順に抽出
  const pathsSection = svg.split('<g id="kvg:StrokeNumbers')[0];
  const regex = /<path\b[^>]*\bid="kvg:[0-9a-f]+-s(\d+)"[^>]*\bd="([^"]+)"/gi;
  const strokes = [];
  let m;
  while ((m = regex.exec(pathsSection)) !== null) {
    const idx = parseInt(m[1], 10);
    const rawD = m[2];
    const parsed = parseAndNormalizeSvgPath(rawD, SCALE, 36);
    strokes.push({
      index: idx,
      d100: parsed.d100,
      points28: resampleDensePoints(parsed.densePoints, 28),
    });
  }
  strokes.sort((a, b) => a.index - b.index);
  return {
    char: ch,
    hex,
    strokeCount: strokes.length,
    d100List: strokes.map((s) => s.d100),
    strokes28: strokes.map((s) => s.points28),
  };
}

async function main() {
  const out = {
    source: 'KanjiVG (http://kanjivg.tagaini.net)',
    license: 'CC BY-SA 3.0',
    copyright: 'Copyright (C) 2009-2023 Ulrich Apel',
    viewBoxScale: '0..109 -> 0..100 (100/109)',
    sampleCount: 28,
    chars: {},
  };

  const outPath = path.join(__dirname, 'app17-kanjivg-ref.json');
  const existing = fs.existsSync(outPath)
    ? JSON.parse(fs.readFileSync(outPath, 'utf8')).chars || {}
    : {};
  const requiredSet = new Set([...GRADE1_CHARS, ...GRADE2_CHARS, ...GRADE3_CHARS]);
  if (GRADE3_CHARS.length !== 200 || new Set(GRADE3_CHARS).size !== 200) {
    throw new Error(`GRADE3_CHARS must have 200 unique chars, got ${GRADE3_CHARS.length}`);
  }
  const g12Set = new Set([...GRADE1_CHARS, ...GRADE2_CHARS]);
  const overlap = GRADE3_CHARS.filter((ch) => g12Set.has(ch));
  if (overlap.length > 0) {
    throw new Error(`GRADE3_CHARS overlaps with G1/G2: ${overlap.join(', ')}`);
  }

  // 12並列バッチで取得（既存エントリはキャッシュ再利用、EXTRA_CHARS の 404 は警告スキップ）
  const concurrency = 12;
  for (let i = 0; i < TARGET_CHARS.length; i += concurrency) {
    const chunk = TARGET_CHARS.slice(i, i + concurrency);
    const results = await Promise.all(
      chunk.map(async (ch) => {
        if (existing[ch]) {
          return {
            char: ch,
            hex: existing[ch].hex,
            strokeCount: existing[ch].strokeCount,
            d100List: existing[ch].d100,
            strokes28: existing[ch].strokes28,
          };
        }
        try {
          return await fetchChar(ch);
        } catch (err) {
          if (!requiredSet.has(ch)) {
            console.warn(`Skipped optional char ${ch}: ${err.message}`);
            return null;
          }
          throw err;
        }
      })
    );
    for (const r of results) {
      if (!r) continue;
      out.chars[r.char] = {
        hex: r.hex,
        strokeCount: r.strokeCount,
        d100: r.d100List,
        strokes28: r.strokes28,
      };
    }
  }

  fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log(`Saved ${Object.keys(out.chars).length} chars to ${outPath} (G1=${GRADE1_CHARS.length}, G2=${GRADE2_CHARS.length}, G3=${GRADE3_CHARS.length})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
