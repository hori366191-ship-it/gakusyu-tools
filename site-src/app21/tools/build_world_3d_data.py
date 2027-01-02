#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
site-src/app21/tools/build_world_3d_data.py

Natural Earth（Public Domain）から世界 6 州・全 197 カ国・地域の
3D トポロジー整合パズルデータ（WBD1 バイナリを gzip+Base64 化したバンドル）
および日本語図鑑カルテ JSON をオフライン・決定論的・冪等に生成するスクリプト。

入力（OS 一時領域キャッシュへ自動取得）:
  - ne_50m_admin_0_countries.geojson
  - ne_10m_admin_0_countries.geojson（極小国インセット用）

出力:
  - site-src/app21/data/world_boards_b64.json
  - site-src/app21/data/world_cards.json
"""

from __future__ import annotations

import base64
import gzip
import heapq
import itertools
import json
import math
import struct
import sys
import tempfile
import urllib.request
from collections import defaultdict
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Set, Tuple

import numpy as np

# 同ディレクトリのマスタを読み込む
SCRIPT_PATH = Path(__file__).resolve()
TOOLS_DIR = SCRIPT_PATH.parent
REPO_ROOT = SCRIPT_PATH.parents[3]
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

import world_catalog_master as master

OUT_DIR = REPO_ROOT / "site-src" / "app21" / "data"
OUT_BOARDS_B64_JSON = OUT_DIR / "world_boards_b64.json"
OUT_WORLD_CARDS_JSON = OUT_DIR / "world_cards.json"

NE_CACHE_DIR = Path(tempfile.gettempdir()) / "app21_ne_cache"
NE_URLS = {
    "ne_50m_admin_0_countries.geojson": "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson",
    "ne_10m_admin_0_countries.geojson": "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson",
}

WBD1_MAGIC = 0x31444257  # ASCII "WBD1" リトルエンディアン
HEIGHTMAP_SIZE = 256

Point = Tuple[float, float]


# ---------------- Natural Earth キャッシュ取得 ----------------

def ensure_ne_geojson(filename: str) -> Dict[str, object]:
    """OS 一時領域キャッシュへ Natural Earth GeoJSON を取得して読み込む"""
    NE_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    path = NE_CACHE_DIR / filename
    if not path.exists() or path.stat().st_size < 10000:
        url = NE_URLS[filename]
        print(f"[world-data] Downloading {filename} to {path} ...")
        urllib.request.urlretrieve(url, path)
    return json.loads(path.read_text(encoding="utf-8"))


def resolve_ne_iso(props: Dict[str, object]) -> str:
    """Natural Earth のプロパティから正規 ISO-A3 コードへ解決する"""
    adm = str(props.get("ADM0_A3") or "").strip()
    if adm == "SDS":
        return "SSD"
    if adm == "KOS":
        return "XKX"
    if adm == "PSX":
        return "PSE"
    if adm in master.MERGE_INTO_COUNTRY:
        return master.MERGE_INTO_COUNTRY[adm]
    if adm and adm != "-99":
        return adm
    eh = str(props.get("ISO_A3_EH") or "").strip()
    if eh and eh != "-99":
        return eh
    iso = str(props.get("ISO_A3") or "").strip()
    if iso and iso != "-99":
        return iso
    return ""


# ---------------- 基本 2D 幾何ユーティリティ（build_japan_3d_data.py 互換） ----------------

def ring_signed_area(ring: Sequence[Point]) -> float:
    """2D 符号付き面積（(x, z) 平面で < 0 が上面 +Y 向き反時計回り）"""
    a = 0.0
    n = len(ring)
    for i in range(n):
        x0, y0 = ring[i]
        x1, y1 = ring[(i + 1) % n]
        a += x0 * y1 - x1 * y0
    return 0.5 * a


def dist_sq(a: Point, b: Point) -> float:
    dx = a[0] - b[0]
    dy = a[1] - b[1]
    return dx * dx + dy * dy


def dist(a: Point, b: Point) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1])


def quantize_pt(p: Point, digits: int = 4) -> Point:
    return (round(p[0], digits), round(p[1], digits))


def point_seg_project(p: Point, a: Point, b: Point) -> Tuple[float, float]:
    """点 p から線分 ab への射影パラメータ t と距離を返す"""
    dx = b[0] - a[0]
    dy = b[1] - a[1]
    l2 = dx * dx + dy * dy
    if l2 <= 1e-18:
        return 0.0, dist(p, a)
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2
    tc = max(0.0, min(1.0, t))
    hx = a[0] + tc * dx
    hy = a[1] + tc * dy
    return t, math.hypot(p[0] - hx, p[1] - hy)


def point_in_ring(px: float, py: float, ring: Sequence[Point]) -> bool:
    """レイキャスト法による点内包判定"""
    inside = False
    n = len(ring)
    j = n - 1
    for i in range(n):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if (yi > py) != (yj > py):
            x_int = (xj - xi) * (py - yi) / (yj - yi) + xi
            if px < x_int:
                inside = not inside
        j = i
    return inside


def signed_dist_to_ring(px: float, py: float, ring: Sequence[Point]) -> float:
    """ポリゴン内部なら正、外部なら負となる境界までの符号付き最短距離"""
    min_d = float("inf")
    n = len(ring)
    for i in range(n):
        _, d = point_seg_project((px, py), ring[i], ring[(i + 1) % n])
        if d < min_d:
            min_d = d
    return min_d if point_in_ring(px, py, ring) else -min_d


def pole_of_inaccessibility(
    ring: Sequence[Point],
    holes: Sequence[Sequence[Point]] = (),
    precision: float = 2e-3,
) -> Tuple[float, float, float]:
    """Polylabel 方式による内接最大円中心（視覚中心）を決定論的に算出（穴考慮対応）"""
    xs = [p[0] for p in ring]
    ys = [p[1] for p in ring]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    width = max_x - min_x
    height = max_y - min_y
    cell_size = min(width, height)
    if cell_size <= 1e-9:
        return (min_x + max_x) * 0.5, (min_y + max_y) * 0.5, 0.0

    def eval_dist(px: float, py: float) -> float:
        d = signed_dist_to_ring(px, py, ring)
        if d > 0.0 and holes:
            for h in holes:
                dh = signed_dist_to_ring(px, py, h)
                # 穴の内部なら負、外部なら穴境界までの距離でクランプ
                d = min(d, -dh)
        return d

    # 重心候補
    a = 0.0
    cx = 0.0
    cy = 0.0
    n = len(ring)
    for i in range(n):
        x0, y0 = ring[i]
        x1, y1 = ring[(i + 1) % n]
        f = x0 * y1 - x1 * y0
        a += f
        cx += (x0 + x1) * f
        cy += (y0 + y1) * f
    if abs(a) > 1e-12:
        cx /= 3.0 * a
        cy /= 3.0 * a
    else:
        cx = (min_x + max_x) * 0.5
        cy = (min_y + max_y) * 0.5

    best_x, best_y = cx, cy
    best_d = eval_dist(best_x, best_y)
    bx, by = (min_x + max_x) * 0.5, (min_y + max_y) * 0.5
    bd = eval_dist(bx, by)
    if bd > best_d:
        best_x, best_y, best_d = bx, by, bd

    h_step = cell_size * 0.5
    sqrt2 = math.sqrt(2.0)
    heap: List[Tuple[float, int, float, float, float, float]] = []
    tid = 0

    def push_cell(x: float, y: float, half: float) -> None:
        nonlocal tid
        d = eval_dist(x, y)
        tid += 1
        heapq.heappush(heap, (-(d + half * sqrt2), tid, x, y, half, d))

    nx = max(1, int(math.ceil(width / cell_size)))
    ny = max(1, int(math.ceil(height / cell_size)))
    for ix in range(nx):
        for iy in range(ny):
            push_cell(min_x + (ix + 0.5) * cell_size, min_y + (iy + 0.5) * cell_size, h_step)

    iters = 0
    while heap and iters < 2000:
        iters += 1
        neg_pot, _, x, y, half, d = heapq.heappop(heap)
        if d > best_d:
            best_x, best_y, best_d = x, y, d
        if (-neg_pot) - best_d <= precision:
            continue
        nh = half * 0.5
        push_cell(x - nh, y - nh, nh)
        push_cell(x + nh, y - nh, nh)
        push_cell(x - nh, y + nh, nh)
        push_cell(x + nh, y + nh, nh)

    return best_x, best_y, best_d


def clean_ring(ring: Sequence[Point], eps: float = 1e-5) -> List[Point]:
    """重複連続頂点・折り返しスパイク・退化辺を除去する"""
    pts = list(ring)
    eps2 = eps * eps
    changed = True
    while changed and len(pts) >= 3:
        changed = False
        dedup: List[Point] = []
        for p in pts:
            if not dedup or dist_sq(dedup[-1], p) > eps2:
                dedup.append(p)
        if len(dedup) >= 2 and dist_sq(dedup[0], dedup[-1]) <= eps2:
            dedup.pop()
        if len(dedup) != len(pts):
            pts = dedup
            changed = True
        if len(pts) < 3:
            break
        out: List[Point] = []
        n = len(pts)
        for i in range(n):
            prev_p = pts[(i - 1) % n]
            curr_p = pts[i]
            next_p = pts[(i + 1) % n]
            if dist_sq(prev_p, next_p) <= eps2:
                changed = True
                continue
            out.append(curr_p)
        if len(out) != len(pts):
            pts = out
    return pts


def segs_strictly_intersect(a: Point, b: Point, c: Point, d: Point, eps: float = 1e-9) -> bool:
    """線分 ab と cd が端点共有以外で厳密に交差または共線重複するか判定"""
    if max(a[0], b[0]) < min(c[0], d[0]) - eps or max(c[0], d[0]) < min(a[0], b[0]) - eps:
        return False
    if max(a[1], b[1]) < min(c[1], d[1]) - eps or max(c[1], d[1]) < min(a[1], b[1]) - eps:
        return False

    def orient(p: Point, q: Point, r: Point) -> float:
        return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])

    o1 = orient(a, b, c)
    o2 = orient(a, b, d)
    o3 = orient(c, d, a)
    o4 = orient(c, d, b)
    if (o1 > eps and o2 < -eps or o1 < -eps and o2 > eps) and (
        o3 > eps and o4 < -eps or o3 < -eps and o4 > eps
    ):
        return True
    if abs(o1) <= eps and abs(o2) <= eps and abs(o3) <= eps and abs(o4) <= eps:
        if abs(b[0] - a[0]) >= abs(b[1] - a[1]):
            lo1, hi1 = sorted((a[0], b[0]))
            lo2, hi2 = sorted((c[0], d[0]))
        else:
            lo1, hi1 = sorted((a[1], b[1]))
            lo2, hi2 = sorted((c[1], d[1]))
        if min(hi1, hi2) - max(lo1, lo2) > eps:
            return True
    return False


def ring_has_self_intersection(ring: Sequence[Point]) -> bool:
    """閉リングに非隣接辺の自己交差があるか判定（大規模リングは空間グリッドで高速化）"""
    n = len(ring)
    if n < 4:
        return False
    if n <= 48:
        for i in range(n):
            a = ring[i]
            b = ring[(i + 1) % n]
            for j in range(i + 2, n):
                if i == 0 and j == n - 1:
                    continue
                c = ring[j]
                d = ring[(j + 1) % n]
                if segs_strictly_intersect(a, b, c, d):
                    return True
        return False

    # 空間ハッシュによる O(N) 近傍辺交差判定
    xs = [p[0] for p in ring]
    ys = [p[1] for p in ring]
    span = max(max(xs) - min(xs), max(ys) - min(ys), 1e-4)
    cell = max(span / max(8.0, math.sqrt(n)), 1e-4)
    grid: Dict[Tuple[int, int], List[int]] = defaultdict(list)
    bboxes: List[Tuple[float, float, float, float]] = []
    for i in range(n):
        a = ring[i]
        b = ring[(i + 1) % n]
        mnx, mxx = (a[0], b[0]) if a[0] <= b[0] else (b[0], a[0])
        mny, mxy = (a[1], b[1]) if a[1] <= b[1] else (b[1], a[1])
        bboxes.append((mnx, mny, mxx, mxy))
        gx0 = int(math.floor(mnx / cell))
        gx1 = int(math.floor(mxx / cell))
        gy0 = int(math.floor(mny / cell))
        gy1 = int(math.floor(mxy / cell))
        # 極長辺が多数セルを跨ぐ場合のメモリ保護
        if (gx1 - gx0 + 1) * (gy1 - gy0 + 1) > 64:
            for j in range(n):
                if j == i or j == (i + 1) % n or i == (j + 1) % n:
                    continue
                if segs_strictly_intersect(a, b, ring[j], ring[(j + 1) % n]):
                    return True
            continue
        for gx in range(gx0, gx1 + 1):
            for gy in range(gy0, gy1 + 1):
                grid[(gx, gy)].append(i)

    checked: Set[Tuple[int, int]] = set()
    for idxs in grid.values():
        m = len(idxs)
        if m < 2:
            continue
        for ia in range(m):
            i = idxs[ia]
            mnx1, mny1, mxx1, mxy1 = bboxes[i]
            a = ring[i]
            b = ring[(i + 1) % n]
            for ib in range(ia + 1, m):
                j = idxs[ib]
                if j == i or j == (i + 1) % n or i == (j + 1) % n:
                    continue
                pair = (i, j) if i < j else (j, i)
                if pair in checked:
                    continue
                checked.add(pair)
                mnx2, mny2, mxx2, mxy2 = bboxes[j]
                if mxx1 < mnx2 - 1e-9 or mxx2 < mnx1 - 1e-9 or mxy1 < mny2 - 1e-9 or mxy2 < mny1 - 1e-9:
                    continue
                if segs_strictly_intersect(a, b, ring[j], ring[(j + 1) % n]):
                    return True
    return False


def dp_simplify_open(pts: Sequence[Point], eps: float) -> List[Point]:
    """開ポリラインの Douglas-Peucker 簡略化（始点・終点を厳密保持）"""
    n = len(pts)
    if n <= 2 or eps <= 0.0:
        return list(pts)
    keep = [False] * n
    keep[0] = True
    keep[n - 1] = True
    stack = [(0, n - 1)]
    while stack:
        s, e = stack.pop()
        a = pts[s]
        b = pts[e]
        max_d = -1.0
        max_i = -1
        for i in range(s + 1, e):
            _, d = point_seg_project(pts[i], a, b)
            if d > max_d:
                max_d = d
                max_i = i
        if max_d > eps and max_i != -1:
            keep[max_i] = True
            stack.append((s, max_i))
            stack.append((max_i, e))
    return [pts[i] for i in range(n) if keep[i]]


def dp_simplify_closed_ring(ring: Sequence[Point], eps: float) -> List[Point]:
    """独立閉リングの決定論的 Douglas-Peucker 簡略化"""
    n = len(ring)
    if n <= 4 or eps <= 0.0:
        return list(ring)
    min_i = min(range(n), key=lambda idx: (ring[idx][0], ring[idx][1]))
    rot = list(ring[min_i:]) + list(ring[:min_i])
    far_i = max(range(1, n), key=lambda idx: dist_sq(rot[0], rot[idx]))
    c1 = dp_simplify_open(rot[: far_i + 1], eps)
    c2 = dp_simplify_open(rot[far_i:] + [rot[0]], eps)
    out = c1 + c2[1:-1]
    if len(out) < 3:
        return list(ring)
    return out


# ---------------- ランベルト正積方位図法 (LAEA) ----------------

class LAEAProjector:
    """ランベルト正積方位図法（X = 東+, Z = 南+）"""

    def __init__(self, lon0_deg: float, lat0_deg: float) -> None:
        self.lon0_deg = lon0_deg
        self.lat0_deg = lat0_deg
        self.lon0 = math.radians(lon0_deg)
        self.lat0 = math.radians(lat0_deg)
        self.sin_lat0 = math.sin(self.lat0)
        self.cos_lat0 = math.cos(self.lat0)
        self.cx = 0.0
        self.cy = 0.0
        self.scale = 1.0

    def project_raw(self, lon_deg: float, lat_deg: float) -> Point:
        """生 LAEA 平面座標 (east+, south+) を返す"""
        lam = math.radians(lon_deg)
        phi = math.radians(lat_deg)
        dlam = lam - self.lon0
        sin_p = math.sin(phi)
        cos_p = math.cos(phi)
        denom = 1.0 + self.sin_lat0 * sin_p + self.cos_lat0 * cos_p * math.cos(dlam)
        if denom < 1e-5:
            denom = 1e-5
        k = math.sqrt(2.0 / denom)
        x = k * cos_p * math.sin(dlam)
        y_north = k * (self.cos_lat0 * sin_p - self.sin_lat0 * cos_p * math.cos(dlam))
        return (x, -y_north)

    def to_world(self, lon_deg: float, lat_deg: float) -> Point:
        rx, rz = self.project_raw(lon_deg, lat_deg)
        return ((rx - self.cx) * self.scale, (rz - self.cy) * self.scale)

    def inverse_world_grid(self, wx: np.ndarray, wz: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """ワールド座標グリッド (wx, wz) -> (lat_deg, lon_deg) 配列へ厳密逆投影"""
        x = wx / self.scale + self.cx
        y = -(wz / self.scale + self.cy)  # 北向き y
        rho = np.hypot(x, y)
        safe_rho = np.where(rho < 1e-9, 1.0, rho)
        arg = np.clip(rho * 0.5, 0.0, 1.0)
        c = 2.0 * np.arcsin(arg)
        sin_c = np.sin(c)
        cos_c = np.cos(c)
        sin_phi = np.clip(cos_c * self.sin_lat0 + (y * sin_c * self.cos_lat0) / safe_rho, -1.0, 1.0)
        phi = np.where(rho < 1e-9, self.lat0, np.arcsin(sin_phi))
        lam = self.lon0 + np.where(
            rho < 1e-9,
            0.0,
            np.arctan2(x * sin_c, safe_rho * self.cos_lat0 * cos_c - y * self.sin_lat0 * sin_c),
        )
        lat_deg = np.degrees(phi)
        lon_deg = (np.degrees(lam) + 180.0) % 360.0 - 180.0
        return lat_deg, lon_deg


# ---------------- ポリゴン矩形クリップ＆隣接統合 ----------------

def clip_ring_rect(ring: Sequence[Point], min_x: float, min_z: float, max_x: float, max_z: float) -> List[Point]:
    """Sutherland-Hodgman による軸並行矩形へのポリゴンクリップ"""
    def clip_half(pts: List[Point], inside_fn, intersect_fn) -> List[Point]:
        if not pts:
            return []
        out: List[Point] = []
        s = pts[-1]
        s_in = inside_fn(s)
        for e in pts:
            e_in = inside_fn(e)
            if e_in:
                if not s_in:
                    out.append(intersect_fn(s, e))
                out.append(e)
            elif s_in:
                out.append(intersect_fn(s, e))
            s, s_in = e, e_in
        return out

    pts = list(ring)
    pts = clip_half(
        pts,
        lambda p: p[0] >= min_x,
        lambda a, b: (min_x, a[1] + (b[1] - a[1]) * (min_x - a[0]) / max(1e-12, abs(b[0] - a[0])) * (1.0 if b[0] >= a[0] else -1.0)),
    )
    pts = clip_half(
        pts,
        lambda p: p[0] <= max_x,
        lambda a, b: (max_x, a[1] + (b[1] - a[1]) * (max_x - a[0]) / (b[0] - a[0] if abs(b[0] - a[0]) > 1e-12 else 1e-12)),
    )
    pts = clip_half(
        pts,
        lambda p: p[1] >= min_z,
        lambda a, b: (a[0] + (b[0] - a[0]) * (min_z - a[1]) / (b[1] - a[1] if abs(b[1] - a[1]) > 1e-12 else 1e-12), min_z),
    )
    pts = clip_half(
        pts,
        lambda p: p[1] <= max_z,
        lambda a, b: (a[0] + (b[0] - a[0]) * (max_z - a[1]) / (b[1] - a[1] if abs(b[1] - a[1]) > 1e-12 else 1e-12), max_z),
    )
    return clean_ring([quantize_pt(p, 4) for p in pts], eps=1e-4)


def split_self_touching_ring(ring: Sequence[Point]) -> List[List[Point]]:
    """
    クリップ等で境界上にゼロ幅の接触や重複頂点が生じたリングを、
    単純閉ループ群へ安全に分解する。
    """
    pts = clean_ring(ring, eps=1e-4)
    if len(pts) < 3:
        return []
    # 重複頂点でループを分割
    loops: List[List[Point]] = []
    stack: List[Point] = []
    pos_map: Dict[Point, int] = {}
    for p in pts:
        if p in pos_map:
            idx = pos_map[p]
            sub = clean_ring(stack[idx:], eps=1e-4)
            if len(sub) >= 3 and abs(ring_signed_area(sub)) > 1e-5:
                loops.append(sub)
            for q in stack[idx + 1 :]:
                pos_map.pop(q, None)
            stack = stack[: idx + 1]
        else:
            pos_map[p] = len(stack)
            stack.append(p)
    rem = clean_ring(stack, eps=1e-4)
    if len(rem) >= 3 and abs(ring_signed_area(rem)) > 1e-5:
        loops.append(rem)
    return loops


def dissolve_adjacent_rings(rings: List[List[Point]], snap_eps: float = 0.008) -> List[List[Point]]:
    """
    北キプロス＋キプロスやソマリランド＋ソマリアのように共有国境で接する複数ポリゴンを
    有向辺の相殺により単一外周リングへ統合する。
    """
    if len(rings) <= 1:
        return rings

    # 1. 近接頂点スナップ
    entries: List[Tuple[int, int, float, float]] = []
    for ri, r in enumerate(rings):
        for vi, (x, y) in enumerate(r):
            entries.append((ri, vi, x, y))
    n_ent = len(entries)
    parent = list(range(n_ent))

    def find(i: int) -> int:
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    eps2 = snap_eps * snap_eps
    for i in range(n_ent):
        ri, _, xi, yi = entries[i]
        for j in range(i + 1, n_ent):
            rj, _, xj, yj = entries[j]
            if ri == rj:
                continue
            if (xi - xj) ** 2 + (yi - yj) ** 2 <= eps2:
                a, b = find(i), find(j)
                if a != b:
                    parent[max(a, b)] = min(a, b)

    clusters: Dict[int, List[int]] = defaultdict(list)
    for i in range(n_ent):
        clusters[find(i)].append(i)
    pos: Dict[int, Point] = {}
    for root, mems in clusters.items():
        sx = sum(entries[m][2] for m in mems) / len(mems)
        sy = sum(entries[m][3] for m in mems) / len(mems)
        pos[root] = quantize_pt((sx, sy), 4)

    snapped: List[List[Point]] = [[(0.0, 0.0)] * len(r) for r in rings]
    for i, (ri, vi, _, _) in enumerate(entries):
        snapped[ri][vi] = pos[find(i)]

    # T-junction 挿入（相互の境界辺上に相手頂点を挿入）
    for ri in range(len(snapped)):
        other_pts: Set[Point] = set()
        for rj in range(len(snapped)):
            if rj != ri:
                other_pts.update(snapped[rj])
        new_r: List[Point] = []
        r = snapped[ri]
        nr = len(r)
        for ei in range(nr):
            a = r[ei]
            b = r[(ei + 1) % nr]
            new_r.append(a)
            hits: List[Tuple[float, Point]] = []
            for pt in other_pts:
                if pt == a or pt == b:
                    continue
                t, d = point_seg_project(pt, a, b)
                if 0.005 < t < 0.995 and d <= snap_eps * 1.4:
                    hits.append((t, pt))
            for _, pt in sorted(hits, key=lambda kv: kv[0]):
                new_r.append(pt)
        cleaned = clean_ring(new_r, eps=1e-5)
        if ring_signed_area(cleaned) > 0.0:
            cleaned.reverse()
        snapped[ri] = cleaned

    # 2. 有向辺（すべて signed_area < 0 統一）をカウントし、逆向きペア (u->v) と (v->u) を相殺
    dir_edges: Dict[Tuple[Point, Point], int] = defaultdict(int)
    for r in snapped:
        n = len(r)
        for i in range(n):
            u, v = r[i], r[(i + 1) % n]
            if u == v:
                continue
            if dir_edges.get((v, u), 0) > 0:
                dir_edges[(v, u)] -= 1
                if dir_edges[(v, u)] == 0:
                    del dir_edges[(v, u)]
            else:
                dir_edges[(u, v)] += 1

    # 3. 残存有向辺から閉ループを復元
    adj: Dict[Point, List[Point]] = defaultdict(list)
    for (u, v), cnt in dir_edges.items():
        for _ in range(cnt):
            adj[u].append(v)

    merged: List[List[Point]] = []
    while True:
        start = None
        for u in sorted(adj.keys()):
            if adj[u]:
                start = u
                break
        if start is None:
            break
        loop: List[Point] = [start]
        curr = adj[start].pop(0)
        guard = 0
        while curr != start and guard < 10000:
            guard += 1
            loop.append(curr)
            if not adj[curr]:
                break
            curr = adj[curr].pop(0)
        loop = clean_ring(loop, eps=1e-5)
        if len(loop) >= 3 and abs(ring_signed_area(loop)) > 1e-4:
            if ring_signed_area(loop) > 0.0:
                loop.reverse()
            merged.append(loop)

    if not merged:
        return rings
    merged.sort(key=lambda r: abs(ring_signed_area(r)), reverse=True)
    return merged


# ---------------- 耳切り三角形分割 ＆ 穴ブリッジ（ZAF/LSO 対応） ----------------

def tri_det2d(a: Point, b: Point, c: Point) -> float:
    """(x1 - x0)*(z2 - z0) - (z1 - z0)*(x2 - x0)。< 0 が上面 +Y 法線向き"""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def point_in_tri_cw(p: Point, a: Point, b: Point, c: Point, eps: float = 1e-11) -> bool:
    if tri_det2d(a, b, p) > eps:
        return False
    if tri_det2d(b, c, p) > eps:
        return False
    if tri_det2d(c, a, p) > eps:
        return False
    return True


def ear_clip_triangulate(ring_indices: Sequence[int], coords: Sequence[Point]) -> List[Tuple[int, int, int]]:
    """
    外周リング（ring_signed_area < 0、+Y 法線反時計回り）を Ear-Clipping で三角形分割する。
    出力三角形 (i0, i1, i2) はすべて tri_det2d < 0 を満たす。
    """
    n = len(ring_indices)
    if n < 3:
        return []
    if n == 3:
        i0, i1, i2 = ring_indices[0], ring_indices[1], ring_indices[2]
        det = tri_det2d(coords[i0], coords[i1], coords[i2])
        if abs(det) <= 1e-12:
            return []
        return [(i0, i1, i2)] if det < 0.0 else [(i0, i2, i1)]

    rem = list(ring_indices)
    tris: List[Tuple[int, int, int]] = []

    while len(rem) > 3:
        m = len(rem)
        best_ear_pos = -1
        best_quality = -1.0

        # 凹頂点（reflex）のみを抽出し、耳内包テストを大幅高速化
        reflex_coords: List[Tuple[int, float, float]] = []
        for j in range(m):
            jp = coords[rem[(j - 1) % m]]
            jc = coords[rem[j]]
            jn = coords[rem[(j + 1) % m]]
            if tri_det2d(jp, jc, jn) >= -1e-12:
                reflex_coords.append((rem[j], jc[0], jc[1]))

        for relax in (0, 1, 2):
            area_eps = 1e-10 if relax == 0 else (1e-14 if relax == 1 else -1e-12)
            tri_eps = 1e-11 if relax == 0 else (-1e-9 if relax == 1 else -1e-6)
            test_list = reflex_coords if relax < 2 else [(ij, coords[ij][0], coords[ij][1]) for ij in rem]

            for k in range(m):
                i_prev = rem[(k - 1) % m]
                i_curr = rem[k]
                i_next = rem[(k + 1) % m]
                p_prev = coords[i_prev]
                p_curr = coords[i_curr]
                p_next = coords[i_next]

                det = tri_det2d(p_prev, p_curr, p_next)
                if det >= -area_eps:
                    continue

                t_min_x = min(p_prev[0], p_curr[0], p_next[0]) - 1e-7
                t_max_x = max(p_prev[0], p_curr[0], p_next[0]) + 1e-7
                t_min_y = min(p_prev[1], p_curr[1], p_next[1]) - 1e-7
                t_max_y = max(p_prev[1], p_curr[1], p_next[1]) + 1e-7

                has_inside = False
                for ij, px, py in test_list:
                    if ij == i_prev or ij == i_curr or ij == i_next:
                        continue
                    if px < t_min_x or px > t_max_x or py < t_min_y or py > t_max_y:
                        continue
                    pj = (px, py)
                    if pj == p_prev or pj == p_curr or pj == p_next:
                        continue
                    if point_in_tri_cw(pj, p_prev, p_curr, p_next, eps=tri_eps):
                        has_inside = True
                        break
                if has_inside:
                    continue

                perim2 = dist_sq(p_prev, p_curr) + dist_sq(p_curr, p_next) + dist_sq(p_next, p_prev)
                quality = (-det) / max(perim2, 1e-18)
                if quality > best_quality:
                    best_quality = quality
                    best_ear_pos = k
            if best_ear_pos != -1:
                break

        if best_ear_pos == -1:
            best_ear_pos = min(
                range(m),
                key=lambda k: abs(
                    tri_det2d(
                        coords[rem[(k - 1) % m]],
                        coords[rem[k]],
                        coords[rem[(k + 1) % m]],
                    )
                ),
            )

        i_prev = rem[(best_ear_pos - 1) % m]
        i_curr = rem[best_ear_pos]
        i_next = rem[(best_ear_pos + 1) % m]
        det = tri_det2d(coords[i_prev], coords[i_curr], coords[i_next])
        if abs(det) > 1e-12:
            if det < 0.0:
                tris.append((i_prev, i_curr, i_next))
            else:
                tris.append((i_prev, i_next, i_curr))
        rem.pop(best_ear_pos)

    if len(rem) == 3:
        i0, i1, i2 = rem[0], rem[1], rem[2]
        det = tri_det2d(coords[i0], coords[i1], coords[i2])
        if abs(det) > 1e-12:
            tris.append((i0, i1, i2) if det < 0.0 else (i0, i2, i1))

    return tris


def bridge_hole_into_outer(
    outer_ids: List[int],
    hole_ids_cw: List[int],
    coords: Sequence[Point],
) -> List[int]:
    """
    穴リング（時計回り＝外周と逆巻き）を外周リングへ可視ブリッジで接続し、
    単一の Ear-Clipping 可能な頂点列へ変換する（ZAF 内の LSO 穴用）。
    """
    # 穴の最右（最大 X）頂点を選択
    h_idx = max(range(len(hole_ids_cw)), key=lambda i: (coords[hole_ids_cw[i]][0], -coords[hole_ids_cw[i]][1]))
    hm = coords[hole_ids_cw[h_idx]]

    # 穴の最右点から外周への最短かつ他辺と交差しない可視頂点を探索
    outer_n = len(outer_ids)
    hole_n = len(hole_ids_cw)

    def bridge_clear(p: Point, q: Point) -> bool:
        for i in range(outer_n):
            a = coords[outer_ids[i]]
            b = coords[outer_ids[(i + 1) % outer_n]]
            if a == p or a == q or b == p or b == q:
                continue
            if segs_strictly_intersect(p, q, a, b, eps=1e-8):
                return False
        for i in range(hole_n):
            a = coords[hole_ids_cw[i]]
            b = coords[hole_ids_cw[(i + 1) % hole_n]]
            if a == p or a == q or b == p or b == q:
                continue
            if segs_strictly_intersect(p, q, a, b, eps=1e-8):
                return False
        # 中点が外周内かつ穴外であること
        mid = ((p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5)
        outer_pts = [coords[vid] for vid in outer_ids]
        hole_pts = [coords[vid] for vid in hole_ids_cw]
        if not point_in_ring(mid[0], mid[1], outer_pts):
            return False
        if point_in_ring(mid[0], mid[1], hole_pts):
            return False
        return True

    # 候補を距離昇順で探索
    cands = sorted(range(outer_n), key=lambda oi: dist_sq(hm, coords[outer_ids[oi]]))
    best_oi = cands[0]
    for oi in cands:
        if bridge_clear(hm, coords[outer_ids[oi]]):
            best_oi = oi
            break

    # 外周[0..best_oi] + 穴[h_idx..wrap..h_idx] + 外周[best_oi..end]
    hole_rot = hole_ids_cw[h_idx:] + hole_ids_cw[:h_idx]
    return (
        outer_ids[: best_oi + 1]
        + hole_rot
        + [hole_ids_cw[h_idx], outer_ids[best_oi]]
        + outer_ids[best_oi + 1 :]
    )


# ---------------- トポロジー溶接・共有アーク簡略化 ----------------

def weld_board_topology(
    country_rings: Dict[str, List[List[Point]]],
    snap_eps: float = 0.010,
    tjunc_eps: float = 0.014,
) -> None:
    """同一ボード内の陸地ピース同士の境界頂点スナップ溶接および T-junction 頂点挿入"""
    isos = sorted(country_rings.keys())
    entries: List[Tuple[str, int, int, float, float]] = []
    for iso in isos:
        for ri, ring in enumerate(country_rings[iso]):
            for vi, (x, y) in enumerate(ring):
                entries.append((iso, ri, vi, x, y))

    n_ent = len(entries)
    if n_ent == 0:
        return
    parent = list(range(n_ent))

    def find(i: int) -> int:
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    def union(a: int, b: int) -> None:
        ra, rb = find(a), find(b)
        if ra != rb:
            if ra < rb:
                parent[rb] = ra
            else:
                parent[ra] = rb

    cell = max(snap_eps, 1e-4)
    grid: Dict[Tuple[int, int], List[int]] = defaultdict(list)
    for idx, (_, _, _, x, y) in enumerate(entries):
        grid[(int(math.floor(x / cell)), int(math.floor(y / cell)))].append(idx)

    eps2 = snap_eps * snap_eps
    for (gx, gy), idxs in sorted(grid.items()):
        cand: List[int] = []
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                cand.extend(grid.get((gx + dx, gy + dy), ()))
        for i in idxs:
            ci, _, _, xi, yi = entries[i]
            for j in cand:
                if j <= i:
                    continue
                cj, _, _, xj, yj = entries[j]
                dd = (xi - xj) * (xi - xj) + (yi - yj) * (yi - yj)
                if dd <= 1e-12 or (ci != cj and dd <= eps2):
                    union(i, j)

    clusters: Dict[int, List[int]] = defaultdict(list)
    for idx in range(n_ent):
        clusters[find(idx)].append(idx)

    snapped_pos: Dict[int, Point] = {}
    for root, members in clusters.items():
        if len(members) == 1:
            _, _, _, x, y = entries[members[0]]
            snapped_pos[root] = quantize_pt((x, y), 4)
        else:
            sx = sum(entries[m][3] for m in members) / len(members)
            sy = sum(entries[m][4] for m in members) / len(members)
            snapped_pos[root] = quantize_pt((sx, sy), 4)

    for idx, (iso, ri, vi, _, _) in enumerate(entries):
        country_rings[iso][ri][vi] = snapped_pos[find(idx)]

    for iso in isos:
        for ri in range(len(country_rings[iso])):
            cleaned = clean_ring(country_rings[iso][ri], eps=1e-4)
            if len(cleaned) >= 3:
                if ring_signed_area(cleaned) > 0.0:
                    cleaned.reverse()
                country_rings[iso][ri] = cleaned

    # T-junction 頂点挿入（2 パス）
    vcell = 0.25
    for _pass in range(2):
        vert_grid: Dict[Tuple[int, int], List[Tuple[str, Point]]] = defaultdict(list)
        for iso in isos:
            seen_v: Set[Point] = set()
            for ring in country_rings[iso]:
                for pt in ring:
                    if pt in seen_v:
                        continue
                    seen_v.add(pt)
                    vert_grid[(int(math.floor(pt[0] / vcell)), int(math.floor(pt[1] / vcell)))].append((iso, pt))

        inserted_total = 0
        for iso in isos:
            for ri, ring in enumerate(country_rings[iso]):
                new_ring: List[Point] = []
                nr = len(ring)
                for ei in range(nr):
                    a = ring[ei]
                    b = ring[(ei + 1) % nr]
                    new_ring.append(a)
                    gx0 = int(math.floor((min(a[0], b[0]) - tjunc_eps) / vcell))
                    gx1 = int(math.floor((max(a[0], b[0]) + tjunc_eps) / vcell))
                    gy0 = int(math.floor((min(a[1], b[1]) - tjunc_eps) / vcell))
                    gy1 = int(math.floor((max(a[1], b[1]) + tjunc_eps) / vcell))
                    hits: Dict[Point, float] = {}
                    for gx in range(gx0, gx1 + 1):
                        for gy in range(gy0, gy1 + 1):
                            for oc, pt in vert_grid.get((gx, gy), ()):
                                if oc == iso or pt == a or pt == b:
                                    continue
                                t, d = point_seg_project(pt, a, b)
                                if 0.005 < t < 0.995 and d <= tjunc_eps:
                                    if pt not in hits:
                                        hits[pt] = t
                    if hits:
                        for pt, _ in sorted(hits.items(), key=lambda kv: (kv[1], kv[0][0], kv[0][1])):
                            new_ring.append(pt)
                            inserted_total += 1
                cleaned = clean_ring(new_ring, eps=1e-4)
                if len(cleaned) >= 3:
                    if ring_signed_area(cleaned) > 0.0:
                        cleaned.reverse()
                    country_rings[iso][ri] = cleaned
        if inserted_total == 0:
            break


def find_cross_ring_intersections(
    rebuilt: Dict[Tuple[str, int], List[Point]]
) -> Set[Tuple[str, int]]:
    """複数リング間で共有辺・端点共有以外の厳密交差を検出する"""
    cell = 0.5
    edges: List[Tuple[Tuple[str, int], Point, Point, float, float, float, float]] = []
    grid: Dict[Tuple[int, int], List[int]] = defaultdict(list)

    for rid, ring in sorted(rebuilt.items()):
        n = len(ring)
        for i in range(n):
            a = ring[i]
            b = ring[(i + 1) % n]
            mnx, mxx = (a[0], b[0]) if a[0] <= b[0] else (b[0], a[0])
            mny, mxy = (a[1], b[1]) if a[1] <= b[1] else (b[1], a[1])
            eid = len(edges)
            edges.append((rid, a, b, mnx, mxx, mny, mxy))
            gx0 = int(math.floor(mnx / cell))
            gx1 = int(math.floor(mxx / cell))
            gy0 = int(math.floor(mny / cell))
            gy1 = int(math.floor(mxy / cell))
            for gx in range(gx0, gx1 + 1):
                for gy in range(gy0, gy1 + 1):
                    grid[(gx, gy)].append(eid)

    bad_rings: Set[Tuple[str, int]] = set()
    checked: Set[Tuple[int, int]] = set()
    for eids in grid.values():
        m = len(eids)
        if m < 2:
            continue
        for ia in range(m):
            e1 = eids[ia]
            rid1, a1, b1, mnx1, mxx1, mny1, mxy1 = edges[e1]
            for ib in range(ia + 1, m):
                e2 = eids[ib]
                rid2, a2, b2, mnx2, mxx2, mny2, mxy2 = edges[e2]
                if rid1 == rid2:
                    continue
                pair = (e1, e2) if e1 < e2 else (e2, e1)
                if pair in checked:
                    continue
                checked.add(pair)
                if mxx1 < mnx2 - 1e-6 or mxx2 < mnx1 - 1e-6 or mxy1 < mny2 - 1e-6 or mxy2 < mny1 - 1e-6:
                    continue
                if a1 == a2 or a1 == b2 or b1 == a2 or b1 == b2:
                    continue
                if segs_strictly_intersect(a1, b1, a2, b2, eps=1e-7):
                    bad_rings.add(rid1)
                    bad_rings.add(rid2)
    return bad_rings


def simplify_shared_arcs(
    country_rings: Dict[str, List[List[Point]]],
    eps_shared: float,
    eps_coast: float,
) -> None:
    """
    共有国境アークは 1 回だけ簡略化し、隣接両国へ完全同一頂点列を戻す。
    自己交差・異国交差が出たアークのみ局所的にトレランスを縮小して安全解消する。
    """
    isos = sorted(country_rings.keys())
    edge_owners: Dict[Tuple[Point, Point], Set[str]] = defaultdict(set)
    vert_edges: Dict[Point, Set[Tuple[Point, Point]]] = defaultdict(set)

    for iso in isos:
        for ring in country_rings[iso]:
            n = len(ring)
            for i in range(n):
                u = ring[i]
                v = ring[(i + 1) % n]
                ek = (u, v) if u < v else (v, u)
                edge_owners[ek].add(iso)
                vert_edges[u].add(ek)
                vert_edges[v].add(ek)

    topo_nodes: Set[Point] = set()
    for pt, e_set in vert_edges.items():
        if len(e_set) != 2:
            topo_nodes.add(pt)
        else:
            e1, e2 = tuple(e_set)
            if edge_owners[e1] != edge_owners[e2]:
                topo_nodes.add(pt)

    ArcKey = Tuple[Point, ...]
    arc_is_shared: Dict[ArcKey, bool] = {}
    ring_arcs: Dict[Tuple[str, int], List[Tuple[ArcKey, bool]]] = {}

    for iso in isos:
        for ri, ring in enumerate(country_rings[iso]):
            n = len(ring)
            node_indices = [i for i, pt in enumerate(ring) if pt in topo_nodes]
            if not node_indices:
                key = tuple(ring)
                arc_is_shared[key] = False
                ring_arcs[(iso, ri)] = [(key, False)]
                continue

            arcs_for_ring: List[Tuple[ArcKey, bool]] = []
            m = len(node_indices)
            for k in range(m):
                s_idx = node_indices[k]
                e_idx = node_indices[(k + 1) % m]
                chain: List[Point] = []
                idx = s_idx
                while True:
                    chain.append(ring[idx])
                    if idx == e_idx and len(chain) > 1:
                        break
                    idx = (idx + 1) % n
                    if len(chain) > n + 1:
                        break
                e0 = (chain[0], chain[1]) if chain[0] < chain[1] else (chain[1], chain[0])
                shared = len(edge_owners[e0]) >= 2
                rev_chain = list(reversed(chain))
                if tuple(chain) <= tuple(rev_chain):
                    key = tuple(chain)
                    is_rev = False
                else:
                    key = tuple(rev_chain)
                    is_rev = True
                arc_is_shared[key] = arc_is_shared.get(key, False) or shared
                arcs_for_ring.append((key, is_rev))
            ring_arcs[(iso, ri)] = arcs_for_ring

    closed_island_keys: Set[ArcKey] = set()
    for (_, _), arc_list in ring_arcs.items():
        if len(arc_list) == 1 and not arc_list[0][1]:
            k0 = arc_list[0][0]
            if k0[0] != k0[-1] and k0[0] not in topo_nodes:
                closed_island_keys.add(k0)

    arc_eps: Dict[ArcKey, float] = {}
    for key, shared in arc_is_shared.items():
        arc_eps[key] = eps_shared if shared else eps_coast

    def simplify_key(key: ArcKey, eps: float) -> List[Point]:
        if eps <= 1e-6:
            return [quantize_pt(p, 4) for p in key]
        if key in closed_island_keys:
            out = dp_simplify_closed_ring(key, eps)
            return [quantize_pt(p, 4) for p in out]
        out = dp_simplify_open(key, eps)
        out = [quantize_pt(p, 4) for p in out]
        out[0] = quantize_pt(key[0], 4)
        out[-1] = quantize_pt(key[-1], 4)
        return out

    rebuilt: Dict[Tuple[str, int], List[Point]] = {}
    for _iter in range(12):
        simp_cache = {k: simplify_key(k, arc_eps[k]) for k in arc_is_shared}
        bad_keys: Set[ArcKey] = set()
        rebuilt = {}

        for (iso, ri), arc_list in ring_arcs.items():
            if len(arc_list) == 1 and arc_list[0][0] in closed_island_keys:
                ring = clean_ring(simp_cache[arc_list[0][0]], eps=1e-4)
            else:
                pts: List[Point] = []
                for key, is_rev in arc_list:
                    seg = list(reversed(simp_cache[key])) if is_rev else list(simp_cache[key])
                    pts.extend(seg[:-1])
                ring = clean_ring(pts, eps=1e-4)

            if len(ring) < 3 or abs(ring_signed_area(ring)) < 1e-4 or ring_has_self_intersection(ring):
                for key, _ in arc_list:
                    bad_keys.add(key)
            rebuilt[(iso, ri)] = ring

        cross_bad = find_cross_ring_intersections(rebuilt)
        for rid in cross_bad:
            for key, _ in ring_arcs[rid]:
                bad_keys.add(key)

        if not bad_keys:
            break
        for key in bad_keys:
            arc_eps[key] = arc_eps[key] * 0.62 if arc_eps[key] > 0.004 else 0.0

    for (iso, ri), ring in rebuilt.items():
        if len(ring) >= 3:
            if ring_signed_area(ring) > 0.0:
                ring.reverse()
            country_rings[iso][ri] = ring


def simplify_single_ring_safe(ring: Sequence[Point], eps: float) -> List[Point]:
    """単独閉リング（インセット国・ガイド大陸）を自己交差ゼロで安全簡略化する"""
    e = eps
    best = clean_ring([quantize_pt(p, 4) for p in ring], eps=1e-4)
    if ring_signed_area(best) > 0.0:
        best.reverse()
    for _ in range(8):
        cand = clean_ring([quantize_pt(p, 4) for p in dp_simplify_closed_ring(best, e)], eps=1e-4)
        if len(cand) >= 3 and abs(ring_signed_area(cand)) >= 1e-4 and not ring_has_self_intersection(cand):
            if ring_signed_area(cand) > 0.0:
                cand.reverse()
            return cand
        e = e * 0.4 if e > 0.002 else 0.0
    return best


# ---------------- 5 樹種 DSATUR 彩色 ----------------

def color_wood_5_balanced(codes: Sequence[int], adj: Dict[int, Set[int]]) -> Dict[int, int]:
    """5 樹種（0..4）で隣接国同士が同色にならないよう DSATUR で決定論的に彩色する"""
    colors: Dict[int, int] = {}
    usage = [0, 0, 0, 0, 0]
    uncolored = set(codes)

    while uncolored:
        def pick_key(c: int) -> Tuple[int, int, int]:
            sat = len({colors[nb] for nb in adj[c] if nb in colors})
            deg = len(adj[c])
            return (-sat, -deg, c)

        curr = min(uncolored, key=pick_key)
        used_by_nb = {colors[nb] for nb in adj[curr] if nb in colors}
        avail = [w for w in range(5) if w not in used_by_nb]
        if avail:
            chosen = min(avail, key=lambda w: (usage[w], (w + curr) % 5))
        else:
            # 極めて稀な K6 相当非平面隣接補完時は衝突最小色を選択
            chosen = min(
                range(5),
                key=lambda w: (sum(1 for nb in adj[curr] if colors.get(nb) == w), usage[w], w),
            )
        colors[curr] = chosen
        usage[chosen] += 1
        uncolored.remove(curr)

    return colors


# ---------------- 浅瀬リーフ 2 段造形 ＆ 真鍮インセット最適配置 ----------------

# 広域散在する小島嶼国の主要群島フィルタ（lon/lat 条件、関数で任意判定）
def _reef_geo_keep(iso: str, lon: float, lat: float) -> bool:
    if iso == "SYC":
        return lon >= 52.5 and lat >= -6.5
    if iso == "MUS":
        return lon <= 58.5 and lat <= -19.0
    if iso == "PLW":
        return lon >= 133.5 and lat >= 6.5
    if iso == "KIR":
        # ギルバート諸島（首都タラワを含む主要群島に集約し 4000km 膨張を防止）
        return 170.0 <= lon <= 178.0 and -3.5 <= lat <= 4.0
    if iso == "SLB":
        # 主列島（遠隔サンタクルーズ諸島を除外してソロモン海で明快に造形）
        return lon <= 163.0
    if iso == "FJI":
        return (lon >= 176.5 or lon <= -178.5) and (-20.0 <= lat <= -15.5)
    if iso == "TON":
        return -22.5 <= lat <= -17.5
    return True


# 19 小島嶼国の 2 段造形パラメータ:
# (target_min_core_span, target_max_core_span, pad_r, bridge_r, isl_inflate, max_clusters)
REEF_SHAPE_SPECS: Dict[str, Tuple[float, float, float, float, float, int]] = {
    # Asia: モルディブは専用プロファイル（東西幅 0.28..0.35 / 南北長 0.75..0.92 / 4〜6 環礁）
    "MDV": (0.72, 0.74, 0.082, 0.072, 0.026, 5),
    # Africa
    "CPV": (0.42, 0.62, 0.092, 0.076, 0.032, 5),
    "STP": (0.32, 0.44, 0.095, 0.076, 0.034, 2),
    "COM": (0.34, 0.44, 0.092, 0.075, 0.032, 3),
    "SYC": (0.38, 0.56, 0.092, 0.076, 0.032, 4),
    "MUS": (0.28, 0.36, 0.095, 0.076, 0.028, 2),
    # North America
    "BHS": (0.58, 0.78, 0.088, 0.074, 0.028, 6),
    "TTO": (0.24, 0.28, 0.072, 0.064, 0.026, 2),
    # Oceania
    "PLW": (0.36, 0.56, 0.092, 0.076, 0.032, 4),
    "FSM": (0.85, 1.05, 0.092, 0.076, 0.034, 5),
    "MHL": (0.62, 0.88, 0.092, 0.076, 0.034, 6),
    "NRU": (0.24, 0.28, 0.098, 0.080, 0.026, 1),
    "KIR": (0.65, 0.88, 0.092, 0.076, 0.034, 5),
    "TUV": (0.52, 0.74, 0.092, 0.076, 0.034, 5),
    "SLB": (0.95, 1.25, 0.092, 0.076, 0.028, 6),
    "VUT": (0.65, 0.96, 0.092, 0.076, 0.032, 6),
    "FJI": (0.65, 0.88, 0.092, 0.076, 0.030, 5),
    "WSM": (0.36, 0.48, 0.094, 0.076, 0.030, 2),
    "TON": (0.55, 0.78, 0.092, 0.076, 0.034, 4),
}


def make_reef_ring(cx: float, cz: float, rx: float, rz: float, angle: float, n_verts: int = 20) -> List[Point]:
    """滑らかな楕円・角丸リング（signed_area < 0、フォールバック用）を生成する"""
    ca = math.cos(angle)
    sa = math.sin(angle)
    pts: List[Point] = []
    for i in range(n_verts):
        t = -2.0 * math.pi * (i / n_verts)
        ct = math.cos(t)
        st = math.sin(t)
        lx = rx * ct
        lz = rz * st
        wx = cx + lx * ca - lz * sa
        wz = cz + lx * sa + lz * ca
        pts.append(quantize_pt((wx, wz), 4))
    if ring_signed_area(pts) > 0.0:
        pts.reverse()
    return pts


def ring_bbox(r: Sequence[Point]) -> Tuple[float, float, float, float]:
    xs = [p[0] for p in r]
    zs = [p[1] for p in r]
    return (min(xs), min(zs), max(xs), max(zs))


def min_dist_point_to_rings(
    pt: Point,
    rings: Sequence[Sequence[Point]],
    bboxes: Optional[Sequence[Tuple[float, float, float, float]]] = None,
) -> float:
    """点から複数ポリゴンリング集合への最短距離（内包時は 0.0、BBox で高速枝刈り）"""
    best = float("inf")
    px, pz = pt
    for idx, r in enumerate(rings):
        if bboxes is not None:
            mnx, mnz, mxx, mxz = bboxes[idx]
            dx = max(mnx - px, px - mxx, 0.0)
            dz = max(mnz - pz, pz - mxz, 0.0)
            if dx * dx + dz * dz >= best * best:
                continue
            if mnx <= px <= mxx and mnz <= pz <= mxz and point_in_ring(px, pz, r):
                return 0.0
        elif point_in_ring(px, pz, r):
            return 0.0
        n = len(r)
        for i in range(n):
            _, d = point_seg_project(pt, r[i], r[(i + 1) % n])
            if d < best:
                best = d
    return best


def nearest_point_on_rings(
    pt: Point,
    rings: Sequence[Sequence[Point]],
    bboxes: Optional[Sequence[Tuple[float, float, float, float]]] = None,
) -> Tuple[float, Point]:
    """点からリング集合への最近傍点と距離を返す（BBox 枝刈り対応）"""
    best_d = float("inf")
    best_p = pt
    px, pz = pt
    for idx, r in enumerate(rings):
        if bboxes is not None:
            mnx, mnz, mxx, mxz = bboxes[idx]
            dx = max(mnx - px, px - mxx, 0.0)
            dz = max(mnz - pz, pz - mxz, 0.0)
            if dx * dx + dz * dz >= best_d * best_d:
                continue
        n = len(r)
        for i in range(n):
            a = r[i]
            b = r[(i + 1) % n]
            dx = b[0] - a[0]
            dy = b[1] - a[1]
            l2 = dx * dx + dy * dy
            if l2 <= 1e-18:
                t = 0.0
            else:
                t = max(0.0, min(1.0, ((px - a[0]) * dx + (pz - a[1]) * dy) / l2))
            hx = a[0] + t * dx
            hy = a[1] + t * dy
            d = math.hypot(px - hx, pz - hy)
            if d < best_d:
                best_d = d
                best_p = (hx, hy)
    return best_d, best_p


def _grid_point_in_ring(gx: np.ndarray, gz: np.ndarray, ring: Sequence[Point]) -> np.ndarray:
    """NumPy ベクトル化レイキャストによるグリッド点内包判定"""
    inside = np.zeros(gx.shape, dtype=bool)
    n = len(ring)
    j = n - 1
    for i in range(n):
        xi, yi = ring[i]
        xj, yj = ring[j]
        cond = (yi > gz) != (yj > gz)
        denom = (yj - yi) if abs(yj - yi) > 1e-12 else 1e-12
        x_int = (xj - xi) * (gz - yi) / denom + xi
        inside ^= cond & (gx < x_int)
        j = i
    return inside


def _grid_dist_to_segments(
    gx: np.ndarray,
    gz: np.ndarray,
    segs: Sequence[Tuple[Point, Point]],
) -> np.ndarray:
    """グリッド全点から線分集合への最短ユークリッド距離（非負）を計算"""
    min_d2 = np.full(gx.shape, 1e18, dtype=np.float64)
    for (ax, az), (bx, bz) in segs:
        dx = bx - ax
        dz = bz - az
        l2 = dx * dx + dz * dz
        if l2 <= 1e-18:
            d2 = (gx - ax) ** 2 + (gz - az) ** 2
        else:
            t = np.clip(((gx - ax) * dx + (gz - az) * dz) / l2, 0.0, 1.0)
            px = ax + t * dx
            pz = az + t * dz
            d2 = (gx - px) ** 2 + (gz - pz) ** 2
        np.minimum(min_d2, d2, out=min_d2)
    return np.sqrt(min_d2)


def _grid_dist_to_polys(
    gx: np.ndarray,
    gz: np.ndarray,
    polys: Sequence[Sequence[Point]],
) -> np.ndarray:
    """ポリゴン集合に対する距離場（ポリゴン内部は 0.0、外部は境界までの正距離）"""
    segs: List[Tuple[Point, Point]] = []
    inside = np.zeros(gx.shape, dtype=bool)
    for ring in polys:
        n = len(ring)
        for i in range(n):
            segs.append((ring[i], ring[(i + 1) % n]))
        inside |= _grid_point_in_ring(gx, gz, ring)
    d = _grid_dist_to_segments(gx, gz, segs)
    return np.where(inside, 0.0, d)


def _grid_signed_dist_to_ring(
    gx: np.ndarray,
    gz: np.ndarray,
    ring: Sequence[Point],
) -> np.ndarray:
    """単一閉リングに対する符号付き距離場（内部 > 0、外部 < 0）"""
    n = len(ring)
    segs = [(ring[i], ring[(i + 1) % n]) for i in range(n)]
    d = _grid_dist_to_segments(gx, gz, segs)
    inside = _grid_point_in_ring(gx, gz, ring)
    return np.where(inside, d, -d)


def _smooth_field_2d(field: np.ndarray, passes: int = 2) -> np.ndarray:
    """分離型 [0.25, 0.5, 0.25] 二項カーネルで 2D スカラー場を滑らかに平滑化"""
    f = field.copy()
    for _ in range(passes):
        t = f.copy()
        t[:, 1:-1] = 0.25 * f[:, :-2] + 0.5 * f[:, 1:-1] + 0.25 * f[:, 2:]
        f = t.copy()
        f[1:-1, :] = 0.25 * t[:-2, :] + 0.5 * t[1:-1, :] + 0.25 * t[2:, :]
    return f


def _extract_marching_squares_loops(
    field: np.ndarray,
    xs: np.ndarray,
    zs: np.ndarray,
    level: float = 0.0,
) -> List[List[Point]]:
    """
    2D スカラー場 field <= level の 0-等高線を Marching Squares（漸近判定付き）で抽出し、
    自己交差のない閉ループ一覧を面積降順・signed_area < 0（外周向き）で返す。
    """
    ny, nx = field.shape
    f = np.where(np.abs(field - level) < 1e-12, level + 1e-12, field)

    # 辺キー: ('H', iy, ix) は (iy, ix)-(iy, ix+1)、('V', iy, ix) は (iy, ix)-(iy+1, ix)
    edge_pos: Dict[Tuple[str, int, int], Point] = {}
    adj: Dict[Tuple[str, int, int], List[Tuple[str, int, int]]] = defaultdict(list)

    def interp_h(iy: int, ix: int) -> Tuple[str, int, int]:
        key = ("H", iy, ix)
        if key not in edge_pos:
            v0 = float(f[iy, ix])
            v1 = float(f[iy, ix + 1])
            t = (level - v0) / (v1 - v0)
            t = max(0.02, min(0.98, t))
            edge_pos[key] = (float(xs[ix] + t * (xs[ix + 1] - xs[ix])), float(zs[iy]))
        return key

    def interp_v(iy: int, ix: int) -> Tuple[str, int, int]:
        key = ("V", iy, ix)
        if key not in edge_pos:
            v0 = float(f[iy, ix])
            v1 = float(f[iy + 1, ix])
            t = (level - v0) / (v1 - v0)
            t = max(0.02, min(0.98, t))
            edge_pos[key] = (float(xs[ix]), float(zs[iy] + t * (zs[iy + 1] - zs[iy])))
        return key

    # セルの 4 辺番号: 0=Top(H,iy,ix), 1=Right(V,iy,ix+1), 2=Bottom(H,iy+1,ix), 3=Left(V,iy,ix)
    # マスクビット: 1=(iy,ix), 2=(iy,ix+1), 4=(iy+1,ix+1), 8=(iy+1,ix) が inside (f < level)
    table = {
        1: [(3, 0)],
        2: [(0, 1)],
        3: [(3, 1)],
        4: [(1, 2)],
        6: [(0, 2)],
        7: [(3, 2)],
        8: [(2, 3)],
        9: [(2, 0)],
        11: [(2, 1)],
        12: [(1, 3)],
        13: [(1, 0)],
        14: [(0, 3)],
    }

    for iy in range(ny - 1):
        for ix in range(nx - 1):
            v00 = float(f[iy, ix])
            v10 = float(f[iy, ix + 1])
            v11 = float(f[iy + 1, ix + 1])
            v01 = float(f[iy + 1, ix])
            mask = (
                (1 if v00 < level else 0)
                | (2 if v10 < level else 0)
                | (4 if v11 < level else 0)
                | (8 if v01 < level else 0)
            )
            if mask == 0 or mask == 15:
                continue
            if mask == 5:
                center_in = (0.25 * (v00 + v10 + v11 + v01)) < level
                pairs = [(3, 2), (1, 0)] if center_in else [(3, 0), (1, 2)]
            elif mask == 10:
                center_in = (0.25 * (v00 + v10 + v11 + v01)) < level
                pairs = [(0, 3), (2, 1)] if center_in else [(0, 1), (2, 3)]
            else:
                pairs = table[mask]

            e_keys = (
                interp_h(iy, ix),
                interp_v(iy, ix + 1),
                interp_h(iy + 1, ix),
                interp_v(iy, ix),
            )
            for a_idx, b_idx in pairs:
                u, v = e_keys[a_idx], e_keys[b_idx]
                adj[u].append(v)

    visited_edges: Set[Tuple[Tuple[str, int, int], Tuple[str, int, int]]] = set()
    loops: List[List[Point]] = []
    for start in sorted(adj.keys()):
        for nxt in adj[start]:
            if (start, nxt) in visited_edges:
                continue
            chain = [start]
            curr = start
            step = nxt
            guard = 0
            closed = False
            while guard < 10000:
                guard += 1
                visited_edges.add((curr, step))
                if step == start:
                    closed = True
                    break
                chain.append(step)
                cands = [k for k in adj.get(step, ()) if (step, k) not in visited_edges]
                if not cands:
                    break
                curr, step = step, cands[0]
            if closed and len(chain) >= 3:
                pts = [edge_pos[k] for k in chain]
                # 外周ループのみ採用（Marching Squares の向きで signed_area の符号が一定、
                # 念のため内包チェックでも穴を除外）
                sa = ring_signed_area(pts)
                if abs(sa) > 1e-6:
                    if sa > 0.0:
                        pts.reverse()
                    loops.append(pts)

    # 他ループの内部に完全に含まれる穴ループを除外し、面積降順で返す
    loops.sort(key=lambda r: abs(ring_signed_area(r)), reverse=True)
    outer_only: List[List[Point]] = []
    for lp in loops:
        p0 = lp[0]
        if any(point_in_ring(p0[0], p0[1], prev) for prev in outer_only):
            continue
        outer_only.append(lp)
    return outer_only


def _simplify_ring_target_verts(
    ring: Sequence[Point],
    min_verts: int,
    max_verts: int,
    min_edge_len: float,
) -> List[Point]:
    """
    閉リングを自己交差ゼロ・最小辺長 min_edge_len 以上・頂点数 [min_verts, max_verts] 目安に整形する。
    """
    base = clean_ring([quantize_pt(p, 4) for p in ring], eps=1e-4)
    if len(base) < 3:
        return base
    if ring_signed_area(base) > 0.0:
        base.reverse()

    # 1) 目標頂点数に収まるよう Douglas-Peucker 許容誤差を探索
    best = base
    for eps in (0.002, 0.004, 0.006, 0.009, 0.013, 0.018, 0.024, 0.032, 0.042, 0.055):
        cand = clean_ring([quantize_pt(p, 4) for p in dp_simplify_closed_ring(base, eps)], eps=1e-4)
        if len(cand) >= 3 and abs(ring_signed_area(cand)) > 1e-5 and not ring_has_self_intersection(cand):
            if ring_signed_area(cand) > 0.0:
                cand.reverse()
            best = cand
            if len(cand) <= max_verts:
                break

    # 2) min_edge_len 未満の極短辺を間引く（頂点数が min_verts を下回らない範囲、または絶対下限 6）
    pts = list(best)
    for _ in range(len(pts)):
        n = len(pts)
        if n <= max(6, min_verts // 2):
            break
        shortest_i = -1
        shortest_d = min_edge_len
        for i in range(n):
            d = dist(pts[i], pts[(i + 1) % n])
            if d < shortest_d:
                shortest_d = d
                shortest_i = i
        if shortest_i == -1:
            break
        # 短い辺の端点のうち曲率寄与が小さい側を除去
        i0 = shortest_i
        i1 = (shortest_i + 1) % n
        cand0 = pts[:i0] + pts[i0 + 1 :]
        cand1 = pts[:i1] + pts[i1 + 1 :]
        picked = None
        for c in (cand1, cand0):
            cc = clean_ring(c, eps=1e-4)
            if len(cc) >= 4 and abs(ring_signed_area(cc)) > 1e-5 and not ring_has_self_intersection(cc):
                if ring_signed_area(cc) > 0.0:
                    cc.reverse()
                picked = cc
                break
        if picked is None:
            break
        pts = picked

    # 3) それでも max_verts を超えている場合は最も共線に近い頂点を間引く
    while len(pts) > max_verts and len(pts) > 6:
        n = len(pts)
        best_rm = -1
        best_loss = float("inf")
        for i in range(n):
            p_prev = pts[(i - 1) % n]
            p_curr = pts[i]
            p_next = pts[(i + 1) % n]
            loss = abs(tri_det2d(p_prev, p_curr, p_next))
            if loss < best_loss:
                cand = pts[:i] + pts[i + 1 :]
                if not ring_has_self_intersection(cand) and abs(ring_signed_area(cand)) > 1e-5:
                    best_loss = loss
                    best_rm = i
        if best_rm == -1:
            break
        pts = pts[:best_rm] + pts[best_rm + 1 :]

    if ring_signed_area(pts) > 0.0:
        pts.reverse()
    return [quantize_pt(p, 4) for p in pts]


def _poly_min_dist_pair(a: Sequence[Point], b: Sequence[Point]) -> Tuple[float, Point, Point]:
    """2 ポリゴン間の最近傍点ペアと距離を返す（MST 骨格線用）"""
    best_d2 = float("inf")
    best_pa = a[0]
    best_pb = b[0]
    # 頂点間引き（多い場合）で高速かつ決定論的に探索
    sa = a[:: max(1, len(a) // 24)]
    sb = b[:: max(1, len(b) // 24)]
    for pa in sa:
        for pb in sb:
            d2 = dist_sq(pa, pb)
            if d2 < best_d2:
                best_d2 = d2
                best_pa = pa
                best_pb = pb
    return math.sqrt(best_d2), best_pa, best_pb


def _build_mst_spine(polys: Sequence[Sequence[Point]]) -> List[Tuple[Point, Point]]:
    """複数島ポリゴンを結ぶ最小全域木（MST）の骨格線分リストを返す"""
    k = len(polys)
    if k <= 1:
        return []
    # 代表点による O(K^2) ペア距離で MST を構築し、選ばれた辺のみ最近傍頂点ペアへ精密化
    centroids = [
        (sum(p[0] for p in r) / len(r), sum(p[1] for p in r) / len(r))
        for r in polys
    ]
    in_tree = [False] * k
    in_tree[0] = True
    edges: List[Tuple[int, int]] = []
    for _ in range(k - 1):
        best_d2 = float("inf")
        best_uv = (0, 1)
        for u in range(k):
            if not in_tree[u]:
                continue
            cu = centroids[u]
            for v in range(k):
                if in_tree[v]:
                    continue
                d2 = dist_sq(cu, centroids[v])
                if d2 < best_d2:
                    best_d2 = d2
                    best_uv = (u, v)
        in_tree[best_uv[1]] = True
        edges.append(best_uv)

    segs: List[Tuple[Point, Point]] = []
    for u, v in edges:
        _, pa, pb = _poly_min_dist_pair(polys[u], polys[v])
        segs.append((pa, pb))
    return segs


def _cluster_islands_for_relief(
    iso: str,
    polys: List[List[Point]],
    max_clusters: int,
) -> List[List[List[Point]]]:
    """
    NE 10m 実島ポリゴン群を上段木目浮き彫り用の 1..max_clusters クラスターへ統合する。
    モルディブ（MDV）は南北環礁帯に沿って 5 個の明確な南北クラスターへ分割する。
    """
    if not polys:
        return []

    if iso == "MDV":
        # 南北（Z 昇順）に並んだ 176 環礁ポリゴンを 5 つの南北環礁クラスターへバランス分割
        items = []
        for r in polys:
            zc = sum(p[1] for p in r) / len(r)
            items.append((zc, r))
        items.sort(key=lambda kv: kv[0])
        z_min = items[0][0]
        z_max = items[-1][0]
        z_span = max(z_max - z_min, 1e-4)
        n_bins = 5
        clusters: List[List[List[Point]]] = [[] for _ in range(n_bins)]
        for zc, r in items:
            bi = int(min(n_bins - 1, max(0, math.floor(((zc - z_min) / z_span) * n_bins))))
            clusters[bi].append(r)
        return [cl for cl in clusters if cl]

    if len(polys) <= max_clusters:
        return [[r] for r in polys]

    # 面積降順でシードを選び、近接島を空間クラスタリング（全列島の広がりを残すため
    # まず距離優先の遠点サンプリング＋面積重みで最大 max_clusters 個の代表島を選出）
    areas = [abs(ring_signed_area(r)) for r in polys]
    cents = [(sum(p[0] for p in r) / len(r), sum(p[1] for p in r) / len(r)) for r in polys]
    order = sorted(range(len(polys)), key=lambda i: (-areas[i], cents[i][1], cents[i][0]))

    xs = [c[0] for c in cents]
    zs = [c[1] for c in cents]
    diag = max(math.hypot(max(xs) - min(xs), max(zs) - min(zs)), 1e-4)
    min_sep = diag / (max_clusters + 0.6)

    chosen: List[int] = [order[0]]
    # 十分な間隔を持つ主要島を貪欲に選出
    for idx in order[1:]:
        if len(chosen) >= max_clusters:
            break
        if all(dist(cents[idx], cents[c]) >= min_sep for c in chosen):
            chosen.append(idx)
    # 枠が残っていれば最も遠い島を追加（列島の端の島を残す）
    while len(chosen) < max_clusters and len(chosen) < len(polys):
        best_i = max(
            (i for i in range(len(polys)) if i not in chosen),
            key=lambda i: min(dist(cents[i], cents[c]) for c in chosen) * (1.0 + 0.4 * (areas[i] / max(areas[order[0]], 1e-6))),
        )
        if min(dist(cents[best_i], cents[c]) for c in chosen) < 0.085:
            break
        chosen.append(best_i)

    clusters_map: List[List[List[Point]]] = [[] for _ in chosen]
    for i, r in enumerate(polys):
        best_c = min(range(len(chosen)), key=lambda ci: dist_sq(cents[i], cents[chosen[ci]]))
        # 代表島から離れすぎない近傍島のみ統合（伸びすぎ防止）
        if dist(cents[i], cents[chosen[best_c]]) <= max(min_sep * 0.72, 0.14):
            clusters_map[best_c].append(r)
    return [cl for cl in clusters_map if cl]


def _ring_polygon_min_dist(r1: Sequence[Point], r2: Sequence[Point]) -> float:
    """2 つの閉リング間の最短距離（重なり・交差時は 0.0）"""
    b1 = ring_bbox(r1)
    b2 = ring_bbox(r2)
    if b1[0] <= b2[2] and b2[0] <= b1[2] and b1[1] <= b2[3] and b2[1] <= b1[3]:
        if any(point_in_ring(p[0], p[1], r2) for p in r1) or any(point_in_ring(p[0], p[1], r1) for p in r2):
            return 0.0
        n1, n2 = len(r1), len(r2)
        for i in range(n1):
            a, b_ = r1[i], r1[(i + 1) % n1]
            for j in range(n2):
                if segs_strictly_intersect(a, b_, r2[j], r2[(j + 1) % n2]):
                    return 0.0
    best = float("inf")
    n2 = len(r2)
    for p in r1:
        for j in range(n2):
            _, d = point_seg_project(p, r2[j], r2[(j + 1) % n2])
            if d < best:
                best = d
    n1 = len(r1)
    for p in r2:
        for i in range(n1):
            _, d = point_seg_project(p, r1[i], r1[(i + 1) % n1])
            if d < best:
                best = d
    return best


def _build_single_reef_two_tier(
    iso: str,
    proj: LAEAProjector,
    ne10_by_iso: Dict[str, List[Dict[str, object]]],
    ne50_by_iso: Dict[str, List[Tuple[List[Point], List[List[Point]]]]],
) -> Tuple[List[Point], List[List[Point]]]:
    """
    1 カ国分の浅瀬リーフ 2 段ジオメトリを生成する。
    戻り値: (pedestal_ring [Ring 0], upper_island_rings [Rings 1..k])
    """
    # 1. NE 10m（なければ 50m）から実島ポリゴンを取得し、広域外れ島フィルタ適用
    raw_lonlat: List[List[Point]] = []
    for feat in ne10_by_iso.get(iso, []):
        for outer, _ in extract_geojson_polygons(feat):
            raw_lonlat.append(outer)
    if not raw_lonlat:
        for outer, _ in ne50_by_iso.get(iso, []):
            raw_lonlat.append(outer)

    filtered_lonlat = [
        o for o in raw_lonlat if _reef_geo_keep(iso, *ring_lonlat_centroid(o))
    ]
    if not filtered_lonlat:
        filtered_lonlat = raw_lonlat

    # ワールド座標へ投影
    world_polys: List[List[Point]] = []
    for outer in filtered_lonlat:
        rw = [proj.to_world(lon, lat) for lon, lat in outer]
        rw = clean_ring(rw, eps=1e-6)
        if len(rw) >= 3 and abs(ring_signed_area(rw)) > 1e-10:
            if ring_signed_area(rw) > 0.0:
                rw.reverse()
            world_polys.append(rw)

    anchor_x, anchor_z = proj.to_world(*master.REEF_ANCHOR_LONLAT[iso])
    if not world_polys:
        world_polys = [make_reef_ring(anchor_x, anchor_z, 0.08, 0.08, 0.0, n_verts=12)]

    # 2. 実形状を基準中心まわりに適度なスケールへ整える（真円化せず実比率を保持）
    all_pts = [p for r in world_polys for p in r]
    mnx, mxx = min(p[0] for p in all_pts), max(p[0] for p in all_pts)
    mnz, mxz = min(p[1] for p in all_pts), max(p[1] for p in all_pts)
    cx0 = 0.5 * (mnx + mxx)
    cz0 = 0.5 * (mnz + mxz)
    span_x = max(mxx - mnx, 1e-5)
    span_z = max(mxz - mnz, 1e-5)
    major = max(span_x, span_z)

    min_core, max_core, pad_r, bridge_r, isl_inflate, max_clusters = REEF_SHAPE_SPECS[iso]

    if iso == "MDV":
        # モルディブ特別品質基準:
        # 東西幅 0.28..0.35 / 南北長 0.75..0.92 / 面積 >= 0.20 / アスペクト比 >= 1.8
        # 実環礁列の東西コア幅 ~0.145, 南北コア長 ~0.715 + 外周 pad_r ~0.082 => 幅 ~0.31, 長 ~0.88
        sx = 0.140 / span_x
        sz = 0.710 / span_z
        # 実アンカー（マレ環礁付近）を基準に配置
        target_cx, target_cz = anchor_x, anchor_z + 0.16
        scaled_polys = [
            [(target_cx + (p[0] - cx0) * sx, target_cz + (p[1] - cz0) * sz) for p in r]
            for r in world_polys
        ]
    else:
        if major > max_core:
            sc = max_core / major
        elif major < min_core:
            sc = min_core / major
        else:
            sc = 1.0
        # 広域フィルタ後も重心がアンカーから極端に離れていなければ実重心を優先、離れていればアンカー基準
        if math.hypot(cx0 - anchor_x, cz0 - anchor_z) > 1.2:
            tcx, tcz = anchor_x, anchor_z
        else:
            tcx, tcz = cx0, cz0
        if iso == "TTO":
            # グレナダ本土ピン (z≈5.95) との明確な海域クリアランスを保つため、南端側へ微調整
            tcz = max(tcz, anchor_z + 0.04)
        scaled_polys = [
            [(tcx + (p[0] - cx0) * sc, tcz + (p[1] - cz0) * sc) for p in r]
            for r in world_polys
        ]

    # 3. 局所 2D グリッドを構築（104 x 104 程度の高解像度で滑らかかつ高速）
    s_pts = [p for r in scaled_polys for p in r]
    s_mnx, s_mxx = min(p[0] for p in s_pts), max(p[0] for p in s_pts)
    s_mnz, s_mxz = min(p[1] for p in s_pts), max(p[1] for p in s_pts)
    margin = max(pad_r * 2.2, 0.24)
    g_x0, g_x1 = s_mnx - margin, s_mxx + margin
    g_z0, g_z1 = s_mnz - margin, s_mxz + margin
    grid_n = 104
    xs = np.linspace(g_x0, g_x1, grid_n, dtype=np.float64)
    zs = np.linspace(g_z0, g_z1, grid_n, dtype=np.float64)
    gx, gz = np.meshgrid(xs, zs)

    # 4. 下段（グループ A）: スリムな有機的サンゴ礁ラグーン包絡台座（Ring 0）
    # 島ポリゴン距離場と MST 骨格線距離場を smooth-min 合成して単一連結ポリゴンを生成
    d_islands = _grid_dist_to_polys(gx, gz, scaled_polys)
    f_isl = d_islands - pad_r
    if len(scaled_polys) >= 2:
        # MST 構築が重い場合は上位 32 島＋極端点を対象にする（MDV 176 島対策）
        mst_polys = scaled_polys
        if len(mst_polys) > 36:
            mst_polys = sorted(
                scaled_polys,
                key=lambda r: (sum(p[1] for p in r) / len(r), -abs(ring_signed_area(r))),
            )[:: max(1, len(scaled_polys) // 32)]
            if scaled_polys[0] not in mst_polys:
                mst_polys.append(scaled_polys[0])
            if scaled_polys[-1] not in mst_polys:
                mst_polys.append(scaled_polys[-1])
        spine_segs = _build_mst_spine(mst_polys)
        d_spine = _grid_dist_to_segments(gx, gz, spine_segs)
        f_sp = d_spine - bridge_r
        k_sm = 0.055
        h_mix = np.clip(0.5 + 0.5 * (f_sp - f_isl) / k_sm, 0.0, 1.0)
        f_ped = f_sp * (1.0 - h_mix) + f_isl * h_mix - k_sm * h_mix * (1.0 - h_mix)
    else:
        f_ped = f_isl

    f_ped = _smooth_field_2d(f_ped, passes=2)
    # 外周セルは必ず正（外部）に固定して閉ループを保証
    f_ped[0, :] = np.maximum(f_ped[0, :], 0.05)
    f_ped[-1, :] = np.maximum(f_ped[-1, :], 0.05)
    f_ped[:, 0] = np.maximum(f_ped[:, 0], 0.05)
    f_ped[:, -1] = np.maximum(f_ped[:, -1], 0.05)

    ped_loops = _extract_marching_squares_loops(f_ped, xs, zs, level=0.0)
    if not ped_loops:
        raise RuntimeError(f"リーフ台座の等高線抽出に失敗しました: iso={iso}")
    pedestal_ring = _simplify_ring_target_verts(ped_loops[0], min_verts=22, max_verts=38, min_edge_len=0.015)

    # 5. 上段（グループ B）: 台座外縁から >= 0.038 内側へ収まる 1..8 個の実島・環礁浮き彫り
    d_ped_inside = _grid_signed_dist_to_ring(gx, gz, pedestal_ring)
    safe_inset = 0.044  # 契約 0.038 に対し簡略化誤差の余裕を見込んだ安全内包距離

    clusters = _cluster_islands_for_relief(iso, scaled_polys, max_clusters=max_clusters)
    cluster_dists = [_grid_dist_to_polys(gx, gz, cl) for cl in clusters]

    upper_rings: List[List[Point]] = []
    for ci, d_c in enumerate(cluster_dists):
        # クラスター自身の膨張距離場
        f_c = d_c - isl_inflate
        # 台座安全領域（d_ped_inside >= safe_inset）で厳密クリップ
        f_c = np.maximum(f_c, safe_inset - d_ped_inside)
        # 他クラスターとの Voronoi 緩衝帯（最小ギャップ >= 0.026）で非重複保証
        if len(cluster_dists) > 1:
            d_other = np.full(gx.shape, 1e9, dtype=np.float64)
            for oi, d_o in enumerate(cluster_dists):
                if oi != ci:
                    np.minimum(d_other, d_o, out=d_other)
            gap_half = 0.016 if iso == "MDV" else 0.015
            f_c = np.maximum(f_c, 0.5 * (d_c - d_other) + gap_half)

        f_c = _smooth_field_2d(f_c, passes=1)
        f_c[0, :] = np.maximum(f_c[0, :], 0.05)
        f_c[-1, :] = np.maximum(f_c[-1, :], 0.05)
        f_c[:, 0] = np.maximum(f_c[:, 0], 0.05)
        f_c[:, -1] = np.maximum(f_c[:, -1], 0.05)

        c_loops = _extract_marching_squares_loops(f_c, xs, zs, level=0.0)
        if not c_loops:
            continue
        ring_u = _simplify_ring_target_verts(c_loops[0], min_verts=8, max_verts=22, min_edge_len=0.012)
        if len(ring_u) < 4 or abs(ring_signed_area(ring_u)) < 0.0012 or ring_has_self_intersection(ring_u):
            continue

        # 厳密内包＆マージン確認（全頂点が pedestal_ring 内部かつ境界距離 >= 0.038）
        ok_inside = True
        for pt in ring_u:
            sd = signed_dist_to_ring(pt[0], pt[1], pedestal_ring)
            if sd < 0.038:
                ok_inside = False
                break
        if not ok_inside:
            # わずかにクラスター重心側へ縮小して 0.038 マージンを厳密達成
            rcx = sum(p[0] for p in ring_u) / len(ring_u)
            rcz = sum(p[1] for p in ring_u) / len(ring_u)
            for shrink in (0.92, 0.85, 0.78, 0.70):
                shrunk = [
                    quantize_pt((rcx + (p[0] - rcx) * shrink, rcz + (p[1] - rcz) * shrink), 4)
                    for p in ring_u
                ]
                shrunk = clean_ring(shrunk, eps=1e-4)
                if len(shrunk) >= 4 and not ring_has_self_intersection(shrunk):
                    if ring_signed_area(shrunk) > 0.0:
                        shrunk.reverse()
                    if all(signed_dist_to_ring(p[0], p[1], pedestal_ring) >= 0.0385 for p in shrunk):
                        ring_u = shrunk
                        ok_inside = True
                        break
        if not ok_inside:
            continue

        # 既存の上段島リングと重なり・交差しないことを確認
        if any(_ring_polygon_min_dist(ring_u, prev) < 0.006 for prev in upper_rings):
            continue

        upper_rings.append(ring_u)
        if len(upper_rings) >= 8:
            break

    # 万一上段島が 0 個になった場合の安全フォールバック（台座の安全内側コアを 1 島生成）
    if not upper_rings:
        f_fb = (safe_inset + 0.008) - d_ped_inside
        f_fb = _smooth_field_2d(f_fb, passes=1)
        f_fb[0, :] = np.maximum(f_fb[0, :], 0.05)
        f_fb[-1, :] = np.maximum(f_fb[-1, :], 0.05)
        f_fb[:, 0] = np.maximum(f_fb[:, 0], 0.05)
        f_fb[:, -1] = np.maximum(f_fb[:, -1], 0.05)
        fb_loops = _extract_marching_squares_loops(f_fb, xs, zs, level=0.0)
        if fb_loops:
            fb_ring = _simplify_ring_target_verts(fb_loops[0], min_verts=8, max_verts=20, min_edge_len=0.012)
            if all(signed_dist_to_ring(p[0], p[1], pedestal_ring) >= 0.038 for p in fb_ring):
                upper_rings.append(fb_ring)
    if not upper_rings:
        pcx, pcz, pr = pole_of_inaccessibility(pedestal_ring, precision=2e-3)
        r_fb = max(0.035, min(0.08, pr - 0.044))
        upper_rings.append(make_reef_ring(pcx, pcz, r_fb, r_fb, 0.0, n_verts=10))

    return pedestal_ring, upper_rings


def _translate_rings(rings: List[List[Point]], dx: float, dz: float) -> List[List[Point]]:
    return [[quantize_pt((p[0] + dx, p[1] + dz), 4) for p in r] for r in rings]


def build_and_layout_reef_pieces(
    board_id: str,
    reef_isos: List[str],
    proj: LAEAProjector,
    ne10_by_iso: Dict[str, List[Dict[str, object]]],
    ne50_by_iso: Dict[str, List[Tuple[List[Point], List[List[Point]]]]],
    mainland_rings: List[List[Point]],
    bounds: Tuple[float, float, float, float],
) -> Dict[str, List[List[Point]]]:
    """
    全浅瀬リーフ台座ピース（piece_kind = 1）を NE 10m 実形状ベースの 2 段ジオメトリ
    （[pedestal_ring, island_1, ...]）で生成し、本土・他リーフ・盤面枠との重なりゼロを
    剛体平行移動（台座と上段島の相対位置を完全保存）で保証する。
    """
    if not reef_isos:
        return {}

    min_x, min_z, max_x, max_z = bounds
    # 初期 2 段ジオメトリ生成
    local_data: Dict[str, List[List[Point]]] = {}
    offsets: Dict[str, List[float]] = {}
    for iso in reef_isos:
        ped, uppers = _build_single_reef_two_tier(iso, proj, ne10_by_iso, ne50_by_iso)
        local_data[iso] = [ped] + uppers
        offsets[iso] = [0.0, 0.0]

    def current_ped(iso: str) -> List[Point]:
        dx, dz = offsets[iso]
        return [(p[0] + dx, p[1] + dz) for p in local_data[iso][0]]

    ml_bboxes = [ring_bbox(mr) for mr in mainland_rings]
    gap_reef = 0.14
    gap_land = 0.16

    # 剛体反発ループ（ポリゴン実距離ベース）
    for _ in range(70):
        moved = False
        # 1) リーフ台座同士の反発
        for i in range(len(reef_isos)):
            ia = reef_isos[i]
            pa = current_ped(ia)
            ba = ring_bbox(pa)
            ca = (0.5 * (ba[0] + ba[2]), 0.5 * (ba[1] + ba[3]))
            for j in range(i + 1, len(reef_isos)):
                ib = reef_isos[j]
                pb = current_ped(ib)
                bb = ring_bbox(pb)
                # BBox 事前枝刈り
                if (
                    ba[2] + gap_reef < bb[0]
                    or bb[2] + gap_reef < ba[0]
                    or ba[3] + gap_reef < bb[1]
                    or bb[3] + gap_reef < ba[1]
                ):
                    continue
                d_poly = _ring_polygon_min_dist(pa, pb)
                if d_poly < gap_reef:
                    cb = (0.5 * (bb[0] + bb[2]), 0.5 * (bb[1] + bb[3]))
                    dx = cb[0] - ca[0]
                    dz = cb[1] - ca[1]
                    dn = math.hypot(dx, dz)
                    if dn < 1e-6:
                        dx, dz, dn = 1.0, 0.3, math.hypot(1.0, 0.3)
                    push = max(gap_reef - d_poly, 0.06) * 0.55
                    ux, uz = dx / dn, dz / dn
                    offsets[ia][0] -= ux * push
                    offsets[ia][1] -= uz * push
                    offsets[ib][0] += ux * push
                    offsets[ib][1] += uz * push
                    pa = current_ped(ia)
                    ba = ring_bbox(pa)
                    ca = (0.5 * (ba[0] + ba[2]), 0.5 * (ba[1] + ba[3]))
                    moved = True

        # 2) 本土ポリゴンからの反発（台座全頂点・重心をチェック）
        for iso in reef_isos:
            ped = current_ped(iso)
            bb = ring_bbox(ped)
            pcx, pcz = 0.5 * (bb[0] + bb[2]), 0.5 * (bb[1] + bb[3])
            worst_pen = 0.0
            push_vx, push_vz = 0.0, 0.0

            # BBox で近い本土リングのみ検査
            for k, mr in enumerate(mainland_rings):
                mb = ml_bboxes[k]
                if (
                    bb[2] + gap_land < mb[0]
                    or mb[2] + gap_land < bb[0]
                    or bb[3] + gap_land < mb[1]
                    or mb[3] + gap_land < bb[1]
                ):
                    continue
                for pt in ped:
                    d_m, near_p = nearest_point_on_rings(pt, [mr], [mb])
                    inside = (
                        mb[0] <= pt[0] <= mb[2]
                        and mb[1] <= pt[1] <= mb[3]
                        and point_in_ring(pt[0], pt[1], mr)
                    )
                    if inside or d_m < gap_land:
                        pen = (gap_land + d_m) if inside else (gap_land - d_m)
                        if pen > worst_pen:
                            worst_pen = pen
                            dx = pt[0] - near_p[0]
                            dz = pt[1] - near_p[1]
                            dn = math.hypot(dx, dz)
                            if dn < 1e-6:
                                dx, dz = pcx - near_p[0], pcz - near_p[1]
                                dn = max(math.hypot(dx, dz), 1e-6)
                            if inside:
                                push_vx, push_vz = -dx / dn, -dz / dn
                            else:
                                push_vx, push_vz = dx / dn, dz / dn

            if worst_pen > 1e-5:
                step = worst_pen * 0.68
                offsets[iso][0] += push_vx * step
                offsets[iso][1] += push_vz * step
                moved = True

            # 3) 盤面内クランプ
            ped = current_ped(iso)
            bb = ring_bbox(ped)
            pad_b = 0.30
            dx_c = 0.0
            dz_c = 0.0
            if bb[0] < min_x + pad_b:
                dx_c = (min_x + pad_b) - bb[0]
            elif bb[2] > max_x - pad_b:
                dx_c = (max_x - pad_b) - bb[2]
            if bb[1] < min_z + pad_b:
                dz_c = (min_z + pad_b) - bb[1]
            elif bb[3] > max_z - pad_b:
                dz_c = (max_z - pad_b) - bb[3]
            if abs(dx_c) > 1e-5 or abs(dz_c) > 1e-5:
                offsets[iso][0] += dx_c
                offsets[iso][1] += dz_c
                moved = True

        if not moved:
            break

    result: Dict[str, List[List[Point]]] = {}
    for iso in reef_isos:
        dx, dz = round(offsets[iso][0], 4), round(offsets[iso][1], 4)
        result[iso] = _translate_rings(local_data[iso], dx, dz)
    return result


def inset_anchor_point(box: Tuple[float, float, float, float], pin: Point) -> Point:
    """Blood 側（scene_meshes.blood）と完全同一の真鍮インセット外側面アンカー点を算出"""
    min_x, min_z, max_x, max_z = box
    cx = 0.5 * (min_x + max_x)
    cz = 0.5 * (min_z + max_z)
    hx_outer = 0.5 * (max_x - min_x) + 0.028
    hz_outer = 0.5 * (max_z - min_z) + 0.028
    dx = pin[0] - cx
    dz = pin[1] - cz
    t = min(hx_outer / max(abs(dx), 1e-6), hz_outer / max(abs(dz), 1e-6))
    return (cx + dx * t, cz + dz * t)


def segs_intersect_inclusive(a: Point, b: Point, c: Point, d: Point, eps: float = 1e-9) -> bool:
    """閉線分 ab と cd が端点接触・共線重複を含め交差するか判定"""
    if max(a[0], b[0]) < min(c[0], d[0]) - eps or max(c[0], d[0]) < min(a[0], b[0]) - eps:
        return False
    if max(a[1], b[1]) < min(c[1], d[1]) - eps or max(c[1], d[1]) < min(a[1], b[1]) - eps:
        return False

    def orient(p: Point, q: Point, r: Point) -> float:
        return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])

    o1 = orient(a, b, c)
    o2 = orient(a, b, d)
    o3 = orient(c, d, a)
    o4 = orient(c, d, b)
    if ((o1 >= -eps and o2 <= eps) or (o1 <= eps and o2 >= -eps)) and (
        (o3 >= -eps and o4 <= eps) or (o3 <= eps and o4 >= -eps)
    ):
        if abs(o1) > eps or abs(o2) > eps or abs(o3) > eps or abs(o4) > eps:
            return True
        if abs(b[0] - a[0]) >= abs(b[1] - a[1]):
            return min(max(a[0], b[0]), max(c[0], d[0])) >= max(min(a[0], b[0]), min(c[0], d[0])) - eps
        return min(max(a[1], b[1]), max(c[1], d[1])) >= max(min(a[1], b[1]), min(c[1], d[1])) - eps
    return False


def segment_intersects_rect(
    a: Point,
    b: Point,
    rect: Tuple[float, float, float, float],
    pad: float = 0.14,
) -> bool:
    """線分 ab が膨張矩形 [x0-pad, z0-pad, x1+pad, z1+pad] と交差または内包されるか判定"""
    x0, z0, x1, z1 = rect[0] - pad, rect[1] - pad, rect[2] + pad, rect[3] + pad
    if (x0 <= a[0] <= x1 and z0 <= a[1] <= z1) or (x0 <= b[0] <= x1 and z0 <= b[1] <= z1):
        return True
    edges = (
        ((x0, z0), (x1, z0)),
        ((x1, z0), (x1, z1)),
        ((x1, z1), (x0, z1)),
        ((x0, z1), (x0, z0)),
    )
    return any(segs_intersect_inclusive(a, b, e0, e1) for e0, e1 in edges)


def segment_intersects_any_ring(
    a: Point,
    b: Point,
    rings: Sequence[Sequence[Point]],
    bboxes: Sequence[Tuple[float, float, float, float]],
) -> bool:
    """線分 ab がポリゴン集合のいずれかを横断または内部に入るか判定"""
    s_mnx, s_mxx = (a[0], b[0]) if a[0] <= b[0] else (b[0], a[0])
    s_mnz, s_mxz = (a[1], b[1]) if a[1] <= b[1] else (b[1], a[1])
    for idx, r in enumerate(rings):
        mnx, mnz, mxx, mxz = bboxes[idx]
        if mxx < s_mnx or mnx > s_mxx or mxz < s_mnz or mnz > s_mxz:
            continue
        if point_in_ring(a[0], a[1], r) or point_in_ring(b[0], b[1], r):
            return True
        n = len(r)
        for i in range(n):
            if segs_intersect_inclusive(a, b, r[i], r[(i + 1) % n]):
                return True
    return False


def choose_inset_boxes(
    board_id: str,
    inset_isos: List[str],
    inset_pins: Dict[str, Point],
    mainland_rings: List[List[Point]],
    reef_rings: List[List[Point]],
    bg_preview_rings: List[List[Point]],
    bounds: Tuple[float, float, float, float],
) -> Dict[str, Tuple[float, float, float, float]]:
    """
    真鍮拡大インセット枠（piece_kind = 2）を海上の空き余白に配置し、
    以下を 100% 満たす最適配置（総引き出し距離最小）を決定論的に確定する:
      1. リーダーライン同士（外側面アンカー→ピン および 枠中心→ピン）の交差 0 件
      2. 他インセット枠（pad = 0.14 膨張矩形）の貫通 0 件
      3. 矢印描画距離 >= 0.45 かつ 全陸地ピース・リーフ・外周ガイド大陸と非重複
    """
    if not inset_isos:
        return {}

    piece_obstacles = list(mainland_rings) + list(reef_rings)
    piece_bboxes = [ring_bbox(r) for r in piece_obstacles]
    all_obstacles = piece_obstacles + list(bg_preview_rings)
    obs_bboxes = [ring_bbox(r) for r in all_obstacles]

    def rect_clear_of_rings(box: Tuple[float, float, float, float], margin: float) -> bool:
        x0, z0, x1, z1 = box
        ex0, ez0, ex1, ez1 = x0 - margin, z0 - margin, x1 + margin, z1 + margin
        test_pts = [
            (x0, z0), (x1, z0), (x1, z1), (x0, z1),
            ((x0 + x1) * 0.5, z0), ((x0 + x1) * 0.5, z1),
            (x0, (z0 + z1) * 0.5), (x1, (z0 + z1) * 0.5),
            ((x0 + x1) * 0.5, (z0 + z1) * 0.5),
        ]
        box_edges = [
            ((ex0, ez0), (ex1, ez0)),
            ((ex1, ez0), (ex1, ez1)),
            ((ex1, ez1), (ex0, ez1)),
            ((ex0, ez1), (ex0, ez0)),
        ]
        for idx, r in enumerate(all_obstacles):
            mnx, mnz, mxx, mxz = obs_bboxes[idx]
            if mxx < ex0 or mnx > ex1 or mxz < ez0 or mnz > ez1:
                continue
            for px, pz in r:
                if ex0 <= px <= ex1 and ez0 <= pz <= ez1:
                    return False
            for tp in test_pts:
                if mnx <= tp[0] <= mxx and mnz <= tp[1] <= mxz and point_in_ring(tp[0], tp[1], r):
                    return False
            n = len(r)
            for i in range(n):
                a, b_ = r[i], r[(i + 1) % n]
                for ba, bb in box_edges:
                    if segs_intersect_inclusive(a, b_, ba, bb):
                        return False
        return True

    def boxes_overlap(a: Tuple[float, float, float, float], b: Tuple[float, float, float, float], gap: float = 0.14) -> bool:
        return not (a[2] + gap <= b[0] or b[2] + gap <= a[0] or a[3] + gap <= b[1] or b[3] + gap <= a[1])

    def evaluate_assignment(
        assign: Dict[str, Tuple[float, float, float, float]],
        forbid_land_crossing: bool = False,
    ) -> Tuple[bool, float]:
        isos = list(assign.keys())
        anchors = {k: inset_anchor_point(assign[k], inset_pins[k]) for k in isos}
        centers = {k: (0.5 * (assign[k][0] + assign[k][2]), 0.5 * (assign[k][1] + assign[k][3])) for k in isos}
        total_len = 0.0
        for k in isos:
            alen = dist(anchors[k], inset_pins[k])
            if alen < 0.45:
                return False, 1e9
            total_len += alen
            if forbid_land_crossing and segment_intersects_any_ring(anchors[k], inset_pins[k], piece_obstacles, piece_bboxes):
                return False, 1e9
        for i in range(len(isos)):
            ki = isos[i]
            for j in range(i + 1, len(isos)):
                kj = isos[j]
                if segs_intersect_inclusive(anchors[ki], inset_pins[ki], anchors[kj], inset_pins[kj]):
                    return False, 1e9
                if segs_intersect_inclusive(centers[ki], inset_pins[ki], centers[kj], inset_pins[kj]):
                    return False, 1e9
                if boxes_overlap(assign[ki], assign[kj], gap=0.14):
                    return False, 1e9
        for ki in isos:
            for kj in isos:
                if ki == kj:
                    continue
                if segment_intersects_rect(anchors[ki], inset_pins[ki], assign[kj], pad=0.14):
                    return False, 1e9
        return True, total_len

    def slots_to_boxes(slots: Sequence[Tuple[float, float, float, float]]) -> List[Tuple[float, float, float, float]]:
        return [
            (round(cx - w * 0.5, 4), round(cz - h * 0.5, 4), round(cx + w * 0.5, 4), round(cz + h * 0.5, 4))
            for cx, cz, w, h in slots
        ]

    # 州別の最適化済みスロット群（[cx, cz, w, h]）
    if board_id == "asia":
        # BHR をアラビア海側の空き海域へ寄せてピン (-7.03, -1.14) までの引き出し距離を短縮
        asia_slots = {
            "BHR": (-5.35, 1.95, 1.28, 1.28),
            "SGP": (-0.65, 5.55, 1.32, 1.32),
        }
        cand = {
            iso: (
                round(asia_slots[iso][0] - asia_slots[iso][2] * 0.5, 4),
                round(asia_slots[iso][1] - asia_slots[iso][3] * 0.5, 4),
                round(asia_slots[iso][0] + asia_slots[iso][2] * 0.5, 4),
                round(asia_slots[iso][1] + asia_slots[iso][3] * 0.5, 4),
            )
            for iso in inset_isos
        }
        ok_clear = all(rect_clear_of_rings(b_, 0.16) for b_ in cand.values())
        ok_geo, _ = evaluate_assignment(cand, forbid_land_crossing=False)
        if ok_clear and ok_geo:
            return cand
        raise RuntimeError(f"アジア州インセット枠の配置検証に失敗しました: clear={ok_clear}, geo={ok_geo}")

    if board_id == "europe":
        # 西端 6 スロットへの割当順列 6! = 720 通りを全探索し、非交差・非貫通・最短総距離を確定
        eur_slots = [
            (-8.95, -1.65, 1.16, 1.16),
            (-8.95, -0.31, 1.16, 1.16),
            (-8.95,  1.03, 1.16, 1.16),
            (-8.95,  2.37, 1.16, 1.16),
            (-8.95,  3.71, 1.16, 1.16),
            (-8.95,  5.05, 1.16, 1.16),
        ]
        slot_boxes = slots_to_boxes(eur_slots)
        if not all(rect_clear_of_rings(b_, 0.14) for b_ in slot_boxes):
            raise RuntimeError("ヨーロッパ州インセットスロットが陸地またはガイド大陸と干渉しています")
        best_assign: Optional[Dict[str, Tuple[float, float, float, float]]] = None
        best_len = float("inf")
        for perm in itertools.permutations(inset_isos):
            assign = {iso: slot_boxes[i] for i, iso in enumerate(perm)}
            ok, tot = evaluate_assignment(assign, forbid_land_crossing=False)
            if ok and tot < best_len:
                best_len = tot
                best_assign = assign
        if best_assign is None:
            raise RuntimeError("ヨーロッパ州インセット 720 順列から非交差解が見つかりませんでした")
        return best_assign

    if board_id == "north_america":
        # 東カリブ 7 枠: 小アンティル諸島ピン列の東〜北東側大西洋海域に階段状弧で配置し、
        # 7! = 5040 順列全探索で「交差0・他枠貫通0・陸地横断0・南米ガイド大陸非干渉・最短距離」を確定
        nam_slots = [
            (5.45, 2.55, 1.04, 1.04),
            (6.75, 2.00, 1.04, 1.04),
            (8.00, 2.00, 1.04, 1.04),
            (9.22, 2.75, 1.04, 1.04),
            (9.45, 3.98, 1.04, 1.04),
            (9.62, 5.20, 1.04, 1.04),
            (9.82, 6.42, 1.04, 1.04),
        ]
        slot_boxes = slots_to_boxes(nam_slots)
        if not all(rect_clear_of_rings(b_, 0.14) for b_ in slot_boxes):
            raise RuntimeError("北アメリカ州インセットスロットが陸地またはガイド大陸と干渉しています")
        for i in range(len(slot_boxes)):
            for j in range(i + 1, len(slot_boxes)):
                if boxes_overlap(slot_boxes[i], slot_boxes[j], gap=0.14):
                    raise RuntimeError(f"北アメリカ州インセットスロット {i} と {j} が近接しすぎています")

        # (slot_idx, iso) ペアごとにアンカー・長さ・陸地横断・他枠貫通を事前計算して 5040 順列を高速探索
        n_sl = len(slot_boxes)
        slot_centers = [(0.5 * (b_[0] + b_[2]), 0.5 * (b_[1] + b_[3])) for b_ in slot_boxes]
        pair_ok: Dict[Tuple[int, str], Tuple[Point, float]] = {}
        for si in range(n_sl):
            for iso in inset_isos:
                anc = inset_anchor_point(slot_boxes[si], inset_pins[iso])
                alen = dist(anc, inset_pins[iso])
                if alen < 0.45:
                    continue
                if segment_intersects_any_ring(anc, inset_pins[iso], piece_obstacles, piece_bboxes):
                    continue
                if any(
                    segment_intersects_rect(anc, inset_pins[iso], slot_boxes[sj], pad=0.14)
                    for sj in range(n_sl)
                    if sj != si
                ):
                    continue
                pair_ok[(si, iso)] = (anc, alen)

        best_assign = None
        best_len = float("inf")
        for perm in itertools.permutations(inset_isos):
            if any((si, perm[si]) not in pair_ok for si in range(n_sl)):
                continue
            tot = sum(pair_ok[(si, perm[si])][1] for si in range(n_sl))
            if tot >= best_len:
                continue
            crossed = False
            for i in range(n_sl):
                ki = perm[i]
                ai = pair_ok[(i, ki)][0]
                ci = slot_centers[i]
                pi = inset_pins[ki]
                for j in range(i + 1, n_sl):
                    kj = perm[j]
                    aj = pair_ok[(j, kj)][0]
                    cj = slot_centers[j]
                    pj = inset_pins[kj]
                    if segs_intersect_inclusive(ai, pi, aj, pj) or segs_intersect_inclusive(ci, pi, cj, pj):
                        crossed = True
                        break
                if crossed:
                    break
            if not crossed:
                best_len = tot
                best_assign = {perm[si]: slot_boxes[si] for si in range(n_sl)}
        if best_assign is None:
            raise RuntimeError("北アメリカ州インセット 5040 順列から非交差・非横断解が見つかりませんでした")
        return best_assign

    raise RuntimeError(f"未定義のインセット配置対象ボードです: {board_id}")


# ---------------- 256x256 標高ハイトマップ＆頂点標高計算 ----------------

def eval_elevation_latlon_grid(
    board_id: str,
    lat_deg: np.ndarray,
    lon_deg: np.ndarray,
) -> np.ndarray:
    """緯度経度配列 (lat_deg, lon_deg) から主要山脈・高原・盆地の正規化標高 [0, 1] を算出"""
    prof = master.BOARD_RELIEF_PROFILES[board_id]
    ridge_max = np.zeros_like(lat_deg, dtype=np.float64)
    ridge_sum = np.zeros_like(lat_deg, dtype=np.float64)

    for lat1, lon1, lat2, lon2, sigma, amp in prof["ridges"]:
        # 経度差は ±180° ラップを考慮
        dlat_seg = lat2 - lat1
        dlon_seg = ((lon2 - lon1 + 180.0) % 360.0) - 180.0
        cos_mid = math.cos(math.radians(0.5 * (lat1 + lat2)))
        sx = dlon_seg * cos_mid
        sy = dlat_seg
        l2 = sx * sx + sy * sy
        plon = (((lon_deg - lon1 + 180.0) % 360.0) - 180.0) * cos_mid
        plat = lat_deg - lat1
        if l2 > 1e-9:
            t = np.clip((plon * sx + plat * sy) / l2, 0.0, 1.0)
        else:
            t = 0.0
        dx = plon - t * sx
        dy = plat - t * sy
        d2 = dx * dx + dy * dy
        val = amp * np.exp(-d2 / (2.0 * sigma * sigma))
        ridge_max = np.maximum(ridge_max, val)
        ridge_sum += val

    h = ridge_max * 0.80 + np.minimum(0.28, ridge_sum * 0.14)

    for plat, plon, slat, slon, amp in prof["peaks"]:
        dlon = ((lon_deg - plon + 180.0) % 360.0) - 180.0
        q = ((lat_deg - plat) / slat) ** 2 + (dlon / slon) ** 2
        h += amp * np.exp(-0.5 * q)

    # 低周波の自然な大陸地形うねり（gzip 圧縮を悪化させない滑らかな周期）
    h += 0.05 * (0.5 + 0.5 * np.sin(np.radians(lat_deg * 4.5 + lon_deg * 2.5)))

    for blat, blon, slat, slon, sup in prof["basins"]:
        dlon = ((lon_deg - blon + 180.0) % 360.0) - 180.0
        q = ((lat_deg - blat) / slat) ** 2 + (dlon / slon) ** 2
        h *= (1.0 - sup * np.exp(-0.5 * q))

    return np.clip(h, 0.04, 1.0)


def build_board_heightmap_r8(
    board_id: str,
    proj: LAEAProjector,
    board_bounds: Tuple[float, float, float, float],
    reef_world_rings: Dict[str, List[List[Point]]],
    inset_boxes: Dict[str, Tuple[float, float, float, float]],
) -> bytes:
    """256x256 R8 標高ハイトマップ（65,536 bytes）を生成する"""
    bmin_x, bmin_z, bmax_x, bmax_z = board_bounds
    xs = np.linspace(bmin_x, bmax_x, HEIGHTMAP_SIZE, dtype=np.float64)
    zs = np.linspace(bmin_z, bmax_z, HEIGHTMAP_SIZE, dtype=np.float64)
    wx, wz = np.meshgrid(xs, zs)  # shape (256, 256): row=iz, col=ix

    lat_deg, lon_deg = proj.inverse_world_grid(wx, wz)
    h = eval_elevation_latlon_grid(board_id, lat_deg, lon_deg)

    # 浅瀬リーフ 2 段ピース: 台座ポリゴン内を低い浅瀬値 (≈0.06)、上段実島ポリゴン内を島影隆起 (≈0.65..0.82) に焼き込む
    px_step = max((bmax_x - bmin_x) / HEIGHTMAP_SIZE, (bmax_z - bmin_z) / HEIGHTMAP_SIZE)
    for rings in reef_world_rings.values():
        if not rings:
            continue
        ped_ring = rings[0]
        p_mnx, p_mnz, p_mxx, p_mxz = ring_bbox(ped_ring)
        pad_b = px_step * 2.5
        ix0 = max(0, int(np.searchsorted(xs, p_mnx - pad_b, side="left")))
        ix1 = min(HEIGHTMAP_SIZE, int(np.searchsorted(xs, p_mxx + pad_b, side="right")))
        iz0 = max(0, int(np.searchsorted(zs, p_mnz - pad_b, side="left")))
        iz1 = min(HEIGHTMAP_SIZE, int(np.searchsorted(zs, p_mxz + pad_b, side="right")))
        if ix0 >= ix1 or iz0 >= iz1:
            continue
        sub_x = wx[iz0:iz1, ix0:ix1]
        sub_z = wz[iz0:iz1, ix0:ix1]
        sd_ped = _grid_signed_dist_to_ring(sub_x, sub_z, ped_ring)
        # 台座ポリゴン内は浅瀬値 0.06 へ滑らかにブレンド
        ped_mask = np.clip((sd_ped + px_step * 0.8) / (px_step * 1.6), 0.0, 1.0)
        sub_h = h[iz0:iz1, ix0:ix1]
        sub_h = sub_h * (1.0 - ped_mask) + 0.06 * ped_mask

        # 上段の実島ポリゴン群（Rings 1..）内を 0.65..0.82 の島影隆起へ
        for isl_ring in rings[1:]:
            sd_isl = _grid_signed_dist_to_ring(sub_x, sub_z, isl_ring)
            isl_mask = np.clip((sd_isl + px_step * 0.5) / (px_step * 1.2), 0.0, 1.0)
            max_sd = max(float(np.max(sd_isl)), 1e-4)
            dome_h = 0.65 + 0.17 * np.clip(sd_isl / max_sd, 0.0, 1.0)
            sub_h = np.maximum(sub_h, dome_h * isl_mask)
        h[iz0:iz1, ix0:ix1] = sub_h

    # 真鍮インセット枠内に見栄えの良い島・山岳レリーフを焼き込む
    for x0, z0, x1, z1 in inset_boxes.values():
        cx = 0.5 * (x0 + x1)
        cz = 0.5 * (z0 + z1)
        hw = 0.5 * (x1 - x0)
        hh = 0.5 * (z1 - z0)
        in_box = (wx >= x0) & (wx <= x1) & (wz >= z0) & (wz <= z1)
        if np.any(in_box):
            u = (wx - cx) / max(hw, 1e-4)
            v = (wz - cz) / max(hh, 1e-4)
            dome = 0.16 + 0.54 * np.exp(-(u * u + v * v) / 0.34)
            h = np.where(in_box, dome, h)

    # 2 刻みの滑らかな量子化（視覚的な段差ゼロ＆gzip 圧縮率を大幅改善）
    arr_u8 = np.clip(np.round(h * 255.0 / 2.0) * 2.0, 0, 255).astype(np.uint8)
    return arr_u8.tobytes()


# ---------------- ジオメトリ抽出ヘルパー ----------------

def extract_geojson_polygons(feature: Dict[str, object]) -> List[Tuple[List[Point], List[List[Point]]]]:
    """
    GeoJSON Feature から [(outer_ring_lonlat, [hole_ring_lonlat, ...]), ...] を抽出する。
    """
    geom = feature.get("geometry")
    if not geom:
        return []
    gtype = geom["type"]
    coords = geom["coordinates"]
    raw_polys = [coords] if gtype == "Polygon" else (coords if gtype == "MultiPolygon" else [])
    out: List[Tuple[List[Point], List[List[Point]]]] = []
    for poly in raw_polys:
        if not poly or len(poly[0]) < 3:
            continue
        outer = [(float(p[0]), float(p[1])) for p in poly[0]]
        holes = [[(float(p[0]), float(p[1])) for p in h] for h in poly[1:] if len(h) >= 3]
        out.append((outer, holes))
    return out


def ring_lonlat_centroid(ring: Sequence[Point]) -> Point:
    sx = sum(p[0] for p in ring) / len(ring)
    sy = sum(p[1] for p in ring) / len(ring)
    return (sx, sy)


def filter_polys_by_geo_bbox(
    polys: List[Tuple[List[Point], List[List[Point]]]],
    bbox: Optional[Tuple[float, float, float, float]],
) -> List[Tuple[List[Point], List[List[Point]]]]:
    """海外飛地フィルタ：重心が指定 (lon_min, lat_min, lon_max, lat_max) 内のポリゴンのみ残す"""
    if bbox is None:
        return polys
    lon0, lat0, lon1, lat1 = bbox
    kept = []
    for outer, holes in polys:
        cx, cy = ring_lonlat_centroid(outer)
        if lon0 <= cx <= lon1 and lat0 <= cy <= lat1:
            kept.append((outer, holes))
    return kept if kept else polys[:1]


# ---------------- コンパスローズ配置 ----------------

def find_compass_position(
    hint: Point,
    all_rings: Sequence[Sequence[Point]],
    inset_boxes: Dict[str, Tuple[float, float, float, float]],
    inset_records: Sequence[Tuple[float, float, float, float, float, float]],
    bounds: Tuple[float, float, float, float],
) -> Point:
    """陸地・インセット枠（半径 1.15 以上確保）・リーダーラインと重ならない海域にコンパスローズ中心を選定する"""
    min_x, min_z, max_x, max_z = bounds
    best_pt = hint
    best_score = -1e9
    r_bboxes = [ring_bbox(r) for r in all_rings]
    leader_segs = [
        (inset_anchor_point((x0, z0, x1, z1), (px, pz)), (px, pz))
        for (x0, z0, x1, z1, px, pz) in inset_records
        if px < 900.0 and pz < 900.0
    ]

    def clearance(px: float, pz: float) -> Tuple[float, float]:
        d_land = min_dist_point_to_rings((px, pz), all_rings, r_bboxes)
        d_box = float("inf")
        for x0, z0, x1, z1 in inset_boxes.values():
            dx = max(x0 - px, px - x1, 0.0)
            dz = max(z0 - pz, pz - z1, 0.0)
            db = math.hypot(dx, dz)
            if db < d_box:
                d_box = db
        d_line = float("inf")
        for a, b_ in leader_segs:
            _, dl = point_seg_project((px, pz), a, b_)
            if dl < d_line:
                d_line = dl
        return min(d_land, d_box), min(d_box, d_line)

    for gx in np.linspace(min_x + 1.35, max_x - 1.35, 28):
        for gz in np.linspace(min_z + 1.35, max_z - 1.35, 24):
            px, pz = float(gx), float(gz)
            clr, clr_inset = clearance(px, pz)
            # コンパスローズ半径 1.15 がインセット枠・矢印と干渉しないことを強く優先
            penalty = 0.0 if clr_inset >= 1.20 else -12.0 * (1.20 - clr_inset)
            score = min(clr, 2.2) * 3.0 + penalty - 0.16 * math.hypot(px - hint[0], pz - hint[1])
            if score > best_score:
                best_score = score
                best_pt = (round(px, 4), round(pz, 4))
    return best_pt


# ---------------- 単一州ボード構築 ＆ WBD1 パック ----------------

def build_single_board(
    board_cfg: Dict[str, object],
    board_countries: List[Dict[str, object]],
    ne50_features: List[Dict[str, object]],
    ne10_by_iso: Dict[str, List[Dict[str, object]]],
) -> Tuple[bytes, Dict[str, object], Dict[str, Dict[str, object]]]:
    """
    1 州分の WBD1 バイナリ、統計情報、および各国生成メタ（woodId, neighbors 等）を構築する。
    """
    board_id = str(board_cfg["boardId"])
    board_num = int(board_cfg["boardNum"])
    num_subcourses = int(board_cfg["numSubcourses"])
    lon0, lat0 = board_cfg["projCenter"]
    target_hx = float(board_cfg["targetHalfX"])
    target_hz = float(board_cfg["targetHalfZ"])

    proj = LAEAProjector(float(lon0), float(lat0))

    iso_to_country = {str(c["iso"]): c for c in board_countries}
    iso_to_code = {str(c["iso"]): int(c["code"]) for c in board_countries}
    normal_isos = [str(c["iso"]) for c in board_countries if int(c["pieceKind"]) == 0]
    reef_isos = [str(c["iso"]) for c in board_countries if int(c["pieceKind"]) == 1]
    inset_isos = [str(c["iso"]) for c in board_countries if int(c["pieceKind"]) == 2]

    # 1. ne_50m から各国のポリゴンを収集（CYN->CYP, SOL->SOM, ALD->FIN 統合含む）
    ne50_by_iso: Dict[str, List[Tuple[List[Point], List[List[Point]]]]] = defaultdict(list)
    all_bg_raw_polys: List[Tuple[str, List[Point]]] = []

    for feat in ne50_features:
        pr = feat["properties"]
        iso = resolve_ne_iso(pr)
        polys = extract_geojson_polygons(feat)
        if not polys:
            continue
        if iso in iso_to_country:
            if board_id == "europe" and iso == "RUS":
                # ロシア本土ポリゴンはユーラシア全域に跨がり重心が東経94°にあるため、
                # BBox が欧州経度帯 [19°, 75°] と交差するポリゴン（本土・カリーニングラード等）を保持し、
                # 投影後に欧州盤面右端で綺麗にクリップする。
                kept = []
                for outer, holes in polys:
                    lons = [p[0] for p in outer]
                    lats = [p[1] for p in outer]
                    if max(lons) >= 19.0 and min(lons) <= 75.0 and max(lats) >= 41.0 and min(lats) <= 72.0:
                        kept.append((outer, holes))
                ne50_by_iso[iso].extend(kept if kept else polys[:1])
            else:
                geo_filter = master.COUNTRY_GEO_FILTERS.get(iso)
                kept = filter_polys_by_geo_bbox(polys, geo_filter)
                ne50_by_iso[iso].extend(kept)
                # フィルタで除外された海外領土（仏領ギアナ等）は別州のガイド大陸になり得る
                if geo_filter is not None:
                    lon_a, lat_a, lon_b, lat_b = geo_filter
                    for outer, _ in polys:
                        cx, cy = ring_lonlat_centroid(outer)
                        if not (lon_a <= cx <= lon_b and lat_a <= cy <= lat_b):
                            all_bg_raw_polys.append((iso + "_OVS", outer))
        else:
            # プレイ対象外の国・地域は外周ガイド彫刻大陸候補へ
            for outer, _ in polys:
                all_bg_raw_polys.append((iso or "BG", outer))

    # 2. 通常ピース（piece_kind == 0）の生 LAEA 座標を投影し、ボード等方スケールを決定
    raw_normal_rings: Dict[str, List[List[Point]]] = {}
    for iso in normal_isos:
        polys = ne50_by_iso.get(iso, [])
        if not polys:
            raise RuntimeError(f"ne_50m にポリゴンが見つかりません: board={board_id}, iso={iso}")
        rings_raw: List[List[Point]] = []
        for outer, _ in polys:
            r = [proj.project_raw(lon, lat) for lon, lat in outer]
            r = clean_ring(r, eps=1e-6)
            if len(r) >= 3 and abs(ring_signed_area(r)) > 1e-9:
                if ring_signed_area(r) > 0.0:
                    r.reverse()
                rings_raw.append(r)
        if not rings_raw:
            raise RuntimeError(f"投影後に有効リングがありません: board={board_id}, iso={iso}")
        raw_normal_rings[iso] = rings_raw

    # スケール算出（ヨーロッパのロシアは東端クリップ基準とするためロシア以外を基準にフレーミング）
    scale_isos = [i for i in normal_isos if not (board_id == "europe" and i == "RUS")]
    s_xs = [p[0] for i in scale_isos for r in raw_normal_rings[i] for p in r]
    s_zs = [p[1] for i in scale_isos for r in raw_normal_rings[i] for p in r]

    # リーフ台座国のアンカーもフレーミング範囲に含める（オセアニアでポリネシアまで収める）
    for iso in reef_isos:
        lon, lat = master.REEF_ANCHOR_LONLAT[iso]
        rx, rz = proj.project_raw(lon, lat)
        s_xs.append(rx)
        s_zs.append(rz)

    min_rx, max_rx = min(s_xs), max(s_xs)
    min_rz, max_rz = min(s_zs), max(s_zs)

    if board_id == "europe":
        # 東側に欧州ロシア用の空間、西側に 6 インセット縦ギャラリー用の海余白を確保
        span_x = max_rx - min_rx
        max_rx += span_x * 0.28
        min_rx -= span_x * 0.14
    elif board_id == "north_america":
        # 東カリブ 7 インセット用の大西洋余白を右下に確保
        max_rx += (max_rx - min_rx) * 0.14
    elif board_id == "oceania":
        # 太平洋島嶼が枠端に寄りすぎないよう余白確保
        pad_x = (max_rx - min_rx) * 0.05
        pad_z = (max_rz - min_rz) * 0.05
        min_rx -= pad_x
        max_rx += pad_x
        min_rz -= pad_z
        max_rz += pad_z

    proj.cx = 0.5 * (min_rx + max_rx)
    proj.cy = 0.5 * (min_rz + max_rz)
    half_x = max(0.5 * (max_rx - min_rx), 1e-6)
    half_z = max(0.5 * (max_rz - min_rz), 1e-6)
    proj.scale = min(target_hx / half_x, target_hz / half_z)

    # 3. 通常ピースをワールド座標へ変換（統合・クリップ・ゴミ島除外）
    # ボードの主要クリップ枠（ロシア東端など）
    world_clip_box = (-target_hx - 0.15, -target_hz - 0.15, target_hx + 0.15, target_hz + 0.15)
    min_island_area_w = 0.015 if board_id != "europe" else 0.010

    normal_world_rings: Dict[str, List[List[Point]]] = {}
    for iso in normal_isos:
        w_rings: List[List[Point]] = []
        for r_raw in raw_normal_rings[iso]:
            rw = [
                quantize_pt(((x - proj.cx) * proj.scale, (z - proj.cy) * proj.scale), 4)
                for (x, z) in r_raw
            ]
            if board_id == "europe" and iso == "RUS":
                rw = clip_ring_rect(rw, *world_clip_box)
                sub_loops = split_self_touching_ring(rw)
                for sl in sub_loops:
                    if ring_signed_area(sl) > 0.0:
                        sl.reverse()
                    w_rings.append(sl)
            else:
                rw = clean_ring(rw, eps=1e-4)
                if len(rw) >= 3 and abs(ring_signed_area(rw)) > 1e-5:
                    if ring_signed_area(rw) > 0.0:
                        rw.reverse()
                    w_rings.append(rw)

        # キプロス（CYP+CYN）、ソマリア（SOM+SOL）など統合対象は共有辺相殺で一体化
        if iso in ("CYP", "SOM") and len(w_rings) >= 2:
            w_rings = dissolve_adjacent_rings(w_rings, snap_eps=0.018)

        w_rings.sort(key=lambda r: abs(ring_signed_area(r)), reverse=True)
        # 最大リングは必ず保持、小島は一定面積以上（最大 12 島まで）に絞り軽量化
        kept: List[List[Point]] = []
        for idx, r in enumerate(w_rings):
            if idx == 0 or (abs(ring_signed_area(r)) >= min_island_area_w and len(kept) < 10):
                kept.append(r)
        normal_world_rings[iso] = kept

    # 4. 陸地ピース間のトポロジー溶接 ＆ 共有アーク単位の簡略化
    # Natural Earth 50m は国境頂点が元から高精度で一致しているため、微小スナップで狭い半島潰れを防ぐ
    weld_board_topology(normal_world_rings, snap_eps=0.0015, tjunc_eps=0.0025)
    simplify_shared_arcs(
        normal_world_rings,
        eps_shared=float(board_cfg["simplifyShared"]),
        eps_coast=float(board_cfg["simplifyCoast"]),
    )

    # 念のため全通常リングの非自己交差・面積保証
    for iso in normal_isos:
        fixed: List[List[Point]] = []
        for r in normal_world_rings[iso]:
            r = clean_ring(r, eps=1e-4)
            if len(r) < 3 or abs(ring_signed_area(r)) < 1e-5:
                continue
            if ring_signed_area(r) > 0.0:
                r.reverse()
            if ring_has_self_intersection(r):
                r = simplify_single_ring_safe(r, 0.0)
            fixed.append(r)
        if not fixed:
            raise RuntimeError(f"簡略化後にリングが空になりました: board={board_id}, iso={iso}")
        normal_world_rings[iso] = fixed

    # 5. 盤面暫定バウンディングボックス
    all_ml_rings = [r for iso in normal_isos for r in normal_world_rings[iso]]
    ml_xs = [p[0] for r in all_ml_rings for p in r]
    ml_zs = [p[1] for r in all_ml_rings for p in r]
    tentative_bounds = (
        min(min(ml_xs), -target_hx),
        min(min(ml_zs), -target_hz),
        max(max(ml_xs), target_hx),
        max(max(ml_zs), target_hz),
    )

    # 6. 浅瀬リーフ台座つき島ピース（piece_kind = 1）の 2 段ジオメトリ生成と反発配置
    reef_world_rings = build_and_layout_reef_pieces(
        board_id, reef_isos, proj, ne10_by_iso, ne50_by_iso, all_ml_rings, tentative_bounds
    )

    # 7. 真鍮拡大インセット（piece_kind = 2）の非交差・非貫通最適枠配置と 10m 実形状拡大配置
    # 外周ガイド大陸との非重複を事前検証するため、盤面周辺に映るガイド大陸ポリゴンをプレビュー投影
    bg_preview_rings: List[List[Point]] = []
    preview_box = (
        tentative_bounds[0] - 2.0,
        tentative_bounds[1] - 2.0,
        tentative_bounds[2] + 3.0,
        tentative_bounds[3] + 2.0,
    )
    for _, outer_lonlat in all_bg_raw_polys:
        c_lon, c_lat = ring_lonlat_centroid(outer_lonlat)
        cos_ang = (
            math.sin(proj.lat0) * math.sin(math.radians(c_lat))
            + math.cos(proj.lat0) * math.cos(math.radians(c_lat)) * math.cos(math.radians(c_lon - proj.lon0_deg))
        )
        if cos_ang < -0.25:
            continue
        rw = [proj.to_world(lon, lat) for lon, lat in outer_lonlat]
        xs_bg = [p[0] for p in rw]
        zs_bg = [p[1] for p in rw]
        if max(xs_bg) < preview_box[0] or min(xs_bg) > preview_box[2] or max(zs_bg) < preview_box[1] or min(zs_bg) > preview_box[3]:
            continue
        clipped = clip_ring_rect(rw, *preview_box)
        if len(clipped) >= 3 and abs(ring_signed_area(clipped)) >= 0.04:
            bg_preview_rings.append(clipped)

    all_reef_pedestals = [rs[0] for rs in reef_world_rings.values() if rs]
    inset_pins: Dict[str, Point] = {}
    for iso in inset_isos:
        pin_lon, pin_lat = master.INSET_PIN_LONLAT[iso]
        px, pz = proj.to_world(pin_lon, pin_lat)
        inset_pins[iso] = (round(px, 4), round(pz, 4))

    inset_boxes = choose_inset_boxes(
        board_id,
        inset_isos,
        inset_pins,
        all_ml_rings,
        all_reef_pedestals,
        bg_preview_rings,
        tentative_bounds,
    )
    inset_world_rings: Dict[str, List[List[Point]]] = {}
    inset_records: List[Tuple[float, float, float, float, float, float]] = []

    for iso in inset_isos:
        box = inset_boxes[iso]
        bmin_x, bmin_z, bmax_x, bmax_z = box
        # 本土実位置ピン
        pin_x, pin_z = inset_pins[iso]
        inset_records.append((bmin_x, bmin_z, bmax_x, bmax_z, pin_x, pin_z))

        # 10m 高精細ポリゴンを取得して枠内に等方拡大配置
        feats10 = ne10_by_iso.get(iso, [])
        polys10: List[List[Point]] = []
        for f10 in feats10:
            for outer, _ in extract_geojson_polygons(f10):
                r_raw = [proj.project_raw(lon, lat) for lon, lat in outer]
                r_raw = clean_ring(r_raw, eps=1e-9)
                if len(r_raw) >= 3 and abs(ring_signed_area(r_raw)) > 1e-13:
                    if ring_signed_area(r_raw) > 0.0:
                        r_raw.reverse()
                    polys10.append(r_raw)
        if not polys10:
            # 万一 10m にない場合は 50m フォールバック
            for outer, _ in ne50_by_iso.get(iso, []):
                r_raw = [proj.project_raw(lon, lat) for lon, lat in outer]
                if len(r_raw) >= 3:
                    if ring_signed_area(r_raw) > 0.0:
                        r_raw.reverse()
                    polys10.append(r_raw)
        polys10.sort(key=lambda r: abs(ring_signed_area(r)), reverse=True)
        # 最大 2 島（マルタ・セントクリストファー・アンティグア等）に絞って枠内を見やすく
        major_area = abs(ring_signed_area(polys10[0]))
        kept10 = [polys10[0]]
        for r in polys10[1:3]:
            if abs(ring_signed_area(r)) >= major_area * 0.14:
                kept10.append(r)

        ixs = [p[0] for r in kept10 for p in r]
        izs = [p[1] for r in kept10 for p in r]
        iw = max(max(ixs) - min(ixs), 1e-7)
        ih = max(max(izs) - min(izs), 1e-7)
        icx = 0.5 * (min(ixs) + max(ixs))
        icz = 0.5 * (min(izs) + max(izs))

        pad = 0.18
        inner_w = (bmax_x - bmin_x) - 2.0 * pad
        inner_h = (bmax_z - bmin_z) - 2.0 * pad
        iscale = min(inner_w / iw, inner_h / ih)
        bcx = 0.5 * (bmin_x + bmax_x)
        bcz = 0.5 * (bmin_z + bmax_z)

        fitted: List[List[Point]] = []
        for r in kept10:
            rf = [
                quantize_pt((bcx + (x - icx) * iscale, bcz + (z - icz) * iscale), 4)
                for (x, z) in r
            ]
            rf = simplify_single_ring_safe(rf, eps=0.014)
            if len(rf) >= 3 and abs(ring_signed_area(rf)) > 1e-4:
                fitted.append(rf)
        if not fitted:
            # 退化時の安全フォールバック（八角形メダル）
            fitted = [make_reef_ring(bcx, bcz, inner_w * 0.42, inner_h * 0.42, 0.0, n_verts=12)]
        inset_world_rings[iso] = fitted

    # 全ピースのリング辞書統合
    piece_world_rings: Dict[str, List[List[Point]]] = {}
    piece_world_rings.update(normal_world_rings)
    piece_world_rings.update(reef_world_rings)
    piece_world_rings.update(inset_world_rings)

    # 8. 確定盤面バウンディングボックス
    all_px = [p[0] for rs in piece_world_rings.values() for r in rs for p in r]
    all_pz = [p[1] for rs in piece_world_rings.values() for r in rs for p in r]
    for x0, z0, x1, z1, _, _ in inset_records:
        all_px.extend((x0, x1))
        all_pz.extend((z0, z1))
    board_min_x = round(min(all_px) - 0.45, 4)
    board_min_z = round(min(all_pz) - 0.45, 4)
    board_max_x = round(max(all_px) + 0.45, 4)
    board_max_z = round(max(all_pz) + 0.45, 4)
    board_bounds = (board_min_x, board_min_z, board_max_x, board_max_z)

    # JFA SDF 正方形領域（全陸地＋余裕を包括）
    sdf_cx = 0.5 * (board_min_x + board_max_x)
    sdf_cz = 0.5 * (board_min_z + board_max_z)
    sdf_span = round(max(board_max_x - board_min_x, board_max_z - board_min_z) + 4.4, 4)
    sdf_min_x = round(sdf_cx - sdf_span * 0.5, 4)
    sdf_min_z = round(sdf_cz - sdf_span * 0.5, 4)

    # 9. 外周ガイド彫刻大陸（bg_*）の生成
    bg_clip = (board_min_x + 0.05, board_min_z + 0.05, board_max_x - 0.05, board_max_z - 0.05)
    bg_rings_list: List[List[Point]] = []
    bg_eps = float(board_cfg["bgSimplify"])

    for bg_tag, outer_lonlat in all_bg_raw_polys:
        # 投影中心の反対側半球（> 115° 離反）は除外して LAEA 裏返り歪みを防止
        c_lon, c_lat = ring_lonlat_centroid(outer_lonlat)
        cos_ang = (
            math.sin(proj.lat0) * math.sin(math.radians(c_lat))
            + math.cos(proj.lat0) * math.cos(math.radians(c_lat)) * math.cos(math.radians(c_lon - proj.lon0_deg))
        )
        if cos_ang < -0.25:
            continue
        rw = [proj.to_world(lon, lat) for lon, lat in outer_lonlat]
        xs_bg = [p[0] for p in rw]
        zs_bg = [p[1] for p in rw]
        if max(xs_bg) < bg_clip[0] or min(xs_bg) > bg_clip[2] or max(zs_bg) < bg_clip[1] or min(zs_bg) > bg_clip[3]:
            continue
        clipped = clip_ring_rect(rw, *bg_clip)
        if len(clipped) < 3:
            continue
        for sl in split_self_touching_ring(clipped):
            if abs(ring_signed_area(sl)) < 0.04:
                continue
            sl = simplify_single_ring_safe(sl, eps=bg_eps)
            if len(sl) < 3 or abs(ring_signed_area(sl)) < 0.04:
                continue
            if ring_has_self_intersection(sl):
                continue
            # インセット枠・リーフ台座と重なる小片ガイド陸地は除外
            s_xs = [p[0] for p in sl]
            s_zs = [p[1] for p in sl]
            s_cx, s_cz = 0.5 * (min(s_xs) + max(s_xs)), 0.5 * (min(s_zs) + max(s_zs))
            hit_inset = any(
                (x0 - 0.12 <= s_cx <= x1 + 0.12 and z0 - 0.12 <= s_cz <= z1 + 0.12)
                for (x0, z0, x1, z1, _, _) in inset_records
            )
            hit_reef = any(
                (rb[0] - 0.22 <= s_cx <= rb[2] + 0.22 and rb[1] - 0.22 <= s_cz <= rb[3] + 0.22)
                for rb in (ring_bbox(rs[0]) for rs in reef_world_rings.values() if rs)
            )
            if hit_inset or hit_reef:
                continue
            if ring_signed_area(sl) > 0.0:
                sl.reverse()
            bg_rings_list.append(sl)

    # ガイド大陸の頂点・三角形・リング配列を構築
    bg_vert_map: Dict[Point, int] = {}
    bg_vert_x: List[float] = []
    bg_vert_z: List[float] = []
    bg_coords: List[Point] = []
    bg_tri_indices: List[int] = []
    bg_ring_start: List[int] = []
    bg_ring_len: List[int] = []
    bg_ring_verts: List[int] = []

    for sl in bg_rings_list:
        v_ids: List[int] = []
        for pt in sl:
            vid = bg_vert_map.get(pt)
            if vid is None:
                vid = len(bg_vert_x)
                bg_vert_map[pt] = vid
                bg_vert_x.append(pt[0])
                bg_vert_z.append(pt[1])
                bg_coords.append(pt)
            v_ids.append(vid)
        tris = ear_clip_triangulate(v_ids, bg_coords)
        valid_tris = [t for t in tris if tri_det2d(bg_coords[t[0]], bg_coords[t[1]], bg_coords[t[2]]) < -1e-10]
        if not valid_tris:
            continue
        bg_ring_start.append(len(bg_ring_verts))
        bg_ring_len.append(len(v_ids))
        bg_ring_verts.extend(v_ids)
        for i0, i1, i2 in valid_tris:
            bg_tri_indices.extend((i0, i1, i2))

    # 10. 隣接グラフ構築 ＆ 5 樹種 DSATUR 彩色
    edge_owners_code: Dict[Tuple[Point, Point], Set[int]] = defaultdict(set)
    for iso in normal_isos:
        code = iso_to_code[iso]
        for ring in piece_world_rings[iso]:
            n = len(ring)
            for i in range(n):
                u, v = ring[i], ring[(i + 1) % n]
                ek = (u, v) if u < v else (v, u)
                edge_owners_code[ek].add(code)

    all_codes = [int(c["code"]) for c in board_countries]
    full_adj: Dict[int, Set[int]] = {c: set() for c in all_codes}
    for owners in edge_owners_code.values():
        if len(owners) >= 2:
            ol = sorted(owners)
            for i in range(len(ol)):
                for j in range(i + 1, len(ol)):
                    full_adj[ol[i]].add(ol[j])
                    full_adj[ol[j]].add(ol[i])

    for iso_a, iso_b in master.BOARD_EXTRA_NEIGHBORS.get(board_id, []):
        if iso_a in iso_to_code and iso_b in iso_to_code:
            ca, cb = iso_to_code[iso_a], iso_to_code[iso_b]
            full_adj[ca].add(cb)
            full_adj[cb].add(ca)

    wood_colors = color_wood_5_balanced(all_codes, full_adj)

    # 海岸線頂点 vs 内陸共有国境頂点（海岸線標高減衰用）
    coast_verts: Set[Point] = set()
    shared_verts: Set[Point] = set()
    for (u, v), owners in edge_owners_code.items():
        if len(owners) == 1:
            coast_verts.add(u)
            coast_verts.add(v)
        else:
            shared_verts.add(u)
            shared_verts.add(v)

    # 11. ハイトマップ生成（256x256 R8）
    heightmap_r8 = build_board_heightmap_r8(board_id, proj, board_bounds, reef_world_rings, inset_boxes)

    # 12. 共有頂点テーブル ＆ 三角形分割（ZAF の LSO 穴ブリッジ含む）
    vert_map: Dict[Point, int] = {}
    vert_x: List[float] = []
    vert_z: List[float] = []
    vert_h: List[float] = []
    coords_list: List[Point] = []

    def sample_vert_elevation(pt: Point, piece_kind: int) -> float:
        if piece_kind == 1:
            return 0.06  # リーフ外縁
        if piece_kind == 2:
            return 0.28  # インセット内拡大ピース
        lat_a, lon_a = proj.inverse_world_grid(np.array([pt[0]]), np.array([pt[1]]))
        h = float(eval_elevation_latlon_grid(board_id, lat_a, lon_a)[0])
        is_pure_coast = (pt in coast_verts) and (pt not in shared_verts)
        if is_pure_coast:
            h *= 0.35
        return round(max(0.02, min(1.0, h)), 4)

    def get_vert_id(pt: Point, piece_kind: int, override_h: Optional[float] = None) -> int:
        if piece_kind == 0:
            vid = vert_map.get(pt)
            if vid is not None:
                return vid
            vid = len(vert_x)
            vert_map[pt] = vid
        else:
            vid = len(vert_x)
        vert_x.append(pt[0])
        vert_z.append(pt[1])
        h = override_h if override_h is not None else sample_vert_elevation(pt, piece_kind)
        vert_h.append(round(max(0.0, min(1.0, h)), 4))
        coords_list.append(pt)
        return vid

    tri_indices: List[int] = []
    ring_start: List[int] = []
    ring_len: List[int] = []
    ring_verts: List[int] = []

    # 全ピースの BBox と中央値スパン（tray_scale 用）
    piece_bboxes: Dict[str, Tuple[float, float, float, float]] = {}
    piece_spans: Dict[str, float] = {}
    for c in board_countries:
        iso = str(c["iso"])
        xs = [p[0] for r in piece_world_rings[iso] for p in r]
        zs = [p[1] for r in piece_world_rings[iso] for p in r]
        mnx, mxx = min(xs), max(xs)
        mnz, mxz = min(zs), max(zs)
        piece_bboxes[iso] = (mnx, mnz, mxx, mxz)
        piece_spans[iso] = max(mxx - mnx, mxz - mnz)

    sorted_spans = sorted(piece_spans.values())
    ref_span = max(sorted_spans[len(sorted_spans) // 2], 1e-4)

    # ZAF 用の LSO 穴リング（アフリカボードのみ）
    lso_hole_ring: Optional[List[Point]] = None
    if board_id == "africa" and "LSO" in piece_world_rings and "ZAF" in piece_world_rings:
        lso_outer = piece_world_rings["LSO"][0]
        # LSO の全頂点が ZAF 最大リング内にあるか確認
        zaf_outer = piece_world_rings["ZAF"][0]
        if all(point_in_ring(p[0], p[1], zaf_outer) for p in lso_outer):
            lso_hole_ring = list(reversed(lso_outer))  # 穴は外周と逆巻き

    pieces_table: List[Tuple] = []
    country_gen_meta: Dict[str, Dict[str, object]] = {}

    for c in board_countries:
        iso = str(c["iso"])
        code = int(c["code"])
        piece_kind = int(c["pieceKind"])
        rings = piece_world_rings[iso]

        r_first = len(ring_start)
        t_start = len(tri_indices)
        total_area = 0.0
        tri_cnt = 0

        if piece_kind == 1:
            # 浅瀬リーフ 2 段立体ピース（厳密契約）:
            # - グループ A（下段ラグーン包絡台座・Ring 0）: 全頂点 vert_relief_h = 0.0（< 0.25）
            # - グループ B（上段木目実島・環礁・Rings 1..）: 全頂点 vert_relief_h = 0.85（>= 0.5）
            # 両グループの頂点インデックスは完全分離（非共有）
            if len(rings) < 2:
                raise RuntimeError(f"piece_kind=1 に上段島リングがありません: board={board_id}, iso={iso}")

            # グループ A: Ring 0（下段ラグーン台座）
            ped_ring = rings[0]
            sa_ped = ring_signed_area(ped_ring)
            if sa_ped > 0.0:
                ped_ring = list(reversed(ped_ring))
                sa_ped = -sa_ped
            if ring_has_self_intersection(ped_ring):
                raise RuntimeError(f"リーフ台座に自己交差を検出: board={board_id}, iso={iso}")
            total_area = abs(sa_ped)

            ped_v_ids = [get_vert_id(pt, piece_kind=1, override_h=0.0) for pt in ped_ring]
            ring_start.append(len(ring_verts))
            ring_len.append(len(ped_v_ids))
            ring_verts.extend(ped_v_ids)

            ped_tris = ear_clip_triangulate(ped_v_ids, coords_list)
            for i0, i1, i2 in ped_tris:
                det = tri_det2d(coords_list[i0], coords_list[i1], coords_list[i2])
                if det >= -1e-10:
                    raise RuntimeError(f"リーフ台座に非正法線/退化三角形: board={board_id}, iso={iso}, det={det}")
                tri_indices.extend((i0, i1, i2))
                tri_cnt += 1

            # グループ B: Rings 1..（上段木目実島・環礁群）
            for u_idx, isl_ring in enumerate(rings[1:], start=1):
                sa_isl = ring_signed_area(isl_ring)
                if sa_isl > 0.0:
                    isl_ring = list(reversed(isl_ring))
                    sa_isl = -sa_isl
                if ring_has_self_intersection(isl_ring):
                    raise RuntimeError(f"リーフ上段島#{u_idx}に自己交差を検出: board={board_id}, iso={iso}")

                isl_v_ids = [get_vert_id(pt, piece_kind=1, override_h=0.85) for pt in isl_ring]
                ring_start.append(len(ring_verts))
                ring_len.append(len(isl_v_ids))
                ring_verts.extend(isl_v_ids)

                isl_tris = ear_clip_triangulate(isl_v_ids, coords_list)
                for i0, i1, i2 in isl_tris:
                    det = tri_det2d(coords_list[i0], coords_list[i1], coords_list[i2])
                    if det >= -1e-10:
                        raise RuntimeError(f"リーフ上段島#{u_idx}に非正法線/退化三角形: board={board_id}, iso={iso}, det={det}")
                    tri_indices.extend((i0, i1, i2))
                    tri_cnt += 1

            cx, cz, _ = pole_of_inaccessibility(ped_ring, precision=2e-3)
            cx = round(cx, 4)
            cz = round(cz, 4)
        else:
            holes_for_label: List[List[Point]] = []
            for r_idx_local, ring in enumerate(rings):
                sa = ring_signed_area(ring)
                if sa > 0.0:
                    ring = list(reversed(ring))
                    sa = -sa
                if ring_has_self_intersection(ring):
                    raise RuntimeError(f"自己交差リングを検出: board={board_id}, iso={iso}")

                v_ids = [get_vert_id(pt, piece_kind) for pt in ring]
                ring_start.append(len(ring_verts))
                ring_len.append(len(v_ids))
                ring_verts.extend(v_ids)

                if board_id == "africa" and iso == "ZAF" and r_idx_local == 0 and lso_hole_ring is not None:
                    hole_v_ids = [get_vert_id(pt, piece_kind=0) for pt in lso_hole_ring]
                    bridged = bridge_hole_into_outer(v_ids, hole_v_ids, coords_list)
                    tris = ear_clip_triangulate(bridged, coords_list)
                    total_area += abs(sa) - abs(ring_signed_area(lso_hole_ring))
                    holes_for_label.append(piece_world_rings["LSO"][0])
                else:
                    tris = ear_clip_triangulate(v_ids, coords_list)
                    total_area += abs(sa)

                for i0, i1, i2 in tris:
                    det = tri_det2d(coords_list[i0], coords_list[i1], coords_list[i2])
                    if det >= -1e-10:
                        raise RuntimeError(f"非正法線または退化三角形: board={board_id}, iso={iso}, det={det}")
                    tri_indices.extend((i0, i1, i2))
                    tri_cnt += 1

            cx, cz, _ = pole_of_inaccessibility(rings[0], holes=holes_for_label, precision=2e-3)
            cx = round(cx, 4)
            cz = round(cz, 4)

        if tri_cnt < 1:
            raise RuntimeError(f"三角形数が 0 です: board={board_id}, iso={iso}")

        mnx, mnz, mxx, mxz = piece_bboxes[iso]
        span = max(piece_spans[iso], 1e-4)
        size_factor = max(0.72, min(1.15, (span / ref_span) ** 0.16))
        target_display = max(0.56, min(0.92, 0.78 * size_factor))
        tray_scale = round(target_display / span, 4)

        # 隣接 64bit ビットマスク（code = 1..64 -> bit = code - 1）
        adj_lo = 0
        adj_hi = 0
        neighbors_sorted = sorted(full_adj[code])
        for nb in neighbors_sorted:
            nb_idx = nb - 1
            if nb_idx < 32:
                adj_lo |= (1 << nb_idx)
            else:
                adj_hi |= (1 << (nb_idx - 32))

        pieces_table.append((
            int(c["regionId"]),
            int(c["subcourseId"]),
            int(wood_colors[code]),
            piece_kind,
            float(cx),
            float(cz),
            float(round(mnx, 4)),
            float(round(mnz, 4)),
            float(round(mxx, 4)),
            float(round(mxz, 4)),
            float(tray_scale),
            float(round(max(total_area, 1e-4), 4)),
            int(t_start),
            int(tri_cnt),
            int(r_first),
            int(len(rings)),
            int(adj_lo),
            int(adj_hi),
        ))

        country_gen_meta[iso] = {
            "woodId": int(wood_colors[code]),
            "neighbors": neighbors_sorted,
            "pieceKind": piece_kind,
        }

    # 13. 海面コンパスローズ中心座標
    all_land_for_compass = [r for rs in piece_world_rings.values() for r in rs] + bg_rings_list
    compass_x, compass_z = find_compass_position(
        board_cfg["compassHint"],
        all_land_for_compass,
        inset_boxes,
        inset_records,
        board_bounds,
    )

    # 14. WBD1 バイナリシリアライズ（docs/app21/world-map-plan.md セクション 3.1 厳密準拠）
    num_pieces = len(pieces_table)
    num_verts = len(vert_x)
    num_tri_indices = len(tri_indices)
    num_rings = len(ring_start)
    num_ring_verts = len(ring_verts)
    num_bg_verts = len(bg_vert_x)
    num_bg_tri_indices = len(bg_tri_indices)
    num_bg_rings = len(bg_ring_start)
    num_bg_ring_verts = len(bg_ring_verts)
    num_insets = len(inset_records)

    chunks: List[bytes] = []
    # Header: 24 words = 96 bytes
    chunks.append(struct.pack(
        "<14I9fI",
        WBD1_MAGIC,
        board_num,
        num_pieces,
        num_subcourses,
        num_verts,
        num_tri_indices,
        num_rings,
        num_ring_verts,
        num_bg_verts,
        num_bg_tri_indices,
        num_bg_rings,
        num_bg_ring_verts,
        num_insets,
        HEIGHTMAP_SIZE,
        float(board_min_x),
        float(board_min_z),
        float(board_max_x),
        float(board_max_z),
        float(sdf_min_x),
        float(sdf_min_z),
        float(sdf_span),
        float(compass_x),
        float(compass_z),
        0,  # flags
    ))

    # 1. Pieces Table (num_pieces * 72 bytes)
    for rec in pieces_table:
        chunks.append(struct.pack("<4I8f6I", *rec))

    # 2. Piece Verts
    if num_verts:
        chunks.append(struct.pack(f"<{num_verts}f", *vert_x))
        chunks.append(struct.pack(f"<{num_verts}f", *vert_z))
        chunks.append(struct.pack(f"<{num_verts}f", *vert_h))

    # 3. Piece Tri Indices
    if num_tri_indices:
        chunks.append(struct.pack(f"<{num_tri_indices}I", *tri_indices))

    # 4. Piece Rings
    if num_rings:
        chunks.append(struct.pack(f"<{num_rings}I", *ring_start))
        chunks.append(struct.pack(f"<{num_rings}I", *ring_len))
    if num_ring_verts:
        chunks.append(struct.pack(f"<{num_ring_verts}I", *ring_verts))

    # 5. Outer Guide Land
    if num_bg_verts:
        chunks.append(struct.pack(f"<{num_bg_verts}f", *bg_vert_x))
        chunks.append(struct.pack(f"<{num_bg_verts}f", *bg_vert_z))
    if num_bg_tri_indices:
        chunks.append(struct.pack(f"<{num_bg_tri_indices}I", *bg_tri_indices))
    if num_bg_rings:
        chunks.append(struct.pack(f"<{num_bg_rings}I", *bg_ring_start))
        chunks.append(struct.pack(f"<{num_bg_rings}I", *bg_ring_len))
    if num_bg_ring_verts:
        chunks.append(struct.pack(f"<{num_bg_ring_verts}I", *bg_ring_verts))

    # 6. Brass Insets (num_insets * 24 bytes)
    for ins in inset_records:
        chunks.append(struct.pack("<6f", *ins))

    # 7. Heightmap Pixels (65,536 bytes)
    chunks.append(heightmap_r8)

    raw_wbd1 = b"".join(chunks)

    expected_len = (
        96
        + num_pieces * 72
        + num_verts * 12
        + num_tri_indices * 4
        + num_rings * 8
        + num_ring_verts * 4
        + num_bg_verts * 8
        + num_bg_tri_indices * 4
        + num_bg_rings * 8
        + num_bg_ring_verts * 4
        + num_insets * 24
        + HEIGHTMAP_SIZE * HEIGHTMAP_SIZE
    )
    if len(raw_wbd1) != expected_len:
        raise RuntimeError(f"WBD1 バイト長不一致: actual={len(raw_wbd1)} != expected={expected_len}")

    # 隣接色衝突チェック
    conflicts = 0
    for code, nbs in full_adj.items():
        for nb in nbs:
            if nb > code and wood_colors[code] == wood_colors[nb]:
                conflicts += 1

    stats = {
        "boardId": board_id,
        "pieces": num_pieces,
        "verts": num_verts,
        "tris": num_tri_indices // 3,
        "rings": num_rings,
        "bgVerts": num_bg_verts,
        "bgTris": num_bg_tri_indices // 3,
        "insets": num_insets,
        "reefs": len(reef_isos),
        "rawBytes": len(raw_wbd1),
        "woodConflicts": conflicts,
        "bounds": board_bounds,
    }
    return raw_wbd1, stats, country_gen_meta


# ---------------- メインエントリ ----------------

def main() -> None:
    ne50 = ensure_ne_geojson("ne_50m_admin_0_countries.geojson")
    ne10 = ensure_ne_geojson("ne_10m_admin_0_countries.geojson")

    ne50_features = list(ne50["features"])
    ne10_by_iso: Dict[str, List[Dict[str, object]]] = defaultdict(list)
    for feat in ne10["features"]:
        iso = resolve_ne_iso(feat["properties"])
        if iso:
            ne10_by_iso[iso].append(feat)

    all_countries = master.get_countries_master()
    if len(all_countries) != 197:
        raise RuntimeError(f"国数が 197 ではありません: {len(all_countries)}")

    boards_b64: Dict[str, str] = {}
    all_country_meta: Dict[str, Dict[str, object]] = {}
    all_stats: List[Dict[str, object]] = []

    for bcfg in master.BOARDS_MASTER:
        bid = str(bcfg["boardId"])
        bc = [c for c in all_countries if c["boardId"] == bid]
        if len(bc) != int(bcfg["pieceCount"]):
            raise RuntimeError(f"{bid} のピース数不一致: {len(bc)} != {bcfg['pieceCount']}")

        raw_wbd1, stats, cmeta = build_single_board(bcfg, bc, ne50_features, ne10_by_iso)
        gz = gzip.compress(raw_wbd1, compresslevel=9, mtime=0)
        b64 = base64.b64encode(gz).decode("ascii")
        boards_b64[bid] = b64
        stats["gzBytes"] = len(gz)
        stats["b64Bytes"] = len(b64)
        all_stats.append(stats)
        all_country_meta.update(cmeta)

        print(
            f"[world-data] {bid:14s}: pieces={stats['pieces']:2d}, verts={stats['verts']:4d}, "
            f"tris={stats['tris']:4d}, bgVerts={stats['bgVerts']:4d}, insets={stats['insets']}, "
            f"reefs={stats['reefs']:2d}, raw={stats['rawBytes']:6d}B, gz={stats['gzBytes']:5d}B, "
            f"b64={stats['b64Bytes']:5d}B, woodConflicts={stats['woodConflicts']}",
            flush=True,
        )

    # 出力ディレクトリ作成
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    # 1. world_boards_b64.json 書き出し
    boards_bundle = {
        "schema_version": 1,
        "encoding": "gzip+base64",
        "boards": boards_b64,
    }
    OUT_BOARDS_B64_JSON.write_text(
        json.dumps(boards_bundle, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
        newline="\n",
    )

    # 2. world_cards.json 書き出し（docs/app21/world-map-plan.md セクション 3.3 厳密準拠）
    countries_out: List[Dict[str, object]] = []
    for c in all_countries:
        iso = str(c["iso"])
        cm = all_country_meta[iso]
        countries_out.append({
            "iso": iso,
            "boardId": c["boardId"],
            "boardNum": c["boardNum"],
            "code": c["code"],
            "subcourseId": c["subcourseId"],
            "continentName": c["continentName"],
            "regionName": c["regionName"],
            "name": c["name"],
            "shortName": c["shortName"],
            "kana": c["kana"],
            "capital": c["capital"],
            "capitalKana": c["capitalKana"],
            "capitalDiffers": c["capitalDiffers"],
            "terrainTags": c["terrainTags"],
            "featureTags": c["featureTags"],
            "reverseHint": c["reverseHint"],
            "woodId": cm["woodId"],
            "pieceKind": cm["pieceKind"],
            "neighbors": cm["neighbors"],
        })

    boards_meta_out = [
        {
            "boardId": b["boardId"],
            "boardNum": b["boardNum"],
            "name": b["name"],
            "shortName": b["shortName"],
            "pieceCount": b["pieceCount"],
        }
        for b in master.BOARDS_MASTER
    ]

    world_cards_obj = {
        "schema_version": 1,
        "boards": boards_meta_out,
        "courses": master.COURSES_MASTER,
        "countries": countries_out,
    }
    OUT_WORLD_CARDS_JSON.write_text(
        json.dumps(world_cards_obj, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )

    b64_size = OUT_BOARDS_B64_JSON.stat().st_size
    cards_size = OUT_WORLD_CARDS_JSON.stat().st_size
    print(
        f"[world-data] DONE: countries={len(countries_out)}, "
        f"world_boards_b64.json={b64_size:,} bytes ({b64_size / 1024:.1f} KB), "
        f"world_cards.json={cards_size:,} bytes ({cards_size / 1024:.1f} KB)"
    )


if __name__ == "__main__":
    main()
