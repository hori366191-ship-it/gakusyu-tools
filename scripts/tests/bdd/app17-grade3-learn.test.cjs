'use strict';

/**
 * BDD 受け入れテスト: app17 第3段階 Wave 1 — grade3-learn.js（小3 学び・ことば・数・順序・文化 25字）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const { verifyGradeBatch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '究', '級', '球', '曲', '研', '号', '詩', '次', '式', '写',
  '習', '章', '申', '第', '題', '談', '丁', '調', '度', '等',
  '倍', '筆', '秒', '問', '練',
];

test('Scenario: grade3-learn.js が小3の学び・ことば・数・順序・文化25字をKanjiVG準拠・裏返りゼロ・fills必須・補足付きで収録する', () => {
  verifyGradeBatch({
    grade: 3,
    batchScriptRel: 'data/grade3-learn.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['写', '筆'],
    requiredNoteKeys: ['級', '曲', '号', '次', '式', '写', '章', '申', '第', '等', '倍', '秒'],
    requireFills: true,
  });
});
