#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
app14 標準版（全17単元）のナレーション音声を生成し、各単元ファイルの AUDIO_MS を実測値へ更新する。

    python scripts/app14/generate-tts.py --dry-run          # API を呼ばずに対象一覧だけ表示
    python scripts/app14/generate-tts.py                    # 未生成ぶんだけ生成して AUDIO_MS を更新
    python scripts/app14/generate-tts.py --unit diff_std    # 単元を指定（複数指定可）
    python scripts/app14/generate-tts.py --force            # 既存 MP3 も作り直す

仕様は site/app14/README.md と AGENTS.md に合わせて固定している:
    - モデル: gemini-3.8-flash-tts（他ボイス・他モデルへはフォールバックしない）
    - 奇数単元: ja-jp-storyteller-1 / 偶数単元＋7.5: ja-jp-tutor-4
    - -19.5 dBFS へ均一ノーマライズ、96kbps モノラル MP3
    - 男性単元は「再生側で 1.1 倍スロー」なので、ここでは速度を変えない

API キーは環境変数 GEMINI_API_KEY から読む（Windows では HKCU\\Environment も見る）。
キーの値は標準出力・標準エラーへ一切出さない。
"""

from __future__ import annotations

import argparse
import base64
import io
import json
import math
import os
import re
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave
from concurrent.futures import ThreadPoolExecutor
from typing import Dict, List, Optional, Tuple

import numpy as np

try:
    import lameenc
except ImportError:  # pragma: no cover - 依存が無いときだけ通る
    sys.stderr.write("lameenc が見つかりません。pip install lameenc を実行してください。\n")
    raise SystemExit(1)

# ---------------------------------------------------------------------------
# 固定仕様（ここを変えると現行版の音声と揃わなくなる）
# ---------------------------------------------------------------------------
API_ENDPOINT = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "gemini-3.8-flash-tts:generateContent"
)

VOICE_FEMALE = "ja-jp-storyteller-1"  # 奇数単元
VOICE_MALE = "ja-jp-tutor-4"          # 偶数単元＋7.5（行列・網）

# 奇数単元（女性ボイス）
FEMALE_UNITS = (
    "diff_std",
    "quad_std",
    "explog_std",
    "limit_std",
    "stat_std",
    "logic_std",
    "conic_std",
    "complex_std",
)

# 偶数単元＋7.5（男性ボイス）
MALE_UNITS = (
    "integ_std",
    "trig_std",
    "seq_std",
    "napier_std",
    "prob_std",
    "num_std",
    "geom_std",
    "vec_std",
    "matnet_std",
)

# 期待する単元（表示順）。未実装の単元は「ファイルなし」として報告するだけ。
EXPECTED_UNITS = (
    "diff_std",
    "integ_std",
    "quad_std",
    "trig_std",
    "explog_std",
    "seq_std",
    "limit_std",
    "napier_std",
    "prob_std",
    "stat_std",
    "num_std",
    "logic_std",
    "geom_std",
    "vec_std",
    "conic_std",
    "complex_std",
    "matnet_std",
)

TARGET_RMS_DBFS = -19.5     # 均一ノーマライズの目標
SILENCE_THRESHOLD_DBFS = -45.0
LEAD_PAD_MS = 40            # 無音トリム後に残す先頭の余白
TAIL_PAD_MS = 80            # 無音トリム後に残す末尾の余白
MIN_TRIM_INPUT_MS = 150     # これより短い音声はトリムしない
PEAK_CEILING = 0.92         # ノーマライズ後のピーク上限
MP3_BIT_RATE = 96
MAX_RETRIES = 5             # 429 / 5xx / タイムアウト時の最大リトライ回数（初回とは別）
REQUEST_TIMEOUT_SEC = 120
BACKOFF_BASE_SEC = 2.0

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UNITS_DIR = os.path.join(ROOT, "site", "app14", "src", "units")
AUDIO_DIR = os.path.join(ROOT, "site", "app14", "audio", "nemo")

AUDIO_MS_MARKER = "/*__AUTO_AUDIO_MS__*/"


# ---------------------------------------------------------------------------
# JS 断片の読み取り用ヘルパ（文字列・コメントをマスクして位置合わせする）
# ---------------------------------------------------------------------------
def mask_js(src: str) -> str:
    """文字列リテラルとコメントの中身を空白へ置き換えた同長の文字列を返す。

    括弧の対応やキーワード探索を、文字列やコメントに惑わされずに行うため。
    クォート記号そのものは残すので、raw 側の位置はそのまま使える。
    """
    chars = list(src)
    n = len(src)
    i = 0
    while i < n:
        c = src[i]
        if c == "/" and i + 1 < n and src[i + 1] == "/":
            j = src.find("\n", i)
            j = n if j < 0 else j
            for k in range(i, j):
                chars[k] = " "
            i = j
        elif c == "/" and i + 1 < n and src[i + 1] == "*":
            j = src.find("*/", i + 2)
            j = n if j < 0 else j + 2
            for k in range(i, j):
                chars[k] = " "
            i = j
        elif c in "'\"`":
            quote = c
            i += 1
            while i < n:
                if src[i] == "\\":
                    chars[i] = " "
                    if i + 1 < n:
                        chars[i + 1] = " "
                    i += 2
                    continue
                if src[i] == quote:
                    i += 1
                    break
                chars[i] = " "
                i += 1
        else:
            i += 1
    return "".join(chars)


def match_bracket(masked: str, open_idx: int) -> int:
    """open_idx の '{' または '[' に対応する閉じ位置を返す。見つからなければ -1。"""
    opening = masked[open_idx]
    closing = "}" if opening == "{" else "]"
    depth = 0
    for i in range(open_idx, len(masked)):
        ch = masked[i]
        if ch == opening:
            depth += 1
        elif ch == closing:
            depth -= 1
            if depth == 0:
                return i
    return -1


_JS_ESCAPES = {
    "n": "\n",
    "r": "\r",
    "t": "\t",
    "b": "\b",
    "f": "\f",
    "v": "\v",
    "0": "\0",
}


def read_js_string(src: str, pos: int) -> Tuple[str, int]:
    """pos のクォートから始まる JS 文字列リテラルを読み、(中身, 次の位置) を返す。"""
    quote = src[pos]
    i = pos + 1
    out: List[str] = []
    n = len(src)
    while i < n:
        ch = src[i]
        if ch == "\\":
            if i + 1 >= n:
                break
            nxt = src[i + 1]
            if nxt == "u" and i + 5 < n:
                try:
                    out.append(chr(int(src[i + 2:i + 6], 16)))
                except ValueError:
                    out.append(nxt)
                i += 6
                continue
            if nxt == "x" and i + 3 < n:
                try:
                    out.append(chr(int(src[i + 2:i + 4], 16)))
                except ValueError:
                    out.append(nxt)
                i += 4
                continue
            out.append(_JS_ESCAPES.get(nxt, nxt))
            i += 2
            continue
        if ch == quote:
            return "".join(out), i + 1
        out.append(ch)
        i += 1
    raise ValueError("文字列リテラルが閉じていません")


def enclosing_object_open(masked: str, pos: int) -> int:
    """pos を含む最も内側の '{' の位置を返す。"""
    depth = 0
    for i in range(pos, -1, -1):
        ch = masked[i]
        if ch == "}":
            depth += 1
        elif ch == "{":
            if depth == 0:
                return i
            depth -= 1
    return -1


# ---------------------------------------------------------------------------
# 単元ファイルの解析
# ---------------------------------------------------------------------------
STEP_ID_RE = re.compile(r"\bid\s*:\s*(?=['\"])")
SPEECH_RE = re.compile(r"\bspeech\s*:\s*(?=['\"])")
KEY_RE = re.compile(r"\bkey\s*:\s*(?=['\"])")


def parse_unit_key(src: str, masked: str) -> Optional[str]:
    """登録ブロックの key（*_std）を取り出す。データ中の key: 'AB' 等は無視する。"""
    found: List[str] = []
    for m in KEY_RE.finditer(masked):
        try:
            value, _ = read_js_string(src, m.end())
        except ValueError:
            continue
        found.append(value)
    for value in found:
        if value.endswith("_std"):
            return value
    return found[-1] if found else None


def parse_steps(src: str, masked: str) -> List[Dict[str, str]]:
    """各ステップの { id, speech } を出現順に取り出す。"""
    steps: List[Dict[str, str]] = []
    seen = set()
    for m in SPEECH_RE.finditer(masked):
        obj_open = enclosing_object_open(masked, m.start())
        if obj_open < 0:
            continue
        obj_end = match_bracket(masked, obj_open)
        if obj_end < 0:
            continue
        id_match = STEP_ID_RE.search(masked, obj_open, obj_end)
        if not id_match:
            continue
        try:
            step_id, _ = read_js_string(src, id_match.end())
            speech, _ = read_js_string(src, m.end())
        except ValueError:
            continue
        if not step_id or not speech:
            continue
        if step_id in seen:
            continue
        seen.add(step_id)
        steps.append({"id": step_id, "speech": speech})
    return steps


def scan_units() -> List[Dict[str, object]]:
    """units ディレクトリを走査して、単元キー → ファイル・ステップの対応を作る。"""
    units: List[Dict[str, object]] = []
    for name in sorted(os.listdir(UNITS_DIR)):
        if not (name.startswith("std-") and name.endswith(".js")):
            continue
        path = os.path.join(UNITS_DIR, name)
        with open(path, "r", encoding="utf-8") as fp:
            src = fp.read()
        masked = mask_js(src)
        key = parse_unit_key(src, masked)
        if not key:
            continue
        steps = parse_steps(src, masked)
        units.append({
            "key": key,
            "file": path,
            "name": name,
            "steps": steps,
        })
    # 期待する順序で並べる（未知のキーは末尾）
    order = {k: i for i, k in enumerate(EXPECTED_UNITS)}
    units.sort(key=lambda u: order.get(str(u["key"]), len(order)))
    return units


def voice_for(unit_key: str) -> str:
    if unit_key in FEMALE_UNITS:
        return VOICE_FEMALE
    if unit_key in MALE_UNITS:
        return VOICE_MALE
    raise ValueError(
        "未知の単元キーです: {0}（FEMALE_UNITS / MALE_UNITS に追加してください）".format(unit_key)
    )


# ---------------------------------------------------------------------------
# 音声の後処理
# ---------------------------------------------------------------------------
def decode_wav_to_float(raw: bytes) -> Tuple[np.ndarray, int]:
    """base64 デコード済み WAV を 16-bit PCM モノラル float32 配列にする。"""
    with wave.open(io.BytesIO(raw), "rb") as wav:
        channels = wav.getnchannels()
        sample_width = wav.getsampwidth()
        sample_rate = wav.getframerate()
        frames = wav.readframes(wav.getnframes())
    if sample_width != 2:
        raise ValueError("16-bit PCM 以外の WAV は扱いません（{0} bit）".format(sample_width * 8))
    data = np.frombuffer(frames, dtype="<i2").astype(np.float32) / 32768.0
    if channels > 1:
        data = data.reshape(-1, channels).mean(axis=1)
    return np.ascontiguousarray(data), sample_rate


def trim_silence(pcm: np.ndarray, sample_rate: int) -> np.ndarray:
    """先頭・末尾の無音を -45 dBFS 基準で落とし、40ms / 80ms の余白を残す。"""
    if pcm.size == 0:
        return pcm
    if pcm.size < int(sample_rate * MIN_TRIM_INPUT_MS / 1000):
        return pcm  # 極端に短いものはトリムしない
    threshold = 10.0 ** (SILENCE_THRESHOLD_DBFS / 20.0)
    loud = np.flatnonzero(np.abs(pcm) > threshold)
    if loud.size == 0:
        return pcm  # 全編ほぼ無音。ノーマライズ側で弾く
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
    """同じディレクトリの一時ファイル経由で置き換える（途中で切れた MP3 を残さない）。"""
    directory = os.path.dirname(path)
    os.makedirs(directory, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(prefix=".tmp-", suffix=".mp3", dir=directory)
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


def estimate_ms_from_mp3(path: str) -> int:
    """既存 MP3 から再生長(ms)を概算する（96kbps モノラル = 12 byte/ms）。"""
    size = os.path.getsize(path)
    return max(1000, int(round(size / 12.0)) - 60)


# ---------------------------------------------------------------------------
# API 呼び出し
# ---------------------------------------------------------------------------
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


RETRYABLE_HTTP = {408, 429, 500, 502, 503, 504}


def request_audio(text: str, voice: str, api_key: str) -> bytes:
    """1 ステップ分の WAV バイト列を取得する。429 / 5xx / タイムアウトは指数バックオフで再試行。"""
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
            last_error = "HTTP {0}".format(exc.code)
            if exc.code not in RETRYABLE_HTTP:
                raise RuntimeError("TTS API が失敗しました（{0}）".format(exc.code))
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            last_error = exc.__class__.__name__
        except ValueError as exc:
            # 応答 JSON / WAV の解釈失敗はリトライしても直りにくいので即時失敗
            raise RuntimeError("応答を解釈できません: {0}".format(exc))
        if attempt < MAX_RETRIES:
            time.sleep(min(60.0, BACKOFF_BASE_SEC * (2 ** attempt)))
    raise RuntimeError("TTS API が {0} 回失敗しました（{1}）".format(MAX_RETRIES + 1, last_error))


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
    # 複数パートは同一音声の分割なので、先頭の WAV ヘッダだけ残して PCM を連結する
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


# ---------------------------------------------------------------------------
# 1 ステップ処理
# ---------------------------------------------------------------------------
def process_step(job: Dict[str, object], api_key: str, force: bool) -> Dict[str, object]:
    """1 ステップ分の音声を生成（またはスキップ）し、実測 ms を返す。"""
    step_id = str(job["id"])
    mp3_path = os.path.join(AUDIO_DIR, step_id + ".mp3")
    if not force and os.path.exists(mp3_path):
        return {"id": step_id, "ok": True, "skipped": True,
                "ms": estimate_ms_from_mp3(mp3_path), "error": None}
    try:
        wav_bytes = request_audio(str(job["speech"]), str(job["voice"]), api_key)
        pcm, sample_rate = decode_wav_to_float(wav_bytes)
        pcm = trim_silence(pcm, sample_rate)
        pcm = normalize_rms(pcm)
        duration_ms = int(round(len(pcm) / float(sample_rate) * 1000.0))
        mp3_bytes = encode_mp3(pcm, sample_rate)
        atomic_write(mp3_path, mp3_bytes)
        return {"id": step_id, "ok": True, "skipped": False,
                "ms": duration_ms, "error": None}
    except Exception as exc:  # 失敗はまとめて報告し、AUDIO_MS からは除外する
        return {"id": step_id, "ok": False, "skipped": False,
                "ms": None, "error": str(exc)}


# ---------------------------------------------------------------------------
# AUDIO_MS の書き戻し
# ---------------------------------------------------------------------------
VAR_BLOCK_RE = re.compile(r"var\s+STD_AUDIO_MS\s*=\s*\{")
EMPTY_OBJECT_RE = re.compile(r"audioMs\s*:\s*\{\s*\}")


def format_var_block(entries: List[Tuple[str, int]], indent: str) -> str:
    if not entries:
        return "{{ {0} }}".format(AUDIO_MS_MARKER)
    body = "".join("{0}  '{1}': {2},\n".format(indent, key, ms) for key, ms in entries)
    return "{{\n{0}  {1}\n{2}{3}}}".format(indent, AUDIO_MS_MARKER, body, indent)


def update_audio_ms(path: str, ms_map: Dict[str, int], step_order: List[str]) -> bool:
    """ファイル内の AUDIO_MS（変数ブロック / audioMs: {}）を実測値で置き換える。"""
    with open(path, "r", encoding="utf-8", newline="") as fp:
        src = fp.read()
    entries = [(sid, ms_map[sid]) for sid in step_order if sid in ms_map]
    if not entries:
        return False
    masked = mask_js(src)
    replacements: List[Tuple[int, int, str]] = []

    var_match = VAR_BLOCK_RE.search(masked)
    if var_match:
        open_idx = masked.find("{", var_match.start())
        end_idx = match_bracket(masked, open_idx)
        if end_idx > open_idx:
            line_start = src.rfind("\n", 0, var_match.start()) + 1
            indent_match = re.match(r"[ \t]*", src[line_start:])
            indent_str = indent_match.group(0) if indent_match else ""
            replacements.append((open_idx, end_idx + 1, format_var_block(entries, indent_str)))

    for empty_match in EMPTY_OBJECT_RE.finditer(masked):
        inner = ", ".join("'{0}': {1}".format(k, v) for k, v in entries)
        replacements.append((empty_match.start(), empty_match.end(), "audioMs: {{ {0} }}".format(inner)))

    if not replacements:
        return False

    updated = src
    for start, end, text in sorted(replacements, key=lambda r: r[0], reverse=True):
        updated = updated[:start] + text + updated[end:]

    directory = os.path.dirname(path)
    fd, tmp_path = tempfile.mkstemp(prefix=".tmp-", suffix=".js", dir=directory)
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="") as fp:
            fp.write(updated)
        os.replace(tmp_path, path)
    except BaseException:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass
        raise
    return True


# ---------------------------------------------------------------------------
# メイン
# ---------------------------------------------------------------------------
def print_dry_run(units: List[Dict[str, object]], missing_units: List[str], force: bool) -> int:
    print("app14 標準版 ナレーション生成プレビュー（--dry-run / API は呼びません）")
    print("")
    total_steps = 0
    total_existing = 0
    for unit in units:
        key = str(unit["key"])
        voice = voice_for(key)
        steps = unit["steps"]
        assert isinstance(steps, list)
        existing = sum(
            1 for st in steps
            if os.path.exists(os.path.join(AUDIO_DIR, str(st["id"]) + ".mp3"))
        )
        total_steps += len(steps)
        total_existing += existing
        voice_label = "女性" if voice == VOICE_FEMALE else "男性"
        print("- {0}".format(unit["name"]))
        print("    単元キー : {0}".format(key))
        print("    ボイス   : {0}（{1}）".format(voice, voice_label))
        print("    ステップ : {0}件（既存 {1} / 未生成 {2}）".format(
            len(steps), existing, len(steps) - existing))
    if missing_units:
        print("")
        print("未実装の単元（ファイルなし）: {0}".format(", ".join(missing_units)))
    print("")
    print("合計: {0}単元 / {1}ステップ（既存 {2} / 未生成 {3}）".format(
        len(units), total_steps, total_existing, total_steps - total_existing))
    print("モード: {0}".format("--force（既存も再生成）" if force else "未生成のみ生成"))
    return 0


def configure_stdio() -> None:
    """パイプ経由のときだけ UTF-8 で出力する（コンソール直結時は OS 既定のまま）。"""
    for stream in (sys.stdout, sys.stderr):
        if stream is None:
            continue
        try:
            if not stream.isatty():
                stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, OSError):
            pass


def main(argv: Optional[List[str]] = None) -> int:
    configure_stdio()
    parser = argparse.ArgumentParser(
        description="app14 標準版のナレーション音声を生成し AUDIO_MS を更新する")
    parser.add_argument("--dry-run", action="store_true",
                        help="API を呼ばず、対象単元・ステップ数・ボイス割当だけ表示する")
    parser.add_argument("--unit", action="append", metavar="KEY",
                        help="指定した単元だけ処理する（複数指定可）")
    parser.add_argument("--force", action="store_true",
                        help="既存の MP3 があっても再生成する")
    parser.add_argument("--workers", type=int, default=4,
                        help="並列生成数（既定 4）")
    parser.add_argument("--no-update-js", action="store_true",
                        help="std-*.js の AUDIO_MS を書き戻さない")
    args = parser.parse_args(argv)

    if not os.path.isdir(UNITS_DIR):
        sys.stderr.write("単元ディレクトリが見つかりません: {0}\n".format(UNITS_DIR))
        return 1

    only = None
    if args.unit:
        only = []
        for key in args.unit:
            for candidate in (key, key + "_std"):
                if candidate in FEMALE_UNITS or candidate in MALE_UNITS or candidate.endswith("_std"):
                    only.append(candidate)
                    break
        unknown = [k for k in only if k not in EXPECTED_UNITS]
        if unknown:
            sys.stderr.write("未知の単元キー: {0}\n".format(", ".join(unknown)))
            return 1

    units = scan_units()
    found_keys = {str(u["key"]) for u in units}
    if only:
        for key in only:
            if key not in found_keys:
                sys.stderr.write("単元ファイルが見つかりません: {0}\n".format(key))
                return 1
        units = [u for u in units if str(u["key"]) in only]
    if not units:
        sys.stderr.write("対象の std-*.js が見つかりません: {0}\n".format(UNITS_DIR))
        return 1

    for unit in units:
        if not unit["steps"]:
            sys.stderr.write("{0}: ステップを抽出できませんでした\n".format(unit["name"]))
            return 1
        try:
            voice_for(str(unit["key"]))
        except ValueError as exc:
            sys.stderr.write(str(exc) + "\n")
            return 1

    if args.dry_run:
        missing = [k for k in EXPECTED_UNITS if k not in found_keys]
        return print_dry_run(units, missing, args.force)

    api_key = read_api_key()
    os.makedirs(AUDIO_DIR, exist_ok=True)

    # 単元ごとのジョブを作る（同一 ID は 1 回だけ）
    jobs: List[Dict[str, object]] = []
    step_ids_by_unit: Dict[str, List[str]] = {}
    job_index: Dict[str, Dict[str, object]] = {}
    for unit in units:
        key = str(unit["key"])
        voice = voice_for(key)
        ids: List[str] = []
        for st in unit["steps"]:
            step_id = str(st["id"])
            ids.append(step_id)
            if step_id in job_index:
                continue
            job = {"id": step_id, "speech": str(st["speech"]), "voice": voice, "unit": key}
            job_index[step_id] = job
            jobs.append(job)
        step_ids_by_unit[key] = ids

    started = time.time()
    results: Dict[str, Dict[str, object]] = {}
    printed = 0
    total = len(jobs)
    workers = max(1, int(args.workers))
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = [pool.submit(process_step, job, api_key, args.force) for job in jobs]
        for future in futures:
            result = future.result()
            results[str(result["id"])] = result
            printed += 1
            step_id = str(result["id"])
            if result["ok"]:
                state = "skip" if result["skipped"] else "done"
                print("[{0}/{1}] {2} {3} {4}ms".format(
                    printed, total, state, step_id, result["ms"]))
            else:
                print("[{0}/{1}] fail {2}: {3}".format(printed, total, step_id, result["error"]),
                      file=sys.stderr)

    # 単元ファイルへ実測値を書き戻す（失敗したステップは含めない）
    updated_files: List[str] = []
    if not args.no_update_js:
        for unit in units:
            key = str(unit["key"])
            ids = step_ids_by_unit[key]
            ms_map = {
                sid: int(results[sid]["ms"])
                for sid in ids
                if sid in results and results[sid]["ok"] and results[sid]["ms"] is not None
            }
            if not ms_map:
                continue
            if update_audio_ms(str(unit["file"]), ms_map, ids):
                updated_files.append(str(unit["name"]))

    elapsed = time.time() - started
    generated = sum(1 for r in results.values() if r["ok"] and not r["skipped"])
    skipped = sum(1 for r in results.values() if r["ok"] and r["skipped"])
    failed = [r for r in results.values() if not r["ok"]]

    print("")
    print("==== サマリ ====")
    print("生成: {0}件 / スキップ: {1}件 / 失敗: {2}件 / 合計 {3:.1f}秒".format(
        generated, skipped, len(failed), elapsed))
    if updated_files:
        print("AUDIO_MS 更新: {0}".format(", ".join(updated_files)))
    elif not args.no_update_js:
        print("AUDIO_MS 更新: なし")
    if failed:
        print("失敗したステップ:")
        for r in failed:
            print("  - {0}: {1}".format(r["id"], r["error"]))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
