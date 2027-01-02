#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
site-src/app21/tools/build_japan_3d_data.py

app21（木製立体 日本地図パズル＆都道府県カルテ）用の
トポロジー整合 47 都道府県 3D ジオメトリデータおよび都道府県カルテ JSON を
オフライン・決定論的・冪等に生成するスクリプト。

入力:
  - site/app12/japan-map-data.js（Natural Earth 10m Admin-1 Public Domain 由来）

出力:
  - site-src/app21/data/japan_3d_topology.json
  - site-src/app21/data/map_data_gen.blood
  - site-src/app21/data/pref_cards.json
"""

from __future__ import annotations

import heapq
import json
import math
import re
from collections import defaultdict
from pathlib import Path
from typing import Dict, List, Sequence, Set, Tuple

# ---------------- パス設定 ----------------
SCRIPT_PATH = Path(__file__).resolve()
REPO_ROOT = SCRIPT_PATH.parents[3]
INPUT_JS = REPO_ROOT / "site" / "app12" / "japan-map-data.js"
OUT_DIR = REPO_ROOT / "site-src" / "app21" / "data"
OUT_TOPOLOGY_JSON = OUT_DIR / "japan_3d_topology.json"
OUT_BLOOD_GEN = OUT_DIR / "map_data_gen.blood"
OUT_PREF_CARDS_JSON = OUT_DIR / "pref_cards.json"

# ---------------- ジオメトリ生成パラメータ ----------------
# 極微小なゴミ島（3D 面取りで破綻しやすい小片）の除外閾値（SVG px^2）
MIN_ISLAND_AREA_SVG = 1.0
# 異県間の近接頂点スナップ溶接距離（SVG px）
# app12 の 0.1px 丸め誤差を吸収しつつ、渡良瀬三県境など極短境界を潰さない精度
SNAP_EPS_SVG = 0.14
# 異県間の T-junction 頂点挿入距離（SVG px）
TJUNC_EPS_SVG = 0.22
# 共有境界・海岸線アークの Douglas-Peucker 簡略化許容誤差（SVG px）
# 0.1px 丸め由来の階段状微細ステップを除去しつつシルエットと島嶼を鮮明に保つ値
SIMPLIFY_EPS_SHARED_SVG = 0.34
SIMPLIFY_EPS_COAST_SVG = 0.44
SIMPLIFY_EPS_OKINAWA_SVG = 0.30
# アーク単位スムージング（コーナーカッティング＋Taubin 平滑化）の最大許容変位（SVG px）
SMOOTH_MAX_DISP_SHARED_SVG = 0.34
SMOOTH_MAX_DISP_COAST_SVG = 0.46
SMOOTH_MAX_DISP_OKINAWA_SVG = 0.30
SMOOTH_CLEAN_EPS_SVG = 0.07

# ワールド座標変換（本土 JIS 1..46 を [-8.0, +8.0] 内に等方配置）
MAINLAND_TARGET_HALF = 8.0
# 沖縄インセット枠 [min_x, min_z, max_x, max_z]
# 九州（長崎 max_z≈5.55, 鹿児島 min_x≈-6.48）の南西沖・東シナ海側にマージン >= 0.50 を確保
OKINAWA_INSET_BOX = (-9.55, 6.05, -7.05, 8.10)
OKINAWA_INSET_PAD = 0.16

# app12 SVG 座標 -> 概略 (lon, lat) の逆投影基準（cos(35 deg) 正距円筒投影）
INV_SVG_Y_NORTH = 12.0
INV_LAT_NORTH = 45.52
INV_PX_PER_LAT = 31.07
INV_SVG_X_EAST = 487.1
INV_LON_EAST = 145.82
INV_PX_PER_LON = INV_PX_PER_LAT * math.cos(math.radians(35.0))

# 地方定義（0..7）
REGION_NAMES = [
    "北海道",
    "東北",
    "関東",
    "中部",
    "近畿",
    "中国",
    "四国",
    "九州・沖縄",
]

# 5 樹種マスタ（0..4）
WOOD_NAMES = [
    "メープル",
    "ヒノキ",
    "チェリー",
    "ケヤキ",
    "ウォールナット",
]

# 海峡・架橋・三県境で結ばれる地理的隣接補完ペア（JIS コード昇順）
EXTRA_NEIGHBOR_PAIRS: List[Tuple[int, int]] = [
    (1, 2),    # 北海道 - 青森県（津軽海峡）
    (9, 11),   # 栃木県 - 埼玉県（渡良瀬遊水地の三県境）
    (28, 36),  # 兵庫県 - 徳島県（鳴門海峡・淡路島経由）
    (33, 37),  # 岡山県 - 香川県（瀬戸大橋・備讃瀬戸）
    (34, 38),  # 広島県 - 愛媛県（しまなみ海道・芸予諸島）
    (35, 40),  # 山口県 - 福岡県（関門海峡）
    (46, 47),  # 鹿児島県 - 沖縄県（南西諸島）
]

# ---------------- 47 都道府県カルテマスタ（小4〜中1社会 地理準拠） ----------------
# capitalDiffers: 都道府県幹名（shortName）と県庁所在地幹名が異なる 19 自治体（18道県＋東京新宿区）
PREF_CARDS_MASTER: List[Dict[str, object]] = [
    {
        "code": 1, "name": "北海道", "shortName": "北海道", "kana": "ほっかいどう",
        "regionId": 0, "courseId": 0,
        "capital": "札幌市", "capitalKana": "さっぽろし", "capitalDiffers": True,
        "terrainTags": ["石狩平野", "石狩川", "大雪山", "知床半島"],
        "featureTags": ["酪農・畑作（じゃがいも・小麦）", "水産業（さけ・ほたて）"],
        "reverseHint": "県庁：札幌市 ／ 石狩平野・酪農と畑作",
    },
    {
        "code": 2, "name": "青森県", "shortName": "青森", "kana": "あおもりけん",
        "regionId": 1, "courseId": 0,
        "capital": "青森市", "capitalKana": "あおもりし", "capitalDiffers": False,
        "terrainTags": ["津軽半島", "下北半島", "白神山地", "十和田湖"],
        "featureTags": ["りんご生産日本一", "ほたて養殖・ねぶた祭"],
        "reverseHint": "津軽半島・白神山地 ／ りんご生産日本一",
    },
    {
        "code": 3, "name": "岩手県", "shortName": "岩手", "kana": "いわてけん",
        "regionId": 1, "courseId": 0,
        "capital": "盛岡市", "capitalKana": "もりおかし", "capitalDiffers": True,
        "terrainTags": ["北上高地", "北上川", "三陸海岸（リアス海岸）"],
        "featureTags": ["平泉の文化遺産", "南部鉄器・わかめ養殖"],
        "reverseHint": "県庁：盛岡市 ／ リアス海岸・平泉の文化遺産",
    },
    {
        "code": 4, "name": "宮城県", "shortName": "宮城", "kana": "みやぎけん",
        "regionId": 1, "courseId": 0,
        "capital": "仙台市", "capitalKana": "せんだいし", "capitalDiffers": True,
        "terrainTags": ["仙台平野", "北上川", "松島"],
        "featureTags": ["東北の中心都市", "稲作・かき養殖・遠洋漁業"],
        "reverseHint": "県庁：仙台市 ／ 松島・かき養殖と稲作",
    },
    {
        "code": 5, "name": "秋田県", "shortName": "秋田", "kana": "あきたけん",
        "regionId": 1, "courseId": 0,
        "capital": "秋田市", "capitalKana": "あきたし", "capitalDiffers": False,
        "terrainTags": ["男鹿半島", "出羽山地", "八郎潟干拓地"],
        "featureTags": ["米どころ（稲作）", "天然杉の林業・伝統工芸"],
        "reverseHint": "男鹿半島・八郎潟干拓地 ／ 稲作と杉の林業",
    },
    {
        "code": 6, "name": "山形県", "shortName": "山形", "kana": "やまがたけん",
        "regionId": 1, "courseId": 0,
        "capital": "山形市", "capitalKana": "やまがたし", "capitalDiffers": False,
        "terrainTags": ["最上川", "庄内平野", "出羽三山"],
        "featureTags": ["さくらんぼ生産日本一", "庄内平野の稲作・西洋なし"],
        "reverseHint": "最上川・庄内平野 ／ さくらんぼ生産日本一",
    },
    {
        "code": 7, "name": "福島県", "shortName": "福島", "kana": "ふくしまけん",
        "regionId": 1, "courseId": 0,
        "capital": "福島市", "capitalKana": "ふくしまし", "capitalDiffers": False,
        "terrainTags": ["猪苗代湖", "阿武隈高地", "磐梯山"],
        "featureTags": ["ももの果樹栽培", "会津漆器・再生可能エネルギー"],
        "reverseHint": "猪苗代湖・阿武隈高地 ／ もも栽培・会津漆器",
    },
    {
        "code": 8, "name": "茨城県", "shortName": "茨城", "kana": "いばらきけん",
        "regionId": 2, "courseId": 1,
        "capital": "水戸市", "capitalKana": "みとし", "capitalDiffers": True,
        "terrainTags": ["霞ヶ浦", "利根川", "筑波山"],
        "featureTags": ["れんこん・メロン生産日本一", "鹿島臨海工業地域"],
        "reverseHint": "県庁：水戸市 ／ 霞ヶ浦・れんこん日本一",
    },
    {
        "code": 9, "name": "栃木県", "shortName": "栃木", "kana": "とちぎけん",
        "regionId": 2, "courseId": 1,
        "capital": "宇都宮市", "capitalKana": "うつのみやし", "capitalDiffers": True,
        "terrainTags": ["那須岳", "鬼怒川", "渡良瀬川"],
        "featureTags": ["いちご生産日本一", "日光の社寺（世界遺産）・内陸工業"],
        "reverseHint": "県庁：宇都宮市 ／ いちご日本一・日光の社寺",
    },
    {
        "code": 10, "name": "群馬県", "shortName": "群馬", "kana": "ぐんまけん",
        "regionId": 2, "courseId": 1,
        "capital": "前橋市", "capitalKana": "まえばしし", "capitalDiffers": True,
        "terrainTags": ["利根川上流", "赤城山・浅間山", "尾瀬"],
        "featureTags": ["高冷地野菜（キャベツ）", "富岡製糸場（世界遺産）・自動車工業"],
        "reverseHint": "県庁：前橋市 ／ 高原キャベツ・富岡製糸場",
    },
    {
        "code": 11, "name": "埼玉県", "shortName": "埼玉", "kana": "さいたまけん",
        "regionId": 2, "courseId": 1,
        "capital": "さいたま市", "capitalKana": "さいたまし", "capitalDiffers": True,
        "terrainTags": ["関東平野", "荒川", "秩父山地"],
        "featureTags": ["近郊農業（ねぎ・ほうれん草）", "輸送機械・ひな人形・ベッドタウン"],
        "reverseHint": "秩父山地・荒川 ／ 近郊農業とひな人形",
    },
    {
        "code": 12, "name": "千葉県", "shortName": "千葉", "kana": "ちばけん",
        "regionId": 2, "courseId": 1,
        "capital": "千葉市", "capitalKana": "ちばし", "capitalDiffers": False,
        "terrainTags": ["房総半島", "九十九里浜", "利根川下流"],
        "featureTags": ["落花生・なし生産", "京葉工業地域・成田国際空港"],
        "reverseHint": "房総半島・九十九里浜 ／ 落花生・京葉工業地域",
    },
    {
        "code": 13, "name": "東京都", "shortName": "東京", "kana": "とうきょうと",
        "regionId": 2, "courseId": 1,
        "capital": "新宿区", "capitalKana": "しんじゅくく", "capitalDiffers": True,
        "terrainTags": ["武蔵野台地", "多摩川・隅田川", "東京湾"],
        "featureTags": ["日本の首都（政治・経済の中心）", "出版印刷・情報サービス業"],
        "reverseHint": "庁舎：新宿区 ／ 武蔵野台地・日本の首都",
    },
    {
        "code": 14, "name": "神奈川県", "shortName": "神奈川", "kana": "かながわけん",
        "regionId": 2, "courseId": 1,
        "capital": "横浜市", "capitalKana": "よこはまし", "capitalDiffers": True,
        "terrainTags": ["三浦半島", "相模湾", "箱根山・丹沢山地"],
        "featureTags": ["京浜工業地帯・国際貿易港", "古都鎌倉・先端技術産業"],
        "reverseHint": "県庁：横浜市 ／ 三浦半島・京浜工業地帯",
    },
    {
        "code": 15, "name": "新潟県", "shortName": "新潟", "kana": "にいがたけん",
        "regionId": 3, "courseId": 2,
        "capital": "新潟市", "capitalKana": "にいがたし", "capitalDiffers": False,
        "terrainTags": ["越後平野", "信濃川", "佐渡島", "越後山脈"],
        "featureTags": ["米の生産日本一（コシヒカリ）", "金属洋食器（燕・三条）"],
        "reverseHint": "越後平野・信濃川・佐渡島 ／ 米の生産日本一",
    },
    {
        "code": 16, "name": "富山県", "shortName": "富山", "kana": "とやまけん",
        "regionId": 3, "courseId": 2,
        "capital": "富山市", "capitalKana": "とやまし", "capitalDiffers": False,
        "terrainTags": ["富山湾", "黒部川（扇状地）", "立山連峰"],
        "featureTags": ["水力発電・北陸工業地域", "製薬業・チューリップ球根"],
        "reverseHint": "立山連峰・黒部川の扇状地 ／ 製薬と水力発電",
    },
    {
        "code": 17, "name": "石川県", "shortName": "石川", "kana": "いしかわけん",
        "regionId": 3, "courseId": 2,
        "capital": "金沢市", "capitalKana": "かなざわし", "capitalDiffers": True,
        "terrainTags": ["能登半島", "白山", "手取川"],
        "featureTags": ["輪島塗・加賀友禅・九谷焼", "城下町文化・機械工業"],
        "reverseHint": "県庁：金沢市 ／ 能登半島・輪島塗と加賀友禅",
    },
    {
        "code": 18, "name": "福井県", "shortName": "福井", "kana": "ふくいけん",
        "regionId": 3, "courseId": 2,
        "capital": "福井市", "capitalKana": "ふくいし", "capitalDiffers": False,
        "terrainTags": ["若狭湾（リアス海岸）", "九頭竜川", "越前海岸"],
        "featureTags": ["めがね枠生産（鯖江市）", "越前和紙・繊維工業"],
        "reverseHint": "若狭湾・九頭竜川 ／ 鯖江のめがね枠と越前和紙",
    },
    {
        "code": 19, "name": "山梨県", "shortName": "山梨", "kana": "やまなしけん",
        "regionId": 3, "courseId": 2,
        "capital": "甲府市", "capitalKana": "こうふし", "capitalDiffers": True,
        "terrainTags": ["甲府盆地", "富士山", "赤石山脈"],
        "featureTags": ["ぶどう・もも生産日本一", "宝石研磨・精密機械"],
        "reverseHint": "県庁：甲府市 ／ 盆地でぶどう・もも生産日本一",
    },
    {
        "code": 20, "name": "長野県", "shortName": "長野", "kana": "ながのけん",
        "regionId": 3, "courseId": 2,
        "capital": "長野市", "capitalKana": "ながのし", "capitalDiffers": False,
        "terrainTags": ["飛騨・木曽・赤石山脈", "千曲川", "諏訪湖"],
        "featureTags": ["高冷地農業（レタス）", "精密機械・電子部品工業"],
        "reverseHint": "日本アルプス・千曲川 ／ 高原レタス・精密機械",
    },
    {
        "code": 21, "name": "岐阜県", "shortName": "岐阜", "kana": "ぎふけん",
        "regionId": 3, "courseId": 2,
        "capital": "岐阜市", "capitalKana": "ぎふし", "capitalDiffers": False,
        "terrainTags": ["飛騨山脈", "木曽三川（輪中）", "濃尾平野北部"],
        "featureTags": ["白川郷の合掌造り（世界遺産）", "美濃焼・美濃和紙・刃物"],
        "reverseHint": "木曽三川の輪中・白川郷 ／ 美濃焼と和紙",
    },
    {
        "code": 22, "name": "静岡県", "shortName": "静岡", "kana": "しずおかけん",
        "regionId": 3, "courseId": 2,
        "capital": "静岡市", "capitalKana": "しずおかし", "capitalDiffers": False,
        "terrainTags": ["富士山", "伊豆半島", "浜名湖", "天竜川"],
        "featureTags": ["茶・みかん栽培", "東海工業地域（楽器・オートバイ・製紙）"],
        "reverseHint": "富士山・伊豆半島・浜名湖 ／ 茶の栽培と楽器",
    },
    {
        "code": 23, "name": "愛知県", "shortName": "愛知", "kana": "あいちけん",
        "regionId": 3, "courseId": 2,
        "capital": "名古屋市", "capitalKana": "なごやし", "capitalDiffers": True,
        "terrainTags": ["濃尾平野", "知多半島・渥美半島", "木曽川"],
        "featureTags": ["中京工業地帯（自動車工業日本一）", "電照菊・瀬戸焼"],
        "reverseHint": "県庁：名古屋市 ／ 濃尾平野・自動車工業日本一",
    },
    {
        "code": 24, "name": "三重県", "shortName": "三重", "kana": "みえけん",
        "regionId": 4, "courseId": 3,
        "capital": "津市", "capitalKana": "つし", "capitalDiffers": True,
        "terrainTags": ["志摩半島（リアス海岸）", "紀伊山地", "伊勢湾"],
        "featureTags": ["真珠養殖", "石油化学（四日市）・伊勢神宮"],
        "reverseHint": "県庁：津市 ／ 志摩半島の真珠養殖・伊勢湾",
    },
    {
        "code": 25, "name": "滋賀県", "shortName": "滋賀", "kana": "しがけん",
        "regionId": 4, "courseId": 3,
        "capital": "大津市", "capitalKana": "おおつし", "capitalDiffers": True,
        "terrainTags": ["琵琶湖（日本最大の湖）", "比良山地", "鈴鹿山脈"],
        "featureTags": ["近畿の水がめ", "信楽焼・内陸型機械工業"],
        "reverseHint": "県庁：大津市 ／ 日本最大の湖・信楽焼",
    },
    {
        "code": 26, "name": "京都府", "shortName": "京都", "kana": "きょうとふ",
        "regionId": 4, "courseId": 3,
        "capital": "京都市", "capitalKana": "きょうとし", "capitalDiffers": False,
        "terrainTags": ["京都盆地", "天橋立", "淀川（桂川・宇治川）"],
        "featureTags": ["古都の文化財（世界遺産）", "西陣織・宇治茶・先端電子部品"],
        "reverseHint": "天橋立・宇治茶 ／ 古都の社寺と西陣織",
    },
    {
        "code": 27, "name": "大阪府", "shortName": "大阪", "kana": "おおさかふ",
        "regionId": 4, "courseId": 3,
        "capital": "大阪市", "capitalKana": "おおさかし", "capitalDiffers": False,
        "terrainTags": ["大阪平野", "淀川", "大阪湾"],
        "featureTags": ["阪神工業地帯・商業の中心", "中小工場の町（東大阪）・百舌鳥古墳群"],
        "reverseHint": "淀川下流・百舌鳥古墳群 ／ 商業と中小工場の町",
    },
    {
        "code": 28, "name": "兵庫県", "shortName": "兵庫", "kana": "ひょうごけん",
        "regionId": 4, "courseId": 3,
        "capital": "神戸市", "capitalKana": "こうべし", "capitalDiffers": True,
        "terrainTags": ["淡路島", "六甲山地", "明石海峡"],
        "featureTags": ["国際貿易港・姫路城（世界遺産）", "瀬戸内工業地域・淡路たまねぎ"],
        "reverseHint": "県庁：神戸市 ／ 淡路島・姫路城と国際貿易港",
    },
    {
        "code": 29, "name": "奈良県", "shortName": "奈良", "kana": "ならけん",
        "regionId": 4, "courseId": 3,
        "capital": "奈良市", "capitalKana": "ならし", "capitalDiffers": False,
        "terrainTags": ["奈良盆地", "紀伊山地", "吉野川"],
        "featureTags": ["法隆寺・東大寺（世界遺産）", "吉野杉の林業・かき栽培"],
        "reverseHint": "紀伊山地・吉野杉 ／ 法隆寺や大仏のある古都",
    },
    {
        "code": 30, "name": "和歌山県", "shortName": "和歌山", "kana": "わかやまけん",
        "regionId": 4, "courseId": 3,
        "capital": "和歌山市", "capitalKana": "わかやまし", "capitalDiffers": False,
        "terrainTags": ["紀伊半島南部", "紀ノ川", "潮岬"],
        "featureTags": ["みかん・うめ生産日本一", "熊野古道・高野山（世界遺産）"],
        "reverseHint": "紀伊半島南部・潮岬 ／ みかん・うめ生産日本一",
    },
    {
        "code": 31, "name": "鳥取県", "shortName": "鳥取", "kana": "とっとりけん",
        "regionId": 5, "courseId": 4,
        "capital": "鳥取市", "capitalKana": "とっとりし", "capitalDiffers": False,
        "terrainTags": ["鳥取砂丘", "大山", "中海"],
        "featureTags": ["二十世紀なし・らっきょう栽培", "日本一人口が少ない県"],
        "reverseHint": "大山・日本海の大砂丘 ／ 二十世紀なし栽培",
    },
    {
        "code": 32, "name": "島根県", "shortName": "島根", "kana": "しまねけん",
        "regionId": 5, "courseId": 4,
        "capital": "松江市", "capitalKana": "まつえし", "capitalDiffers": True,
        "terrainTags": ["宍道湖", "隠岐諸島", "中国山地"],
        "featureTags": ["石見銀山（世界遺産）", "出雲大社・しじみ漁"],
        "reverseHint": "県庁：松江市 ／ 宍道湖・隠岐諸島・石見銀山",
    },
    {
        "code": 33, "name": "岡山県", "shortName": "岡山", "kana": "おかやまけん",
        "regionId": 5, "courseId": 4,
        "capital": "岡山市", "capitalKana": "おかやまし", "capitalDiffers": False,
        "terrainTags": ["岡山平野", "児島湾干拓地", "吉備高原"],
        "featureTags": ["白桃・マスカット栽培", "瀬戸内工業地域（水島）・瀬戸大橋"],
        "reverseHint": "瀬戸大橋・児島湾干拓地 ／ 白桃と水島工業地帯",
    },
    {
        "code": 34, "name": "広島県", "shortName": "広島", "kana": "ひろしまけん",
        "regionId": 5, "courseId": 4,
        "capital": "広島市", "capitalKana": "ひろしまし", "capitalDiffers": False,
        "terrainTags": ["太田川（三角州）", "中国山地", "瀬戸内海"],
        "featureTags": ["かき養殖日本一・レモン生産", "自動車・造船業・厳島神社と原爆ドーム"],
        "reverseHint": "太田川の三角州・厳島神社 ／ かき養殖日本一",
    },
    {
        "code": 35, "name": "山口県", "shortName": "山口", "kana": "やまぐちけん",
        "regionId": 5, "courseId": 4,
        "capital": "山口市", "capitalKana": "やまぐちし", "capitalDiffers": False,
        "terrainTags": ["秋吉台（カルスト地形）", "関門海峡", "本州西端"],
        "featureTags": ["瀬戸内工業地域（化学・セメント）", "ふぐの水揚げ・萩焼"],
        "reverseHint": "秋吉台・関門海峡 ／ 本州西端・セメントとふぐ",
    },
    {
        "code": 36, "name": "徳島県", "shortName": "徳島", "kana": "とくしまけん",
        "regionId": 6, "courseId": 4,
        "capital": "徳島市", "capitalKana": "とくしまし", "capitalDiffers": False,
        "terrainTags": ["吉野川", "剣山", "鳴門海峡"],
        "featureTags": ["すだち・鳴門わかめ・にんじん", "阿波おどり・藍染め"],
        "reverseHint": "吉野川・鳴門海峡 ／ すだちと阿波おどり",
    },
    {
        "code": 37, "name": "香川県", "shortName": "香川", "kana": "かがわけん",
        "regionId": 6, "courseId": 4,
        "capital": "高松市", "capitalKana": "たかまつし", "capitalDiffers": True,
        "terrainTags": ["讃岐平野（ため池）", "小豆島", "瀬戸内海"],
        "featureTags": ["面積が日本最小の県", "讃岐うどん・オリーブ栽培"],
        "reverseHint": "県庁：高松市 ／ 面積日本最小・小豆島とため池",
    },
    {
        "code": 38, "name": "愛媛県", "shortName": "愛媛", "kana": "えひめけん",
        "regionId": 6, "courseId": 4,
        "capital": "松山市", "capitalKana": "まつやまし", "capitalDiffers": True,
        "terrainTags": ["石鎚山", "宇和海（リアス海岸）", "佐田岬半島"],
        "featureTags": ["かんきつ類・まだい養殖日本一", "今治タオル・造船業"],
        "reverseHint": "県庁：松山市 ／ 石鎚山・みかんと今治タオル",
    },
    {
        "code": 39, "name": "高知県", "shortName": "高知", "kana": "こうちけん",
        "regionId": 6, "courseId": 4,
        "capital": "高知市", "capitalKana": "こうちし", "capitalDiffers": False,
        "terrainTags": ["四万十川", "室戸岬・足摺岬", "四国山地"],
        "featureTags": ["促成栽培（なす・ピーマン）", "かつお漁・林業"],
        "reverseHint": "四万十川・室戸岬 ／ ビニールハウスの促成栽培",
    },
    {
        "code": 40, "name": "福岡県", "shortName": "福岡", "kana": "ふくおかけん",
        "regionId": 7, "courseId": 5,
        "capital": "福岡市", "capitalKana": "ふくおかし", "capitalDiffers": False,
        "terrainTags": ["筑紫平野", "筑後川", "関門海峡"],
        "featureTags": ["九州最大の都市圏・交通の拠点", "北九州工業地域・自動車工業"],
        "reverseHint": "筑後川・関門海峡 ／ 九州の交通拠点と製鉄の町",
    },
    {
        "code": 41, "name": "佐賀県", "shortName": "佐賀", "kana": "さがけん",
        "regionId": 7, "courseId": 5,
        "capital": "佐賀市", "capitalKana": "さがし", "capitalDiffers": False,
        "terrainTags": ["佐賀平野（クリーク）", "有明海", "玄界灘"],
        "featureTags": ["有明海ののり養殖", "有田焼・伊万里焼・吉野ヶ里遺跡"],
        "reverseHint": "有明海の干潟とクリーク ／ 有田焼・吉野ヶ里遺跡",
    },
    {
        "code": 42, "name": "長崎県", "shortName": "長崎", "kana": "ながさきけん",
        "regionId": 7, "courseId": 5,
        "capital": "長崎市", "capitalKana": "ながさきし", "capitalDiffers": False,
        "terrainTags": ["対馬・五島列島", "島原半島（雲仙岳）", "リアス海岸"],
        "featureTags": ["造船業・びわ栽培", "出島など歴史的貿易港・潜伏キリシタン遺産"],
        "reverseHint": "対馬・五島列島・雲仙岳 ／ 造船業と歴史的貿易港",
    },
    {
        "code": 43, "name": "熊本県", "shortName": "熊本", "kana": "くまもとけん",
        "regionId": 7, "courseId": 5,
        "capital": "熊本市", "capitalKana": "くまもとし", "capitalDiffers": False,
        "terrainTags": ["阿蘇山（世界最大級カルデラ）", "熊本平野", "天草諸島"],
        "featureTags": ["トマト・すいか・いぐさ生産日本一", "半導体関連産業"],
        "reverseHint": "阿蘇カルデラ・天草諸島 ／ トマト・すいか日本一",
    },
    {
        "code": 44, "name": "大分県", "shortName": "大分", "kana": "おおいたけん",
        "regionId": 7, "courseId": 5,
        "capital": "大分市", "capitalKana": "おおいたし", "capitalDiffers": False,
        "terrainTags": ["国東半島", "九重連山", "豊後水道"],
        "featureTags": ["温泉源泉数・湧出量日本一", "かぼす・干ししいたけ・臨海工業"],
        "reverseHint": "九重連山・国東半島 ／ 温泉湧出量日本一・かぼす",
    },
    {
        "code": 45, "name": "宮崎県", "shortName": "宮崎", "kana": "みやざきけん",
        "regionId": 7, "courseId": 5,
        "capital": "宮崎市", "capitalKana": "みやざきし", "capitalDiffers": False,
        "terrainTags": ["宮崎平野", "九州山地", "日向灘"],
        "featureTags": ["促成栽培（きゅうり・ピーマン）", "畜産（肉用牛・ブロイラー）・マンゴー"],
        "reverseHint": "日向灘・九州山地 ／ 温暖な促成栽培と畜産",
    },
    {
        "code": 46, "name": "鹿児島県", "shortName": "鹿児島", "kana": "かごしまけん",
        "regionId": 7, "courseId": 5,
        "capital": "鹿児島市", "capitalKana": "かごしまし", "capitalDiffers": False,
        "terrainTags": ["シラス台地", "桜島", "種子島・屋久島"],
        "featureTags": ["さつまいも・茶・畜産（豚・肉用牛）", "屋久島（世界自然遺産）・ロケット基地"],
        "reverseHint": "桜島・シラス台地・屋久島 ／ さつまいもと畜産",
    },
    {
        "code": 47, "name": "沖縄県", "shortName": "沖縄", "kana": "おきなわけん",
        "regionId": 7, "courseId": 5,
        "capital": "那覇市", "capitalKana": "なはし", "capitalDiffers": True,
        "terrainTags": ["サンゴ礁の海", "南西諸島", "西表島（マングローブ）"],
        "featureTags": ["さとうきび・パイナップル・電照菊", "観光業・琉球王国のグスク（世界遺産）"],
        "reverseHint": "県庁：那覇市 ／ サンゴ礁・さとうきび栽培",
    },
]


# ---------------- 基本2D幾何ユーティリティ ----------------

Point = Tuple[float, float]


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


def pole_of_inaccessibility(ring: Sequence[Point], precision: float = 1e-4) -> Tuple[float, float, float]:
    """Polylabel 方式による内接最大円中心（視覚中心）を厳密決定論的に算出"""
    xs = [p[0] for p in ring]
    ys = [p[1] for p in ring]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    width = max_x - min_x
    height = max_y - min_y
    cell_size = min(width, height)
    if cell_size <= 1e-9:
        cx, cy = (min_x + max_x) * 0.5, (min_y + max_y) * 0.5
        return cx, cy, 0.0

    # 重心・BBox中心の初期候補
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
    best_d = signed_dist_to_ring(best_x, best_y, ring)
    bx, by = (min_x + max_x) * 0.5, (min_y + max_y) * 0.5
    bd = signed_dist_to_ring(bx, by, ring)
    if bd > best_d:
        best_x, best_y, best_d = bx, by, bd

    h = cell_size * 0.5
    sqrt2 = math.sqrt(2.0)
    # ヒープは (-max_potential, tie_id, x, y, h, d)
    heap: List[Tuple[float, int, float, float, float, float]] = []
    tid = 0

    def push_cell(x: float, y: float, half: float) -> None:
        nonlocal tid
        d = signed_dist_to_ring(x, y, ring)
        max_pot = d + half * sqrt2
        tid += 1
        heapq.heappush(heap, (-max_pot, tid, x, y, half, d))

    nx = max(1, int(math.ceil(width / cell_size)))
    ny = max(1, int(math.ceil(height / cell_size)))
    for ix in range(nx):
        for iy in range(ny):
            push_cell(min_x + (ix + 0.5) * cell_size, min_y + (iy + 0.5) * cell_size, h)

    while heap:
        neg_pot, _, x, y, half, d = heapq.heappop(heap)
        max_pot = -neg_pot
        if d > best_d:
            best_x, best_y, best_d = x, y, d
        if max_pot - best_d <= precision:
            continue
        nh = half * 0.5
        push_cell(x - nh, y - nh, nh)
        push_cell(x + nh, y - nh, nh)
        push_cell(x - nh, y + nh, nh)
        push_cell(x + nh, y + nh, nh)

    return best_x, best_y, best_d


def clean_ring(ring: Sequence[Point], eps: float = 1e-6) -> List[Point]:
    """重複連続頂点・折り返しスパイク・退化辺を除去する"""
    pts = list(ring)
    eps2 = eps * eps
    changed = True
    while changed and len(pts) >= 3:
        changed = False
        # 連続重複除去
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
        # 折り返しスパイク（A -> B -> A やほぼ 180 度折り返し）除去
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
    """線分 ab と cd が端点共有以外で厳密に交差（または重複交差）するか判定"""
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
    # 共線重複チェック
    if abs(o1) <= eps and abs(o2) <= eps and abs(o3) <= eps and abs(o4) <= eps:
        # 射影区間が正の長さで重なるか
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
    """閉リングに非隣接辺の自己交差があるか判定"""
    n = len(ring)
    if n < 4:
        return False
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


def dp_simplify_open(pts: Sequence[Point], eps: float) -> List[Point]:
    """開ポリラインの Douglas-Peucker 簡略化（始点・終点は必ず保持）"""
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
    """独立閉リング（島嶼）の決定論的 Douglas-Peucker 簡略化"""
    n = len(ring)
    if n <= 4 or eps <= 0.0:
        return list(ring)
    # 辞書順最小頂点を基準に最遠点で 2 分割して簡略化
    min_i = min(range(n), key=lambda idx: (ring[idx][0], ring[idx][1]))
    rot = list(ring[min_i:]) + list(ring[:min_i])
    far_i = max(range(1, n), key=lambda idx: dist_sq(rot[0], rot[idx]))
    c1 = dp_simplify_open(rot[: far_i + 1], eps)
    c2 = dp_simplify_open(rot[far_i:] + [rot[0]], eps)
    out = c1 + c2[1:-1]
    if len(out) < 3:
        return list(ring)
    return out


# ---------------- 入力読み込み ----------------

def load_app12_rings() -> Dict[int, List[List[Point]]]:
    """site/app12/japan-map-data.js から 47 都道府県の閉リング群を読み込む"""
    text = INPUT_JS.read_text(encoding="utf-8")
    m = re.search(r"var MAP_DATA = (\{.*?\});\s*\n", text, re.S)
    if not m:
        raise RuntimeError(f"MAP_DATA の抽出に失敗しました: {INPUT_JS}")
    data = json.loads(m.group(1))
    prefs = data["prefectures"]
    if len(prefs) != 47:
        raise RuntimeError(f"都道府県数が 47 ではありません: {len(prefs)}")

    result: Dict[int, List[List[Point]]] = {}
    for pref in prefs:
        code = int(pref["code"])
        raw_rings: List[List[Point]] = []
        for seg in pref["d"].split("Z"):
            seg = seg.strip()
            if not seg:
                continue
            tokens = seg.lstrip("M").split("L")
            pts: List[Point] = []
            for tok in tokens:
                xs, ys = tok.strip().split()
                pts.append((float(xs), float(ys)))
            pts = clean_ring(pts, eps=1e-5)
            if len(pts) >= 3:
                raw_rings.append(pts)
        # 面積降順でソート（先頭が最大リング）
        raw_rings.sort(key=lambda r: abs(ring_signed_area(r)), reverse=True)
        # 最大リングは必ず保持し、極微小なゴミ島のみ除外
        kept: List[List[Point]] = []
        for idx, r in enumerate(raw_rings):
            if idx == 0 or abs(ring_signed_area(r)) >= MIN_ISLAND_AREA_SVG:
                # 一旦 SVG 座標系で符号付き面積 < 0 に統一
                if ring_signed_area(r) > 0.0:
                    r = list(reversed(r))
                kept.append(r)
        result[code] = kept
    return result


# ---------------- トポロジー溶接・共有アーク簡略化 ----------------

def quantize_pt(p: Point, digits: int = 4) -> Point:
    return (round(p[0], digits), round(p[1], digits))


def weld_mainland_topology(pref_rings: Dict[int, List[List[Point]]]) -> None:
    """本土（JIS 1..46）の近接境界頂点スナップ溶接および T-junction 頂点挿入"""
    codes = list(range(1, 47))

    # 1. 異県間の近接頂点スナップ溶接（Union-Find + 空間ハッシュ）
    # 全頂点を (code, ring_idx, vert_idx) として収集
    entries: List[Tuple[int, int, int, float, float]] = []
    for c in codes:
        for ri, ring in enumerate(pref_rings[c]):
            for vi, (x, y) in enumerate(ring):
                entries.append((c, ri, vi, x, y))

    n_ent = len(entries)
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

    cell = SNAP_EPS_SVG
    grid: Dict[Tuple[int, int], List[int]] = defaultdict(list)
    for idx, (_, _, _, x, y) in enumerate(entries):
        gx = int(math.floor(x / cell))
        gy = int(math.floor(y / cell))
        grid[(gx, gy)].append(idx)

    eps2 = SNAP_EPS_SVG * SNAP_EPS_SVG
    for (gx, gy), idxs in sorted(grid.items()):
        # 近傍 3x3 セルと照合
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
                # 同一座標（完全一致）か、異県同士で SNAP_EPS 以内のみ溶接
                dd = (xi - xj) * (xi - xj) + (yi - yj) * (yi - yj)
                if dd <= 1e-12 or (ci != cj and dd <= eps2):
                    union(i, j)

    clusters: Dict[int, List[int]] = defaultdict(list)
    for idx in range(n_ent):
        clusters[find(idx)].append(idx)

    snapped_pos: Dict[int, Point] = {}
    for root, members in clusters.items():
        # クラスタに異県が含まれるか、複数点がある場合のみ平均へ統一
        if len(members) == 1:
            _, _, _, x, y = entries[members[0]]
            snapped_pos[root] = quantize_pt((x, y), 4)
        else:
            sx = sum(entries[m][3] for m in members) / len(members)
            sy = sum(entries[m][4] for m in members) / len(members)
            snapped_pos[root] = quantize_pt((sx, sy), 4)

    for idx, (c, ri, vi, _, _) in enumerate(entries):
        pref_rings[c][ri][vi] = snapped_pos[find(idx)]

    for c in codes:
        for ri in range(len(pref_rings[c])):
            cleaned = clean_ring(pref_rings[c][ri], eps=1e-5)
            if ring_signed_area(cleaned) > 0.0:
                cleaned.reverse()
            pref_rings[c][ri] = cleaned

    # 2. T-junction 頂点挿入（2 パスで相互の境界頂点を完全共有化）
    for _pass in range(2):
        # 県ごとのユニーク頂点リストと空間グリッドを構築
        vert_grid: Dict[Tuple[int, int], List[Tuple[int, Point]]] = defaultdict(list)
        vcell = 1.0
        for c in codes:
            seen_v: Set[Point] = set()
            for ring in pref_rings[c]:
                for pt in ring:
                    if pt in seen_v:
                        continue
                    seen_v.add(pt)
                    gx = int(math.floor(pt[0] / vcell))
                    gy = int(math.floor(pt[1] / vcell))
                    vert_grid[(gx, gy)].append((c, pt))

        inserted_total = 0
        for c in codes:
            for ri, ring in enumerate(pref_rings[c]):
                new_ring: List[Point] = []
                nr = len(ring)
                for ei in range(nr):
                    a = ring[ei]
                    b = ring[(ei + 1) % nr]
                    new_ring.append(a)
                    # 辺の BBox に重なるセルから異県の頂点を収集
                    gx0 = int(math.floor((min(a[0], b[0]) - TJUNC_EPS_SVG) / vcell))
                    gx1 = int(math.floor((max(a[0], b[0]) + TJUNC_EPS_SVG) / vcell))
                    gy0 = int(math.floor((min(a[1], b[1]) - TJUNC_EPS_SVG) / vcell))
                    gy1 = int(math.floor((max(a[1], b[1]) + TJUNC_EPS_SVG) / vcell))
                    hits: Dict[Point, float] = {}
                    for gx in range(gx0, gx1 + 1):
                        for gy in range(gy0, gy1 + 1):
                            for oc, pt in vert_grid.get((gx, gy), ()):
                                if oc == c:
                                    continue
                                if pt == a or pt == b:
                                    continue
                                t, d = point_seg_project(pt, a, b)
                                if 0.005 < t < 0.995 and d <= TJUNC_EPS_SVG:
                                    if pt not in hits:
                                        hits[pt] = t
                    if hits:
                        for pt, _ in sorted(hits.items(), key=lambda kv: (kv[1], kv[0][0], kv[0][1])):
                            new_ring.append(pt)
                            inserted_total += 1
                cleaned = clean_ring(new_ring, eps=1e-5)
                if ring_signed_area(cleaned) > 0.0:
                    cleaned.reverse()
                pref_rings[c][ri] = cleaned
        if inserted_total == 0:
            break


def clamp_disp_from_anchor(p: Point, anchor: Point, max_disp: float) -> Point:
    """点 p が基準点 anchor から max_disp 以上離れないよう半径クランプする"""
    dx = p[0] - anchor[0]
    dy = p[1] - anchor[1]
    d = math.hypot(dx, dy)
    if d <= max_disp or d <= 1e-12:
        return p
    s = max_disp / d
    return (anchor[0] + dx * s, anchor[1] + dy * s)


def smooth_open_arc(pts: Sequence[Point], strength: float, max_disp: float) -> List[Point]:
    """
    開アーク（始点・終点のジャンクション節点は厳密固定）に対して、
    角張ったコーナーへの変位制限付きコーナーカッティング＋Taubin スムージング（3 パス）を適用し、
    滑らかな糸ノコ木工曲線へ整える。
    """
    n = len(pts)
    if n <= 2 or strength <= 1e-4 or max_disp <= 1e-4:
        return [quantize_pt(p, 4) for p in pts]

    eff_disp = max_disp * strength

    # 1) 選択的コーナーカッティング（角張ったコーナーのみ R 面取りし、直線部の過剰細分化を防止）
    cut: List[Point] = [pts[0]]
    anchors: List[Point] = [pts[0]]
    cut_ratio = 0.24 * strength
    for i in range(1, n - 1):
        p_prev = pts[i - 1]
        p_curr = pts[i]
        p_next = pts[i + 1]
        v0x = p_prev[0] - p_curr[0]
        v0y = p_prev[1] - p_curr[1]
        v1x = p_next[0] - p_curr[0]
        v1y = p_next[1] - p_curr[1]
        l0 = math.hypot(v0x, v0y)
        l1 = math.hypot(v1x, v1y)
        if l0 < 1e-6 or l1 < 1e-6:
            cut.append(p_curr)
            anchors.append(p_curr)
            continue
        cos_a = (v0x * v1x + v0y * v1y) / (l0 * l1)
        # ほぼ直線（162度以上）または極短辺では分割せず単一頂点を残す
        if cos_a < -0.95 or min(l0, l1) < 0.48:
            cut.append(p_curr)
            anchors.append(p_curr)
        else:
            # 変位上限内に収まる距離だけ手前・奥にコーナーカット点を配置
            d0 = min(l0 * cut_ratio, eff_disp * 0.85, l0 * 0.34)
            d1 = min(l1 * cut_ratio, eff_disp * 0.85, l1 * 0.34)
            qa = (p_curr[0] + v0x * (d0 / l0), p_curr[1] + v0y * (d0 / l0))
            qb = (p_curr[0] + v1x * (d1 / l1), p_curr[1] + v1y * (d1 / l1))
            cut.append(qa)
            anchors.append(p_curr)
            if dist(qa, qb) > 0.16:
                cut.append(qb)
                anchors.append(p_curr)
    cut.append(pts[-1])
    anchors.append(pts[-1])

    # 2) Taubin スムージング 3 パス（収縮を抑えつつ高周波の階段段差を除去、端点厳密固定）
    lam = 0.38 * strength
    mu = -0.39 * strength
    work = list(cut)
    m = len(work)
    if m >= 3:
        for _ in range(3):
            for w in (lam, mu):
                nxt = list(work)
                for i in range(1, m - 1):
                    avg_x = 0.5 * (work[i - 1][0] + work[i + 1][0])
                    avg_y = 0.5 * (work[i - 1][1] + work[i + 1][1])
                    cand = (
                        work[i][0] + w * (avg_x - work[i][0]),
                        work[i][1] + w * (avg_y - work[i][1]),
                    )
                    nxt[i] = clamp_disp_from_anchor(cand, anchors[i], eff_disp)
                work = nxt

    # 3) 微小な共線・極短ステップを軽く間引き、座標を 4 桁丸めで決定論化
    work = dp_simplify_open(work, SMOOTH_CLEAN_EPS_SVG)
    out = [quantize_pt(p, 4) for p in work]
    # 端点は入力とビット完全一致させる
    out[0] = quantize_pt(pts[0], 4)
    out[-1] = quantize_pt(pts[-1], 4)
    return out


def smooth_closed_ring(ring: Sequence[Point], strength: float, max_disp: float) -> List[Point]:
    """
    独立した閉リング（島嶼・沖縄各島）に対して周期的な選択的コーナーカッティング＋
    Taubin スムージング（3 パス）を適用する。
    """
    n = len(ring)
    if n < 3 or strength <= 1e-4 or max_disp <= 1e-4:
        return [quantize_pt(p, 4) for p in ring]

    eff_disp = max_disp * strength
    cut: List[Point] = []
    anchors: List[Point] = []
    cut_ratio = 0.24 * strength
    for i in range(n):
        p_prev = ring[(i - 1) % n]
        p_curr = ring[i]
        p_next = ring[(i + 1) % n]
        v0x = p_prev[0] - p_curr[0]
        v0y = p_prev[1] - p_curr[1]
        v1x = p_next[0] - p_curr[0]
        v1y = p_next[1] - p_curr[1]
        l0 = math.hypot(v0x, v0y)
        l1 = math.hypot(v1x, v1y)
        if l0 < 1e-6 or l1 < 1e-6:
            cut.append(p_curr)
            anchors.append(p_curr)
            continue
        cos_a = (v0x * v1x + v0y * v1y) / (l0 * l1)
        if cos_a < -0.95 or min(l0, l1) < 0.48:
            cut.append(p_curr)
            anchors.append(p_curr)
        else:
            d0 = min(l0 * cut_ratio, eff_disp * 0.85, l0 * 0.34)
            d1 = min(l1 * cut_ratio, eff_disp * 0.85, l1 * 0.34)
            qa = (p_curr[0] + v0x * (d0 / l0), p_curr[1] + v0y * (d0 / l0))
            qb = (p_curr[0] + v1x * (d1 / l1), p_curr[1] + v1y * (d1 / l1))
            cut.append(qa)
            anchors.append(p_curr)
            if dist(qa, qb) > 0.16:
                cut.append(qb)
                anchors.append(p_curr)

    lam = 0.38 * strength
    mu = -0.39 * strength
    work = list(cut)
    m = len(work)
    if m >= 3:
        for _ in range(3):
            for w in (lam, mu):
                nxt = list(work)
                for i in range(m):
                    p_prev = work[(i - 1) % m]
                    p_next = work[(i + 1) % m]
                    avg_x = 0.5 * (p_prev[0] + p_next[0])
                    avg_y = 0.5 * (p_prev[1] + p_next[1])
                    cand = (
                        work[i][0] + w * (avg_x - work[i][0]),
                        work[i][1] + w * (avg_y - work[i][1]),
                    )
                    nxt[i] = clamp_disp_from_anchor(cand, anchors[i], eff_disp)
                work = nxt

    work = dp_simplify_closed_ring(work, SMOOTH_CLEAN_EPS_SVG)
    work = clean_ring([quantize_pt(p, 4) for p in work], eps=1e-4)
    if len(work) < 3:
        return [quantize_pt(p, 4) for p in ring]
    return work


def find_cross_ring_intersections(
    rebuilt: Dict[Tuple[int, int], List[Point]]
) -> Set[Tuple[int, int]]:
    """
    複数リング間（異県間・同県複数島間）で共有辺・共有端点以外に交差しているリング集合を
    空間グリッドで高速検出する。
    """
    cell = 2.0
    # 辺リスト: (ring_id, a, b, minx, maxx, miny, maxy)
    edges: List[Tuple[Tuple[int, int], Point, Point, float, float, float, float]] = []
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

    bad_rings: Set[Tuple[int, int]] = set()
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
                # 共有辺または端点共有は正常（トポロジー接続）
                if a1 == a2 or a1 == b2 or b1 == a2 or b1 == b2:
                    # 同一共有辺（順逆一致）は OK、端点 1 点だけ共有の真交差も segs_strictly_intersect では False
                    if (a1 == a2 and b1 == b2) or (a1 == b2 and b1 == a2):
                        continue
                    continue
                if segs_strictly_intersect(a1, b1, a2, b2, eps=1e-7):
                    bad_rings.add(rid1)
                    bad_rings.add(rid2)
    return bad_rings


def simplify_mainland_shared_arcs(pref_rings: Dict[int, List[List[Point]]]) -> None:
    """
    トポロジー節点（3県境・海岸線分岐点・接続次数!=2の頂点）で全リングをアーク分解し、
    共有県境アークは 1 回だけ簡略化して隣接両県に同一頂点列を戻す。
    簡略化で自己交差が出た県は安全フォールバックで精度を段階引き上げする。
    """
    codes = list(range(1, 47))

    # 無向辺 -> 所有県集合
    edge_owners: Dict[Tuple[Point, Point], Set[int]] = defaultdict(set)
    # 頂点 -> 接続する無向辺集合
    vert_edges: Dict[Point, Set[Tuple[Point, Point]]] = defaultdict(set)

    for c in codes:
        for ring in pref_rings[c]:
            n = len(ring)
            for i in range(n):
                u = ring[i]
                v = ring[(i + 1) % n]
                ek = (u, v) if u < v else (v, u)
                edge_owners[ek].add(c)
                vert_edges[u].add(ek)
                vert_edges[v].add(ek)

    # トポロジー節点の判定:
    # 接続無向辺数が 2 でない、または 2 本の辺の所有県集合が異なる頂点は節点（固定点）
    topo_nodes: Set[Point] = set()
    for pt, e_set in vert_edges.items():
        if len(e_set) != 2:
            topo_nodes.add(pt)
        else:
            e1, e2 = tuple(e_set)
            if edge_owners[e1] != edge_owners[e2]:
                topo_nodes.add(pt)

    # 各リングを節点でアーク列に分解
    # 各アークは正規向き（始点 < 終点、同点ループならそのまま）をキーにキャッシュして簡略化
    ArcKey = Tuple[Point, ...]
    arc_is_shared: Dict[ArcKey, bool] = {}
    ring_arcs: Dict[Tuple[int, int], List[Tuple[ArcKey, bool]]] = {}

    for c in codes:
        for ri, ring in enumerate(pref_rings[c]):
            n = len(ring)
            node_indices = [i for i, pt in enumerate(ring) if pt in topo_nodes]
            if not node_indices:
                # 完全に独立した閉ループ（島嶼）
                key = tuple(ring)
                arc_is_shared[key] = False
                ring_arcs[(c, ri)] = [(key, False)]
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
                # 共有辺かどうか（最初の辺の所有者数 >= 2）
                e0 = (chain[0], chain[1]) if chain[0] < chain[1] else (chain[1], chain[0])
                shared = len(edge_owners[e0]) >= 2
                # 正規向き決定（始点・終点が同じなら辞書順比較）
                rev_chain = list(reversed(chain))
                if tuple(chain) <= tuple(rev_chain):
                    key = tuple(chain)
                    is_rev = False
                else:
                    key = tuple(rev_chain)
                    is_rev = True
                arc_is_shared[key] = arc_is_shared.get(key, False) or shared
                arcs_for_ring.append((key, is_rev))
            ring_arcs[(c, ri)] = arcs_for_ring

    # アークごとの許容誤差・スムージング強度マップ（自己交差・異県交差が出たアークだけ局所減衰）
    arc_eps: Dict[ArcKey, float] = {}
    arc_smooth: Dict[ArcKey, float] = {}
    for key, shared in arc_is_shared.items():
        if key[0] != key[-1] or len(key) <= 3:
            arc_eps[key] = SIMPLIFY_EPS_SHARED_SVG if shared else SIMPLIFY_EPS_COAST_SVG
        else:
            arc_eps[key] = SIMPLIFY_EPS_COAST_SVG
        arc_smooth[key] = 1.0

    # 独立閉リングのキー集合を識別
    closed_island_keys: Set[ArcKey] = set()
    for (c, ri), arc_list in ring_arcs.items():
        if len(arc_list) == 1 and not arc_list[0][1]:
            k0 = arc_list[0][0]
            if k0[0] != k0[-1] and k0[0] not in topo_nodes:
                closed_island_keys.add(k0)

    topo_loop_keys: Set[ArcKey] = set()
    for key in arc_is_shared:
        if len(key) >= 2 and key[0] == key[-1]:
            topo_loop_keys.add(key)

    def simplify_key(key: ArcKey, eps: float, smooth_lv: float) -> List[Point]:
        shared = arc_is_shared[key]
        max_disp = SMOOTH_MAX_DISP_SHARED_SVG if shared else SMOOTH_MAX_DISP_COAST_SVG
        if key in closed_island_keys:
            base = dp_simplify_closed_ring(key, eps)
            return smooth_closed_ring(base, smooth_lv, max_disp)
        if key in topo_loop_keys:
            # 始点＝終点の閉ループ（1節点のみ固定）
            base = dp_simplify_open(key, eps)
            sm = smooth_open_arc(base, smooth_lv, max_disp)
            return sm
        base = dp_simplify_open(key, eps)
        return smooth_open_arc(base, smooth_lv, max_disp)

    # 自己交差・異県交差がゼロになるまで、問題リングのアークのみスムージングと eps を局所フォールバック
    rebuilt: Dict[Tuple[int, int], List[Point]] = {}
    for _iter in range(8):
        simp_cache: Dict[ArcKey, List[Point]] = {
            k: simplify_key(k, arc_eps[k], arc_smooth[k]) for k in arc_is_shared
        }
        bad_keys: Set[ArcKey] = set()
        rebuilt = {}

        for (c, ri), arc_list in ring_arcs.items():
            if len(arc_list) == 1 and arc_list[0][0] in closed_island_keys:
                ring = list(simp_cache[arc_list[0][0]])
            else:
                pts: List[Point] = []
                for key, is_rev in arc_list:
                    seg = list(reversed(simp_cache[key])) if is_rev else list(simp_cache[key])
                    # 先頭重複を除いて連結（最後の終点は次アークの始点と一致するため除く）
                    pts.extend(seg[:-1])
                ring = clean_ring(pts, eps=1e-5)

            if len(ring) < 3 or abs(ring_signed_area(ring)) < 1e-4 or ring_has_self_intersection(ring):
                for key, _ in arc_list:
                    bad_keys.add(key)
            rebuilt[(c, ri)] = ring

        # 異県・他リングとの境界交差も検出して局所フォールバック対象へ追加
        cross_bad = find_cross_ring_intersections(rebuilt)
        for rid in cross_bad:
            for key, _ in ring_arcs[rid]:
                bad_keys.add(key)

        if not bad_keys:
            for (c, ri), ring in rebuilt.items():
                if ring_signed_area(ring) > 0.0:
                    ring.reverse()
                pref_rings[c][ri] = ring
            return

        for key in bad_keys:
            if arc_smooth[key] > 0.25:
                arc_smooth[key] = arc_smooth[key] * 0.45
            else:
                arc_smooth[key] = 0.0
                arc_eps[key] = arc_eps[key] * 0.4 if arc_eps[key] > 0.05 else 0.0

    # 最終適用（ここまでに全件解消される）
    for (c, ri), ring in rebuilt.items():
        if ring_signed_area(ring) > 0.0:
            ring.reverse()
        pref_rings[c][ri] = ring


def simplify_okinawa(rings: List[List[Point]]) -> List[List[Point]]:
    """沖縄県（JIS 47）の各島嶼リングを自己交差ゼロで滑らかに簡略化する"""
    out: List[List[Point]] = []
    for ring in rings:
        eps = SIMPLIFY_EPS_OKINAWA_SVG
        smooth_lv = 1.0
        chosen = ring
        for _ in range(8):
            base = dp_simplify_closed_ring(ring, eps)
            cand = clean_ring(
                smooth_closed_ring(base, smooth_lv, SMOOTH_MAX_DISP_OKINAWA_SVG),
                eps=1e-5,
            )
            if len(cand) >= 3 and abs(ring_signed_area(cand)) >= 0.5 and not ring_has_self_intersection(cand):
                chosen = cand
                break
            if smooth_lv > 0.25:
                smooth_lv *= 0.45
            else:
                smooth_lv = 0.0
                eps = eps * 0.4 if eps > 0.05 else 0.0
        if ring_signed_area(chosen) > 0.0:
            chosen.reverse()
        out.append(chosen)
    return out


# ---------------- ワールド座標変換＆沖縄インセット ----------------

def transform_to_world(
    pref_rings_svg: Dict[int, List[List[Point]]]
) -> Tuple[Dict[int, List[List[Point]]], Dict[str, float]]:
    """
    本土（JIS 1..46）を [-8.0, +8.0] 中央に等方スケール配置し、
    沖縄（JIS 47）を南西海域の OKINAWA_INSET_BOX へ等方フィット配置する。
    """
    ml_xs = [p[0] for c in range(1, 47) for r in pref_rings_svg[c] for p in r]
    ml_ys = [p[1] for c in range(1, 47) for r in pref_rings_svg[c] for p in r]
    min_sx, max_sx = min(ml_xs), max(ml_xs)
    min_sy, max_sy = min(ml_ys), max(ml_ys)
    cx_svg = (min_sx + max_sx) * 0.5
    cy_svg = (min_sy + max_sy) * 0.5
    half_span = max(max_sx - min_sx, max_sy - min_sy) * 0.5
    world_scale = MAINLAND_TARGET_HALF / half_span

    world_rings: Dict[int, List[List[Point]]] = {}
    for c in range(1, 47):
        rings_w: List[List[Point]] = []
        for r in pref_rings_svg[c]:
            rw = [
                (round((x - cx_svg) * world_scale, 4), round((y - cy_svg) * world_scale, 4))
                for (x, y) in r
            ]
            rw = clean_ring(rw, eps=1e-4)
            if ring_signed_area(rw) > 0.0:
                rw.reverse()
            rings_w.append(rw)
        world_rings[c] = rings_w

    # 沖縄県（47）を南西インセット枠へ等方フィット配置
    ok_xs = [p[0] for r in pref_rings_svg[47] for p in r]
    ok_ys = [p[1] for r in pref_rings_svg[47] for p in r]
    ok_min_x, ok_max_x = min(ok_xs), max(ok_xs)
    ok_min_y, ok_max_y = min(ok_ys), max(ok_ys)
    ok_w = ok_max_x - ok_min_x
    ok_h = ok_max_y - ok_min_y

    box_min_x, box_min_z, box_max_x, box_max_z = OKINAWA_INSET_BOX
    inner_w = (box_max_x - box_min_x) - 2.0 * OKINAWA_INSET_PAD
    inner_h = (box_max_z - box_min_z) - 2.0 * OKINAWA_INSET_PAD
    ok_scale = min(inner_w / ok_w, inner_h / ok_h)
    ok_cx_svg = (ok_min_x + ok_max_x) * 0.5
    ok_cy_svg = (ok_min_y + ok_max_y) * 0.5
    box_cx = (box_min_x + box_max_x) * 0.5
    box_cz = (box_min_z + box_max_z) * 0.5

    ok_rings_w: List[List[Point]] = []
    for r in pref_rings_svg[47]:
        rw = [
            (
                round(box_cx + (x - ok_cx_svg) * ok_scale, 4),
                round(box_cz + (y - ok_cy_svg) * ok_scale, 4),
            )
            for (x, y) in r
        ]
        rw = clean_ring(rw, eps=1e-4)
        if ring_signed_area(rw) > 0.0:
            rw.reverse()
        ok_rings_w.append(rw)
    world_rings[47] = ok_rings_w

    meta = {
        "cx_svg": cx_svg,
        "cy_svg": cy_svg,
        "world_scale": world_scale,
        "ok_cx_svg": ok_cx_svg,
        "ok_cy_svg": ok_cy_svg,
        "ok_scale": ok_scale,
        "box_cx": box_cx,
        "box_cz": box_cz,
    }
    return world_rings, meta


# ---------------- 立体地形レリーフ標高 relief_h in [0.0, 1.0] ----------------

# (lat1, lon1, lat2, lon2, sigma_deg, amplitude) の尾根山脈リッジ群
MOUNTAIN_RIDGES: List[Tuple[float, float, float, float, float, float]] = [
    # 北海道: 大雪山系・日高山脈・北見山地
    (43.80, 142.90, 43.30, 142.80, 0.55, 0.72),
    (42.95, 142.75, 42.05, 143.25, 0.38, 0.62),
    (44.60, 142.50, 43.90, 142.85, 0.50, 0.40),
    (43.60, 144.30, 44.10, 145.10, 0.40, 0.48),  # 阿寒・知床
    # 東北: 白神山地・奥羽山脈・出羽山地・北上高地・阿武隈高地
    (40.55, 140.15, 40.30, 140.30, 0.32, 0.46),
    (40.65, 140.85, 37.25, 140.05, 0.40, 0.68),  # 奥羽山脈背骨
    (39.30, 140.00, 38.25, 139.95, 0.34, 0.48),  # 出羽山地
    (40.00, 141.45, 39.00, 141.55, 0.36, 0.42),  # 北上高地
    (37.75, 140.65, 36.85, 140.60, 0.32, 0.36),  # 阿武隈高地
    # 越後山脈・三国山脈・関東山地
    (37.65, 139.40, 36.75, 138.70, 0.42, 0.74),
    (36.15, 138.65, 35.75, 139.05, 0.35, 0.64),
    # 日本アルプス（飛騨・木曽・赤石）＋ 両白山地（白山）
    (36.75, 137.72, 35.95, 137.55, 0.40, 0.96),  # 飛騨山脈（北アルプス）
    (35.85, 137.82, 35.42, 137.65, 0.30, 0.80),  # 木曽山脈（中央アルプス）
    (35.75, 138.22, 35.22, 138.10, 0.34, 0.88),  # 赤石山脈（南アルプス）
    (36.25, 136.78, 35.80, 136.65, 0.36, 0.66),  # 両白山地・白山
    # 紀伊山地
    (34.35, 135.95, 33.75, 135.65, 0.42, 0.64),
    # 中国山地
    (35.40, 134.30, 34.30, 131.50, 0.40, 0.56),
    # 四国山地（石鎚・剣山）
    (33.85, 134.10, 33.40, 132.75, 0.34, 0.68),
    # 九州山地（九重・阿蘇・霧島）
    (33.15, 131.25, 31.85, 130.85, 0.40, 0.66),
]

# 単独高峰ランドマーク (lat, lon, sigma_deg, amplitude)
PEAK_LANDMARKS: List[Tuple[float, float, float, float]] = [
    (35.36, 138.73, 0.28, 0.52),  # 富士山（周囲山岳と加算しピーク 1.0 へ）
    (36.30, 137.65, 0.26, 0.22),  # 槍・穂高連峰
    (35.37, 133.54, 0.22, 0.28),  # 大山
    (32.88, 131.10, 0.24, 0.24),  # 阿蘇山
    (30.34, 130.50, 0.25, 0.48),  # 屋久島（宮之浦岳）
]

# 主要平野の平坦化抑圧 (lat, lon, sigma_lat, sigma_lon, suppression_factor 0..1)
PLAIN_FLATTENERS: List[Tuple[float, float, float, float, float]] = [
    (43.10, 141.55, 0.42, 0.45, 0.82),  # 石狩平野
    (42.90, 143.25, 0.32, 0.42, 0.72),  # 十勝平野
    (38.25, 140.95, 0.30, 0.30, 0.78),  # 仙台平野
    (38.85, 139.88, 0.24, 0.24, 0.74),  # 庄内平野
    (37.75, 138.95, 0.38, 0.32, 0.82),  # 越後平野
    (35.95, 139.85, 0.62, 0.68, 0.90),  # 関東平野（広く平坦）
    (35.20, 136.82, 0.32, 0.32, 0.84),  # 濃尾平野
    (34.68, 135.52, 0.26, 0.26, 0.84),  # 大阪平野
    (34.62, 133.90, 0.22, 0.28, 0.75),  # 岡山平野
    (34.28, 133.98, 0.20, 0.26, 0.78),  # 讃岐平野
    (33.28, 130.45, 0.28, 0.32, 0.82),  # 筑紫平野
    (32.78, 130.68, 0.22, 0.24, 0.74),  # 熊本平野
    (31.95, 131.42, 0.26, 0.24, 0.74),  # 宮崎平野
]


def compute_relief_height(
    wx: float,
    wz: float,
    is_coast: bool,
    is_okinawa: bool,
    transform_meta: Dict[str, float],
) -> float:
    """ワールド座標 (wx, wz) から滑らかな地形標高 relief_h in [0.0, 1.0] を算出する"""
    if is_okinawa:
        # 沖縄インセット内での位置に基づく緩やかな丘陵レリーフ（やんばる・西表）
        box_min_x, box_min_z, box_max_x, box_max_z = OKINAWA_INSET_BOX
        u = (wx - box_min_x) / max(1e-6, box_max_x - box_min_x)
        v = (wz - box_min_z) / max(1e-6, box_max_z - box_min_z)
        h = 0.14 + 0.18 * math.exp(-((u - 0.68) ** 2 + (v - 0.45) ** 2) / 0.04)
        h += 0.16 * math.exp(-((u - 0.18) ** 2 + (v - 0.82) ** 2) / 0.03)
        if is_coast:
            h *= 0.45
        return round(max(0.0, min(1.0, h)), 4)

    # ワールド座標 -> SVG 座標 -> 概略 (lon, lat) 逆投影
    sx = wx / transform_meta["world_scale"] + transform_meta["cx_svg"]
    sy = wz / transform_meta["world_scale"] + transform_meta["cy_svg"]
    lat = INV_LAT_NORTH - (sy - INV_SVG_Y_NORTH) / INV_PX_PER_LAT
    lon = INV_LON_EAST - (INV_SVG_X_EAST - sx) / INV_PX_PER_LON

    # 山脈リッジからの距離による最大＋軟加算合成
    ridge_max = 0.0
    ridge_sum = 0.0
    for lat1, lon1, lat2, lon2, sigma, amp in MOUNTAIN_RIDGES:
        _, d = point_seg_project((lat, lon), (lat1, lon1), (lat2, lon2))
        val = amp * math.exp(-(d * d) / (2.0 * sigma * sigma))
        if val > ridge_max:
            ridge_max = val
        ridge_sum += val

    h = ridge_max * 0.78 + min(0.35, ridge_sum * 0.18)

    for plat, plon, sigma, amp in PEAK_LANDMARKS:
        d2 = (lat - plat) ** 2 + (lon - plon) ** 2
        h += amp * math.exp(-d2 / (2.0 * sigma * sigma))

    # 微細な丘陵うねり（決定論的三角関数）
    h += 0.04 * (0.5 + 0.5 * math.sin(lat * 4.7 + lon * 3.1))

    # 主要平野での滑らかな平坦化
    for plat, plon, slat, slon, sup in PLAIN_FLATTENERS:
        q = ((lat - plat) / slat) ** 2 + ((lon - plon) / slon) ** 2
        factor = 1.0 - sup * math.exp(-0.5 * q)
        h *= factor

    # 海岸線頂点は自然な減衰で海面との段差破綻を防ぐ（共有県境頂点は完全同一値を保持）
    if is_coast:
        h *= 0.30

    return round(max(0.0, min(1.0, h)), 4)


# ---------------- 耳切り三角形分割（Ear-Clipping） ----------------

def tri_det2d(a: Point, b: Point, c: Point) -> float:
    """(x1 - x0)*(z2 - z0) - (z1 - z0)*(x2 - x0)。< 0 が上面 +Y 法線向き"""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def point_in_tri_cw(p: Point, a: Point, b: Point, c: Point, eps: float = 1e-11) -> bool:
    """det2d(a,b,c) < 0 の三角形の内部または辺上に点 p があるか判定"""
    # 三角形が det < 0 なので、各辺の右側（det <= eps）にあれば内部・辺上
    d1 = tri_det2d(a, b, p)
    if d1 > eps:
        return False
    d2 = tri_det2d(b, c, p)
    if d2 > eps:
        return False
    d3 = tri_det2d(c, a, p)
    if d3 > eps:
        return False
    return True


def ear_clip_triangulate(ring_indices: Sequence[int], coords: Sequence[Point]) -> List[Tuple[int, int, int]]:
    """
    外周リング（ring_signed_area < 0、すなわち +Y 法線反時計回り）を
    ロバストな Ear-Clipping で三角形分割する。
    出力三角形 (i0, i1, i2) はすべて tri_det2d < 0 を厳密に満たす。
    """
    n = len(ring_indices)
    if n < 3:
        return []
    if n == 3:
        i0, i1, i2 = ring_indices[0], ring_indices[1], ring_indices[2]
        if tri_det2d(coords[i0], coords[i1], coords[i2]) > 0.0:
            i1, i2 = i2, i1
        return [(i0, i1, i2)]

    rem = list(ring_indices)
    tris: List[Tuple[int, int, int]] = []

    while len(rem) > 3:
        m = len(rem)
        best_ear_pos = -1
        best_quality = -1.0

        for relax in (0, 1, 2):
            area_eps = 1e-10 if relax == 0 else (1e-14 if relax == 1 else -1e-12)
            tri_eps = 1e-11 if relax == 0 else (-1e-9 if relax == 1 else -1e-6)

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

                # 他の残存頂点が三角形内に含まれないか検証
                has_inside = False
                for j in range(m):
                    ij = rem[j]
                    if ij == i_prev or ij == i_curr or ij == i_next:
                        continue
                    pj = coords[ij]
                    if pj == p_prev or pj == p_curr or pj == p_next:
                        continue
                    if point_in_tri_cw(pj, p_prev, p_curr, p_next, eps=tri_eps):
                        has_inside = True
                        break
                if has_inside:
                    continue

                # 三角形品質（面積 / 周囲長二乗）で最も整形された耳を選択
                perim2 = (
                    dist_sq(p_prev, p_curr)
                    + dist_sq(p_curr, p_next)
                    + dist_sq(p_next, p_prev)
                )
                quality = (-det) / max(perim2, 1e-18)
                if quality > best_quality:
                    best_quality = quality
                    best_ear_pos = k
            if best_ear_pos != -1:
                break

        if best_ear_pos == -1:
            # 退化角の救済: 面積絶対値が最小の頂点を除去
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
            if det < 0.0:
                tris.append((i0, i1, i2))
            else:
                tris.append((i0, i2, i1))

    return tris


# ---------------- 隣接県グラフ＆5樹種グラフ彩色 ----------------

def build_adjacency_graph(
    world_rings: Dict[int, List[List[Point]]]
) -> Tuple[Dict[int, Set[int]], Dict[int, Set[int]]]:
    """
    共有境界エッジから陸続き隣接グラフを検出し、さらに海上隣接ペアを加えた
    全隣接グラフも返す。
    """
    edge_prefs: Dict[Tuple[Point, Point], Set[int]] = defaultdict(set)
    for c in range(1, 48):
        for ring in world_rings[c]:
            n = len(ring)
            for i in range(n):
                u = ring[i]
                v = ring[(i + 1) % n]
                ek = (u, v) if u < v else (v, u)
                edge_prefs[ek].add(c)

    land_adj: Dict[int, Set[int]] = {c: set() for c in range(1, 48)}
    for owners in edge_prefs.values():
        if len(owners) >= 2:
            ol = sorted(owners)
            for i in range(len(ol)):
                for j in range(i + 1, len(ol)):
                    land_adj[ol[i]].add(ol[j])
                    land_adj[ol[j]].add(ol[i])

    full_adj: Dict[int, Set[int]] = {c: set(land_adj[c]) for c in range(1, 48)}
    for a, b in EXTRA_NEIGHBOR_PAIRS:
        full_adj[a].add(b)
        full_adj[b].add(a)

    return land_adj, full_adj


def color_wood_5_balanced(adj: Dict[int, Set[int]]) -> Dict[int, int]:
    """
    5 樹種（0..4）で隣接県が必ず異なるように決定論的に彩色する。
    DSATUR 順序 + 最小使用回数色優先で 5 樹種の使用バランスを最大化する。
    """
    colors: Dict[int, int] = {}
    usage = [0, 0, 0, 0, 0]
    uncolored = set(range(1, 48))

    while uncolored:
        # 飽和度（隣接に既出の色数）最大 → 次数最大 → JIS コード最小の順で選択
        def pick_key(c: int) -> Tuple[int, int, int]:
            sat = len({colors[nb] for nb in adj[c] if nb in colors})
            deg = len(adj[c])
            return (-sat, -deg, c)

        curr = min(uncolored, key=pick_key)
        used_by_nb = {colors[nb] for nb in adj[curr] if nb in colors}
        avail = [w for w in range(5) if w not in used_by_nb]
        if not avail:
            raise RuntimeError(f"5色彩色に失敗しました: code={curr}")
        # 使用回数が最も少ない樹種（同数ならコードに対して決定的回転）を選択
        chosen = min(avail, key=lambda w: (usage[w], (w + curr) % 5))
        colors[curr] = chosen
        usage[chosen] += 1
        uncolored.remove(curr)

    return colors


# ---------------- メイン生成・出力 ----------------

def emit_blood_file(
    topo: Dict[str, object],
    verts_x: List[float],
    verts_z: List[float],
    verts_h: List[float],
    tri_indices: List[int],
    ring_start: List[int],
    ring_len: List[int],
    ring_verts: List[int],
) -> str:
    """Blood 0.0.30 準拠の map_data_gen.blood ソースを生成する（// コメントのみ、末尾 ; なし）"""

    def fmt_f32(v: float) -> str:
        s = f"{v:.4f}".rstrip("0")
        if s.endswith("."):
            s += "0"
        if s == "-0.0":
            s = "0.0"
        return s

    def emit_array_f32(name: str, vals: Sequence[float], per_line: int = 8) -> List[str]:
        lines = [f"pub const {name}: [f32; {len(vals)}] = ["]
        for i in range(0, len(vals), per_line):
            chunk = ", ".join(fmt_f32(v) for v in vals[i : i + per_line])
            lines.append(f"    {chunk},")
        lines.append("]")
        return lines

    def emit_array_u32(name: str, vals: Sequence[int], per_line: int = 12) -> List[str]:
        lines = [f"pub const {name}: [u32; {len(vals)}] = ["]
        for i in range(0, len(vals), per_line):
            chunk = ", ".join(str(v) for v in vals[i : i + per_line])
            lines.append(f"    {chunk},")
        lines.append("]")
        return lines

    bb = topo["board_bounds"]
    ok = topo["okinawa_inset_box"]
    prefs = topo["prefectures"]

    nv = len(verts_x)
    ni = len(tri_indices)
    nr = len(ring_start)
    nrv = len(ring_verts)

    out: List[str] = [
        "namespace app21.map_data_gen",
        "",
        "// 自動生成ファイル（手で編集しないこと）",
        "// 生成コマンド: python site-src/app21/tools/build_japan_3d_data.py",
        "// 出典: Natural Earth 10m Admin-1（Public Domain / site/app12/japan-map-data.js 経由）",
        "",
        "pub const NUM_PREFS: u32 = 47",
        f"pub const MAP_VERT_COUNT: u32 = {nv}",
        f"pub const MAP_TRI_INDEX_COUNT: u32 = {ni}",
        f"pub const MAP_RING_COUNT: u32 = {nr}",
        f"pub const MAP_RING_VERT_COUNT: u32 = {nrv}",
        "",
        f"pub const BOARD_MIN_X: f32 = {fmt_f32(bb[0])}",
        f"pub const BOARD_MIN_Z: f32 = {fmt_f32(bb[1])}",
        f"pub const BOARD_MAX_X: f32 = {fmt_f32(bb[2])}",
        f"pub const BOARD_MAX_Z: f32 = {fmt_f32(bb[3])}",
        "",
        f"pub const OKINAWA_INSET_MIN_X: f32 = {fmt_f32(ok[0])}",
        f"pub const OKINAWA_INSET_MIN_Z: f32 = {fmt_f32(ok[1])}",
        f"pub const OKINAWA_INSET_MAX_X: f32 = {fmt_f32(ok[2])}",
        f"pub const OKINAWA_INSET_MAX_Z: f32 = {fmt_f32(ok[3])}",
        "",
        "// 基本件数・盤面および沖縄インセット境界のアクセサ",
        "pub fn num_prefs() -> u32 { NUM_PREFS }",
        "pub fn map_vert_count() -> u32 { MAP_VERT_COUNT }",
        "pub fn map_tri_index_count() -> u32 { MAP_TRI_INDEX_COUNT }",
        "pub fn map_ring_count() -> u32 { MAP_RING_COUNT }",
        "pub fn map_ring_vert_count() -> u32 { MAP_RING_VERT_COUNT }",
        "",
        "pub fn board_min_x() -> f32 { BOARD_MIN_X }",
        "pub fn board_min_z() -> f32 { BOARD_MIN_Z }",
        "pub fn board_max_x() -> f32 { BOARD_MAX_X }",
        "pub fn board_max_z() -> f32 { BOARD_MAX_Z }",
        "pub fn board_bounds() -> [f32; 4] {",
        "    [BOARD_MIN_X, BOARD_MIN_Z, BOARD_MAX_X, BOARD_MAX_Z]",
        "}",
        "",
        "pub fn okinawa_inset_min_x() -> f32 { OKINAWA_INSET_MIN_X }",
        "pub fn okinawa_inset_min_z() -> f32 { OKINAWA_INSET_MIN_Z }",
        "pub fn okinawa_inset_max_x() -> f32 { OKINAWA_INSET_MAX_X }",
        "pub fn okinawa_inset_max_z() -> f32 { OKINAWA_INSET_MAX_Z }",
        "pub fn okinawa_inset_bounds() -> [f32; 4] {",
        "    [OKINAWA_INSET_MIN_X, OKINAWA_INSET_MIN_Z, OKINAWA_INSET_MAX_X, OKINAWA_INSET_MAX_Z]",
        "}",
        "",
        "// ---------------- 47 都道府県メタデータ配列（pref_idx = JIS code - 1） ----------------",
    ]

    out.extend(emit_array_u32("PREF_REGION_ID", [p["region_id"] for p in prefs]))
    out.extend(emit_array_u32("PREF_COURSE_ID", [p["course_id"] for p in prefs]))
    out.extend(emit_array_u32("PREF_WOOD_ID", [p["wood_id"] for p in prefs]))
    out.extend(emit_array_f32("PREF_CENTER_X", [p["center_x"] for p in prefs]))
    out.extend(emit_array_f32("PREF_CENTER_Z", [p["center_z"] for p in prefs]))
    out.extend(emit_array_f32("PREF_MIN_X", [p["min_x"] for p in prefs]))
    out.extend(emit_array_f32("PREF_MIN_Z", [p["min_z"] for p in prefs]))
    out.extend(emit_array_f32("PREF_MAX_X", [p["max_x"] for p in prefs]))
    out.extend(emit_array_f32("PREF_MAX_Z", [p["max_z"] for p in prefs]))
    out.extend(emit_array_f32("PREF_TRAY_SCALE", [p["tray_scale"] for p in prefs]))
    out.extend(emit_array_f32("PREF_AREA", [p["area"] for p in prefs]))
    out.extend(emit_array_u32("PREF_TRI_START", [p["tri_start"] for p in prefs]))
    out.extend(emit_array_u32("PREF_TRI_COUNT", [p["tri_count"] for p in prefs]))
    out.extend(emit_array_u32("PREF_RING_FIRST", [p["ring_first"] for p in prefs]))
    out.extend(emit_array_u32("PREF_RING_COUNT", [p["ring_count"] for p in prefs]))
    out.extend(emit_array_u32("PREF_ADJ_LO", [p["adj_lo"] for p in prefs], per_line=8))
    out.extend(emit_array_u32("PREF_ADJ_HI", [p["adj_hi"] for p in prefs], per_line=8))

    out.extend([
        "",
        "// 都道府県メタデータ安全アクセサ（範囲外は 0 / 0.0）",
        "pub fn pref_region_id(pref_idx: u32) -> u32 {",
        "    if pref_idx >= NUM_PREFS { return 0 }",
        "    PREF_REGION_ID[pref_idx.to_u64()]",
        "}",
        "pub fn pref_course_id(pref_idx: u32) -> u32 {",
        "    if pref_idx >= NUM_PREFS { return 0 }",
        "    PREF_COURSE_ID[pref_idx.to_u64()]",
        "}",
        "pub fn pref_wood_id(pref_idx: u32) -> u32 {",
        "    if pref_idx >= NUM_PREFS { return 0 }",
        "    PREF_WOOD_ID[pref_idx.to_u64()]",
        "}",
        "pub fn pref_center_x(pref_idx: u32) -> f32 {",
        "    if pref_idx >= NUM_PREFS { return 0.0 }",
        "    PREF_CENTER_X[pref_idx.to_u64()]",
        "}",
        "pub fn pref_center_z(pref_idx: u32) -> f32 {",
        "    if pref_idx >= NUM_PREFS { return 0.0 }",
        "    PREF_CENTER_Z[pref_idx.to_u64()]",
        "}",
        "pub fn pref_min_x(pref_idx: u32) -> f32 {",
        "    if pref_idx >= NUM_PREFS { return 0.0 }",
        "    PREF_MIN_X[pref_idx.to_u64()]",
        "}",
        "pub fn pref_min_z(pref_idx: u32) -> f32 {",
        "    if pref_idx >= NUM_PREFS { return 0.0 }",
        "    PREF_MIN_Z[pref_idx.to_u64()]",
        "}",
        "pub fn pref_max_x(pref_idx: u32) -> f32 {",
        "    if pref_idx >= NUM_PREFS { return 0.0 }",
        "    PREF_MAX_X[pref_idx.to_u64()]",
        "}",
        "pub fn pref_max_z(pref_idx: u32) -> f32 {",
        "    if pref_idx >= NUM_PREFS { return 0.0 }",
        "    PREF_MAX_Z[pref_idx.to_u64()]",
        "}",
        "pub fn pref_tray_scale(pref_idx: u32) -> f32 {",
        "    if pref_idx >= NUM_PREFS { return 1.0 }",
        "    PREF_TRAY_SCALE[pref_idx.to_u64()]",
        "}",
        "pub fn pref_area(pref_idx: u32) -> f32 {",
        "    if pref_idx >= NUM_PREFS { return 0.0 }",
        "    PREF_AREA[pref_idx.to_u64()]",
        "}",
        "pub fn pref_tri_start(pref_idx: u32) -> u32 {",
        "    if pref_idx >= NUM_PREFS { return 0 }",
        "    PREF_TRI_START[pref_idx.to_u64()]",
        "}",
        "pub fn pref_tri_count(pref_idx: u32) -> u32 {",
        "    if pref_idx >= NUM_PREFS { return 0 }",
        "    PREF_TRI_COUNT[pref_idx.to_u64()]",
        "}",
        "pub fn pref_ring_first(pref_idx: u32) -> u32 {",
        "    if pref_idx >= NUM_PREFS { return 0 }",
        "    PREF_RING_FIRST[pref_idx.to_u64()]",
        "}",
        "pub fn pref_ring_count(pref_idx: u32) -> u32 {",
        "    if pref_idx >= NUM_PREFS { return 0 }",
        "    PREF_RING_COUNT[pref_idx.to_u64()]",
        "}",
        "pub fn pref_adj_lo(pref_idx: u32) -> u32 {",
        "    if pref_idx >= NUM_PREFS { return 0 }",
        "    PREF_ADJ_LO[pref_idx.to_u64()]",
        "}",
        "pub fn pref_adj_hi(pref_idx: u32) -> u32 {",
        "    if pref_idx >= NUM_PREFS { return 0 }",
        "    PREF_ADJ_HI[pref_idx.to_u64()]",
        "}",
        "",
        "// ---------------- 共有頂点・三角形・外周リングテーブル ----------------",
        "// 頂点座標 (x, z) と事前計算標高 relief_h（.rodata から直接参照）",
    ])

    out.extend(emit_array_f32("VERT_X", verts_x, per_line=10))
    out.extend(emit_array_f32("VERT_Z", verts_z, per_line=10))
    out.extend(emit_array_f32("VERT_RELIEF_H", verts_h, per_line=10))
    out.extend(emit_array_u32("TRI_INDICES", tri_indices, per_line=15))
    out.extend(emit_array_u32("RING_START", ring_start, per_line=15))
    out.extend(emit_array_u32("RING_LEN", ring_len, per_line=15))
    out.extend(emit_array_u32("RING_VERTS", ring_verts, per_line=15))

    out.extend([
        "",
        "// ジオメトリテーブル安全アクセサ",
        "pub fn vert_x(i: u32) -> f32 {",
        "    if i >= MAP_VERT_COUNT { return 0.0 }",
        "    VERT_X[i.to_u64()]",
        "}",
        "pub fn vert_z(i: u32) -> f32 {",
        "    if i >= MAP_VERT_COUNT { return 0.0 }",
        "    VERT_Z[i.to_u64()]",
        "}",
        "pub fn vert_relief_h(i: u32) -> f32 {",
        "    if i >= MAP_VERT_COUNT { return 0.0 }",
        "    VERT_RELIEF_H[i.to_u64()]",
        "}",
        "pub fn tri_index(i: u32) -> u32 {",
        "    if i >= MAP_TRI_INDEX_COUNT { return 0 }",
        "    TRI_INDICES[i.to_u64()]",
        "}",
        "pub fn ring_start(r: u32) -> u32 {",
        "    if r >= MAP_RING_COUNT { return 0 }",
        "    RING_START[r.to_u64()]",
        "}",
        "pub fn ring_len(r: u32) -> u32 {",
        "    if r >= MAP_RING_COUNT { return 0 }",
        "    RING_LEN[r.to_u64()]",
        "}",
        "pub fn ring_vert(i: u32) -> u32 {",
        "    if i >= MAP_RING_VERT_COUNT { return 0 }",
        "    RING_VERTS[i.to_u64()]",
        "}",
        "",
    ])

    return "\n".join(out)


def main() -> None:
    if not INPUT_JS.exists():
        raise FileNotFoundError(f"入力ファイルが見つかりません: {INPUT_JS}")

    # 1. app12 データの読み込み
    pref_rings_svg = load_app12_rings()

    # 2. 本土トポロジー溶接（近接スナップ + T-junction 頂点挿入）
    weld_mainland_topology(pref_rings_svg)

    # 3. 共有境界アーク単位の簡略化（本土）＋ 沖縄の簡略化
    simplify_mainland_shared_arcs(pref_rings_svg)
    pref_rings_svg[47] = simplify_okinawa(pref_rings_svg[47])

    # 4. 3D ワールド座標変換＆沖縄南西海域インセット配置
    world_rings, transform_meta = transform_to_world(pref_rings_svg)

    # 5. 隣接県グラフの構築と 5 樹種グラフ彩色
    land_adj, full_adj = build_adjacency_graph(world_rings)
    wood_colors = color_wood_5_balanced(full_adj)

    # 6. 海岸線頂点集合（共有県境以外の辺に属する頂点）を特定
    world_edge_owners: Dict[Tuple[Point, Point], Set[int]] = defaultdict(set)
    for c in range(1, 48):
        for ring in world_rings[c]:
            n = len(ring)
            for i in range(n):
                u = ring[i]
                v = ring[(i + 1) % n]
                ek = (u, v) if u < v else (v, u)
                world_edge_owners[ek].add(c)

    coast_verts: Set[Point] = set()
    interior_shared_verts: Set[Point] = set()
    for (u, v), owners in world_edge_owners.items():
        if len(owners) == 1:
            coast_verts.add(u)
            coast_verts.add(v)
        else:
            interior_shared_verts.add(u)
            interior_shared_verts.add(v)

    # 7. グローバル共有頂点テーブルの構築（同じ座標の共有頂点は 1 エントリに統一）
    vert_map: Dict[Point, int] = {}
    verts_x: List[float] = []
    verts_z: List[float] = []
    verts_h: List[float] = []
    coords_list: List[Point] = []

    def get_vert_id(pt: Point, is_okinawa: bool) -> int:
        vid = vert_map.get(pt)
        if vid is not None:
            return vid
        vid = len(verts_x)
        vert_map[pt] = vid
        verts_x.append(pt[0])
        verts_z.append(pt[1])
        # 海岸線と県境の接点は緩やかに減衰させつつ両県で完全に同一標高を共有する
        is_pure_coast = (pt in coast_verts) and (pt not in interior_shared_verts)
        h = compute_relief_height(pt[0], pt[1], is_pure_coast, is_okinawa, transform_meta)
        verts_h.append(h)
        coords_list.append(pt)
        return vid

    # 8. 全 47 都道府県のリング登録・Ear-Clipping・代表点・BBox・面積算出
    tri_indices: List[int] = []
    ring_start: List[int] = []
    ring_len: List[int] = []
    ring_verts: List[int] = []

    pref_raw_spans: Dict[int, float] = {}
    pref_bboxes: Dict[int, Tuple[float, float, float, float]] = {}
    pref_entries: List[Dict[str, object]] = []

    # 先に全県の BBox スパンを集計（tray_scale の中央値正規化のため）
    for c in range(1, 48):
        xs = [p[0] for r in world_rings[c] for p in r]
        zs = [p[1] for r in world_rings[c] for p in r]
        mnx, mxx = min(xs), max(xs)
        mnz, mxz = min(zs), max(zs)
        pref_bboxes[c] = (mnx, mnz, mxx, mxz)
        pref_raw_spans[c] = max(mxx - mnx, mxz - mnz)

    sorted_spans = sorted(pref_raw_spans.values())
    ref_span = sorted_spans[len(sorted_spans) // 2]

    card_by_code = {int(item["code"]): item for item in PREF_CARDS_MASTER}

    for c in range(1, 48):
        card = card_by_code[c]
        rings = world_rings[c]
        is_ok = (c == 47)

        r_first = len(ring_start)
        t_start = len(tri_indices)
        total_area = 0.0
        pref_tri_cnt = 0

        for ring in rings:
            # ワインディング最終保証: 符号付き面積 < 0（上面 +Y 向き・右手側が外側）
            sa = ring_signed_area(ring)
            if sa > 0.0:
                ring = list(reversed(ring))
                sa = -sa
            total_area += abs(sa)

            if ring_has_self_intersection(ring):
                raise RuntimeError(f"自己交差リングを検出しました: code={c}")

            v_ids = [get_vert_id(pt, is_ok) for pt in ring]
            ring_start.append(len(ring_verts))
            ring_len.append(len(v_ids))
            ring_verts.extend(v_ids)

            tris = ear_clip_triangulate(v_ids, coords_list)
            tri_area_sum = 0.0
            for i0, i1, i2 in tris:
                det = tri_det2d(coords_list[i0], coords_list[i1], coords_list[i2])
                if det >= -1e-10:
                    raise RuntimeError(f"非正法線または退化三角形を検出: code={c}, det={det}")
                tri_area_sum += abs(det) * 0.5
                tri_indices.extend((i0, i1, i2))
                pref_tri_cnt += 1

            # 耳切り三角形の面積合計がリング面積と一致することを確認
            if abs(tri_area_sum - abs(sa)) > max(1e-3, abs(sa) * 0.01):
                raise RuntimeError(
                    f"三角形分割面積不一致: code={c}, ring={abs(sa):.5f}, tris={tri_area_sum:.5f}"
                )

        # 最大面積リング（先頭）から内接最大円中心（視覚中心）を算出
        cx, cz, inradius = pole_of_inaccessibility(rings[0], precision=1e-4)
        cx = round(cx, 4)
        cz = round(cz, 4)
        if not point_in_ring(cx, cz, rings[0]):
            raise RuntimeError(f"代表点が最大リング外に出ました: code={c}")

        mnx, mnz, mxx, mxz = pref_bboxes[c]
        span = max(pref_raw_spans[c], 1e-4)
        # トレイ有効内寸 1.0 x 1.0 基準の緩やか正規化（大小の差を自然に残しつつ枠内へ収める）
        size_factor = max(0.72, min(1.15, (span / ref_span) ** 0.16))
        target_display = max(0.56, min(0.92, 0.78 * size_factor))
        tray_scale = round(target_display / span, 4)

        # 隣接ビットマスク（pref_idx = code - 1）
        adj_lo = 0
        adj_hi = 0
        neighbors_sorted = sorted(full_adj[c])
        for nb in neighbors_sorted:
            nb_idx = nb - 1
            if nb_idx < 32:
                adj_lo |= (1 << nb_idx)
            else:
                adj_hi |= (1 << (nb_idx - 32))

        pref_entries.append({
            "code": c,
            "name": card["name"],
            "region_id": int(card["regionId"]),
            "course_id": int(card["courseId"]),
            "wood_id": int(wood_colors[c]),
            "center_x": cx,
            "center_z": cz,
            "inradius": round(inradius, 4),
            "min_x": round(mnx, 4),
            "min_z": round(mnz, 4),
            "max_x": round(mxx, 4),
            "max_z": round(mxz, 4),
            "tray_scale": tray_scale,
            "area": round(total_area, 4),
            "tri_start": t_start,
            "tri_count": pref_tri_cnt,
            "ring_first": r_first,
            "ring_count": len(rings),
            "adj_lo": adj_lo,
            "adj_hi": adj_hi,
            "neighbors": neighbors_sorted,
            "land_neighbors": sorted(land_adj[c]),
        })

    # 9. 盤面全体境界＆沖縄インセット安全マージン検証
    all_min_x = round(min(min(verts_x), OKINAWA_INSET_BOX[0]) - 0.35, 4)
    all_min_z = round(min(min(verts_z), OKINAWA_INSET_BOX[1]) - 0.35, 4)
    all_max_x = round(max(max(verts_x), OKINAWA_INSET_BOX[2]) + 0.35, 4)
    all_max_z = round(max(max(verts_z), OKINAWA_INSET_BOX[3]) + 0.35, 4)

    ok_box = OKINAWA_INSET_BOX
    min_ok_margin = float("inf")
    for p in pref_entries:
        if p["code"] == 47:
            continue
        dx = max(ok_box[0] - p["max_x"], p["min_x"] - ok_box[2], 0.0)
        dz = max(ok_box[1] - p["max_z"], p["min_z"] - ok_box[3], 0.0)
        gap = math.hypot(dx, dz)
        if gap < min_ok_margin:
            min_ok_margin = gap
    if min_ok_margin < 0.45:
        raise RuntimeError(f"沖縄インセット枠の本土マージン不足: {min_ok_margin:.4f} < 0.45")

    # 10. グラフ彩色・カルテネタバレの最終検証
    for c in range(1, 48):
        for nb in full_adj[c]:
            if wood_colors[c] == wood_colors[nb]:
                raise RuntimeError(f"隣接県同士で wood_id が衝突: {c} vs {nb}")

    cards_out: List[Dict[str, object]] = []
    for item in PREF_CARDS_MASTER:
        c = int(item["code"])
        short_name = str(item["shortName"])
        hint = str(item["reverseHint"])
        if short_name in hint:
            raise RuntimeError(f"reverseHint に県名ネタバレ混入: code={c}, hint={hint}")
        cards_out.append({
            "code": c,
            "name": item["name"],
            "shortName": short_name,
            "kana": item["kana"],
            "regionId": int(item["regionId"]),
            "regionName": REGION_NAMES[int(item["regionId"])],
            "courseId": int(item["courseId"]),
            "capital": item["capital"],
            "capitalKana": item["capitalKana"],
            "capitalDiffers": bool(item["capitalDiffers"]),
            "terrainTags": item["terrainTags"],
            "featureTags": item["featureTags"],
            "reverseHint": hint,
            "woodId": int(wood_colors[c]),
            "neighbors": sorted(full_adj[c]),
        })

    # 11. 出力ディレクトリ作成＆3ファイル書き出し（LF 固定・UTF-8）
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    topology_obj = {
        "schema_version": 1,
        "source": "Natural Earth 10m Admin-1 (Public Domain) via site/app12/japan-map-data.js",
        "coordinate_system": "world_xz_y_up_north_neg_z",
        "num_prefs": 47,
        "board_bounds": [all_min_x, all_min_z, all_max_x, all_max_z],
        "okinawa_inset_box": list(OKINAWA_INSET_BOX),
        "okinawa_min_mainland_margin": round(min_ok_margin, 4),
        "stats": {
            "vertex_count": len(verts_x),
            "triangle_count": len(tri_indices) // 3,
            "tri_index_count": len(tri_indices),
            "ring_count": len(ring_start),
            "ring_vert_count": len(ring_verts),
            "wood_counts": [sum(1 for c in range(1, 48) if wood_colors[c] == w) for w in range(5)],
            "relief_h_min": min(verts_h),
            "relief_h_max": max(verts_h),
        },
        "verts_x": verts_x,
        "verts_z": verts_z,
        "verts_relief_h": verts_h,
        "tri_indices": tri_indices,
        "ring_start": ring_start,
        "ring_len": ring_len,
        "ring_verts": ring_verts,
        "prefectures": pref_entries,
    }

    OUT_TOPOLOGY_JSON.write_text(
        json.dumps(topology_obj, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )

    pref_cards_obj = {
        "schema_version": 1,
        "regions": [{"id": i, "name": n} for i, n in enumerate(REGION_NAMES)],
        "woods": [{"id": i, "name": n} for i, n in enumerate(WOOD_NAMES)],
        "courses": [
            {"id": 0, "name": "北海道・東北", "regionIds": [0, 1], "count": 7},
            {"id": 1, "name": "関東", "regionIds": [2], "count": 7},
            {"id": 2, "name": "中部", "regionIds": [3], "count": 9},
            {"id": 3, "name": "近畿", "regionIds": [4], "count": 7},
            {"id": 4, "name": "中国・四国", "regionIds": [5, 6], "count": 9},
            {"id": 5, "name": "九州・沖縄", "regionIds": [7], "count": 8},
        ],
        "prefectures": cards_out,
    }

    OUT_PREF_CARDS_JSON.write_text(
        json.dumps(pref_cards_obj, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )

    blood_src = emit_blood_file(
        topology_obj,
        verts_x,
        verts_z,
        verts_h,
        tri_indices,
        ring_start,
        ring_len,
        ring_verts,
    )
    if "/*" in blood_src:
        raise RuntimeError("生成された Blood ソースに禁止コメント '/*' が含まれています")

    OUT_BLOOD_GEN.write_text(blood_src, encoding="utf-8", newline="\n")

    print(
        f"[app21-data] OK: prefs=47, verts={len(verts_x)}, tris={len(tri_indices)//3}, "
        f"rings={len(ring_start)}, ring_verts={len(ring_verts)}, "
        f"ok_margin={min_ok_margin:.3f}, wood_counts={topology_obj['stats']['wood_counts']}, "
        f"relief=[{min(verts_h):.3f}, {max(verts_h):.3f}]"
    )


if __name__ == "__main__":
    main()
