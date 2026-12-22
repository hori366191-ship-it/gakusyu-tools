'use strict';

const test = require('node:test');
const { verifyGrade2Batch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '歌', '外', '楽', '汽', '強', '元', '古', '午', '公', '黄', '黒', '今', '才',
  '弱', '書', '新', '親', '数', '直', '点', '頭', '同', '内', '半', '万', '理',
];

test('Scenario: grade2-state.js が小2の状態・性質・数・文化26字をKanjiVG準拠・裏返りゼロ・補足付きで収録する', () => {
  verifyGrade2Batch({
    batchScriptRel: 'data/grade2-state.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['楽'],
    requiredNoteKeys: ['万', '午', '才', '黄', '直'],
  });
});
