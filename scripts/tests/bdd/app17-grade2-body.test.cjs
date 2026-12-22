'use strict';

const test = require('node:test');
const { verifyGrade2Batch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '顔', '首', '心', '体', '色', '形', '声', '長', '高', '太', '丸', '少', '多',
  '思', '考', '知', '言', '語', '計', '記', '読', '話', '答', '聞', '教', '算',
];

test('Scenario: grade2-body.js が小2の身体・心・思考・言葉26字をKanjiVG準拠・裏返りゼロ・補足付きで収録する', () => {
  verifyGrade2Batch({
    batchScriptRel: 'data/grade2-body.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['心'],
    requiredNoteKeys: ['思', '算', '色', '声'],
  });
});
