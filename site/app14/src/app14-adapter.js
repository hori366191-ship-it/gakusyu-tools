/* ================================================================== */
/* app14 アダプター（標準版/厳密版 2モード・外部単元登録・状態復元・     */
/*   プロンプト橋渡し・脚本内図鑑）。共有プレイヤー基盤の APP_CONFIG と  */
/*   ENH を通じて単一のプレイヤーコードに接続する。                      */
/* ================================================================== */

/* 既存 S オブジェクトに app14 の描画状態を追加する（共有コアの S を使い続ける） */
  Object.assign(S, {
    now: 0,
    carA: 1, carAT: 1, graphA: 0, graphAT: 0, parA: 0, parAT: 0,
    driveT: 0, revealT: 0, needleV: 0,
    secA: 0, secAT: 0, limitA: 0, limitAT: 0,
    pA: 0, pAT: 0, qA: 0, qAT: 0, qT: 30,
    meterA: 0, meterAT: 0, meterQ: 0, meterQT: 0,
    parReveal: 0, tanA: 0, tanAT: 0, slopeA: 0, slopeAT: 0,
    /* 平均の速さの理由（直角三角形・式カード） */
    triA: 0, triAT: 0, cardA: 0, cardAT: 0,
    triBase: 0, triHeight: 0, baseLab: 0, heightLab: 0, triLeg: 0, cardMs: 0,
    x: 1, zoom: 1, zoomT: 1, cx: 0.2, cy: 2, cxT: 0.2, cyT: 2,
    /* Scene 3：ジャンプと速さ（重力で形が変わる） */
    s3A: 0, s3AT: 0, s3Par: 0, s3Spd: 0, s3Apex: 0, s3Dots: 0,
    s3Ph: 0, s3G: 8,
    /* Scene 4：値段と利益（山の頂点＝いちばん良い答え） */
    s4A: 0, s4AT: 0, s4Curve: 0, s4Ends: 0, s4Apex: 0, s4Here: 0,
    s4Tan: 0, s4Info: 0, s4X: 40,
    /* Scene 5：AIの谷（傾きで下る）とロケットの姿勢 */
    s5A: 0, s5AT: 0, s5V: 0, s5VT: 0, s5R: 0, s5RT: 0,
    s5Walk: 0, s5Th: 0, s5Om: 0, s5Jet: 0, s5Note: 0,
    /* Scene 6：変化から未来を読む（6つの点と接線） */
    s6A: 0, s6AT: 0, s6Dot: [0, 0, 0, 0, 0, 0], s6Cur: -1, s6Tan: 0,
    /* Scene 6 後半：5つの型（カード）と24の事例グリッド */
    s6BaseA: 1, s6KindsA: 0, s6GridA: 0,
    s6TypeOn: [0, 0, 0, 0, 0], s6TypeLit: [1, 1, 1, 1, 1],
    s6Ex: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    s6ExLit: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    /* 積分：シーン別アルファ（仮描画。本描画は次フェーズで差し替える） */
    iScene: 0, iPh: 0,
    i1A: 0, i1AT: 0, i2A: 0, i2AT: 0, i3A: 0, i3AT: 0,
    i4A: 0, i4AT: 0, i5A: 0, i5AT: 0, i6A: 0, i6AT: 0,
    /* 積分 Scene 1（本描画）：ステップ内の見え方を決める値 */
    i1Step: 0, i1T: 0, i1Reveal: 0, i1Strips: 0, i1Sum: 0,
    i1N: 4, i1NPrev: 4, i1FineA: 1, i1FineAT: 1, i1Rev: 0, i1Ms: 0,
    /* 積分 Scene 2（本描画）：短冊の本数・曲線・隙間・仕上げの度合い */
    i2Step: 0, i2Ms: 0, i2Reveal: 1, i2StripA: 0, i2GapA: 0,
    i2N: 4, i2NPrev: 4, i2NFade: 1, i2FrameA: 0, i2CloseA: 0, i2FormA: 0,
    i2NumA: 0, i2UserN: 8,
    /* 積分 Scene 3（本描画）：輪切りの枚数・積み上げ・3Dプリンター */
    i3Step: 0, i3Ms: 0, i3Reveal: 0, i3DimA: 0, i3Sweep: 0, i3Pull: 0,
    i3NoteA: 0, i3Stack: 0, i3Print: 0, i3Nozz: 0, i3NumA: 0,
    i3N: 0, i3Sum: 0, i3UserN: 8,
    /* 積分 Scene 4（本描画）：分布・境界・塗り */
    i4Step: 0, i4Ms: 0, i4Bars: 0, i4CurveA: 0, i4WholeA: 0, i4WholePulse: 0,
    i4LineA: 0, i4HatchA: 0, i4NumA: 0, i4X: 60, i4UserX: 60,
    /* 積分 Scene 5（本描画）：CGの光の積み上げと宇宙船の2段階積分 */
    i5Step: 0, i5Ms: 0, i5Arrows: 0,
    i5ArrowP: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    i5Light: 0, i5SumL: 0, i5RoomA: 0, i5NoteA: 0, i5BarA: 0,
    i5CGa: 0, i5SpaceA: 0, i5Acc: 0, i5T: 0, i5T1: 0, i5T2: 0, i5ShipA: 0,
    /* 積分 Scene 6（本描画）：6つの場面・5つの型・24の事例・2つのレンズ */
    i6Step: 0, i6Ms: 0, i6BaseA: 1, i6KindsA: 0, i6GridA: 0, i6CloseA: 0,
    i6TypeOn: [0, 0, 0, 0, 0], i6TypeLit: [1, 1, 1, 1, 1],
    i6Ex: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    i6ExLit: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    i6Dot: [0, 0, 0, 0, 0, 0], i6Cur: -1,
    i6TanA: 0, i6AreaA: 0, i6Pulse: 0,
    /* 二次関数：シーン別アルファ（Scene 3〜6 は仮描画。次ラウンドで差し替える） */
    q1A: 0, q1AT: 0, q2A: 0, q2AT: 0, q3A: 0, q3AT: 0,
    q4A: 0, q4AT: 0, q5A: 0, q5AT: 0, q6A: 0, q6AT: 0,
    /* 二次関数 Scene 1（本描画）：投射の時刻・軌跡の描き込み・矢印・頂点 */
    q1Step: 0, q1Ms: 0, q1T: 0, q1Reveal: 0,
    q1Arrows: 0, q1Axis: 0, q1Apex: 0,
    q1Bar1: 0, q1Bar2: 0, q1Note: 0,
    /* 二次関数 Scene 2（本描画）：基準の放物線・開き具合・頂点・体験の a */
    q2Step: 0, q2Ms: 0, q2Reveal: 0,
    q2Coef: 2, q2VertP: 0, q2VertQ: 0,
    q2UserA: -0.18,
    /* 二次関数 Scene 3（本描画）：柵と花壇・面積グラフ・アーチ橋 */
    q3Step: 0, q3Ms: 0, q3FenceX: 5, q3PlanA: 0, q3DimA: 0, q3AreaA: 0,
    q3Curve: 0, q3ApexA: 0, q3MaxA: 0, q3ArchA: 0, q3BridgeA: 0, q3LoadA: 0,
    q3HatchA: 1, q3UserX: 5,
    /* 二次関数 Scene 4（本描画）：放物面の断面・平行光線・焦点・ビーム */
    q4Step: 0, q4Ms: 0, q4DishA: 1, q4ParA: 0, q4FocusA: 0, q4RayA: 0,
    q4RayP: [0, 0, 0, 0, 0], q4GuideA: 0, q4NoteA: 0, q4BulbA: 0, q4BeamA: 0,
    q4UserX: 1.2,
    /* 二次関数 Scene 5（本描画）：弾道の予測と最小二乗 */
    q5Step: 0, q5Ms: 0, q5R: [0, 0, 0], q5LblA: 0, q5ScatterA: 0,
    q5LineK: 1, q5SqA: 0, q5ECurveA: 0, q5BestA: 0, q5KNow: 1.25,
    q5OutA: 0, q5PullA: 0, q5NoteA: 0,
    /* 二次関数 Scene 6（汎用エンジン drawScene6Generic）：単元ごとに1つ。
       recap 6円 / 5つの型カード / 24事例グリッド / 結び の見え方をここに持つ */
    q6: {
      step: 0, ms: 0,
      dot: [0, 0, 0, 0, 0, 0], cur: -1,
      typeOn: [0, 0, 0, 0, 0], typeLit: [1, 1, 1, 1, 1],
      ex: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      exLit: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      baseA: 1, kindsA: 0, gridA: 0, closeA: 0, tan: 0
    }
  });

  var AUDIO_MS = {
    's1-drive': 5304, 's1-stop': 5064, 's1-go': 3768, 's1-record': 9408,
    's1-graph-go': 7128, 's1-point': 13104, 's1-secant': 15648,
    's1-triangle-1': 12600, 's1-triangle-2': 11160, 's1-shrink': 10296,
    's1-limit': 9408, 's1-meaning': 11928,
    's2-intro': 9168, 's2-zoom': 5472, 's2-tangent': 5088, 's2-slope': 11760,
    's2-pull': 3264, 's2-drag': 6672, 's2-close': 6504,
    /* Scene 3 */
    's3-intro': 6072, 's3-velocity': 14808, 's3-compare': 15504, 's3-play': 6168,
    /* Scene 4〜6（ステップ未登録。音声のみ先に実測長を登録） */
    's4-intro': 10440, 's4-hill': 8832, 's4-slope': 7488, 's4-play': 4968,
    's5-ai': 13848, 's5-ai2': 15528, 's5-ai3': 9024, 's5-rocket': 20040,
    's6-recap': 12480, 's6-kinds-1': 17688, 's6-kinds-2': 17880,
    's6-many': 38568, 's6-close': 14160,
    /* 二次関数編（全27ステップ） */
    'q1-throw': 6288, 'q1-gravity': 10728, 'q1-parabola': 7824, 'q1-brake': 17376, 'q1-rain': 14160,
    'q2-base': 7872, 'q2-coeff': 8784, 'q2-vertex': 11184, 'q2-play': 5208,
    'q3-fence': 17088, 'q3-expand': 22560, 'q3-graph': 10008, 'q3-play': 7344, 'q3-arch': 19488,
    'q4-dish': 7368, 'q4-reflect': 17688, 'q4-play': 7992, 'q4-light': 10128,
    'q5-sport': 8208, 'q5-fit1': 22464, 'q5-fit2': 16368, 'q5-residual': 15336,
    'q6-recap': 12360, 'q6-kinds-1': 16800, 'q6-kinds-2': 10608,
    'q6-many': 44664, 'q6-close': 9624,
    /* 積分編（全27ステップ） */
    'i1-const': 18840, 'i1-accel': 8112, 'i1-strips': 11640, 'i1-fine': 9744,
    'i1-reverse': 9888, 'i2-intro': 10584, 'i2-rough': 8040, 'i2-refine': 9408,
    'i2-play': 7056, 'i2-close': 6816, 'i3-intro': 8232, 'i3-slice': 13032,
    'i3-3dp': 9144, 'i3-play': 8088, 'i4-intro': 9168, 'i4-area': 21600,
    'i4-use': 17640, 'i4-play': 7008, 'i5-cg1': 19320, 'i5-cg2': 10968,
    'i5-space1': 20400, 'i5-space2': 13176, 'i6-recap': 14664, 'i6-kinds-1': 16848,
    'i6-kinds-2': 20448, 'i6-many': 46296, 'i6-close': 11328
  };
  var FORMULA_PAUSE_IDS = {
    'q3-expand': 2200, 's1-triangle-2': 1600, 'pr3-bayes': 1800,
    'lm1-geometric': 1600, 'mn2-det': 1600, 'nm4-rsa': 1600,
    'lg5-demorgan': 1600, 'cx2-mul': 1600
  };
  /* ---- 単元レジストリ（内蔵3単元） ---- */
  var UNITS = {
    diff: {
      key: 'diff',
      steps: STEPS_DIFF,
      title: '微分 — 今の速さを切り取る',
      short: '微分',
      sceneTitles: DIFF_SCENE_TITLES,
      total: 6,
      endTitle: '傾きを読めば、ほんの少し先が見える',
      endText: '速さも、接線も、山の頂点も、AIの谷も、ロケットの姿勢も。その瞬間の傾きを読み取るのが微分。今の変化から、少し先の未来が見えてきます。',
      canvasLabel: '紙に描いた手描き風のアニメーション。車とスピードメーター、時間と距離のグラフ、放物線の接線、山の頂点、AIが傾きで下る谷、ロケットの姿勢を6つのシーンで表示します。'
    },
    integ: {
      key: 'integ',
      steps: STEPS_INTEG,
      title: '積分 — 小さな変化を積み上げる',
      short: '積分',
      sceneTitles: {
        1: '同じ走行から、進んだ距離を読む',
        2: '細かく切るほど、形が見える',
        3: '輪切りを積んで、立体をつくる',
        4: 'データから「上位何％」を測る',
        5: 'CGのリアルな光と、宇宙船の位置',
        6: '積み上げて、全体をつくる'
      },
      total: 6,
      endTitle: '積み上げれば、全体の姿が見えてくる',
      endText: '進んだ距離も、曲線の下の面積も、輪切りの器も、データの割合も、CGの光も、宇宙船の現在地も。小さなかけらを足し合わせれば、全体の姿が見えてきます。',
      canvasLabel: '紙に描いた手描き風のアニメーション。進んだ距離、曲線の下の面積、輪切りの立体、データの割合、CGの光、宇宙船の位置を6つのシーンで表示します。'
    },
    quad: {
      key: 'quad',
      steps: STEPS_QUAD,
      title: '二次関数 — 放物線とベストな場所',
      short: '二次関数',
      sceneTitles: {
        1: '落ちるモノが描くカーブ',
        2: '式を動かして、形をつかむ',
        3: '限られた材料で最大をつくる',
        4: '光と電波を一点に集める',
        5: '軌道の予測と、データの当てはめ',
        6: '放物線がつなぐ世界'
      },
      total: 6,
      endTitle: '2乗のカーブが、軌道とベストな場所を教える',
      endText: 'ボールの弧も、車の止まる距離も、最大の面積も、パラボラの焦点も、データの当てはめも。2乗が生む放物線を読めば、動きと一番いい場所が見えてきます。',
      canvasLabel: '紙に描いた手描き風のアニメーション。ボールの放物線、縦に落ちる距離の増え方、式と開き具合、リングを通すシュート、面積の最大、パラボラの焦点を6つのシーンで表示します。'
    }
  };

  /* ---- 標準版 / 厳密版 の2モード管理 ---- */
  var COURSE_MODE = 'standard';
  var UNIFIED_STD_UNITS = {
    diff: true, integ: true, quad: true, trig: true, explog: true, seq: true,
    prob: true, stat: true, num: true, logic: true, geom: true, vec: true, conic: true,
    complex: true, matnet: true
  };
  var DUAL_COMPLETED_UNITS = { limit: true, napier: true };
  var UNIT_PAIRS = {
    diff: { standard: 'diff_std', strict: 'diff' },
    integ: { standard: 'integ_std', strict: 'integ' },
    quad: { standard: 'quad_std', strict: 'quad' },
    trig: { standard: 'trig_std', strict: 'trig' },
    explog: { standard: 'explog_std', strict: 'explog' },
    seq: { standard: 'seq_std', strict: 'seq' },
    limit: { standard: 'limit_std', strict: 'limit' },
    napier: { standard: 'napier_std', strict: 'napier' },
    prob: { standard: 'prob_std', strict: 'prob' },
    stat: { standard: 'stat_std', strict: 'stat' },
    num: { standard: 'num_std', strict: 'num' },
    logic: { standard: 'logic_std', strict: 'logic' },
    geom: { standard: 'geom_std', strict: 'geom' },
    vec: { standard: 'vec_std', strict: 'vec' },
    conic: { standard: 'conic_std', strict: 'conic' },
    complex: { standard: 'complex_std', strict: 'complex' },
    matnet: { standard: 'matnet_std', strict: 'matnet' }
  };
  var CARD_MODE_TEXT = {
    diff: {
      standard: { name: '微分', sub: '— その瞬間の変化の勢い' },
      strict: { name: '微分', sub: '— 今の速さを切り取る' }
    },
    complex: {
      standard: { name: '複素数', sub: '— 伸び縮みと回転のかけ算' },
      strict: { name: '複素数', sub: '— 回転を「かけ算」にする数' }
    }
  };

  /* ---- 拡張単元の登録領域・状態 ---- */
  var EXT_UNITS = [];
  var EXT_MATH_NOTES = {};
  var EXT_MISSION_GOALS = {};
  var EXT_CARDS = [];
  var UNIT_FRAME = { diff: drawDiffFrame, integ: drawIntegFrame, quad: drawQuadFrame };
  var UNIT_STEP_RESET = { diff: resetStepDiff, integ: resetStepInteg, quad: resetStepQuad };
  var topModeSeg = document.getElementById('topModeSeg');
  var endAltModeBtn = document.getElementById('endAltMode');

  function app14OnSetMode(m) {
    if (topModeSeg) {
      var modeActive = (m === 'playing' || m === 'paused' || m === 'waiting');
      var inScript = (typeof isScriptView === 'function' && isScriptView());
      topModeSeg.hidden = !((modeActive || inScript) && hasBothModes(pairKeyOf(UNIT)));
    }
    if (canvas && canvas.classList) {
      canvas.classList.toggle('tappable', m === 'playing' || m === 'paused');
      var pk = (typeof promptKind === 'function') ? promptKind() : null;
      var entry = pk ? PROMPTS[pk] : null;
      canvas.classList.toggle('draggable', m === 'waiting' && !!(entry && entry.drag));
    }
  }
  function app14OnReturnToUnits() {
    COURSE_MODE = 'standard';
    syncCourseModeUI();
    if (topModeSeg) topModeSeg.hidden = true;
    updateEndAltModeBtn();
    if (unitTitleBox && unitTitleBox.classList) unitTitleBox.classList.remove('is-short');
  }
  function app14OnFinish() {
    updateEndAltModeBtn();
  }
  var app14SmoothPending = 0;
  function app14OnFrame(dt) {
    if (typeof isScriptView === 'function' && isScriptView()) return;
    if (mode === 'playing' || mode === 'waiting') app14SmoothPending += dt;
  }
  function app14ApplyPendingSmooth() {
    if (app14SmoothPending > 0) {
      var d = app14SmoothPending;
      app14SmoothPending = 0;
      smoothAll(d);
    }
  }
  function app14SeekRebuilder(ctx) {
    app14SmoothPending = 0;
    applyStateAt(ctx.idx, ctx.elapsed);
  }

  /* ---- カード・モードUI ---- */
  function pairKeyOf(unitKey) {
    if (!unitKey) return null;
    if (UNIT_PAIRS[unitKey]) return unitKey;
    for (var p in UNIT_PAIRS) {
      if (!Object.prototype.hasOwnProperty.call(UNIT_PAIRS, p)) continue;
      if (UNIT_PAIRS[p].standard === unitKey || UNIT_PAIRS[p].strict === unitKey) return p;
    }
    return null;
  }
  function resolveUnitForMode(pairKey, mode) {
    var pair = UNIT_PAIRS[pairKey];
    if (!pair) return pairKey;
    if (UNIFIED_STD_UNITS && UNIFIED_STD_UNITS[pairKey]) {
      if (UNITS[pair.standard]) return pair.standard;
      if (UNITS[pair.strict]) return pair.strict;
      return pair.standard;
    }
    var want = (mode === 'strict') ? pair.strict : pair.standard;
    var alt = (mode === 'strict') ? pair.standard : pair.strict;
    if (UNITS[want]) return want;
    if (UNITS[alt]) return alt;
    return want;
  }
  function hasBothModes(pairKey) {
    var pair = UNIT_PAIRS[pairKey];
    if (!pair) return false;
    if (UNIFIED_STD_UNITS && UNIFIED_STD_UNITS[pairKey]) return false;
    return !!(UNITS[pair.standard] && UNITS[pair.strict]);
  }
  function unitCardMeta(u) {
    if (!u) return '';
    var ms = 0;
    for (var i = 0; i < u.steps.length; i++) {
      var st = u.steps[i];
      if (!st) continue;
      var audioLen = (AUDIO_MS && AUDIO_MS[st.id]) || 0;
      var slot;
      if (audioLen) {
        /* 音声あり: 実測尺 + 頭出し(voiceAt) + 余白 と dur の大きい方 */
        var audioSlot = (st.voiceAt || 0) * 1000 + audioLen + 260;
        /* 体験ステップは音声終了後すぐ（pad 後）にスライダーを出すため、仮尺 st.dur で引き延ばさない */
        slot = st.interactive ? audioSlot : Math.max(st.dur || 0, audioSlot);
      } else {
        /* 音声未登録: 設計尺 + 小さな余白で概算（破綻させない） */
        slot = (st.dur || 0) + 400;
      }
      if (st.minSlot && slot < st.minSlot) slot = st.minSlot;
      ms += slot;
    }
    var min = Math.max(1, Math.round(ms / 60000));
    return '全' + u.total + 'シーン・約' + min + '分';
  }
  function ensureBadgeHost(card) {
    var host = card.querySelector('.unit-card__badges');
    if (host) return host;
    host = document.createElement('span');
    host.className = 'unit-card__badges';
    /* 旧実装が直接付けたバッジが残っていたら取り除く */
    for (var si = card.children.length - 1; si >= 0; si--) {
      var child = card.children[si];
      if (child.className && child.className.split(' ').indexOf('unit-card__badge') >= 0) {
        card.removeChild(child);
      }
    }
    card.appendChild(host);
    return host;
  }
  function setBadge(host, cls, text, show) {
    var el = host.querySelector('.unit-card__badge.' + cls);
    if (!show) {
      if (el && el.parentNode) el.parentNode.removeChild(el);
      return;
    }
    if (!el) {
      el = document.createElement('span');
      el.className = 'unit-card__badge ' + cls;
    }
    /* 既存要素でも末尾へ移し、呼び出し順どおり（左: 元バッジ、右: 修正予定）に並べる */
    host.appendChild(el);
    if (el.textContent !== text) el.textContent = text;
  }
  function syncCourseModeUI() {
    var segs = [topModeSeg];
    for (var si = 0; si < segs.length; si++) {
      var seg = segs[si];
      if (!seg) continue;
      var btns = seg.querySelectorAll('.mode-seg__btn');
      for (var bi = 0; bi < btns.length; bi++) {
        var on = btns[bi].getAttribute('data-mode') === COURSE_MODE;
        btns[bi].classList.toggle('is-active', on);
        btns[bi].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    var cards = document.querySelectorAll('.unit-card[data-pair]');
    for (var ci = 0; ci < cards.length; ci++) {
      var card = cards[ci];
      var pair = card.getAttribute('data-pair');
      var key = resolveUnitForMode(pair, COURSE_MODE);
      var u = UNITS[key];
      card.setAttribute('data-unit', key);
      /* 実際に開く単元（key）が標準版か厳密版かで副題を決める。
         標準版が未登録でも COURSE_MODE が standard のままだと厳密版の
         副題と食い違うため、解決後の key から実効モードを出す。 */
      var effMode = (UNIT_PAIRS[pair] && key === UNIT_PAIRS[pair].standard) ? 'standard' : 'strict';
      var txt = CARD_MODE_TEXT[pair] && CARD_MODE_TEXT[pair][effMode];
      var nameEl = card.querySelector('.unit-card__name');
      var subEl = card.querySelector('.unit-card__sub');
      var metaEl = card.querySelector('.unit-card__meta');
      /* 厳密版の副題を初回に保持する（静的カードはHTML初期値が厳密版） */
      if (subEl && card.dataset.strictSub == null) {
        card.dataset.strictSub = subEl.textContent || '';
      }
      if (txt) {
        if (nameEl) nameEl.textContent = txt.name;
        if (subEl) subEl.textContent = txt.sub;
      } else if (subEl) {
        /* 標準版は UNITS[key].sub、厳密版は保持した strictSub を使う */
        var sub = '';
        if (effMode === 'standard' && u && u.sub) {
          sub = u.sub;
        } else {
          sub = card.dataset.strictSub || '';
        }
        if (sub) {
          /* 副題の先頭は「— 」に統一（二重付与しない） */
          if (sub.indexOf('—') !== 0) sub = '— ' + sub;
          subEl.textContent = sub;
        }
      }
      if (metaEl) metaEl.textContent = unitCardMeta(u);

      var badgesEl = ensureBadgeHost(card);
      var unified = !!(UNIFIED_STD_UNITS && UNIFIED_STD_UNITS[pair]);
      var dual = hasBothModes(pair);
      var dualDone = !!(DUAL_COMPLETED_UNITS && DUAL_COMPLETED_UNITS[pair]);
      var planned = !unified && !dualDone;
      /* 決定版（UNIFIED_STD_UNITS）は「決定版」のみ、刷新済みの両モード単元（極限・e）は「標準・厳密」のみ。
         修正予定の単元は元バッジ（標準・厳密／厳密のみ）と「修正予定」の2つを並べる */
      setBadge(badgesEl, 'is-definitive', '決定版', unified);
      setBadge(badgesEl, 'is-dual', '標準・厳密', !unified && dual);
      setBadge(badgesEl, 'is-strict-only', '厳密のみ', !unified && !dual);
      setBadge(badgesEl, 'is-planned', '修正予定', planned);
    }
  }
  function setCourseMode(nextMode) {
    var next = (nextMode === 'strict') ? 'strict' : 'standard';
    var changed = next !== COURSE_MODE;
    COURSE_MODE = next;
    /* 脚本モード中は再生を始めず、対応モードの単元の脚本＋24事例へ即座に描き直す */
    if (typeof isScriptView === 'function' && isScriptView()) {
      syncCourseModeUI();
      if (topModeSeg) topModeSeg.hidden = !hasBothModes(pairKeyOf(UNIT));
      if (!changed) return;
      var pkS = pairKeyOf(UNIT);
      if (!pkS) return;
      var nextKeyS = resolveUnitForMode(pkS, COURSE_MODE);
      if (nextKeyS && nextKeyS !== UNIT && typeof app14LoadUnitForScript === 'function') app14LoadUnitForScript(nextKeyS);
      return;
    }
    var active = (mode === 'playing' || mode === 'paused' || mode === 'waiting');
    syncCourseModeUI();
    if (!changed || !active) return;
    var pk = pairKeyOf(UNIT);
    if (!pk) return;
    var nextKey = resolveUnitForMode(pk, COURSE_MODE);
    if (nextKey && nextKey !== UNIT) selectUnit(nextKey, true);
  }
  function updateEndAltModeBtn() {
    if (!endAltModeBtn) return;
    var pk = pairKeyOf(UNIT);
    if (!pk || !hasBothModes(pk)) {
      endAltModeBtn.hidden = true;
      endAltModeBtn.dataset.targetKey = '';
      return;
    }
    if (UNIT === UNIT_PAIRS[pk].standard) {
      endAltModeBtn.dataset.targetKey = UNIT_PAIRS[pk].strict;
      endAltModeBtn.textContent = '厳密版を見る（数式までくわしく）';
      endAltModeBtn.hidden = false;
    } else if (UNIT === UNIT_PAIRS[pk].strict) {
      endAltModeBtn.dataset.targetKey = UNIT_PAIRS[pk].standard;
      endAltModeBtn.textContent = '標準版を見る（直感と使い道）';
      endAltModeBtn.hidden = false;
    } else {
      endAltModeBtn.hidden = true;
      endAltModeBtn.dataset.targetKey = '';
    }
  }
  function syncUnitCards() {
    var n = document.querySelectorAll('.unit-card').length;
    if (unitCardsEl && unitCardsEl.classList) unitCardsEl.classList.toggle('is-many', n >= 7);
  }
  function addExternalUnitCard(unit, key) {
    if (unit.hiddenCard === true) {
      /* カードは作らないが、標準版/厳密版の表示（副題・実尺）は最新化する */
      syncCourseModeUI();
      return;
    }
    var host = document.querySelector('.unit-cards');
    if (!host || !document.createElement) return;
    var pair = pairKeyOf(key) || key;
    if (host.querySelector('.unit-card[data-pair="' + pair + '"]')) {
      /* すでにペアのカードがある（例：complex_std と complex）→ 表示だけ更新 */
      syncCourseModeUI();
      return;
    }
    var btn = document.createElement('button');
    btn.className = 'unit-card';
    btn.type = 'button';
    btn.setAttribute('data-unit', key);
    btn.setAttribute('data-pair', pair);

    /* 厳密版の副題を保持しておく（標準版へ切り替えたときに戻せるようにする） */
    var strictKey = (UNIT_PAIRS[pair] && UNIT_PAIRS[pair].strict) || key;
    var strictUnit = UNITS[strictKey] || unit;
    var strictSub = strictUnit.sub || '';
    if (!strictSub && strictUnit.title && strictUnit.title.indexOf('—') >= 0) {
      strictSub = strictUnit.title.slice(strictUnit.title.indexOf('—')).trim();
    }
    if (strictSub && strictSub.indexOf('—') !== 0) strictSub = '— ' + strictSub;
    btn.dataset.strictSub = strictSub;

    var icon = document.createElement('span');
    icon.className = 'unit-card__icon';
    icon.setAttribute('aria-hidden', 'true');
    if (unit.cardSvg) icon.innerHTML = unit.cardSvg;
    btn.appendChild(icon);

    var text = document.createElement('span');
    text.className = 'unit-card__text';
    var nameEl = document.createElement('span');
    nameEl.className = 'unit-card__name';
    nameEl.textContent = unit.short || unit.title || key;
    text.appendChild(nameEl);
    var subText = unit.sub || '';
    if (!subText && unit.title && unit.title.indexOf('—') >= 0) {
      subText = unit.title.slice(unit.title.indexOf('—')).trim();
    }
    if (subText) {
      /* 全17単元の副題フォーマットを「— 〇〇」に統一する */
      if (subText.indexOf('—') !== 0) subText = '— ' + subText;
      var subEl = document.createElement('span');
      subEl.className = 'unit-card__sub';
      subEl.textContent = subText;
      text.appendChild(subEl);
    }
    if (unit.cardMeta) {
      var metaEl = document.createElement('span');
      metaEl.className = 'unit-card__meta';
      metaEl.textContent = unit.cardMeta;
      text.appendChild(metaEl);
    }
    /* バッジは syncCourseModeUI が単元種別に応じて付け外しする */
    btn.appendChild(text);


    var order = (typeof unit.order === 'number') ? unit.order : EXT_CARDS.length;
    EXT_CARDS.push({ order: order, el: btn });
    /* 挿入位置は order 昇順（既存3枚の後ろに並べる） */
    EXT_CARDS.sort(function (a, b) { return a.order - b.order; });
    for (var ci = 0; ci < EXT_CARDS.length; ci++) host.appendChild(EXT_CARDS[ci].el);

    syncUnitCards();
    syncCourseModeUI();
  }

  /* ---- 状態リセット・決定論シーク復元 ---- */
  function resetStepDiff(st) {
    /* 二次関数の絵を落とす（単元を切り替えたときの残像防止） */
    resetQuadScenes();
    if (st.scene === 1) {
      S.parA = 0;
      S.parAT = 0;
      resetScene3();
    } else if (st.scene === 2) {
      S.parAT = 1;
      S.carAT = 0;
      S.graphAT = 0;
      S.meterAT = 0;
      S.secAT = 0;
      S.limitAT = 0;
      S.pAT = 0;
      S.qAT = 0;
      resetScene3();
    } else if (st.scene === 3) {
      S.parAT = 0;
      S.carAT = 0;
      S.graphAT = 0;
      S.meterAT = 0;
      S.secAT = 0;
      S.limitAT = 0;
      S.pAT = 0;
      S.qAT = 0;
      S.s3AT = 1;
    } else if (st.scene === 4) {
      /* Scene 4：前のシーンの絵を落として山の絵へ */
      S.parAT = 0;
      S.carAT = 0;
      S.graphAT = 0;
      S.meterAT = 0;
      S.secAT = 0;
      S.limitAT = 0;
      S.pAT = 0;
      S.qAT = 0;
      S.s3AT = 0;
      enterScene4();
    } else {
      /* Scene 5〜6：1〜4 の絵を落とす（5・6 の状態は st.enter が作る） */
      S.parAT = 0;
      S.carAT = 0;
      S.graphAT = 0;
      S.meterAT = 0;
      S.secAT = 0;
      S.limitAT = 0;
      S.pAT = 0;
      S.qAT = 0;
      S.s3AT = 0;
      resetScene4();
    }
  }
  function resetStepInteg(st) {
    /* 積分は仮描画。微分の絵を落とし、該当シーンのアルファだけを立てる */
    resetQuadScenes();
    S.parAT = 0;
    S.carAT = 0;
    S.graphAT = 0;
    S.meterAT = 0;
    S.secAT = 0;
    S.limitAT = 0;
    S.pAT = 0;
    S.qAT = 0;
    S.s3AT = 0;
    resetScene3();
    resetScene4();
    resetScene5();
    resetScene6();
    S.i1AT = (st.scene === 1) ? 1 : 0;
    S.i2AT = (st.scene === 2) ? 1 : 0;
    S.i3AT = (st.scene === 3) ? 1 : 0;
    S.i4AT = (st.scene === 4) ? 1 : 0;
    S.i5AT = (st.scene === 5) ? 1 : 0;
    S.i6AT = (st.scene === 6) ? 1 : 0;
    S.iScene = st.scene;
    /* 体験の境界線はステップを離れたら初期値へ戻す */
    S.i4X = 60; S.i4UserX = 60;
  }
  function resetStepQuad(st) {
    S.parAT = 0;
    S.carAT = 0;
    S.graphAT = 0;
    S.meterAT = 0;
    S.secAT = 0;
    S.limitAT = 0;
    S.pAT = 0;
    S.qAT = 0;
    S.s3AT = 0;
    resetScene3();
    resetScene4();
    resetScene5();
    resetScene6();
    S.iScene = 0;
    S.i1AT = 0; S.i2AT = 0; S.i3AT = 0;
    S.i4AT = 0; S.i5AT = 0; S.i6AT = 0;
    /* 二次関数のシーン別アルファと、Scene 1・2 の初期値 */
    qEnter(st.scene);
    resetQ1State();
    resetQ2State();
    resetQ3State();
    resetQ4State();
    resetQ5State();
  }
  function resetDrawnState() {
    S.carA = 0; S.carAT = 0; S.graphA = 0; S.graphAT = 0;
    S.parA = 0; S.parAT = 0; S.parReveal = 0;
    S.driveT = 0; S.revealT = 0; S.needleV = 0;
    S.secA = 0; S.secAT = 0; S.limitA = 0; S.limitAT = 0;
    S.pA = 0; S.pAT = 0; S.qA = 0; S.qAT = 0; S.qT = Q_START;
    S.meterA = 0; S.meterAT = 0; S.meterQ = 0; S.meterQT = 0;
    S.tanA = 0; S.tanAT = 0; S.slopeA = 0; S.slopeAT = 0;
    S.triA = 0; S.triAT = 0; S.cardA = 0; S.cardAT = 0;
    S.triBase = 0; S.triHeight = 0; S.baseLab = 0; S.heightLab = 0;
    S.triLeg = 0; S.cardMs = 0;
    S.x = 1; S.zoom = 1; S.zoomT = 1;
    S.cx = 0.2; S.cy = 2; S.cxT = 0.2; S.cyT = 2;
    resetScene3();
    resetScene4();
    resetScene5();
    resetScene6();
    /* 積分のシーン別アルファも毎回0から */
    S.iScene = 0; S.iPh = 0;
    S.i1A = 0; S.i1AT = 0; S.i2A = 0; S.i2AT = 0; S.i3A = 0; S.i3AT = 0;
    S.i4A = 0; S.i4AT = 0; S.i5A = 0; S.i5AT = 0; S.i6A = 0; S.i6AT = 0;
    /* 積分 Scene 1（本描画）の派生値 */
    S.i1Step = 0; S.i1T = 0; S.i1Reveal = 0; S.i1Strips = 0; S.i1Sum = 0;
    S.i1N = 4; S.i1NPrev = 4; S.i1FineA = 1; S.i1FineAT = 1; S.i1Rev = 0; S.i1Ms = 0;
    /* 積分 Scene 2（本描画）の派生値 */
    S.i2Step = 0; S.i2Ms = 0; S.i2Reveal = 1; S.i2StripA = 0; S.i2GapA = 0;
    S.i2N = 4; S.i2NPrev = 4; S.i2NFade = 1; S.i2FrameA = 0; S.i2CloseA = 0;
    S.i2FormA = 0; S.i2NumA = 0; S.i2UserN = 8;
    /* 積分 Scene 3（本描画）の派生値 */
    S.i3Step = 0; S.i3Ms = 0; S.i3Reveal = 0; S.i3DimA = 0; S.i3Sweep = 0;
    S.i3Pull = 0; S.i3NoteA = 0; S.i3Stack = 0; S.i3Print = 0; S.i3Nozz = 0;
    S.i3NumA = 0; S.i3N = 0; S.i3Sum = 0; S.i3UserN = I3_PLAY_N;
    /* 積分 Scene 4（本描画）の派生値 */
    S.i4Step = 0; S.i4Ms = 0; S.i4Bars = 0; S.i4CurveA = 0;
    S.i4WholeA = 0; S.i4WholePulse = 0; S.i4LineA = 0; S.i4HatchA = 0;
    S.i4NumA = 0; S.i4X = 60; S.i4UserX = 60;
    /* 積分 Scene 5（本描画）の派生値 */
    S.i5Step = 0; S.i5Ms = 0; S.i5Arrows = 0;
    for (var k5 = 0; k5 < 12; k5++) S.i5ArrowP[k5] = 0;
    S.i5Light = 0; S.i5SumL = 0; S.i5RoomA = 0; S.i5NoteA = 0; S.i5BarA = 0;
    S.i5CGa = 0; S.i5SpaceA = 0; S.i5Acc = 0; S.i5T = 0; S.i5T1 = 0; S.i5T2 = 0; S.i5ShipA = 0;
    /* 積分 Scene 6（本描画）の派生値 */
    resetI6Scene();
    /* 二次関数（Scene 1・2 の状態とシーン別アルファ） */
    resetQuadScenes();
    /* 外部単元の状態も毎回初期化する（他単元へ移ったときの残像防止） */
    for (var xu = 0; xu < EXT_UNITS.length; xu++) {
      if (EXT_UNITS[xu].resetState) EXT_UNITS[xu].resetState();
    }
  }
  function applyStateAt(i, localMs) {
    resetDrawnState();
    var slot = slotOf(STEPS[i]);
    var p = slot > 0 ? clamp(localMs / slot, 0, 1) : 0;
    for (var j = 0; j < i; j++) {
      if (STEPS[j].enter) STEPS[j].enter();
      if (STEPS[j].tick) STEPS[j].tick(1, slotOf(STEPS[j]));
    }
    var st = STEPS[i];
    var prev = {
      car: S.carAT, graph: S.graphAT, par: S.parAT, meter: S.meterAT,
      meterQ: S.meterQT, sec: S.secAT, limit: S.limitAT,
      p: S.pAT, q: S.qAT, tan: S.tanAT, slope: S.slopeAT,
      tri: S.triAT, card: S.cardAT, s3: S.s3AT, s4: S.s4AT,
      s5: S.s5AT, v5: S.s5VT, r5: S.s5RT, s6: S.s6AT,
      i1: S.i1AT, i2: S.i2AT, i3: S.i3AT, i4: S.i4AT, i5: S.i5AT, i6: S.i6AT,
      /* 積分 Scene 1 の派生値（tick で確定するので前値は使わない） */
      i1Step: S.i1Step, i1T: S.i1T, i1Reveal: S.i1Reveal,
      i1Strips: S.i1Strips, i1Sum: S.i1Sum, i1N: S.i1N, i1NPrev: S.i1NPrev,
      i1Fine: S.i1FineAT, i1Rev: S.i1Rev, i1Ms: S.i1Ms,
      /* 積分 Scene 2 の派生値（同じく tick が確定する） */
      i2Step: S.i2Step, i2Ms: S.i2Ms, i2Reveal: S.i2Reveal,
      i2StripA: S.i2StripA, i2GapA: S.i2GapA, i2N: S.i2N, i2NPrev: S.i2NPrev,
      i2NFade: S.i2NFade, i2FrameA: S.i2FrameA, i2CloseA: S.i2CloseA,
      i2FormA: S.i2FormA, i2NumA: S.i2NumA, i2UserN: S.i2UserN,
      /* 積分 Scene 3 の派生値（同じく tick が確定する） */
      i3Step: S.i3Step, i3Ms: S.i3Ms, i3Reveal: S.i3Reveal, i3DimA: S.i3DimA,
      i3Sweep: S.i3Sweep, i3Pull: S.i3Pull, i3NoteA: S.i3NoteA,
      i3Stack: S.i3Stack, i3Print: S.i3Print, i3Nozz: S.i3Nozz,
      i3NumA: S.i3NumA, i3N: S.i3N, i3Sum: S.i3Sum, i3UserN: S.i3UserN,
      /* 積分 Scene 4 の派生値（同じく tick が確定する） */
      i4Step: S.i4Step, i4Ms: S.i4Ms, i4Bars: S.i4Bars, i4CurveA: S.i4CurveA,
      i4WholeA: S.i4WholeA, i4WholePulse: S.i4WholePulse, i4LineA: S.i4LineA,
      i4HatchA: S.i4HatchA, i4NumA: S.i4NumA, i4X: S.i4X, i4UserX: S.i4UserX,
      /* 積分 Scene 5 の派生値（同じく tick が確定する） */
      i5Step: S.i5Step, i5Ms: S.i5Ms, i5Arrows: S.i5Arrows,
      i5Light: S.i5Light, i5SumL: S.i5SumL, i5RoomA: S.i5RoomA,
      i5NoteA: S.i5NoteA, i5BarA: S.i5BarA, i5CGa: S.i5CGa,
      i5SpaceA: S.i5SpaceA, i5Acc: S.i5Acc, i5T: S.i5T, i5T1: S.i5T1, i5T2: S.i5T2, i5ShipA: S.i5ShipA,
      /* 積分 Scene 6 の派生値（同じく tick が確定する） */
      i6Step: S.i6Step, i6Ms: S.i6Ms, i6BaseA: S.i6BaseA, i6KindsA: S.i6KindsA,
      i6GridA: S.i6GridA, i6CloseA: S.i6CloseA, i6Cur: S.i6Cur,
      i6TypeOn: S.i6TypeOn.slice(), i6TypeLit: S.i6TypeLit.slice(),
      i6Ex: S.i6Ex.slice(), i6ExLit: S.i6ExLit.slice(), i6Dot: S.i6Dot.slice(),
      i6TanA: S.i6TanA, i6AreaA: S.i6AreaA, i6Pulse: S.i6Pulse,
      /* 二次関数のシーン別アルファ（Scene 1・2 の派生値は tick が確定する） */
      q1: S.q1AT, q2: S.q2AT, q3: S.q3AT, q4: S.q4AT, q5: S.q5AT, q6: S.q6AT,
      q1Step: S.q1Step, q1Ms: S.q1Ms, q1T: S.q1T, q1Reveal: S.q1Reveal,
      q1Arrows: S.q1Arrows, q1Axis: S.q1Axis, q1Apex: S.q1Apex,
      q1Bar1: S.q1Bar1, q1Bar2: S.q1Bar2, q1Note: S.q1Note,
      q2Step: S.q2Step, q2Ms: S.q2Ms, q2Reveal: S.q2Reveal,
      q2Coef: S.q2Coef, q2VertP: S.q2VertP, q2VertQ: S.q2VertQ,
      q2UserA: S.q2UserA,
      /* 二次関数 Scene 3〜5 の派生値（tick が時刻から確定する） */
      q3Step: S.q3Step, q3Ms: S.q3Ms, q3FenceX: S.q3FenceX,
      q3PlanA: S.q3PlanA, q3DimA: S.q3DimA, q3AreaA: S.q3AreaA,
      q3Curve: S.q3Curve, q3ApexA: S.q3ApexA, q3MaxA: S.q3MaxA,
      q3ArchA: S.q3ArchA, q3BridgeA: S.q3BridgeA, q3LoadA: S.q3LoadA,
      q3HatchA: S.q3HatchA, q3UserX: S.q3UserX,
      q4Step: S.q4Step, q4Ms: S.q4Ms, q4DishA: S.q4DishA, q4ParA: S.q4ParA,
      q4FocusA: S.q4FocusA, q4RayA: S.q4RayA, q4RayP: S.q4RayP.slice(),
      q4GuideA: S.q4GuideA, q4NoteA: S.q4NoteA, q4BulbA: S.q4BulbA,
      q4BeamA: S.q4BeamA, q4UserX: S.q4UserX,
      q5Step: S.q5Step, q5Ms: S.q5Ms, q5R: S.q5R.slice(), q5LblA: S.q5LblA,
      q5ScatterA: S.q5ScatterA, q5LineK: S.q5LineK, q5SqA: S.q5SqA,
      q5ECurveA: S.q5ECurveA, q5BestA: S.q5BestA, q5KNow: S.q5KNow,
      q5OutA: S.q5OutA, q5PullA: S.q5PullA, q5NoteA: S.q5NoteA,
      /* 二次関数 Scene 6（汎用エンジン）：中身は tick が時刻から確定する */
      q6Step: S.q6.step, q6Ms: S.q6.ms, q6BaseA: S.q6.baseA, q6KindsA: S.q6.kindsA,
      q6GridA: S.q6.gridA, q6CloseA: S.q6.closeA, q6Tan: S.q6.tan, q6Cur: S.q6.cur,
      q6Dot: S.q6.dot.slice(), q6TypeOn: S.q6.typeOn.slice(), q6TypeLit: S.q6.typeLit.slice(),
      q6Ex: S.q6.ex.slice(), q6ExLit: S.q6.exLit.slice()
    };
    /* 外部単元の alphas も「直前のステップ終わりの値」を控える */
    for (var xp = 0; xp < EXT_UNITS.length; xp++) {
      var pal = EXT_UNITS[xp].alphas;
      for (var xpi = 0; xpi < pal.length; xpi++) {
        var pa = pal[xpi][0], pt = pal[xpi][1];
        prev['ext:' + EXT_UNITS[xp].key + ':' + pa] =
          (typeof S[pt] === 'number') ? S[pt] : S[pa];
      }
    }
    if (st.enter) st.enter();
    if (st.tick) st.tick(p, localMs);

    /* 追従系は目標値へ即座に合わせる（再生と同じモデル）。
       directCam のステップは tick がカメラを時刻から直接決めるので上書きしない */
    S.needleV = speedKmh(S.driveT);
    if (!st.directCam) { S.zoom = S.zoomT; S.cx = S.cxT; S.cy = S.cyT; }
    /* 積分 Scene 1 のフェードは tick の目標値へ即座に合わせる */
    S.i1FineA = S.i1FineAT;

    /* クロスフェードは「このステップに入ってからの経過時間」から決める。
       smoothAll と同じ指数減衰なので、再生中の途中とも一致する。
       cut のステップは場面を重ねず、その場で切り替える。
       途中の時刻で切り替わる値（fadeAt）は「その時刻からの経過」で減衰させ、
       シークしても実再生と同じ途中の見え方にする */
    var k = st.cut ? 0 : Math.exp(-Math.max(0, localMs) / FADE_MS);
    /* シーンが最初のステップに切り替わる瞬間は、前のシーンの絵を残さない
       （再生時の goStep と同じく即時切り替え）。シークでも同じ見え方にする */
    if (i > 0 && STEPS[i - 1].scene !== st.scene) k = 0;
    var kAt = function (fromMs) {
      return Math.exp(-Math.max(0, localMs - fromMs) / FADE_MS);
    };
    var kLimit = (st.fadeAt && typeof st.fadeAt.limitA === 'number') ? kAt(st.fadeAt.limitA) : k;
    var kMeterQ = (st.fadeAt && typeof st.fadeAt.meterQ === 'number') ? kAt(st.fadeAt.meterQ)
      : (st.meterSnap ? 0 : k);
    S.carA = S.carAT + (prev.car - S.carAT) * k;
    S.graphA = S.graphAT + (prev.graph - S.graphAT) * k;
    S.parA = S.parAT + (prev.par - S.parAT) * k;
    S.meterA = S.meterAT + (prev.meter - S.meterAT) * k;
    S.meterQ = S.meterQT + (prev.meterQ - S.meterQT) * kMeterQ;
    S.secA = S.secAT + (prev.sec - S.secAT) * (st.secSnap ? 0 : k);
    S.limitA = S.limitAT + (prev.limit - S.limitAT) * kLimit;
    S.pA = S.pAT + (prev.p - S.pAT) * k;
    S.qA = S.qAT + (prev.q - S.qAT) * k;
    S.tanA = S.tanAT + (prev.tan - S.tanAT) * k;
    S.slopeA = S.slopeAT + (prev.slope - S.slopeAT) * k;
    S.triA = S.triAT + (prev.tri - S.triAT) * k;
    S.cardA = S.cardAT + (prev.card - S.cardAT) * k;
    S.s3A = S.s3AT + (prev.s3 - S.s3AT) * k;
    S.s4A = S.s4AT + (prev.s4 - S.s4AT) * k;
    S.s5A = S.s5AT + (prev.s5 - S.s5AT) * k;
    S.s5V = S.s5VT + (prev.v5 - S.s5VT) * k;
    S.s5R = S.s5RT + (prev.r5 - S.s5RT) * k;
    S.s6A = S.s6AT + (prev.s6 - S.s6AT) * k;
    S.i1A = S.i1AT + (prev.i1 - S.i1AT) * k;
    S.i2A = S.i2AT + (prev.i2 - S.i2AT) * k;
    S.i3A = S.i3AT + (prev.i3 - S.i3AT) * k;
    S.i4A = S.i4AT + (prev.i4 - S.i4AT) * k;
    S.i5A = S.i5AT + (prev.i5 - S.i5AT) * k;
    S.i6A = S.i6AT + (prev.i6 - S.i6AT) * k;
    S.q1A = S.q1AT + (prev.q1 - S.q1AT) * k;
    S.q2A = S.q2AT + (prev.q2 - S.q2AT) * k;
    S.q3A = S.q3AT + (prev.q3 - S.q3AT) * k;
    S.q4A = S.q4AT + (prev.q4 - S.q4AT) * k;
    S.q5A = S.q5AT + (prev.q5 - S.q5AT) * k;
    S.q6A = S.q6AT + (prev.q6 - S.q6AT) * k;
    /* 外部単元の alphas も同じ係数 k でクロスフェードさせる */
    for (var xf = 0; xf < EXT_UNITS.length; xf++) {
      var fal = EXT_UNITS[xf].alphas;
      for (var xfi = 0; xfi < fal.length; xfi++) {
        var fa = fal[xfi][0], ft = fal[xfi][1];
        S[fa] = S[ft] + (prev['ext:' + EXT_UNITS[xf].key + ':' + fa] - S[ft]) * k;
      }
    }
    /* そのステップで残さない一時表示（前ステップの三角形・式カード等）は即時0 */
    if (st.clearA) {
      for (var ci = 0; ci < st.clearA.length; ci++) S[st.clearA[ci]] = 0;
    }
  }

  /* ---- 外部単元の登録（旧 registerExternalUnit 互換） ---- */
  function app14InstallPromptExtras(kind, entry) {
    if (!entry || typeof entry !== 'object') return;
    if (entry.slider && typeof entry.slider === 'object') {
      var sl = entry.slider;
      if (!sl.box) sl.box = (sl.range === gRange) ? stageGravity : stageSlider;
      if (!sl.range) sl.range = (sl.box === stageGravity) ? gRange : nRange;
      if (!sl.labelEl) sl.labelEl = (sl.box === stageGravity) ? gLabel : nLabel;
      if (!sl.valueEl) sl.valueEl = (sl.box === stageGravity) ? gValue : nValue;
      if (!sl.labelText && sl.label) sl.labelText = sl.label;
    }
    if (entry.drag && typeof entry.drag.onPointer !== 'function') {
      if (kind === 'x' || kind === 'p' || kind === 'd' || kind === 'qf' || kind === 'qp' || kind === 'em') {
        entry.drag.onPointer = function (x, y) {
          if (typeof movePoint === 'function') {
            var rect = canvas.getBoundingClientRect();
            movePoint({
              clientX: rect.left + (x / W) * rect.width,
              clientY: rect.top + (y / H) * rect.height,
              preventDefault: function () {}
            });
          }
        };
      }
    }
  }

  function registerApp14Episode(key, unit) {
    var meta = UNITS[key];
    if (!meta) return;
    var order = (key === 'diff') ? 1 : (key === 'integ') ? 2 : (key === 'quad') ? 3 :
      ((typeof unit.order === 'number') ? unit.order : 999);
    var ep = {
      key: key,
      order: order,
      fieldKey: 'math',
      accent: '#D94E41',
      title: meta.title || meta.short || key,
      short: meta.short || meta.title || key,
      sub: (unit && unit.sub) || '',
      cardMeta: (unit && unit.cardMeta) || '',
      sceneTitles: meta.sceneTitles || {},
      endTitle: meta.endTitle || '',
      endText: meta.endText || '',
      canvasLabel: meta.canvasLabel || '',
      total: (typeof meta.total === 'number') ? meta.total : 6,
      audioMs: AUDIO_MS,
      steps: meta.steps,
      prompts: PROMPTS,
      resetState: function () { resetDrawnState(); },
      resetStep: function (st) {
        var fn = UNIT_STEP_RESET[key];
        if (fn) fn(st);
      }
    };
    registerEpisode(ep);
  }

  function app14RegisterExternalUnit(unit) {
    if (!unit || typeof unit !== 'object') {
      throw new Error('registerExternalUnit: unit object is required');
    }
    var key = String(unit.key || '');
    if (!key) throw new Error('registerExternalUnit: key is required');
    if (Object.prototype.hasOwnProperty.call(UNITS, key)) {
      throw new Error('registerExternalUnit: duplicate unit key "' + key + '"');
    }
    var steps = Array.isArray(unit.steps) ? unit.steps : [];
    if (!steps.length) throw new Error('registerExternalUnit: "' + key + '" has no steps');
    var i, k;
    for (i = 0; i < steps.length; i++) {
      if (steps[i] && steps[i].unit == null) steps[i].unit = key;
    }
    if (unit.audioMs) {
      for (k in unit.audioMs) {
        if (!Object.prototype.hasOwnProperty.call(unit.audioMs, k)) continue;
        if (Object.prototype.hasOwnProperty.call(AUDIO_MS, k)) {
          throw new Error('registerExternalUnit: audioMs "' + k + '" is already defined');
        }
      }
      for (k in unit.audioMs) {
        if (!Object.prototype.hasOwnProperty.call(unit.audioMs, k)) continue;
        AUDIO_MS[k] = unit.audioMs[k];
      }
    }
    if (unit.prompts) {
      for (k in unit.prompts) {
        if (!Object.prototype.hasOwnProperty.call(unit.prompts, k)) continue;
        if (Object.prototype.hasOwnProperty.call(PROMPTS, k)) {
          throw new Error('registerExternalUnit: prompt "' + k + '" is already defined');
        }
        PROMPTS[k] = unit.prompts[k];
        app14InstallPromptExtras(k, PROMPTS[k]);
      }
    }
    UNITS[key] = {
      key: key,
      ext: true,
      steps: steps,
      title: unit.title || key,
      short: unit.short || unit.title || key,
      sceneTitles: unit.sceneTitles || {},
      total: (typeof unit.total === 'number') ? unit.total : 6,
      endTitle: unit.endTitle || '',
      endText: unit.endText || '',
      canvasLabel: unit.canvasLabel || '',
      exGlyph: (typeof unit.exGlyph === 'function') ? unit.exGlyph : null
    };
    if (typeof unit.draw === 'function') UNIT_FRAME[key] = unit.draw;
    if (typeof unit.resetStep === 'function') UNIT_STEP_RESET[key] = unit.resetStep;
    EXT_UNITS.push({
      key: key,
      order: (typeof unit.order === 'number') ? unit.order : EXT_UNITS.length,
      resetState: (typeof unit.resetState === 'function') ? unit.resetState : null,
      alphas: Array.isArray(unit.alphas) ? unit.alphas.slice() : []
    });
    if (unit.mathNotes) EXT_MATH_NOTES[key] = unit.mathNotes;
    if (unit.missionGoals) {
      for (k in unit.missionGoals) {
        if (!Object.prototype.hasOwnProperty.call(unit.missionGoals, k)) continue;
        EXT_MISSION_GOALS[k] = unit.missionGoals[k];
      }
    }
    registerApp14Episode(key, unit);
    addExternalUnitCard(unit, key);
  }
  registerExternalUnit = app14RegisterExternalUnit;
  window.registerExternalUnit = app14RegisterExternalUnit;

  /* ---- 描画アダプター・差分プローブ・スクリプト拡張 ---- */
  function app14CloneSVal(v) {
    if (Array.isArray(v)) {
      var arr = [];
      for (var i = 0; i < v.length; i++) arr.push(app14CloneSVal(v[i]));
      return arr;
    }
    if (v && typeof v === 'object') {
      var o = {};
      for (var k in v) {
        if (Object.prototype.hasOwnProperty.call(v, k)) o[k] = app14CloneSVal(v[k]);
      }
      return o;
    }
    return v;
  }
  function app14SaveS() {
    var out = {};
    for (var k in S) {
      if (Object.prototype.hasOwnProperty.call(S, k)) out[k] = app14CloneSVal(S[k]);
    }
    return out;
  }
  function app14RestoreS(snap) {
    for (var k in S) {
      if (Object.prototype.hasOwnProperty.call(S, k) && !Object.prototype.hasOwnProperty.call(snap, k)) {
        delete S[k];
      }
    }
    for (var k2 in snap) {
      if (Object.prototype.hasOwnProperty.call(snap, k2)) S[k2] = app14CloneSVal(snap[k2]);
    }
  }
  function app14RenderSceneTo(targetCtx) {
    var prev = ctx;
    ctx = targetCtx;
    try {
      targetCtx.setTransform(targetCtx.canvas.width / LOGICAL_W, 0, 0, targetCtx.canvas.height / LOGICAL_H, 0, 0);
      targetCtx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      targetCtx.fillStyle = C.cream;
      targetCtx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      if (paperTex) {
        targetCtx.fillStyle = paperTex;
        targetCtx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }
      var fn = UNIT_FRAME[UNIT];
      if (fn) fn();
    } finally {
      ctx = prev;
    }
  }
  var app14ProbeOld = null, app14ProbeNew = null, app14ProbeCtxA = null, app14ProbeCtxB = null;
  function app14XfadeProbe(info) {
    if (!info || !info.oldCanvas || !canvas || !canvas.width) return true;
    try {
      if (!app14ProbeOld) {
        app14ProbeOld = document.createElement('canvas');
        app14ProbeOld.width = canvas.width;
        app14ProbeOld.height = canvas.height;
        app14ProbeNew = document.createElement('canvas');
        app14ProbeNew.width = canvas.width;
        app14ProbeNew.height = canvas.height;
      }
      if (app14ProbeOld.width !== canvas.width || app14ProbeOld.height !== canvas.height) {
        app14ProbeOld.width = canvas.width; app14ProbeOld.height = canvas.height;
        app14ProbeNew.width = canvas.width; app14ProbeNew.height = canvas.height;
      }
      app14RenderSceneTo(app14ProbeNew.getContext('2d'));
      var pw = 32, ph = 18;
      if (!app14ProbeCtxA) {
        var pa = document.createElement('canvas'); pa.width = pw; pa.height = ph;
        app14ProbeCtxA = pa.getContext('2d', { willReadFrequently: true });
        var pb = document.createElement('canvas'); pb.width = pw; pb.height = ph;
        app14ProbeCtxB = pb.getContext('2d', { willReadFrequently: true });
      }
      if (!app14ProbeCtxA || !app14ProbeCtxB) return true;
      app14ProbeCtxA.drawImage(info.oldCanvas, 0, 0, pw, ph);
      app14ProbeCtxB.drawImage(app14ProbeNew, 0, 0, pw, ph);
      var aData = app14ProbeCtxA.getImageData(0, 0, pw, ph).data;
      var bData = app14ProbeCtxB.getImageData(0, 0, pw, ph).data;
      var inkOld = 0, inkNew = 0, inkUnion = 0, inkDiff = 0;
      for (var i = 0; i < aData.length; i += 4) {
        var oInk = (Math.abs(aData[i] - 247) + Math.abs(aData[i + 1] - 244) + Math.abs(aData[i + 2] - 236)) > 16;
        var nInk = (Math.abs(bData[i] - 247) + Math.abs(bData[i + 1] - 244) + Math.abs(bData[i + 2] - 236)) > 16;
        if (oInk) inkOld++;
        if (nInk) inkNew++;
        if (oInk || nInk) {
          inkUnion++;
          var diff = Math.abs(aData[i] - bData[i]) + Math.abs(aData[i + 1] - bData[i + 1]) + Math.abs(aData[i + 2] - bData[i + 2]);
          if (diff > 18) inkDiff++;
        }
      }
      if (inkOld < 3) return false;
      return (inkUnion > 0 && (inkDiff / inkUnion) >= 0.26) || (inkNew < inkOld * 0.62);
    } catch (e) {
      return true;
    }
  }
  function app14DrawAdapter(targetCtx, snapshot, env) {
    var key = (env && env.UNIT) || UNIT;
    var isOffscreen = (targetCtx !== ctx);
    if (isOffscreen) {
      var saved = app14SaveS();
      try {
        var stepIdx = (typeof snapshot.stepIndex === 'number') ? snapshot.stepIndex : env.idx;
        var ms = (typeof snapshot.ms === 'number') ? snapshot.ms : (snapshot.elapsed || 0);
        applyStateAt(stepIdx, ms);
        var prev = ctx;
        ctx = targetCtx;
        try { var fn = UNIT_FRAME[key]; if (fn) fn(); } finally { ctx = prev; }
      } finally {
        app14RestoreS(saved);
      }
      return;
    }
    app14ApplyPendingSmooth();
    var prevCtx = ctx;
    ctx = targetCtx;
    try { var fn2 = UNIT_FRAME[key]; if (fn2) fn2(); } finally { ctx = prevCtx; }
  }
  function app14IsModalOpen() {
    var gm = document.getElementById('glossaryModal');
    return !!(gm && !gm.hidden);
  }

  function app14RenderScriptExtra(scriptViewEl, info) {
    if (!scriptViewEl || !info) return;
    var ep = info.EP || EP;
    var steps = info.STEPS || STEPS;
    /* 見出し・フレームの旧クラス付与と、体験ステップの説明追記 */
    var arts = scriptViewEl.querySelectorAll('.script-step');
    for (var ai = 0; ai < arts.length; ai++) {
      var art = arts[ai];
      var idxAttr = String(art.id || '').replace('script-step-', '');
      var si = parseInt(idxAttr, 10);
      var st = (!isNaN(si) && steps[si]) ? steps[si] : null;
      if (!st) continue;
      var framesEl = art.querySelector('.script-frames');
      if (framesEl) framesEl.classList.add('script-step__frames');
      var boxes = art.querySelectorAll('.script-frame__box');
      for (var bi = 0; bi < boxes.length; bi++) boxes[bi].classList.add('script-frame__img');
      var isInteractive = !!(st.interactive || st.prompt);
      if (isInteractive) {
        var headEl = art.querySelector('.script-step__head');
        var playEl = art.querySelector('.script-step__play');
        if (headEl && playEl && !headEl.querySelector('.script-step__badge')) {
          var badge = document.createElement('span');
          badge.className = 'script-step__badge';
          badge.textContent = '体験';
          headEl.insertBefore(badge, playEl);
        }
        if (playEl) playEl.textContent = '▶ この体験を動画で試す';
        var pk = st.prompt || st.interactiveKind;
        var entry = pk && PROMPTS[pk];
        if (entry && !art.querySelector('.script-step__prompt')) {
          var pline = document.createElement('p');
          pline.className = 'script-step__prompt';
          var strong = document.createElement('strong');
          strong.textContent = entry.title || '';
          pline.appendChild(strong);
          if (entry.hint) pline.appendChild(document.createTextNode(' ' + entry.hint));
          art.appendChild(pline);
        }
      }
    }
    /* 目次（旧 #scriptToc 相当）へ置き換え */
    var nav = scriptViewEl.querySelector('.script-nav');
    if (nav) {
      nav.className = 'script-toc';
      nav.id = 'scriptToc';
      nav.innerHTML = '';
      var scenes = info.scenes || [];
      for (var i = 0; i < scenes.length; i++) {
        var a = document.createElement('a');
        a.href = '#script-scene-' + scenes[i];
        a.textContent = 'Scene ' + scenes[i];
        var ttl = (ep && ep.sceneTitles) ? ep.sceneTitles[scenes[i]] : '';
        if (ttl) a.setAttribute('title', ttl);
        nav.appendChild(a);
      }
      var ag = document.createElement('a');
      ag.href = '#scriptGlossary';
      ag.className = 'is-toc-glossary';
      ag.textContent = '24事例';
      nav.appendChild(ag);
    }
    /* 末尾に24事例ミニ図鑑を埋め込む */
    var oldG = document.getElementById('scriptGlossary');
    if (oldG && oldG.parentNode) oldG.parentNode.removeChild(oldG);
    var sec = document.createElement('section');
    sec.id = 'scriptGlossary';
    sec.className = 'script-glossary';
    sec.setAttribute('aria-label', '世の中の24事例ミニ図鑑');
    scriptViewEl.appendChild(sec);
    var unitKey = info.UNIT || UNIT;
    if (typeof ENH !== 'undefined' && ENH && typeof ENH.renderScriptGlossary === 'function') {
      try { ENH.renderScriptGlossary(unitKey, sec); } catch (e) { sec.hidden = true; }
    } else {
      sec.hidden = true;
    }
  }

  function app14LoadUnitForScript(key) {
    var u = UNITS[key];
    if (!u) return;
    var ep = null;
    for (var i = 0; i < EPISODES.length; i++) {
      if (EPISODES[i].key === key) { ep = EPISODES[i]; break; }
    }
    if (!ep) return;
    cancelXfade();
    cancelSpeech();
    stopNarrationAudio();
    narrationArmed = false;
    releaseAudioPending();
    idx = 0;
    elapsed = 0;
    waitingDone = false;
    seekDragging = false;
    UNIT = key;
    EP = ep;
    STEPS = ep.steps.slice();
    SCENE_TITLES = ep.sceneTitles || {};
    SCENE_TOTAL = (typeof ep.total === 'number' && ep.total > 0) ? ep.total : 6;
    AUDIO_MS = ep.audioMs || {};
    var pk = pairKeyOf(UNIT);
    if (pk && UNIT_PAIRS[pk]) {
      COURSE_MODE = (UNIT === UNIT_PAIRS[pk].strict) ? 'strict' : 'standard';
    }
    syncNarrationRate();
    syncCourseModeUI();
    if (topModeSeg) topModeSeg.hidden = !hasBothModes(pairKeyOf(UNIT));
    updateEndAltModeBtn();
    var umeta = UNITS[key];
    if (unitTitleEl) unitTitleEl.textContent = (umeta && (umeta.title || umeta.short)) || ep.title || '';
    if (unitShortEl) unitShortEl.textContent = (umeta && (umeta.short || umeta.title)) || ep.short || '';
    if (unitTitleBox && unitTitleBox.classList) unitTitleBox.classList.add('is-short');
    resetDrawnState();
    buildTimeline();
    setMode('paused');
    applyStateAt(0, 0);
    buildScriptView();
    if (typeof updateScriptToggleUI === 'function') updateScriptToggleUI();
  }

  /* ---- 単元選択・モード切替の橋渡し ---- */
  var app14BaseSelectUnit = selectUnit;
  selectUnit = function (key, withVoice) {
    if (!UNITS[key]) return;
    app14BaseSelectUnit(key);
    var pk = pairKeyOf(UNIT);
    if (pk && UNIT_PAIRS[pk]) {
      COURSE_MODE = (UNIT === UNIT_PAIRS[pk].strict) ? 'strict' : 'standard';
    }
    syncCourseModeUI();
    if (topModeSeg) topModeSeg.hidden = !hasBothModes(pairKeyOf(UNIT));
    updateEndAltModeBtn();
    var smeta = UNITS[UNIT];
    if (smeta) {
      if (unitTitleEl) unitTitleEl.textContent = smeta.title || smeta.short || UNIT;
      if (unitShortEl) unitShortEl.textContent = smeta.short || smeta.title || UNIT;
    }
    if (unitTitleBox && unitTitleBox.classList) unitTitleBox.classList.add('is-short');
  };
  var app14CardsHost = document.querySelector('.unit-cards');
  if (app14CardsHost) {
    app14CardsHost.addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== app14CardsHost && !(t.classList && t.classList.contains('unit-card'))) t = t.parentNode;
      if (!t || t === app14CardsHost || !t.classList || !t.classList.contains('unit-card')) return;
      var pair = t.getAttribute('data-pair');
      var key = pair ? resolveUnitForMode(pair, COURSE_MODE) : t.getAttribute('data-unit');
      if (key && UNITS[key]) selectUnit(key, true);
    });
  }
  if (topModeSeg) {
    topModeSeg.addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== topModeSeg && !(t.getAttribute && t.getAttribute('data-mode'))) t = t.parentNode;
      if (!t || t === topModeSeg || !t.getAttribute) return;
      var md = t.getAttribute('data-mode');
      if (md) setCourseMode(md);
    });
  }
  if (endAltModeBtn) {
    endAltModeBtn.addEventListener('click', function () {
      var tk = endAltModeBtn.dataset.targetKey;
      if (tk && UNITS[tk]) selectUnit(tk, true);
    });
  }

  /* ---- 初期化 ---- */
  for (var pk0 in PROMPTS) {
    if (Object.prototype.hasOwnProperty.call(PROMPTS, pk0)) app14InstallPromptExtras(pk0, PROMPTS[pk0]);
  }
  registerApp14Episode('diff', UNITS.diff);
  registerApp14Episode('integ', UNITS.integ);
  registerApp14Episode('quad', UNITS.quad);
  syncCourseModeUI();
  syncUnitCards();
  updateEndAltModeBtn();
  if (document.body && document.body.classList) document.body.classList.remove('is-booting');
