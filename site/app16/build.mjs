#!/usr/bin/env node
/*
 * site/app16（学問小話）のビルド。
 * 共通プレイヤー基盤（site/shared/video-player）を呼び出す薄い設定スクリプト。
 *
 *   正本: site/shared/video-player/* と src/theme.css, src/app-config.js,
 *         src/episodes/*.js
 *   生成物: index.html（直接編集しない）
 *
 * 使い方:
 *   node site/app16/build.mjs                     # index.html を生成
 *   node site/app16/build.mjs --check             # 生成結果が index.html と一致するか確認（不一致は exit 1）
 *   node site/app16/build.mjs --include-drafts    # 音声未完のエピソードも結合する
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildApp } from '../shared/video-player/build-helper.mjs';

const APP_DIR = dirname(fileURLToPath(import.meta.url));

buildApp({
  appDir: APP_DIR,
  logPrefix: '[app16 build]',
  slots: {
    HTML_ATTRS: ' data-theme="navy"',
    BODY_CLASS: 'is-unit-select no-subtitles',
    HEAD_EXTRA: [
      '<meta name="theme-color" content="#0B1325">',
      '<meta name="color-scheme" content="dark">',
      '<meta name="apple-mobile-web-app-capable" content="yes">',
      '<meta name="mobile-web-app-capable" content="yes">',
      '<meta name="apple-mobile-web-app-title" content="学問小話">',
      '<link rel="icon" type="image/svg+xml" href="./favicon.svg">',
      '<link rel="manifest" href="../pwa/app16/manifest.webmanifest">',
      '<link rel="apple-touch-icon" href="../pwa/icons/app16-180.png">',
      '<script defer src="../shared/pwa-install.js"></script>'
    ].join('\n'),
    TITLE: '学問小話',
    EYEBROW: '学問小話',
    DEFAULT_TITLE: '学問小話',
    DEFAULT_SHORT: '',
    BACK_UNITS_LABEL: '← 小話を選ぶ',
    KEYHINT: 'Space/K：再生・一時停止　←→：5秒　J/L：10秒　F：全画面',
    TOP_EXTRA: '',
    CANVAS_ARIA: 'アカデミックなナレーション動画のアニメーション',
    STAGE_EXTRA: '',
    START_HEADING: '学問小話',
    START_SUB: '',
    START_INNER: [
      '          <div id="fieldFilter" class="field-filter" role="group" aria-label="分野で絞り込む" hidden></div>',
      '          <div id="unitCards" class="unit-cards"></div>',
      '          <p id="emptyMsg" class="empty-msg" hidden>エピソードは準備中です。</p>'
    ].join('\n'),
    END_UNITS_LABEL: '小話を選ぶ',
    END_EXTRA: '',
    SCRIPT_INNER: '',
    CONTROLS_EXTRA: '',
    VOICE_CREDIT: 'ナレーション：Gemini 3.8 Flash TTS（AI音声）',
    PROMPT_EXTRA: '',
    PROMPT_AFTER_HEAD: '',
    AFTER_PROMPT: '',
    END_ACTIONS_EXTRA: '',
    STAGE_MODALS: '',
    MODALS: ''
  }
});
