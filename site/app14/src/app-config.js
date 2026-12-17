/* ================================================================== */
/* app14（数学は世の中でどのように使われるか）固有の設定                  */
/* 共有プレイヤー基盤（site/shared/video-player）が参照する APP_CONFIG    */
/* ================================================================== */
  var C = {
    bg: '#F7F4EC', cream: '#F7F4EC', paper: '#EFECE2', ink: '#222222',
    light: '#8C8980', verm: '#D94E41', indigo: '#2B5B84'
  };
  var FONT = '"Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic","Noto Sans JP",system-ui,sans-serif';
  var TITLE_FONT = FONT;
  var MATH_FONT = '"Times New Roman","KaTeX_Main",serif';
  var ENABLE_SUBTITLES = false;
  var FADE_MS = 220;
  var LOGICAL_W = 1280;
  var LOGICAL_H = 720;
  var FIELD_LABELS = { math: '数学' };
  var FIELD_COLORS = { math: '#D94E41' };
  var MALE_VOICE_UNITS = {
    integ: 1, trig: 1, seq: 1, napier: 1, prob: 1, num: 1, geom: 1, vec: 1, matnet: 1,
    integ_std: 1, trig_std: 1, seq_std: 1, napier_std: 1, prob_std: 1,
    num_std: 1, geom_std: 1, vec_std: 1, matnet_std: 1
  };
  var FORMULA_PAUSE =  {
    'q3-expand': 2200, 's1-triangle-2': 1600, 'pr3-bayes': 1800,
    'lm1-geometric': 1600, 'mn2-det': 1600, 'nm4-rsa': 1600,
    'lg5-demorgan': 1600, 'cx2-mul': 1600
  };

  var APP_CONFIG = {
    audioUrl: function (id, audioMs) {
      return './audio/nemo/' + id + '.mp3?v=' + (audioMs || 0);
    },
    defaultTitle: '単元を選ぶ',
    defaultShort: '',
    canvasAriaLabel: '紙に描いた手描き風のアニメーション。車とスピードメーター、時間と距離のグラフ、放物線の接線、山の頂点、AIが傾きで下る谷、ロケットの姿勢を6つのシーンで表示します。',
    stagePlayMode: 'waiting-only',
    restoreOnScriptClose: true,
    fsWaitingPrompt: true,
    logTag: 'app14',
    voiceScaleOf: function (unitKey) {
      return MALE_VOICE_UNITS[unitKey] ? 1.1 : 1.0;
    },
    slotResolver: function (st, ctx) {
      if (!st) return 0;
      var vs = (ctx && ctx.voiceScale) || 1;
      var audioMs = (ctx && ctx.audioMs) || 0;
      var isEnd = !!(ctx && ctx.isSceneEnd);
      var dur = (typeof st.dur === 'number' && st.dur > 0) ? st.dur : 0;
      if (!audioMs) {
        var slotNoAudio = dur * vs + (isEnd ? 400 : 0);
        if (st.minSlot && slotNoAudio < st.minSlot) slotNoAudio = st.minSlot;
        return slotNoAudio;
      }
      var padReal = st.interactive ? 360 : (isEnd ? 1750 : 1050);
      if (!st.interactive && FORMULA_PAUSE[st.id] && FORMULA_PAUSE[st.id] > padReal) {
        padReal = FORMULA_PAUSE[st.id];
      }
      var audioSlot = (st.voiceAt || 0) * 1000 + audioMs * vs + padReal;
      var slot = st.interactive ? audioSlot : Math.max(dur * vs, audioSlot);
      if (st.minSlot && slot < st.minSlot) slot = st.minSlot;
      return slot;
    },
    makePaper: function () {
      if (typeof makePaper14Pattern === 'function') return makePaper14Pattern();
      return null;
    },
    seekRebuilder: function (ctx) {
      if (typeof app14SeekRebuilder === 'function') app14SeekRebuilder(ctx);
    },
    drawAdapter: function (targetCtx, snapshot, env) {
      if (typeof app14DrawAdapter === 'function') app14DrawAdapter(targetCtx, snapshot, env);
    },
    beforeXfadeCapture: function (info) {
      if (typeof app14XfadeProbe === 'function') return app14XfadeProbe(info);
      return true;
    },
    isModalOpen: function () {
      return (typeof app14IsModalOpen === 'function') ? app14IsModalOpen() : false;
    },
    onRenderScriptExtra: function (scriptViewEl, info) {
      if (typeof app14RenderScriptExtra === 'function') app14RenderScriptExtra(scriptViewEl, info);
    }
  };
