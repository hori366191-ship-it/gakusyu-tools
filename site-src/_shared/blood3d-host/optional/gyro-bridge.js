(function (root) {
  'use strict';

  // Blood 3D 共通ホスト：任意ジャイロ視差＆ブラウザ権限防衛モジュール（Blood3DHost.gyro）
  // 3D クォータニオン右 twist 分解・ソフトリセンター・prefers-reduced-motion 最優先抑止・
  // 非 Apple 端末（Chrome 151+ 含む）の起動時サイレント自動許可・iPadOS 案 A トリガー・
  // 共有端末（storageEnabled === false）での localStorage 非読み書きガードを提供する。

  const GYRO_DEADZONE_DEG = 0.6;
  const GYRO_CLAMP_DEG = 5.0;
  const GYRO_CLAMP_RAD = GYRO_CLAMP_DEG * Math.PI / 180;
  const GYRO_YAW_CLAMP_DEG = 3.0;
  const GYRO_YAW_CLAMP_RAD = GYRO_YAW_CLAMP_DEG * Math.PI / 180;
  // ソフトリセンター余裕帯（縦 ±12° / 横 ±6° を超えた分だけ基準クォータニオンを静かに追従させる）
  const GYRO_RECENTER_PITCH_DEG = 12.0;
  const GYRO_RECENTER_YAW_DEG = 6.0;
  // ヒステリシス送信閾値（稼働中追従: 約 0.23° / スリープ起床: 約 0.45°）
  const GYRO_FOLLOW_THRESHOLD_RAD = 0.23 * Math.PI / 180;
  const GYRO_WAKE_THRESHOLD_RAD = 0.45 * Math.PI / 180;
  // ジャイロ許可履歴の端末ローカル永続化既定キー（クラウド同期対象外）
  const GYRO_GRANTED_STORAGE_KEY = 'blood3d_gyro_granted_v1';

  // クォータニオン正規化
  function gyroQuatNorm(q) {
    const len = Math.hypot(q.w, q.x, q.y, q.z);
    if (!(len > 1e-12) || !Number.isFinite(len)) return { w: 1, x: 0, y: 0, z: 0 };
    const inv = 1 / len;
    return { w: q.w * inv, x: q.x * inv, y: q.y * inv, z: q.z * inv };
  }

  // クォータニオン乗算
  function gyroQuatMul(a, b) {
    return {
      w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
      x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
      y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
      z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    };
  }

  // クォータニオン共役
  function gyroQuatConj(q) {
    return { w: q.w, x: -q.x, y: -q.y, z: -q.z };
  }

  // XY 回転ベクトルからクォータニオンを生成
  function gyroQuatFromXYRotVec(rx, ry) {
    const ang = Math.hypot(rx, ry);
    if (!(ang > 1e-12)) return { w: 1, x: 0, y: 0, z: 0 };
    const half = ang * 0.5;
    const s = Math.sin(half) / ang;
    return { w: Math.cos(half), x: rx * s, y: ry * s, z: 0 };
  }

  // W3C DeviceOrientationEvent (Z-X'-Y'' 内因性回転) と screenAngle (0/90/180/270°) から画面ローカル姿勢クォータニオンを構成
  // alpha が null/非有限の環境では alpha=0 として安全にフォールバックする
  function deviceOrientationToScreenQuat(alpha, beta, gamma, screenAngle) {
    const deg2rad = Math.PI / 180;
    const a = (alpha !== null && alpha !== undefined && Number.isFinite(Number(alpha))) ? Number(alpha) * deg2rad : 0;
    const b = (beta !== null && beta !== undefined && Number.isFinite(Number(beta))) ? Number(beta) * deg2rad : 0;
    const g = (gamma !== null && gamma !== undefined && Number.isFinite(Number(gamma))) ? Number(gamma) * deg2rad : 0;
    const ang = ((Math.round((Number(screenAngle) || 0) / 90) * 90) % 360 + 360) % 360;
    const sRad = -ang * deg2rad;

    const ha = a * 0.5;
    const hb = b * 0.5;
    const hg = g * 0.5;
    const hs = sRad * 0.5;
    const qz = { w: Math.cos(ha), x: 0, y: 0, z: Math.sin(ha) };
    const qx = { w: Math.cos(hb), x: Math.sin(hb), y: 0, z: 0 };
    const qy = { w: Math.cos(hg), x: 0, y: Math.sin(hg), z: 0 };
    const qs = { w: Math.cos(hs), x: 0, y: 0, z: Math.sin(hs) };
    const qDev = gyroQuatMul(gyroQuatMul(qz, qx), qy);
    return gyroQuatNorm(gyroQuatMul(qDev, qs));
  }

  // デッドゾーンとクランプの適用（-0 を正規化して 0 に揃える）
  function applyGyroDeadzoneClamp(rawDeg, dzDeg, clampDeg) {
    const mag = Math.max(0, Math.abs(rawDeg) - dzDeg);
    const eff = rawDeg < 0 && mag > 0 ? -mag : mag;
    const clamped = Math.max(-clampDeg, Math.min(clampDeg, eff));
    return clamped === 0 ? 0 : clamped;
  }

  // 3D クォータニオン相対回転（q_rel = conj(q_base) * q_scr）から縦ピッチ（±5°）と横「扉ひねり」（±3°）を算出。
  // 画面法線回り（ハンドル回し wz）は右 twist 分解（q_rel = q_swing * q_twist）で完全分離・無視し、
  // 縦や斜めに傾いた状態からハンドルを回しても pitch / yaw へのクロストーク漏れを厳密 0 に抑える。
  // 余裕帯（縦 ±12° / 横 ±6°）を超えた分だけ基準クォータニオンを静かに追従させる（静止中・余裕帯内は不変）。
  function computeGyroTiltQuat(alpha, beta, gamma, screenAngle, baseQuat, deadzoneDeg) {
    const rad2deg = 180 / Math.PI;
    const deg2rad = Math.PI / 180;
    const qScr = deviceOrientationToScreenQuat(alpha, beta, gamma, screenAngle);
    const baseValid = !!(baseQuat && typeof baseQuat === 'object'
      && Number.isFinite(baseQuat.w) && Number.isFinite(baseQuat.x)
      && Number.isFinite(baseQuat.y) && Number.isFinite(baseQuat.z));
    if (!baseValid) {
      return {
        pitchRad: 0,
        yawRad: 0,
        pitchDeg: 0,
        yawDeg: 0,
        rawPitchDeg: 0,
        rawYawDeg: 0,
        rawRollDeg: 0,
        baseQuat: qScr,
        recentered: false,
      };
    }
    const baseNorm = gyroQuatNorm(baseQuat);
    let qRel = gyroQuatNorm(gyroQuatMul(gyroQuatConj(baseNorm), qScr));
    if (qRel.w < 0) qRel = { w: -qRel.w, x: -qRel.x, y: -qRel.y, z: -qRel.z };

    // 右 twist 分解: q_rel = q_swing(X_scr, Y_scr) * q_twist(Z_scr)
    // 任意の縦・横傾き状態から画面法線回り（ハンドル回し）を行っても pitch / yaw への漏れは厳密 0
    const twLen = Math.hypot(qRel.w, qRel.z);
    const qTwist = twLen > 1e-8
      ? { w: qRel.w / twLen, x: 0, y: 0, z: qRel.z / twLen }
      : { w: 1, x: 0, y: 0, z: 0 };
    const rawRollDeg = 2 * Math.atan2(qTwist.z, qTwist.w) * rad2deg;
    let qSwing = gyroQuatNorm(gyroQuatMul(qRel, gyroQuatConj(qTwist)));
    if (qSwing.w < 0) qSwing = { w: -qSwing.w, x: -qSwing.x, y: -qSwing.y, z: -qSwing.z };

    const sinHalf = Math.hypot(qSwing.x, qSwing.y, qSwing.z);
    const scale = sinHalf > 1e-8 ? ((2 * Math.atan2(sinHalf, qSwing.w)) / sinHalf) : 0;
    const rawPitchDeg = qSwing.x * scale * rad2deg;
    const rawYawDeg = qSwing.y * scale * rad2deg;

    // ソフトリセンター：余裕帯（縦 ±12° / 横 ±6°）を超えた分だけ基準クォータニオンを追従（帯内・境界の微小丸め誤差では動かさない）
    let nextBase = baseQuat;
    let recentered = false;
    if (Math.abs(rawPitchDeg) > GYRO_RECENTER_PITCH_DEG + 1e-4 || Math.abs(rawYawDeg) > GYRO_RECENTER_YAW_DEG + 1e-4) {
      const clampedX = Math.max(-GYRO_RECENTER_PITCH_DEG, Math.min(GYRO_RECENTER_PITCH_DEG, rawPitchDeg));
      const clampedY = Math.max(-GYRO_RECENTER_YAW_DEG, Math.min(GYRO_RECENTER_YAW_DEG, rawYawDeg));
      const qClampedSwing = gyroQuatFromXYRotVec(clampedX * deg2rad, clampedY * deg2rad);
      nextBase = gyroQuatNorm(gyroQuatMul(qScr, gyroQuatConj(qClampedSwing)));
      recentered = true;
    }

    const dzRaw = Number(deadzoneDeg);
    const dz = Number.isFinite(dzRaw) ? Math.max(0, Math.abs(dzRaw)) : GYRO_DEADZONE_DEG;
    const pitchDeg = applyGyroDeadzoneClamp(rawPitchDeg, dz, GYRO_CLAMP_DEG);
    const yawDeg = applyGyroDeadzoneClamp(rawYawDeg, dz, GYRO_YAW_CLAMP_DEG);
    return {
      pitchRad: pitchDeg * deg2rad,
      yawRad: yawDeg * deg2rad,
      pitchDeg,
      yawDeg,
      rawPitchDeg: rawPitchDeg === 0 ? 0 : rawPitchDeg,
      rawYawDeg: rawYawDeg === 0 ? 0 : rawYawDeg,
      rawRollDeg: rawRollDeg === 0 ? 0 : rawRollDeg,
      baseQuat: nextBase,
      recentered,
    };
  }

  // ジャイロ送信ヒステリシス判定（スリープ中は約 0.45° 超で起床、稼働中は約 0.23° 超で追従送信）
  function shouldSendGyroTilt(pitchRad, yawRad, lastPitchRad, lastYawRad, isSleeping) {
    const th = isSleeping ? GYRO_WAKE_THRESHOLD_RAD : GYRO_FOLLOW_THRESHOLD_RAD;
    return Math.abs(pitchRad - lastPitchRad) > th || Math.abs(yawRad - lastYawRad) > th;
  }

  // iPadOS / iOS 向け傾きセンサー権限行の表示モデルを解決する（requiresPermission 時のみ表示）
  function resolveGyroPermissionBanner(opts) {
    const st = opts || {};
    const requiresPerm = !!st.requiresPermission;
    const permState = String(st.permissionState || 'idle');
    const retryBlocked = !!st.retryBlocked;
    const standalone = !!st.standalone;
    if (!requiresPerm) {
      return { visible: false, message: '', showRetry: false, retryLabel: '再確認', hint: '' };
    }
    if (permState === 'reduced') {
      return {
        visible: true,
        message: '「視差効果を減らす」がオンのため傾きは無効です',
        showRetry: false,
        retryLabel: '再確認',
        hint: '',
      };
    }
    if (permState === 'granted') {
      return {
        visible: true,
        message: '許可済み',
        showRetry: false,
        retryLabel: '再確認',
        hint: '',
      };
    }
    if (permState === 'idle') {
      return {
        visible: true,
        message: '未確認',
        showRetry: true,
        retryLabel: '確認する',
        hint: '',
      };
    }
    if (permState === 'denied' || permState === 'error') {
      return {
        visible: true,
        message: '傾きの許可がオフです',
        showRetry: true,
        retryLabel: '再確認',
        hint: retryBlocked
          ? (standalone
            ? 'アプリを下からスワイプで完全終了し、開き直してください'
            : 'このタブを閉じて、新しいタブで開き直してください')
          : '',
      };
    }
    return { visible: false, message: '', showRetry: false, retryLabel: '再確認', hint: '' };
  }

  // 診断 HUD の GYRO 状態ラベル表記を整形する
  function formatGyroDiagState(permState) {
    const s = String(permState || 'idle');
    if (s === 'unsupported') return 'off';
    return s;
  }

  // iOS / iPadOS（デスクトップ UA の iPadOS 13+ を含む）の Apple タッチ端末判定
  function isAppleTouchDevice(nav) {
    const n = nav || (typeof window !== 'undefined' && window && window.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
    if (!n) return false;
    const ua = String(n.userAgent == null ? '' : n.userAgent);
    const platform = String(n.platform == null ? '' : n.platform);
    const maxTouchPoints = Number(n.maxTouchPoints) || 0;
    if (/iPhone|iPad|iPod/i.test(ua)) return true;
    if ((/Mac/i.test(platform) || /Macintosh/i.test(ua)) && maxTouchPoints > 1) return true;
    return false;
  }

  // スタンドアロン表示（PWA ホーム画面起動）判定
  function isStandaloneDisplayMode(win) {
    const w = win || (typeof window !== 'undefined' ? window : null);
    if (!w) return false;
    try {
      if (w.navigator && w.navigator.standalone === true) return true;
      if (typeof w.matchMedia === 'function' && w.matchMedia('(display-mode: standalone)').matches) return true;
    } catch (_) {}
    return false;
  }

  // ストレージ設定を解決（storageEnabled === false の共有端末では localStorage へ一切触らない）
  function resolveGrantStorageOptions(opts) {
    if (typeof opts === 'string') {
      return { storageEnabled: true, storageKey: opts || GYRO_GRANTED_STORAGE_KEY };
    }
    const o = opts || {};
    return {
      storageEnabled: o.storageEnabled !== false,
      storageKey: (typeof o.storageKey === 'string' && o.storageKey) ? o.storageKey : GYRO_GRANTED_STORAGE_KEY,
    };
  }

  function getGyroGrantStorage(storage, opts) {
    const o = resolveGrantStorageOptions(opts);
    if (!o.storageEnabled || storage === false) return null;
    if (storage) return storage;
    try {
      if (typeof window !== 'undefined' && window && window.localStorage) return window.localStorage;
    } catch (_) {}
    try {
      if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
    } catch (_) {}
    return null;
  }

  function hasStoredGyroGrant(storage, opts) {
    const o = resolveGrantStorageOptions(opts);
    if (!o.storageEnabled || storage === false) return false;
    try {
      const st = getGyroGrantStorage(storage, o);
      return !!(st && typeof st.getItem === 'function' && st.getItem(o.storageKey) === '1');
    } catch (_) {
      return false;
    }
  }

  function saveStoredGyroGrant(storage, opts) {
    const o = resolveGrantStorageOptions(opts);
    if (!o.storageEnabled || storage === false) return;
    try {
      const st = getGyroGrantStorage(storage, o);
      if (st && typeof st.setItem === 'function') st.setItem(o.storageKey, '1');
    } catch (_) {}
  }

  function clearStoredGyroGrant(storage, opts) {
    const o = resolveGrantStorageOptions(opts);
    if (!o.storageEnabled || storage === false) return;
    try {
      const st = getGyroGrantStorage(storage, o);
      if (st && typeof st.removeItem === 'function') st.removeItem(o.storageKey);
    } catch (_) {}
  }

  // ジャイロ制御ランタイム（prefers-reduced-motion 最優先抑止・Chrome 151+ 0タップ自動有効化・
  // iPadOS 案 A 同期トリガー＋過去許可復元＋拒否時環境別復帰案内・rAF 合流＋起床ヒステリシス）
  function createGyroBridge(config) {
    const cfg = config || {};
    const win = cfg.win !== undefined ? cfg.win : (typeof window !== 'undefined' ? window : null);
    const doc = cfg.doc !== undefined ? cfg.doc : (typeof document !== 'undefined' ? document : null);
    const nav = cfg.nav !== undefined ? cfg.nav : (win && win.navigator ? win.navigator : (typeof navigator !== 'undefined' ? navigator : null));
    const storageEnabled = cfg.storageEnabled !== false;
    const storageKey = (typeof cfg.storageKey === 'string' && cfg.storageKey) ? cfg.storageKey : GYRO_GRANTED_STORAGE_KEY;
    const injectedStorage = cfg.storage !== undefined ? cfg.storage : null;
    const retryButtonSelector = typeof cfg.retryButtonSelector === 'string' ? cfg.retryButtonSelector : '#btn-tilt-perm-retry';
    const deadzoneDeg = cfg.deadzoneDeg;
    const getIsSleeping = typeof cfg.isSleeping === 'function' ? cfg.isSleeping : () => false;
    const getIsStandalone = typeof cfg.isStandalone === 'function' ? cfg.isStandalone : () => isStandaloneDisplayMode(win);
    const onTilt = typeof cfg.onTilt === 'function' ? cfg.onTilt : null;
    const onWake = typeof cfg.onWake === 'function' ? cfg.onWake : null;
    const onUiUpdate = typeof cfg.onUiUpdate === 'function' ? cfg.onUiUpdate : null;
    const onRetryGranted = typeof cfg.onRetryGranted === 'function' ? cfg.onRetryGranted : null;

    let gyroTiltActive = false;
    let gyroBaseQuat = null;
    let pendingGyroEvent = null;
    let gyroPermissionAttempted = false;
    let gyroPermissionState = 'idle'; // 'idle' | 'unsupported' | 'auto' | 'granted' | 'denied' | 'error' | 'reduced'
    let gyroRetryBlocked = false;
    let storedGyroGestureAttached = false;
    let gyroLastSentRad = 0;
    let gyroLastSentYawRad = 0;
    let gyroRealEvents = 0;
    let gyroRealLastBeta = null;
    let gyroRealLastGamma = null;

    let reducedMotionMql = null;
    let reducedMotionCached = false;
    let reducedMotionInitialized = false;
    let reducedMotionHandler = null;

    function resolveStorage() {
      if (!storageEnabled) return null;
      if (injectedStorage) return injectedStorage;
      try {
        if (win && win.localStorage) return win.localStorage;
      } catch (_) {}
      return getGyroGrantStorage(null, { storageEnabled: true, storageKey });
    }

    function hasStoredGrant() {
      if (!storageEnabled) return false;
      return hasStoredGyroGrant(resolveStorage(), { storageEnabled: true, storageKey });
    }

    function saveStoredGrant() {
      if (!storageEnabled) return;
      saveStoredGyroGrant(resolveStorage(), { storageEnabled: true, storageKey });
    }

    function clearStoredGrant() {
      if (!storageEnabled) return;
      clearStoredGyroGrant(resolveStorage(), { storageEnabled: true, storageKey });
    }

    function hasDeviceOrientationApi() {
      return !!(win && typeof win.DeviceOrientationEvent !== 'undefined');
    }

    function requiresGyroPermission() {
      return hasDeviceOrientationApi()
        && typeof win.DeviceOrientationEvent.requestPermission === 'function';
    }

    function sendTiltZeroIfNeeded() {
      if (gyroLastSentRad !== 0 || gyroLastSentYawRad !== 0) {
        gyroLastSentRad = 0;
        gyroLastSentYawRad = 0;
        if (onTilt) {
          try { onTilt(0, 0, { pitchDeg: 0, yawDeg: 0, recentered: false, reduced: true }); } catch (_) {}
        }
      }
    }

    function isReducedMotionPreferred() {
      if (!reducedMotionInitialized) {
        reducedMotionInitialized = true;
        try {
          if (win && typeof win.matchMedia === 'function') {
            reducedMotionMql = win.matchMedia('(prefers-reduced-motion: reduce)');
            reducedMotionCached = !!(reducedMotionMql && reducedMotionMql.matches);
            if (reducedMotionMql && typeof reducedMotionMql.addEventListener === 'function') {
              reducedMotionHandler = (ev) => {
                reducedMotionCached = !!(ev && ev.matches);
                if (reducedMotionCached) {
                  pendingGyroEvent = null;
                  detachStoredGyroGrantGestureListeners();
                  sendTiltZeroIfNeeded();
                  if (gyroPermissionState !== 'idle' && gyroPermissionState !== 'unsupported') {
                    gyroPermissionState = 'reduced';
                    gyroRetryBlocked = false;
                  }
                } else if (gyroPermissionState === 'reduced') {
                  if (!requiresGyroPermission() || !isAppleTouchDevice(nav)) {
                    autoEnable();
                    return;
                  }
                  gyroPermissionState = gyroTiltActive ? 'granted' : (gyroPermissionAttempted ? 'denied' : 'idle');
                  if (gyroPermissionState === 'idle') attachStoredGyroGrantGestureListeners();
                }
                updateUi();
              };
              reducedMotionMql.addEventListener('change', reducedMotionHandler);
            }
          }
        } catch (_) {
          reducedMotionCached = false;
        }
      }
      return reducedMotionCached;
    }

    function currentScreenAngle() {
      if (!win) return 0;
      try {
        if (win.screen && win.screen.orientation && typeof win.screen.orientation.angle === 'number') {
          return win.screen.orientation.angle;
        }
        if (typeof win.orientation === 'number') return win.orientation;
      } catch (_) {}
      return 0;
    }

    function getUiModel() {
      return resolveGyroPermissionBanner({
        requiresPermission: requiresGyroPermission(),
        permissionState: gyroPermissionState,
        retryBlocked: gyroRetryBlocked,
        standalone: !!getIsStandalone(),
      });
    }

    function getState() {
      return {
        permissionState: gyroPermissionState,
        retryBlocked: !!gyroRetryBlocked,
        permissionAttempted: !!gyroPermissionAttempted,
        listenerActive: !!gyroTiltActive,
        requiresPermission: requiresGyroPermission(),
        reducedMotion: isReducedMotionPreferred(),
        standalone: !!getIsStandalone(),
        appleTouchDevice: isAppleTouchDevice(nav),
        storedGrant: hasStoredGrant(),
        storedGestureAttached: !!storedGyroGestureAttached,
        storageEnabled,
        lastSentPitchRad: gyroLastSentRad,
        lastSentYawRad: gyroLastSentYawRad,
        realEventsReceived: gyroRealEvents,
        realLastBeta: gyroRealLastBeta,
        realLastGamma: gyroRealLastGamma,
      };
    }

    function updateUi() {
      const model = getUiModel();
      if (onUiUpdate) {
        try { onUiUpdate(model, getState()); } catch (_) {}
      }
      return model;
    }

    function applyGyroEvent(ev, isSleeping) {
      if (!ev || !gyroTiltActive) return;
      if (isReducedMotionPreferred()) {
        sendTiltZeroIfNeeded();
        return;
      }
      const ang = currentScreenAngle();
      const res = computeGyroTiltQuat(ev.alpha, ev.beta, ev.gamma, ang, gyroBaseQuat, deadzoneDeg);
      gyroBaseQuat = res.baseQuat;
      if (shouldSendGyroTilt(res.pitchRad, res.yawRad, gyroLastSentRad, gyroLastSentYawRad, isSleeping)) {
        gyroLastSentRad = res.pitchRad;
        gyroLastSentYawRad = res.yawRad;
        if (onTilt) {
          try { onTilt(res.pitchRad, res.yawRad, res); } catch (_) {}
        }
        // スリープ中の大きな傾き（約 0.45° 超）でのみ起床させる
        if (isSleeping && onWake) {
          try { onWake(true); } catch (_) {}
        }
      }
    }

    function flushPending() {
      const ev = pendingGyroEvent;
      if (!ev) return;
      pendingGyroEvent = null;
      applyGyroEvent(ev, false);
    }

    function onDeviceOrientation(e) {
      if (!gyroTiltActive) return;
      gyroRealEvents++;
      gyroRealLastBeta = Number.isFinite(Number(e && e.beta)) ? Number(e.beta) : null;
      gyroRealLastGamma = Number.isFinite(Number(e && e.gamma)) ? Number(e.gamma) : null;
      if (isReducedMotionPreferred()) {
        pendingGyroEvent = null;
        sendTiltZeroIfNeeded();
        return;
      }
      const sample = {
        alpha: e ? e.alpha : null,
        beta: e ? e.beta : null,
        gamma: e ? e.gamma : null,
      };
      if (getIsSleeping()) {
        // スリープ中は rAF 停止中のため起床ヒステリシス閾値（約 0.45°）のみ判定する
        applyGyroEvent(sample, true);
        return;
      }
      // 稼働中は最新サンプルだけを保持し、rAF 先頭の flushPending() でフレームあたり最大 1 回に合流する
      pendingGyroEvent = sample;
    }

    function attachEvent() {
      if (gyroTiltActive) return true;
      if (isReducedMotionPreferred()) return false;
      if (!hasDeviceOrientationApi() || !win || typeof win.addEventListener !== 'function') return false;
      try {
        win.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
        gyroTiltActive = true;
        gyroBaseQuat = null;
        pendingGyroEvent = null;
        detachStoredGyroGrantGestureListeners();
        return true;
      } catch (_) {
        return false;
      }
    }

    // 過去許可済み端末の初回ユーザー操作で同期的にジャイロ許可を自動復元するフック
    function handleStoredGyroGrantGesture(ev) {
      if (gyroTiltActive || gyroPermissionAttempted || !requiresGyroPermission()) {
        detachStoredGyroGrantGestureListeners();
        return;
      }
      if (!hasStoredGrant()) {
        detachStoredGyroGrantGestureListeners();
        return;
      }
      const target = ev && ev.target;
      if (retryButtonSelector && target && typeof target.closest === 'function' && target.closest(retryButtonSelector)) {
        return;
      }
      detachStoredGyroGrantGestureListeners();
      requestPermission();
    }

    function attachStoredGyroGrantGestureListeners() {
      if (storedGyroGestureAttached) return;
      if (!doc || typeof doc.addEventListener !== 'function') return;
      if (gyroTiltActive || gyroPermissionAttempted || !requiresGyroPermission() || !hasStoredGrant()) return;
      if (isReducedMotionPreferred()) return;
      storedGyroGestureAttached = true;
      doc.addEventListener('touchend', handleStoredGyroGrantGesture, true);
      doc.addEventListener('click', handleStoredGyroGrantGesture, true);
    }

    function detachStoredGyroGrantGestureListeners() {
      if (!storedGyroGestureAttached) return;
      storedGyroGestureAttached = false;
      if (!doc || typeof doc.removeEventListener !== 'function') return;
      doc.removeEventListener('touchend', handleStoredGyroGrantGesture, true);
      doc.removeEventListener('click', handleStoredGyroGrantGesture, true);
    }

    // 起動時自動有効化：非 Apple 端末（Chrome 151+ 含む）ではサイレント許可を 1 回試みる
    function autoEnable() {
      if (!hasDeviceOrientationApi()) {
        gyroPermissionState = 'unsupported';
        updateUi();
        return;
      }
      if (isReducedMotionPreferred()) {
        gyroPermissionState = 'reduced';
        updateUi();
        return;
      }
      if (requiresGyroPermission()) {
        if (isAppleTouchDevice(nav)) {
          // iPadOS / iOS では起動直後の無操作 requestPermission() を叩かない（NotAllowedError / OS 拒否回避）
          attachStoredGyroGrantGestureListeners();
          updateUi();
          return;
        }
        // 非 Apple タッチ端末（Android Chrome 151+ 等）：起動時にサイレント許可を 1 回試みる
        // permissionAttempted は消費せず、要操作／拒否時は 'idle' のまま操作トリガーへ安全にフォールバックする
        let request;
        try {
          request = win.DeviceOrientationEvent.requestPermission();
        } catch (_) {
          attachStoredGyroGrantGestureListeners();
          updateUi();
          return;
        }
        if (request && typeof request.then === 'function') {
          request.then((response) => {
            if (isReducedMotionPreferred()) {
              gyroPermissionState = 'reduced';
            } else if (response === 'granted') {
              gyroPermissionState = 'granted';
              gyroRetryBlocked = false;
              attachEvent();
              saveStoredGrant();
            } else if (response === 'denied') {
              if (!gyroTiltActive) clearStoredGrant();
            } else if (!gyroTiltActive) {
              attachStoredGyroGrantGestureListeners();
            }
            updateUi();
          }, () => {
            if (!gyroTiltActive) attachStoredGyroGrantGestureListeners();
            updateUi();
          });
        } else if (request === 'granted') {
          gyroPermissionState = 'granted';
          gyroRetryBlocked = false;
          attachEvent();
          saveStoredGrant();
          updateUi();
        } else {
          if (request === 'denied') {
            clearStoredGrant();
          } else {
            attachStoredGyroGrantGestureListeners();
          }
          updateUi();
        }
        return;
      }
      attachEvent();
      gyroPermissionState = gyroTiltActive ? 'auto' : 'unsupported';
      updateUi();
    }

    // ユーザー操作の同期イベント直下（iPadOS 案 A トリガー）で 1 セッション 1 回だけ許可を要求
    function requestPermission() {
      try {
        if (!hasDeviceOrientationApi()) {
          gyroPermissionState = 'unsupported';
          updateUi();
          return;
        }
        if (!requiresGyroPermission()) {
          if (isReducedMotionPreferred()) {
            gyroPermissionState = 'reduced';
          } else {
            attachEvent();
            gyroPermissionState = gyroTiltActive ? 'auto' : 'unsupported';
          }
          updateUi();
          return;
        }
        if (gyroTiltActive) return;
        if (gyroPermissionAttempted) return;
        gyroPermissionAttempted = true;
        detachStoredGyroGrantGestureListeners();
        if (isReducedMotionPreferred()) {
          gyroPermissionState = 'reduced';
          updateUi();
          return;
        }
        let request;
        try {
          request = win.DeviceOrientationEvent.requestPermission();
        } catch (_) {
          gyroPermissionState = 'error';
          updateUi();
          return;
        }
        if (request && typeof request.then === 'function') {
          request.then((response) => {
            if (isReducedMotionPreferred()) {
              gyroPermissionState = 'reduced';
            } else if (response === 'granted') {
              gyroPermissionState = 'granted';
              gyroRetryBlocked = false;
              attachEvent();
              saveStoredGrant();
            } else {
              gyroPermissionState = 'denied';
              clearStoredGrant();
            }
            updateUi();
          }, () => {
            gyroPermissionState = 'error';
            updateUi();
          });
        } else if (request === 'granted') {
          gyroPermissionState = 'granted';
          gyroRetryBlocked = false;
          attachEvent();
          saveStoredGrant();
          updateUi();
        } else {
          gyroPermissionState = 'denied';
          clearStoredGrant();
          updateUi();
        }
      } catch (_) {
        gyroPermissionState = 'error';
        updateUi();
      }
    }

    // 設定シート内の手動「再確認」ボタン用：同期 click ハンドラ直下で requestPermission を再実行
    function retryPermission() {
      try {
        if (!requiresGyroPermission()) {
          updateUi();
          return;
        }
        if (isReducedMotionPreferred()) {
          gyroPermissionState = 'reduced';
          gyroRetryBlocked = false;
          updateUi();
          return;
        }
        gyroPermissionAttempted = true;
        detachStoredGyroGrantGestureListeners();
        let request;
        try {
          request = win.DeviceOrientationEvent.requestPermission();
        } catch (_) {
          gyroPermissionState = 'error';
          gyroRetryBlocked = true;
          updateUi();
          return;
        }
        if (request && typeof request.then === 'function') {
          request.then((response) => {
            if (isReducedMotionPreferred()) {
              gyroPermissionState = 'reduced';
              gyroRetryBlocked = false;
              updateUi();
            } else if (response === 'granted') {
              gyroPermissionState = 'granted';
              gyroRetryBlocked = false;
              attachEvent();
              saveStoredGrant();
              updateUi();
              if (onRetryGranted) {
                try { onRetryGranted(); } catch (_) {}
              }
            } else {
              gyroPermissionState = 'denied';
              gyroRetryBlocked = true;
              clearStoredGrant();
              updateUi();
            }
          }, () => {
            gyroPermissionState = 'error';
            gyroRetryBlocked = true;
            updateUi();
          });
        } else if (request === 'granted') {
          gyroPermissionState = 'granted';
          gyroRetryBlocked = false;
          attachEvent();
          saveStoredGrant();
          updateUi();
          if (onRetryGranted) {
            try { onRetryGranted(); } catch (_) {}
          }
        } else {
          gyroPermissionState = 'denied';
          gyroRetryBlocked = true;
          clearStoredGrant();
          updateUi();
        }
      } catch (_) {
        gyroPermissionState = 'error';
        gyroRetryBlocked = true;
        updateUi();
      }
    }

    // 画面回転時に基準クォータニオンと保留サンプルをリセットする
    function resetBase() {
      gyroBaseQuat = null;
      pendingGyroEvent = null;
    }

    // テスト用パッチ適用フック
    function setTestState(patch) {
      const p = patch || {};
      if (typeof p.permissionState === 'string') gyroPermissionState = p.permissionState;
      if (typeof p.retryBlocked === 'boolean') gyroRetryBlocked = p.retryBlocked;
      if (typeof p.permissionAttempted === 'boolean') gyroPermissionAttempted = p.permissionAttempted;
      updateUi();
      return getState();
    }

    // 全リスナー解除（破棄・テスト終了時用）
    function dispose() {
      detachStoredGyroGrantGestureListeners();
      if (gyroTiltActive && win && typeof win.removeEventListener === 'function') {
        try { win.removeEventListener('deviceorientation', onDeviceOrientation); } catch (_) {}
      }
      gyroTiltActive = false;
      pendingGyroEvent = null;
      gyroBaseQuat = null;
      if (reducedMotionMql && reducedMotionHandler && typeof reducedMotionMql.removeEventListener === 'function') {
        try { reducedMotionMql.removeEventListener('change', reducedMotionHandler); } catch (_) {}
      }
      reducedMotionHandler = null;
    }

    return {
      autoEnable,
      requestPermission,
      retryPermission,
      flushPending,
      resetBase,
      updateUi,
      getState,
      getUiModel,
      attachEvent,
      handleOrientationEvent: onDeviceOrientation,
      setTestState,
      dispose,
    };
  }

  const api = {
    GYRO_DEADZONE_DEG,
    GYRO_CLAMP_DEG,
    GYRO_CLAMP_RAD,
    GYRO_YAW_CLAMP_DEG,
    GYRO_YAW_CLAMP_RAD,
    GYRO_RECENTER_PITCH_DEG,
    GYRO_RECENTER_YAW_DEG,
    GYRO_FOLLOW_THRESHOLD_RAD,
    GYRO_WAKE_THRESHOLD_RAD,
    GYRO_GRANTED_STORAGE_KEY,
    gyroQuatNorm,
    gyroQuatMul,
    gyroQuatConj,
    gyroQuatFromXYRotVec,
    deviceOrientationToScreenQuat,
    applyGyroDeadzoneClamp,
    computeGyroTiltQuat,
    shouldSendGyroTilt,
    resolveGyroPermissionBanner,
    formatGyroDiagState,
    isAppleTouchDevice,
    isStandaloneDisplayMode,
    getGyroGrantStorage,
    hasStoredGyroGrant,
    saveStoredGyroGrant,
    clearStoredGyroGrant,
    createGyroBridge,
  };

  const host = (root.Blood3DHost = root.Blood3DHost || {});
  host.gyro = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
