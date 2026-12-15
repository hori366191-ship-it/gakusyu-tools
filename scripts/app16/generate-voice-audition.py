#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
app16「学問小話」のナレーション音声選定用: 複数の男性ボイス候補で試聴サンプルを生成し、
比較用 HTML（design-lab/app16-voice-audition.html）を自動生成する。

    python scripts/app16/generate-voice-audition.py
    python scripts/app16/generate-voice-audition.py --force   # 既存 MP3 も作り直す
    python scripts/app16/generate-voice-audition.py --no-tts  # API を呼ばず既存 manifest から HTML のみ再生成

API 仕様・後処理は scripts/app14/generate-tts.py と同一:
  - gemini-3.8-flash-tts generateContent
  - 16-bit PCM デコード → -45 dBFS 無音トリム（先頭 40ms / 末尾 80ms）→
    -19.5 dBFS RMS ノーマライズ（ピーク上限 0.92）→ lameenc 24kHz mono 96kbps MP3
  - API キーは環境変数 GEMINI_API_KEY（Windows は HKCU\\Environment も参照）。値は出力しない。
"""

from __future__ import annotations

import base64
import io
import json
import os
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from typing import Dict, List, Optional, Tuple

try:
    import numpy as np
except ImportError:  # pragma: no cover
    sys.stderr.write("numpy が見つかりません。pip install numpy を実行してください。\n")
    raise SystemExit(1)

try:
    import lameenc
except ImportError:  # pragma: no cover
    sys.stderr.write("lameenc が見つかりません。pip install lameenc を実行してください。\n")
    raise SystemExit(1)


# ---------------------------------------------------------------------------
# 固定仕様（app14 generate-tts.py と揃える）
# ---------------------------------------------------------------------------
API_ENDPOINT = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "gemini-3.8-flash-tts:generateContent"
)

TARGET_RMS_DBFS = -19.5
SILENCE_THRESHOLD_DBFS = -45.0
LEAD_PAD_MS = 40
TAIL_PAD_MS = 80
MIN_TRIM_INPUT_MS = 150
PEAK_CEILING = 0.92
MP3_BIT_RATE = 96
MAX_RETRIES = 5
REQUEST_TIMEOUT_SEC = 120
BACKOFF_BASE_SEC = 2.0
RETRYABLE_HTTP = {408, 429, 500, 502, 503, 504}

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT_DIR = os.path.join(ROOT, "design-lab", "app16-voice-audition")
HTML_PATH = os.path.join(ROOT, "design-lab", "app16-voice-audition.html")
MANIFEST_PATH = os.path.join(OUT_DIR, "manifest.json")

# ---------------------------------------------------------------------------
# 試聴テキスト
# ---------------------------------------------------------------------------
TEXTS: Dict[str, str] = {
    "a": "一粒の電子を、ふたつの隙間がある壁に向かって撃ちます。常識なら、どちらか片方を通るはずです。"
    "ところが誰も見ていない瞬間、電子はふたつの穴を同時にくぐり抜け、波のように干渉し合うのです。",
    "b": "『自己とは、自己自身に関係する関係である』。デンマークの哲学者キルケゴールが残したこの一文は、"
    "一見すると意味がわかりません。けれど、自分の心を一歩引いて見つめてみると、この言葉の輪郭が"
    "静かに浮かび上がってきます。",
}

SAMPLE_LABELS: Dict[str, str] = {
    "a": "物理サンプルA",
    "b": "哲学サンプルB",
}

# ---------------------------------------------------------------------------
# 候補ボイス（カテゴリ順）
# ---------------------------------------------------------------------------
CATEGORY_ORDER = {"reference": 0, "persona": 1, "prebuilt": 2}
CATEGORY_LABELS = {
    "reference": "参考: app14現行",
    "persona": "日本語ペルソナ",
    "prebuilt": "標準プリビルド",
}

VOICE_CANDIDATES: List[Tuple[str, str]] = (
    [("ja-jp-tutor-4", "reference")]
    + [
        (v, "persona")
        for v in (
            "ja-jp-narrator-1", "ja-jp-narrator-2", "ja-jp-narrator-3", "ja-jp-narrator-4",
            "ja-jp-storyteller-2", "ja-jp-storyteller-3", "ja-jp-storyteller-4",
            "ja-jp-tutor-1", "ja-jp-tutor-2", "ja-jp-tutor-3",
            "ja-jp-lecturer-1", "ja-jp-lecturer-2",
            "ja-jp-anchor-1", "ja-jp-anchor-2",
            "ja-jp-podcaster-1", "ja-jp-podcaster-2",
            "ja-jp-host-1", "ja-jp-host-2",
        )
    ]
    + [
        (v, "prebuilt")
        for v in (
            "Charon", "Algenib", "Enceladus", "Iapetus", "Orus", "Rasalgethi",
            "Sadaltager", "Schedar", "Umbriel", "Alnilam", "Fenrir", "Zubenelgenubi",
        )
    ]
)


# ---------------------------------------------------------------------------
# 音声の後処理（app14 と同一）
# ---------------------------------------------------------------------------
def decode_wav_to_float(raw: bytes) -> Tuple[np.ndarray, int]:
    """base64 デコード済み WAV を 16-bit PCM モノラル float32 配列にする。"""
    with wave.open(io.BytesIO(raw), "rb") as wav:
        channels = wav.getnchannels()
        sample_width = wav.getsampwidth()
        sample_rate = wav.getframerate()
        frames = wav.readframes(wav.getnframes())
    if sample_width != 2:
        raise ValueError("16-bit PCM 以外の WAV は扱えません（{0} bit）".format(sample_width * 8))
    data = np.frombuffer(frames, dtype="<i2").astype(np.float32) / 32768.0
    if channels > 1:
        data = data.reshape(-1, channels).mean(axis=1)
    return np.ascontiguousarray(data), sample_rate


def trim_silence(pcm: np.ndarray, sample_rate: int) -> np.ndarray:
    """先頭・末尾の無音を -45 dBFS 基準で落とし、40ms / 80ms の余白を残す。"""
    if pcm.size == 0:
        return pcm
    if pcm.size < int(sample_rate * MIN_TRIM_INPUT_MS / 1000):
        return pcm
    threshold = 10.0 ** (SILENCE_THRESHOLD_DBFS / 20.0)
    loud = np.flatnonzero(np.abs(pcm) > threshold)
    if loud.size == 0:
        return pcm
    lead = int(sample_rate * LEAD_PAD_MS / 1000)
    tail = int(sample_rate * TAIL_PAD_MS / 1000)
    start = max(0, int(loud[0]) - lead)
    end = min(pcm.size, int(loud[-1]) + 1 + tail)
    if end - start < int(sample_rate * MIN_TRIM_INPUT_MS / 1000):
        return pcm
    return pcm[start:end]


def normalize_rms(pcm: np.ndarray) -> np.ndarray:
    """RMS を -19.5 dBFS に揃える。ピークが 0.92 を超える場合はゲインを抑える。"""
    if pcm.size == 0:
        raise ValueError("音声データが空です")
    rms = float(np.sqrt(np.mean(np.square(pcm, dtype=np.float64))))
    if rms <= 1e-9:
        raise ValueError("無音のため正規化できません")
    target = 10.0 ** (TARGET_RMS_DBFS / 20.0)
    gain = target / rms
    peak = float(np.max(np.abs(pcm))) * gain
    if peak > PEAK_CEILING:
        gain *= PEAK_CEILING / peak
    return (pcm * gain).astype(np.float32)


def encode_mp3(pcm: np.ndarray, sample_rate: int) -> bytes:
    """float32 モノラルを 96kbps MP3 へエンコードする。"""
    clipped = np.clip(pcm, -1.0, 1.0)
    pcm16 = np.round(clipped * 32767.0).astype("<i2")
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(MP3_BIT_RATE)
    encoder.set_in_sample_rate(sample_rate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    data = encoder.encode(pcm16.tobytes())
    data += encoder.flush()
    return bytes(data)


def atomic_write(path: str, payload: bytes) -> None:
    """同一ディレクトリの一時ファイル経由で置き換える。"""
    directory = os.path.dirname(path)
    os.makedirs(directory, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(prefix=".tmp-", suffix=".part", dir=directory)
    try:
        with os.fdopen(fd, "wb") as fp:
            fp.write(payload)
            fp.flush()
            os.fsync(fp.fileno())
        os.replace(tmp_path, path)
    except BaseException:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass
        raise


# ---------------------------------------------------------------------------
# F0（基本周波数）中央値の簡易推定
# ---------------------------------------------------------------------------
def estimate_f0_median(pcm: np.ndarray, sample_rate: int) -> Optional[float]:
    """自己相関による有声フレームの F0 推定の中央値（Hz）。算出できなければ None。"""
    if pcm.size == 0:
        return None
    factor = max(1, int(round(sample_rate / 8000.0)))
    x = pcm[::factor].astype(np.float64)
    sr = float(sample_rate) / factor
    frame_len = int(sr * 0.04)
    hop = int(sr * 0.02)
    if frame_len < 64 or x.size < frame_len:
        return None
    min_hz, max_hz = 60.0, 500.0
    min_lag = max(2, int(sr / max_hz))
    max_lag = min(frame_len - 2, int(sr / min_hz))
    if max_lag <= min_lag:
        return None
    frames: List[np.ndarray] = []
    for start in range(0, x.size - frame_len + 1, hop):
        frame = x[start:start + frame_len]
        rms = float(np.sqrt(np.mean(frame * frame)))
        if rms > 0.01:
            frames.append(frame)
    if not frames:
        return None
    if len(frames) > 80:
        step = len(frames) / 80.0
        frames = [frames[int(i * step)] for i in range(80)]
    f0s: List[float] = []
    for frame in frames:
        f = frame - float(np.mean(frame))
        energy = float(np.dot(f, f))
        if energy <= 1e-9:
            continue
        ac = np.correlate(f, f, mode="full")[frame_len - 1:]
        ac = ac / ac[0]
        seg = ac[min_lag:max_lag + 1]
        if seg.size == 0:
            continue
        idx = int(np.argmax(seg))
        if float(seg[idx]) < 0.35:
            continue
        lag = min_lag + idx
        f0s.append(sr / float(lag))
    if not f0s:
        return None
    return round(float(np.median(f0s)), 1)


# ---------------------------------------------------------------------------
# API 呼び出し
# ---------------------------------------------------------------------------
class InvalidVoiceError(RuntimeError):
    """ボイス名が存在しない等の恒久エラー（HTTP 400 / 404）。"""


class ApiError(RuntimeError):
    """再試行しても復旧しない API エラー。"""


def read_api_key() -> str:
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key
    if os.name == "nt":
        try:
            import winreg  # Windows のみ

            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as reg:
                value, _ = winreg.QueryValueEx(reg, "GEMINI_API_KEY")
                value = str(value).strip()
                if value:
                    return value
        except OSError:
            pass
    sys.stderr.write(
        "GEMINI_API_KEY が未設定です。環境変数かユーザー環境変数（HKCU\\Environment）へ設定してください。\n"
    )
    raise SystemExit(1)


def build_payload(text: str, voice: str) -> Dict[str, object]:
    return {
        "contents": [{"parts": [{"text": text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": voice}
                }
            },
        },
    }


def extract_audio_bytes(data: Dict[str, object]) -> bytes:
    """candidates[0].content.parts[].inlineData.data（base64 WAV）をまとめて返す。"""
    candidates = data.get("candidates") or []
    if not candidates:
        raise ValueError("candidates が空です")
    content = candidates[0].get("content") or {}
    parts = content.get("parts") or []
    chunks: List[bytes] = []
    for part in parts:
        inline = part.get("inlineData") or part.get("inline_data") or {}
        encoded = inline.get("data")
        if not encoded:
            continue
        chunks.append(base64.b64decode(encoded))
    if not chunks:
        raise ValueError("inlineData がありません")
    if len(chunks) == 1:
        return chunks[0]
    pcm_all: List[np.ndarray] = []
    sample_rate = None
    for chunk in chunks:
        pcm, rate = decode_wav_to_float(chunk)
        if sample_rate is None:
            sample_rate = rate
        elif rate != sample_rate:
            raise ValueError("パート間でサンプルレートが一致しません")
        pcm_all.append(pcm)
    merged = np.concatenate(pcm_all)
    buf = io.BytesIO()
    with wave.open(buf, "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(int(sample_rate or 24000))
        out.writeframes(np.round(np.clip(merged, -1.0, 1.0) * 32767.0).astype("<i2").tobytes())
    return buf.getvalue()


def request_audio(text: str, voice: str, api_key: str) -> bytes:
    """1 サンプルの WAV バイト列を取得する。429 / 5xx / タイムアウトは指数バックオフで再実行。"""
    payload = build_payload(text, voice)
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    headers = {
        "x-goog-api-key": api_key,
        "Content-Type": "application/json",
    }
    last_error: Optional[str] = None
    for attempt in range(MAX_RETRIES + 1):
        try:
            req = urllib.request.Request(API_ENDPOINT, data=body, headers=headers, method="POST")
            with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SEC) as resp:
                raw = resp.read()
            data = json.loads(raw.decode("utf-8"))
            return extract_audio_bytes(data)
        except urllib.error.HTTPError as exc:
            if exc.code in (400, 404):
                raise InvalidVoiceError("HTTP {0}".format(exc.code))
            last_error = "HTTP {0}".format(exc.code)
            if exc.code not in RETRYABLE_HTTP:
                raise ApiError("TTS API が失敗しました（{0}）".format(exc.code))
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            last_error = exc.__class__.__name__
        except ValueError as exc:
            raise ApiError("応答を読み取れませんでした: {0}".format(exc))
        if attempt < MAX_RETRIES:
            time.sleep(min(60.0, BACKOFF_BASE_SEC * (2 ** attempt)))
    raise ApiError("TTS API が {0} 回失敗しました（{1}）".format(MAX_RETRIES + 1, last_error))


# ---------------------------------------------------------------------------
# 生成処理
# ---------------------------------------------------------------------------
def process_sample(voice: str, key: str, wav_bytes: bytes, force: bool) -> Dict[str, object]:
    """WAV を後処理して MP3 を保存し、実測秒数と F0 中央値を返す。"""
    filename = "{0}_{1}.mp3".format(voice, key)
    path = os.path.join(OUT_DIR, filename)
    pcm, sample_rate = decode_wav_to_float(wav_bytes)
    pcm = trim_silence(pcm, sample_rate)
    pcm = normalize_rms(pcm)
    duration_ms = int(round(len(pcm) / float(sample_rate) * 1000.0))
    f0 = estimate_f0_median(pcm, sample_rate)
    if force or not os.path.exists(path):
        mp3_bytes = encode_mp3(pcm, sample_rate)
        atomic_write(path, mp3_bytes)
    return {
        "file": filename,
        "duration_ms": duration_ms,
        "f0_median_hz": f0,
    }


def process_voice(voice: str, category: str, api_key: str, force: bool) -> Dict[str, object]:
    """1 ボイスの a / b を生成。無効ボイスは InvalidVoiceError をそのまま送出。"""
    samples: Dict[str, Dict[str, object]] = {}
    wav_a = request_audio(TEXTS["a"], voice, api_key)
    samples["a"] = process_sample(voice, "a", wav_a, force)
    wav_b = request_audio(TEXTS["b"], voice, api_key)
    samples["b"] = process_sample(voice, "b", wav_b, force)
    f0s = [s["f0_median_hz"] for s in samples.values() if s.get("f0_median_hz") is not None]
    f0_median = round(float(np.median(f0s)), 1) if f0s else None
    return {
        "voice": voice,
        "category": category,
        "category_label": CATEGORY_LABELS[category],
        "samples": samples,
        "f0_median_hz": f0_median,
        "favorite": False,
    }


# ---------------------------------------------------------------------------
# HTML 生成
# ---------------------------------------------------------------------------
HTML_TEMPLATE = r"""<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>「学問小話」音声試聴 — gemini-3.8-flash-tts</title>
<style>
  :root {
    --bg0: #0B1222;
    --bg1: #111C33;
    --ink: #F2EFE9;
    --ink-dim: #A9B4C8;
    --gold: #D9B464;
    --cyan: #67C3E0;
    --line: rgba(217, 180, 100, 0.22);
    --card: rgba(255, 255, 255, 0.035);
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; max-width: 100%; }
  body {
    min-height: 100vh;
    background: linear-gradient(160deg, var(--bg0) 0%, var(--bg1) 100%) fixed;
    color: var(--ink);
    font-family: "Noto Sans JP", "Yu Gothic UI", "Meiryo", system-ui, sans-serif;
    font-size: 14px;
    line-height: 1.5;
  }
  .wrap { max-width: 1320px; width: 100%; margin: 0 auto; padding: 22px 20px 48px; }
  header.top {
    position: sticky; top: 0; z-index: 10;
    width: 100%; max-width: 100%;
    background: rgba(11, 18, 34, 0.92);
    backdrop-filter: blur(8px);
    border-bottom: 1px solid var(--line);
    padding: 14px 20px;
  }
  .top-inner { max-width: 1280px; width: 100%; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 12px 22px; min-width: 0; }
  h1 {
    margin: 0; font-size: 19px; font-weight: 700; letter-spacing: .06em;
    color: var(--gold); font-family: "Noto Serif JP", "Yu Mincho", serif;
    min-width: 0; max-width: 100%; overflow-wrap: anywhere;
  }
  h1 small { color: var(--ink-dim); font-size: 11.5px; font-weight: 500; margin-left: 8px; letter-spacing: .02em; }
  .controls { display: flex; flex-wrap: wrap; gap: 10px 18px; margin-left: auto; align-items: center; min-width: 0; max-width: 100%; }
  .ctl-group { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-width: 0; max-width: 100%; }
  .ctl-label { font-size: 11px; color: var(--ink-dim); letter-spacing: .08em; }
  button.seg {
    background: transparent; color: var(--ink-dim);
    border: 1px solid rgba(255,255,255,0.16); border-radius: 999px;
    padding: 4px 11px; font-size: 12px; cursor: pointer; white-space: normal;
    transition: background .15s, color .15s, border-color .15s;
    max-width: 100%;
  }
  button.seg:hover { color: var(--ink); border-color: var(--cyan); }
  button.seg.active {
    color: #10182a; background: var(--gold); border-color: var(--gold); font-weight: 700;
  }
  #sortGroup button.seg.active { background: var(--cyan); border-color: var(--cyan); }
  .grid {
    display: grid; grid-template-columns: repeat(auto-fill, minmax(min(370px, 100%), 1fr)); gap: 14px;
    min-width: 0;
  }
  .card {
    background: var(--card);
    border: 1px solid var(--line); border-radius: 12px;
    padding: 13px 14px 12px;
    display: flex; flex-direction: column; gap: 9px;
    min-width: 0; max-width: 100%;
  }
  .card.fav { border-color: var(--gold); box-shadow: 0 0 0 1px rgba(217,180,100,.35) inset; }
  .card-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
  .voice-id {
    font-family: "M PLUS 1 Code", "Consolas", ui-monospace, monospace;
    font-size: 14.5px; font-weight: 700; color: var(--ink); letter-spacing: .01em;
    min-width: 0; overflow-wrap: anywhere;
  }
  .copy-btn {
    background: rgba(255,255,255,.06); color: var(--ink-dim);
    border: 1px solid rgba(255,255,255,.14); border-radius: 6px;
    font-size: 10.5px; padding: 1px 7px; cursor: pointer; line-height: 1.6;
  }
  .copy-btn:hover { color: var(--cyan); border-color: var(--cyan); }
  .badge {
    margin-left: auto; font-size: 10.5px; padding: 2px 9px; border-radius: 999px;
    border: 1px solid currentColor; white-space: nowrap;
  }
  .badge--reference { color: var(--gold); background: rgba(217,180,100,.08); }
  .badge--persona { color: var(--cyan); background: rgba(103,195,224,.08); }
  .badge--prebuilt { color: #C8B6E8; background: rgba(200,182,232,.08); }
  .meta-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; font-size: 11.5px; color: var(--ink-dim); min-width: 0; }
  .f0 { color: var(--gold); font-variant-numeric: tabular-nums; }
  .fav-toggle { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; cursor: pointer; user-select: none; }
  .fav-toggle input { accent-color: var(--gold); cursor: pointer; }
  .sample {
    background: rgba(0,0,0,.22); border-radius: 8px; padding: 8px 10px;
    display: flex; flex-direction: column; gap: 6px;
    min-width: 0; max-width: 100%;
  }
  .sample-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; min-width: 0; }
  .sample-name { font-size: 12px; font-weight: 600; color: var(--ink); }
  .sample-dur { font-size: 11px; color: var(--ink-dim); font-variant-numeric: tabular-nums; }
  .sample-f0 { font-size: 11px; color: var(--cyan); font-variant-numeric: tabular-nums; margin-left: auto; }
  .play-btn {
    background: var(--cyan); color: #0B1222; border: none; border-radius: 999px;
    font-size: 11.5px; font-weight: 700; padding: 3px 12px; cursor: pointer; min-width: 56px;
  }
  .play-btn:hover { filter: brightness(1.08); }
  .play-btn.playing { background: var(--gold); }
  audio {
    width: 100%; max-width: 100%; min-width: 0; height: 32px; display: block;
    color-scheme: dark;
  }
  .toast {
    position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%);
    background: #182744; color: var(--ink); border: 1px solid var(--cyan);
    border-radius: 8px; padding: 7px 16px; font-size: 12px;
    opacity: 0; pointer-events: none; transition: opacity .2s; z-index: 99;
  }
  .toast.show { opacity: 1; }
  @media (max-width: 640px) {
    .wrap { padding: 16px 12px 36px; }
    header.top { padding: 12px 12px; }
    .grid { grid-template-columns: 1fr; }
    .controls { margin-left: 0; width: 100%; }
  }
</style>
</head>
<body>
<header class="top">
  <div class="top-inner">
    <h1>学問小話 音声試聴<small>gemini-3.8-flash-tts / 落ち着いた低めの男性ボイス候補</small></h1>
    <div class="controls">
      <div class="ctl-group" id="speedGroup" role="group" aria-label="再生速度">
        <span class="ctl-label">速度</span>
        <button class="seg" data-speed="0.85">0.85x</button>
        <button class="seg active" data-speed="0.91">0.91x (app14男性基準 1/1.1)</button>
        <button class="seg" data-speed="1">1.0x</button>
        <button class="seg" data-speed="1.1">1.1x</button>
      </div>
      <div class="ctl-group" id="sortGroup" role="group" aria-label="並び替え">
        <span class="ctl-label">並び</span>
        <button class="seg active" data-sort="category">カテゴリ順</button>
        <button class="seg" data-sort="f0">声が低い順</button>
      </div>
    </div>
  </div>
</header>
<main class="wrap">
  <div class="grid" id="grid"></div>
</main>
<div class="toast" id="toast"></div>
<script id="manifest-data" type="application/json">__MANIFEST_JSON__</script>
<script>
(function () {
  "use strict";
  var MANIFEST = JSON.parse(document.getElementById("manifest-data").textContent);
  var CAT_ORDER = { reference: 0, persona: 1, prebuilt: 2 };
  var SAMPLE_LABELS = { a: "物理サンプルA", b: "哲学サンプルB" };
  var state = { speed: 0.91, sort: "category", favorites: {} };
  var grid = document.getElementById("grid");
  var cards = {};
  var audios = [];
  var playBtns = [];
  var toastTimer = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function toast(msg) {
    var el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 1400);
  }

  function copyVoice(voice) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(voice).then(function () { toast("コピー: " + voice); }, function () { fallbackCopy(voice); });
    } else {
      fallbackCopy(voice);
    }
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast("コピー: " + text); } catch (e) {}
    document.body.removeChild(ta);
  }

  function pauseOthers(current) {
    audios.forEach(function (a) { if (a !== current && !a.paused) a.pause(); });
  }

  function applySpeed(audio) {
    try { audio.preservesPitch = true; audio.mozPreservesPitch = true; audio.webkitPreservesPitch = true; } catch (e) {}
    audio.defaultPlaybackRate = state.speed;
    try { audio.playbackRate = state.speed; } catch (e) {}
  }

  function buildCard(v, idx) {
    var card = document.createElement("article");
    card.className = "card";
    card.dataset.idx = String(idx);
    card.dataset.category = v.category;

    var head = document.createElement("div");
    head.className = "card-head";
    head.innerHTML =
      '<span class="voice-id">' + esc(v.voice) + '</span>' +
      '<button class="copy-btn" type="button" title="ボイスIDをコピー">copy</button>' +
      '<span class="badge badge--' + esc(v.category) + '">' + esc(v.category_label) + '</span>';
    head.querySelector(".copy-btn").addEventListener("click", function () { copyVoice(v.voice); });
    card.appendChild(head);

    var meta = document.createElement("div");
    meta.className = "meta-row";
    meta.innerHTML =
      (v.f0_median_hz != null ? '<span class="f0">F0 ' + esc(v.f0_median_hz) + ' Hz</span>' : '<span class="f0">F0 --</span>');
    var favLabel = document.createElement("label");
    favLabel.className = "fav-toggle";
    var fav = document.createElement("input");
    fav.type = "checkbox";
    fav.addEventListener("change", function () {
      state.favorites[v.voice] = fav.checked;
      card.classList.toggle("fav", fav.checked);
    });
    favLabel.appendChild(fav);
    favLabel.appendChild(document.createTextNode("お気に入り"));
    meta.appendChild(favLabel);
    card.appendChild(meta);

    ["a", "b"].forEach(function (key) {
      var s = v.samples[key];
      if (!s) return;
      var row = document.createElement("div");
      row.className = "sample";

      var sh = document.createElement("div");
      sh.className = "sample-head";
      var btn = document.createElement("button");
      btn.className = "play-btn";
      btn.type = "button";
      btn.textContent = "▶ 再生";
      var nameEl = document.createElement("span");
      nameEl.className = "sample-name";
      nameEl.textContent = SAMPLE_LABELS[key] || key;
      var durEl = document.createElement("span");
      durEl.className = "sample-dur";
      durEl.textContent = (s.duration_ms / 1000).toFixed(1) + "s";
      sh.appendChild(btn);
      sh.appendChild(nameEl);
      sh.appendChild(durEl);
      if (s.f0_median_hz != null) {
        var f0El = document.createElement("span");
        f0El.className = "sample-f0";
        f0El.textContent = s.f0_median_hz + " Hz";
        sh.appendChild(f0El);
      }
      row.appendChild(sh);

      var audio = document.createElement("audio");
      audio.controls = true;
      audio.preload = "none";
      audio.src = "./app16-voice-audition/" + s.file;
      applySpeed(audio);
      audio.addEventListener("play", function () {
        pauseOthers(audio);
        btn.classList.add("playing");
        btn.textContent = "❚❚ 停止";
      });
      audio.addEventListener("pause", function () {
        btn.classList.remove("playing");
        btn.textContent = "▶ 再生";
      });
      audio.addEventListener("ended", function () {
        btn.classList.remove("playing");
        btn.textContent = "▶ 再生";
      });
      btn.addEventListener("click", function () {
        if (audio.paused) {
          pauseOthers(audio);
          var p = audio.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          audio.pause();
        }
      });
      row.appendChild(audio);
      card.appendChild(row);

      audios.push(audio);
      playBtns.push(btn);
    });
    return card;
  }

  function sortCards() {
    var list = MANIFEST.voices.slice();
    if (state.sort === "f0") {
      list.sort(function (x, y) {
        var a = x.f0_median_hz == null ? Infinity : x.f0_median_hz;
        var b = y.f0_median_hz == null ? Infinity : y.f0_median_hz;
        if (a !== b) return a - b;
        return x._idx - y._idx;
      });
    } else {
      list.sort(function (x, y) {
        var ca = CAT_ORDER[x.category] == null ? 99 : CAT_ORDER[x.category];
        var cb = CAT_ORDER[y.category] == null ? 99 : CAT_ORDER[y.category];
        if (ca !== cb) return ca - cb;
        return x._idx - y._idx;
      });
    }
    list.forEach(function (v) { grid.appendChild(cards[v.voice]); });
  }

  MANIFEST.voices.forEach(function (v, i) { v._idx = i; });

  if (!MANIFEST.voices.length) {
    grid.innerHTML = '<p style="color:#A9B4C8">有効なボイスがまだ生成されていません。</p>';
  } else {
    MANIFEST.voices.forEach(function (v, i) {
      var card = buildCard(v, i);
      cards[v.voice] = card;
      grid.appendChild(card);
    });
    sortCards();
  }

  document.querySelectorAll("#speedGroup button.seg").forEach(function (b) {
    b.addEventListener("click", function () {
      state.speed = parseFloat(b.dataset.speed);
      document.querySelectorAll("#speedGroup button.seg").forEach(function (x) {
        x.classList.toggle("active", x === b);
      });
      audios.forEach(applySpeed);
    });
  });

  document.querySelectorAll("#sortGroup button.seg").forEach(function (b) {
    b.addEventListener("click", function () {
      state.sort = b.dataset.sort;
      document.querySelectorAll("#sortGroup button.seg").forEach(function (x) {
        x.classList.toggle("active", x === b);
      });
      sortCards();
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === " " && document.activeElement && document.activeElement.tagName === "BODY") {
      e.preventDefault();
    }
  });
})();
</script>
</body>
</html>
"""


def render_html(manifest: Dict[str, object]) -> str:
    payload = json.dumps(manifest, ensure_ascii=False, indent=2)
    payload = payload.replace("</", "<\\/")
    return HTML_TEMPLATE.replace("__MANIFEST_JSON__", payload)


# ---------------------------------------------------------------------------
# main
# ---------------------------------------------------------------------------
def configure_stdio() -> None:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except AttributeError:
            pass


def main(argv: Optional[List[str]] = None) -> int:
    configure_stdio()
    args = argv if argv is not None else sys.argv[1:]
    force = "--force" in args
    no_tts = "--no-tts" in args

    if no_tts:
        if not os.path.exists(MANIFEST_PATH):
            sys.stderr.write("manifest.json が見つかりません: {0}\n".format(MANIFEST_PATH))
            return 1
        with open(MANIFEST_PATH, "r", encoding="utf-8") as fp:
            manifest = json.load(fp)
        atomic_write(HTML_PATH, render_html(manifest).encode("utf-8"))
        print("HTML を再出力しました（TTS なし）: {0}".format(HTML_PATH))
        return 0

    api_key = read_api_key()
    os.makedirs(OUT_DIR, exist_ok=True)

    print("候補 {0} 件のボイスを試行します（force={1}）".format(len(VOICE_CANDIDATES), force))

    results: Dict[str, Dict[str, object]] = {}
    skipped: List[Dict[str, str]] = []
    failures: List[Dict[str, str]] = []

    def work(voice: str, category: str):
        return voice, category, process_voice(voice, category, api_key, force)

    max_workers = min(4, max(1, len(VOICE_CANDIDATES)))
    with ThreadPoolExecutor(max_workers=max_workers) as pool:
        futures = {pool.submit(work, v, c): (v, c) for v, c in VOICE_CANDIDATES}
        for fut in as_completed(futures):
            voice, category = futures[fut]
            try:
                _, _, info = fut.result()
                results[voice] = info
                print("  OK   {0} ({1}) f0={2}Hz".format(voice, category, info.get("f0_median_hz")))
            except InvalidVoiceError as exc:
                skipped.append({"voice": voice, "category": category, "reason": str(exc)})
                print("  SKIP {0} ({1}) {2}".format(voice, category, exc))
            except Exception as exc:  # 失敗は記録し、他のボイスは続行
                failures.append({"voice": voice, "category": category, "reason": str(exc)})
                print("  FAIL {0} ({1}) {2}".format(voice, category, exc))

    ordered_voices: List[Dict[str, object]] = []
    for voice, _category in VOICE_CANDIDATES:
        if voice in results:
            ordered_voices.append(results[voice])
    skipped_sorted = sorted(
        skipped, key=lambda r: (CATEGORY_ORDER.get(r["category"], 99), r["voice"])
    )
    failures_sorted = sorted(
        failures, key=lambda r: (CATEGORY_ORDER.get(r["category"], 99), r["voice"])
    )

    manifest: Dict[str, object] = {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "model": "gemini-3.8-flash-tts",
        "postprocess": {
            "trim_silence_dbfs": SILENCE_THRESHOLD_DBFS,
            "lead_pad_ms": LEAD_PAD_MS,
            "tail_pad_ms": TAIL_PAD_MS,
            "target_rms_dbfs": TARGET_RMS_DBFS,
            "peak_ceiling": PEAK_CEILING,
            "mp3_bitrate_kbps": MP3_BIT_RATE,
            "mp3_sample_rate_hz": 24000,
            "mp3_channels": 1,
        },
        "texts": TEXTS,
        "voices": ordered_voices,
        "skipped": skipped_sorted,
        "failures": failures_sorted,
    }

    atomic_write(
        MANIFEST_PATH,
        json.dumps(manifest, ensure_ascii=False, indent=2).encode("utf-8"),
    )
    atomic_write(HTML_PATH, render_html(manifest).encode("utf-8"))

    valid_count = len(ordered_voices)
    mp3_ok = 0
    for info in ordered_voices:
        for key in ("a", "b"):
            s = info["samples"].get(key)
            if s and os.path.exists(os.path.join(OUT_DIR, s["file"])):
                mp3_ok += 1
    print(
        "完了: 有効 {0} ボイス / MP3 {1} 本 / スキップ {2} / 失敗 {3}".format(
            valid_count, mp3_ok, len(skipped_sorted), len(failures_sorted)
        )
    )
    print("manifest: {0}".format(MANIFEST_PATH))
    print("html:     {0}".format(HTML_PATH))
    return 1 if failures_sorted else 0


if __name__ == "__main__":
    sys.exit(main())
