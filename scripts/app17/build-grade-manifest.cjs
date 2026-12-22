#!/usr/bin/env node
'use strict';

/**
 * app17 v2 学年別 古文字 manifest 生成スクリプト
 *
 * 使い方:
 *   node scripts/app17/build-grade-manifest.cjs --grade=1
 *   node scripts/app17/build-grade-manifest.cjs --grade=1 --extra=穴,工,艸,交,宀,禾,化,丁,寸
 *   node scripts/app17/build-grade-manifest.cjs --grade=2 --out=some/path.json --preserve-custom
 *
 * - scripts/app17/ancient-svgs/catalog.json と site/app17/kanji-data.js、
 *   scripts/app17/ancient-svgs/selected.json を読み、学年別の selected-gradeN.json を生成する
 * - 小4〜小6 の対象漢字は scripts/app17/kyouiku-kanji.json の配当順から読む
 * - selected.json に既に存在するキーは重複回避のためスキップする
 * - 書体候補は oracle -> bronze -> seal を優先し、いずれも無い場合のみ bigseal -> silk -> slip の最古1書体
 * - 複数候補フォームが同一書体にある場合は本字（form !== char）を優先し originalForm を設定
 *   （草のように別字が混入する場合は char 自身または TRADITIONAL_MAP[char] の正字のみ許可）
 */
const fs = require('fs');
const path = require('path');

const { TRADITIONAL_MAP } = require('./fetch-ancient-svgs.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const KANJI_DATA_PATH = path.join(ROOT, 'site', 'app17', 'kanji-data.js');
const KYOUIKU_KANJI_PATH = path.join(__dirname, 'kyouiku-kanji.json');
const DEFAULT_SRC = path.join(__dirname, 'ancient-svgs');
const DEFAULT_CATALOG = path.join(DEFAULT_SRC, 'catalog.json');
const DEFAULT_SELECTED = path.join(DEFAULT_SRC, 'selected.json');

const PRIMARY_SCRIPTS = ['oracle', 'bronze', 'seal'];
const FALLBACK_SCRIPTS = ['bigseal', 'silk', 'slip'];
const ALL_SCRIPTS = ['oracle', 'bronze', 'seal', 'bigseal', 'silk', 'slip'];

const SCRIPT_LABELS = {
  oracle: '甲骨文',
  bronze: '金文',
  seal: '小篆',
  bigseal: '大篆',
  silk: '楚文字',
  slip: '簡牘',
  composite: '部品古文字',
};

// 部首そのものが旧字体として混入し別義字になる字は、自身のフォームを優先する
const PREFER_SELF_FORM = {
  '草': true,
};

// 字形に別要素（人・干・枠など）が混入する書体は一次資料として採用しない許可書体表
// （例: 囗-oracle は「囚」字形、广-bronze は内部に干状要素、占-oracle は外側に U 字枠を持つ）
const SCRIPT_ALLOWLIST = {
  '囗': ['seal'],
  '广': ['seal'],
  '占': ['seal'],
};

// 部品キーの別名（--extra で 艹 が指定されたら catalog.json の 艸 ヒットを引く）
const CHAR_ALIASES = {
  '艹': '艸',
  '艸': '艹',
  '戸': '戶',
};

/**
 * 一次資料（Wikimedia Commons PD）の単体古文字が存在しない字・共通部品の
 * 仮合成（部品古文字）定義。box は 200x200 描画座標系の暫定配置で、
 * 後続の designer が原形イラストに合わせて精密調整する。
 */
const COMPOSITE_SPECS = {
  '聞': {
    parts: [
      { glyphRef: '門', box: { x: 6, y: 12, w: 96, h: 176 } },
      { glyphRef: '耳', box: { x: 100, y: 28, w: 92, h: 144 } },
    ],
  },
  '場': {
    parts: [
      { glyphRef: '土', box: { x: 8, y: 40, w: 74, h: 124 } },
      { glyphRef: '易', box: { x: 80, y: 14, w: 112, h: 172 } },
    ],
  },
  '数': {
    parts: [
      { glyphRef: '米', box: { x: 16, y: 14, w: 76, h: 72 } },
      { glyphRef: '女', box: { x: 16, y: 84, w: 78, h: 100 } },
      { glyphRef: '攵', box: { x: 100, y: 18, w: 90, h: 164 } },
    ],
  },
  '晴': {
    parts: [
      { glyphRef: '日', box: { x: 10, y: 34, w: 76, h: 132 } },
      { glyphRef: '青', box: { x: 88, y: 12, w: 102, h: 176 } },
    ],
  },
  '店': {
    parts: [
      { glyphRef: '广', box: { x: 8, y: 12, w: 184, h: 176 } },
      { glyphRef: '占', box: { x: 62, y: 56, w: 84, h: 116 } },
    ],
  },
  '通': {
    parts: [
      { glyphRef: '辶', box: { x: 6, y: 24, w: 188, h: 168 } },
      { glyphRef: '甬', box: { x: 58, y: 14, w: 90, h: 128 } },
    ],
  },
  '鳴': {
    parts: [
      { glyphRef: '口', box: { x: 8, y: 50, w: 72, h: 86 } },
      { glyphRef: '鳥', box: { x: 80, y: 10, w: 112, h: 180 } },
    ],
  },
  '野': {
    parts: [
      { glyphRef: '里', box: { x: 8, y: 20, w: 86, h: 160 } },
      { glyphRef: '予', box: { x: 96, y: 18, w: 96, h: 164 } },
    ],
  },
  // 亲（新・親の声符＝辛＋木）。親（亲＋見）を代用すると「見」が混入するため部品合成にする
  '亲': {
    parts: [
      { glyphRef: '辛', box: { x: 32, y: 2, w: 136, h: 98 } },
      { glyphRef: '木', box: { x: 22, y: 100, w: 156, h: 98 } },
    ],
  },
  '昼': {
    parts: [
      { glyphRef: '聿', box: { x: 34, y: 10, w: 132, h: 94 } },
      { glyphRef: '日', box: { x: 56, y: 102, w: 88, h: 86 } },
    ],
  },
  '曜': {
    parts: [
      { glyphRef: '日', box: { x: 8, y: 36, w: 72, h: 128 } },
      { glyphRef: '翟', box: { x: 82, y: 10, w: 112, h: 180 } },
    ],
  },
  '理': {
    parts: [
      { glyphRef: '王', box: { x: 8, y: 30, w: 76, h: 140 } },
      { glyphRef: '里', box: { x: 86, y: 16, w: 104, h: 168 } },
    ],
  },
  // 音パーツの単体一次資料が無い共通部品の仮合成
  '哥': {
    parts: [
      { glyphRef: '可', box: { x: 46, y: 8, w: 108, h: 88 } },
      { glyphRef: '可', box: { x: 46, y: 104, w: 108, h: 88 } },
    ],
  },
  '婁': {
    parts: [
      { glyphRef: '米', box: { x: 42, y: 10, w: 116, h: 86 } },
      { glyphRef: '女', box: { x: 40, y: 98, w: 120, h: 92 } },
    ],
  },
  '㕣': {
    parts: [
      { glyphRef: '八', box: { x: 22, y: 10, w: 156, h: 90 } },
      { glyphRef: '口', box: { x: 56, y: 104, w: 88, h: 84 } },
    ],
  },
  // ---- 小3: 単体一次資料が無い字の仮合成（後続 designer が精密調整） ----
  '相': {
    parts: [
      { glyphRef: '木', box: { x: 8, y: 16, w: 84, h: 168 } },
      { glyphRef: '目', box: { x: 96, y: 24, w: 94, h: 152 } },
    ],
  },
  '昭': {
    parts: [
      { glyphRef: '日', box: { x: 8, y: 36, w: 74, h: 128 } },
      { glyphRef: '召', box: { x: 86, y: 14, w: 108, h: 172 } },
    ],
  },
  '味': {
    parts: [
      { glyphRef: '口', box: { x: 10, y: 48, w: 70, h: 84 } },
      { glyphRef: '未', box: { x: 88, y: 14, w: 104, h: 172 } },
    ],
  },
  '暑': {
    parts: [
      { glyphRef: '日', box: { x: 48, y: 6, w: 104, h: 68 } },
      { glyphRef: '者', box: { x: 16, y: 74, w: 168, h: 122 } },
    ],
  },
  '息': {
    parts: [
      { glyphRef: '自', box: { x: 44, y: 10, w: 112, h: 104 } },
      { glyphRef: '心', box: { x: 22, y: 118, w: 156, h: 74 } },
    ],
  },
  '植': {
    parts: [
      { glyphRef: '木', box: { x: 8, y: 16, w: 78, h: 168 } },
      { glyphRef: '直', box: { x: 86, y: 8, w: 108, h: 184 } },
    ],
  },
  '送': {
    parts: [
      { glyphRef: '辶', box: { x: 4, y: 26, w: 190, h: 168 } },
      { glyphRef: '八', box: { x: 78, y: 10, w: 64, h: 44 } },
      { glyphRef: '天', box: { x: 56, y: 48, w: 102, h: 112 } },
    ],
  },
  '落': {
    parts: [
      { glyphRef: '艹', box: { x: 14, y: 4, w: 172, h: 48 } },
      { glyphRef: '洛', box: { x: 14, y: 54, w: 172, h: 142 } },
    ],
  },
  '表': {
    parts: [
      { glyphRef: '一', box: { x: 24, y: 10, w: 152, h: 20 } },
      { glyphRef: '十', box: { x: 64, y: 28, w: 72, h: 56 } },
      { glyphRef: '毛', box: { x: 40, y: 78, w: 120, h: 112 } },
    ],
  },
  '着': {
    parts: [
      { glyphRef: '羊', box: { x: 30, y: 4, w: 140, h: 96 } },
      { glyphRef: '目', box: { x: 50, y: 100, w: 100, h: 96 } },
    ],
  },
  '様': {
    parts: [
      { glyphRef: '木', box: { x: 8, y: 16, w: 74, h: 168 } },
      { glyphRef: '羊', box: { x: 88, y: 6, w: 100, h: 88 } },
      { glyphRef: '永', box: { x: 86, y: 92, w: 104, h: 104 } },
    ],
  },
  '式': {
    parts: [
      { glyphRef: '工', box: { x: 26, y: 52, w: 110, h: 110 } },
      { glyphRef: '弋', box: { x: 100, y: 10, w: 94, h: 180 } },
    ],
  },
  '調': {
    parts: [
      { glyphRef: '言', box: { x: 6, y: 18, w: 80, h: 164 } },
      { glyphRef: '周', box: { x: 90, y: 10, w: 104, h: 180 } },
    ],
  },
  '炭': {
    parts: [
      { glyphRef: '山', box: { x: 46, y: 4, w: 108, h: 56 } },
      { glyphRef: '厂', box: { x: 16, y: 58, w: 168, h: 56 } },
      { glyphRef: '火', box: { x: 44, y: 86, w: 112, h: 108 } },
    ],
  },
  '住': {
    parts: [
      { glyphRef: '亻', box: { x: 8, y: 16, w: 62, h: 168 } },
      { glyphRef: '主', box: { x: 76, y: 14, w: 114, h: 172 } },
    ],
  },
  '想': {
    parts: [
      { glyphRef: '木', box: { x: 14, y: 10, w: 76, h: 92 } },
      { glyphRef: '目', box: { x: 88, y: 16, w: 94, h: 84 } },
      { glyphRef: '心', box: { x: 26, y: 110, w: 148, h: 82 } },
    ],
  },
  '注': {
    parts: [
      { glyphRef: '氵', box: { x: 6, y: 26, w: 66, h: 150 } },
      { glyphRef: '主', box: { x: 76, y: 14, w: 114, h: 172 } },
    ],
  },
  '第': {
    parts: [
      { glyphRef: '竹', box: { x: 20, y: 4, w: 160, h: 76 } },
      { glyphRef: '弟', box: { x: 30, y: 82, w: 140, h: 114 } },
    ],
  },
  '談': {
    parts: [
      { glyphRef: '言', box: { x: 6, y: 18, w: 82, h: 164 } },
      { glyphRef: '炎', box: { x: 92, y: 10, w: 102, h: 180 } },
    ],
  },
  '使': {
    parts: [
      { glyphRef: '亻', box: { x: 8, y: 16, w: 62, h: 168 } },
      { glyphRef: '吏', box: { x: 72, y: 12, w: 120, h: 176 } },
    ],
  },
  '仕': {
    parts: [
      { glyphRef: '亻', box: { x: 8, y: 16, w: 66, h: 168 } },
      { glyphRef: '士', box: { x: 76, y: 24, w: 114, h: 152 } },
    ],
  },
  '鉄': {
    parts: [
      { glyphRef: '金', box: { x: 6, y: 22, w: 86, h: 158 } },
      { glyphRef: '失', box: { x: 92, y: 10, w: 102, h: 180 } },
    ],
  },
  '整': {
    parts: [
      { glyphRef: '敕', box: { x: 22, y: 4, w: 156, h: 98 } },
      { glyphRef: '正', box: { x: 40, y: 104, w: 120, h: 92 } },
    ],
  },
  '流': {
    parts: [
      { glyphRef: '氵', box: { x: 6, y: 26, w: 64, h: 150 } },
      { glyphRef: '㐬', box: { x: 72, y: 12, w: 122, h: 176 } },
    ],
  },
  '葉': {
    parts: [
      { glyphRef: '艹', box: { x: 14, y: 4, w: 172, h: 48 } },
      { glyphRef: '枼', box: { x: 18, y: 54, w: 164, h: 142 } },
    ],
  },
  '倍': {
    parts: [
      { glyphRef: '亻', box: { x: 8, y: 16, w: 62, h: 168 } },
      { glyphRef: '咅', box: { x: 74, y: 14, w: 118, h: 172 } },
    ],
  },
  '始': {
    parts: [
      { glyphRef: '女', box: { x: 8, y: 18, w: 86, h: 166 } },
      { glyphRef: '台', box: { x: 96, y: 20, w: 96, h: 160 } },
    ],
  },
  '柱': {
    parts: [
      { glyphRef: '木', box: { x: 8, y: 16, w: 78, h: 168 } },
      { glyphRef: '主', box: { x: 86, y: 14, w: 108, h: 172 } },
    ],
  },
  '畑': {
    parts: [
      { glyphRef: '火', box: { x: 10, y: 32, w: 78, h: 136 } },
      { glyphRef: '田', box: { x: 94, y: 20, w: 98, h: 160 } },
    ],
  },
  '等': {
    parts: [
      { glyphRef: '竹', box: { x: 20, y: 4, w: 160, h: 76 } },
      { glyphRef: '寺', box: { x: 26, y: 82, w: 148, h: 114 } },
    ],
  },
  '秒': {
    parts: [
      { glyphRef: '禾', box: { x: 8, y: 18, w: 88, h: 164 } },
      { glyphRef: '少', box: { x: 100, y: 16, w: 90, h: 168 } },
    ],
  },
  '部': {
    parts: [
      { glyphRef: '咅', box: { x: 12, y: 16, w: 112, h: 168 } },
      { glyphRef: '阝', box: { x: 128, y: 14, w: 62, h: 174 } },
    ],
  },
  '笛': {
    parts: [
      { glyphRef: '竹', box: { x: 20, y: 4, w: 160, h: 76 } },
      { glyphRef: '由', box: { x: 42, y: 86, w: 116, h: 108 } },
    ],
  },
  '深': {
    parts: [
      { glyphRef: '氵', box: { x: 6, y: 26, w: 60, h: 148 } },
      { glyphRef: '穴', box: { x: 72, y: 8, w: 118, h: 78 } },
      { glyphRef: '木', box: { x: 72, y: 88, w: 118, h: 106 } },
    ],
  },
  '筆': {
    parts: [
      { glyphRef: '竹', box: { x: 20, y: 4, w: 160, h: 76 } },
      { glyphRef: '聿', box: { x: 46, y: 84, w: 108, h: 112 } },
    ],
  },
  '他': {
    parts: [
      { glyphRef: '亻', box: { x: 8, y: 16, w: 62, h: 168 } },
      { glyphRef: '也', box: { x: 72, y: 30, w: 120, h: 150 } },
    ],
  },
  '負': {
    parts: [
      { glyphRef: '人', box: { x: 52, y: 4, w: 96, h: 70 } },
      { glyphRef: '貝', box: { x: 34, y: 74, w: 132, h: 122 } },
    ],
  },
  '待': {
    parts: [
      { glyphRef: '彳', box: { x: 6, y: 16, w: 64, h: 168 } },
      { glyphRef: '寺', box: { x: 74, y: 14, w: 118, h: 172 } },
    ],
  },
  '短': {
    parts: [
      { glyphRef: '矢', box: { x: 8, y: 18, w: 86, h: 164 } },
      { glyphRef: '豆', box: { x: 98, y: 22, w: 94, h: 156 } },
    ],
  },
  '港': {
    parts: [
      { glyphRef: '氵', box: { x: 6, y: 26, w: 62, h: 150 } },
      { glyphRef: '巷', box: { x: 72, y: 10, w: 122, h: 178 } },
    ],
  },
  '持': {
    parts: [
      { glyphRef: '扌', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '寺', box: { x: 76, y: 14, w: 118, h: 172 } },
    ],
  },
  '病': {
    parts: [
      { glyphRef: '疒', box: { x: 6, y: 8, w: 188, h: 184 } },
      { glyphRef: '丙', box: { x: 74, y: 44, w: 94, h: 132 } },
    ],
  },
  '湯': {
    parts: [
      { glyphRef: '氵', box: { x: 6, y: 26, w: 62, h: 150 } },
      { glyphRef: '昜', box: { x: 72, y: 10, w: 122, h: 180 } },
    ],
  },
  '両': {
    parts: [
      { glyphRef: '一', box: { x: 24, y: 8, w: 152, h: 20 } },
      { glyphRef: '冂', box: { x: 20, y: 30, w: 160, h: 160 } },
      { glyphRef: '人', box: { x: 50, y: 64, w: 44, h: 92 } },
      { glyphRef: '人', box: { x: 106, y: 64, w: 44, h: 92 } },
    ],
  },
  // ---- 小3: 音パーツ・部首のうち単体一次資料が無い共通部品の仮合成 ----
  '昷': {
    parts: [
      { glyphRef: '日', box: { x: 34, y: 16, w: 132, h: 88 } },
      { glyphRef: '皿', box: { x: 20, y: 110, w: 160, h: 76 } },
    ],
  },
  '完': {
    parts: [
      { glyphRef: '宀', role: 'semantic', box: { x: 10, y: 6, w: 180, h: 64 } },
      { glyphRef: '元', role: 'phonetic', box: { x: 28, y: 74, w: 144, h: 116 } },
    ],
  },
  '𦰩': {
    parts: [
      { glyphRef: '艹', box: { x: 20, y: 4, w: 160, h: 44 } },
      { glyphRef: '口', box: { x: 56, y: 50, w: 88, h: 56 } },
      { glyphRef: '一', box: { x: 38, y: 108, w: 124, h: 18 } },
      { glyphRef: '大', box: { x: 40, y: 112, w: 120, h: 84 } },
    ],
  },
  '官': {
    parts: [
      { glyphRef: '宀', box: { x: 10, y: 6, w: 180, h: 60 } },
      { glyphRef: '𠂤', box: { x: 56, y: 66, w: 88, h: 128 } },
    ],
  },
  '罙': {
    parts: [
      { glyphRef: '穴', box: { x: 24, y: 10, w: 152, h: 84 } },
      { glyphRef: '木', box: { x: 28, y: 96, w: 144, h: 96 } },
    ],
  },
  '录': {
    parts: [
      { glyphRef: '彐', box: { x: 42, y: 8, w: 116, h: 70 } },
      { glyphRef: '水', box: { x: 30, y: 82, w: 140, h: 112 } },
    ],
  },
  '案': {
    parts: [
      { glyphRef: '安', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 86 } },
      { glyphRef: '木', role: 'semantic', box: { x: 22, y: 92, w: 156, h: 102 } },
    ],
  },
  '英': {
    parts: [
      { glyphRef: '艹', role: 'semantic', box: { x: 16, y: 2, w: 168, h: 76 } },
      { glyphRef: '央', role: 'phonetic', box: { x: 22, y: 82, w: 156, h: 112 } },
    ],
  },
  '媛': {
    parts: [
      { glyphRef: '女', role: 'semantic', box: { x: 6, y: 16, w: 60, h: 168 } },
      { glyphRef: '爰', role: 'phonetic', box: { x: 70, y: 10, w: 120, h: 180 } },
    ],
  },
  '岡': {
    parts: [
      { glyphRef: '冂', box: { x: 6, y: 8, w: 188, h: 178 } },
      { glyphRef: '八', box: { x: 92, y: 22, w: 52, h: 34 } },
      { glyphRef: '一', box: { x: 82, y: 58, w: 96, h: 16 } },
      { glyphRef: '山', box: { x: 66, y: 78, w: 100, h: 100 } },
    ],
  },
  '課': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '果', role: 'phonetic', box: { x: 84, y: 10, w: 106, h: 180 } },
    ],
  },
  '芽': {
    parts: [
      { glyphRef: '艹', role: 'semantic', box: { x: 16, y: 2, w: 168, h: 60 } },
      { glyphRef: '牙', role: 'phonetic', box: { x: 22, y: 66, w: 156, h: 128 } },
    ],
  },
  '械': {
    parts: [
      { glyphRef: '木', role: 'semantic', box: { x: 6, y: 16, w: 68, h: 168 } },
      { glyphRef: '戒', role: 'phonetic', box: { x: 78, y: 10, w: 112, h: 180 } },
    ],
  },
  '街': {
    parts: [
      { glyphRef: '彳', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '圭', role: 'phonetic', box: { x: 56, y: 14, w: 80, h: 168 } },
      { glyphRef: '亍', role: 'semantic', box: { x: 138, y: 16, w: 52, h: 168 } },
    ],
  },
  '潟': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '舄', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '管': {
    parts: [
      { glyphRef: '竹', role: 'semantic', box: { x: 14, y: 2, w: 172, h: 54 } },
      { glyphRef: '宀', role: 'phonetic', box: { x: 34, y: 58, w: 132, h: 58 } },
      { glyphRef: '𠂤', role: 'phonetic', box: { x: 56, y: 118, w: 88, h: 76 } },
    ],
  },
  '関': {
    parts: [
      { glyphRef: '門', role: 'semantic', box: { x: 6, y: 6, w: 188, h: 182 } },
      { glyphRef: '八', role: 'phonetic', box: { x: 84, y: 20, w: 48, h: 30 } },
      { glyphRef: '天', role: 'phonetic', box: { x: 68, y: 54, w: 80, h: 110 } },
    ],
  },
  '訓': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '川', role: 'phonetic', box: { x: 84, y: 10, w: 106, h: 180 } },
    ],
  },
  '郡': {
    parts: [
      { glyphRef: '君', role: 'phonetic', box: { x: 6, y: 16, w: 120, h: 168 } },
      { glyphRef: '阝', role: 'semantic', box: { x: 130, y: 10, w: 60, h: 180 } },
    ],
  },
  '群': {
    parts: [
      { glyphRef: '君', role: 'phonetic', box: { x: 6, y: 14, w: 122, h: 170 } },
      { glyphRef: '羊', role: 'semantic', box: { x: 130, y: 14, w: 64, h: 170 } },
    ],
  },
  '径': {
    parts: [
      { glyphRef: '彳', role: 'semantic', box: { x: 6, y: 16, w: 56, h: 168 } },
      { glyphRef: '圣', role: 'phonetic', box: { x: 66, y: 10, w: 124, h: 180 } },
    ],
  },
  '芸': {
    parts: [
      { glyphRef: '艹', role: 'semantic', box: { x: 16, y: 2, w: 168, h: 64 } },
      { glyphRef: '云', role: 'phonetic', box: { x: 22, y: 70, w: 156, h: 124 } },
    ],
  },
  '結': {
    parts: [
      { glyphRef: '糸', role: 'semantic', box: { x: 6, y: 16, w: 68, h: 168 } },
      { glyphRef: '吉', role: 'phonetic', box: { x: 78, y: 10, w: 112, h: 180 } },
    ],
  },
  '候': {
    parts: [
      { glyphRef: '侯', box: { x: 18, y: 8, w: 178, h: 184 } },
      { glyphRef: '丨', box: { x: 38, y: 20, w: 16, h: 160 } },
    ],
  },
  '佐': {
    parts: [
      { glyphRef: '亻', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '左', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '埼': {
    parts: [
      { glyphRef: '土', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '大', role: 'phonetic', box: { x: 76, y: 4, w: 114, h: 82 } },
      { glyphRef: '可', role: 'phonetic', box: { x: 72, y: 90, w: 118, h: 102 } },
    ],
  },
  '材': {
    parts: [
      { glyphRef: '木', role: 'semantic', box: { x: 6, y: 16, w: 72, h: 168 } },
      { glyphRef: '才', role: 'phonetic', box: { x: 82, y: 10, w: 108, h: 180 } },
    ],
  },
  '崎': {
    parts: [
      { glyphRef: '山', role: 'semantic', box: { x: 6, y: 16, w: 60, h: 168 } },
      { glyphRef: '大', role: 'phonetic', box: { x: 70, y: 4, w: 120, h: 82 } },
      { glyphRef: '可', role: 'phonetic', box: { x: 66, y: 90, w: 124, h: 102 } },
    ],
  },
  '試': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 72, h: 168 } },
      { glyphRef: '工', role: 'phonetic', box: { x: 88, y: 50, w: 66, h: 102 } },
      { glyphRef: '弋', role: 'phonetic', box: { x: 116, y: 10, w: 78, h: 176 } },
    ],
  },
  '治': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '台', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '滋': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '八', role: 'phonetic', box: { x: 102, y: 8, w: 56, h: 34 } },
      { glyphRef: '一', role: 'phonetic', box: { x: 82, y: 44, w: 108, h: 14 } },
      { glyphRef: '幺', role: 'phonetic', box: { x: 72, y: 60, w: 58, h: 134 } },
      { glyphRef: '幺', role: 'phonetic', box: { x: 134, y: 60, w: 58, h: 134 } },
    ],
  },
  '松': {
    parts: [
      { glyphRef: '木', role: 'semantic', box: { x: 6, y: 16, w: 72, h: 168 } },
      { glyphRef: '公', role: 'phonetic', box: { x: 82, y: 10, w: 108, h: 180 } },
    ],
  },
  '信': {
    parts: [
      { glyphRef: '亻', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '言', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '清': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '青', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '静': {
    parts: [
      { glyphRef: '青', role: 'phonetic', box: { x: 6, y: 16, w: 86, h: 168 } },
      { glyphRef: '争', role: 'semantic', box: { x: 96, y: 10, w: 94, h: 180 } },
    ],
  },
  '席': {
    parts: [
      { glyphRef: '广', box: { x: 6, y: 6, w: 188, h: 186 } },
      { glyphRef: '廿', box: { x: 56, y: 32, w: 108, h: 46 } },
      { glyphRef: '巾', box: { x: 66, y: 84, w: 88, h: 104 } },
    ],
  },
  '積': {
    parts: [
      { glyphRef: '禾', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '丰', role: 'phonetic', box: { x: 76, y: 4, w: 114, h: 54 } },
      { glyphRef: '貝', role: 'phonetic', box: { x: 72, y: 62, w: 118, h: 130 } },
    ],
  },
  '浅': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '戔', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '側': {
    parts: [
      { glyphRef: '亻', role: 'semantic', box: { x: 6, y: 16, w: 46, h: 168 } },
      { glyphRef: '貝', role: 'phonetic', box: { x: 54, y: 18, w: 82, h: 168 } },
      { glyphRef: '刂', role: 'phonetic', box: { x: 138, y: 14, w: 52, h: 168 } },
    ],
  },
  '隊': {
    parts: [
      { glyphRef: '阝', box: { x: 6, y: 16, w: 54, h: 168 } },
      { glyphRef: '八', box: { x: 64, y: 4, w: 126, h: 42 } },
      { glyphRef: '豕', box: { x: 60, y: 50, w: 130, h: 142 } },
    ],
  },
  '達': {
    parts: [
      { glyphRef: '辶', role: 'semantic', box: { x: 4, y: 24, w: 190, h: 170 } },
      { glyphRef: '土', role: 'phonetic', box: { x: 92, y: 8, w: 84, h: 58 } },
      { glyphRef: '羊', role: 'phonetic', box: { x: 78, y: 64, w: 108, h: 120 } },
    ],
  },
  '置': {
    parts: [
      { glyphRef: '网', role: 'semantic', box: { x: 16, y: 2, w: 168, h: 60 } },
      { glyphRef: '直', role: 'phonetic', box: { x: 22, y: 66, w: 156, h: 128 } },
    ],
  },
  '低': {
    parts: [
      { glyphRef: '亻', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '氐', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '底': {
    parts: [
      { glyphRef: '广', role: 'semantic', box: { x: 6, y: 6, w: 188, h: 186 } },
      { glyphRef: '氐', role: 'phonetic', box: { x: 56, y: 52, w: 132, h: 138 } },
    ],
  },
  '努': {
    parts: [
      { glyphRef: '奴', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 100 } },
      { glyphRef: '力', role: 'semantic', box: { x: 22, y: 106, w: 156, h: 88 } },
    ],
  },
  '灯': {
    parts: [
      { glyphRef: '火', role: 'semantic', box: { x: 6, y: 16, w: 70, h: 168 } },
      { glyphRef: '丁', role: 'phonetic', box: { x: 80, y: 10, w: 110, h: 180 } },
    ],
  },
  '働': {
    parts: [
      { glyphRef: '亻', box: { x: 6, y: 16, w: 46, h: 168 } },
      { glyphRef: '重', box: { x: 54, y: 12, w: 80, h: 168 } },
      { glyphRef: '力', box: { x: 136, y: 20, w: 60, h: 168 } },
    ],
  },
  '特': {
    parts: [
      { glyphRef: '牛', role: 'semantic', box: { x: 6, y: 16, w: 68, h: 168 } },
      { glyphRef: '寺', role: 'phonetic', box: { x: 78, y: 10, w: 112, h: 180 } },
    ],
  },
  '栃': {
    parts: [
      { glyphRef: '木', role: 'semantic', box: { x: 6, y: 14, w: 68, h: 172 } },
      { glyphRef: '厂', box: { x: 76, y: 10, w: 120, h: 90 } },
      { glyphRef: '万', box: { x: 96, y: 66, w: 94, h: 120 } },
    ],
  },
  '奈': {
    parts: [
      { glyphRef: '大', box: { x: 16, y: 2, w: 168, h: 86 } },
      { glyphRef: '示', box: { x: 22, y: 92, w: 156, h: 102 } },
    ],
  },
  '満': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 46, h: 168 } },
      { glyphRef: '艹', role: 'phonetic', box: { x: 60, y: 4, w: 132, h: 40 } },
      { glyphRef: '一', role: 'phonetic', box: { x: 84, y: 48, w: 86, h: 14 } },
      { glyphRef: '冂', role: 'phonetic', box: { x: 62, y: 62, w: 130, h: 126 } },
      { glyphRef: '人', role: 'phonetic', box: { x: 90, y: 86, w: 48, h: 52 } },
      { glyphRef: '人', role: 'phonetic', box: { x: 114, y: 118, w: 48, h: 58 } },
    ],
  },
  '輪': {
    parts: [
      { glyphRef: '車', role: 'semantic', box: { x: 6, y: 16, w: 76, h: 168 } },
      { glyphRef: '侖', role: 'phonetic', box: { x: 86, y: 10, w: 104, h: 180 } },
    ],
  },
  '連': {
    parts: [
      { glyphRef: '辶', role: 'semantic', box: { x: 4, y: 24, w: 190, h: 170 } },
      { glyphRef: '車', role: 'phonetic', box: { x: 66, y: 8, w: 118, h: 172 } },
    ],
  },
  '録': {
    parts: [
      { glyphRef: '金', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '彐', role: 'phonetic', box: { x: 84, y: 4, w: 106, h: 70 } },
      { glyphRef: '水', role: 'phonetic', box: { x: 80, y: 78, w: 110, h: 114 } },
    ],
  },
  '圧': {
    parts: [
      { glyphRef: '厂', box: { x: 8, y: 8, w: 186, h: 182 } },
      { glyphRef: '土', box: { x: 54, y: 76, w: 100, h: 104 } },
    ],
  },
  '営': {
    parts: [
      { glyphRef: '尚', box: { x: 16, y: 2, w: 168, h: 112 } },
      { glyphRef: '口', box: { x: 22, y: 118, w: 156, h: 76 } },
    ],
  },
  '演': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '寅', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '応': {
    parts: [
      { glyphRef: '广', box: { x: 6, y: 6, w: 188, h: 186 } },
      { glyphRef: '心', box: { x: 50, y: 66, w: 112, h: 112 } },
    ],
  },
  '桜': {
    parts: [
      { glyphRef: '木', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '小', role: 'phonetic', box: { x: 76, y: 4, w: 114, h: 68 } },
      { glyphRef: '女', role: 'phonetic', box: { x: 72, y: 76, w: 118, h: 116 } },
    ],
  },
  '価': {
    parts: [
      { glyphRef: '亻', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '西', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '快': {
    parts: [
      { glyphRef: '忄', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '夬', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '確': {
    parts: [
      { glyphRef: '石', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '隺', role: 'phonetic', box: { x: 76, y: 10, w: 114, h: 180 } },
    ],
  },
  '刊': {
    parts: [
      { glyphRef: '干', role: 'phonetic', box: { x: 6, y: 16, w: 126, h: 168 } },
      { glyphRef: '刂', role: 'semantic', box: { x: 136, y: 10, w: 54, h: 180 } },
    ],
  },
  '幹': {
    parts: [
      { glyphRef: '十', box: { x: 28, y: 4, w: 56, h: 44 } },
      { glyphRef: '日', box: { x: 20, y: 50, w: 78, h: 64 } },
      { glyphRef: '十', box: { x: 34, y: 118, w: 50, h: 54 } },
      { glyphRef: '人', box: { x: 112, y: 12, w: 70, h: 78 } },
      { glyphRef: '干', box: { x: 112, y: 94, w: 76, h: 96 } },
    ],
  },
  '慣': {
    parts: [
      { glyphRef: '忄', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '母', role: 'phonetic', box: { x: 58, y: 4, w: 132, h: 78 } },
      { glyphRef: '貝', role: 'phonetic', box: { x: 54, y: 86, w: 136, h: 106 } },
    ],
  },
  '眼': {
    parts: [
      { glyphRef: '目', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '艮', role: 'phonetic', box: { x: 76, y: 10, w: 114, h: 180 } },
    ],
  },
  '紀': {
    parts: [
      { glyphRef: '糸', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '己', role: 'phonetic', box: { x: 76, y: 10, w: 114, h: 180 } },
    ],
  },
  '寄': {
    parts: [
      { glyphRef: '宀', role: 'semantic', box: { x: 38, y: 2, w: 124, h: 46 } },
      { glyphRef: '大', role: 'phonetic', box: { x: 44, y: 48, w: 112, h: 66 } },
      { glyphRef: '可', role: 'phonetic', box: { x: 42, y: 110, w: 116, h: 84 } },
    ],
  },
  '許': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '午', role: 'phonetic', box: { x: 84, y: 10, w: 106, h: 180 } },
    ],
  },
  '均': {
    parts: [
      { glyphRef: '土', role: 'semantic', box: { x: 8, y: 18, w: 68, h: 164 } },
      { glyphRef: '勹', role: 'phonetic', box: { x: 80, y: 14, w: 114, h: 168 } },
      { glyphRef: '冫', role: 'phonetic', box: { x: 106, y: 58, w: 58, h: 84 } },
    ],
  },
  '禁': {
    parts: [
      { glyphRef: '林', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 94 } },
      { glyphRef: '示', role: 'semantic', box: { x: 22, y: 100, w: 156, h: 94 } },
    ],
  },
  '経': {
    parts: [
      { glyphRef: '糸', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '圣', role: 'phonetic', box: { x: 76, y: 10, w: 114, h: 180 } },
    ],
  },
  '潔': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 46, h: 168 } },
      { glyphRef: '㓞', role: 'phonetic', box: { x: 56, y: 4, w: 134, h: 78 } },
      { glyphRef: '糸', role: 'phonetic', box: { x: 52, y: 86, w: 138, h: 106 } },
    ],
  },
  '限': {
    parts: [
      { glyphRef: '阝', role: 'semantic', box: { x: 6, y: 16, w: 54, h: 168 } },
      { glyphRef: '艮', role: 'phonetic', box: { x: 64, y: 10, w: 126, h: 180 } },
    ],
  },
  '現': {
    parts: [
      { glyphRef: '王', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '見', role: 'phonetic', box: { x: 76, y: 10, w: 114, h: 180 } },
    ],
  },
  '減': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 46, h: 168 } },
      { glyphRef: '咸', role: 'phonetic', box: { x: 56, y: 10, w: 134, h: 180 } },
    ],
  },
  '個': {
    parts: [
      { glyphRef: '亻', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '固', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '効': {
    parts: [
      { glyphRef: '交', role: 'phonetic', box: { x: 6, y: 16, w: 114, h: 168 } },
      { glyphRef: '力', role: 'semantic', box: { x: 124, y: 10, w: 66, h: 180 } },
    ],
  },
  '航': {
    parts: [
      { glyphRef: '舟', role: 'semantic', box: { x: 6, y: 16, w: 76, h: 168 } },
      { glyphRef: '亢', role: 'phonetic', box: { x: 86, y: 10, w: 104, h: 180 } },
    ],
  },
  '鉱': {
    parts: [
      { glyphRef: '金', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '広', role: 'phonetic', box: { x: 84, y: 10, w: 106, h: 180 } },
    ],
  },
  '構': {
    parts: [
      { glyphRef: '木', role: 'semantic', box: { x: 6, y: 16, w: 70, h: 168 } },
      { glyphRef: '冓', role: 'phonetic', box: { x: 80, y: 10, w: 110, h: 180 } },
    ],
  },
  '講': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '冓', role: 'phonetic', box: { x: 84, y: 10, w: 106, h: 180 } },
    ],
  },
  '査': {
    parts: [
      { glyphRef: '木', role: 'semantic', box: { x: 16, y: 2, w: 168, h: 92 } },
      { glyphRef: '且', role: 'phonetic', box: { x: 22, y: 98, w: 156, h: 96 } },
    ],
  },
  '災': {
    parts: [
      { glyphRef: '巛', box: { x: 16, y: 2, w: 168, h: 64 } },
      { glyphRef: '火', box: { x: 22, y: 70, w: 156, h: 124 } },
    ],
  },
  '採': {
    parts: [
      { glyphRef: '扌', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '采', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '際': {
    parts: [
      { glyphRef: '阝', role: 'semantic', box: { x: 6, y: 16, w: 54, h: 168 } },
      { glyphRef: '祭', role: 'phonetic', box: { x: 64, y: 10, w: 126, h: 180 } },
    ],
  },
  '財': {
    parts: [
      { glyphRef: '貝', role: 'semantic', box: { x: 6, y: 16, w: 78, h: 168 } },
      { glyphRef: '才', role: 'phonetic', box: { x: 88, y: 10, w: 102, h: 180 } },
    ],
  },
  '罪': {
    parts: [
      { glyphRef: '网', role: 'semantic', box: { x: 16, y: 2, w: 168, h: 60 } },
      { glyphRef: '非', role: 'phonetic', box: { x: 22, y: 66, w: 156, h: 128 } },
    ],
  },
  '酸': {
    parts: [
      { glyphRef: '酉', role: 'semantic', box: { x: 6, y: 16, w: 78, h: 168 } },
      { glyphRef: '夋', role: 'phonetic', box: { x: 88, y: 10, w: 102, h: 180 } },
    ],
  },
  '志': {
    parts: [
      { glyphRef: '士', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 76 } },
      { glyphRef: '心', role: 'semantic', box: { x: 22, y: 82, w: 156, h: 112 } },
    ],
  },
  '飼': {
    parts: [
      { glyphRef: '飠', role: 'semantic', box: { x: 6, y: 16, w: 64, h: 168 } },
      { glyphRef: '司', role: 'phonetic', box: { x: 74, y: 10, w: 116, h: 180 } },
    ],
  },
  '似': {
    parts: [
      { glyphRef: '亻', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '以', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '謝': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 72, h: 168 } },
      { glyphRef: '射', role: 'phonetic', box: { x: 82, y: 10, w: 108, h: 180 } },
    ],
  },
  '授': {
    parts: [
      { glyphRef: '扌', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '受', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '術': {
    parts: [
      { glyphRef: '彳', role: 'semantic', box: { x: 6, y: 16, w: 44, h: 168 } },
      { glyphRef: '木', role: 'phonetic', box: { x: 52, y: 16, w: 88, h: 168 } },
      { glyphRef: '亍', role: 'semantic', box: { x: 142, y: 14, w: 52, h: 168 } },
    ],
  },
  '準': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '隹', role: 'phonetic', box: { x: 62, y: 4, w: 124, h: 112 } },
      { glyphRef: '十', role: 'phonetic', box: { x: 78, y: 118, w: 92, h: 76 } },
    ],
  },
  '証': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '正', role: 'phonetic', box: { x: 84, y: 10, w: 106, h: 180 } },
    ],
  },
  '条': {
    parts: [
      { glyphRef: '夂', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 78 } },
      { glyphRef: '木', role: 'semantic', box: { x: 22, y: 84, w: 156, h: 110 } },
    ],
  },
  '状': {
    parts: [
      { glyphRef: '爿', box: { x: 6, y: 16, w: 70, h: 168 } },
      { glyphRef: '犬', box: { x: 80, y: 10, w: 110, h: 180 } },
    ],
  },
  '情': {
    parts: [
      { glyphRef: '忄', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '青', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '性': {
    parts: [
      { glyphRef: '忄', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '生', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '政': {
    parts: [
      { glyphRef: '正', role: 'phonetic', box: { x: 6, y: 16, w: 116, h: 168 } },
      { glyphRef: '攵', role: 'semantic', box: { x: 126, y: 10, w: 64, h: 180 } },
    ],
  },
  '製': {
    parts: [
      { glyphRef: '制', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 108 } },
      { glyphRef: '衣', role: 'semantic', box: { x: 22, y: 114, w: 156, h: 80 } },
    ],
  },
  '税': {
    parts: [
      { glyphRef: '禾', role: 'semantic', box: { x: 6, y: 16, w: 68, h: 168 } },
      { glyphRef: '兌', role: 'phonetic', box: { x: 78, y: 10, w: 112, h: 180 } },
    ],
  },
  '績': {
    parts: [
      { glyphRef: '糸', role: 'semantic', box: { x: 6, y: 16, w: 60, h: 168 } },
      { glyphRef: '丰', role: 'phonetic', box: { x: 70, y: 4, w: 120, h: 54 } },
      { glyphRef: '貝', role: 'phonetic', box: { x: 66, y: 62, w: 124, h: 130 } },
    ],
  },
  '接': {
    parts: [
      { glyphRef: '扌', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '妾', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '測': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 18, w: 44, h: 168 } },
      { glyphRef: '貝', role: 'phonetic', box: { x: 52, y: 18, w: 86, h: 168 } },
      { glyphRef: '刂', role: 'phonetic', box: { x: 140, y: 14, w: 50, h: 168 } },
    ],
  },
  '損': {
    parts: [
      { glyphRef: '扌', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '員', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '団': {
    parts: [
      { glyphRef: '囗', box: { x: 8, y: 8, w: 184, h: 184 } },
      { glyphRef: '寸', box: { x: 64, y: 56, w: 92, h: 112 } },
    ],
  },
  '築': {
    parts: [
      { glyphRef: '竹', role: 'phonetic', box: { x: 18, y: 2, w: 164, h: 44 } },
      { glyphRef: '工', role: 'phonetic', box: { x: 40, y: 48, w: 58, h: 64 } },
      { glyphRef: '凡', role: 'phonetic', box: { x: 100, y: 48, w: 58, h: 64 } },
      { glyphRef: '木', role: 'semantic', box: { x: 54, y: 114, w: 92, h: 84 } },
    ],
  },
  '貯': {
    parts: [
      { glyphRef: '貝', role: 'semantic', box: { x: 6, y: 16, w: 78, h: 168 } },
      { glyphRef: '宁', role: 'phonetic', box: { x: 88, y: 10, w: 102, h: 180 } },
    ],
  },
  '張': {
    parts: [
      { glyphRef: '弓', role: 'semantic', box: { x: 6, y: 16, w: 68, h: 168 } },
      { glyphRef: '長', role: 'phonetic', box: { x: 78, y: 10, w: 112, h: 180 } },
    ],
  },
  '提': {
    parts: [
      { glyphRef: '扌', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '是', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '程': {
    parts: [
      { glyphRef: '禾', role: 'semantic', box: { x: 6, y: 16, w: 68, h: 168 } },
      { glyphRef: '呈', role: 'phonetic', box: { x: 78, y: 10, w: 112, h: 180 } },
    ],
  },
  '燃': {
    parts: [
      { glyphRef: '火', role: 'semantic', box: { x: 6, y: 16, w: 64, h: 168 } },
      { glyphRef: '然', role: 'phonetic', box: { x: 74, y: 10, w: 116, h: 180 } },
    ],
  },
  '破': {
    parts: [
      { glyphRef: '石', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '皮', role: 'phonetic', box: { x: 76, y: 10, w: 114, h: 180 } },
    ],
  },
  '判': {
    parts: [
      { glyphRef: '半', role: 'phonetic', box: { x: 6, y: 16, w: 124, h: 168 } },
      { glyphRef: '刂', role: 'semantic', box: { x: 134, y: 10, w: 56, h: 180 } },
    ],
  },
  '費': {
    parts: [
      { glyphRef: '弗', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 92 } },
      { glyphRef: '貝', role: 'semantic', box: { x: 22, y: 98, w: 156, h: 96 } },
    ],
  },
  '評': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '平', role: 'phonetic', box: { x: 84, y: 10, w: 106, h: 180 } },
    ],
  },
  '弁': {
    parts: [
      { glyphRef: '厶', box: { x: 16, y: 2, w: 168, h: 80 } },
      { glyphRef: '廾', box: { x: 22, y: 86, w: 156, h: 108 } },
    ],
  },
  '防': {
    parts: [
      { glyphRef: '阝', role: 'semantic', box: { x: 6, y: 16, w: 54, h: 168 } },
      { glyphRef: '方', role: 'phonetic', box: { x: 64, y: 10, w: 126, h: 180 } },
    ],
  },
  '貿': {
    parts: [
      { glyphRef: '卯', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 90 } },
      { glyphRef: '貝', role: 'semantic', box: { x: 22, y: 96, w: 156, h: 98 } },
    ],
  },
  '脈': {
    parts: [
      { glyphRef: '月', role: 'semantic', box: { x: 6, y: 16, w: 58, h: 168 } },
      { glyphRef: '永', role: 'phonetic', box: { x: 68, y: 10, w: 122, h: 180 } },
    ],
  },
  '脳': {
    parts: [
      { glyphRef: '月', role: 'semantic', box: { x: 6, y: 16, w: 58, h: 168 } },
      { glyphRef: '小', role: 'phonetic', box: { x: 68, y: 4, w: 122, h: 68 } },
      { glyphRef: '凶', role: 'phonetic', box: { x: 64, y: 76, w: 126, h: 116 } },
    ],
  },
  '肺': {
    parts: [
      { glyphRef: '月', role: 'semantic', box: { x: 6, y: 16, w: 58, h: 168 } },
      { glyphRef: '巿', role: 'phonetic', box: { x: 68, y: 10, w: 122, h: 180 } },
    ],
  },
  '遺': {
    parts: [
      { glyphRef: '辶', role: 'semantic', box: { x: 4, y: 24, w: 190, h: 170 } },
      { glyphRef: '貴', role: 'phonetic', box: { x: 64, y: 8, w: 124, h: 176 } },
    ],
  },
  '宇': {
    parts: [
      { glyphRef: '宀', role: 'semantic', box: { x: 16, y: 2, w: 168, h: 76 } },
      { glyphRef: '于', role: 'phonetic', box: { x: 22, y: 82, w: 156, h: 112 } },
    ],
  },
  '映': {
    parts: [
      { glyphRef: '日', role: 'semantic', box: { x: 6, y: 16, w: 62, h: 168 } },
      { glyphRef: '央', role: 'phonetic', box: { x: 72, y: 10, w: 118, h: 180 } },
    ],
  },
  '沿': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '八', role: 'phonetic', box: { x: 58, y: 4, w: 132, h: 76 } },
      { glyphRef: '口', role: 'phonetic', box: { x: 54, y: 84, w: 136, h: 108 } },
    ],
  },
  '恩': {
    parts: [
      { glyphRef: '因', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 100 } },
      { glyphRef: '心', role: 'semantic', box: { x: 22, y: 106, w: 156, h: 88 } },
    ],
  },
  '拡': {
    parts: [
      { glyphRef: '扌', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '広', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '株': {
    parts: [
      { glyphRef: '木', role: 'semantic', box: { x: 6, y: 16, w: 70, h: 168 } },
      { glyphRef: '朱', role: 'phonetic', box: { x: 80, y: 10, w: 110, h: 180 } },
    ],
  },
  '巻': {
    parts: [
      { glyphRef: '八', box: { x: 40, y: 2, w: 120, h: 40 } },
      { glyphRef: '夫', box: { x: 28, y: 46, w: 144, h: 72 } },
      { glyphRef: '己', box: { x: 42, y: 122, w: 116, h: 70 } },
    ],
  },
  '机': {
    parts: [
      { glyphRef: '木', role: 'semantic', box: { x: 6, y: 16, w: 72, h: 168 } },
      { glyphRef: '几', role: 'phonetic', box: { x: 82, y: 10, w: 108, h: 180 } },
    ],
  },
  '吸': {
    parts: [
      { glyphRef: '口', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '及', role: 'phonetic', box: { x: 76, y: 10, w: 114, h: 180 } },
    ],
  },
  '勤': {
    parts: [
      { glyphRef: '堇', role: 'phonetic', box: { x: 6, y: 16, w: 124, h: 168 } },
      { glyphRef: '力', role: 'semantic', box: { x: 134, y: 10, w: 56, h: 180 } },
    ],
  },
  '劇': {
    parts: [
      { glyphRef: '豦', role: 'phonetic', box: { x: 6, y: 16, w: 132, h: 168 } },
      { glyphRef: '刂', role: 'semantic', box: { x: 142, y: 10, w: 48, h: 180 } },
    ],
  },
  '激': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '敫', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '絹': {
    parts: [
      { glyphRef: '糸', role: 'semantic', box: { x: 6, y: 16, w: 60, h: 168 } },
      { glyphRef: '肙', role: 'phonetic', box: { x: 70, y: 10, w: 120, h: 180 } },
    ],
  },
  '憲': {
    parts: [
      { glyphRef: '宀', box: { x: 40, y: 2, w: 120, h: 40 } },
      { glyphRef: '丰', box: { x: 72, y: 46, w: 56, h: 44 } },
      { glyphRef: '网', box: { x: 44, y: 94, w: 112, h: 54 } },
      { glyphRef: '心', box: { x: 36, y: 152, w: 128, h: 42 } },
    ],
  },
  '源': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 46, h: 168 } },
      { glyphRef: '原', role: 'phonetic', box: { x: 56, y: 10, w: 134, h: 180 } },
    ],
  },
  '呼': {
    parts: [
      { glyphRef: '口', role: 'semantic', box: { x: 6, y: 16, w: 64, h: 168 } },
      { glyphRef: '乎', role: 'phonetic', box: { x: 74, y: 10, w: 116, h: 180 } },
    ],
  },
  '誤': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 68, h: 168 } },
      { glyphRef: '口', role: 'phonetic', box: { x: 78, y: 4, w: 112, h: 62 } },
      { glyphRef: '天', role: 'phonetic', box: { x: 74, y: 70, w: 116, h: 122 } },
    ],
  },
  '鋼': {
    parts: [
      { glyphRef: '金', role: 'semantic', box: { x: 6, y: 18, w: 64, h: 164 } },
      { glyphRef: '冂', role: 'phonetic', box: { x: 72, y: 10, w: 122, h: 176 } },
      { glyphRef: '八', role: 'phonetic', box: { x: 112, y: 22, w: 44, h: 30 } },
      { glyphRef: '一', role: 'phonetic', box: { x: 98, y: 56, w: 72, h: 16 } },
      { glyphRef: '山', role: 'phonetic', box: { x: 92, y: 78, w: 84, h: 86 } },
    ],
  },
  '刻': {
    parts: [
      { glyphRef: '亥', role: 'phonetic', box: { x: 6, y: 16, w: 126, h: 168 } },
      { glyphRef: '刂', role: 'semantic', box: { x: 136, y: 10, w: 54, h: 180 } },
    ],
  },
  '穀': {
    parts: [
      { glyphRef: '士', box: { x: 18, y: 4, w: 88, h: 36 } },
      { glyphRef: '冖', box: { x: 10, y: 42, w: 104, h: 24 } },
      { glyphRef: '一', box: { x: 18, y: 66, w: 88, h: 14 } },
      { glyphRef: '禾', role: 'semantic', box: { x: 16, y: 82, w: 96, h: 108 } },
      { glyphRef: '殳', role: 'phonetic', box: { x: 118, y: 18, w: 76, h: 164 } },
    ],
  },
  '砂': {
    parts: [
      { glyphRef: '石', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '少', role: 'phonetic', box: { x: 76, y: 10, w: 114, h: 180 } },
    ],
  },
  '座': {
    parts: [
      { glyphRef: '广', role: 'semantic', box: { x: 6, y: 6, w: 188, h: 186 } },
      { glyphRef: '坐', role: 'phonetic', box: { x: 54, y: 56, w: 130, h: 132 } },
    ],
  },
  '済': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 46, h: 168 } },
      { glyphRef: '斉', role: 'phonetic', box: { x: 56, y: 10, w: 134, h: 180 } },
    ],
  },
  '策': {
    parts: [
      { glyphRef: '竹', role: 'semantic', box: { x: 16, y: 2, w: 168, h: 60 } },
      { glyphRef: '朿', role: 'phonetic', box: { x: 22, y: 66, w: 156, h: 128 } },
    ],
  },
  '私': {
    parts: [
      { glyphRef: '禾', role: 'semantic', box: { x: 6, y: 16, w: 82, h: 168 } },
      { glyphRef: '厶', role: 'phonetic', box: { x: 92, y: 10, w: 98, h: 180 } },
    ],
  },
  '詞': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '司', role: 'phonetic', box: { x: 84, y: 10, w: 106, h: 180 } },
    ],
  },
  '誌': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '士', role: 'phonetic', box: { x: 76, y: 4, w: 114, h: 64 } },
      { glyphRef: '心', role: 'phonetic', box: { x: 72, y: 72, w: 118, h: 120 } },
    ],
  },
  '磁': {
    parts: [
      { glyphRef: '石', role: 'semantic', box: { x: 6, y: 18, w: 64, h: 164 } },
      { glyphRef: '八', role: 'phonetic', box: { x: 90, y: 8, w: 46, h: 32 } },
      { glyphRef: '一', role: 'phonetic', box: { x: 72, y: 42, w: 116, h: 14 } },
      { glyphRef: '幺', role: 'phonetic', box: { x: 70, y: 60, w: 58, h: 132 } },
      { glyphRef: '幺', role: 'phonetic', box: { x: 132, y: 60, w: 56, h: 132 } },
    ],
  },
  '捨': {
    parts: [
      { glyphRef: '扌', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '舍', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '縦': {
    parts: [
      { glyphRef: '糸', role: 'semantic', box: { x: 6, y: 16, w: 58, h: 168 } },
      { glyphRef: '従', role: 'phonetic', box: { x: 68, y: 10, w: 122, h: 180 } },
    ],
  },
  '縮': {
    parts: [
      { glyphRef: '糸', role: 'semantic', box: { x: 6, y: 16, w: 58, h: 168 } },
      { glyphRef: '宿', role: 'phonetic', box: { x: 68, y: 10, w: 122, h: 180 } },
    ],
  },
  '熟': {
    parts: [
      { glyphRef: '孰', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 142 } },
      { glyphRef: '灬', role: 'semantic', box: { x: 22, y: 148, w: 156, h: 46 } },
    ],
  },
  '署': {
    parts: [
      { glyphRef: '网', role: 'semantic', box: { x: 16, y: 2, w: 168, h: 60 } },
      { glyphRef: '者', role: 'phonetic', box: { x: 22, y: 66, w: 156, h: 128 } },
    ],
  },
  '諸': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '者', role: 'phonetic', box: { x: 84, y: 10, w: 106, h: 180 } },
    ],
  },
  '傷': {
    parts: [
      { glyphRef: '亻', role: 'semantic', box: { x: 6, y: 16, w: 46, h: 168 } },
      { glyphRef: '人', role: 'phonetic', box: { x: 74, y: 4, w: 54, h: 48 } },
      { glyphRef: '昜', role: 'phonetic', box: { x: 54, y: 54, w: 138, h: 140 } },
    ],
  },
  '推': {
    parts: [
      { glyphRef: '扌', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '隹', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '洗': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '先', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '銭': {
    parts: [
      { glyphRef: '金', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '戔', role: 'phonetic', box: { x: 84, y: 10, w: 106, h: 180 } },
    ],
  },
  '窓': {
    parts: [
      { glyphRef: '穴', box: { x: 16, y: 2, w: 168, h: 62 } },
      { glyphRef: '厶', box: { x: 68, y: 68, w: 64, h: 52 } },
      { glyphRef: '心', box: { x: 36, y: 124, w: 128, h: 68 } },
    ],
  },
  '装': {
    parts: [
      { glyphRef: '爿', role: 'phonetic', box: { x: 22, y: 8, w: 68, h: 80 } },
      { glyphRef: '士', role: 'phonetic', box: { x: 94, y: 8, w: 76, h: 80 } },
      { glyphRef: '衣', role: 'semantic', box: { x: 38, y: 94, w: 124, h: 102 } },
    ],
  },
  '臓': {
    parts: [
      { glyphRef: '月', role: 'semantic', box: { x: 6, y: 16, w: 56, h: 168 } },
      { glyphRef: '蔵', role: 'phonetic', box: { x: 66, y: 10, w: 124, h: 180 } },
    ],
  },
  '存': {
    parts: [
      { glyphRef: '才', role: 'phonetic', box: { x: 26, y: 8, w: 128, h: 82 } },
      { glyphRef: '子', role: 'semantic', box: { x: 48, y: 82, w: 104, h: 112 } },
    ],
  },
  '宅': {
    parts: [
      { glyphRef: '宀', role: 'semantic', box: { x: 16, y: 2, w: 168, h: 78 } },
      { glyphRef: '乇', role: 'phonetic', box: { x: 22, y: 84, w: 156, h: 110 } },
    ],
  },
  '担': {
    parts: [
      { glyphRef: '扌', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '旦', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '探': {
    parts: [
      { glyphRef: '扌', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '穴', role: 'phonetic', box: { x: 58, y: 4, w: 132, h: 78 } },
      { glyphRef: '木', role: 'phonetic', box: { x: 54, y: 86, w: 136, h: 106 } },
    ],
  },
  '誕': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 68, h: 168 } },
      { glyphRef: '延', role: 'phonetic', box: { x: 78, y: 10, w: 112, h: 180 } },
    ],
  },
  '暖': {
    parts: [
      { glyphRef: '日', role: 'semantic', box: { x: 6, y: 16, w: 58, h: 168 } },
      { glyphRef: '爰', role: 'phonetic', box: { x: 68, y: 10, w: 122, h: 180 } },
    ],
  },
  '値': {
    parts: [
      { glyphRef: '亻', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '直', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '宙': {
    parts: [
      { glyphRef: '宀', role: 'semantic', box: { x: 16, y: 2, w: 168, h: 76 } },
      { glyphRef: '由', role: 'phonetic', box: { x: 22, y: 82, w: 156, h: 112 } },
    ],
  },
  '著': {
    parts: [
      { glyphRef: '艹', role: 'semantic', box: { x: 16, y: 2, w: 168, h: 50 } },
      { glyphRef: '者', role: 'phonetic', box: { x: 22, y: 56, w: 156, h: 138 } },
    ],
  },
  '腸': {
    parts: [
      { glyphRef: '月', role: 'semantic', box: { x: 6, y: 16, w: 58, h: 168 } },
      { glyphRef: '昜', role: 'phonetic', box: { x: 68, y: 10, w: 122, h: 180 } },
    ],
  },
  '潮': {
    parts: [
      { glyphRef: '氵', role: 'semantic', box: { x: 6, y: 16, w: 44, h: 168 } },
      { glyphRef: '朝', role: 'phonetic', box: { x: 54, y: 10, w: 136, h: 180 } },
    ],
  },
  '賃': {
    parts: [
      { glyphRef: '任', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 92 } },
      { glyphRef: '貝', role: 'semantic', box: { x: 22, y: 98, w: 156, h: 96 } },
    ],
  },
  '痛': {
    parts: [
      { glyphRef: '疒', role: 'semantic', box: { x: 6, y: 8, w: 188, h: 184 } },
      { glyphRef: '甬', role: 'phonetic', box: { x: 58, y: 46, w: 122, h: 140 } },
    ],
  },
  '敵': {
    parts: [
      { glyphRef: '亠', role: 'phonetic', box: { x: 44, y: 4, w: 56, h: 24 } },
      { glyphRef: '八', role: 'phonetic', box: { x: 30, y: 28, w: 84, h: 30 } },
      { glyphRef: '冂', role: 'phonetic', box: { x: 16, y: 60, w: 106, h: 126 } },
      { glyphRef: '古', role: 'phonetic', box: { x: 38, y: 82, w: 64, h: 90 } },
      { glyphRef: '攵', role: 'semantic', box: { x: 128, y: 20, w: 68, h: 160 } },
    ],
  },
  '難': {
    parts: [
      { glyphRef: '廿', role: 'phonetic', box: { x: 10, y: 4, w: 100, h: 44 } },
      { glyphRef: '口', role: 'phonetic', box: { x: 14, y: 52, w: 52, h: 54 } },
      { glyphRef: '夫', role: 'phonetic', box: { x: 26, y: 100, w: 84, h: 92 } },
      { glyphRef: '隹', role: 'semantic', box: { x: 112, y: 10, w: 82, h: 180 } },
    ],
  },
  '認': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 66, h: 168 } },
      { glyphRef: '忍', role: 'phonetic', box: { x: 76, y: 10, w: 114, h: 180 } },
    ],
  },
  '納': {
    parts: [
      { glyphRef: '糸', role: 'semantic', box: { x: 6, y: 16, w: 64, h: 168 } },
      { glyphRef: '内', role: 'phonetic', box: { x: 74, y: 10, w: 116, h: 180 } },
    ],
  },
  '俳': {
    parts: [
      { glyphRef: '亻', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '非', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '晩': {
    parts: [
      { glyphRef: '日', role: 'semantic', box: { x: 6, y: 16, w: 62, h: 168 } },
      { glyphRef: '免', role: 'phonetic', box: { x: 72, y: 10, w: 118, h: 180 } },
    ],
  },
  '批': {
    parts: [
      { glyphRef: '扌', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '比', role: 'phonetic', box: { x: 58, y: 10, w: 132, h: 180 } },
    ],
  },
  '秘': {
    parts: [
      { glyphRef: '禾', role: 'semantic', box: { x: 6, y: 16, w: 70, h: 168 } },
      { glyphRef: '必', role: 'phonetic', box: { x: 80, y: 10, w: 110, h: 180 } },
    ],
  },
  '俵': {
    parts: [
      { glyphRef: '亻', role: 'semantic', box: { x: 6, y: 16, w: 48, h: 168 } },
      { glyphRef: '一', role: 'phonetic', box: { x: 64, y: 8, w: 126, h: 18 } },
      { glyphRef: '十', role: 'phonetic', box: { x: 88, y: 26, w: 76, h: 52 } },
      { glyphRef: '毛', role: 'phonetic', box: { x: 72, y: 78, w: 112, h: 114 } },
    ],
  },
  '陛': {
    parts: [
      { glyphRef: '阝', role: 'semantic', box: { x: 6, y: 16, w: 54, h: 168 } },
      { glyphRef: '比', role: 'phonetic', box: { x: 80, y: 8, w: 108, h: 86 } },
      { glyphRef: '土', role: 'phonetic', box: { x: 86, y: 98, w: 96, h: 92 } },
    ],
  },
  '閉': {
    parts: [
      { glyphRef: '門', role: 'semantic', box: { x: 6, y: 6, w: 188, h: 182 } },
      { glyphRef: '才', role: 'phonetic', box: { x: 68, y: 66, w: 68, h: 96 } },
    ],
  },
  '補': {
    parts: [
      { glyphRef: '衤', role: 'semantic', box: { x: 6, y: 16, w: 56, h: 168 } },
      { glyphRef: '甫', role: 'phonetic', box: { x: 66, y: 10, w: 124, h: 180 } },
    ],
  },
  '暮': {
    parts: [
      { glyphRef: '莫', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 108 } },
      { glyphRef: '日', role: 'semantic', box: { x: 22, y: 114, w: 156, h: 80 } },
    ],
  },
  '訪': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '方', role: 'phonetic', box: { x: 84, y: 10, w: 106, h: 180 } },
    ],
  },
  '棒': {
    parts: [
      { glyphRef: '木', role: 'semantic', box: { x: 6, y: 16, w: 68, h: 168 } },
      { glyphRef: '奉', role: 'phonetic', box: { x: 78, y: 10, w: 112, h: 180 } },
    ],
  },
  '枚': {
    parts: [
      { glyphRef: '木', role: 'semantic', box: { x: 6, y: 16, w: 72, h: 168 } },
      { glyphRef: '攵', role: 'phonetic', box: { x: 82, y: 10, w: 108, h: 180 } },
    ],
  },
  '密': {
    parts: [
      { glyphRef: '宀', role: 'semantic', box: { x: 42, y: 2, w: 116, h: 44 } },
      { glyphRef: '必', role: 'phonetic', box: { x: 56, y: 48, w: 88, h: 66 } },
      { glyphRef: '山', role: 'semantic', box: { x: 54, y: 116, w: 92, h: 80 } },
    ],
  },
  '訳': {
    parts: [
      { glyphRef: '言', role: 'semantic', box: { x: 6, y: 16, w: 74, h: 168 } },
      { glyphRef: '尺', role: 'phonetic', box: { x: 84, y: 10, w: 106, h: 180 } },
    ],
  },
  '優': {
    parts: [
      { glyphRef: '亻', role: 'semantic', box: { x: 6, y: 16, w: 46, h: 168 } },
      { glyphRef: '憂', role: 'phonetic', box: { x: 56, y: 10, w: 134, h: 180 } },
    ],
  },
  '預': {
    parts: [
      { glyphRef: '予', role: 'phonetic', box: { x: 6, y: 16, w: 76, h: 168 } },
      { glyphRef: '頁', role: 'semantic', box: { x: 86, y: 10, w: 104, h: 180 } },
    ],
  },
  '翌': {
    parts: [
      { glyphRef: '羽', role: 'phonetic', box: { x: 16, y: 2, w: 168, h: 88 } },
      { glyphRef: '立', role: 'semantic', box: { x: 22, y: 94, w: 156, h: 100 } },
    ],
  },
  '乱': {
    parts: [
      { glyphRef: '舌', box: { x: 12, y: 18, w: 112, h: 164 } },
      { glyphRef: '乚', box: { x: 116, y: 22, w: 74, h: 162 } },
    ],
  },
  '裏': {
    parts: [
      { glyphRef: '亠', role: 'semantic', box: { x: 72, y: 2, w: 56, h: 22 } },
      { glyphRef: '里', role: 'phonetic', box: { x: 48, y: 26, w: 104, h: 90 } },
      { glyphRef: '衣', role: 'semantic', box: { x: 26, y: 112, w: 148, h: 84 } },
    ],
  },
  '律': {
    parts: [
      { glyphRef: '彳', role: 'semantic', box: { x: 6, y: 16, w: 52, h: 168 } },
      { glyphRef: '聿', role: 'phonetic', box: { x: 62, y: 10, w: 128, h: 180 } },
    ],
  },
};

// 小3 の部品古文字で参照するが、学年字・semanticPart/phoneticPart には現れない補助部品
const GRADE_EXTRA_PARTS = {
  2: ['辛'],
  3: ['厂', '彐', '冂'],
  4: ['爰', '牙', '戒', '圭', '亍', '舄', '吉', '侯', '丨', '幺', '廿', '丰', '戔', '刂', '豕', '网', '氐', '奴', '侖'],
  5: ['寅', '忄', '隺', '勹', '冫', '㓞', '亢', '冓', '巛', '采', '夋', '夂', '爿', '兌', '妾', '宁', '呈', '弗', '廾', '卯'],
  6: ['凶', '巿', '于', '朱', '几', '堇', '豦', '敫', '肙', '乎', '亥', '冖', '坐', '斉', '朿', '舍', '孰', '乇', '旦', '亠', '忍', '衤', '甫', '莫', '奉', '憂'],
};

const COMPOSITE_NOTE = '一次資料（Wikimedia Commons PD）に単体古文字が存在しないため、構成部品の古文字を合成した仮ステージです。';

function parseArgs(argv) {
  const out = {
    grade: null,
    extra: [],
    out: null,
    preserveCustom: false,
    includeParts: false,
    composites: false,
    skipSelected: [],
  };
  const addExtra = (value) => {
    if (typeof value !== 'string') return;
    value.split(',').forEach((s) => {
      const t = s.trim();
      if (t && !out.extra.includes(t)) out.extra.push(t);
    });
  };
  const addSkipSelected = (value) => {
    if (typeof value !== 'string') return;
    value.split(',').forEach((s) => {
      const t = s.trim();
      if (t && !out.skipSelected.includes(t)) out.skipSelected.push(t);
    });
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--preserve-custom') { out.preserveCustom = true; continue; }
    if (a === '--include-parts') { out.includeParts = true; continue; }
    if (a === '--composites') { out.composites = true; continue; }
    if (a === '--grade' && argv[i + 1] !== undefined) { out.grade = String(argv[++i]).trim(); continue; }
    if (a.startsWith('--grade=')) { out.grade = a.slice('--grade='.length).trim(); continue; }
    if (a === '--extra' && argv[i + 1] !== undefined) { addExtra(argv[++i]); continue; }
    if (a.startsWith('--extra=')) { addExtra(a.slice('--extra='.length)); continue; }
    if (a === '--skip-selected' && argv[i + 1] !== undefined) { addSkipSelected(argv[++i]); continue; }
    if (a.startsWith('--skip-selected=')) { addSkipSelected(a.slice('--skip-selected='.length)); continue; }
    if (a === '--out' && argv[i + 1] !== undefined) { out.out = argv[++i]; continue; }
    if (a.startsWith('--out=')) { out.out = a.slice('--out='.length); continue; }
  }
  return out;
}

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

let cachedKanjiData = null;
function loadKanjiData() {
  if (!cachedKanjiData) {
    // eslint-disable-next-line global-require
    cachedKanjiData = require(KANJI_DATA_PATH);
  }
  return cachedKanjiData;
}

let cachedKyouikuKanji = null;
/**
 * scripts/app17/kyouiku-kanji.json（現行学習指導要領・全1,026字）の学年別配当漢字を返す
 * @param {number} grade 1..6
 * @returns {string[]}
 */
function loadKyouikuGradeChars(grade) {
  if (!cachedKyouikuKanji) {
    cachedKyouikuKanji = loadJson(KYOUIKU_KANJI_PATH);
  }
  const list = cachedKyouikuKanji && cachedKyouikuKanji.grades
    ? cachedKyouikuKanji.grades[String(grade)]
    : null;
  return Array.isArray(list) ? list.filter((c) => typeof c === 'string' && c) : [];
}

function formAllowedForKey(key, catalogChar, form) {
  if (typeof form !== 'string' || !form) return false;
  if (form === key || form === catalogChar) return true;
  const lists = [TRADITIONAL_MAP[key], TRADITIONAL_MAP[catalogChar]];
  for (const list of lists) {
    if (Array.isArray(list) && list.includes(form)) return true;
  }
  return false;
}

function resolveCatalogChar(key, catalogChars) {
  if (catalogChars && Object.prototype.hasOwnProperty.call(catalogChars, key)) return key;
  const alias = CHAR_ALIASES[key];
  if (alias && catalogChars && Object.prototype.hasOwnProperty.call(catalogChars, alias)) return alias;
  return null;
}

function selectHitsByScript(key, catalogChar, catalogEntry, srcDir) {
  const byScript = {};
  const hits = catalogEntry && Array.isArray(catalogEntry.hits) ? catalogEntry.hits : [];
  const allowedScripts = Array.isArray(SCRIPT_ALLOWLIST[key]) ? SCRIPT_ALLOWLIST[key] : null;
  for (const script of ALL_SCRIPTS) {
    if (allowedScripts && !allowedScripts.includes(script)) continue;
    const candidates = hits.filter((h) => {
      if (!h || h.script !== script || typeof h.file !== 'string' || !h.file) return false;
      const form = typeof h.form === 'string' && h.form ? h.form : key;
      if (!formAllowedForKey(key, catalogChar, form)) return false;
      return fs.existsSync(path.join(srcDir, h.file));
    });
    if (!candidates.length) continue;
    // 本字（form !== char）を優先。無ければ char 自身のフォームを使う
    // （草のように別字が混入する字は form === char を優先する）
    const selfHit = candidates.find((h) => (h.form || key) === key);
    const preferred = PREFER_SELF_FORM[key] && selfHit
      ? selfHit
      : (candidates.find((h) => (h.form || key) !== key) || candidates[0]);
    byScript[script] = preferred;
  }
  return byScript;
}

function buildEntryFromHit(key, hit, withKey) {
  const form = typeof hit.form === 'string' && hit.form ? hit.form : key;
  const entry = {};
  if (withKey) entry.key = key;
  entry.file = hit.file;
  entry.script = hit.script;
  entry.scriptLabel = SCRIPT_LABELS[hit.script] || hit.script;
  if (form !== key && form !== undefined) entry.originalForm = form;
  entry.sourceTitle = hit.title || ('File:' + form + '-' + hit.script + '.svg');
  entry.license = hit.license || 'Public domain';
  return entry;
}

function buildEntryForKey(key, catalogChar, catalogEntry, srcDir) {
  const byScript = selectHitsByScript(key, catalogChar, catalogEntry, srcDir);
  const has = (s) => Boolean(byScript[s]);
  let eraScripts = null;
  if (has('oracle') && has('seal')) {
    eraScripts = ['oracle', 'seal'];
  } else if (!has('oracle') && has('bronze') && has('seal')) {
    eraScripts = ['bronze', 'seal'];
  } else if (has('oracle') && has('bronze') && !has('seal')) {
    eraScripts = ['oracle', 'bronze'];
  } else {
    for (const s of PRIMARY_SCRIPTS) {
      if (has(s)) { eraScripts = [s]; break; }
    }
  }
  if (!eraScripts) {
    for (const s of FALLBACK_SCRIPTS) {
      if (has(s)) { eraScripts = [s]; break; }
    }
  }
  if (!eraScripts) return null;

  const entry = buildEntryFromHit(key, byScript[eraScripts[0]], true);
  if (eraScripts.length > 1) {
    entry.eras = eraScripts.map((s) => buildEntryFromHit(key, byScript[s], false));
  }
  return entry;
}

function hasCustomFields(entry) {
  if (!entry || typeof entry !== 'object') return false;
  if (entry.script === 'composite') return true;
  if (typeof entry.note === 'string' && entry.note.trim()) return true;
  if (Array.isArray(entry.parts) && entry.parts.length > 0) return true;
  if (Array.isArray(entry.eras)) {
    for (const era of entry.eras) {
      if (!era || typeof era !== 'object') continue;
      if (era.script === 'composite') return true;
      if (Array.isArray(era.parts) && era.parts.length > 0) return true;
      if (typeof era.note === 'string' && era.note.trim()) return true;
      if (typeof era.radicalRef === 'string' && era.radicalRef) return true;
    }
  }
  return false;
}

function buildCompositeEntry(key, spec) {
  const srcParts = Array.isArray(spec && spec.parts) ? spec.parts : [];
  const parts = srcParts.map((p) => {
    const part = {
      glyphRef: p.glyphRef,
      box: { x: p.box.x, y: p.box.y, w: p.box.w, h: p.box.h },
    };
    if (p.preserveAspectRatio) part.preserveAspectRatio = p.preserveAspectRatio;
    if (p.role === 'semantic' || p.role === 'phonetic') part.role = p.role;
    return part;
  });
  const entry = {
    key: key,
    script: 'composite',
    scriptLabel: SCRIPT_LABELS.composite,
    license: 'Public domain',
    note: spec && spec.note ? spec.note : COMPOSITE_NOTE,
  };
  entry.parts = parts;
  entry.eras = [
    {
      script: 'composite',
      scriptLabel: SCRIPT_LABELS.composite,
      parts: parts.map((p) => JSON.parse(JSON.stringify(p))),
    },
  ];
  return entry;
}

function buildManifest(options) {
  const srcDir = options.srcDir || DEFAULT_SRC;
  const catalogPath = options.catalog || path.join(srcDir, 'catalog.json');
  const selectedPath = options.selected || path.join(srcDir, 'selected.json');
  const grade = Number(options.grade);
  if (![1, 2, 3, 4, 5, 6].includes(grade)) {
    throw new Error('--grade must be 1, 2, 3, 4, 5, or 6');
  }

  const catalog = loadJson(catalogPath);
  const catalogChars = catalog && catalog.chars && typeof catalog.chars === 'object' ? catalog.chars : {};

  // 重複回避: 学年字は selected.json のみを基準にし、
  // --include-parts の共通部品は --skip-selected（selected.json / selected-grade1.json 等）も除外する
  const existingKeys = new Set();
  if (fs.existsSync(selectedPath)) {
    const parsed = loadJson(selectedPath);
    if (Array.isArray(parsed)) {
      for (const e of parsed) {
        if (e && typeof e.key === 'string' && e.key) existingKeys.add(e.key);
      }
    }
  }
  const partSkipKeys = new Set(existingKeys);
  // --skip-selected に渡した他学年 manifest のキーは「学年字・部品を問わず」除外する
  // （古文字ライブラリは window.APP17_V2_ANCIENT_GLYPHS に全学年分を統合するため重複キー 0 にする）
  const registeredElsewhere = new Set();
  const skipOptions = Array.isArray(options.skipSelected) ? options.skipSelected : [];
  for (const p of skipOptions) {
    if (typeof p !== 'string' || !p.trim()) continue;
    const abs = path.isAbsolute(p) ? p : path.resolve(srcDir, p.trim());
    if (!fs.existsSync(abs)) continue;
    const parsed = loadJson(abs);
    if (!Array.isArray(parsed)) continue;
    for (const e of parsed) {
      if (e && typeof e.key === 'string' && e.key) {
        partSkipKeys.add(e.key);
        registeredElsewhere.add(e.key);
      }
    }
  }

  const data = loadKanjiData();
  const items = Array.isArray(data.items) ? data.items : [];
  // 小1〜小3 は site/app17/kanji-data.js の学年、小4〜小6 は kyouiku-kanji.json の配当順
  const gradeChars = grade >= 4
    ? loadKyouikuGradeChars(grade)
    : items
      .filter((it) => it && typeof it.char === 'string' && Number(it.grade) === grade)
      .map((it) => it.char);

  const keys = [];
  const seen = new Set();
  const skippedDuplicates = [];
  const addKey = (k) => {
    if (typeof k !== 'string' || !k) return;
    if (existingKeys.has(k) || seen.has(k)) return;
    if (registeredElsewhere.has(k)) {
      if (!skippedDuplicates.includes(k)) skippedDuplicates.push(k);
      return;
    }
    seen.add(k);
    keys.push(k);
  };
  gradeChars.forEach(addKey);
  ((GRADE_EXTRA_PARTS[grade]) || []).forEach(addKey);
  (Array.isArray(options.extra) ? options.extra : []).forEach(addKey);

  // --include-parts: 対象学年の字が使う部首・音パーツのうち未登録のものも追加する
  if (options.includeParts) {
    const gradeSet = new Set(gradeChars);
    for (const it of items) {
      if (!it || typeof it.char !== 'string' || !gradeSet.has(it.char)) continue;
      const parts = [it.semanticPart, it.phoneticPart];
      for (const p of parts) {
        if (typeof p !== 'string' || !p) continue;
        if (partSkipKeys.has(p)) continue;
        addKey(p);
      }
    }
  }

  const generated = [];
  const missing = [];
  for (const key of keys) {
    const catalogChar = resolveCatalogChar(key, catalogChars);
    const entry = catalogChar
      ? buildEntryForKey(key, catalogChar, catalogChars[catalogChar], srcDir)
      : null;
    if (entry) {
      generated.push(entry);
      continue;
    }
    if (options.composites && Object.prototype.hasOwnProperty.call(COMPOSITE_SPECS, key)) {
      generated.push(buildCompositeEntry(key, COMPOSITE_SPECS[key]));
      continue;
    }
    missing.push(key);
  }

  const outPath = options.out
    ? path.resolve(options.out)
    : path.join(srcDir, 'selected-grade' + grade + '.json');

  let entries = generated;
  if (options.preserveCustom && fs.existsSync(outPath)) {
    let existingOut = null;
    try {
      existingOut = loadJson(outPath);
    } catch (err) {
      console.warn('WARN: failed to parse existing manifest, ignoring:', err.message);
    }
    if (Array.isArray(existingOut)) {
      const existingByKey = new Map();
      for (const e of existingOut) {
        if (e && typeof e.key === 'string') existingByKey.set(e.key, e);
      }
      const generatedKeys = new Set(generated.map((e) => e.key));
      entries = generated.map((e) => {
        const old = existingByKey.get(e.key);
        return old && hasCustomFields(old) ? old : e;
      });
      for (const old of existingOut) {
        if (!old || typeof old.key !== 'string') continue;
        if (generatedKeys.has(old.key) || existingKeys.has(old.key)) continue;
        if (!hasCustomFields(old)) continue;
        if (entries.some((x) => x.key === old.key)) continue;
        entries.push(old);
      }
    }
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(entries, null, 2) + '\n', 'utf8');

  console.log('grade=' + grade + ' targetKeys=' + keys.length + ' entries=' + entries.length);
  if (skippedDuplicates.length > 0) {
    console.log('SKIPPED_DUPLICATE(' + skippedDuplicates.length + '):', skippedDuplicates.join(''));
  }
  console.log('SKIPPED_EXISTING', gradeChars.filter((c) => existingKeys.has(c)).join('') || '-');
  console.log('WROTE', outPath);
  if (missing.length > 0) {
    console.log('WARN: 未ヒット (' + missing.length + '): ' + missing.join(''));
  }
  return { outPath, entries, missing, keys, skippedExisting: Array.from(existingKeys) };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.grade) {
    console.error('ERROR: --grade=1|2|3|4|5|6 is required');
    process.exitCode = 1;
    return;
  }
  buildManifest({
    grade: Number(args.grade),
    extra: args.extra,
    out: args.out || null,
    preserveCustom: args.preserveCustom,
    includeParts: args.includeParts,
    composites: args.composites,
    skipSelected: args.skipSelected,
  });
}

module.exports = {
  parseArgs,
  loadKyouikuGradeChars,
  buildManifest,
  buildEntryForKey,
  buildCompositeEntry,
  selectHitsByScript,
  hasCustomFields,
  SCRIPT_LABELS,
  CHAR_ALIASES,
  SCRIPT_ALLOWLIST,
  COMPOSITE_SPECS,
  GRADE_EXTRA_PARTS,
  PRIMARY_SCRIPTS,
  FALLBACK_SCRIPTS,
};

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error('FATAL:', err && err.message ? err.message : err);
    process.exitCode = 1;
  }
}
