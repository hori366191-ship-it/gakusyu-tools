#!/usr/bin/env node
/*
 * GitHub Pages 配信物（_pages/）への Cloudflare Web Analytics ビーコン自動挿入
 *
 * ローカルの site/ は一切変更せず、Pages 公開用に生成されたステージングディレクトリ
 * 配下の公開 HTML にのみ Cloudflare Web Analytics の計測タグを挿入する。
 *
 * 使い方:
 *   node scripts/inject-cf-analytics.cjs --dir _pages [--token <TOKEN>] [--strict]
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, 'site');
const DEFAULT_DIR = path.join(ROOT, '_pages');

const BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';
const BEACON_MARKER = 'static.cloudflareinsights.com/beacon.min.js';
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

// 計測対象から除外する相対パス（/ 区切り）
const EXCLUDED_RELATIVE_PATHS = new Set([
  'debug-probe.html',
  'shared/video-player/player-shell.html'
]);

function fail(message) {
  throw new Error('[inject-cf-analytics] ' + message);
}

/* ---------------- パス・安全ガード ---------------- */

function normalizeForCompare(targetPath) {
  const resolved = path.resolve(targetPath);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

function lstatOrNull(target) {
  try {
    return fs.lstatSync(target);
  } catch (error) {
    if (error && error.code === 'ENOENT') return null;
    throw error;
  }
}

function isSameOrInside(child, parent) {
  const rel = path.relative(normalizeForCompare(parent), normalizeForCompare(child));
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function isAncestorOf(maybeAncestor, target) {
  const rel = path.relative(normalizeForCompare(maybeAncestor), normalizeForCompare(target));
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

function assertNoSymlink(pathname, label) {
  const stat = lstatOrNull(pathname);
  if (stat && stat.isSymbolicLink()) fail(label + ' がシンボリックリンク: ' + pathname);
}

// 対象パス自身とその祖先にシンボリックリンクが混ざっていないかを検査する。
function assertNoSymlinkComponents(targetPath) {
  let current = path.resolve(targetPath);
  for (;;) {
    assertNoSymlink(current, 'パス');
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
}

function assertSafeDir(dir) {
  const target = path.resolve(dir || DEFAULT_DIR);
  const rootNorm = normalizeForCompare(ROOT);
  const targetNorm = normalizeForCompare(target);

  if (targetNorm === rootNorm) fail('リポジトリ直下を対象にはできない');
  if (isAncestorOf(target, ROOT)) fail('リポジトリの祖先を対象にはできない: ' + target);
  if (isSameOrInside(target, SITE)) fail('site/ とその中を対象にはできない: ' + target);
  if (isSameOrInside(target, path.join(ROOT, '.git'))) fail('.git とその中を対象にはできない');

  assertNoSymlinkComponents(target);

  const stat = lstatOrNull(target);
  if (!stat) fail('対象ディレクトリが存在しない: ' + target);
  if (!stat.isDirectory()) fail('対象がディレクトリではない: ' + target);
  return target;
}

/* ---------------- トークン解決・検証 ---------------- */

function resolveRawToken(options) {
  const opts = options || {};
  if (Object.prototype.hasOwnProperty.call(opts, 'token') && opts.token !== undefined) {
    return opts.token;
  }
  const env = opts.env || process.env;
  return env ? env.CF_WEB_ANALYTICS_TOKEN : undefined;
}

function validateToken(rawToken) {
  if (rawToken === undefined || rawToken === null) return '';
  if (typeof rawToken !== 'string') fail('トークンは文字列で指定する必要がある');
  const trimmed = rawToken.trim();
  if (trimmed === '') return '';
  if (!TOKEN_PATTERN.test(trimmed)) {
    // トークン本体の文字列はエラーメッセージへ含めない。
    fail('トークン形式が不正（半角英数字・ハイフン・アンダースコア 16〜128 文字のみ許可）');
  }
  return trimmed;
}

function buildSnippet(token) {
  return [
    '<!-- Cloudflare Web Analytics -->',
    '<script defer src="' + BEACON_SRC + '" data-cf-beacon=\'{"token": "' + token + '"}\'></script>',
    '<!-- End Cloudflare Web Analytics -->'
  ].join('\n');
}

/* ---------------- HTML 走査・挿入 ---------------- */

function collectHtmlFiles(rootDir) {
  const found = [];

  function walk(currentDir) {
    const entries = fs.readdirSync(currentDir).sort();
    for (const name of entries) {
      const fullPath = path.join(currentDir, name);
      const relPath = path.relative(rootDir, fullPath).split(path.sep).join('/');
      const stat = fs.lstatSync(fullPath);

      if (stat.isSymbolicLink()) {
        fail('対象ディレクトリ内にシンボリックリンクがある: ' + relPath);
      }
      if (stat.isDirectory()) {
        walk(fullPath);
        continue;
      }
      if (stat.isFile() && name.toLowerCase().endsWith('.html')) {
        found.push({ absPath: fullPath, relPath });
      }
    }
  }

  walk(rootDir);
  return found;
}

function countOccurrences(text, needle) {
  let count = 0;
  let pos = 0;
  for (;;) {
    const idx = text.indexOf(needle, pos);
    if (idx === -1) break;
    count += 1;
    pos = idx + needle.length;
  }
  return count;
}

function injectIntoHtml(html, snippet, relPath) {
  const headCloseCount = countOccurrences(html, '</head>');
  if (headCloseCount !== 1) {
    fail(relPath + ' に小文字 </head> がちょうど 1 回存在しない（検出数: ' + headCloseCount + '）');
  }
  const idx = html.indexOf('</head>');
  const before = html.slice(0, idx);
  const after = html.slice(idx);
  const leadingNewline = before.length > 0 && !before.endsWith('\n') ? '\n' : '';
  return before + leadingNewline + snippet + '\n' + after;
}

function injectAnalytics(options) {
  const opts = options || {};
  const targetDir = assertSafeDir(opts.dir || DEFAULT_DIR);
  const strict = Boolean(opts.strict);
  const token = validateToken(resolveRawToken(opts));

  if (!token) {
    if (strict) {
      fail('CF_WEB_ANALYTICS_TOKEN が未設定のため中断した（--strict 指定）');
    }
    return {
      dir: targetDir,
      skippedAll: true,
      reason: 'missing-token',
      injected: 0,
      skipped: 0,
      excluded: 0,
      total: 0
    };
  }

  const snippet = buildSnippet(token);
  const htmlFiles = collectHtmlFiles(targetDir);

  let injected = 0;
  let skipped = 0;
  let excluded = 0;

  for (const file of htmlFiles) {
    if (EXCLUDED_RELATIVE_PATHS.has(file.relPath)) {
      excluded += 1;
      continue;
    }

    const original = fs.readFileSync(file.absPath, 'utf8');
    if (original.includes(BEACON_MARKER)) {
      skipped += 1;
      continue;
    }

    const updated = injectIntoHtml(original, snippet, file.relPath);
    fs.writeFileSync(file.absPath, updated, 'utf8');
    injected += 1;
  }

  return {
    dir: targetDir,
    skippedAll: false,
    reason: null,
    injected,
    skipped,
    excluded,
    total: htmlFiles.length
  };
}

/* ---------------- CLI ---------------- */

function parseArgs(argv) {
  const parsed = {
    dir: DEFAULT_DIR,
    hasTokenArg: false,
    token: undefined,
    strict: false
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dir') {
      if (i + 1 >= argv.length || !argv[i + 1]) fail('--dir にパスが必要');
      parsed.dir = path.resolve(argv[i + 1]);
      i += 1;
      continue;
    }
    if (arg.startsWith('--dir=')) {
      const value = arg.slice('--dir='.length);
      if (!value) fail('--dir にパスが必要');
      parsed.dir = path.resolve(value);
      continue;
    }
    if (arg === '--token') {
      if (i + 1 >= argv.length) fail('--token に値が必要');
      parsed.hasTokenArg = true;
      parsed.token = argv[i + 1];
      i += 1;
      continue;
    }
    if (arg.startsWith('--token=')) {
      parsed.hasTokenArg = true;
      parsed.token = arg.slice('--token='.length);
      continue;
    }
    if (arg === '--strict') {
      parsed.strict = true;
      continue;
    }
    fail('未知の引数: ' + arg);
  }

  return parsed;
}

function main(argv, env) {
  const args = parseArgs(argv || process.argv.slice(2));
  const options = {
    dir: args.dir,
    strict: args.strict,
    env: env || process.env
  };
  if (args.hasTokenArg) {
    options.token = args.token;
  }

  const result = injectAnalytics(options);
  if (result.skippedAll) {
    console.log('[inject-cf-analytics] CF_WEB_ANALYTICS_TOKEN 未設定のためビーコン挿入をスキップしました');
  } else {
    console.log(
      '[inject-cf-analytics] 完了: injected=' +
        result.injected +
        ', skipped=' +
        result.skipped +
        ', excluded=' +
        result.excluded
    );
  }
  return result;
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(error && error.message ? error.message : String(error));
    process.exit(1);
  }
}

module.exports = {
  injectAnalytics,
  assertSafeDir,
  validateToken,
  buildSnippet,
  parseArgs,
  main,
  ROOT,
  SITE,
  DEFAULT_DIR,
  BEACON_SRC,
  BEACON_MARKER,
  TOKEN_PATTERN,
  EXCLUDED_RELATIVE_PATHS
};
