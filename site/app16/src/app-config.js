/* ================================================================== */
/* app16（学問小話）固有の設定                                         */
/* 共有プレイヤー（site/shared/video-player）が参照する APP_CONFIG     */
/* ================================================================== */
  var C = {
    bg: '#0B1325',
    bgDeep: '#070D1A',
    surface: '#14223D',
    ink: '#F2EFE9',
    light: '#9AA9C4',
    gold: '#D9B464',
    cyan: '#67C3E0',
    crimson: '#DF6D6D',
    emerald: '#5CC6A0',
    amber: '#E8A855',
    violet: '#A78BFA',
    line: 'rgba(242,239,233,0.16)'
  };
  var FONT = '"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif';
  var TITLE_FONT = '"Shippori Mincho","Yu Mincho","Noto Serif JP",serif';
  var ENABLE_SUBTITLES = false;
  var FADE_MS = 220;
  var LOGICAL_W = 1280;
  var LOGICAL_H = 720;
  var FIELD_LABELS = {
    physics: '物理',
    philosophy: '哲学',
    ai: 'AI',
    anthropology: '人類学',
    social: '社会学'
  };
  var FIELD_COLORS = {
    physics: '#67C3E0',
    philosophy: '#D9B464',
    ai: '#5CC6A0',
    anthropology: '#E8A855',
    social: '#A78BFA'
  };

  var APP_CONFIG = {
    /* 音声 URL（Blob キャッシュのフォールバックにも使う） */
    audioUrl: function (id, audioMs) {
      return './audio/' + encodeURIComponent(id) + '.mp3?v=' + (audioMs || 0);
    },
    /* 選択画面の初期タイトル・キャンバス aria-label */
    defaultTitle: '学問小話',
    defaultShort: '',
    canvasAriaLabel: 'アカデミックなナレーション動画のアニメーション',
    /* 右下再生ボタンの表示モード（'always' | 'waiting-only'） */
    stagePlayMode: 'always',
    /* 脚本ビューを閉じたときに開く前の再生状態・位置へ戻す */
    restoreOnScriptClose: true,
    /* エラー時のログ接頭辞 */
    logTag: 'app16',
    /* 待機画面の背景描画（濃紺アカデミック） */
    drawIdleBackdrop: function (ctx, env) {
      var C0 = env.C, W = env.W, H = env.H;
      ctx.save();
      ctx.fillStyle = C0.bg;
      ctx.fillRect(0, 0, W, H);
      if (env.paperTex) {
        ctx.fillStyle = env.paperTex;
        ctx.fillRect(0, 0, W, H);
      }
      var cx = W / 2, cy = H / 2;
      ctx.strokeStyle = 'rgba(217,180,100,0.16)';
      ctx.lineWidth = 1.2;
      for (var i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, 120 + i * 46, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(103,195,224,0.12)';
      ctx.beginPath();
      ctx.moveTo(cx - 190, cy + 20);
      ctx.lineTo(cx + 190, cy + 20);
      ctx.stroke();
      ctx.restore();
    }
    /* フェーズ 2（app14 合流）用の任意フック（未指定なら既定動作）:
     *   voiceScaleOf(unitKey, ep),
     *   slotResolver(step, ctx),
     *   seekRebuilder(ctx),
     *   drawAdapter(ctx, snapshot)
     */
  };
