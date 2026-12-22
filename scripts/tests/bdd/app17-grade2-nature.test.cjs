'use strict';

const test = require('node:test');
const { verifyGrade2Batch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '雲', '岩', '原', '谷', '池', '地', '星', '雪', '電', '風', '光',
  '春', '夏', '秋', '冬', '朝', '昼', '夜', '時', '曜', '明',
  '東', '西', '南', '北', '方',
];

test('Scenario: grade2-nature.js が小2の自然・季節・気象・時刻・方角26字をKanjiVG準拠・裏返りゼロ・補足付きで収録する', () => {
  verifyGrade2Batch({
    batchScriptRel: 'data/grade2-nature.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['春'],
    requiredNoteKeys: ['東', '西', '南', '北', '風'],
  });
});
