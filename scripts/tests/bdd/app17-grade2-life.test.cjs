'use strict';

const test = require('node:test');
const { verifyGrade2Batch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '家', '戸', '門', '室', '店', '市', '京', '国', '社', '寺', '園', '場', '広', '間', '台',
  '弓', '矢', '刀', '工', '船', '紙', '細', '線', '組', '絵', '画', '図',
];

test('Scenario: grade2-life.js が小2の家・町・建物・道具27字をKanjiVG準拠・裏返りゼロ・補足付きで収録する', () => {
  verifyGrade2Batch({
    batchScriptRel: 'data/grade2-life.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['家'],
    requiredNoteKeys: ['家', '社', '寺', '台'],
  });
});
