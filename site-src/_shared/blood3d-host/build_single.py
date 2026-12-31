#!/usr/bin/env python3
"""Blood 3D 共通ホスト基盤：単一 HTML バンドラ（ライブラリ兼 CLI）。

共通ホスト JS モジュール群と WASM Base64・任意プレースホルダーをテンプレート HTML へ
インライン展開し、</script 注入検証・未展開プレースホルダー検出・サイズ計測を行う。
"""

from __future__ import annotations

import argparse
import base64
import gzip
import os
import sys
from pathlib import Path
from typing import Mapping, Sequence

DEFAULT_MODULES: tuple[str, ...] = (
    "drs.js",
    "webgl-bridge.js",
    "audio-bridge.js",
    "diag-hud.js",
)
DEFAULT_HOST_PLACEHOLDER = "__BLOOD3D_HOST_JS__"
DEFAULT_WASM_PLACEHOLDER = "__WASM_BASE64__"


def _assert_no_script_close(text: str, source_name: str) -> None:
    """インライン展開される JS/JSON 文字列に </script が含まれていないことを検証する。"""
    if "</script" in text.lower():
        raise ValueError(f"Unsafe '</script' sequence detected in {source_name}")


def _resolve_module_path(host_dir: Path, rel_module: str) -> Path:
    """ホストディレクトリ配下の安全な相対モジュールパスを解決する。"""
    rel = rel_module.strip().replace("\\", "/")
    if not rel:
        raise ValueError("Empty module name is not allowed")
    host_root = host_dir.resolve()
    candidate = (host_root / rel).resolve()
    try:
        candidate.relative_to(host_root)
    except ValueError as exc:
        raise ValueError(f"Module path escapes host_dir: {rel_module}") from exc
    if not candidate.is_file():
        raise FileNotFoundError(f"Host module not found: {candidate}")
    return candidate


def _load_host_bundle(
    host_dir: Path,
    modules: Sequence[str],
    *,
    check_script_close: bool = True,
) -> tuple[str, list[str]]:
    """指定された共通ホスト JS モジュール群を順序連結して返す。"""
    chunks: list[str] = []
    loaded: list[str] = []
    for raw_mod in modules:
        mod = raw_mod.strip()
        if not mod:
            continue
        mod_path = _resolve_module_path(host_dir, mod)
        src = mod_path.read_text(encoding="utf-8")
        if check_script_close:
            _assert_no_script_close(src, f"host module '{mod}'")
        rel_norm = mod.replace("\\", "/")
        chunks.append(f"/* --- blood3d-host: {rel_norm} --- */\n{src.rstrip()}\n")
        loaded.append(rel_norm)
    combined = "\n".join(chunks)
    if check_script_close:
        _assert_no_script_close(combined, "combined host JS bundle")
    return combined, loaded


def bundle_single_html(
    template_path: str | os.PathLike[str],
    wasm_path: str | os.PathLike[str],
    output_path: str | os.PathLike[str],
    *,
    modules: Sequence[str] | None = None,
    host_dir: str | os.PathLike[str] | None = None,
    extra_replacements: Mapping[str, str] | None = None,
    check_script_close: bool = True,
    host_placeholder: str = DEFAULT_HOST_PLACEHOLDER,
    wasm_placeholder: str = DEFAULT_WASM_PLACEHOLDER,
    label: str | None = None,
    quiet: bool = False,
) -> dict[str, object]:
    """テンプレート HTML へ共通ホスト JS・WASM Base64・任意置換マップを展開して出力する。"""
    tpl_file = Path(template_path)
    wasm_file = Path(wasm_path)
    out_file = Path(output_path)
    resolved_host_dir = (
        Path(host_dir).resolve()
        if host_dir is not None
        else Path(__file__).resolve().parent
    )

    if not tpl_file.is_file():
        raise FileNotFoundError(f"Template HTML not found: {tpl_file}")
    if not wasm_file.is_file():
        raise FileNotFoundError(f"WASM binary not found: {wasm_file}")

    selected_modules = list(DEFAULT_MODULES) if modules is None else [m.strip() for m in modules if m.strip()]
    host_js, loaded_modules = _load_host_bundle(
        resolved_host_dir,
        selected_modules,
        check_script_close=check_script_close,
    )

    wasm_bytes = wasm_file.read_bytes()
    wasm_raw_bytes = len(wasm_bytes)
    wasm_gzip_bytes = len(gzip.compress(wasm_bytes, compresslevel=9))
    wasm_b64 = base64.b64encode(wasm_bytes).decode("ascii")

    tpl = tpl_file.read_text(encoding="utf-8")

    # 共通ホスト JS プレースホルダー展開（コメント形式 /* __BLOOD3D_HOST_JS__ */ を優先）
    host_comment_token = f"/* {host_placeholder} */"
    if host_comment_token in tpl:
        out = tpl.replace(host_comment_token, host_js, 1)
    elif host_placeholder in tpl:
        out = tpl.replace(host_placeholder, host_js, 1)
    elif loaded_modules:
        raise ValueError(
            f"Host placeholder '{host_comment_token}' or '{host_placeholder}' missing in template: {tpl_file}"
        )
    else:
        out = tpl

    # WASM Base64 プレースホルダー展開
    if wasm_placeholder not in out:
        raise ValueError(f"WASM placeholder '{wasm_placeholder}' missing in template: {tpl_file}")
    out = out.replace(wasm_placeholder, wasm_b64, 1)

    # 任意追加プレースホルダー展開と安全検証
    extra_keys: list[str] = []
    if extra_replacements:
        for key, value in extra_replacements.items():
            if not key:
                raise ValueError("Replacement key must not be empty")
            str_val = str(value)
            if check_script_close:
                _assert_no_script_close(str_val, f"replacement '{key}'")
            if key not in out:
                raise ValueError(f"Placeholder '{key}' missing in template: {tpl_file}")
            out = out.replace(key, str_val)
            extra_keys.append(key)

    # 出力 HTML 内に未展開プレースホルダーが残っていないことを検証
    check_tokens = [host_placeholder, wasm_placeholder, *extra_keys]
    for token in check_tokens:
        if token in out:
            raise ValueError(f"Unexpanded placeholder remains in output HTML: {token}")

    out_file.parent.mkdir(parents=True, exist_ok=True)
    with out_file.open("w", encoding="utf-8", newline="\n") as fh:
        fh.write(out)

    html_bytes = len(out.encode("utf-8"))
    tag = f"[{label}]" if label else "[blood3d-host]"
    if not quiet:
        print(f"{tag} WASM size: {wasm_raw_bytes} bytes raw / {wasm_gzip_bytes} bytes gzip")
        print(f"{tag} Host modules ({len(loaded_modules)}): {', '.join(loaded_modules) if loaded_modules else '(none)'}")
        print(f"{tag} Wrote {out_file} ({html_bytes} bytes)")

    return {
        "output_path": str(out_file),
        "modules": loaded_modules,
        "wasm_raw_bytes": wasm_raw_bytes,
        "wasm_gzip_bytes": wasm_gzip_bytes,
        "html_bytes": html_bytes,
        "html_chars": len(out),
    }


def _parse_kv_arg(raw: str, flag_name: str) -> tuple[str, str]:
    """KEY=VALUE 形式の CLI 引数を先頭の '=' で安全に分割する。"""
    if "=" not in raw:
        raise ValueError(f"{flag_name} requires KEY=VALUE format, got: {raw!r}")
    key, value = raw.split("=", 1)
    if not key:
        raise ValueError(f"{flag_name} key must not be empty: {raw!r}")
    return key, value


def _build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Blood 3D 共通ホスト基盤：単一 HTML バンドラ",
    )
    parser.add_argument("--template", required=True, help="入力テンプレート HTML パス")
    parser.add_argument("--wasm", required=True, help="埋め込む WASM バイナリパス")
    parser.add_argument("--output", required=True, help="出力する単一 HTML パス")
    parser.add_argument(
        "--modules",
        default=",".join(DEFAULT_MODULES),
        help="カンマ区切りの共通ホスト JS モジュール一覧（既定: drs.js,webgl-bridge.js,audio-bridge.js,diag-hud.js）",
    )
    parser.add_argument(
        "--host-dir",
        default=None,
        help="共通ホスト JS ディレクトリ（既定: build_single.py と同ディレクトリ）",
    )
    parser.add_argument(
        "--replace",
        action="append",
        default=[],
        metavar="KEY=VALUE",
        help="任意プレースホルダーの文字列置換（複数指定可）",
    )
    parser.add_argument(
        "--replace-file",
        action="append",
        default=[],
        metavar="KEY=PATH",
        help="任意プレースホルダーを UTF-8 ファイル内容で置換（複数指定可）",
    )
    parser.add_argument(
        "--no-check-script-close",
        action="store_true",
        help="</script 注入検証を無効化（通常は指定しないこと）",
    )
    parser.add_argument(
        "--label",
        default=None,
        help="標準出力ログのラベル名（例: app18, app19）",
    )
    parser.add_argument(
        "--quiet",
        action="store_true",
        help="サイズ・出力ログを抑制する",
    )
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    parser = _build_arg_parser()
    args = parser.parse_args(argv)

    modules = [m.strip() for m in args.modules.split(",") if m.strip()]
    replacements: dict[str, str] = {}

    for item in args.replace:
        key, val = _parse_kv_arg(item, "--replace")
        replacements[key] = val

    for item in args.replace_file:
        key, path_str = _parse_kv_arg(item, "--replace-file")
        file_path = Path(path_str)
        if not file_path.is_file():
            raise FileNotFoundError(f"Replacement file not found for '{key}': {file_path}")
        replacements[key] = file_path.read_text(encoding="utf-8")

    bundle_single_html(
        args.template,
        args.wasm,
        args.output,
        modules=modules,
        host_dir=args.host_dir,
        extra_replacements=replacements or None,
        check_script_close=not args.no_check_script_close,
        label=args.label,
        quiet=args.quiet,
    )
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:  # pragma: no cover
        print(f"[blood3d-host] ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
