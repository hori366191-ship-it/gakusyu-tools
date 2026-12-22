'use strict';

/**
 * BDD 受け入れテスト: app17 第3段階 Wave 2 — grade3-motion.js（小3 移動・交通・うごき 25字）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const { verifyGradeBatch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '運', '泳', '駅', '起', '去', '向', '集', '消', '乗', '進',
  '送', '速', '待', '追', '転', '登', '動', '配', '発', '返',
  '放', '遊', '落', '旅', '路',
];

test('Scenario: grade3-motion.js が小3の移動・交通・うごき25字をKanjiVG準拠・裏返りゼロ・fills必須・補足付きで収録する', () => {
  verifyGradeBatch({
    grade: 3,
    batchScriptRel: 'data/grade3-motion.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['乗', '旅'],
    requiredNoteKeys: ['運', '駅', '去', '集', '乗', '進', '追', '登', '発', '旅'],
    requireFills: true,
  });
});
