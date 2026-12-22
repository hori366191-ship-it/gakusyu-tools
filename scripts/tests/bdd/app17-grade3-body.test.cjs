'use strict';

/**
 * BDD 受け入れテスト: app17 第3段階 Wave 1 — grade3-body.js（小3 からだ・こころ・感覚・生命・医療 25字）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const { verifyGradeBatch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '悪', '医', '意', '育', '飲', '感', '急', '苦', '血', '幸',
  '死', '指', '歯', '身', '息', '想', '悲', '美', '鼻', '病',
  '味', '命', '面', '薬', '和',
];

test('Scenario: grade3-body.js が小3のからだ・こころ・生命・医療25字をKanjiVG準拠・裏返りゼロ・fills必須・補足付きで収録する', () => {
  verifyGradeBatch({
    grade: 3,
    batchScriptRel: 'data/grade3-body.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['歯', '美'],
    requiredNoteKeys: ['悪', '医', '意', '育', '幸', '息', '美', '鼻', '薬', '和'],
    requireFills: true,
  });
});
