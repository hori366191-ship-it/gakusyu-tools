'use strict';

/**
 * BDD 受け入れテスト: app17 第3段階 Wave 1 — grade3-people.js（小3 ひと・社会・役目・神事・関係 25字）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const { verifyGradeBatch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '委', '員', '化', '漢', '客', '君', '係', '祭', '仕', '使',
  '者', '主', '守', '住', '助', '神', '世', '族', '他', '代',
  '童', '負', '勉', '役', '礼',
];

test('Scenario: grade3-people.js が小3のひと・社会・役目・神事25字をKanjiVG準拠・裏返りゼロ・fills必須・補足付きで収録する', () => {
  verifyGradeBatch({
    grade: 3,
    batchScriptRel: 'data/grade3-people.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['祭', '族'],
    requiredNoteKeys: ['委', '員', '漢', '君', '祭', '者', '世', '族', '童', '負', '勉', '礼'],
    requireFills: true,
  });
});
