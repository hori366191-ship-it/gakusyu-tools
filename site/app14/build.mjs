#!/usr/bin/env node
/*
 * site/app14（数学は世の中でどのように使われるか）のビルド。
 * 共有プレイヤー基盤（site/shared/video-player）の buildApp を利用し、
 * app14 固有の仕様（内蔵単元＋外部単元31本、標準版 std-*.js の音声完備判定、
 * glossary-data.js / enhancements.js の結合、既存ログ）を維持する。
 *
 * 使い方:
 *   node site/app14/build.mjs           # index.html を生成
 *   node site/app14/build.mjs --check   # 生成結果が index.html と一致するか確認
 */
import { readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildApp } from '../shared/video-player/build-helper.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, 'src');
const UNITS_DIR = join(SRC, 'units');
const LOG = '[app14 build]';

const stdFiles = existsSync(UNITS_DIR)
  ? readdirSync(UNITS_DIR).filter((n) => /^std-.*\.js$/.test(n))
  : [];
const totalStd = stdFiles.length;

function counts(info) {
  const skipped = info.skippedNames ? info.skippedNames.length : 0;
  const publishedStd = Math.max(0, totalStd - skipped);
  const included = info.includedCount || 0;
  const strict = Math.max(0, included - publishedStd);
  return { skipped: skipped, publishedStd: publishedStd, included: included, strict: strict };
}

function notify(kind, info) {
  const c = counts(info);
  if (kind === 'progress') {
    console.log(LOG + ' 標準版: 公開済み ' + c.publishedStd + ' 件 / 音声未完スキップ ' + c.skipped + ' 件');
    if (info.skippedNames && info.skippedNames.length) {
      for (const s of info.skippedNames) console.log('  - skip ' + s);
    }
    return;
  }
  const summary = '（厳密版' + c.strict + '＋公開標準版' + c.publishedStd +
    '＝計' + c.included + '外部ファイル / 音声未完スキップ' + c.skipped + '本）';
  if (kind === 'up-to-date') {
    console.log(LOG + ' index.html is up to date' + summary);
  } else if (kind === 'written') {
    console.log(LOG + ' wrote ' + info.output + summary);
  }
}

buildApp({
  appDir: HERE,
  srcDir: SRC,
  episodesDir: UNITS_DIR,
  episodeLabel: 'units',
  audioDir: join(HERE, 'audio', 'nemo'),
  extraContentFiles: [
    join(SRC, 'glossary-data.js'),
    join(SRC, 'enhancements.js')
  ],
  pluginFiles: [
    join(SRC, 'math-draw-helpers.js'),
    join(SRC, 'builtin-units.js'),
    join(SRC, 'app14-adapter.js')
  ],
  allowMarkersInEpisodes: true,
  skipIncompleteIf: (name) => /^std-.*\.js$/.test(name),
  notify: notify,
  logPrefix: LOG,
  slots: {
    HTML_ATTRS: '',
    BODY_CLASS: 'is-unit-select no-subtitles is-booting',
    HEAD_EXTRA: "<meta name=\"color-scheme\" content=\"light\">\n<meta name=\"theme-color\" content=\"#F7F4EC\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\">\n<meta name=\"mobile-web-app-capable\" content=\"yes\">\n<meta name=\"apple-mobile-web-app-status-bar-style\" content=\"default\">\n<meta name=\"apple-mobile-web-app-title\" content=\"数学は世の中で\">\n<meta name=\"description\" content=\"数学が世の中でどのように使われるかを、微分から2次曲線・複素数まで全17単元で解説するアプリです。\">\n<link rel=\"icon\" href=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23F7F4EC'/%3E%3Cpath d='M5 25 Q16 23 27 7' fill='none' stroke='%23222' stroke-width='2.4' stroke-linecap='round'/%3E%3Cpath d='M8 20 L24 14' stroke='%23D94E41' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E\">\n<link rel=\"manifest\" href=\"../pwa/app14/manifest.webmanifest\">\n<link rel=\"apple-touch-icon\" href=\"../pwa/icons/app14-180.png\">\n<script defer src=\"../shared/pwa-install.js\"></script>",
    TITLE: '数学は世の中でどのように使われるか｜全17単元',
    EYEBROW: '数学は世の中でどのように使われるか',
    DEFAULT_TITLE: '単元を選ぶ',
    DEFAULT_SHORT: '',
    BACK_UNITS_LABEL: '← 単元を選ぶ',
    KEYHINT: 'Space/K：再生・一時停止　←→：5秒移動　J/L：10秒　F：全画面',
    TOP_EXTRA: "      <div id=\"topModeSeg\" class=\"mode-seg mode-seg--top\" role=\"group\" aria-label=\"難易度の切替\" hidden>\n        <button class=\"mode-seg__btn is-active\" type=\"button\" data-mode=\"standard\" aria-pressed=\"true\">標準版</button>\n        <button class=\"mode-seg__btn\" type=\"button\" data-mode=\"strict\" aria-pressed=\"false\">厳密版</button>\n      </div>",
    CANVAS_ARIA: '紙に描いた手描き風のアニメーション。車とスピードメーター、時間と距離のグラフ、放物線の接線、山の頂点、AIが傾きで下る谷、ロケットの姿勢を6つのシーンで表示します。',
    STAGE_EXTRA: "      <div id=\"stageGravity\" class=\"stage-gravity\" hidden>\n        <span id=\"gLabel\" class=\"stage-gravity__label\">重力（下向き）</span>\n        <input id=\"gRange\" type=\"range\" min=\"6\" max=\"12\" step=\"0.1\" value=\"8\" aria-labelledby=\"gLabel\">\n        <span id=\"gValue\" class=\"stage-gravity__value\">8.0</span>\n      </div>",
    STAGE_MODALS: "      <div id=\"glossaryModal\" class=\"glossary-modal\" hidden role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"glossaryTitle\">\n        <div class=\"glossary-card\">\n          <div class=\"glossary-card__head\">\n            <h3 id=\"glossaryTitle\" class=\"glossary-card__title\">世の中の24事例ミニ図鑑</h3>\n            <button id=\"closeGlossary\" class=\"math-memo__close\" type=\"button\">閉じる</button>\n          </div>\n          <div id=\"glossaryDetail\" class=\"glossary-detail\">気になる事例をタップすると、この数学がどう使われているか表示されます。</div>\n          <div id=\"glossaryGrid\" class=\"glossary-grid\"></div>\n        </div>\n      </div>",
    START_HEADING: '数学は世の中でどのように使われるか',
    START_SUB: "          <p>数学が世の中でどのように使われるかを解説するアプリです。微分から2次曲線・複素数まで、全17単元を収録しています。一部の単元では、直感と使い道の「標準版」と、数式までくわしい「厳密版」の2つの見方で学べます。</p>",
    START_INNER: "          <div class=\"unit-cards\">\n            <button class=\"unit-card\" type=\"button\" data-unit=\"diff\" data-pair=\"diff\" data-strict-sub=\"— 今の速さを切り取る\">\n              <span class=\"unit-card__icon\" aria-hidden=\"true\">\n                <svg viewBox=\"0 0 120 72\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n                  <path d=\"M8 62 C 34 62 44 52 58 34 C 72 16 92 10 112 10\"/>\n                  <path d=\"M26 66 L 92 20\"/>\n                  <circle cx=\"58\" cy=\"34\" r=\"3.4\" fill=\"currentColor\" stroke=\"none\"/>\n                </svg>\n              </span>\n              <span class=\"unit-card__text\">\n                <span class=\"unit-card__name\">微分</span>\n                <span class=\"unit-card__sub\">— 今の速さを切り取る</span>\n                <span class=\"unit-card__meta\">全6シーン・約6分</span>\n              </span>\n            </button>\n            <button class=\"unit-card\" type=\"button\" data-unit=\"integ\" data-pair=\"integ\" data-strict-sub=\"— 小さな変化を積み上げる\">\n              <span class=\"unit-card__icon\" aria-hidden=\"true\">\n                <svg viewBox=\"0 0 120 72\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n                  <path d=\"M8 62 C 34 62 44 52 58 34 C 72 16 92 10 112 10\"/>\n                  <path d=\"M8 62 H 112\" opacity=\".55\"/>\n                  <path d=\"M22 62 V 50 M 40 62 V 43 M 58 62 V 34 M 76 62 V 25\" opacity=\".8\"/>\n                </svg>\n              </span>\n              <span class=\"unit-card__text\">\n                <span class=\"unit-card__name\">積分</span>\n                <span class=\"unit-card__sub\">— 小さな変化を積み上げる</span>\n                <span class=\"unit-card__meta\">全6シーン・約5分</span>\n              </span>\n            </button>\n            <button class=\"unit-card\" type=\"button\" data-unit=\"quad\" data-pair=\"quad\" data-strict-sub=\"— 放物線とベストな場所\">\n              <span class=\"unit-card__icon\" aria-hidden=\"true\">\n                <svg viewBox=\"0 0 120 72\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n                  <path d=\"M10 62 C 34 22 86 22 110 62\"/>\n                  <path d=\"M8 64 H 112\" opacity=\".45\"/>\n                  <circle cx=\"60\" cy=\"32\" r=\"3.4\" fill=\"#D94E41\" stroke=\"none\"/>\n                </svg>\n              </span>\n              <span class=\"unit-card__text\">\n                <span class=\"unit-card__name\">二次関数</span>\n                <span class=\"unit-card__sub\">— 放物線とベストな場所</span>\n                <span class=\"unit-card__meta\">全6シーン・約5分</span>\n              </span>\n            </button>\n          </div>",
    END_UNITS_LABEL: '単元を選ぶ',
    END_ACTIONS_EXTRA: "            <button id=\"endAltMode\" class=\"btn btn--alt-mode\" type=\"button\" hidden></button>\n            <button id=\"openGlossary\" class=\"btn\" type=\"button\">24の事例を見る</button>",
    END_EXTRA: "          <div id=\"relatedBox\" class=\"related-box\" hidden>\n            <p class=\"related-box__label\">次に見るとつながるおすすめ単元</p>\n            <div id=\"relatedList\" class=\"related-box__list\"></div>\n          </div>",
    SCRIPT_INNER: '',
    CONTROLS_EXTRA: "    <button id=\"memoBtn\" class=\"ctrl ctrl--pill\" type=\"button\" aria-expanded=\"false\" hidden>公式メモ</button>\n    <button id=\"glossaryBtn\" class=\"ctrl ctrl--pill\" type=\"button\" hidden>24事例図鑑</button>",
    VOICE_CREDIT: '',
    PROMPT_AFTER_HEAD: "    <div id=\"missionBadge\" class=\"mission-badge\" hidden></div>",
    PROMPT_EXTRA: '',
    AFTER_PROMPT: "  <section id=\"mathMemo\" class=\"math-memo\" hidden aria-labelledby=\"mathMemoTitle\">\n    <div class=\"math-memo__head\">\n      <p id=\"mathMemoTitle\" class=\"math-memo__title\">高校数学メモ</p>\n      <button id=\"closeMathMemo\" class=\"math-memo__close\" type=\"button\">閉じる</button>\n    </div>\n    <p id=\"mathMemoEqs\" class=\"math-memo__eqs\"></p>\n    <p id=\"mathMemoBody\" class=\"math-memo__body\"></p>\n  </section>\n\n  <!-- 直接ドラッグに置き換えた x / 値段の値保持用（画面には出さない。\n       読み上げはキャンバス側の role=slider / aria-valuetext で伝える） -->\n  <div id=\"hiddenRanges\" hidden>\n    <label class=\"prompt__label\" id=\"xLabel\" for=\"xRange\">点の位置 x</label>\n    <input id=\"xRange\" type=\"range\" min=\"-1.6\" max=\"1.6\" step=\"0.05\" value=\"1\" hidden>\n    <label class=\"prompt__label\" id=\"pLabel\" for=\"pRange\">値段</label>\n    <input id=\"pRange\" type=\"range\" min=\"30\" max=\"100\" step=\"0.5\" value=\"40\" hidden>\n  </div>",
    MODALS: ''
  }
});
