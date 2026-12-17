#!/usr/bin/env node
/*
 * 共有動画プレイヤー基盤（site/shared/video-player）を利用する全動画アプリを
 * 一括でビルドするスクリプト。
 *
 * 使い方:
 *   node scripts/build-all-videos.mjs           # 全アプリの index.html を生成
 *   node scripts/build-all-videos.mjs --check   # 生成結果が index.html と一致するか確認
 *
 * 引数（--check など）は各アプリのビルダーへそのまま透過転送する。
 * 1 つでも非 0 で終了した場合は、失敗したアプリ名と終了コードを表示して非 0 で終了する。
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPTS_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(SCRIPTS_DIR, '..');

// 共有プレイヤー基盤を利用する全動画アプリのビルダー一覧。
// 新規の動画アプリを追加したら、ここに名前とビルダーのパスを追加する。
const VIDEO_APPS = [
  { name: 'app14', script: 'site/app14/build.mjs' },
  { name: 'app16', script: 'site/app16/build.mjs' }
];

function main() {
  const forwardArgs = process.argv.slice(2);
  const failures = [];
  let okCount = 0;

  for (const app of VIDEO_APPS) {
    const scriptPath = join(REPO_ROOT, app.script);
    const result = spawnSync(process.execPath, [scriptPath, ...forwardArgs], {
      stdio: 'inherit'
    });

    if (result.error) {
      console.error(`[build-all-videos] ${app.name} の起動に失敗: ${result.error.message}`);
      failures.push({ name: app.name, code: 1 });
      continue;
    }

    if (result.status !== 0) {
      const code = typeof result.status === 'number' ? result.status : 1;
      console.error(`[build-all-videos] FAILED ${app.name} (exit ${code})`);
      failures.push({ name: app.name, code });
      continue;
    }

    okCount += 1;
  }

  if (failures.length > 0) {
    const detail = failures.map((f) => `${f.name}(exit ${f.code})`).join(', ');
    console.error(`[build-all-videos] NG: ${failures.length} failed / ${VIDEO_APPS.length} apps: ${detail}`);
    process.exit(1);
  }

  console.log(`[build-all-videos] OK (${okCount} apps)`);
  process.exit(0);
}

main();
