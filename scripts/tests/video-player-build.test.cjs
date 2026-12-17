'use strict';

// 共有動画プレイヤー基盤（site/shared/video-player）の一括ビルド・単元チェック・
// 構造不変条件をオフラインで検証する回帰テスト。
// 外部ネットワーク・Chrome・GAS は使用しない。
// 実行: node --test scripts/tests/video-player-build.test.cjs

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');

const REPO_ROOT = join(__dirname, '..', '..');

function runNode(scriptRelPath, extraArgs) {
  const scriptPath = join(REPO_ROOT, scriptRelPath);
  const args = [scriptPath, ...(extraArgs || [])];
  return spawnSync(process.execPath, args, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: 120000
  });
}

test('build-all-videos.mjs --check が全動画アプリで exit 0 になる', () => {
  const r = runNode('scripts/build-all-videos.mjs', ['--check']);
  assert.equal(r.error, undefined, r.error && r.error.message);
  assert.equal(r.status, 0, `stdout:\n${r.stdout}\nstderr:\n${r.stderr}`);
  assert.match(r.stdout, /\[build-all-videos\] OK \(2 apps\)/);
});

test('app14 check-units.cjs が exit 0 になる', () => {
  const r = runNode('scripts/app14/check-units.cjs', []);
  assert.equal(r.error, undefined, r.error && r.error.message);
  assert.equal(r.status, 0, `stdout:\n${r.stdout}\nstderr:\n${r.stderr}`);
});

test('app16 check-episodes.cjs が exit 0 になる', () => {
  const r = runNode('scripts/app16/check-episodes.cjs', []);
  assert.equal(r.error, undefined, r.error && r.error.message);
  assert.equal(r.status, 0, `stdout:\n${r.stdout}\nstderr:\n${r.stderr}`);
});

test('共有プレイヤー基盤の必須 5 ファイルが存在する', () => {
  const required = [
    'site/shared/video-player/player-shell.html',
    'site/shared/video-player/player-base.css',
    'site/shared/video-player/player-core.js',
    'site/shared/video-player/player-ui.js',
    'site/shared/video-player/build-helper.mjs'
  ];
  for (const rel of required) {
    assert.ok(existsSync(join(REPO_ROOT, rel)), `必須ファイルが存在しない: ${rel}`);
  }
});

test('旧テンプレート site/app14/src/template.html と site/app16/src/template.html が再復活していない', () => {
  for (const rel of ['site/app14/src/template.html', 'site/app16/src/template.html']) {
    assert.ok(!existsSync(join(REPO_ROOT, rel)), `旧テンプレートが復活している: ${rel}`);
  }
});

test('player-core.js に倍速維持の defaultPlaybackRate と syncNarrationRate が含まれる', () => {
  const core = readFileSync(join(REPO_ROOT, 'site/shared/video-player/player-core.js'), 'utf8');
  assert.ok(core.includes('defaultPlaybackRate'), 'defaultPlaybackRate が見つからない');
  assert.ok(core.includes('syncNarrationRate'), 'syncNarrationRate が見つからない');
});

test('app14 / app16 の build.mjs が共有 build-helper.mjs を import している', () => {
  for (const rel of ['site/app14/build.mjs', 'site/app16/build.mjs']) {
    const src = readFileSync(join(REPO_ROOT, rel), 'utf8');
    assert.ok(
      /import\s*\{[^}]*buildApp[^}]*\}\s*from\s*['"]\.\.\/shared\/video-player\/build-helper\.mjs['"]/.test(src),
      `${rel} が ../shared/video-player/build-helper.mjs を import していない`
    );
  }
});
