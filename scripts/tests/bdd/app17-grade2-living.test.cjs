'use strict';

const test = require('node:test');
const { verifyGrade2Batch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '羽', '角', '牛', '魚', '鳥', '肉', '毛', '鳴',
  '科', '茶', '麦', '米', '番', '食', '野', '里',
  '兄', '姉', '弟', '妹', '父', '母', '毎', '友', '何', '自',
];

test('Scenario: grade2-living.js が小2の動植物・食・家族26字をKanjiVG準拠・裏返りゼロ・補足付きで収録する', () => {
  verifyGrade2Batch({
    batchScriptRel: 'data/grade2-living.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['魚'],
    requiredNoteKeys: ['自', '麦', '番', '科'],
  });
});
