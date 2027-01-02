'use strict';

/**
 * BDD 受け入れテスト: app17 小 2 全 160 字プロシージャル造形 ＆ 解説・Stage1赤青分割整合
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - 現行 SVG に引きずられず、直後の Stage 1 古文字骨格（200×200 実測 BBox）と公式解説文から一から造形されていること
 * - 解説文・意味部分・音部分・?補足・Stage 1 赤青分割（phono-splits）に矛盾がないこと
 * - 共通部首リグ基盤（g2-radicals.js）と全 6 カテゴリ（g2-nature / g2-living / g2-body / g2-life / g2-motion / g2-state）が本番統合されていること
 * - 形声赤青 2 部品分離対象の全 46 字が semantic / phonetic の phonoParts に対応し、単体・単色 Stage 1 の 114 字が単一シーン登録であること
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const PROC_DIR = path.join(APP_DIR, 'procedural');

const G1_FILES = ['g1-nature.js', 'g1-living.js', 'g1-numbers.js', 'g1-life.js'];
const G2_FILES = ['g2-nature.js', 'g2-living.js', 'g2-body.js', 'g2-life.js', 'g2-motion.js', 'g2-state.js'];

// Stage 1 古文字の 200×200 ステージ実測 BBox [x0, y0, x1, y1] と形声赤青 2 部品領域（phono-splits 整合修正後の真値）
const STAGE1_ORACLE = {
  nature: {
    '雲': { bbox: [50.3, 28.3, 149.7, 171.7], phono: { semantic: [50.3, 28.3, 146.1, 96.9], phonetic: [50.7, 97.1, 149.7, 171.7] } },
    '雪': { bbox: [50.1, 26.9, 142.8, 177.2] },
    '電': { bbox: [43.7, 24.4, 156.3, 175.6], phono: { semantic: [43.7, 24.4, 156.3, 97.5], phonetic: [80.8, 105.1, 147.4, 175.6] } },
    '岩': { bbox: [38.1, 14.0, 162.0, 186.0] },
    '原': { bbox: [42.9, 26.9, 159.0, 176.5] },
    '谷': { bbox: [65.8, 53.7, 162.1, 171.9] },
    '池': { bbox: [35.6, 18.8, 169.4, 181.1], phono: { semantic: [35.6, 27.2, 82.9, 181.1], phonetic: [84.0, 18.8, 169.4, 180.9] } },
    '地': { bbox: [44.0, 24.4, 156.0, 175.6], phono: { semantic: [44.0, 24.4, 89.8, 112.5], phonetic: [82.1, 29.9, 156.0, 175.6] } },
    '星': { bbox: [56.7, 25.4, 156.6, 172.3] },
    '風': { bbox: [33.3, 24.4, 166.7, 175.6] },
    '光': { bbox: [68.0, 24.4, 132.1, 175.6] },
    '春': { bbox: [32.3, 24.4, 167.7, 175.6] },
    '夏': { bbox: [65.1, 24.4, 135.0, 175.6] },
    '秋': { bbox: [67.8, 24.4, 132.2, 175.6] },
    '冬': { bbox: [52.6, 24.4, 147.4, 175.6] },
    '朝': { bbox: [66.4, 24.8, 133.6, 175.6] },
    '昼': { bbox: [34.0, 10.0, 166.0, 188.0] },
    '夜': { bbox: [39.1, 24.1, 168.7, 172.0] },
    '時': { bbox: [63.0, 23.6, 137.0, 176.4] },
    '曜': { bbox: [8.0, 10.0, 194.0, 190.0], phono: { semantic: [8.0, 50.2, 80.0, 149.9], phonetic: [83.3, 10.0, 194.0, 190.0] } },
    '明': { bbox: [24.4, 29.0, 175.6, 170.9] },
    '東': { bbox: [59.9, 23.6, 133.8, 178.5] },
    '西': { bbox: [57.0, 24.4, 143.0, 175.6] },
    '南': { bbox: [66.6, 24.4, 133.4, 175.6] },
    '北': { bbox: [49.6, 26.3, 152.4, 175.6] },
    '方': { bbox: [72.8, 40.7, 122.4, 180.0] },
    '海': { bbox: [37.5, 26.7, 162.5, 173.3], phono: { semantic: [37.5, 35.7, 100.1, 162.8], phonetic: [93.4, 26.7, 162.5, 173.3] } },
    '晴': { bbox: [10.0, 12.0, 190.0, 188.0], phono: { semantic: [10.0, 47.4, 86.0, 152.6], phonetic: [88.1, 12.0, 190.0, 188.0] } },
  },
  living: {
    '羽': { bbox: [51.3, 28.8, 145.8, 182.5] },
    '角': { bbox: [62.2, 21.7, 137.6, 178.2] },
    '牛': { bbox: [63.1, 24.5, 136.9, 175.6] },
    '魚': { bbox: [42.8, 24.4, 157.2, 175.6] },
    '鳥': { bbox: [59.9, 24.4, 140.1, 175.6] },
    '肉': { bbox: [75.9, 24.4, 124.1, 175.6] },
    '毛': { bbox: [50.4, 27.3, 147.9, 176.9] },
    '鳴': { bbox: [8.0, 10.0, 192.0, 190.0] },
    '科': { bbox: [58.7, 25.2, 141.3, 174.8] },
    '茶': { bbox: [49.3, 24.2, 148.4, 174.8], phono: { semantic: [62.0, 24.2, 139.8, 70.3], phonetic: [49.3, 60.7, 148.4, 174.8] } },
    '麦': { bbox: [48.7, 19.9, 134.9, 179.3] },
    '米': { bbox: [47.7, 24.4, 151.7, 175.6] },
    '番': { bbox: [45.2, 16.0, 155.5, 184.0] },
    '食': { bbox: [67.2, 24.4, 132.8, 175.6] },
    '野': { bbox: [8.0, 18.0, 192.0, 182.0], phono: { semantic: [8.0, 20.0, 93.6, 179.9], phonetic: [96.2, 18.0, 192.0, 182.0] } },
    '里': { bbox: [39.5, 24.4, 160.5, 175.6] },
    '兄': { bbox: [51.7, 24.6, 140.0, 179.2] },
    '姉': { bbox: [4.0, 30.0, 172.0, 185.8], phono: { semantic: [4.0, 30.0, 71.8, 185.8], phonetic: [118.4, 41.1, 172.0, 153.4] } },
    '弟': { bbox: [59.3, 16.1, 141.5, 184.0] },
    '妹': { bbox: [41.8, 24.4, 158.3, 175.6], phono: { semantic: [41.8, 24.7, 113.2, 175.6], phonetic: [106.5, 24.4, 158.3, 157.3] } },
    '父': { bbox: [62.0, 24.4, 138.0, 175.6] },
    '母': { bbox: [71.1, 24.4, 128.9, 175.6] },
    '毎': { bbox: [47.0, 28.0, 153.0, 178.5] },
    '友': { bbox: [54.0, 39.3, 165.9, 167.1] },
    '何': { bbox: [53.4, 18.8, 146.8, 180.9] },
    '自': { bbox: [50.3, 24.4, 149.7, 175.6] },
    '馬': { bbox: [62.2, 24.2, 142.2, 176.9] },
  },
  body: {
    '顔': { bbox: [56.9, 25.7, 143.0, 174.4], phono: { semantic: [93.5, 35.6, 143.0, 174.4], phonetic: [56.9, 25.7, 98.0, 167.9] } },
    '首': { bbox: [52.8, 23.8, 147.3, 176.3] },
    '心': { bbox: [50.8, 24.4, 149.4, 175.6] },
    '体': { bbox: [57.4, 18.0, 142.6, 182.1] },
    '色': { bbox: [56.3, 24.4, 143.7, 175.6] },
    '形': { bbox: [42.6, 18.8, 152.1, 181.2], phono: { semantic: [110.3, 18.8, 152.1, 181.2], phonetic: [42.6, 27.4, 113.2, 169.2] } },
    '声': { bbox: [48.6, 24.4, 146.7, 175.6] },
    '長': { bbox: [76.7, 24.5, 123.3, 175.6] },
    '高': { bbox: [62.5, 24.5, 137.5, 175.7] },
    '太': { bbox: [41.1, 26.8, 157.7, 177.0] },
    '丸': { bbox: [45.3, 40.3, 161.4, 172.1] },
    '少': { bbox: [58.5, 24.4, 141.5, 175.6], minShapes: 6 },
    '多': { bbox: [43.7, 22.9, 150.5, 178.3] },
    '思': { bbox: [55.1, 24.4, 144.9, 175.6] },
    '考': { bbox: [44.1, 18.2, 154.0, 179.2] },
    '知': { bbox: [46.9, 26.7, 150.9, 173.5] },
    '言': { bbox: [61.1, 22.5, 146.8, 179.9] },
    '語': { bbox: [40.5, 28.0, 159.5, 172.0], phono: { semantic: [40.5, 28.0, 95.4, 171.7], phonetic: [92.9, 43.1, 159.5, 172.0] } },
    '計': { bbox: [52.2, 26.3, 147.8, 173.7] },
    '記': { bbox: [47.8, 26.3, 152.3, 173.8], phono: { semantic: [47.8, 26.3, 99.7, 173.8], phonetic: [104.5, 47.6, 152.3, 170.3] } },
    '読': { bbox: [49.7, 20.0, 156.3, 180.1], phono: { semantic: [49.7, 27.7, 94.6, 163.6], phonetic: [93.7, 20.0, 156.3, 180.1] } },
    '話': { bbox: [48.9, 24.3, 151.2, 175.7], phono: { semantic: [48.9, 24.3, 94.5, 174.8], phonetic: [97.2, 28.0, 151.2, 175.7] } },
    '答': { bbox: [47.6, 24.4, 152.3, 175.6], phono: { semantic: [58.0, 24.4, 143.4, 83.0], phonetic: [47.6, 72.0, 152.3, 175.6] } },
    '聞': { bbox: [10.0, 6.0, 190.0, 192.0], phono: { semantic: [64.0, 88.0, 136.0, 188.0], phonetic: [10.0, 6.0, 190.0, 192.0] } },
    '教': { bbox: [58.8, 24.4, 141.2, 175.6] },
    '算': { bbox: [60.8, 18.8, 147.7, 181.2] },
  },
  life: {
    '家': { bbox: [50.4, 24.6, 144.2, 180.4] },
    '戸': { bbox: [77.6, 19.2, 142.3, 181.2] },
    '門': { bbox: [47.7, 24.4, 152.3, 175.6] },
    '室': { bbox: [53.3, 21.2, 146.8, 177.9] },
    '店': { bbox: [8.0, 12.0, 192.0, 188.0], phono: { semantic: [8.0, 12.0, 192.0, 188.0], phonetic: [62.3, 56.0, 146.0, 172.0] } },
    '市': { bbox: [45.3, 34.2, 159.0, 166.1] },
    '京': { bbox: [48.5, 25.3, 151.2, 176.3] },
    '国': { bbox: [43.8, 24.5, 156.2, 175.6] },
    '社': { bbox: [46.3, 24.4, 153.7, 175.6], phono: { semantic: [46.3, 31.2, 104.2, 175.6], phonetic: [96.4, 24.4, 153.7, 137.2] } },
    '寺': { bbox: [67.4, 24.3, 132.7, 175.8], phono: { semantic: [76.9, 96.6, 132.7, 175.8], phonetic: [67.4, 24.3, 132.7, 84.3] } },
    '園': { bbox: [53.8, 27.1, 146.3, 173.0] },
    '場': { bbox: [8.0, 14.0, 191.9, 185.8], phono: { semantic: [8.0, 40.0, 82.0, 164.0], phonetic: [80.1, 14.0, 191.9, 185.8] } },
    '広': { bbox: [53.2, 24.0, 149.2, 171.5], phono: { semantic: [53.2, 24.0, 142.0, 171.5], phonetic: [71.1, 45.7, 149.2, 168.9] } },
    '間': { bbox: [55.4, 24.1, 144.6, 175.9] },
    '台': { bbox: [38.6, 21.4, 155.9, 177.7] },
    '弓': { bbox: [75.8, 24.4, 124.2, 175.6], minShapes: 6 },
    '矢': { bbox: [74.0, 24.4, 126.0, 175.6], minShapes: 6 },
    '刀': { bbox: [83.2, 18.8, 116.9, 181.2], minShapes: 6 },
    '工': { bbox: [29.4, 24.4, 170.7, 175.4], minShapes: 6 },
    '船': { bbox: [24.4, 25.1, 175.6, 174.9], phono: { semantic: [24.4, 25.1, 73.5, 143.1], phonetic: [83.7, 38.0, 175.6, 174.9] } },
    '紙': { bbox: [53.4, 23.6, 146.6, 176.3], phono: { semantic: [53.4, 23.6, 96.1, 173.4], phonetic: [96.7, 40.5, 146.6, 176.3] } },
    '細': { bbox: [53.4, 25.0, 146.6, 175.0], phono: { semantic: [53.4, 25.0, 92.8, 175.0], phonetic: [96.3, 32.9, 146.6, 148.0] } },
    '線': { bbox: [54.0, 20.0, 146.0, 180.0], phono: { semantic: [54.0, 20.0, 83.5, 180.0], phonetic: [77.5, 28.6, 146.0, 174.4] } },
    '組': { bbox: [41.4, 34.1, 161.7, 158.7], phono: { semantic: [41.4, 34.1, 91.0, 158.7], phonetic: [87.8, 64.5, 161.7, 158.0] } },
    '絵': { bbox: [51.4, 25.4, 148.6, 174.7], phono: { semantic: [51.4, 25.4, 88.6, 174.7], phonetic: [82.6, 27.7, 148.6, 169.1] } },
    '画': { bbox: [50.3, 25.1, 149.8, 174.8] },
    '図': { bbox: [32.2, 26.4, 165.9, 174.8] },
  },
  motion: {
    '行': { bbox: [48.3, 23.3, 151.8, 176.7] },
    '走': { bbox: [48.0, 24.4, 152.0, 175.6] },
    '歩': { bbox: [61.5, 24.4, 138.5, 175.6] },
    '止': { bbox: [67.0, 24.4, 132.9, 175.6] },
    '道': { bbox: [43.7, 24.4, 156.3, 175.6], phono: { semantic: [43.7, 24.4, 156.3, 129.8], phonetic: [71.4, 28.1, 125.3, 175.6] } },
    '通': { bbox: [6.1, 14.0, 194.0, 192.0], phono: { semantic: [6.1, 24.0, 194.0, 192.0], phonetic: [58.1, 14.0, 147.9, 141.8] } },
    '遠': { bbox: [51.5, 24.9, 148.5, 175.1] },
    '近': { bbox: [49.1, 24.2, 150.9, 175.8], phono: { semantic: [49.1, 24.2, 96.4, 168.4], phonetic: [101.3, 33.3, 150.9, 175.8] } },
    '週': { bbox: [34.9, 31.0, 165.1, 169.0] },
    '来': { bbox: [58.4, 20.1, 142.0, 179.1] },
    '帰': { bbox: [52.4, 18.8, 149.5, 181.2] },
    '後': { bbox: [76.1, 24.4, 123.9, 175.6] },
    '前': { bbox: [69.1, 24.4, 130.9, 175.6] },
    '引': { bbox: [60.8, 26.7, 139.2, 173.3], minShapes: 6 },
    '切': { bbox: [50.5, 24.4, 149.6, 175.5], phono: { semantic: [87.3, 24.4, 149.6, 175.5], phonetic: [50.5, 27.9, 99.4, 86.7] } },
    '分': { bbox: [54.7, 16.6, 151.2, 181.5] },
    '作': { bbox: [50.0, 23.8, 150.9, 175.6] },
    '用': { bbox: [56.4, 18.9, 143.6, 181.2] },
    '売': { bbox: [54.5, 24.5, 145.5, 175.6] },
    '買': { bbox: [57.3, 18.8, 142.7, 181.2] },
    '合': { bbox: [53.9, 24.3, 146.1, 175.7] },
    '会': { bbox: [54.5, 24.4, 145.5, 175.6] },
    '交': { bbox: [43.0, 29.3, 161.5, 172.9] },
    '回': { bbox: [18.6, 37.4, 181.5, 162.7], minShapes: 6 },
    '活': { bbox: [53.4, 23.7, 146.6, 176.3], phono: { semantic: [53.4, 23.7, 91.7, 172.5], phonetic: [97.9, 35.5, 146.6, 176.3] } },
    '当': { bbox: [42.0, 23.3, 150.0, 175.5], phono: { semantic: [64.1, 116.8, 135.9, 175.5], phonetic: [42.0, 23.3, 150.0, 124.2] } },
  },
  state: {
    '歌': { bbox: [49.0, 25.3, 150.9, 174.8], phono: { semantic: [98.8, 25.3, 150.9, 174.8], phonetic: [49.0, 30.3, 104.1, 170.7] } },
    '外': { bbox: [48.7, 26.2, 157.5, 175.1] },
    '楽': { bbox: [69.0, 24.4, 131.0, 175.6] },
    '汽': { bbox: [47.8, 22.9, 152.2, 177.1], phono: { semantic: [47.8, 22.9, 98.6, 171.4], phonetic: [97.4, 26.3, 152.2, 177.1] } },
    '強': { bbox: [52.4, 23.6, 147.6, 176.4], phono: { semantic: [91.0, 23.6, 147.6, 174.9], phonetic: [52.4, 24.9, 90.0, 176.4] } },
    '元': { bbox: [48.4, 27.9, 148.9, 170.5] },
    '古': { bbox: [62.2, 24.4, 137.8, 175.6] },
    '午': { bbox: [86.1, 25.0, 113.9, 175.0], minShapes: 5 },
    '公': { bbox: [58.2, 24.2, 141.8, 175.8] },
    '黄': { bbox: [43.0, 27.5, 163.9, 173.7] },
    '黒': { bbox: [52.3, 24.4, 147.7, 175.6] },
    '今': { bbox: [20.1, 42.6, 179.9, 157.5] },
    '才': { bbox: [62.1, 22.6, 137.9, 177.4], minShapes: 6 },
    '弱': { bbox: [53.3, 24.4, 146.7, 175.6] },
    '書': { bbox: [67.8, 21.7, 134.5, 183.0], phono: { semantic: [67.8, 21.7, 134.5, 151.1], phonetic: [74.1, 149.4, 113.1, 183.0] } },
    '新': { bbox: [49.5, 24.4, 150.5, 175.6], phono: { semantic: [106.0, 32.0, 150.5, 175.4], phonetic: [49.5, 24.4, 106.0, 175.6] } },
    '親': { bbox: [27.8, 24.4, 172.2, 175.6], phono: { semantic: [105.5, 29.5, 172.2, 175.6], phonetic: [27.8, 24.4, 101.3, 173.6] } },
    '数': { bbox: [16.0, 14.0, 190.0, 183.9], phono: { semantic: [100.0, 18.5, 190.0, 182.0], phonetic: [16.0, 14.0, 93.8, 183.9] } },
    '直': { bbox: [43.4, 27.6, 161.2, 176.2] },
    '点': { bbox: [46.9, 18.9, 158.0, 181.2], phono: { semantic: [46.9, 23.5, 107.5, 181.2], phonetic: [114.0, 18.9, 158.0, 165.5] } },
    '頭': { bbox: [49.1, 24.4, 150.9, 175.6], phono: { semantic: [95.4, 24.4, 150.9, 175.6], phonetic: [49.1, 26.1, 96.2, 126.2] } },
    '同': { bbox: [60.2, 31.3, 153.0, 156.7] },
    '内': { bbox: [26.7, 29.8, 168.5, 177.2] },
    '半': { bbox: [46.8, 16.9, 162.9, 183.7] },
    '万': { bbox: [68.6, 24.4, 131.4, 175.5] },
    '理': { bbox: [8.0, 16.0, 189.6, 183.9], phono: { semantic: [8.0, 30.0, 84.0, 170.0], phonetic: [86.0, 16.0, 189.6, 183.9] } },
  },
};

function loadProceduralRegistry(includeG2 = true, targetG2Files = null) {
  const corePath = path.join(PROC_DIR, 'rig-core.js');
  const radPath = path.join(PROC_DIR, 'g2-radicals.js');
  const g2List = Array.isArray(targetG2Files) ? targetG2Files : G2_FILES;
  const files = includeG2 ? [...G1_FILES, ...g2List] : [...G1_FILES];

  delete require.cache[require.resolve(corePath)];
  if (fs.existsSync(radPath)) delete require.cache[require.resolve(radPath)];
  for (const f of [...G1_FILES, ...G2_FILES]) {
    const p = path.join(PROC_DIR, f);
    if (fs.existsSync(p)) delete require.cache[require.resolve(p)];
  }

  const proc = require(corePath);
  let g2Radicals = null;
  if (fs.existsSync(radPath)) {
    g2Radicals = require(radPath);
  }
  for (const f of files) {
    const p = path.join(PROC_DIR, f);
    if (fs.existsSync(p)) require(p);
  }
  return { proc, g2Radicals };
}

function loadAppDataVm() {
  const indexHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const scriptRegex = /<script\s+src="\.\/([^"]+\.js)"><\/script>/g;
  const ctx = {
    window: {},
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
    isFinite,
    Uint8Array,
    Float32Array,
    Uint8ClampedArray,
  };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  let m;
  while ((m = scriptRegex.exec(indexHtml)) !== null) {
    const rel = m[1];
    if (rel === 'app.js' || rel.startsWith('v2/engine')) continue;
    const abs = path.join(APP_DIR, rel);
    if (fs.existsSync(abs)) {
      const code = fs.readFileSync(abs, 'utf8');
      vm.runInContext(code, ctx, { filename: rel });
    }
  }
  return ctx.window;
}

function rectMetrics(arr) {
  const [x0, y0, x1, y1] = arr;
  return {
    x0,
    y0,
    x1,
    y1,
    w: x1 - x0,
    h: y1 - y0,
    cx: (x0 + x1) / 2,
    cy: (y0 + y1) / 2,
  };
}

function verifyCategoryChars(proc, categoryMap, categoryLabel) {
  const errors = [];
  for (const [ch, spec] of Object.entries(categoryMap)) {
    if (!proc.hasChar(ch)) {
      errors.push(`[${categoryLabel}] '${ch}' が未登録です`);
      continue;
    }
    try {
      proc.validateChar(ch);
    } catch (err) {
      errors.push(`[${categoryLabel}] '${ch}' のスキーマ検証失敗: ${err.message}`);
      continue;
    }

    const scene = proc.buildScene(ch);
    const minShapes = spec.minShapes || 8;
    if (!scene || !Array.isArray(scene.shapes) || scene.shapes.length < minShapes) {
      errors.push(
        `[${categoryLabel}] '${ch}' の造形密度が不足しています (shapes=${scene && scene.shapes ? scene.shapes.length : 0}, min=${minShapes})`
      );
      continue;
    }

    // 背景ベタ塗り矩形（ステージ全面を覆う紙色ポリゴン）の禁止チェック
    for (const sh of scene.shapes) {
      if (sh.kind === 'polygon' && Array.isArray(sh.points)) {
        let sx0 = Infinity;
        let sy0 = Infinity;
        let sx1 = -Infinity;
        let sy1 = -Infinity;
        for (const [x, y] of sh.points) {
          if (x < sx0) sx0 = x;
          if (y < sy0) sy0 = y;
          if (x > sx1) sx1 = x;
          if (y > sy1) sy1 = y;
        }
        if (sx1 - sx0 > 192 && sy1 - sy0 > 192) {
          errors.push(`[${categoryLabel}] '${ch}' にステージ全面を覆う背景ポリゴンが含まれています (${sh.id})`);
        }
      }
    }

    const ib = proc.geom.computeSceneInkBBox(scene);
    const b0 = ib.x;
    const t0 = ib.y;
    const b1 = ib.x + ib.w;
    const t1 = ib.y + ib.h;
    const icx = ib.x + ib.w / 2;
    const icy = ib.y + ib.h / 2;

    if (b0 < -3 || t0 < -3 || b1 > 203 || t1 > 203) {
      errors.push(
        `[${categoryLabel}] '${ch}' の inkBBox が 200x200 ステージ外にはみ出しています: [${b0.toFixed(1)}..${b1.toFixed(1)}, ${t0.toFixed(1)}..${t1.toFixed(1)}]`
      );
    }

    const target = rectMetrics(spec.bbox);
    const centerDist = Math.hypot(icx - target.cx, icy - target.cy);
    const wDiff = Math.abs(ib.w - target.w);
    const hDiff = Math.abs(ib.h - target.h);

    if (centerDist > 22) {
      errors.push(
        `[${categoryLabel}] '${ch}' の中心位置が Stage 1 古文字とズレています: dist=${centerDist.toFixed(1)}px (proc=(${icx.toFixed(1)},${icy.toFixed(1)}), stage1=(${target.cx.toFixed(1)},${target.cy.toFixed(1)}))`
      );
    }
    if (wDiff > 48 || hDiff > 48) {
      errors.push(
        `[${categoryLabel}] '${ch}' のサイズ比率が Stage 1 古文字と乖離しています: proc=${ib.w.toFixed(1)}x${ib.h.toFixed(1)}, stage1=${target.w.toFixed(1)}x${target.h.toFixed(1)}`
      );
    }

    // 形声赤青 2 部品分離の検証
    const phonoParts = proc.buildPhonoPartScenes(ch);
    if (spec.phono) {
      if (!Array.isArray(phonoParts) || phonoParts.length !== 2) {
        errors.push(`[${categoryLabel}] '${ch}' は Stage 1 形声赤青分離字のため semantic / phonetic の 2 部品 phonoParts 登録が必須です`);
      } else {
        const semPart = phonoParts.find((p) => p.role === 'semantic');
        const phoPart = phonoParts.find((p) => p.role === 'phonetic');
        if (!semPart || !phoPart) {
          errors.push(`[${categoryLabel}] '${ch}' の phonoParts に semantic または phonetic が欠けています`);
        } else {
          const semBox = proc.geom.computeSceneInkBBox(semPart.scene);
          const phoBox = proc.geom.computeSceneInkBBox(phoPart.scene);
          const semTarget = rectMetrics(spec.phono.semantic);
          const phoTarget = rectMetrics(spec.phono.phonetic);
          const semDist = Math.hypot(semBox.x + semBox.w / 2 - semTarget.cx, semBox.y + semBox.h / 2 - semTarget.cy);
          const phoDist = Math.hypot(phoBox.x + phoBox.w / 2 - phoTarget.cx, phoBox.y + phoBox.h / 2 - phoTarget.cy);
          if (semDist > 28) {
            errors.push(
              `[${categoryLabel}] '${ch}' の意符(semantic)中心が Stage 1 部品位置とズレています: dist=${semDist.toFixed(1)}px (proc=(${(semBox.x + semBox.w / 2).toFixed(1)},${(semBox.y + semBox.h / 2).toFixed(1)}), stage1=(${semTarget.cx.toFixed(1)},${semTarget.cy.toFixed(1)}))`
            );
          }
          if (phoDist > 28) {
            errors.push(
              `[${categoryLabel}] '${ch}' の音符(phonetic)中心が Stage 1 部品位置とズレています: dist=${phoDist.toFixed(1)}px (proc=(${(phoBox.x + phoBox.w / 2).toFixed(1)},${(phoBox.y + phoBox.h / 2).toFixed(1)}), stage1=(${phoTarget.cx.toFixed(1)},${phoTarget.cy.toFixed(1)}))`
            );
          }
        }
      }
    } else if (phonoParts !== null) {
      errors.push(`[${categoryLabel}] '${ch}' は Stage 1 単色古文字のため phonoParts ではなく単一シーンとして登録してください`);
    }
  }
  assert.deepEqual(errors, [], errors.join('\n'));
}

test('Scenario 1: 小2の解説・部品説明・Stage1赤青分割の矛盾が解消され、g2-radicals.jsとindex.htmlが正しく統合されている', () => {
  // 1. 解説・部品説明（componentOrigins / originNotes / memo）の整合チェック
  const win = loadAppDataVm();
  const data = win.KANJI_ORIGIN_DATA;
  assert.ok(data && data.componentOrigins, 'KANJI_ORIGIN_DATA.componentOrigins が存在すること');

  // 「言」が旧説（矢のように）ではなく主流定説（針・刃器「辛」＋口）になっていること
  const speechOrigin = String(data.componentOrigins['言'] || '');
  assert.doesNotMatch(speechOrigin, /矢のように/, `'言' の部品説明に旧説が残っています: ${speechOrigin}`);
  assert.match(speechOrigin, /針|刃|辛/, `'言' の部品説明が主流定説（針・刃器・辛）になっていません: ${speechOrigin}`);

  // 「虫」に他字固有の「風では小篆以降に」が混入していないこと
  const bugOrigin = String(data.componentOrigins['虫'] || '');
  assert.doesNotMatch(bugOrigin, /風では/, `'虫' の部品説明に他字固有の注記が残っています: ${bugOrigin}`);

  // 「黄」が本体解説と同じ「腰」の玉飾り（佩玉）で統一されていること
  const yellowOrigin = String(data.componentOrigins['黄'] || '');
  assert.doesNotMatch(yellowOrigin, /胸に/, `'黄' の部品説明が本体解説（腰）と食い違っています: ${yellowOrigin}`);
  assert.match(yellowOrigin, /腰/, `'黄' の部品説明に「腰」が含まれていません: ${yellowOrigin}`);

  // 「食」の memo と memoParts 連結一致・自然な表現（「屋根のふた」撤去）
  const shokuItem = data.items.find((it) => it.char === '食');
  assert.ok(shokuItem, "'食' が存在すること");
  assert.doesNotMatch(shokuItem.memo, /屋根のふた/, `'食' の memo に「屋根のふた」が残っています: ${shokuItem.memo}`);
  assert.equal(shokuItem.memoParts.map((p) => p.text).join(''), shokuItem.memo, "'食' の memo と memoParts が一致すること");

  // 「番」の originNotes の文言ねじれ解消
  const banNote = JSON.stringify(data.originNotes['番'] || {});
  assert.doesNotMatch(banNote, /と同じく、実を摘み取る手の形ではなく/, `'番' の originNotes に文言ねじれが残っています`);

  // 2. Stage 1 赤青分割（phono-splits.js）のバグ解消チェック
  const splits = win.APP17_V2_PHONO_SPLITS;
  assert.ok(splits && splits.eras && splits.compositeRoles, 'APP17_V2_PHONO_SPLITS が存在すること');
  assert.deepEqual(splits.eras['茶']['0'].semantic, [4, 5], "'茶' の Stage 1 赤青分割が [4, 5] であること");
  assert.deepEqual(splits.eras['形']['0'].semantic, [0, 3, 4], "'形' の Stage 1 赤青分割が [0, 3, 4] であること");
  assert.deepEqual(splits.eras['顔']['0'].semantic, [0, 1, 2, 3, 4], "'顔' の Stage 1 赤青分割が [0, 1, 2, 3, 4] であること");
  assert.deepEqual(splits.eras['広']['0'].semantic, [0], "'広' の Stage 1 赤青分割が [0] であること");
  assert.deepEqual(
    splits.eras['点']['0'].semantic,
    [0, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    "'点' の Stage 1 赤青分割が旧字「黑」全体を含むこと"
  );
  assert.deepEqual(splits.eras['道']['0'].semantic, [4, 5, 6, 7], "'道' の Stage 1 赤青分割が左右の十字路 [4,5,6,7] であること");
  assert.equal(splits.eras['新']['0'].type, 'lr', "'新' の Stage 1 赤青分割が左右領域分割(lr)であること");
  assert.equal(splits.compositeRoles['場']['昜'], 'phonetic', "'場' の compositeRoles が '昜': 'phonetic' であること");

  // 3. g2-radicals.js が存在し、小1の80字レジストリを汚染しないこと
  const radPath = path.join(PROC_DIR, 'g2-radicals.js');
  assert.ok(fs.existsSync(radPath), 'site/app17/procedural/g2-radicals.js が存在すること');
  const { proc: procG1Only, g2Radicals } = loadProceduralRegistry(false);
  assert.equal(procG1Only.listChars().length, 80, 'g2-radicals.js 読込時点で小1以外の文字を registerChar しないこと');
  assert.ok(g2Radicals && typeof g2Radicals === 'object', 'g2-radicals.js が共通部首リグオブジェクトをエクスポートすること');
  for (const fnName of [
    'fitShapesToBox',
    'birdSideFullRig',
    'featherPlumeFullRig',
    'pheasantRig',
    'tekiRig',
    'waterDropsRig',
    'speechRig',
    'silkSkeinRig',
    'walkRoadRig',
  ]) {
    assert.equal(typeof g2Radicals[fnName], 'function', `g2-radicals.js に '${fnName}' 関数が定義されていること`);
  }

  // 4. index.html のスクリプト読込順チェック
  const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const orderedScripts = [
    './procedural/rig-core.js',
    './procedural/g1-life.js',
    './procedural/g2-radicals.js',
    './procedural/g2-nature.js',
    './procedural/g2-living.js',
    './procedural/g2-body.js',
    './procedural/g2-life.js',
    './procedural/g2-motion.js',
    './procedural/g2-state.js',
    './v2/engine.js',
  ];
  let prevIdx = -1;
  for (const s of orderedScripts) {
    const idx = html.indexOf(s);
    assert.ok(idx > prevIdx, `index.html 内の '${s}' が欠落しているか読込順が不正です (idx=${idx}, prev=${prevIdx})`);
    prevIdx = idx;
  }
});

test('Scenario 2: 自然28字（g2-nature.js）がすべて登録され、スキーマとStage1古文字骨格・形声2部品整合を満たす', () => {
  const { proc } = loadProceduralRegistry(true, ['g2-nature.js']);
  verifyCategoryChars(proc, STAGE1_ORACLE.nature, '小2自然28字');

  // 要注意骨格の個別検査
  const boxMei = proc.geom.computeSceneInkBBox(proc.buildScene('明'));
  assert.ok(boxMei.w >= 105, `'明' は甲骨文「月＋窓(囧)」の左右並列幅を持つ必要があります (${boxMei.w}x${boxMei.h})`);
  const boxJi = proc.geom.computeSceneInkBBox(proc.buildScene('時'));
  assert.ok(boxJi.h > boxJi.w && boxJi.w <= 105, `'時' は甲骨文「止＋日」の上下縦長骨格である必要があります (${boxJi.w}x${boxJi.h})`);
  const boxHo = proc.geom.computeSceneInkBBox(proc.buildScene('方'));
  assert.ok(boxHo.w <= 82 && boxHo.h >= 100, `'方' は農具のすき（耜）のスリム縦長骨格である必要があります (${boxHo.w}x${boxHo.h})`);
});

test('Scenario 3: 生き物・人27字（g2-living.js）がすべて登録され、スキーマとStage1古文字骨格・形声2部品整合を満たす', () => {
  const { proc } = loadProceduralRegistry(true, ['g2-living.js']);
  verifyCategoryChars(proc, STAGE1_ORACLE.living, '小2生き物・人27字');

  const boxGyo = proc.geom.computeSceneInkBBox(proc.buildScene('魚'));
  assert.ok(boxGyo.h > boxGyo.w, `'魚' は甲骨文に合わせて頭を上にした縦長骨格である必要があります (${boxGyo.w}x${boxGyo.h})`);
  const boxNiku = proc.geom.computeSceneInkBBox(proc.buildScene('肉'));
  assert.ok(boxNiku.w <= 80 && boxNiku.h >= 110, `'肉' は甲骨文のスリム縦長切り身骨格である必要があります (${boxNiku.w}x${boxNiku.h})`);
  const boxUma = proc.geom.computeSceneInkBBox(proc.buildScene('馬'));
  assert.ok(boxUma.h > boxUma.w, `'馬' は甲骨文の縦長立ち姿骨格である必要があります (${boxUma.w}x${boxUma.h})`);
});

test('Scenario 4: からだ・ことば26字（g2-body.js）がすべて登録され、スキーマとStage1古文字骨格・形声2部品整合を満たす', () => {
  const { proc } = loadProceduralRegistry(true, ['g2-body.js']);
  verifyCategoryChars(proc, STAGE1_ORACLE.body, '小2からだ・ことば26字');

  const boxCho = proc.geom.computeSceneInkBBox(proc.buildScene('長'));
  assert.ok(boxCho.w <= 80 && boxCho.h >= 110, `'長' は甲骨文のスリム縦長老人骨格である必要があります (${boxCho.w}x${boxCho.h})`);
  const boxKo = proc.geom.computeSceneInkBBox(proc.buildScene('高'));
  assert.ok(boxKo.h > boxKo.w, `'高' は縦長の楼閣骨格である必要があります (${boxKo.w}x${boxKo.h})`);
});

test('Scenario 5: くらし・道具27字（g2-life.js）がすべて登録され、スキーマとStage1古文字骨格・形声2部品整合を満たす', () => {
  const { proc } = loadProceduralRegistry(true, ['g2-life.js']);
  verifyCategoryChars(proc, STAGE1_ORACLE.life, '小2くらし・道具27字');

  const boxYumi = proc.geom.computeSceneInkBBox(proc.buildScene('弓'));
  assert.ok(boxYumi.w <= 80 && boxYumi.h >= 110, `'弓' はスリム縦長骨格である必要があります (${boxYumi.w}x${boxYumi.h})`);
  const boxYa = proc.geom.computeSceneInkBBox(proc.buildScene('矢'));
  assert.ok(boxYa.w <= 80 && boxYa.h >= 110, `'矢' は上向きスリム縦長骨格である必要があります (${boxYa.w}x${boxYa.h})`);
  const boxKatana = proc.geom.computeSceneInkBBox(proc.buildScene('刀'));
  assert.ok(boxKatana.w <= 72 && boxKatana.h >= 115, `'刀' は極細縦長の片刃小刀骨格である必要があります (${boxKatana.w}x${boxKatana.h})`);
});

test('Scenario 6: うごき・つくる26字（g2-motion.js）がすべて登録され、スキーマとStage1古文字骨格・形声2部品整合を満たす', () => {
  const { proc } = loadProceduralRegistry(true, ['g2-motion.js']);
  verifyCategoryChars(proc, STAGE1_ORACLE.motion, '小2うごき・つくる26字');

  const boxGo = proc.geom.computeSceneInkBBox(proc.buildScene('後'));
  assert.ok(boxGo.w <= 80 && boxGo.h >= 110, `'後' は甲骨文「幺＋夂」（彳なし）のスリム縦長骨格である必要があります (${boxGo.w}x${boxGo.h})`);
  const boxZen = proc.geom.computeSceneInkBBox(proc.buildScene('前'));
  assert.ok(boxZen.w <= 90 && boxZen.h >= 110, `'前' は金文「止＋舟」（刂なし）の縦長骨格である必要があります (${boxZen.w}x${boxZen.h})`);
  const boxKai = proc.geom.computeSceneInkBBox(proc.buildScene('回'));
  assert.ok(boxKai.w > boxKai.h, `'回' は金文の横長渦巻き骨格である必要があります (${boxKai.w}x${boxKai.h})`);
});

test('Scenario 7: ようす・こと26字（g2-state.js）がすべて登録され、スキーマとStage1古文字骨格・形声2部品整合を満たす', () => {
  const { proc } = loadProceduralRegistry(true, ['g2-state.js']);
  verifyCategoryChars(proc, STAGE1_ORACLE.state, '小2ようす・こと26字');

  const boxUmaNoKine = proc.geom.computeSceneInkBBox(proc.buildScene('午'));
  assert.ok(boxUmaNoKine.w <= 66 && boxUmaNoKine.h >= 110, `'午' は甲骨文のスリム縦長杵（きね）骨格である必要があります (${boxUmaNoKine.w}x${boxUmaNoKine.h})`);
  const boxKon = proc.geom.computeSceneInkBBox(proc.buildScene('今'));
  assert.ok(boxKon.w > boxKon.h, `'今' は甲骨文の横長に口を伏せた鈴骨格である必要があります (${boxKon.w}x${boxKon.h})`);
  const boxMan = proc.geom.computeSceneInkBBox(proc.buildScene('万'));
  assert.ok(boxMan.w <= 95 && boxMan.h >= 110, `'万' は甲骨文「萬（サソリ）」の縦長骨格である必要があります (${boxMan.w}x${boxMan.h})`);
});

test('Scenario 8: 小1（80字）＋小2（160字）＝計240字が欠落・重複なく完全網羅され全検証を通過する', () => {
  const { proc } = loadProceduralRegistry(true);
  const win = loadAppDataVm();
  const g12Items = Array.from(win.KANJI_ORIGIN_DATA.items).filter((it) => it.grade === 1 || it.grade === 2);
  const g2Items = g12Items.filter((it) => it.grade === 2);
  assert.equal(g2Items.length, 160, '小2データ総数が 160 字であること');
  assert.equal(g12Items.length, 240, '小1+小2データ総数が 240 字であること');
  assert.equal(proc.listChars().length, 240, `プロシージャル登録字数が 240 字ではありません (${proc.listChars().length})`);
  const missing = g2Items.map((it) => String(it.char)).filter((ch) => !proc.hasChar(ch));
  assert.deepEqual(missing, [], `未登録の小2漢字があります: ${missing.join(', ')}`);
  proc.validateAll();
});

test('Scenario 9: 小2古文字乖離71字の再造形・Stage1部品修正(理/数/昼)・道十字路整合・小1糸リグ共通化・比較HTMLがすべて揃う', () => {
  const { proc, g2Radicals } = loadProceduralRegistry(true);
  const win = loadAppDataVm();
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS || {};
  const splits = win.APP17_V2_PHONO_SPLITS || {};
  const notes = (win.KANJI_ORIGIN_DATA && win.KANJI_ORIGIN_DATA.originNotes) || {};
  const jumps = win.APP17_V2_HISTORY_JUMPS || {};

  // 1. Stage 1（部品古文字）の参照修正: 理・昼・数
  const riParts = (glyphs['理'] && glyphs['理'].parts) || [];
  assert.ok(riParts.some((p) => p.glyphRef === '玉'), "'理' の Stage 1 左部品が三連玉 '玉' を参照していること");
  assert.ok(!riParts.some((p) => p.glyphRef === '王'), "'理' の Stage 1 にまさかりの '王' が残っていないこと");
  assert.equal(splits.compositeRoles['理']['玉'], 'semantic', "'理' の compositeRoles で '玉' が semantic であること");

  const hiruParts = (glyphs['昼'] && glyphs['昼'].parts) || [];
  assert.ok(
    hiruParts.some((p) => p.glyphRef === '聿') &&
      hiruParts.some((p) => p.glyphRef === '日') &&
      hiruParts.some((p) => p.glyphRef === '一'),
    "'昼' の Stage 1 部品古文字が旧字「晝」に合わせて 聿・日・一（下の境界線）の3部品を持つこと"
  );

  const suuParts = (glyphs['数'] && glyphs['数'].parts) || [];
  assert.ok(!suuParts.some((p) => p.glyphRef === '米'), "'数' の Stage 1 から新字体引きずりの '米' が除かれていること");
  assert.ok(
    suuParts.some((p) => p.glyphRef === '女') && suuParts.some((p) => p.glyphRef === '攵') && suuParts.length >= 3,
    "'数' の Stage 1 が旧字「數（婁＋攴）」に対応する部品構成を持つこと"
  );

  // 2. 「道」の十字路（行）＋首のイラスト骨格と解説・歴史注記
  const michiNoteText = JSON.stringify(notes['道'] || {});
  assert.ok(
    michiNoteText.includes('金文') && michiNoteText.includes('十字路'),
    "'道' の originNotes に金文の十字路（行）から『辶』へ整えられた経緯が記載されていること"
  );
  assert.ok(
    jumps['道'] && String(jumps['道'].body || '').includes('十字路'),
    "'道' の historyJump にも金文の十字路（行）についての1行注記があること"
  );
  const michiPhono = proc.buildPhonoPartScenes('道');
  assert.ok(Array.isArray(michiPhono) && michiPhono.length === 2, "'道' が2部品形声シーンを持つこと");
  const michiSem = michiPhono.find((p) => p.role === 'semantic');
  const michiSemBox = proc.geom.computeSceneInkBBox(michiSem.scene);
  assert.ok(
    michiSemBox.w >= 92 && michiSemBox.x <= 62 && michiSemBox.x + michiSemBox.w >= 138,
    `'道' の意符イラストが金文の左右に広がる四方の十字路骨格を持つこと (actual x=${michiSemBox.x.toFixed(1)}, w=${michiSemBox.w.toFixed(1)})`
  );

  // 3. 小1「糸」ベースの立体交差リボン共通リグ化（塗りつぶし穴の廃止）
  const skeinBuilder = proc.createBuilder('chk_');
  g2Radicals.silkSkeinRig(skeinBuilder, {});
  const skeinIds = skeinBuilder.shapes.map((s) => s.id);
  assert.ok(
    !skeinIds.some((id) => id.includes('loop_top_hole') || id.includes('loop_bot_hole')),
    'silkSkeinRig から旧版の塗りつぶし茶色穴ポリゴンが撤去されていること'
  );
  assert.ok(
    skeinIds.some((id) => id.includes('twist_back')) && skeinIds.some((id) => id.includes('twist_front')),
    'silkSkeinRig が小1「糸」と同じ2本S字リボンの立体交差（twist_back / twist_front）で構成されていること'
  );
  const atoIds = proc.buildScene('後').shapes.map((s) => s.id);
  assert.ok(
    !atoIds.some((id) => id.includes('silk_hole_top') || id.includes('silk_hole_bot')),
    "'後' の糸部分からも塗りつぶし穴ポリゴンが撤去されていること"
  );

  // 4. 修正対象字専用比較ビューア（design-lab/app17-procedural-lab/compare-g2-revised/）の存在確認
  const cmpDir = path.join(ROOT, 'design-lab', 'app17-procedural-lab', 'compare-g2-revised');
  for (const rel of [
    'index.html',
    'compare.js',
    'compare.css',
    'before/g2-radicals.js',
    'before/g2-nature.js',
    'before/g2-living.js',
    'before/g2-body.js',
    'before/g2-life.js',
    'before/g2-motion.js',
    'before/g2-state.js',
  ]) {
    assert.ok(fs.existsSync(path.join(cmpDir, rel)), `比較ビューア用ファイル '${rel}' が存在すること`);
  }
});

test('Scenario 10: ユーザー検品18字対応（12字完全巻き戻し・雲の色分け・羽の小篆2枚羽切替・星/雪/馬/丸の再造形）と形声46字青古文字試作ビューアが揃う', () => {
  const { proc, g2Radicals } = loadProceduralRegistry(true);
  const win = loadAppDataVm();
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS || {};
  const splits = win.APP17_V2_PHONO_SPLITS || {};
  const notes = (win.KANJI_ORIGIN_DATA && win.KANJI_ORIGIN_DATA.originNotes) || {};

  // 1. 「雲」の Stage 1 赤青分割修正（雨4サブパス=赤、云の上横棒を含む2サブパス=青）
  assert.ok(splits.eras['雲'] && splits.eras['雲']['0'], "'雲' の Stage 1 赤青分割定義が存在すること");
  assert.equal(splits.eras['雲']['0'].type, 'paths', "'雲' の Stage 1 赤青分割が type='paths' であること");
  assert.deepEqual(
    Array.from(splits.eras['雲']['0'].semantic || []),
    [2, 3, 4, 5],
    "'雲' の Stage 1 赤青分割が semantic: [2, 3, 4, 5] であること"
  );

  // 2. 「羽」の Stage 1 小篆（2枚羽）切替＋単翼甲骨文の ? 補足図版収録
  const haneGlyph = glyphs['羽'];
  assert.ok(haneGlyph, "'羽' の古文字エントリが存在すること");
  const haneStage1 = Array.isArray(haneGlyph.eras) && haneGlyph.eras.length > 0 ? haneGlyph.eras[0] : haneGlyph;
  assert.equal(haneGlyph.script, 'seal', "'羽' の top-level script が小篆（seal）であること");
  assert.equal(haneStage1.script, 'seal', "'羽' の Stage 1（eras[0]）が2枚羽の小篆（seal）であること");
  assert.ok(
    notes['羽'] &&
      Array.isArray(notes['羽'].sections) &&
      notes['羽'].sections.some((s) => s && s.figure && typeof s.figure.markup === 'string' && s.figure.markup.length > 20),
    "'羽' の originNotes に1枚羽の甲骨文補足図版（figure）が収録されていること"
  );
  const haneBox = proc.geom.computeSceneInkBBox(proc.buildScene('羽'));
  assert.ok(haneBox.w >= 72, `'羽' の2枚羽イラスト横幅が小篆2枚羽骨格に合っていること (actual w=${haneBox.w.toFixed(1)})`);

  // 3. 巻き戻し12字が退避版 before/ の出力シーンと完全一致すること（かつ社・理は新盛り土リグ維持）
  const curScenes = new Map();
  const curPhono = new Map();
  const revertChars = ['地', '光', '風', '里', '野', '番', '少', '答', '国', '場', '門', '強'];
  for (const ch of revertChars) {
    curScenes.set(ch, proc.buildScene(ch));
    curPhono.set(ch, proc.buildPhonoPartScenes(ch));
  }
  assert.equal(typeof g2Radicals.earthMoundClassicRig, 'function', 'g2-radicals.js に旧版盛り土 earthMoundClassicRig が併存していること');

  // before/ 側を隔離 VM でロードして退避当時の真の SceneDoc を取得
  const corePath = path.join(PROC_DIR, 'rig-core.js');
  const beforeDir = path.join(ROOT, 'design-lab', 'app17-procedural-lab', 'compare-g2-revised', 'before');
  const beforeCtx = {
    window: {},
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
    isFinite,
    Uint8Array,
    Float32Array,
    Uint8ClampedArray,
  };
  beforeCtx.globalThis = beforeCtx;
  beforeCtx.self = beforeCtx.window;
  vm.createContext(beforeCtx);
  vm.runInContext(fs.readFileSync(corePath, 'utf8'), beforeCtx, { filename: 'rig-core.js' });
  for (const f of G1_FILES) {
    vm.runInContext(fs.readFileSync(path.join(PROC_DIR, f), 'utf8'), beforeCtx, { filename: f });
  }
  vm.runInContext(fs.readFileSync(path.join(beforeDir, 'g2-radicals.js'), 'utf8'), beforeCtx, {
    filename: 'before/g2-radicals.js',
  });
  for (const f of G2_FILES) {
    vm.runInContext(fs.readFileSync(path.join(beforeDir, f), 'utf8'), beforeCtx, { filename: `before/${f}` });
  }
  const beforeProc = beforeCtx.window.App17Procedural || beforeCtx.App17Procedural;

  for (const ch of revertChars) {
    assert.deepEqual(
      JSON.parse(JSON.stringify(curScenes.get(ch).shapes)),
      JSON.parse(JSON.stringify(beforeProc.buildScene(ch).shapes)),
      `巻き戻し対象 '${ch}' の shapes が退避版 before/ と完全一致していません`
    );
    assert.deepEqual(
      JSON.parse(JSON.stringify(curPhono.get(ch))),
      JSON.parse(JSON.stringify(beforeProc.buildPhonoPartScenes(ch))),
      `巻き戻し対象 '${ch}' の phonoParts が退避版 before/ と完全一致していません`
    );
  }

  // 3b. 個別再造形 4 字（星・雪・馬・丸）が退避版 before/ から確実に刷新され、幾何基準を満たすこと
  for (const ch of ['星', '雪', '馬', '丸']) {
    const curS = JSON.parse(JSON.stringify(proc.buildScene(ch).shapes));
    const befS = JSON.parse(JSON.stringify(beforeProc.buildScene(ch).shapes));
    assert.notDeepEqual(curS, befS, `再造形対象 '${ch}' が退避版 before/ のままになっています`);
  }
  const umaBox = proc.geom.computeSceneInkBBox(proc.buildScene('馬'));
  assert.ok(umaBox.h > umaBox.w, `'馬' が 90 度右回転の縦長構図（h > w）であること`);
  assert.ok(
    notes['馬'] && JSON.stringify(notes['馬']).includes('90'),
    "'馬' の補足に 90 度回転配置の説明が含まれること"
  );
  const maruBox = proc.geom.computeSceneInkBBox(proc.buildScene('丸'));
  assert.ok(maruBox.w >= 95 && maruBox.h >= 110, `'丸' が上アーチ＋下3本（両手・足）の骨格幅・高さを満たすこと`);

  // 4. 形声46字「青色音部分＝青色直前古文字そのまま（完全一律A）」試作比較ビューアの存在確認
  const blueDir = path.join(ROOT, 'design-lab', 'app17-procedural-lab', 'compare-g2-phono-blue');
  for (const rel of ['index.html', 'compare.js', 'compare.css']) {
    assert.ok(fs.existsSync(path.join(blueDir, rel)), `青古文字試作ビューア '${rel}' が存在すること`);
  }
});
