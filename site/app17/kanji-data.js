/* 漢字の成り立ち（app17）— データ集約エントリポイント
 * Node CommonJS では ./data/*.js を順に require して finalize() した結果を module.exports に返し、
 * ブラウザでは window.KanjiOriginCore.finalize() の結果を window.KANJI_ORIGIN_DATA に設定する。
 */
(function (root, factory) {
  'use strict';
  const data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.KANJI_ORIGIN_DATA = data;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  if (typeof module === 'object' && module.exports && typeof require === 'function') {
    require('./data/core.js');
    require('./data/primitives.js');
    require('./data/grade1-nature.js');
    require('./data/grade1-living.js');
    require('./data/grade1-numbers.js');
    require('./data/grade1-life.js');
    require('./data/grade2.js');
    require('./data/grade2-nature.js');
    require('./data/grade2-living.js');
    require('./data/grade2-body.js');
    require('./data/grade2-life.js');
    require('./data/grade2-motion.js');
    require('./data/grade2-state.js');
    require('./data/kvg-grade3.js');
    require('./data/grade3-nature.js');
    require('./data/grade3-body.js');
    require('./data/grade3-people.js');
    require('./data/grade3-life.js');
    require('./data/grade3-learn.js');
    require('./data/grade3-motion.js');
    require('./data/grade3-action.js');
    require('./data/grade3-state.js');
    require('./data/kvg-grade4.js');
    require('./data/grade4-1.js');
    require('./data/grade4-2.js');
    require('./data/grade4-3.js');
    require('./data/grade4-4.js');
    require('./data/grade4-5.js');
    require('./data/grade4-6.js');
    require('./data/grade4-7.js');
    require('./data/grade4-8.js');
    require('./data/kvg-grade5.js');
    require('./data/grade5-1.js');
    require('./data/grade5-2.js');
    require('./data/grade5-3.js');
    require('./data/grade5-4.js');
    require('./data/grade5-5.js');
    require('./data/grade5-6.js');
    require('./data/grade5-7.js');
    require('./data/grade5-8.js');
    require('./data/kvg-grade6.js');
    require('./data/grade6-1.js');
    require('./data/grade6-2.js');
    require('./data/grade6-3.js');
    require('./data/grade6-4.js');
    require('./data/grade6-5.js');
    require('./data/grade6-6.js');
    require('./data/grade6-7.js');
    require('./data/grade6-8.js');
    return require('./data/core.js').finalize();
  }

  return window.KanjiOriginCore.finalize();
});
