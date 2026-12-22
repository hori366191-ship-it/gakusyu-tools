'use strict';

const test = require('node:test');
const { verifyGrade2Batch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '行', '走', '歩', '止', '道', '通', '遠', '近', '週', '来', '帰', '後', '前',
  '引', '切', '分', '作', '用', '売', '買', '合', '会', '交', '回', '活', '当',
];

test('Scenario: grade2-motion.js が小2の動き・道・往来・働き26字をKanjiVG準拠・裏返りゼロ・補足付きで収録する', () => {
  verifyGrade2Batch({
    batchScriptRel: 'data/grade2-motion.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['走'],
    requiredNoteKeys: ['来', '売', '道', '前'],
  });
});
