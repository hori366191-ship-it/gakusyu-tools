'use strict';

/**
 * BDD 受け入れテスト: app17 第3段階 Wave 2 — grade3-state.js（小3 ようす・地域・しくみ・とき 25字）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const { verifyGradeBatch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '央', '横', '界', '期', '局', '区', '軽', '県', '実', '重',
  '昭', '真', '昔', '全', '相', '短', '都', '部', '平', '由',
  '有', '予', '様', '両', '列',
];

test('Scenario: grade3-state.js が小3のようす・地域・しくみ・とき25字をKanjiVG準拠・裏返りゼロ・fills必須・補足付きで収録する', () => {
  verifyGradeBatch({
    grade: 3,
    batchScriptRel: 'data/grade3-state.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['昔', '有'],
    requiredNoteKeys: ['央', '区', '県', '実', '重', '真', '昔', '相', '短', '有'],
    requireFills: true,
  });
});
