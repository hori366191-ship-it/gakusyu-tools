  /* ------------------------------------------------------------------ */
  /* 拡張機能モジュール（再生操作・ミッション・予想クイズ・公式メモ・       */
  /* 24事例クリック図鑑・関連単元ナビ）                                   */
  /* ※共用タブレット利用を前提とし、localStorage への保存は一切行わない   */
  /* ------------------------------------------------------------------ */
  (function () {
    var rewindBtn = document.getElementById('rewind5');
    var forwardBtn = document.getElementById('forward5');
    var rateBtn = document.getElementById('rateBtn');
    var memoBtn = document.getElementById('memoBtn');
    var glossaryBtn = document.getElementById('glossaryBtn');
    var openGlossaryBtn = document.getElementById('openGlossary');
    var closeGlossaryBtn = document.getElementById('closeGlossary');
    var glossaryModal = document.getElementById('glossaryModal');
    var glossaryTitle = document.getElementById('glossaryTitle');
    var glossaryDetail = document.getElementById('glossaryDetail');
    var glossaryGrid = document.getElementById('glossaryGrid');
    var missionBadge = document.getElementById('missionBadge');
    var quizBar = document.getElementById('quizBar');
    var quizQ = document.getElementById('quizQ');
    var quizOpts = document.getElementById('quizOpts');
    var quizRes = document.getElementById('quizRes');
    var mathMemo = document.getElementById('mathMemo');
    var mathMemoTitle = document.getElementById('mathMemoTitle');
    var mathMemoEqs = document.getElementById('mathMemoEqs');
    var mathMemoBody = document.getElementById('mathMemoBody');
    var closeMathMemoBtn = document.getElementById('closeMathMemo');
    var relatedBox = document.getElementById('relatedBox');
    var relatedList = document.getElementById('relatedList');

    /* ---- 1. 再生速度（0.75x / 1.0x / 1.25x / 1.5x ＋ 長押し一時 2.0x）と 5秒移動 ---- */
    var RATES = [1.0, 1.25, 1.5, 0.75];
    var RATE_ORDER = [0.75, 1.0, 1.25, 1.5];
    var rateIdx = 0;
    var savedRateBeforeTemp = null;

    function formatRateLabel(r) {
      return r.toFixed(r % 0.25 === 0 && (r * 4) % 2 === 1 ? 2 : 1) + 'x';
    }

    function applyPlayRate(r, isTemp) {
      playRate = r;
      if (narrationAudio) {
        try {
          if ('preservesPitch' in narrationAudio) narrationAudio.preservesPitch = true;
          if ('webkitPreservesPitch' in narrationAudio) narrationAudio.webkitPreservesPitch = true;
          narrationAudio.playbackRate = (typeof effectivePlayRate === 'function') ? effectivePlayRate() : playRate;
        } catch (e) { /* noop */ }
      }
      if (!isTemp && rateBtn) {
        rateBtn.textContent = formatRateLabel(playRate);
        rateBtn.classList.toggle('ctrl--active', playRate !== 1.0);
        rateBtn.setAttribute('aria-label', '再生速度 ' + rateBtn.textContent + '（クリックで変更）');
      }
    }

    ENH.stepRate = function (dir) {
      var base = (savedRateBeforeTemp !== null) ? savedRateBeforeTemp : playRate;
      var curOrder = RATE_ORDER.indexOf(base);
      if (curOrder < 0) curOrder = 1;
      var nextOrder = clamp(curOrder + (dir > 0 ? 1 : -1), 0, RATE_ORDER.length - 1);
      var nextR = RATE_ORDER[nextOrder];
      rateIdx = RATES.indexOf(nextR);
      if (rateIdx < 0) rateIdx = 0;
      savedRateBeforeTemp = null;
      applyPlayRate(nextR, false);
      return formatRateLabel(nextR);
    };
    ENH.setTempRate = function (r) {
      if (savedRateBeforeTemp === null) savedRateBeforeTemp = playRate;
      applyPlayRate(r, true);
    };
    ENH.clearTempRate = function () {
      if (savedRateBeforeTemp === null) return false;
      var orig = savedRateBeforeTemp;
      savedRateBeforeTemp = null;
      applyPlayRate(orig, false);
      return true;
    };

    if (rateBtn) {
      rateBtn.addEventListener('click', function () {
        savedRateBeforeTemp = null;
        rateIdx = (rateIdx + 1) % RATES.length;
        applyPlayRate(RATES[rateIdx], false);
      });
    }

    if (rewindBtn) {
      rewindBtn.addEventListener('click', function () {
        if (typeof skipSeconds === 'function') skipSeconds(-5, true);
      });
    }

    if (forwardBtn) {
      forwardBtn.addEventListener('click', function () {
        if (typeof skipSeconds === 'function') skipSeconds(5, true);
      });
    }

    /* ---- 2. ミッション（お題）付き体験＋達成チャイム＆紙吹雪演出 ---- */
    var MISSION_GOALS = {
      x: {
        goal: 'お題：接線が水平（傾き 0）になる頂点 x = 0 を探そう',
        clearText: 'クリア！x = 0 で傾き 0（谷底）になった！',
        check: function () { return Math.abs(S.x) <= 0.06; }
      },
      g: {
        goal: 'お題：重力を 7.0 以下に軽くして、高く飛ぶジャンプを作ろう',
        clearText: 'クリア！重力が小さいほど高く長く飛ぶね！',
        check: function () { return S.s3G <= 7.05; }
      },
      p: {
        goal: 'お題：利益が一番高くなる値段（山の頂上）を見つけよう',
        clearText: 'クリア！傾き 0 の頂上が一番もうかる値段！',
        check: function () { return Math.abs(S.s4X - S4_TOP_X) <= 1.5; }
      },
      n: {
        goal: 'お題：分割数を 40 以上にして、本当の面積 2.67 に近づけよう',
        clearText: 'クリア！細かく分けるほどスキマが消えていく！',
        check: function () { return (S.i2UserN | 0) >= 40; }
      },
      s: {
        goal: 'お題：輪切りを 32 枚以上にして、滑らかな器にしよう',
        clearText: 'クリア！ギザギザが消えて本物の体積に近づいた！',
        check: function () { return (S.i3UserN | 0) >= 32; }
      },
      d: {
        goal: 'お題：赤い線を動かして「上位 10%」付近（70点前後）を探そう',
        clearText: 'クリア！面積の割合で上位何%かがすぐ読める！',
        check: function () { return Math.abs(S.i4UserX - 69) <= 2.5; }
      },
      qa: {
        goal: 'お題：開き具合 a を調整して、ボールをリングに通そう！',
        clearText: 'ゴール！放物線がリングをぴったり通過した！',
        check: function () { return typeof q2Goal === 'function' && q2Goal(S.q2UserA); }
      },
      qf: {
        goal: 'お題：花壇の面積が最大（50 m²）になる縦の長さ x を探そう',
        clearText: 'クリア！x = 5.0 m のとき最大面積 50 m²！',
        check: function () { return Math.abs(S.q3UserX - 5.0) <= 0.25; }
      },
      qp: {
        goal: 'お題：光を端の方（|x₀| ≧ 1.5）へ動かしても焦点に集まるか確かめよう',
        clearText: 'クリア！端でも必ず焦点 (0, 1) に跳ね返る！',
        check: function () { return Math.abs(S.q4UserX) >= 1.5; }
      },
      cna: {
        goal: 'お題：切る角度を 55°（放物線）以上にして双曲線を出そう',
        clearText: 'クリア！斜面の傾き 55° を超えると双曲線に変わる！',
        check: function (v) { return v >= 56; }
      },
      cne: {
        goal: 'お題：離心率 e を 0.70 以上にして彗星のような細長い楕円にしよう',
        clearText: 'クリア！細長くても PF₁ + PF₂ = 6.0 は一定！',
        check: function (v) { return v >= 0.70; }
      },
      cnh: {
        goal: 'お題：時間差を 0 にして、双曲線がまっすぐな境界線になる瞬間を見よう',
        clearText: 'クリア！時間差 0 は2局のちょうど真ん中（垂直二等分線）！',
        check: function (v) { return Math.abs(v) <= 0.12; }
      },
      er: {
        goal: 'お題：年利を 10% 以上にして、複利と単利の差の広がりを見よう',
        clearText: 'クリア！高い年利ほど30年後の雪だるま差が爆発する！',
        check: function (v) { return v >= 10; }
      },
      eu: {
        goal: 'お題：スライダーを右端（100%）まで動かして対数目盛りに切り替えよう',
        clearText: 'クリア！桁違いの5つが等間隔にきれいに並んだ！',
        check: function (v) { return v >= 0.96; }
      },
      em: {
        goal: 'お題：マグニチュードを M7.0（M5 の 1000倍）まで動かしてみよう',
        clearText: 'クリア！数字が 2 増えるだけでエネルギーは 1000倍！',
        check: function (v) { return v >= 6.95; }
      },
      gmh: {
        goal: 'お題：円を近づけて、当たり判定が「当たり！」になる瞬間を作ろう',
        clearText: 'ヒット！中心距離 d ≦ 半径の和 で当たり判定！',
        check: function () { return readoutEl && readoutEl.textContent.indexOf('当たり') >= 0; }
      },
      gml: {
        goal: 'お題：利益 P を上げて、四角形の頂点 (3, 4) にギリギリ触れる最大値（25）を探そう',
        clearText: 'クリア！角の頂点 (3, 4) で最大利益 25！',
        check: function (v) { return Math.abs(v - 25) <= 0.6; }
      },
      gmv: {
        goal: 'お題：上のお店を大きく左右（端近く）へ動かして外心の動きを見よう',
        clearText: 'クリア！鈍角三角形になると外心は三角形の外に出る！',
        check: function (v) { return v <= 2.2 || v >= 7.8; }
      },
      lmp: {
        goal: 'お題：正多角形の辺を 36 以上にして、円周率 3.14 に近づけよう',
        clearText: 'クリア！辺を増やすほど円と 3.14 にピタリと近づく！',
        check: function (v) { return v >= 36; }
      },
      lmn: {
        goal: 'お題：残存率を 75% 以上にして、薬の上限が急上昇する様子を見よう',
        clearText: 'クリア！残る割合が大きいほど天井（極限）が跳ね上がる！',
        check: function (v) { return v >= 75; }
      },
      lmf: {
        goal: 'お題：繰り返しの段階を最大の 4 まで進めて雪の結晶を作ろう',
        clearText: 'クリア！面積はほぼ同じなのに、線の長さはどんどん伸びる！',
        check: function (v) { return v >= 4; }
      },
      npd: {
        goal: 'お題：分け方を 100 回以上にして、力の倍率が天井 e（約 2.718）に近づく様子を見よう',
        clearText: 'クリア！細かく分けるほど 2.71828… の天井にピタリと近づく！',
        check: function (v) { return v >= 8; }
      },
      npa: {
        goal: 'お題：赤い点をドラッグして x = 1.4 以上（または −0.5 以下）へ動かし、高さ y と傾き dy/dx がずっと同じ数字になるのを確かめよう',
        clearText: 'クリア！どこへ動かしても「高さ y ＝ 傾き dy/dx」がピタッと一致し続ける！',
        check: function () {
          var x = (typeof S.npaA === 'number') ? S.npaA : 0.5;
          return x >= 1.38 || x <= -0.48;
        }
      },
      npk: {
        goal: 'お題：冷める速さ k を魔法瓶（0.08以下）または紙コップ（0.25以上）へ動かして温度カーブを比べよう',
        clearText: 'クリア！k の大きさで、室温 20℃ へ近づくスピードが大きく変わる！',
        check: function (v) { return v <= 0.08 || v >= 0.25; }
      },
      lgv: {
        goal: 'お題：条件を切り替えて「Aでない」など別の領域を塗ってみよう',
        clearText: 'クリア！条件の組み合わせでベン図と件数が即座に変わる！',
        check: function (v) { return v >= 2; }
      },
      lgi: {
        goal: 'お題：予算を動かして、買える冊数が「0通り（解なし）」または「5冊以上」になる境目を探そう',
        clearText: 'クリア！不等式の重なりが消えると買える候補もなくなる！',
        check: function (v) { return v <= 720 || v >= 1300; }
      },
      lga: {
        goal: 'お題：入力 A=1、B=1 にして「1 + 1 = 10（くり上がり）」を光らせよう',
        clearText: 'クリア！2つの論理ゲートだけで二進法のくり上がりが完成！',
        check: function (v) { return v === 3; }
      },
      mnm: {
        goal: 'お題：数字 s を動かして、行列式が 0（真っ平ら）またはマイナス（裏返り）になる瞬間を見よう',
        clearText: 'クリア！行列式 0 でペチャンコ、マイナスで裏返る！',
        check: function () { return readoutEl && (readoutEl.textContent.indexOf('0.0') >= 0 || readoutEl.textContent.indexOf('−') >= 0 || readoutEl.textContent.indexOf('裏') >= 0); }
      },
      mnp: {
        goal: 'お題：探索を最後まで進めて、ゴールまでの最短経路を確定させよう',
        clearText: 'クリア！近い順に確定させて最短ルートが完成！',
        check: function (v) { var pr = PROMPTS.mnp; return pr && pr.slider && v >= pr.slider.max; }
      },
      mnr: {
        goal: 'お題：行列をかける回数を 6 回以上にして、重要度が一定値に落ち着くのを見よう',
        clearText: 'クリア！何度もかけると各ページの順位がピタリと収束する！',
        check: function (v) { return v >= 6; }
      },
      nmg: {
        goal: 'お題：横の長さを 24 にして、縦18・横24の最大公約数（6）を確かめよう',
        clearText: 'クリア！18 と 24 は 6×6 の正方形でぴったり敷き詰められる！',
        check: function (v) { return v === 24; }
      },
      nmb: {
        goal: 'お題：数字を 21（10101₂）または 31（11111₂）にして電球を光らせよう',
        clearText: 'クリア！2の累乗のオン・オフでどんな整数も作れる！',
        check: function (v) { return v === 21 || v === 31; }
      },
      nmr: {
        goal: 'お題：別の数字（10以上）を選んで、暗号化→復号で元に戻るか試そう',
        clearText: 'クリア！公開鍵で混ぜた数字が秘密鍵でぴったり戻った！',
        check: function (v) { return v >= 10; }
      },
      prn: {
        goal: 'お題：投げる回数を 300 回以上にして、表の割合が 0.5 に落ち着くのを見よう',
        clearText: 'クリア！回数を増やすほど 0.5 に安定（大数の法則）！',
        check: function (v) { return v >= 300; }
      },
      prb: {
        goal: 'お題：病人の数を 100 人以上にして、的中率が 50% を超えるのを確認しよう',
        clearText: 'クリア！元の有病率が高いほど陽性の的中率も大きく上がる！',
        check: function (v) { return v >= 100; }
      },
      pre: {
        goal: 'お題：当たる確率を動かして、期待値と参加費 200 円がちょうどつり合う確率を探そう',
        clearText: 'クリア！当たり 20% のとき期待値 200 円でぴったり引き分け！',
        check: function (v) { return v === 20; }
      },
      sqd: {
        goal: 'お題：公比 r を 0.7 以下にして、棒がどんどん縮んでいく様子を見よう',
        clearText: 'クリア！公比が 1 未満だと先へ行くほど 0 に近づく！',
        check: function (v) { return v <= 0.72; }
      },
      sqr: {
        goal: 'お題：年利を 7% 以上にして、20年後の利息のふくらみを見よう',
        clearText: 'クリア！積立＋複利の漸化式で利息が大きく育つ！',
        check: function (v) { return v >= 7.0; }
      },
      sqk: {
        goal: 'お題：増える勢い k を 3.6 以上にして、予測不能な「カオス」を発生させよう',
        clearText: 'クリア！たった1つの単純な漸化式からカオスが生まれた！',
        check: function (v) { return v >= 3.6; }
      },
      stc: {
        goal: 'お題：相関係数 r を −0.8 以下にして、強い負の相関（右下がり）を作ろう',
        clearText: 'クリア！マイナスの相関は右肩下がりに点がそろう！',
        check: function (v) { return v <= -0.8; }
      },
      sts: {
        goal: 'お題：調査人数を 1000 人以上にして、信頼区間の帯をぎゅっと狭めよう',
        clearText: 'クリア！人数を4倍にすると誤差の幅は半分に縮む！',
        check: function (v) { return v >= 1000; }
      },
      stt: {
        goal: 'お題：赤い線を動かして「偶然とは言いにくい（p < 5%）」の境目を見つけよう',
        clearText: 'クリア！5%未満の領域に入ると仮説検定で「効果あり」と判定！',
        check: function () { return readoutEl && (readoutEl.textContent.indexOf('言いにくい') >= 0 || readoutEl.textContent.indexOf('効果あり') >= 0 || readoutEl.textContent.indexOf('棄却') >= 0); }
      },
      ta: {
        goal: 'お題：円の上の点を 90°（真上）付近に動かして、sin が最大 1 になる瞬間を見よう',
        clearText: 'クリア！90° で高さ sin = 1、横 cos = 0！',
        check: function (v) { var d = ((v % 360) + 360) % 360; return Math.abs(d - 90) <= 10; }
      },
      tp: {
        goal: 'お題：2つ目の波を半波長（180° / π）ずらして、波をピタリと消そう！',
        clearText: 'クリア！逆向きの波で完全に打ち消し（ノイズキャンセリング）！',
        check: function () { return readoutEl && (readoutEl.textContent.indexOf('打ち消し') >= 0 || readoutEl.textContent.indexOf('消') >= 0 || readoutEl.textContent.indexOf('180') >= 0); }
      },
      td: {
        goal: 'お題：向きを斜め 45° 付近に回して、横と縦がほぼ同じ成分になるのを見よう',
        clearText: 'クリア！45° では cos ≒ sin ≒ 0.71 で斜めも速さ一定！',
        check: function (v) { var d = ((v % 360) + 360) % 360; return Math.abs(d - 45) <= 10; }
      },
      vcb: {
        goal: 'お題：船首を斜め上流へ向けて、合成した矢印が真向かいの桟橋をまっすぐ指す角度を探そう',
        clearText: '着岸成功！川の流れを横成分で打ち消してまっすぐ渡れた！',
        check: function () { return readoutEl && (readoutEl.textContent.indexOf('まっすぐ') >= 0 || readoutEl.textContent.indexOf('到着') >= 0 || readoutEl.textContent.indexOf('正面') >= 0 || readoutEl.textContent.indexOf('0.0') >= 0); }
      },
      vcl: {
        goal: 'お題：太陽を真上付近へ動かして、内積と明るさを最大にしよう',
        clearText: 'クリア！面の向きと太陽が同じ向きになると内積が最大で一番明るい！',
        check: function () { return readoutEl && (readoutEl.textContent.indexOf('0.9') >= 0 || readoutEl.textContent.indexOf('1.0') >= 0); }
      },
      vcs: {
        goal: 'お題：作品の矢印を好みに近づけて、類似度 0.90 以上にしよう',
        clearText: 'クリア！角度が近いほど内積（類似度）が 1 に近づく！',
        check: function () { return readoutEl && (readoutEl.textContent.indexOf('0.9') >= 0 || readoutEl.textContent.indexOf('1.0') >= 0); }
      },
      cxr: {
        goal: 'お題：回転角を 90°（× i）または 180°（× −1）に動かしてみよう',
        clearText: 'クリア！かけるだけで図形全体が滑らかに回転した！',
        check: function (v) { return Math.abs(v - 90) <= 6 || Math.abs(v - 180) <= 6; }
      },
      cxa: {
        goal: 'お題：波のズレ角を ±70° 以上に大きく動かして、2本の矢印と波のズレが広がる様子を見よう',
        clearText: 'クリア！2本の矢印の角度のズレがそのまま波のタイミングのズレになる！',
        check: function (v) { return Math.abs(v) >= 70; }
      },
      cxm: {
        goal: 'お題：点 c を動かして、軌跡が外へ弾け飛ぶ境目（発散）を見よう',
        clearText: 'クリア！少し境界を超えるだけで軌跡が一気に飛び出す！',
        check: function () { return readoutEl && (readoutEl.textContent.indexOf('発散') >= 0 || readoutEl.textContent.indexOf('外') >= 0); }
      }
    };

    var missionCleared = false;
    var activeMissionKind = '';
    var confetti = [];

    function playChime() {
      if (!voiceOn || REDUCED) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        var ac = new AC();
        var freqs = [523.25, 659.25, 783.99];
        for (var i = 0; i < freqs.length; i++) {
          var osc = ac.createOscillator();
          var g = ac.createGain();
          osc.type = 'sine';
          osc.frequency.value = freqs[i];
          var t0 = ac.currentTime + i * 0.075;
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
          osc.connect(g);
          g.connect(ac.destination);
          osc.start(t0);
          osc.stop(t0 + 0.30);
        }
        window.setTimeout(function () { try { ac.close(); } catch (e) { /* noop */ } }, 900);
      } catch (e) { /* noop */ }
    }

    function spawnConfetti() {
      if (REDUCED || !W || !H) return;
      confetti = [];
      var cols = [C.verm, C.indigo, '#D49A2A', '#2E7D5B'];
      for (var i = 0; i < 28; i++) {
        var ang = (Math.PI * 2 * i) / 28 + (rnd(i * 5.1) - 0.5) * 0.3;
        var sp = 110 + rnd(i * 9.3) * 190;
        confetti.push({
          x: W * 0.5, y: H * 0.35,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - 90,
          r: 3 + rnd(i * 3.7) * 3.5,
          c: cols[i % cols.length],
          life: 0, maxLife: 950
        });
      }
    }

    function getPromptValue(kind) {
      var pr = PROMPTS[kind];
      if (!pr) return null;
      if (pr.slider && typeof pr.slider.get === 'function') return pr.slider.get();
      if (pr.drag && typeof pr.drag.get === 'function') return pr.drag.get();
      return null;
    }

    function setupMission(kind) {
      activeMissionKind = kind || '';
      missionCleared = false;
      confetti = [];
      if (!missionBadge) return;
      var m = MISSION_GOALS[activeMissionKind];
      if (!m) {
        missionBadge.hidden = true;
        return;
      }
      missionBadge.hidden = false;
      missionBadge.classList.remove('is-clear');
      missionBadge.textContent = '🎯 ' + m.goal;
    }

    function checkMission() {
      if (mode !== 'waiting' || missionCleared || !activeMissionKind) return;
      var m = MISSION_GOALS[activeMissionKind];
      if (!m || !missionBadge) return;
      var v = getPromptValue(activeMissionKind);
      var ok = false;
      try { ok = !!m.check(v); } catch (e) { ok = false; }
      if (ok) {
        missionCleared = true;
        missionBadge.classList.add('is-clear');
        missionBadge.textContent = '✨ ' + m.clearText;
        playChime();
        spawnConfetti();
      }
    }

    /* ---- 3. 予想してから答えを見る 3択クイズ ---- */
    var QUIZ_HOOKS = {
      'q1-brake': {
        q: '予想してみよう：車の速さが 2 倍になると、止まるまでの距離は何倍？',
        opts: ['2 倍', '4 倍', '8 倍'], ans: 1,
        explain: '答えは「4 倍」！距離は速さの 2 乗に比例するからです。'
      },
      'el1-moon': {
        q: '予想してみよう：厚さ 0.1 mm の紙を 42 回折ると、どれくらいの厚さ？',
        opts: ['富士山の高さ', '地球 1 周ぶん', '月まで届く'], ans: 2,
        explain: '答えは「月まで届く（約44万km）」！指数関数の爆発力です。'
      },
      'el4-quake': {
        q: '予想してみよう：マグニチュードが 2 増えると、地震のエネルギーは何倍？',
        opts: ['2 倍', '100 倍', '約 1000 倍'], ans: 2,
        explain: '答えは「約 1000 倍」！対数の目盛りなので、わずかな差が桁違いになります。'
      },
      'pr2-birth': {
        q: '予想してみよう：40 人のクラスに同じ誕生日のペアがいる確率は？',
        opts: ['約 1 割', '約 5 割', '約 9 割'], ans: 2,
        explain: '答えは「約 89%（およそ 9 割）」！ペアの数は 40×39÷2 = 780 組もあるからです。'
      },
      'pr3-bayes': {
        q: '予想してみよう：精度 90% の検査で陽性！珍しい病気のとき、本当に病気の確率は？',
        opts: ['約 90%', '約 50%', '約 15%'], ans: 2,
        explain: '答えは「約 15%」！健康な人が圧倒的に多いため、偽陽性の人数の方が多くなります。'
      },
      'lm5-decimal': {
        q: '予想してみよう：0.99999… と 9 が永遠に続く数は、1 と比べると？',
        opts: ['1 より少し小さい', 'きっかり 1 と同じ', '比べられない'], ans: 1,
        explain: '答えは「きっかり 1 と同じ」！1/3 = 0.333… を 3 倍しても納得できます。'
      },
      'cx1-rot90': {
        q: '予想してみよう：2 回かけると −1 になる虚数 i を 1 回かけると、図形はどう動く？',
        opts: ['90° 回転する', '180° 反転する', '2 倍に伸びる'], ans: 0,
        explain: '答えは「90° 回転」！2 回回すと 180°（＝ −1 倍）になるからです。'
      },
      'sq2-gauss': {
        q: '予想してみよう：1 から 100 まで全部足すと、合計はいくつ？',
        opts: ['5000', '5050', '10000'], ans: 1,
        explain: '答えは「5050」！(1+100)×100÷2 = 101×50 で一瞬です。'
      }
    };

    var activeQuizId = '';
    var pickedQuizOpt = -1;
    var quizRevealed = false;

    function hideQuiz() {
      activeQuizId = '';
      pickedQuizOpt = -1;
      quizRevealed = false;
      if (quizBar) quizBar.hidden = true;
    }

    function revealQuiz() {
      if (!activeQuizId || quizRevealed || !quizOpts || !quizRes) return;
      var qz = QUIZ_HOOKS[activeQuizId];
      if (!qz) return;
      quizRevealed = true;
      var btns = quizOpts.querySelectorAll('.quiz-opt');
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.remove('is-picked');
        if (i === qz.ans) btns[i].classList.add('is-right');
        else if (i === pickedQuizOpt) btns[i].classList.add('is-wrong');
      }
      quizRes.hidden = false;
      if (pickedQuizOpt === qz.ans) {
        quizRes.textContent = '🎉 予想的中！ ' + qz.explain;
        playChime();
      } else if (pickedQuizOpt >= 0) {
        quizRes.textContent = '😮 意外だった？ ' + qz.explain;
      } else {
        quizRes.textContent = '💡 ' + qz.explain;
      }
    }

    function setupQuiz(st) {
      if (!st || !QUIZ_HOOKS[st.id] || !quizBar) { hideQuiz(); return; }
      activeQuizId = st.id;
      pickedQuizOpt = -1;
      quizRevealed = false;
      var qz = QUIZ_HOOKS[st.id];
      quizQ.textContent = '🤔 ' + qz.q;
      quizOpts.innerHTML = '';
      quizRes.hidden = true;
      quizRes.textContent = '';
      for (var i = 0; i < qz.opts.length; i++) {
        (function (optIdx) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'quiz-opt';
          b.textContent = ['A. ', 'B. ', 'C. '][optIdx] + qz.opts[optIdx];
          b.addEventListener('click', function () {
            if (quizRevealed) return;
            pickedQuizOpt = optIdx;
            var all = quizOpts.querySelectorAll('.quiz-opt');
            for (var k = 0; k < all.length; k++) all[k].classList.toggle('is-picked', k === optIdx);
            quizRes.hidden = false;
            quizRes.textContent = '予想を登録しました！映像で答えを確かめよう…';
          });
          quizOpts.appendChild(b);
        }(i));
      }
      quizBar.hidden = false;
    }

    /* ---- 4. 高校数学メモ（公式・式変形の補足リファレンス） ---- */
    var MATH_NOTES = {
      diff: {
        1: { title: '微分係数の定義（平均変化率の極限）', eqs: "平均変化率 = { f(a + h) − f(a) } / h\nf'(a) = lim[h→0] { f(a + h) − f(a) } / h", body: '時間差 h を限りなく 0 に近づけた極限が「その瞬間の速さ（接線の傾き）」です。' },
        2: { title: 'y = x² の導関数と接線の傾き', eqs: "f(x) = x²  ⇒  { (x+h)² − x² } / h = (2xh + h²) / h = 2x + h\nh → 0 のとき  f'(x) = 2x\nx = 1 では  f'(1) = 2×1 = 2", body: 'x² を展開して h で割り、h → 0 にすると導関数 2x が導かれます。' },
        3: { title: '高さと速度・加速度の関係', eqs: 'y(t) = v₀t − (1/2)gt²\nv(t) = y\'(t) = v₀ − gt  （速度は直線のグラフ）\na(t) = v\'(t) = −g       （一定の重力加速度）', body: '2次式を1回微分すると1次式（直線）、もう1回微分すると定数になります。' },
        4: { title: '極大値と f\'(x) = 0', eqs: "利益 P(x) が最大になる頂点では  P'(x) = 0\n傾きが ＋ → 0 → − へ切り替わる点が最大（極大）", body: '接線が水平になる場所を方程式 f\'(x) = 0 で解くと、最適な値段や設計値が求まります。' },
        5: { title: '勾配降下法（AI学習の更新式）', eqs: 'w_次 = w_今 − η · (dE / dw)\n傾き dE/dw が正なら左へ、負なら右へ進む', body: '誤差関数 E(w) の傾きの逆向きへ少しずつ動くことで、谷底（最小誤差）を見つけます。' },
        6: { title: '微分公式まとめ', eqs: "(xⁿ)' = n·xⁿ⁻¹\n(f + g)' = f' + g' ／ (c·f)' = c·f'", body: '微分は「変化率を読む道具」、逆の計算が「積み上げの積分」です。' }
      },
      integ: {
        1: { title: '速度の積分＝移動距離（微積分学の基本定理）', eqs: '距離 = ∫[a→b] v(t) dt = F(b) − F(a)\n（F\'(t) = v(t)）', body: '細い短冊 v(t)·Δt を無限に細かく足し合わせた極限が定積分です。' },
        2: { title: 'y = x² の定積分の計算', eqs: '∫[0→2] x² dx = [ x³ / 3 ]₀² = 2³/3 − 0 = 8/3 ≒ 2.67', body: '微分すると x² になる原始関数 x³/3 に上下の端を代入して引き算します。' },
        3: { title: '回転体の体積（薄い円盤の積み上げ）', eqs: 'V = ∫[a→b] π { f(x) }² dx\n（半径 f(x) の円の面積 πr² × 厚さ dx の和）', body: '立体を薄い円盤に輪切りにして面積を足し上げることで体積が求まります。' },
        4: { title: '確率密度関数と面積＝確率', eqs: 'P(a ≦ X ≦ b) = ∫[a→b] f(x) dx\n全体の面積 ∫[-∞→∞] f(x) dx = 1（100%）', body: '正規分布などの連続データでは、グラフの下の面積がそのまま確率（割合）になります。' },
        5: { title: '2段階の積分（加速度 → 速度 → 位置）', eqs: 'v(t) = v₀ + ∫[0→t] a(τ) dτ\nx(t) = x₀ + ∫[0→t] v(τ) dτ', body: '加速度センサーの値を1回積分すると速度、もう1回積分すると現在地が求まります。' },
        6: { title: '積分の基本公式', eqs: '∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C  （n ≠ −1）\n∫[a→b] f(x) dx = F(b) − F(a)', body: '「細かく分けて足す」という発想は、面積・体積・確率・CG・物理すべてに共通します。' }
      },
      quad: {
        1: { title: '等加速度運動と2乗比例', eqs: '横：x = v₀t（等速）\n縦：y = (1/2)gt²（時間の2乗に比例：1, 4, 9…）\n制動距離：d = v² / (2μg)（速さ2倍で距離4倍）', body: 't を消去すると y = {g/(2v₀²)}x² となり、軌道が放物線になる理由が分かります。' },
        2: { title: '二次関数の標準形（頂点の座標）', eqs: 'y = a(x − p)² + q\n・頂点：(p, q) ／ 軸：x = p\n・a > 0 なら下に凸、a < 0 なら上に凸', body: 'a が開き具合、p と q が頂点の平行移動を決めます。' },
        3: { title: '平方完成の式変形（花壇の最大面積）', eqs: 'S = x(20 − 2x) = 20x − 2x²\n  = −2(x² − 10x)\n  = −2{ (x − 5)² − 25 }\n  = −2(x − 5)² + 50  ⇒  x = 5 で最大 50', body: 'x² の係数 −2 でくくり、−10 の半分 (−5) の2乗を引いて戻すのが平方完成の王道です。' },
        4: { title: '放物線の焦点の性質', eqs: 'y = x² / (4p) の焦点は F(0, p)\ny軸に平行に入った光は、必ず焦点 F に集まる', body: 'パラボラアンテナや車のヘッドライトは、この焦点の反射法則を利用しています。' },
        5: { title: '最小二乗法（誤差の2乗和を最小化）', eqs: 'E(a) = Σ (yᵢ − a xᵢ)²\n展開すると a の二次関数（下に凸の放物線）になる', body: '二次関数の頂点（谷底）を求めることで、データに最もよく合う直線が決まります。' },
        6: { title: '二次関数と解の公式・判別式', eqs: 'ax² + bx + c = 0 の解：x = { −b ± √(b² − 4ac) } / (2a)\n判別式 D = b² − 4ac の符号でx軸との交点数が決まる', body: '最大最小・軌道・焦点・データ近似はすべて二次関数の性質から導かれます。' }
      },
      trig: {
        1: { title: '三角比の定義と測量', eqs: 'sin θ = 対辺 / 斜辺 ／ cos θ = 隣辺 / 斜辺\ntan θ = 対辺 / 隣辺 = sin θ / cos θ\n高さ h = 距離 d × tan θ', body: '相似な直角三角形は辺の比が常に同じなので、角度と底辺から高さが求まります。' },
        2: { title: '単位円とサイン波', eqs: '円周上の点：(cos θ, sin θ)\nsin²θ + cos²θ = 1\ny = A sin(ωt + φ)（A：振幅、ω：速さ、φ：ズレ）', body: '円運動を横から見ると、そのまま周期的な波（サイン波）になります。' },
        3: { title: '波の重ね合わせ（和積・干渉）', eqs: 'sin θ + sin(θ + π) = sin θ − sin θ = 0', body: '位相が π（180°）ズレた波を足すと完全に打ち消します。これがノイズキャンセリングの原理です。' },
        4: { title: '成分分解と回転の公式（加法定理）', eqs: '移動：(vx, vy) = (v cos θ, v sin θ)\n回転：x\' = x cos θ − y sin θ\n      y\' = x sin θ + y cos θ', body: '三角関数の加法定理が、そのまま2D/3Dの回転計算に使われています。' },
        5: { title: 'フーリエ分解（波の合成）', eqs: 'f(t) = Σ (aₙ cos nωt + bₙ sin nωt)', body: 'どんな複雑な音や電波も、異なる周波数のサイン波・コサイン波の足し算で表せます。' },
        6: { title: '正弦定理・余弦定理', eqs: '余弦定理：c² = a² + b² − 2ab cos C\n正弦定理：a/sin A = b/sin B = c/sin C = 2R', body: '直角三角形に限らず、どんな三角形でも辺と角から距離を測れます。' }
      },
      explog: {
        1: { title: '指数法則と倍々成長', eqs: '厚さ = 0.1 mm × 2ⁿ\nn = 42 のとき 2⁴² ≒ 4.4 × 10¹²  ⇒  約 44 万 km（月まで38万km超）', body: '同じ数を掛け続けると、最初は緩やかでも途中から爆発的に増えます。' },
        2: { title: '複利と半減期', eqs: '複利：A = P(1 + r)ⁿ\n半減期：N(t) = N₀ · (1/2)^(t / T)', body: '増え続ける複利も、半分ずつ減る放射性崩壊も、同じ指数関数 aˣ の仲間です。' },
        3: { title: '対数（log）の定義', eqs: 'aᵖ = M  ⇔  p = log_a M\n例：log₁₀ 10 = 1、log₁₀ 100 = 2、log₁₀ 1000 = 3', body: '対数は「何乗したらその数になるか（桁の数）」を取り出す指数の逆関数です。' },
        4: { title: 'マグニチュード・星の等級の式', eqs: '地震：log₁₀ E = 4.8 + 1.5 M（ΔM=1 で 10^1.5 ≒ 31.6倍、ΔM=2 で 1000倍）\n星：5等級差 = 100倍（1等級差 = 100^(1/5) ≒ 2.51倍）、10等級差 = 1万倍', body: '100倍や1万倍のような巨大な倍率を、足し算のわかりやすい目盛りへ圧縮します。' },
        5: { title: '対数グラフと二分探索', eqs: 'y = a·bˣ の両辺の対数：log y = (log b)·x + log a（直線！）\n二分探索：log₂(1,000,000) ≒ 19.93  ⇒  最大 20 回', body: '指数的な増加も縦軸を log にすると直線になり、半分ずつの探索は log₂ N 回で終わります。' },
        6: { title: '対数の計算法則', eqs: 'log(MN) = log M + log N\nlog(M/N) = log M − log N\nlog(Mᵏ) = k log M', body: 'かけ算を足し算に、累乗をかけ算に変えるのが対数最大の武器です。' }
      },
      seq: {
        1: { title: 'フィボナッチ数列と黄金比', eqs: 'F(n+2) = F(n+1) + F(n)（1, 1, 2, 3, 5, 8, 13…）\nlim[n→∞] F(n+1)/F(n) = (1 + √5)/2 ≒ 1.618（黄金比）', body: '隣り合う項の比は一定の値（黄金比）に収束します。' },
        2: { title: '等差・等比数列と Σ（和の公式）', eqs: '等差の和：1 + 2 + … + n = n(n + 1)/2（n=100 で 5050）\n等比の和：Sₙ = a(1 − rⁿ) / (1 − r)（r ≠ 1）', body: '規則を見つけて公式化すると、何千個もの足し算を一瞬で計算できます。' },
        3: { title: '積立貯金・ローンの漸化式', eqs: 'aₙ₊₁ = (1 + r) aₙ + d（積立：＋d ／ 返済：−d）', body: '毎年の残高は「1次型の漸化式」で厳密に予測・逆算できます。' },
        4: { title: 'ロジスティック写像とカオス', eqs: 'xₙ₊₁ = k · xₙ (1 − xₙ)\nk < 3：収束 ／ 3 < k < 3.57：周期振動 ／ k ≧ 3.57：カオス', body: '単純な漸化式でも、係数 k が大きくなると初期値のわずかな差で予測不能になります。' },
        5: { title: '音階の等比数列と数値予測の漸化式', eqs: '12平均律：1半音ごとに 2^(1/12) ≒ 1.059 倍（12半音でちょうど2倍）\nギターのフレット間隔：毎回 2^(−1/12) ≒ 0.944 倍\n数値予報・AI予測：次の状態 = f(これまでの状態)', body: '楽器の音階は等比数列、天気予報や生成AIの予測は前の状態から次を計算する漸化式で動いています。' },
        6: { title: '主な Σ 公式', eqs: 'Σ k = n(n+1)/2\nΣ k² = n(n+1)(2n+1)/6', body: '「今の状態」から「次の一歩」をつなぐのが漸化式です。' }
      },
      limit: {
        1: { title: '無限等比級数の和', eqs: '1/2 + 1/4 + 1/8 + … = (1/2) / (1 − 1/2) = 1\n1 + 1/2 + 1/4 + … = 1 / (1 − 1/2) = 2\n一般式（|r| < 1）：a / (1 − r)', body: '公比の絶対値が 1 未満なら、無限に足しても一定の極限値に収束します。' },
        2: { title: 'はさみうちの原理と円周率', eqs: '内接正n角形の周 < 円周 < 外接正n角形の周\nn sin(π/n) < π < n tan(π/n)  ⇒  n→∞ でどちらも π へ', body: '上下から挟んだ2つの式が同じ値に近づくとき、間の数も同じ値に収束します。' },
        3: { title: '体内薬物濃度の上限（収束値）', eqs: 'aₙ₊₁ = r·aₙ + 100  ⇒  極限 α は α = rα + 100\nα = 100 / (1 − r)（r = 0.5 なら α = 200 mg）', body: '極限 α では「次も同じ値（aₙ₊₁ = aₙ = α）」になる方程式から上限が求まります。' },
        4: { title: 'コッホ曲線の長さと面積', eqs: '長さ：Lₖ = (4/3)ᵏ → ∞（発散）\n面積：S = S₀ { 1 + (3/9) / (1 − 4/9) } = (8/5) S₀（収束！）', body: '長さは無限に発散するのに、囲む面積は有限の値に収まるのがフラクタルの不思議です。' },
        5: { title: 'ネイピア数 e と 0.999… = 1', eqs: 'e = lim[n→∞] (1 + 1/n)ⁿ ≒ 2.71828…\n0.999… = 9/10 + 9/100 + … = (9/10) / (1 − 1/10) = 1', body: '連続複利の極限から自然対数の底 e が生まれます。' },
        6: { title: '微分・積分はどちらも極限', eqs: "微分：f'(x) = lim[h→0] {f(x+h)−f(x)}/h\n積分：∫f(x)dx = lim[n→∞] Σ f(xₖ)Δx", body: '極限は、高校数学の微積分を厳密に支える土台です。' }
      },
      napier: {
        1: { title: 'ネイピア数 e の定義（分割の極限）', eqs: 'e = lim[n→∞] (1 + 1/n)ⁿ ≒ 2.71828…\nn=1: 2.00 ／ n=2: 2.25 ／ n=10: 2.59 ／ n=1000: 2.717', body: '1回で2倍になる成長を細かく分けて重ねるほど増えますが、無限にはならず e ≒ 2.718 の天井に収束します。' },
        2: { title: '連続複利と連続成長', eqs: '年利 r を t 年間連続複利：A = P · e^(r t)\nr × t = 1 のとき、ちょうど e ≒ 2.718 倍になる', body: '「今の量に比例して休みなく増え続ける成長」の標準単位がネイピア数 e です。' },
        3: { title: '指数関数 eˣ の微分・積分', eqs: "(aˣ)' = (ln a) · aˣ\na = e のとき ln e = 1 ⇒ (eˣ)' = eˣ、∫ eˣ dx = eˣ + C", body: '高さと傾きがすべての点で一致する唯一の底が e。微積分が圧倒的に簡単になります。' },
        4: { title: '自然界の増加（e^(kt)）と減衰・冷却（e^(−kt)）', eqs: '成長：y(t) = y₀ · e^(kt)（k × t = 1 でちょうど e ≒ 2.72 倍）\n冷却：T(t) = T_室 + (T₀ − T_室) · e^(−kt)', body: '速い細菌（数秒）もゆっくりな生物（数日）も銀行の複利（1年）も、速さの調整つまみ k を掛けるだけですべて同じ基準 e で表せます。' },
        5: { title: '正規分布・ソフトマックス・オイラーの公式', eqs: '正規分布：f(x) ∝ e^(−x²/2)\nソフトマックス（AI確率）：pᵢ = e^(zᵢ) / Σ e^(zⱼ)\nオイラーの公式：e^(iθ) = cos θ + i sin θ', body: '統計の釣鐘カーブ、AIの確率計算、複素数の回転まで、e が数学と科学のハブになっています。' },
        6: { title: 'ネイピア数 e のまとめ', eqs: 'e = lim (1 + 1/n)ⁿ ≒ 2.71828… ／ (eˣ)' + "' = eˣ", body: '自然の連続変化を読み解くための、円周率 π と並ぶもう1つの特別な定数です。' }
      },
      prob: {
        1: { title: '大数の法則', eqs: '試行回数 n → ∞ のとき、相対度数 (表の回数 / n) → 確率 p (= 0.5)', body: '少ない回数では大きくブレても、回数を増やすと理論上の確率に近づきます。' },
        2: { title: '順列 P・組合せ C と誕生日パラドックス', eqs: '順列：ₙPᵣ = n! / (n−r)! ／ 組合せ：ₙCᵣ = n! / {r!(n−r)!}\n40人全員の誕生日が違う確率 = ₃₆₅P₄₀ / 365⁴⁰ ≒ 0.109\n⇒ 同じ組がいる確率 = 1 − 0.109 ≒ 89.1%', body: '「全員バラバラ（余事象）」の確率を 1 から引くと簡単に計算できます。' },
        3: { title: '条件付き確率（ベイズの定理）', eqs: 'P(病気|陽性) = 真陽性 / (真陽性 + 偽陽性)\n1000人中 病気10人・感度90%・偽陽性5% のとき：\n真陽性 = 10×0.9 = 9人 ／ 偽陽性 = 990×0.05 = 49.5人\nP(病気|陽性) = 9 ÷ (9 + 49.5) = 9 ÷ 58.5 ≒ 15.4%', body: '健康な人（990人）の母数が圧倒的に大きいため、5%の誤判定でも 49.5 人になります。' },
        4: { title: '期待値 E(X)', eqs: 'E(X) = Σ xᵢ · pᵢ\n例：1000円が確率 p で当たるとき E = 1000 × p\n参加費 200 円とつり合うのは p = 200/1000 = 20%', body: '期待値は「何度も繰り返したときの1回あたりの平均値」です。' },
        5: { title: '二項分布と標本比率の広がり（1/√n）', eqs: '表の回数 X の標準偏差：σ_X = √(np(1−p))（√n に比例）\n表の割合 X/n の標準偏差：σ = √{p(1−p) / n}（√n に反比例！）', body: '回数そのもののブレは √n 倍に広がりますが、「割合」のブレは 1/√n に反比例して細く尖ります。' },
        6: { title: '確率の基本ルール', eqs: '余事象：P(Ā) = 1 − P(A)\n乗法定理：P(A∩B) = P(A)·P(B|A)', body: '直感が外れやすい場面こそ、数え上げと条件付き確率が力を発揮します。' }
      },
      stat: {
        1: { title: '平均値・中央値・標準偏差', eqs: '平均：x̄ = (1/n) Σ xᵢ\n分散：s² = (1/n) Σ (xᵢ − x̄)² ／ 標準偏差：s = √(s²)', body: '外れ値に強い中央値と、散らばりを測る標準偏差をセットで見るのが基本です。' },
        2: { title: '相関係数 r', eqs: 'r = s_xy / (s_x · s_y)   （−1 ≦ r ≦ 1）\n1に近い：強い正の相関 ／ 0付近：無相関 ／ −1に近い：強い負の相関', body: '相関が高くても「原因と結果（因果関係）」とは限らない点に注意が必要です。' },
        3: { title: '母比率の 95% 信頼区間', eqs: 'p̂ ± 1.96 · √{ p̂(1 − p̂) / n }\n誤差の幅は 1 / √n に反比例（人数4倍で幅は半分）', body: '標本サイズ n を増やすほど、真の支持率がある幅（信頼区間）が狭まります。' },
        4: { title: '仮説検定と有意水準 5%', eqs: '帰無仮説 H₀：「効果はゼロ（ただの偶然）」\nH₀ のもとで起きる確率（p値）< 0.05 なら H₀ を棄却', body: '有意水準 5% は「本当は効果がなくても 20 回に 1 回は誤って効果ありと出る」基準です。' },
        5: { title: '3σ（スリーシグマ）管理', eqs: '正規分布では μ ± 3σ の範囲に全体の約 99.7% が収まる\n3σ を超える確率は約 0.3%（異常のサイン）', body: '工場の品質管理では、3σ を外れた瞬間に機械の異常を早期検知します。' },
        6: { title: 'データを読む 3 原則', eqs: '1. 代表値＋散らばりを見る\n2. 散布図で外れ値を確認する\n3. 偏りのない標本と検定で判断する', body: '数字の背後の分布と集め方を確認することが、データに騙されないコツです。' }
      },
      num: {
        1: { title: '合同式（mod の計算）', eqs: 'a ≡ b (mod m)  ⇔  a − b が m の倍数\n例：10 + 5 = 15 ≡ 3 (mod 12)', body: '割った余りが等しい数を同じ仲間として扱うと、周期や検算（バーコード・ISBN）が簡潔に書けます。' },
        2: { title: 'ユークリッドの互除法', eqs: 'a = bq + r のとき  gcd(a, b) = gcd(b, r)\n例：30 = 18×1 + 12 → 18 = 12×1 + 6 → 12 = 6×2 + 0  ⇒  gcd = 6', body: '余りで置き換えても公約数は変わらないため、巨大な数でも高速に最大公約数が求まります。' },
        3: { title: '2進法と16進法', eqs: '10101₂ = 1×16 + 0×8 + 1×4 + 0×2 + 1×1 = 21\n2進 4桁（0000〜1111）＝ 16進 1桁（0〜F）', body: 'コンピュータはすべて 2進法で処理し、人間が見やすく圧縮したのが 16進法（色コード #2B5B84 等）です。' },
        4: { title: 'RSA 公開鍵暗号の仕組み', eqs: '公開鍵 (e, n)：暗号化 c = mᵉ mod n\n秘密鍵 (d, n)：復号   m = cᵈ mod n\n（n = p×q の素因数分解の難しさが安全性の根拠）', body: 'かけるのは一瞬でも素因数分解は極めて難しいという「片道通行」がネット通信を守ります。' },
        5: { title: 'ハッシュと誤り訂正', eqs: 'ハッシュ：h(x) = x mod M（格納棚の番号を即決）', body: '余りの構造を使うと、データ検索の高速化や QRコードの自動修復が実現します。' },
        6: { title: '整数の重要性質', eqs: '素因数分解の一意性 ／ 互除法 ／ 合同式（mod）', body: '小学校の割り算の余りが、そのまま現代のデジタル社会のセキュリティ基盤になっています。' }
      },
      logic: {
        1: { title: '集合の演算（かつ・または・補集合）', eqs: '共通部分：A ∩ B（かつ）\n和集合：  A ∪ B（または）\n補集合：  Ā（でない）', body: 'データベース検索や商品フィルタは、すべて集合演算の組み合わせです。' },
        2: { title: '連立不等式と共通範囲', eqs: '150x + 200 ≦ 950  ⇒  x ≦ 5\nx ≧ 3 と合わせると  3 ≦ x ≦ 5（整数なら 3・4・5冊）', body: '複数の条件を数直線に重ねて、すべてを満たす共通部分を取り出します。' },
        3: { title: '命題・反例・対偶', eqs: '元の命題：p ⇒ q\n逆：q ⇒ p ／ 裏：p̄ ⇒ q̄（真偽は一致しないことがある）\n対偶：q̄ ⇒ p̄（元の命題と真偽が必ず一致！）', body: '証明しにくい命題は、対偶に書き換えると一気に証明しやすくなることがあります。' },
        4: { title: '半加算器（論理ゲートによる足し算）', eqs: '1の位（和 S）＝ A XOR B\nくり上がり（C）＝ A AND B', body: 'AND や XOR など基本ゲートを組み合わせるだけで、CPUの足し算回路が作れます。' },
        5: { title: 'ド・モルガンの法則', eqs: 'not (A または B)  ⇔  (not A) かつ (not B)\nnot (A かつ B)    ⇔  (not A) または (not B)', body: '否定をカッコの中に配ると「かつ」と「または」が入れ替わります。プログラムの条件整理に必須です。' },
        6: { title: '必要条件と十分条件', eqs: 'p ⇒ q が真のとき：\np は q の十分条件 ／ q は p の必要条件', body: 'ベン図で「内側の丸 ⇒ 外側の丸」と描くと、必要・十分の向きを間違えずに見抜けます。' }
      },
      geom: {
        1: { title: '直線と円の方程式', eqs: '直線：y − y₁ = m(x − x₁)（傾き m = Δy / Δx）\n円：  (x − a)² + (y − b)² = r²（中心 (a,b)、半径 r）', body: '図形を方程式で表す（解析幾何）ことで、形の問題を純粋な計算で解けるようになります。' },
        2: { title: '2点間の距離と当たり判定', eqs: '中心距離 d = √{ (x₂ − x₁)² + (y₂ − y₁)² }\n当たり判定：d ≦ r₁ + r₂  ⇔  (x₂−x₁)² + (y₂−y₁)² ≦ (r₁+r₂)²', body: '実際のゲームでは √ の計算を省くため、両辺を2乗した不等式で高速判定します。' },
        3: { title: '線形計画法（不等式の領域と最大最小）', eqs: '制約：2x + y ≦ 10、x + 2y ≦ 11、x ≧ 0、y ≧ 0\n利益：P = 3x + 4y  ⇒  y = −(3/4)x + P/4\n切片 P/4 が最大になるのは交点 (3, 4) で P = 25', body: '目的の式を直線として平行移動させると、領域の角（頂点）で最大・最小になります。' },
        4: { title: '垂直二等分線とボロノイ図', eqs: '2点 A, B から等距離の軌跡：PA = PB（垂直二等分線）\n3つの垂直二等分線の交点 ＝ 三角形の外心', body: '外心は3つのお店すべてから等距離にある特別な点です。' },
        5: { title: '点と直線の距離の公式', eqs: '点 (x₁, y₁) と直線 ax + by + c = 0 の距離：\nd = |ax₁ + by₁ + c| / √(a² + b²)', body: '自動運転の白線からのズレや、線分との当たり判定で毎フレーム使われる公式です。' },
        6: { title: '軌跡と領域の考え方', eqs: '条件を満たす点 P(x, y) の関係式 ＝ 軌跡（線）\n不等式を満たす点 (x, y) の集まり ＝ 領域（面）', body: '座標を使うと「形」と「式」を自由に行き来できます。' }
      },
      vec: {
        1: { title: 'ベクトルの大きさと和', eqs: 'v = (a, b) の大きさ：|v| = √(a² + b²)\n和：(a₁, b₁) + (a₂, b₂) = (a₁+a₂, b₁+b₂)\nつり合い：F₁ + F₂ + F₃ = 0（閉じた三角形）', body: '矢印の足し算は、横と縦の成分ごとに足すだけで計算できます。' },
        2: { title: '成分分解と相対速度', eqs: '船の合成速度：v_合成 = v_船 + v_川\n相対速度：v_Bから見たA = v_A − v_B', body: '横の流れを打ち消すように成分を逆向きに当てれば、真向かいへまっすぐ進めます。' },
        3: { title: '内積の2つの定義', eqs: 'a · b = |a||b| cos θ = a₁b₁ + a₂b₂\n直交条件（θ = 90°）：a · b = 0', body: '「向きのそろい具合」を1つの数で表す内積は、CGの照明や物理の仕事 W = F·s に直結します。' },
        4: { title: 'コサイン類似度（AIの意味計算）', eqs: 'cos θ = (u · w) / (|u||w|)   （−1 ≦ cos θ ≦ 1）', body: '300次元になっても、成分同士をかけて足すだけで「似ている度合い」を計算できます。' },
        5: { title: '法線ベクトルと反射ベクトル', eqs: '反射ベクトル：r = v − 2(v · n) n  （|n| = 1 の単位法線）\n3次元ベクトル：v = (x, y, z)、|v| = √(x²+y²+z²)', body: '壁に垂直な法線ベクトル n との内積から、跳ね返る向きを一瞬で算出できます。' },
        6: { title: 'ベクトルの強み', eqs: '座標軸に頼らない「向きと大きさ」の表現\n2次元・3次元・高次元（AI）まで同じ式で扱える', body: '空間の動きもAIの特徴量も、すべてベクトルの足し算と内積で統一的に記述できます。' }
      },
      conic: {
        1: { title: '円錐曲線と離心率 e', eqs: 'e = 0：円 ／ 0 < e < 1：楕円\ne = 1：放物線 ／ e > 1：双曲線', body: '円錐を切る角度 α と母線角 β の大小で、4つの2次曲線が連続的に移り変わります。' },
        2: { title: '楕円の方程式と焦点', eqs: 'x²/a² + y²/b² = 1  （a > b > 0）\n焦点：(±c, 0)（c = √(a² − b²)）\n定義：PF₁ + PF₂ = 2a（距離の和が一定）', body: '1つの焦点から出た音や光は、楕円の壁で反射して必ずもう1つの焦点へ集まります。' },
        3: { title: '双曲線の方程式と漸近線', eqs: 'x²/a² − y²/b² = 1\n焦点：(±c, 0)（c = √(a² + b²)）\n定義：|PF₁ − PF₂| = 2a（距離の差が一定）\n漸近線：y = ±(b/a) x', body: '電波の到着時間差が一定になる点の集まりが双曲線になり、GPSや落雷測位に使われます。' },
        4: { title: '極座標と極方程式', eqs: 'x = r cos θ、y = r sin θ\nカージオイド（指向性マイク）：r = a(1 + cos θ)\nアルキメデスの螺旋：r = aθ', body: '中心からの距離 r と角度 θ で表すと、渦巻きやマイクの収音範囲が短い式で書けます。' },
        5: { title: '宇宙探査と光学設計の2次曲線', eqs: '放物面鏡（平行光→焦点）＋ 双曲面副鏡（焦点の折り返し）', body: '惑星の楕円軌道や探査機の双曲線スイングバイは、すべて万有引力の法則から導かれる2次曲線です。' },
        6: { title: '2次曲線の統一的な見方', eqs: '焦点からの距離と準線からの距離の比 = e（離心率）', body: '円・楕円・放物線・双曲線は、実はすべて同じ1つの法則の仲間です。' }
      },
      complex: {
        1: { title: '虚数単位 i と複素数平面', eqs: 'i² = −1\nz = a + bi（横：実部 a、縦：虚部 b）\ni をかける ＝ 原点まわりに反時計回り 90° 回転', body: '数を数直線から平面へ広げると、−1倍（180°回転）の半分が ×i（90°回転）になります。' },
        2: { title: '極形式と複素数のかけ算（回転と拡大）', eqs: 'z = r(cos θ + i sin θ)\nz₁·z₂ = r₁r₂ { cos(θ₁+θ₂) + i sin(θ₁+θ₂) }\n「長さはかけ算、角度は足し算」', body: 'ド・モアブルの定理や3D回転のクォータニオン（四元数）へそのまま発展します。' },
        3: { title: '交流の波と複素数の矢印（インピーダンス）', eqs: '2本の回る矢印の角度差 ＝ 波のタイミングのズレ\n（電気工学の式：Z = R + iX、直列合成 Z = Z₁ + Z₂）', body: '電圧と電流の「強さ」と「タイミングのズレ」を複素数平面の矢印で表すと、波の重ね合わせも矢印の足し算で計算できます。' },
        4: { title: 'マンデルブロ集合の漸化式', eqs: 'z₀ = 0、zₙ₊₁ = zₙ² + c\nn → ∞ で |zₙ| が半径 2 の円の外へ飛び出さない c の集合', body: 'たった1行の複素数の漸化式から、拡大しても終わらない無限のフラクタル模様が生まれます。' },
        5: { title: '制御の安定判別（単位円と複素数）', eqs: '毎回掛ける複素数 z の長さ |z| < 1（円の内側）⇒ 揺れは縮んで安定\n|z| > 1（円の外側）⇒ 揺れが広がって暴走', body: '1歩ごとに掛ける複素数が半径1の円の内側に収まるかどうかで、飛行機やロボットの安定性が決まります。' },
        6: { title: 'オイラーの公式（数学の宝石）', eqs: 'e^(iθ) = cos θ + i sin θ\nθ = π のとき：e^(iπ) + 1 = 0', body: '指数・三角関数・複素数の3つを1本に結びつける美しい公式です。' }
      },
      matnet: {
        1: { title: '2×2 行列と線形変換', eqs: 'A = [ a  b ; c  d ]、v = [ x ; y ]\nAv = [ ax + by ; cx + dy ]\n合成変換：B(Av) = (BA)v', body: '行列の積を使うと、拡大・回転・せん断の連続変換を1つの行列にまとめられます。' },
        2: { title: '行列式 det A と逆行列', eqs: 'det A = ad − bc（面積の倍率・負なら裏返り）\ndet A ≠ 0 のとき逆行列 A⁻¹ = (1 / det A) [ d  −b ; −c  a ]', body: 'det A = 0 のときは空間が直線や点に潰れてしまい、元に戻す逆行列が存在しません。' },
        3: { title: 'グラフ理論とダイクストラ法', eqs: 'グラフ G = (V, E)（頂点 V と重み付き辺 E）\n未確定の中で距離最小の頂点から順に最短距離を確定', body: '辺の重みが非負なら、遠回りして短くなることがないため効率よく最短経路が求まります。' },
        4: { title: '隣接行列とべき乗（PageRank の基礎）', eqs: 'A の (i, j) 成分＝つながり（遷移確率）\nA² の成分＝2歩で行ける経路数 ／ vₖ₊₁ = A vₖ → 固有ベクトルへ収束', body: '行列を何度もかけることで、ネットワーク全体の中心や重要度が浮かび上がります。' },
        5: { title: 'ニューラルネットワークの行列演算', eqs: 'y = f(W x + b)（W：重み行列、b：バイアス、f：活性化関数）', body: 'AIの推論も学習も、巨大な行列の積と微分の組み合わせで動いています。' },
        6: { title: '行列とネットワークの本質', eqs: '多数の変数と関係性を、1つの構造としてまとめて計算する', body: '高校数学のベクトルから大学・AIの線形代数へ直結する強力な道具です。' }
      }
    };

    var memoOpen = false;
    function updateMathMemo(st) {
      if (!mathMemo || !memoOpen) return;
      var uNotes = MATH_NOTES[UNIT];
      var sc = st ? st.scene : 1;
      var note = uNotes && (uNotes[sc] || uNotes[1]);
      if (!note) { mathMemo.hidden = true; return; }
      mathMemoTitle.textContent = '📐 高校数学メモ（Scene ' + sc + '）：' + note.title;
      mathMemoEqs.textContent = note.eqs;
      mathMemoBody.textContent = note.body;
      mathMemo.hidden = false;
    }

    if (memoBtn) {
      memoBtn.addEventListener('click', function () {
        memoOpen = !memoOpen;
        memoBtn.classList.toggle('ctrl--active', memoOpen);
        memoBtn.setAttribute('aria-expanded', memoOpen ? 'true' : 'false');
        if (memoOpen) updateMathMemo(STEPS[idx]);
        else if (mathMemo) mathMemo.hidden = true;
      });
    }
    if (closeMathMemoBtn) {
      closeMathMemoBtn.addEventListener('click', function () {
        memoOpen = false;
        if (memoBtn) {
          memoBtn.classList.remove('ctrl--active');
          memoBtn.setAttribute('aria-expanded', 'false');
        }
        if (mathMemo) mathMemo.hidden = true;
      });
    }

    /* ---- 5. Scene 6「世の中の24事例」クリック図鑑 ---- */
    /* 各単元の24事例ラベル（動画内 Scene 6 の並びと完全一致） */
    var UNIT_GLOSSARY_LABELS = {
      diff: S6_EX_LABELS,
      integ: I6_EX_LABELS,
      quad: Q6_EX_LABELS,
      trig: ['測量', '地図作成', 'GPS', '屋根勾配', '橋の設計', '天体距離', '楽器の音', '消音機能', '音楽圧縮', '画像圧縮', 'Wi-Fi', 'ラジオ波', '交流電気', '心電図', '脳波', '地震波', '潮の満ち', '日の出', 'ゲーム移動', '3D回転', 'ロボ関節', 'レーダー', 'MRI', '太陽角度'],
      explog: ['複利計算', '金利', '人口爆発', '細胞分裂', 'SNS拡散', '感染症', '薬の代謝', '年代測定', '冷却速度', '充電曲線', '地震規模', '音のdB', '酸性pH', '星の等級', '情報量', '高速検索', '暗号強度', 'AI損失', 'カメラ絞り', '音階比', '経済成長', '負荷予測', '細菌増殖', '放射線'],
      seq: ['積立貯金', 'ローン', '奨学金', '年金試算', '人口予測', '生態系', '感染推移', '薬の服用', '在庫推移', '渋滞予測', '気象計算', '時系列AI', '計算量', 'データ整列', '擬似乱数', '音声処理', '画像処理', '階段設計', '葉の並び', '貝の渦', '試合数', '利回り', '品質推移', '論理証明'],
      limit: ['円周率', '薬の濃度', '連続複利', '定数e', '海岸線', '雪の結晶', '血管網', 'CG地形', '通信限界', '回路安定', '制御収束', '音の残響', 'AI収束', '物理平衡', '終端速度', '熱の平衡', '人口上限', '満充電', '確率収束', '数値計算', '振動減衰', '微分定義', '積分定義', '誤差検証'],
      napier: ['連続複利', '細菌増殖', '感染推移', '飲料冷却', '薬の代謝', '充電曲線', '放射崩壊', '正規分布', 'AI確率', '株価予測', '人口予測', '音響減衰', 'バネ減衰', '熱伝導', '通信信号', '機械学習', '待ち行列', '故障予測', '保険数理', '化学反応', '露光調整', 'オイラー式', '交流回路', '量子波'],
      prob: ['降水確率', '地震確率', '医療検査', '保険料', 'パスワード', '迷惑対策', 'ゲーム設計', '作戦選択', '在庫判断', '混雑予測', '投資リスク', '品質検査', 'ABテスト', '翻訳AI', '将棋AI', '渋滞模擬', '株価予測', '待ち行列', '通信補正', '暗号鍵', '公平抽選', '遺伝確率', '放射崩壊', '台風進路'],
      stat: ['偏差値', '所得分布', '成績分析', 'スポーツ', '顧客分析', '売上予測', '出口調査', '視聴率', '世論調査', '新薬治験', 'ABテスト', '品質管理', '抜取検査', '異常検知', '医療統計', '疫学調査', '気候統計', '経済指標', '物価指数', '保険査定', '与信審査', '推薦AI', '教育評価', '政策検証'],
      num: ['ネット暗号', '電子決済', '個人番号', 'バーコード', 'QRコード', '書籍番号', 'カード検算', '口座番号', '2進法', '文字コード', '色の数値', 'デジタル音', 'ハッシュ', '電子署名', '分散台帳', '乱数生成', 'カレンダー', 'うるう年', '時間割', 'タイル割', '歯車の数', '音階比率', '衛星通信', 'データ修復'],
      logic: ['ネット検索', '商品絞込', 'データ抽出', '条件分岐', 'CPU回路', '自動停止', '信号制御', '昇降機', '予算設計', '栄養基準', '用量範囲', '安全基準', 'バグ検証', '法解釈', '契約条件', '緊急判定', '迷惑除去', '権限管理', '保険適用', '日程調整', '勝敗条件', '推理解法', 'AIルール', '暗号回路'],
      geom: ['当たり判定', 'CAD設計', '文字描画', '生産計画', '配送計画', '勤務編成', '基地局配置', 'Wi-Fi', '避難エリア', '出店計画', '救急配置', '車線維持', 'ロボ経路', '障害回避', '飛行範囲', '建築図面', '重心設計', '地図検索', 'GPS交点', 'レーザー', '画像認識', 'レーダー', '測量網', '光線追跡'],
      vec: ['風速図', '海流予測', '航空航路', 'ドローン', '力の均衡', '橋の構造', '3D照明', '光の反射', 'キャラ移動', '物理演算', 'カメラ角', '衝突反射', 'AI検索', 'おすすめ', '翻訳AI', '画像特徴', '音声認識', 'ロボ腕', '電場磁場', 'GPS速度', '日照計算', '宇宙軌道', 'VR空間', '天気図'],
      conic: ['惑星軌道', '人工衛星', '彗星軌道', '探査加速', '天体望遠', '衛星皿', '結石破砕', '音響設計', 'GPS測位', '落雷特定', '震源特定', 'ソナー', 'レーダー', '指向マイク', '集音設計', '冷却塔', 'アーチ設計', '特殊歯車', 'レコード溝', '渦巻バネ', '電子レンズ', '粒子軌道', '曲面鏡', '照射ライト'],
      complex: ['交流回路', '送電網', 'モーター', '携帯通信', '電波変調', '波の分解', '音声調整', '雑音除去', '画像回転', '3D姿勢', '飛行安定', '航空制御', 'ロボ制御', '耐震設計', '流体計算', '翼の揚力', 'MRI画像', 'レーダー', '光学設計', '量子計算', '量子物理', '幾何模様', '半導体', '自動運転'],
      matnet: ['3Dゲーム', 'CG映画', '画像加工', 'VR投影', 'カーナビ', '乗換案内', '宅配経路', '航空網', '電力網', '通信網', '検索順位', 'SNS解析', '生成AI', '画像認識', '翻訳AI', '自動運転', 'ロボ制御', '建築解析', '産業連関', '渋滞網', '感染経路', '推薦機能', '時間割', '量子回路']
    };

    /* Canvas2D の動画内 24 事例アイコン描画関数をそのままインライン SVG へ変換するレコーダー */
    var glyphSvgCache = {};

    function escXml(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function fmtN(v) {
      return (Math.round(v * 10) / 10).toString();
    }

    function createSvgRecorder() {
      var elems = [];
      var cmds = [];
      var hasSubpath = false;
      var m = [1, 0, 0, 1, 0, 0];
      var stack = [];
      var dash = [];

      var rec = {
        strokeStyle: 'currentColor',
        fillStyle: 'currentColor',
        lineWidth: 1.5,
        lineCap: 'round',
        lineJoin: 'round',
        globalAlpha: 1,
        font: '700 10px sans-serif',
        textAlign: 'center',
        textBaseline: 'middle'
      };

      function pt(x, y) {
        return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
      }

      function scaleFactor() {
        var sx = Math.hypot(m[0], m[1]);
        var sy = Math.hypot(m[2], m[3]);
        return (sx + sy) * 0.5 || 1;
      }

      function normColor(col) {
        var s = String(col || '').trim().toLowerCase();
        if (s === '#f7f4ec' || s === '#fbf9f2' || s === '#efece2' || s === '#fff' || s === '#ffffff') return col;
        if (s === 'none' || s === 'transparent') return 'none';
        return 'currentColor';
      }

      rec.save = function () {
        stack.push({
          m: m.slice(),
          strokeStyle: rec.strokeStyle,
          fillStyle: rec.fillStyle,
          lineWidth: rec.lineWidth,
          lineCap: rec.lineCap,
          lineJoin: rec.lineJoin,
          globalAlpha: rec.globalAlpha,
          font: rec.font,
          textAlign: rec.textAlign,
          textBaseline: rec.textBaseline,
          dash: dash.slice()
        });
      };

      rec.restore = function () {
        var st = stack.pop();
        if (!st) return;
        m = st.m;
        rec.strokeStyle = st.strokeStyle;
        rec.fillStyle = st.fillStyle;
        rec.lineWidth = st.lineWidth;
        rec.lineCap = st.lineCap;
        rec.lineJoin = st.lineJoin;
        rec.globalAlpha = st.globalAlpha;
        rec.font = st.font;
        rec.textAlign = st.textAlign;
        rec.textBaseline = st.textBaseline;
        dash = st.dash;
      };

      rec.translate = function (tx, ty) {
        m[4] += m[0] * tx + m[2] * ty;
        m[5] += m[1] * tx + m[3] * ty;
      };

      rec.rotate = function (ang) {
        var c = Math.cos(ang), s = Math.sin(ang);
        var a = m[0], b = m[1], cc = m[2], d = m[3];
        m[0] = a * c + cc * s;
        m[1] = b * c + d * s;
        m[2] = -a * s + cc * c;
        m[3] = -b * s + d * c;
      };

      rec.scale = function (sx, sy) {
        if (sy === undefined) sy = sx;
        m[0] *= sx; m[1] *= sx;
        m[2] *= sy; m[3] *= sy;
      };

      rec.setLineDash = function (arr) {
        dash = Array.isArray(arr) ? arr.slice() : [];
      };

      rec.getLineDash = function () {
        return dash.slice();
      };

      rec.beginPath = function () {
        cmds = [];
        hasSubpath = false;
      };

      rec.moveTo = function (x, y) {
        var p = pt(x, y);
        cmds.push('M' + fmtN(p[0]) + ' ' + fmtN(p[1]));
        hasSubpath = true;
      };

      rec.lineTo = function (x, y) {
        var p = pt(x, y);
        cmds.push((hasSubpath ? 'L' : 'M') + fmtN(p[0]) + ' ' + fmtN(p[1]));
        hasSubpath = true;
      };

      rec.quadraticCurveTo = function (cpx, cpy, x, y) {
        var p1 = pt(cpx, cpy), p2 = pt(x, y);
        cmds.push('Q' + fmtN(p1[0]) + ' ' + fmtN(p1[1]) + ' ' + fmtN(p2[0]) + ' ' + fmtN(p2[1]));
        hasSubpath = true;
      };

      rec.bezierCurveTo = function (cp1x, cp1y, cp2x, cp2y, x, y) {
        var p1 = pt(cp1x, cp1y), p2 = pt(cp2x, cp2y), p3 = pt(x, y);
        cmds.push('C' + fmtN(p1[0]) + ' ' + fmtN(p1[1]) + ' ' + fmtN(p2[0]) + ' ' + fmtN(p2[1]) + ' ' + fmtN(p3[0]) + ' ' + fmtN(p3[1]));
        hasSubpath = true;
      };

      rec.closePath = function () {
        if (cmds.length) cmds.push('Z');
      };

      rec.arc = function (cx, cy, r, a0, a1, ccw) {
        rec.ellipse(cx, cy, r, r, 0, a0, a1, ccw);
      };

      rec.ellipse = function (cx, cy, rx, ry, rot, a0, a1, ccw) {
        var diff = a1 - a0;
        var full = Math.abs(diff) >= Math.PI * 2 - 1e-4;
        if (full) {
          diff = ccw ? -Math.PI * 2 : Math.PI * 2;
        } else {
          if (ccw && diff > 0) diff -= Math.PI * 2;
          if (!ccw && diff < 0) diff += Math.PI * 2;
        }
        var steps = Math.max(8, Math.ceil(Math.abs(diff) / (Math.PI / 14)));
        var cr = Math.cos(rot || 0), sr = Math.sin(rot || 0);
        for (var i = 0; i <= steps; i++) {
          var a = a0 + diff * (i / steps);
          var lx = rx * Math.cos(a), ly = ry * Math.sin(a);
          var wx = cx + lx * cr - ly * sr;
          var wy = cy + lx * sr + ly * cr;
          var p = pt(wx, wy);
          if (i === 0) {
            cmds.push((hasSubpath ? 'L' : 'M') + fmtN(p[0]) + ' ' + fmtN(p[1]));
            hasSubpath = true;
          } else {
            cmds.push('L' + fmtN(p[0]) + ' ' + fmtN(p[1]));
          }
        }
        if (full) cmds.push('Z');
      };

      rec.rect = function (x, y, w, h) {
        var p1 = pt(x, y), p2 = pt(x + w, y), p3 = pt(x + w, y + h), p4 = pt(x, y + h);
        cmds.push('M' + fmtN(p1[0]) + ' ' + fmtN(p1[1]) +
          'L' + fmtN(p2[0]) + ' ' + fmtN(p2[1]) +
          'L' + fmtN(p3[0]) + ' ' + fmtN(p3[1]) +
          'L' + fmtN(p4[0]) + ' ' + fmtN(p4[1]) + 'Z');
        hasSubpath = true;
      };

      rec.roundRect = function (x, y, w, h, radii) {
        var r = Array.isArray(radii) ? (radii[0] || 0) : (radii || 0);
        r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
        rec.moveTo(x + r, y);
        rec.lineTo(x + w - r, y);
        rec.quadraticCurveTo(x + w, y, x + w, y + r);
        rec.lineTo(x + w, y + h - r);
        rec.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        rec.lineTo(x + r, y + h);
        rec.quadraticCurveTo(x, y + h, x, y + h - r);
        rec.lineTo(x, y + r);
        rec.quadraticCurveTo(x, y, x + r, y);
        rec.closePath();
      };

      rec.stroke = function () {
        if (!cmds.length) return;
        var col = normColor(rec.strokeStyle);
        if (col === 'none') return;
        var lw = Math.max(0.8, Math.min(3.2, (rec.lineWidth || 1.5) * scaleFactor()));
        var attr = 'd="' + cmds.join('') + '" fill="none" stroke="' + col + '" stroke-width="' + fmtN(lw) +
          '" stroke-linecap="' + (rec.lineCap || 'round') + '" stroke-linejoin="' + (rec.lineJoin || 'round') + '"';
        if (dash.length) attr += ' stroke-dasharray="' + dash.map(fmtN).join(' ') + '"';
        if (rec.globalAlpha < 0.99) attr += ' opacity="' + fmtN(clamp(rec.globalAlpha, 0, 1)) + '"';
        elems.push('<path ' + attr + '/>');
      };

      rec.fill = function () {
        if (!cmds.length) return;
        var col = normColor(rec.fillStyle);
        if (col === 'none') return;
        var attr = 'd="' + cmds.join('') + '" fill="' + col + '" stroke="none"';
        if (rec.globalAlpha < 0.99) attr += ' opacity="' + fmtN(clamp(rec.globalAlpha, 0, 1)) + '"';
        elems.push('<path ' + attr + '/>');
      };

      rec.strokeRect = function (x, y, w, h) {
        var prev = cmds, prevSub = hasSubpath;
        cmds = []; hasSubpath = false;
        rec.rect(x, y, w, h);
        rec.stroke();
        cmds = prev; hasSubpath = prevSub;
      };

      rec.fillRect = function (x, y, w, h) {
        var prev = cmds, prevSub = hasSubpath;
        cmds = []; hasSubpath = false;
        rec.rect(x, y, w, h);
        rec.fill();
        cmds = prev; hasSubpath = prevSub;
      };

      rec.fillText = function (str, x, y) {
        var s = String(str == null ? '' : str);
        if (!s) return;
        var p = pt(x, y);
        var fm = String(rec.font || '').match(/(\d+(?:\.\d+)?)px/);
        var fsz = fm ? parseFloat(fm[1]) * scaleFactor() : 9;
        var bold = /bold|[6-9]00/.test(String(rec.font || ''));
        var anchor = rec.textAlign === 'left' ? 'start' : (rec.textAlign === 'right' ? 'end' : 'middle');
        var col = normColor(rec.fillStyle);
        var attr = 'x="' + fmtN(p[0]) + '" y="' + fmtN(p[1]) + '" font-size="' + fmtN(Math.max(6, fsz)) +
          '" font-weight="' + (bold ? '700' : '600') + '" text-anchor="' + anchor +
          '" dominant-baseline="central" fill="' + col + '" font-family="system-ui,sans-serif"';
        if (rec.globalAlpha < 0.99) attr += ' opacity="' + fmtN(clamp(rec.globalAlpha, 0, 1)) + '"';
        elems.push('<text ' + attr + '>' + escXml(s) + '</text>');
      };

      rec.measureText = function (str) {
        return { width: String(str == null ? '' : str).length * 7 };
      };

      rec.toSvg = function () {
        return '<svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true" focusable="false">' +
          elems.join('') + '</svg>';
      };

      return rec;
    }

    function renderGlossarySvg(unitKey, index) {
      var cacheKey = unitKey + ':' + index;
      if (glyphSvgCache[cacheKey]) return glyphSvgCache[cacheKey];

      var rec = createSvgRecorder();
      var origCtx = ctx;
      try {
        ctx = rec;
        if (unitKey === 'diff' && typeof s6ExGlyph === 'function') {
          s6ExGlyph(index, 18, 18, 25, 'currentColor', 1);
        } else if (unitKey === 'integ' && typeof i6ExGlyph === 'function') {
          i6ExGlyph(index, 18, 18, 25, 'currentColor', 1);
        } else if (unitKey === 'quad' && typeof q6ExGlyph === 'function') {
          rec.strokeStyle = 'currentColor';
          rec.fillStyle = 'currentColor';
          rec.lineWidth = 1.6;
          q6ExGlyph(index, rec, 18, 18, 12.5);
        } else {
          var u = UNITS[unitKey];
          if (u && typeof u.exGlyph === 'function') {
            rec.strokeStyle = 'currentColor';
            rec.fillStyle = 'currentColor';
            rec.lineWidth = 1.6;
            u.exGlyph(index, rec, 18, 18, 12.5);
          }
        }
      } catch (e) {
        /* 描画例外時は空SVGにフォールバック */
      } finally {
        ctx = origCtx;
      }
      var svg = rec.toSvg();
      glyphSvgCache[cacheKey] = svg;
      return svg;
    }

    var glossaryPrevMode = 'paused';
    function openGlossary(unitKey, focusIndex) {
      if (!glossaryModal || !glossaryGrid || !glossaryDetail) return;
      var labels = UNIT_GLOSSARY_LABELS[unitKey];
      var bucket = (typeof GLOSSARY_DATA !== 'undefined' && GLOSSARY_DATA[unitKey]) ? GLOSSARY_DATA[unitKey] : {};
      var u = UNITS[unitKey];
      if (!labels || !labels.length) return;
      glossaryPrevMode = mode;
      if (mode === 'playing') pausePlayback();
      glossaryTitle.textContent = (u ? (u.short || u.title) : unitKey) + ' — 世の中の24事例ミニ図鑑';
      glossaryGrid.innerHTML = '';

      function showItem(i) {
        var lb = labels[i];
        var item = bucket[lb];
        var svg = renderGlossarySvg(unitKey, i);
        var whatTxt = (item && item.what) ? item.what : '';
        var exTxt = (item && item.ex) ? item.ex : '';
        glossaryDetail.innerHTML =
          '<div class="glossary-detail__head">' +
            '<span class="glossary-detail__icon">' + svg + '</span>' +
            '<span class="glossary-detail__title">' + (i + 1) + '. ' + escXml(lb) + '</span>' +
          '</div>' +
          '<p class="glossary-detail__what">' + escXml(whatTxt) + '</p>' +
          (exTxt
            ? ('<p class="glossary-detail__ex"><span class="glossary-detail__ex-tag">具体例</span>' + escXml(exTxt) + '</p>')
            : '');
        var btns = glossaryGrid.querySelectorAll('.glossary-item');
        for (var k = 0; k < btns.length; k++) btns[k].classList.toggle('is-active', k === i);
      }

      for (var i = 0; i < labels.length; i++) {
        (function (idx2) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'glossary-item';
          b.innerHTML =
            '<span class="glossary-item__icon">' + renderGlossarySvg(unitKey, idx2) + '</span>' +
            '<span class="glossary-item__label">' + escXml(labels[idx2]) + '</span>';
          b.addEventListener('click', function () { showItem(idx2); });
          glossaryGrid.appendChild(b);
        }(i));
      }
      showItem(typeof focusIndex === 'number' && focusIndex >= 0 && focusIndex < labels.length ? focusIndex : 0);
      glossaryModal.hidden = false;
      syncStageOverlay();
    }

    function closeGlossary() {
      if (!glossaryModal || glossaryModal.hidden) return;
      glossaryModal.hidden = true;
      syncStageOverlay();
      if (glossaryPrevMode === 'playing' && mode === 'paused') resumePlayback();
    }

    if (glossaryBtn) glossaryBtn.addEventListener('click', function () { openGlossary(UNIT, 0); });
    if (openGlossaryBtn) openGlossaryBtn.addEventListener('click', function () { openGlossary(UNIT, 0); });
    if (closeGlossaryBtn) closeGlossaryBtn.addEventListener('click', closeGlossary);

    /* Scene 6 の 24 事例ステップ表示中にキャンバス上のタイルをタップすると該当解説を開く */
    canvas.addEventListener('click', function (ev) {
      if (mode !== 'playing' && mode !== 'paused') return;
      var st = STEPS[idx];
      if (!st || !/-many$/.test(st.id || '')) return;
      var rect = canvas.getBoundingClientRect();
      if (!rect || rect.width < 1 || rect.height < 1) return;
      var px = (ev.clientX - rect.left) * (W / rect.width);
      var py = (ev.clientY - rect.top) * (H / rect.height);
      var mobile = W < 560;
      var cols = mobile ? 4 : 6, rows = mobile ? 6 : 4;
      var gx0 = W * 0.05, gx1 = W * 0.95;
      var gy0 = H * 0.14, gy1 = H * 0.94;
      if (px < gx0 || px > gx1 || py < gy0 || py > gy1) return;
      var c = clamp(Math.floor((px - gx0) / ((gx1 - gx0) / cols)), 0, cols - 1);
      var r = clamp(Math.floor((py - gy0) / ((gy1 - gy0) / rows)), 0, rows - 1);
      var ti = r * cols + c;
      if (ti >= 0 && ti < 24) openGlossary(UNIT, ti);
    });

    /* ---- 6. 終了画面の「次に見るとつながるおすすめ単元」 ---- */
    var RELATED_UNITS = {
      diff: [{ key: 'integ', why: '微分のちょうど逆の計算' }, { key: 'limit', why: '接線の極限を深く知る' }],
      integ: [{ key: 'diff', why: '積分の逆・変化の勢い' }, { key: 'stat', why: '面積＝確率から統計へ' }],
      quad: [{ key: 'conic', why: '放物線の仲間（楕円・双曲線）' }, { key: 'diff', why: '頂点を傾きゼロで探す' }],
      trig: [{ key: 'complex', why: '回転をかけ算にする世界' }, { key: 'vec', why: '角度と内積がつながる' }],
      explog: [{ key: 'napier', why: '連続成長の基準・ネイピア数 e へ' }, { key: 'seq', why: '等比数列と複利がつながる' }],
      seq: [{ key: 'limit', why: '無限に続けた先の極限へ' }, { key: 'explog', why: '倍々成長と対数の見方' }],
      limit: [{ key: 'napier', why: 'ネイピア数 e をじっくり掘り下げる' }, { key: 'diff', why: '極限から生まれる微分' }],
      napier: [{ key: 'diff', why: '微分しても変わらない性質を使う' }, { key: 'complex', why: 'オイラーの公式で波と回転へ' }],
      prob: [{ key: 'stat', why: '確率からデータ推定・検定へ' }, { key: 'integ', why: '釣鐘カーブの面積を読む' }],
      stat: [{ key: 'prob', why: '偶然の土台にある確率' }, { key: 'quad', why: '最小二乗法と放物線' }],
      num: [{ key: 'logic', why: '2進法と論理回路がつながる' }, { key: 'matnet', why: '暗号と逆行列のつながり' }],
      logic: [{ key: 'num', why: '論理回路が動かす2進法' }, { key: 'geom', why: '不等式が作る領域と計画' }],
      geom: [{ key: 'vec', why: '座標から矢印の計算へ' }, { key: 'conic', why: '円の方程式から2次曲線へ' }],
      vec: [{ key: 'matnet', why: '矢印を束ねて動かす行列へ' }, { key: 'trig', why: '内積と cos のつながり' }],
      conic: [{ key: 'quad', why: '放物線の基本と焦点' }, { key: 'geom', why: '軌跡と座標の考え方' }],
      complex: [{ key: 'trig', why: '回転とサイン波の土台' }, { key: 'matnet', why: '回転変換と行列のつながり' }],
      matnet: [{ key: 'vec', why: '行列が動かすベクトル' }, { key: 'diff', why: 'AI学習の誤差を減らす微分' }]
    };

    function renderRelatedUnits(unitKey) {
      if (!relatedBox || !relatedList) return;
      var rel = RELATED_UNITS[unitKey];
      relatedList.innerHTML = '';
      if (!rel || !rel.length) { relatedBox.hidden = true; return; }
      for (var i = 0; i < rel.length; i++) {
        (function (item) {
          var u = UNITS[item.key];
          if (!u) return;
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn';
          b.textContent = (u.short || u.title) + '（' + item.why + '）→';
          b.addEventListener('click', function () {
            closeGlossary();
            selectUnit(item.key, voiceOn);
          });
          relatedList.appendChild(b);
        }(rel[i]));
      }
      relatedBox.hidden = false;
    }

    /* ---- 7. コアフック登録 ---- */
    ENH.onSetMode = function (m, showChrome) {
      if (rewindBtn) rewindBtn.hidden = !showChrome;
      if (forwardBtn) forwardBtn.hidden = !showChrome;
      if (rateBtn) rateBtn.hidden = !showChrome;
      if (memoBtn) memoBtn.hidden = !showChrome;
      if (glossaryBtn) glossaryBtn.hidden = !showChrome;
      if (!showChrome) {
        hideQuiz();
        if (mathMemo) mathMemo.hidden = true;
        if (glossaryModal) glossaryModal.hidden = true;
      }
      if (m !== 'waiting' && missionBadge) missionBadge.hidden = true;
    };

    ENH.onGoStep = function (st) {
      setupQuiz(st);
      updateMathMemo(st);
      if (missionBadge) missionBadge.hidden = true;
      confetti = [];
    };

    ENH.onEnterWaiting = function (st) {
      hideQuiz();
      updateMathMemo(st);
      setupMission(promptKind());
    };

    ENH.onFinish = function (unitKey) {
      hideQuiz();
      renderRelatedUnits(unitKey);
    };

    ENH.onReturnToUnits = function () {
      hideQuiz();
      closeGlossary();
      memoOpen = false;
      if (memoBtn) {
        memoBtn.classList.remove('ctrl--active');
        memoBtn.setAttribute('aria-expanded', 'false');
      }
      if (mathMemo) mathMemo.hidden = true;
      if (relatedBox) relatedBox.hidden = true;
      confetti = [];
    };

    ENH.onFrame = function (dt, st, localMs) {
      /* クイズの自動答え合わせ（ステップ終盤 68% 地点） */
      if (activeQuizId && !quizRevealed && st && st.id === activeQuizId && mode === 'playing') {
        var slot = slotOf(st);
        if (slot > 0 && localMs >= slot * 0.68) revealQuiz();
      }
      /* 体験待機中のミッション達成判定 */
      if (mode === 'waiting') checkMission();
      /* 紙吹雪の更新 */
      if (confetti.length) {
        var alive = [];
        for (var i = 0; i < confetti.length; i++) {
          var p = confetti[i];
          p.life += dt;
          if (p.life < p.maxLife) {
            p.x += p.vx * (dt / 1000);
            p.y += p.vy * (dt / 1000);
            p.vy += 320 * (dt / 1000);
            alive.push(p);
          }
        }
        confetti = alive;
      }
    };

    ENH.onDrawOverlay = function () {
      if (!confetti.length) return;
      ctx.save();
      for (var i = 0; i < confetti.length; i++) {
        var p = confetti[i];
        var al = clamp(1 - p.life / p.maxLife, 0, 1);
        ctx.globalAlpha = al;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
  }());
