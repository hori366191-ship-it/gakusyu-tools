#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
学習ツール PWA アイコン＆マニフェスト生成スクリプト

ポータル（site/index.html）と全 21 アプリ（site/app1〜app21）を
個別の PWA としてインストール可能にするため、次の生成物を site/pwa/ 配下へ出力する。

  - site/pwa/icons/<slug>-180.png   … apple-touch-icon 用（不透明背景・透過なし）
  - site/pwa/icons/<slug>-192.png   … マニフェスト用 192x192
  - site/pwa/icons/<slug>-512.png   … マニフェスト用 512x512
  - site/pwa/<slug>/manifest.webmanifest … 各アプリのマニフェスト

slug は portal / app1〜app21 の全 22 件。
site/app1〜site/app21 の各ディレクトリ内には新規ファイルを置かない
（site/app17 は既存テストがディレクトリ一覧を完全一致検査するため）。

実行:
  python scripts/pwa/build-pwa-assets.py
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import resvg_py
from PIL import Image

# リポジトリルート（このスクリプトは scripts/pwa/ にある）
REPO_ROOT = Path(__file__).resolve().parents[2]
SITE_DIR = REPO_ROOT / "site"
PWA_DIR = SITE_DIR / "pwa"
ICON_DIR = PWA_DIR / "icons"
ICON_SIZES = (180, 192, 512)
# 端末のホーム画面でアイコンが角丸マスクされても欠けないよう、内側の図柄は 78% に収める
GLYPH_SCALE = 0.78

# app14 は favicon.svg を持たないため、index.html の data-URI SVG と同じ図柄をここで定義する
APP14_SVG = (
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'>"
    "<rect width='32' height='32' rx='7' fill='#F7F4EC'/>"
    "<path d='M5 25 Q16 23 27 7' fill='none' stroke='#222' stroke-width='2.4' stroke-linecap='round'/>"
    "<path d='M8 20 L24 14' stroke='#D94E41' stroke-width='2' stroke-linecap='round'/>"
    "</svg>"
)

# 22 件分の定義。id / start_url / scope は site/pwa/<slug>/manifest.webmanifest からの相対パス。
APPS = [
    {
        "slug": "portal",
        "src": SITE_DIR / "favicon.svg",
        "name": "学習ツール",
        "short_name": "学習ツール",
        "theme_color": "#1e2a4a",
        "background_color": "#fdfcf8",
        "id": "../../",
        "start_url": "../../",
        "scope": "../../",
    },
    {
        "slug": "app1",
        "src": SITE_DIR / "app1" / "favicon.svg",
        "name": "公式・暗記辞典",
        "short_name": "暗記辞典",
        "theme_color": "#a67c52",
        "background_color": "#f9f9f9",
    },
    {
        "slug": "app2",
        "src": SITE_DIR / "app2" / "favicon.svg",
        "name": "英語長文 多読リーダー",
        "short_name": "多読リーダー",
        "theme_color": "#4d9e68",
        "background_color": "#f6f7fb",
    },
    {
        "slug": "app3",
        "src": SITE_DIR / "app3" / "favicon.svg",
        "name": "正規分布 シミュレーター",
        "short_name": "正規分布",
        "theme_color": "#4a7fc1",
        "background_color": "#f7f4ec",
    },
    {
        "slug": "app4",
        "src": SITE_DIR / "app4" / "favicon.svg",
        "name": "立体図形ビューア",
        "short_name": "立体図形",
        "theme_color": "#4a7fc1",
        "background_color": "#f7f4ec",
    },
    {
        "slug": "app5",
        "src": SITE_DIR / "app5" / "favicon.svg",
        "name": "原子・周期表ツール",
        "short_name": "周期表",
        "theme_color": "#8464c8",
        "background_color": "#f7f4ec",
    },
    {
        "slug": "app6",
        "src": SITE_DIR / "app6" / "favicon.svg",
        "name": "微分積分ビジュアライザー",
        "short_name": "微分積分",
        "theme_color": "#4a7fc1",
        "background_color": "#f7f4ec",
    },
    {
        "slug": "app7",
        "src": SITE_DIR / "app7" / "favicon.svg",
        "name": "月と星座シミュレーター",
        "short_name": "月と星座",
        "theme_color": "#8464c8",
        "background_color": "#f7f4ec",
    },
    {
        "slug": "app8",
        "src": SITE_DIR / "app8" / "favicon.svg",
        "name": "英文法ビジュアライザー",
        "short_name": "英文法",
        "theme_color": "#4d9e68",
        "background_color": "#f6f7fb",
    },
    {
        "slug": "app9",
        "src": SITE_DIR / "app9" / "favicon.svg",
        "name": "原稿用紙メーカー",
        "short_name": "原稿用紙",
        "theme_color": "#a67c52",
        "background_color": "#ecefee",
    },
    {
        "slug": "app10",
        "src": SITE_DIR / "app10" / "favicon.svg",
        "name": "有機化学ビルダー",
        "short_name": "有機化学",
        "theme_color": "#146d75",
        "background_color": "#f4f1e8",
    },
    {
        "slug": "app11",
        "src": SITE_DIR / "app11" / "favicon.svg",
        "name": "有機反応マップ",
        "short_name": "反応マップ",
        "theme_color": "#146d75",
        "background_color": "#f4f1e8",
    },
    {
        "slug": "app12",
        "src": SITE_DIR / "app12" / "favicon.svg",
        "name": "学習プリント",
        "short_name": "学習プリント",
        "theme_color": "#a67c52",
        "background_color": "#fdfcf8",
    },
    {
        "slug": "app13",
        "src": SITE_DIR / "app13" / "favicon.svg",
        "name": "星巡り — 幻想太陽系",
        "short_name": "星巡り",
        "theme_color": "#03050a",
        "background_color": "#03050a",
    },
    {
        "slug": "app14",
        "svg": APP14_SVG,
        "name": "数学は世の中でどのように使われるか",
        "short_name": "数学は世の中で",
        "theme_color": "#F7F4EC",
        "background_color": "#FCFAF3",
    },
    {
        "slug": "app15",
        "src": SITE_DIR / "app15" / "favicon.svg",
        "name": "3D 大学施設・研究室図鑑",
        "short_name": "大学施設図鑑",
        "theme_color": "#101620",
        "background_color": "#0b1220",
    },
    {
        "slug": "app16",
        "src": SITE_DIR / "app16" / "favicon.svg",
        "name": "学問小話",
        "short_name": "学問小話",
        "theme_color": "#0B1325",
        "background_color": "#081020",
    },
    {
        "slug": "app17",
        "src": SITE_DIR / "app17" / "favicon.svg",
        "name": "漢字の成り立ち",
        "short_name": "漢字の成り立ち",
        "theme_color": "#26221c",
        "background_color": "#f8f4ea",
    },
    {
        "slug": "app18",
        "src": SITE_DIR / "app18" / "favicon.svg",
        "name": "機械仕掛けの九九計算",
        "short_name": "九九計算",
        "theme_color": "#1a120b",
        "background_color": "#1a120b",
    },
    {
        "slug": "app19",
        "src": SITE_DIR / "app19" / "favicon.svg",
        "name": "レトロタイプライター英単語",
        "short_name": "タイプ英単語",
        "theme_color": "#1a120b",
        "background_color": "#1a120b",
        "id": "../../app19/index.html",
        "start_url": "../../app19/index.html",
        "scope": "../../app19/",
    },
    {
        "slug": "app20",
        "src": SITE_DIR / "app20" / "favicon.svg",
        "name": "3D 電気回路ラボ",
        "short_name": "電気回路ラボ",
        "theme_color": "#14100c",
        "background_color": "#14100c",
    },
    {
        "slug": "app21",
        "src": SITE_DIR / "app21" / "favicon.svg",
        "name": "木製立体 日本・世界地図パズル＆図鑑カルテ",
        "short_name": "地図パズル",
        "theme_color": "#17324a",
        "background_color": "#13293d",
    },
]


def load_svg(app: dict) -> str:
    """アプリの元 SVG テキストを読み込む（app14 はスクリプト内定義を使用）。"""
    if "svg" in app:
        return app["svg"]
    path = app["src"]
    if not path.is_file():
        raise FileNotFoundError(f"SVG が見つかりません: {path}")
    return path.read_text(encoding="utf-8")


def parse_start_color(svg_text: str) -> str:
    """SVG の背景色（最初の塗りつぶし rect の fill、またはグラデーション先頭色）を推定する。"""
    for m in re.finditer(r"<rect\b[^>]*>", svg_text):
        tag = m.group(0)
        fill_m = re.search(r'\bfill\s*=\s*["\']([^"\']+)["\']', tag)
        if not fill_m:
            continue
        fill = fill_m.group(1).strip()
        if fill.startswith("#"):
            return fill
        grad = re.match(r"url\(#([^)]+)\)", fill)
        if grad:
            gid = re.escape(grad.group(1))
            gm = re.search(
                r'<linearGradient\b[^>]*\bid\s*=\s*["\']' + gid + r'["\'][^>]*>(.*?)</linearGradient>',
                svg_text,
                re.S,
            )
            if gm:
                stop = re.search(r'stop-color\s*=\s*["\']([^"\']+)["\']', gm.group(1))
                if stop:
                    return stop.group(1).strip()
    return "#1e2a4a"


def extract_viewbox(svg_text: str) -> str:
    """SVG の viewBox（無ければ 0 0 32 32）を返す。"""
    m = re.search(r'\bviewBox\s*=\s*["\']([^"\']+)["\']', svg_text)
    return m.group(1).strip() if m else "0 0 32 32"


def extract_inner(svg_text: str) -> str:
    """<svg> ルートの内側だけを取り出す。"""
    body = re.sub(r"<\?xml[^>]*\?>", "", svg_text)
    start = body.find("<svg")
    if start < 0:
        raise ValueError("SVG ルート要素が見つかりません")
    open_end = body.find(">", start)
    close_start = body.rfind("</svg>")
    if open_end < 0 or close_start < 0:
        raise ValueError("SVG の構造が不正です")
    return body[open_end + 1 : close_start]


def build_composite_svg(app: dict) -> str:
    """不透明な背景の上に元アイコンの図柄を 78% で中央配置した合成 SVG を作る。"""
    svg_text = load_svg(app)
    bg = parse_start_color(svg_text)
    viewbox = extract_viewbox(svg_text)
    inner = extract_inner(svg_text)
    canvas = 512
    size = round(canvas * GLYPH_SCALE, 3)
    offset = round((canvas - size) / 2, 3)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {canvas} {canvas}" '
        f'width="{canvas}" height="{canvas}">\n'
        f'  <rect width="{canvas}" height="{canvas}" fill="{bg}"/>\n'
        f'  <svg x="{offset}" y="{offset}" width="{size}" height="{size}" '
        f'viewBox="{viewbox}" preserveAspectRatio="xMidYMid meet">\n'
        f"{inner}\n"
        f"  </svg>\n"
        f"</svg>\n"
    )


def render_icons(app: dict) -> None:
    """180/192/512 の PNG アイコンを生成し、不透明背景であることを検証する。"""
    slug = app["slug"]
    svg = build_composite_svg(app)
    for size in ICON_SIZES:
        png_bytes = resvg_py.svg_to_bytes(svg_string=svg, width=size, height=size)
        out_path = ICON_DIR / f"{slug}-{size}.png"
        out_path.write_bytes(png_bytes)
        # 透過部が残っていないこと（apple-touch-icon の黒塗り防止）と寸法を確認
        with Image.open(out_path) as img:
            if img.size != (size, size):
                raise ValueError(f"{out_path.name}: 寸法不一致 {img.size}")
            rgba = img.convert("RGBA")
            alpha = rgba.getchannel("A")
            if alpha.getextrema()[0] != 255:
                raise ValueError(f"{out_path.name}: 不透明でない画素が残っています")
        print(f"[pwa] wrote {out_path.relative_to(REPO_ROOT)} ({size}x{size})")


def build_manifest(app: dict) -> dict:
    """マニフェスト JSON オブジェクトを組み立てる。"""
    slug = app["slug"]
    id_url = app.get("id", f"../../{slug}/")
    start_url = app.get("start_url", f"../../{slug}/")
    scope = app.get("scope", f"../../{slug}/")
    return {
        "id": id_url,
        "name": app["name"],
        "short_name": app["short_name"],
        "start_url": start_url,
        "scope": scope,
        "display": "standalone",
        "lang": "ja",
        "theme_color": app["theme_color"],
        "background_color": app["background_color"],
        "icons": [
            {
                "src": f"../icons/{slug}-192.png",
                "sizes": "192x192",
                "type": "image/png",
                "purpose": "any",
            },
            {
                "src": f"../icons/{slug}-512.png",
                "sizes": "512x512",
                "type": "image/png",
                "purpose": "any",
            },
        ],
    }


def write_manifests() -> None:
    """22 件分の manifest.webmanifest を書き出す。"""
    for app in APPS:
        slug = app["slug"]
        out_dir = PWA_DIR / slug
        out_dir.mkdir(parents=True, exist_ok=True)
        out_path = out_dir / "manifest.webmanifest"
        manifest = build_manifest(app)
        out_path.write_text(
            json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
            newline="\n",
        )
        print(f"[pwa] wrote {out_path.relative_to(REPO_ROOT)}")


def update_app19_manifest() -> None:
    """app19 の既存 app-manifest.json に id と PNG アイコンを追加する。"""
    out_path = SITE_DIR / "app19" / "app-manifest.json"
    manifest = {
        "id": "./index.html",
        "name": "レトロタイプライター英単語",
        "short_name": "タイプ英単語",
        "start_url": "./index.html",
        "scope": "./",
        "display": "standalone",
        "lang": "ja",
        "background_color": "#1a120b",
        "theme_color": "#1a120b",
        "icons": [
            {
                "src": "./favicon.svg",
                "sizes": "any",
                "type": "image/svg+xml",
                "purpose": "any",
            },
            {
                "src": "../pwa/icons/app19-192.png",
                "sizes": "192x192",
                "type": "image/png",
                "purpose": "any",
            },
            {
                "src": "../pwa/icons/app19-512.png",
                "sizes": "512x512",
                "type": "image/png",
                "purpose": "any",
            },
        ],
    }
    out_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    print(f"[pwa] wrote {out_path.relative_to(REPO_ROOT)}")


def main() -> int:
    ICON_DIR.mkdir(parents=True, exist_ok=True)
    if len(APPS) != 22:
        raise ValueError(f"APPS は 22 件である必要があります: {len(APPS)}")
    for app in APPS:
        render_icons(app)
    write_manifests()
    update_app19_manifest()
    print(f"[pwa] done: {len(APPS)} apps")
    return 0


if __name__ == "__main__":
    sys.exit(main())
