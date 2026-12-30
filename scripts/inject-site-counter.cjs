#!/usr/bin/env node
/*
 * GitHub Pages 配信物（_pages/）への自前ページカウンタ送信スクリプト自動挿入
 *
 * ローカルの site/ は一切変更せず、Pages 公開用に生成されたステージングディレクトリ
 * 配下の公開 HTML にのみ軽量な送信スクリプトを挿入する。
 *
 * 使い方:
 *   node scripts/inject-site-counter.cjs --dir _pages [--endpoint <HTTPS_URL>]
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, 'site');
const DEFAULT_DIR = path.join(ROOT, '_pages');
const DEFAULT_ENDPOINT = 'https://olivekitchen83.sakura.ne.jp/lab/wp-json/kcl/v1/sync';
const MARKER = '<!-- kcl-page-sync -->';

// 計測対象から除外する相対パス（/ 区切り）
const EXCLUDED_RELATIVE_PATHS = new Set([
  'debug-probe.html',
  'shared/video-player/player-shell.html'
]);

function fail(message) {
  throw new Error('[inject-site-counter] ' + message);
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

/* ---------------- エンドポイント解決・検証 ---------------- */

function validateEndpoint(rawEndpoint) {
  if (typeof rawEndpoint !== 'string' || rawEndpoint.length === 0) {
    fail('エンドポイント URL が空または文字列ではない');
  }
  if (/[\s"'`<>\\]/.test(rawEndpoint) || /[\u0000-\u001f\u007f]/.test(rawEndpoint)) {
    fail('エンドポイント URL に使用禁止文字（空白・改行・クォート・山括弧等）が含まれている');
  }
  if (!rawEndpoint.startsWith('https://')) {
    fail('エンドポイント URL は https:// で始まる必要がある');
  }
  let parsed;
  try {
    parsed = new URL(rawEndpoint);
  } catch (_) {
    fail('エンドポイント URL の形式が不正');
  }
  if (parsed.protocol !== 'https:' || !parsed.hostname) {
    fail('エンドポイント URL は妥当な HTTPS URL である必要がある');
  }
  return rawEndpoint;
}

function resolveEndpoint(options) {
  const opts = options || {};
  if (Object.prototype.hasOwnProperty.call(opts, 'endpoint') && opts.endpoint !== undefined) {
    return validateEndpoint(opts.endpoint);
  }
  const env = opts.env || process.env;
  if (env && env.SITE_COUNTER_ENDPOINT !== undefined && env.SITE_COUNTER_ENDPOINT !== '') {
    return validateEndpoint(env.SITE_COUNTER_ENDPOINT);
  }
  return validateEndpoint(DEFAULT_ENDPOINT);
}

/* ---------------- スニペット生成 ---------------- */

function buildInlineScript(endpoint) {
  const safeEndpoint = validateEndpoint(endpoint);
  const endpointLiteral = JSON.stringify(safeEndpoint);
  return (
    '(function(){try{' +
    'var q=new URLSearchParams(location.search),ig=q.get("kcl_ignore");' +
    'if(ig==="1"||ig==="0"){' +
    'if(ig==="1"){localStorage.setItem("kcl_no_count","1");}else{localStorage.removeItem("kcl_no_count");}' +
    'q.delete("kcl_ignore");' +
    'var qs=q.toString(),nu=location.pathname+(qs?"?"+qs:"")+location.hash;' +
    'if(history&&history.replaceState){history.replaceState(null,"",nu);}' +
    'var msg=ig==="1"?"このブラウザを計測から除外しました":"このブラウザの計測除外を解除しました";' +
    'var show=function(){if(!document.body)return;var d=document.createElement("div");d.textContent=msg;' +
    'd.style.cssText="position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#1f2937;color:#fff;padding:10px 14px;border-radius:8px;font-size:13px;line-height:1.4;box-shadow:0 4px 12px rgba(0,0,0,.25);pointer-events:none;font-family:sans-serif;";' +
    'document.body.appendChild(d);setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d);},3000);};' +
    'if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",show,{once:true});}else{show();}' +
    'return;}' +
    'var skip=false;try{skip=localStorage.getItem("kcl_no_count")==="1";}catch(e){}' +
    'if(skip)return;' +
    'var u=' + endpointLiteral + ',b=JSON.stringify({s:"pages",p:location.pathname});' +
    'if(typeof fetch==="function"){var r=fetch(u,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:b});if(r&&r.catch)r.catch(function(){});}' +
    'else if(typeof XMLHttpRequest==="function"){var x=new XMLHttpRequest();x.open("POST",u,true);x.setRequestHeader("Content-Type","text/plain");x.send(b);}' +
    '}catch(e){}})();'
  );
}

function buildSnippet(endpoint) {
  return [
    MARKER,
    '<script>' + buildInlineScript(endpoint) + '</script>'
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

function injectSiteCounter(options) {
  const opts = options || {};
  const targetDir = assertSafeDir(opts.dir || DEFAULT_DIR);
  const endpoint = resolveEndpoint(opts);
  const snippet = buildSnippet(endpoint);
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
    if (original.includes(MARKER)) {
      skipped += 1;
      continue;
    }

    const updated = injectIntoHtml(original, snippet, file.relPath);
    fs.writeFileSync(file.absPath, updated, 'utf8');
    injected += 1;
  }

  return {
    dir: targetDir,
    endpoint,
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
    hasEndpointArg: false,
    endpoint: undefined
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
    if (arg === '--endpoint') {
      if (i + 1 >= argv.length) fail('--endpoint に URL が必要');
      parsed.hasEndpointArg = true;
      parsed.endpoint = argv[i + 1];
      i += 1;
      continue;
    }
    if (arg.startsWith('--endpoint=')) {
      parsed.hasEndpointArg = true;
      parsed.endpoint = arg.slice('--endpoint='.length);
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
    env: env || process.env
  };
  if (args.hasEndpointArg) {
    options.endpoint = args.endpoint;
  }

  const result = injectSiteCounter(options);
  console.log(
    '[inject-site-counter] 完了: injected=' +
      result.injected +
      ', skipped=' +
      result.skipped +
      ', excluded=' +
      result.excluded
  );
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
  injectSiteCounter,
  assertSafeDir,
  validateEndpoint,
  resolveEndpoint,
  buildInlineScript,
  buildSnippet,
  parseArgs,
  main,
  ROOT,
  SITE,
  DEFAULT_DIR,
  DEFAULT_ENDPOINT,
  MARKER,
  EXCLUDED_RELATIVE_PATHS
};
