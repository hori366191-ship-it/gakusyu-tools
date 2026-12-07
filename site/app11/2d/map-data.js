/* 邨ｱ荳 2D 譛画ｩ溷渚蠢懊・繝・・ v2 窶・險ｭ險域ｸ医∩繧ｹ繝代う繝ｳ驟咲ｽｮ・・58 迚ｩ雉ｪ / 162 蜿榊ｿ・/ 蟄､遶・269・噂n * 逕滓・繝・・繧ｿ縲ょｺｧ讓吶・ world 蠎ｧ讓呻ｼ・x・峨よ焔邱ｨ髮・＠縺ｪ縺・・n */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RP2DV2_MAP = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  return {
 "meta": {
  "version": "2026-12-08.3",
  "compoundCount": 427,
  "connectedCount": 158,
  "isolatedCount": 269,
  "reactionCount": 162,
  "islandCount": 6,
  "nodeW": 192,
  "nodeH": 132,
  "gapX": 108,
  "gapY": 110,
  "worldW": 5368,
  "worldH": 3314,
  "primaryCount": 84,
  "primaryDisplayCount": 88,
  "primaryReactionCount": 80
 },
 "islands": [
  {
   "id": "aliphatic",
   "title": "脂肪族の基本",
   "note": "アルカン・アルケン・アルキン・アルコール・カルボニル",
   "x": 0,
   "y": 0,
   "w": 1736,
   "h": 1738,
   "cols": 6,
   "rows": 7,
   "colorIndex": 0
  },
  {
   "id": "sugar",
   "title": "糖類",
   "note": "単糖・二糖・多糖",
   "x": 0,
   "y": 1818,
   "w": 1136,
   "h": 770,
   "cols": 4,
   "rows": 3,
   "colorIndex": 3
  },
  {
   "id": "aromatic",
   "title": "芳香族化合物",
   "note": "ベンゼン環・フェノール類・窒素化合物",
   "x": 1816,
   "y": 0,
   "w": 1736,
   "h": 1496,
   "cols": 6,
   "rows": 6,
   "colorIndex": 1
  },
  {
   "id": "amino",
   "title": "アミノ酸・タンパク質",
   "note": "アミノ酸・ペプチド・タンパク質",
   "x": 1816,
   "y": 1818,
   "w": 836,
   "h": 770,
   "cols": 3,
   "rows": 3,
   "colorIndex": 4
  },
  {
   "id": "lipid",
   "title": "油脂・カルボン酸・エステル",
   "note": "脂肪酸・油脂・セッケン・二価カルボン酸・低分子エステル",
   "x": 3632,
   "y": 0,
   "w": 1736,
   "h": 1254,
   "cols": 6,
   "rows": 5,
   "colorIndex": 2
  },
  {
   "id": "polymer",
   "title": "高分子・材料",
   "note": "合成高分子・天然高分子と単量体",
   "x": 3632,
   "y": 1818,
   "w": 1736,
   "h": 1496,
   "cols": 6,
   "rows": 6,
   "colorIndex": 5
  }
 ],
 "nodes": [
  {
   "id": "acetone",
   "name": "アセトン（プロパン-2-オン）",
   "label": "アセトン",
   "formula": "C3H6O",
   "island": "aliphatic",
   "tier": "primary",
   "x": 22,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 0,
   "builder": "../app10/index.html?mode=chain&family=ketone&cpartial=3&shape=d-methanex2-c3&focus=acetone"
  },
  {
   "id": "propan-2-ol",
   "name": "プロパン-2-オール（2-プロパノール）",
   "label": "プロパン-2-オール",
   "formula": "C3H8O",
   "island": "aliphatic",
   "tier": "primary",
   "x": 322,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 1,
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=3&shape=d-propane-c3&focus=propan-2-ol"
  },
  {
   "id": "iodoform",
   "name": "ヨードホルム（トリヨードメタン）",
   "label": "ヨードホルム",
   "formula": "CHI3",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 622,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 2,
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=1&shape=d-methane-c1&focus=iodoform"
  },
  {
   "id": "ethanal",
   "name": "エタナール（アセトアルデヒド）",
   "label": "エタナール",
   "formula": "C2H4O",
   "island": "aliphatic",
   "tier": "primary",
   "x": 922,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 3,
   "builder": "../app10/index.html?mode=chain&family=aldehyde&cpartial=2&shape=d-methane-c2&focus=ethanal"
  },
  {
   "id": "acetic-acid",
   "name": "酢酸（エタン酸）",
   "label": "酢酸",
   "formula": "C2H4O2",
   "island": "aliphatic",
   "tier": "primary",
   "x": 1222,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 4,
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=2&shape=d-methane-c2&focus=acetic-acid"
  },
  {
   "id": "acetic-anhydride",
   "name": "無水酢酸",
   "label": "無水酢酸",
   "formula": "C4H6O3",
   "island": "aliphatic",
   "tier": "primary",
   "x": 1522,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 5,
   "builder": "../app10/index.html?mode=chain&family=anhydride&cpartial=4&shape=d-methanex2-c4&focus=acetic-anhydride"
  },
  {
   "id": "propyne",
   "name": "プロピン（メチルアセチレン）",
   "label": "プロピン",
   "formula": "C3H4",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 22,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 0,
   "builder": "../app10/index.html?mode=chain&family=alkyne&cpartial=3&shape=d-propyne-c3&focus=propyne"
  },
  {
   "id": "propene",
   "name": "プロペン（プロピレン）",
   "label": "プロペン",
   "formula": "C3H6",
   "island": "aliphatic",
   "tier": "primary",
   "x": 322,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 1,
   "builder": "../app10/index.html?mode=chain&family=alkene&cpartial=3&shape=d-propene-c3&focus=propene"
  },
  {
   "id": "diethyl-ether",
   "name": "ジエチルエーテル（エトキシエタン）",
   "label": "ジエチルエーテル",
   "formula": "C4H10O",
   "island": "aliphatic",
   "tier": "primary",
   "x": 622,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 2,
   "builder": "../app10/index.html?mode=chain&family=ether&cpartial=4&shape=d-ethanex2-c4&focus=diethyl-ether"
  },
  {
   "id": "ethanol",
   "name": "エタノール",
   "label": "エタノール",
   "formula": "C2H6O",
   "island": "aliphatic",
   "tier": "primary",
   "x": 922,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 3,
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=2&shape=d-ethane-c2&focus=ethanol"
  },
  {
   "id": "ethyl-acetate",
   "name": "酢酸エチル",
   "label": "酢酸エチル",
   "formula": "C4H8O2",
   "island": "aliphatic",
   "tier": "primary",
   "x": 1222,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 4,
   "builder": "../app10/index.html?mode=chain&family=ester&cpartial=4&shape=d-ethane%2Bmethane-c4&focus=ethyl-acetate"
  },
  {
   "id": "sodium-acetate",
   "name": "酢酸ナトリウム",
   "label": "酢酸ナトリウム",
   "formula": "C2H3NaO2",
   "island": "aliphatic",
   "tier": "primary",
   "x": 1522,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 5,
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=carboxylate-salt&focus=sodium-acetate"
  },
  {
   "id": "1,2-dibromoethane",
   "name": "1,2-ジブロモエタン（二臭化エチレン）",
   "label": "1,2-ジブロモエタン",
   "formula": "C2H4Br2",
   "island": "aliphatic",
   "tier": "primary",
   "x": 22,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 0,
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=2&shape=d-ethane-c2&focus=1%2C2-dibromoethane"
  },
  {
   "id": "propane",
   "name": "プロパン",
   "label": "プロパン",
   "formula": "C3H8",
   "island": "aliphatic",
   "tier": "primary",
   "x": 322,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 1,
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=3&shape=d-propane-c3&focus=propane"
  },
  {
   "id": "bromoethane",
   "name": "ブロモエタン（臭化エチル）",
   "label": "ブロモエタン",
   "formula": "C2H5Br",
   "island": "aliphatic",
   "tier": "primary",
   "x": 622,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 2,
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=2&shape=d-ethane-c2&focus=bromoethane"
  },
  {
   "id": "ethene",
   "name": "エテン（エチレン）",
   "label": "エテン",
   "formula": "C2H4",
   "island": "aliphatic",
   "tier": "primary",
   "x": 922,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 3,
   "builder": "../app10/index.html?mode=chain&family=alkene&cpartial=2&shape=d-ethene-c2&focus=ethene"
  },
  {
   "id": "ethane",
   "name": "エタン",
   "label": "エタン",
   "formula": "C2H6",
   "island": "aliphatic",
   "tier": "primary",
   "x": 1222,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 4,
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=2&shape=d-ethane-c2&focus=ethane"
  },
  {
   "id": "methane",
   "name": "メタン",
   "label": "メタン",
   "formula": "CH4",
   "island": "aliphatic",
   "tier": "primary",
   "x": 1522,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 5,
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=1&shape=d-methane-c1&focus=methane"
  },
  {
   "id": "sodium-methoxide",
   "name": "ナトリウムメトキシド（メトキシドナトリウム）",
   "label": "ナトリウムメトキシド",
   "formula": "CH3NaO",
   "island": "aliphatic",
   "tier": "primary",
   "x": 22,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=alkoxide&focus=sodium-methoxide"
  },
  {
   "id": "formic-acid",
   "name": "ギ酸（メタン酸）",
   "label": "ギ酸",
   "formula": "CH2O2",
   "island": "aliphatic",
   "tier": "primary",
   "x": 322,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 1,
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=1&shape=d-h-c1&focus=formic-acid"
  },
  {
   "id": "bromoethene",
   "name": "ブロモエテン（臭化ビニル）",
   "label": "ブロモエテン",
   "formula": "C2H3Br",
   "island": "aliphatic",
   "tier": "primary",
   "x": 622,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 2,
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=2&shape=d-ethene-c2&focus=bromoethene"
  },
  {
   "id": "ethyne",
   "name": "エチン（アセチレン）",
   "label": "エチン",
   "formula": "C2H2",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 922,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 3,
   "builder": "../app10/index.html?mode=chain&family=alkyne&cpartial=2&shape=d-ethyne-c2&focus=ethyne"
  },
  {
   "id": "silver-acetylide",
   "name": "銀アセチリド",
   "label": "銀アセチリド",
   "formula": "C2Ag2",
   "island": "aliphatic",
   "tier": "primary",
   "x": 1222,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 4,
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=acetylide&focus=silver-acetylide"
  },
  {
   "id": "chloromethane",
   "name": "クロロメタン（塩化メチル）",
   "label": "クロロメタン",
   "formula": "CH3Cl",
   "island": "aliphatic",
   "tier": "primary",
   "x": 1522,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 5,
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=1&shape=d-methane-c1&focus=chloromethane"
  },
  {
   "id": "methanol",
   "name": "メタノール",
   "label": "メタノール",
   "formula": "CH4O",
   "island": "aliphatic",
   "tier": "primary",
   "x": 22,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 0,
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=1&shape=d-methane-c1&focus=methanol"
  },
  {
   "id": "formaldehyde",
   "name": "ホルムアルデヒド（メタナール）",
   "label": "ホルムアルデヒド",
   "formula": "CH2O",
   "island": "aliphatic",
   "tier": "primary",
   "x": 322,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 1,
   "builder": "../app10/index.html?mode=chain&family=aldehyde&cpartial=1&shape=d-h-c1&focus=formaldehyde"
  },
  {
   "id": "cyclohexane",
   "name": "シクロヘキサン",
   "label": "シクロヘキサン",
   "formula": "C6H12",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 622,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 2,
   "builder": "../app10/index.html?mode=ring&system=cyclohexane&preset=none&focus=cyclohexane"
  },
  {
   "id": "copper-i-acetylide",
   "name": "銅(I)アセチリド",
   "label": "銅(I)アセチリド",
   "formula": "C2Cu2",
   "island": "aliphatic",
   "tier": "primary",
   "x": 922,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=acetylide&focus=copper-i-acetylide"
  },
  {
   "id": "1,2-dibromoethene",
   "name": "1,2-ジブロモエテン（1,2-ジブロモエチレン）",
   "label": "1,2-ジブロモエテン",
   "formula": "C2H2Br2",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 1222,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 4,
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=2&shape=d-ethene-c2&focus=1%2C2-dibromoethene"
  },
  {
   "id": "butan-1-ol",
   "name": "ブタン-1-オール（1-ブタノール）",
   "label": "ブタン-1-オール",
   "formula": "C4H10O",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 1522,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 5,
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=4&shape=d-butane-c4&focus=butan-1-ol"
  },
  {
   "id": "3-methylbutan-1-ol",
   "name": "3-メチルブタン-1-オール（イソアミルアルコール）",
   "label": "3-メチルブタン-1-…",
   "formula": "C5H12O",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 322,
   "y": 1254,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 1,
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=5&shape=d-isopentane-c5&focus=3-methylbutan-1-ol"
  },
  {
   "id": "sodium-ethoxide",
   "name": "ナトリウムエトキシド（エトキシドナトリウム）",
   "label": "ナトリウムエトキシド",
   "formula": "C2H5NaO",
   "island": "aliphatic",
   "tier": "primary",
   "x": 622,
   "y": 1254,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=alkoxide&focus=sodium-ethoxide"
  },
  {
   "id": "propionic-acid",
   "name": "プロピオン酸（プロパン酸）",
   "label": "プロピオン酸",
   "formula": "C3H6O2",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 922,
   "y": 1254,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 3,
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=3&shape=d-ethane-c3&focus=propionic-acid"
  },
  {
   "id": "1,1,2,2-tetrabromoethane",
   "name": "1,1,2,2-テトラブロモエタン",
   "label": "1,1,2,2-テトラ…",
   "formula": "C2H2Br4",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 1222,
   "y": 1254,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 4,
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=2&shape=d-ethane-c2&focus=1%2C1%2C2%2C2-tetrabromoethane"
  },
  {
   "id": "butanal",
   "name": "ブタナール（酪酸アルデヒド）",
   "label": "ブタナール",
   "formula": "C4H8O",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 1522,
   "y": 1254,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 5,
   "builder": "../app10/index.html?mode=chain&family=aldehyde&cpartial=4&shape=d-propane-c4&focus=butanal"
  },
  {
   "id": "isobutene",
   "name": "2-メチルプロペン（イソブテン）",
   "label": "2-メチルプロペン",
   "formula": "C4H8",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 22,
   "y": 1496,
   "w": 192,
   "h": 132,
   "row": 6,
   "col": 0,
   "builder": "../app10/index.html?mode=chain&family=alkene&cpartial=4&shape=d-isobutene-c4&focus=isobutene"
  },
  {
   "id": "2-methylpropan-2-ol",
   "name": "2-メチルプロパン-2-オール（tert-ブタノール）",
   "label": "2-メチルプロパン-2…",
   "formula": "C4H10O",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 322,
   "y": 1496,
   "w": 192,
   "h": 132,
   "row": 6,
   "col": 1,
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=4&shape=d-isobutane-c4&focus=2-methylpropan-2-ol"
  },
  {
   "id": "2-chloro-2-methylpropane",
   "name": "2-クロロ-2-メチルプロパン（tert-ブチルクロリド）",
   "label": "2-クロロ-2-メチル…",
   "formula": "C4H9Cl",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 622,
   "y": 1496,
   "w": 192,
   "h": 132,
   "row": 6,
   "col": 2,
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=4&shape=d-isobutane-c4&focus=2-chloro-2-methylpropane"
  },
  {
   "id": "propanal",
   "name": "プロパナール（プロピオンアルデヒド）",
   "label": "プロパナール",
   "formula": "C3H6O",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 922,
   "y": 1496,
   "w": 192,
   "h": 132,
   "row": 6,
   "col": 3,
   "builder": "../app10/index.html?mode=chain&family=aldehyde&cpartial=3&shape=d-ethane-c3&focus=propanal"
  },
  {
   "id": "propan-1-ol",
   "name": "プロパン-1-オール（1-プロパノール）",
   "label": "プロパン-1-オール",
   "formula": "C3H8O",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 1222,
   "y": 1496,
   "w": 192,
   "h": 132,
   "row": 6,
   "col": 4,
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=3&shape=d-propane-c3&focus=propan-1-ol"
  },
  {
   "id": "butanoic-acid",
   "name": "酪酸（ブタン酸）",
   "label": "酪酸",
   "formula": "C4H8O2",
   "island": "aliphatic",
   "tier": "secondary",
   "x": 1522,
   "y": 1496,
   "w": 192,
   "h": 132,
   "row": 6,
   "col": 5,
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=4&shape=d-propane-c4&focus=butanoic-acid"
  },
  {
   "id": "sodium-benzoate",
   "name": "安息香酸ナトリウム",
   "label": "安息香酸ナトリウム",
   "formula": "C7H5NaO2",
   "island": "aromatic",
   "tier": "primary",
   "x": 1838,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=carboxylate-salt&focus=sodium-benzoate"
  },
  {
   "id": "acetanilide",
   "name": "アセトアニリド",
   "label": "アセトアニリド",
   "formula": "C8H9NO",
   "island": "aromatic",
   "tier": "primary",
   "x": 2138,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 1,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-nhcoch3x1&focus=acetanilide"
  },
  {
   "id": "2,4,6-tribromophenol",
   "name": "2,4,6-トリブロモフェノール",
   "label": "2,4,6-トリブロモ…",
   "formula": "C6H3Br3O",
   "island": "aromatic",
   "tier": "primary",
   "x": 2438,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 2,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-brx3_ohx1&focus=2%2C4%2C6-tribromophenol"
  },
  {
   "id": "o-xylene",
   "name": "o-キシレン（1,2-ジメチルベンゼン）",
   "label": "o-キシレン",
   "formula": "C8H10",
   "island": "aromatic",
   "tier": "secondary",
   "x": 3038,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 4,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch3x2&focus=o-xylene"
  },
  {
   "id": "phthalic-acid",
   "name": "フタル酸（ベンゼン-1,2-ジカルボン酸）",
   "label": "フタル酸",
   "formula": "C8H6O4",
   "island": "aromatic",
   "tier": "primary",
   "x": 3338,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 5,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-coohx2&focus=phthalic-acid"
  },
  {
   "id": "benzoic-acid",
   "name": "安息香酸（ベンゼンカルボン酸）",
   "label": "安息香酸",
   "formula": "C7H6O2",
   "island": "aromatic",
   "tier": "primary",
   "x": 1838,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 0,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-coohx1&focus=benzoic-acid"
  },
  {
   "id": "toluene",
   "name": "トルエン（メチルベンゼン）",
   "label": "トルエン",
   "formula": "C7H8",
   "island": "aromatic",
   "tier": "secondary",
   "x": 2138,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 1,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch3x1&focus=toluene"
  },
  {
   "id": "sodium-benzenesulfonate",
   "name": "ベンゼンスルホン酸ナトリウム",
   "label": "ベンゼンスルホン酸ナト…",
   "formula": "C6H5NaO3S",
   "island": "aromatic",
   "tier": "secondary",
   "x": 2438,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=phenoxide-sulfonate&focus=sodium-benzenesulfonate"
  },
  {
   "id": "benzenesulfonic-acid",
   "name": "ベンゼンスルホン酸",
   "label": "ベンゼンスルホン酸",
   "formula": "C6H6O3S",
   "island": "aromatic",
   "tier": "primary",
   "x": 2738,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 3,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-so3hx1&focus=benzenesulfonic-acid"
  },
  {
   "id": "phenolphthalein",
   "name": "フェノールフタレイン",
   "label": "フェノールフタレイン",
   "formula": "C20H14O4",
   "island": "aromatic",
   "tier": "primary",
   "x": 3038,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 4,
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=phenolphthalein"
  },
  {
   "id": "phthalic-anhydride",
   "name": "無水フタル酸",
   "label": "無水フタル酸",
   "formula": "C8H4O3",
   "island": "aromatic",
   "tier": "primary",
   "x": 3338,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 5,
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=phthalic-anhydride"
  },
  {
   "id": "benzaldehyde",
   "name": "ベンズアルデヒド（安息香アルデヒド）",
   "label": "ベンズアルデヒド",
   "formula": "C7H6O",
   "island": "aromatic",
   "tier": "primary",
   "x": 1838,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 0,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-chox1&focus=benzaldehyde"
  },
  {
   "id": "benzyl-alcohol",
   "name": "ベンジルアルコール（ベンゼンメタノール）",
   "label": "ベンジルアルコール",
   "formula": "C7H8O",
   "island": "aromatic",
   "tier": "primary",
   "x": 2138,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 1,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch2ohx1&focus=benzyl-alcohol"
  },
  {
   "id": "sodium-phenoxide",
   "name": "ナトリウムフェノキシド（フェノキシドナトリウム）",
   "label": "ナトリウムフェノキシド",
   "formula": "C6H5NaO",
   "island": "aromatic",
   "tier": "primary",
   "x": 2438,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=phenoxide-sulfonate&focus=sodium-phenoxide"
  },
  {
   "id": "sodium-salicylate",
   "name": "サリチル酸ナトリウム",
   "label": "サリチル酸ナトリウム",
   "formula": "C7H5NaO3",
   "island": "aromatic",
   "tier": "secondary",
   "x": 2738,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=carboxylate-salt&focus=sodium-salicylate"
  },
  {
   "id": "salicylic-acid",
   "name": "サリチル酸（2-ヒドロキシ安息香酸）",
   "label": "サリチル酸",
   "formula": "C7H6O3",
   "island": "aromatic",
   "tier": "primary",
   "x": 3038,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 4,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-coohx1_ohx1&focus=salicylic-acid"
  },
  {
   "id": "aspirin",
   "name": "アセチルサリチル酸（アスピリン）",
   "label": "アセチルサリチル酸",
   "formula": "C9H8O4",
   "island": "aromatic",
   "tier": "primary",
   "x": 3338,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 5,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-coohx1_ococh3x1&focus=aspirin"
  },
  {
   "id": "picric-acid",
   "name": "ピクリン酸（2,4,6-トリニトロフェノール）",
   "label": "ピクリン酸",
   "formula": "C6H3N3O7",
   "island": "aromatic",
   "tier": "primary",
   "x": 2138,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 1,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-no2x3_ohx1&focus=picric-acid"
  },
  {
   "id": "phenol",
   "name": "フェノール",
   "label": "フェノール",
   "formula": "C6H6O",
   "island": "aromatic",
   "tier": "primary",
   "x": 2438,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 2,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ohx1&focus=phenol"
  },
  {
   "id": "cumene-hydroperoxide",
   "name": "クメンヒドロペルオキシド（クミルヒドロペルオキシド）",
   "label": "クメンヒドロペルオキシド",
   "formula": "C9H12O2",
   "island": "aromatic",
   "tier": "primary",
   "x": 2738,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 3,
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=cumene-hydroperoxide"
  },
  {
   "id": "methyl-salicylate",
   "name": "サリチル酸メチル（2-ヒドロキシ安息香酸メチル）",
   "label": "サリチル酸メチル",
   "formula": "C8H8O3",
   "island": "aromatic",
   "tier": "primary",
   "x": 3038,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 4,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-cooch3x1_ohx1&focus=methyl-salicylate"
  },
  {
   "id": "ethylbenzene",
   "name": "エチルベンゼン",
   "label": "エチルベンゼン",
   "formula": "C8H10",
   "island": "aromatic",
   "tier": "primary",
   "x": 3338,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 5,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-c2h5x1&focus=ethylbenzene"
  },
  {
   "id": "phenyl-acetate",
   "name": "酢酸フェニル（フェニルエタノアート）",
   "label": "酢酸フェニル",
   "formula": "C8H8O2",
   "island": "aromatic",
   "tier": "secondary",
   "x": 1838,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 0,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ococh3x1&focus=phenyl-acetate"
  },
  {
   "id": "p-hydroxyazobenzene",
   "name": "p-ヒドロキシアゾベンゼン（p-フェニルアゾフェノール）",
   "label": "p-ヒドロキシアゾベン…",
   "formula": "C12H10N2O",
   "island": "aromatic",
   "tier": "primary",
   "x": 2138,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 1,
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=p-hydroxyazobenzene"
  },
  {
   "id": "benzenediazonium-chloride",
   "name": "塩化ベンゼンジアゾニウム",
   "label": "塩化ベンゼンジアゾニウム",
   "formula": "C6H5ClN2",
   "island": "aromatic",
   "tier": "primary",
   "x": 2438,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 2,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=tray&focus=benzenediazonium-chloride"
  },
  {
   "id": "cumene",
   "name": "クメン（イソプロピルベンゼン）",
   "label": "クメン",
   "formula": "C9H12",
   "island": "aromatic",
   "tier": "primary",
   "x": 2738,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 3,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch_ch3_2x1&focus=cumene"
  },
  {
   "id": "chlorobenzene",
   "name": "クロロベンゼン",
   "label": "クロロベンゼン",
   "formula": "C6H5Cl",
   "island": "aromatic",
   "tier": "primary",
   "x": 3038,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 4,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-clx1&focus=chlorobenzene"
  },
  {
   "id": "styrene",
   "name": "スチレン（ビニルベンゼン）",
   "label": "スチレン",
   "formula": "C8H8",
   "island": "aromatic",
   "tier": "primary",
   "x": 3338,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 5,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch_ch2x1&focus=styrene"
  },
  {
   "id": "p-xylene",
   "name": "p-キシレン（1,4-ジメチルベンゼン）",
   "label": "p-キシレン",
   "formula": "C8H10",
   "island": "aromatic",
   "tier": "primary",
   "x": 1838,
   "y": 1254,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 0,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch3x2&focus=p-xylene"
  },
  {
   "id": "aniline-hydrochloride",
   "name": "アニリン塩酸塩（塩化アニリニウム）",
   "label": "アニリン塩酸塩",
   "formula": "C6H8ClN",
   "island": "aromatic",
   "tier": "primary",
   "x": 2138,
   "y": 1254,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 1,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=tray&focus=aniline-hydrochloride"
  },
  {
   "id": "aniline",
   "name": "アニリン（アミノベンゼン）",
   "label": "アニリン",
   "formula": "C6H7N",
   "island": "aromatic",
   "tier": "primary",
   "x": 2438,
   "y": 1254,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 2,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-nh2x1&focus=aniline"
  },
  {
   "id": "nitrobenzene",
   "name": "ニトロベンゼン",
   "label": "ニトロベンゼン",
   "formula": "C6H5NO2",
   "island": "aromatic",
   "tier": "primary",
   "x": 2738,
   "y": 1254,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 3,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-no2x1&focus=nitrobenzene"
  },
  {
   "id": "benzene",
   "name": "ベンゼン",
   "label": "ベンゼン",
   "formula": "C6H6",
   "island": "aromatic",
   "tier": "primary",
   "x": 3038,
   "y": 1254,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 4,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=none&focus=benzene"
  },
  {
   "id": "hexachlorocyclohexane",
   "name": "ヘキサクロロシクロヘキサン（BHC）",
   "label": "ヘキサクロロシクロヘキ…",
   "formula": "C6H6Cl6",
   "island": "aromatic",
   "tier": "primary",
   "x": 3338,
   "y": 1254,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 5,
   "builder": "../app10/index.html?mode=ring&system=cyclohexane&preset=tray&focus=hexachlorocyclohexane"
  },
  {
   "id": "methyl-acetate",
   "name": "酢酸メチル",
   "label": "酢酸メチル",
   "formula": "C3H6O2",
   "island": "lipid",
   "tier": "secondary",
   "x": 3654,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 0,
   "builder": "../app10/index.html?mode=chain&family=ester&cpartial=3&shape=d-methanex2-c3&focus=methyl-acetate"
  },
  {
   "id": "butyl-acetate",
   "name": "酢酸ブチル",
   "label": "酢酸ブチル",
   "formula": "C6H12O2",
   "island": "lipid",
   "tier": "secondary",
   "x": 4254,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 2,
   "builder": "../app10/index.html?mode=chain&family=ester&cpartial=6&shape=d-butane%2Bmethane-c6&focus=butyl-acetate"
  },
  {
   "id": "methyl-propionate",
   "name": "プロピオン酸メチル（プロパン酸メチル）",
   "label": "プロピオン酸メチル",
   "formula": "C4H8O2",
   "island": "lipid",
   "tier": "secondary",
   "x": 4554,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 3,
   "builder": "../app10/index.html?mode=chain&family=ester&cpartial=4&shape=d-ethane%2Bmethane-c4&focus=methyl-propionate"
  },
  {
   "id": "ethyl-formate",
   "name": "ギ酸エチル（メタン酸エチル）",
   "label": "ギ酸エチル",
   "formula": "C3H6O2",
   "island": "lipid",
   "tier": "secondary",
   "x": 4854,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 4,
   "builder": "../app10/index.html?mode=chain&family=ester&cpartial=3&shape=d-ethane%2Bh-c3&focus=ethyl-formate"
  },
  {
   "id": "ethyl-propionate",
   "name": "プロピオン酸エチル（プロパン酸エチル）",
   "label": "プロピオン酸エチル",
   "formula": "C5H10O2",
   "island": "lipid",
   "tier": "secondary",
   "x": 5154,
   "y": 44,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 5,
   "builder": "../app10/index.html?mode=chain&family=ester&cpartial=5&shape=d-ethanex2-c5&focus=ethyl-propionate"
  },
  {
   "id": "dimethyl-oxalate",
   "name": "シュウ酸ジメチル（ジメチルオキサラート）",
   "label": "シュウ酸ジメチル",
   "formula": "C4H6O4",
   "island": "lipid",
   "tier": "secondary",
   "x": 3654,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 0,
   "builder": "../app10/index.html?mode=chain&family=ester&cpartial=4&shape=d-methanex2-c4&focus=dimethyl-oxalate"
  },
  {
   "id": "sodium-stearate",
   "name": "ステアリン酸ナトリウム",
   "label": "ステアリン酸ナトリウム",
   "formula": "C18H35NaO2",
   "island": "lipid",
   "tier": "primary",
   "x": 3954,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=soap&family=fatty-acid-salt&focus=sodium-stearate"
  },
  {
   "id": "linoleic-acid",
   "name": "リノール酸（シス,シス-9,12-オクタデカジエン酸）",
   "label": "リノール酸",
   "formula": "C18H32O2",
   "island": "lipid",
   "tier": "secondary",
   "x": 4254,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=lipid&family=fatty-acid&focus=linoleic-acid"
  },
  {
   "id": "trilinolein",
   "name": "トリリノレイン（リノール酸グリセリド）",
   "label": "トリリノレイン",
   "formula": "C57H98O6",
   "island": "lipid",
   "tier": "secondary",
   "x": 4554,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=lipid&family=triglyceride&focus=trilinolein"
  },
  {
   "id": "methyl-formate",
   "name": "ギ酸メチル（メタン酸メチル）",
   "label": "ギ酸メチル",
   "formula": "C2H4O2",
   "island": "lipid",
   "tier": "secondary",
   "x": 4854,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 4,
   "builder": "../app10/index.html?mode=chain&family=ester&cpartial=2&shape=d-h%2Bmethane-c2&focus=methyl-formate"
  },
  {
   "id": "sodium-oleate",
   "name": "オレイン酸ナトリウム",
   "label": "オレイン酸ナトリウム",
   "formula": "C18H33NaO2",
   "island": "lipid",
   "tier": "secondary",
   "x": 5154,
   "y": 286,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 5,
   "builder": "../app10/index.html?mode=other&category=soap&family=fatty-acid-salt&focus=sodium-oleate"
  },
  {
   "id": "oxalic-acid",
   "name": "シュウ酸（エタン二酸）",
   "label": "シュウ酸",
   "formula": "C2H2O4",
   "island": "lipid",
   "tier": "secondary",
   "x": 3654,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 0,
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=2&shape=d-direct-c2&focus=oxalic-acid"
  },
  {
   "id": "stearic-acid",
   "name": "ステアリン酸（オクタデカン酸）",
   "label": "ステアリン酸",
   "formula": "C18H36O2",
   "island": "lipid",
   "tier": "primary",
   "x": 3954,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=lipid&family=fatty-acid&focus=stearic-acid"
  },
  {
   "id": "tristearin",
   "name": "トリステアリン（ステアリン酸グリセリド）",
   "label": "トリステアリン",
   "formula": "C57H110O6",
   "island": "lipid",
   "tier": "primary",
   "x": 4254,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=lipid&family=triglyceride&focus=tristearin"
  },
  {
   "id": "glycerol",
   "name": "グリセリン（プロパン-1,2,3-トリオール）",
   "label": "グリセリン",
   "formula": "C3H8O3",
   "island": "lipid",
   "tier": "primary",
   "x": 4554,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 3,
   "builder": "../app10/index.html?mode=chain&family=polyol&cpartial=3&shape=d-propane-c3&focus=glycerol"
  },
  {
   "id": "triolein",
   "name": "トリオレイン（オレイン酸グリセリド）",
   "label": "トリオレイン",
   "formula": "C57H104O6",
   "island": "lipid",
   "tier": "primary",
   "x": 4854,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 4,
   "builder": "../app10/index.html?mode=other&category=lipid&family=triglyceride&focus=triolein"
  },
  {
   "id": "oleic-acid",
   "name": "オレイン酸（シス-9-オクタデセン酸）",
   "label": "オレイン酸",
   "formula": "C18H34O2",
   "island": "lipid",
   "tier": "secondary",
   "x": 5154,
   "y": 528,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 5,
   "builder": "../app10/index.html?mode=other&category=lipid&family=fatty-acid&focus=oleic-acid"
  },
  {
   "id": "isoamyl-acetate",
   "name": "酢酸イソアミル",
   "label": "酢酸イソアミル",
   "formula": "C7H14O2",
   "island": "lipid",
   "tier": "secondary",
   "x": 3654,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 0,
   "builder": "../app10/index.html?mode=chain&family=ester&cpartial=7&shape=d-isopentane%2Bmethane-c7&focus=isoamyl-acetate"
  },
  {
   "id": "maleic-anhydride",
   "name": "無水マレイン酸",
   "label": "無水マレイン酸",
   "formula": "C4H2O3",
   "island": "lipid",
   "tier": "primary",
   "x": 3954,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 1,
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=maleic-anhydride"
  },
  {
   "id": "maleic-acid",
   "name": "マレイン酸（シス-ブテン二酸）",
   "label": "マレイン酸",
   "formula": "C4H4O4",
   "island": "lipid",
   "tier": "primary",
   "x": 4254,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 2,
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=4&shape=d-ethene-c4&focus=maleic-acid"
  },
  {
   "id": "tripalmitin",
   "name": "トリパルミチン（パルミチン酸グリセリド）",
   "label": "トリパルミチン",
   "formula": "C51H98O6",
   "island": "lipid",
   "tier": "secondary",
   "x": 4554,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=lipid&family=triglyceride&focus=tripalmitin"
  },
  {
   "id": "sodium-palmitate",
   "name": "パルミチン酸ナトリウム",
   "label": "パルミチン酸ナトリウム",
   "formula": "C16H31NaO2",
   "island": "lipid",
   "tier": "secondary",
   "x": 4854,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 4,
   "builder": "../app10/index.html?mode=other&category=soap&family=fatty-acid-salt&focus=sodium-palmitate"
  },
  {
   "id": "ethyl-butyrate",
   "name": "酪酸エチル（ブタン酸エチル）",
   "label": "酪酸エチル",
   "formula": "C6H12O2",
   "island": "lipid",
   "tier": "secondary",
   "x": 5154,
   "y": 770,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 5,
   "builder": "../app10/index.html?mode=chain&family=ester&cpartial=6&shape=d-ethane%2Bpropane-c6&focus=ethyl-butyrate"
  },
  {
   "id": "adipoyl-chloride",
   "name": "アジピン酸ジクロリド",
   "label": "アジピン酸ジクロリド",
   "formula": "C6H8Cl2O2",
   "island": "lipid",
   "tier": "secondary",
   "x": 3654,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 0,
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=6&shape=d-butane-c6&focus=adipoyl-chloride"
  },
  {
   "id": "triacetin",
   "name": "トリアセチン（グリセリン三酢酸エステル）",
   "label": "トリアセチン",
   "formula": "C9H14O6",
   "island": "lipid",
   "tier": "secondary",
   "x": 4254,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 2,
   "builder": "../app10/index.html?mode=chain&family=ester&cpartial=9&shape=d-methanex3%2Bpropane-c9&focus=triacetin"
  },
  {
   "id": "palmitic-acid",
   "name": "パルミチン酸（ヘキサデカン酸）",
   "label": "パルミチン酸",
   "formula": "C16H32O2",
   "island": "lipid",
   "tier": "secondary",
   "x": 4554,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=lipid&family=fatty-acid&focus=palmitic-acid"
  },
  {
   "id": "ethylene-glycol",
   "name": "エチレングリコール（エタン-1,2-ジオール）",
   "label": "エチレングリコール",
   "formula": "C2H6O2",
   "island": "lipid",
   "tier": "primary",
   "x": 5154,
   "y": 1012,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 5,
   "builder": "../app10/index.html?mode=chain&family=polyol&cpartial=2&shape=d-ethane-c2&focus=ethylene-glycol"
  },
  {
   "id": "mannose",
   "name": "マンノース",
   "label": "マンノース",
   "formula": "C6H12O6",
   "island": "sugar",
   "tier": "secondary",
   "x": 22,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=sugar&family=monosaccharide&focus=mannose"
  },
  {
   "id": "fructose",
   "name": "フルクトース（果糖）",
   "label": "フルクトース",
   "formula": "C6H12O6",
   "island": "sugar",
   "tier": "primary",
   "x": 322,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=sugar&family=monosaccharide&focus=fructose"
  },
  {
   "id": "sorbitol",
   "name": "ソルビトール（グルシトール）",
   "label": "ソルビトール",
   "formula": "C6H14O6",
   "island": "sugar",
   "tier": "secondary",
   "x": 622,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=sugar&family=sugar-alcohol&focus=sorbitol"
  },
  {
   "id": "cellulose-nitrate",
   "name": "セルロースナイトレート（ニトロセルロース）",
   "label": "セルロースナイトレート",
   "formula": "組成依存",
   "island": "sugar",
   "tier": "secondary",
   "x": 922,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=sugar&family=cellulose-derivative&focus=cellulose-nitrate"
  },
  {
   "id": "galactose",
   "name": "ガラクトース",
   "label": "ガラクトース",
   "formula": "C6H12O6",
   "island": "sugar",
   "tier": "secondary",
   "x": 22,
   "y": 2104,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=sugar&family=monosaccharide&focus=galactose"
  },
  {
   "id": "sucrose",
   "name": "スクロース（ショ糖）",
   "label": "スクロース",
   "formula": "C12H22O11",
   "island": "sugar",
   "tier": "primary",
   "x": 322,
   "y": 2104,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=sugar&family=disaccharide&focus=sucrose"
  },
  {
   "id": "glucose",
   "name": "グルコース（ブドウ糖）",
   "label": "グルコース",
   "formula": "C6H12O6",
   "island": "sugar",
   "tier": "primary",
   "x": 622,
   "y": 2104,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=sugar&family=monosaccharide&focus=glucose"
  },
  {
   "id": "cellulose",
   "name": "セルロース",
   "label": "セルロース",
   "formula": "(C6H10O5)n",
   "island": "sugar",
   "tier": "secondary",
   "x": 922,
   "y": 2104,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=sugar&family=polysaccharide&focus=cellulose"
  },
  {
   "id": "lactose",
   "name": "ラクトース（乳糖）",
   "label": "ラクトース",
   "formula": "C12H22O11",
   "island": "sugar",
   "tier": "secondary",
   "x": 22,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=sugar&family=disaccharide&focus=lactose"
  },
  {
   "id": "starch",
   "name": "デンプン（アミロース）",
   "label": "デンプン",
   "formula": "(C6H10O5)n",
   "island": "sugar",
   "tier": "primary",
   "x": 322,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=sugar&family=polysaccharide&focus=starch"
  },
  {
   "id": "maltose",
   "name": "マルトース（麦芽糖）",
   "label": "マルトース",
   "formula": "C12H22O11",
   "island": "sugar",
   "tier": "primary",
   "x": 622,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=sugar&family=disaccharide&focus=maltose"
  },
  {
   "id": "cellulose-acetate",
   "name": "セルロースアセテート（酢酸セルロース）",
   "label": "セルロースアセテート",
   "formula": "組成依存",
   "island": "sugar",
   "tier": "secondary",
   "x": 922,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=sugar&family=cellulose-derivative&focus=cellulose-acetate"
  },
  {
   "id": "cysteine",
   "name": "システイン",
   "label": "システイン",
   "formula": "C3H7NO2S",
   "island": "amino",
   "tier": "secondary",
   "x": 1838,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=cysteine"
  },
  {
   "id": "protein",
   "name": "タンパク質（ポリペプチド）",
   "label": "タンパク質",
   "formula": "R依存",
   "island": "amino",
   "tier": "secondary",
   "x": 2138,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=protein"
  },
  {
   "id": "6-aminohexanoic-acid",
   "name": "6-アミノヘキサン酸",
   "label": "6-アミノヘキサン酸",
   "formula": "C6H13NO2",
   "island": "amino",
   "tier": "secondary",
   "x": 2438,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=6-aminohexanoic-acid"
  },
  {
   "id": "cystine",
   "name": "シスチン",
   "label": "シスチン",
   "formula": "C6H12N2O4S2",
   "island": "amino",
   "tier": "secondary",
   "x": 1838,
   "y": 2104,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=cystine"
  },
  {
   "id": "alanylglycine",
   "name": "アラニルグリシン",
   "label": "アラニルグリシン",
   "formula": "C5H10N2O3",
   "island": "amino",
   "tier": "secondary",
   "x": 2138,
   "y": 2104,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=amino&family=peptide&focus=alanylglycine"
  },
  {
   "id": "alanine",
   "name": "アラニン",
   "label": "アラニン",
   "formula": "C3H7NO2",
   "island": "amino",
   "tier": "primary",
   "x": 2438,
   "y": 2104,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=alanine"
  },
  {
   "id": "glycylglycine",
   "name": "グリシルグリシン",
   "label": "グリシルグリシン",
   "formula": "C4H8N2O3",
   "island": "amino",
   "tier": "secondary",
   "x": 1838,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=amino&family=peptide&focus=glycylglycine"
  },
  {
   "id": "glycine",
   "name": "グリシン",
   "label": "グリシン",
   "formula": "C2H5NO2",
   "island": "amino",
   "tier": "primary",
   "x": 2138,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=glycine"
  },
  {
   "id": "glycylalanine",
   "name": "グリシルアラニン",
   "label": "グリシルアラニン",
   "formula": "C5H10N2O3",
   "island": "amino",
   "tier": "primary",
   "x": 2438,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=amino&family=peptide&focus=glycylalanine"
  },
  {
   "id": "vinyl-chloride",
   "name": "塩化ビニル（クロロエテン）",
   "label": "塩化ビニル",
   "formula": "C2H3Cl",
   "island": "polymer",
   "tier": "primary",
   "x": 3654,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=vinyl-chloride"
  },
  {
   "id": "pvc",
   "name": "ポリ塩化ビニル（PVC）",
   "label": "ポリ塩化ビニル",
   "formula": "(C2H3Cl)n",
   "island": "polymer",
   "tier": "primary",
   "x": 3954,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=pvc"
  },
  {
   "id": "tetrafluoroethylene",
   "name": "テトラフルオロエチレン",
   "label": "テトラフルオロエチレン",
   "formula": "C2F4",
   "island": "polymer",
   "tier": "secondary",
   "x": 4254,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=tetrafluoroethylene"
  },
  {
   "id": "ptfe",
   "name": "ポリテトラフルオロエチレン（PTFE）",
   "label": "ポリテトラフルオロエチ…",
   "formula": "(C2F4)n",
   "island": "polymer",
   "tier": "secondary",
   "x": 4554,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=ptfe"
  },
  {
   "id": "vinyl-acetate",
   "name": "酢酸ビニル",
   "label": "酢酸ビニル",
   "formula": "C4H6O2",
   "island": "polymer",
   "tier": "secondary",
   "x": 4854,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 4,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=vinyl-acetate"
  },
  {
   "id": "pvac",
   "name": "ポリ酢酸ビニル（PVAc）",
   "label": "ポリ酢酸ビニル",
   "formula": "(C4H6O2)n",
   "island": "polymer",
   "tier": "secondary",
   "x": 5154,
   "y": 1862,
   "w": 192,
   "h": 132,
   "row": 0,
   "col": 5,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=pvac"
  },
  {
   "id": "methyl-methacrylate",
   "name": "メタクリル酸メチル（MMA）",
   "label": "メタクリル酸メチル",
   "formula": "C5H8O2",
   "island": "polymer",
   "tier": "secondary",
   "x": 3654,
   "y": 2104,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=methyl-methacrylate"
  },
  {
   "id": "pmma",
   "name": "ポリメタクリル酸メチル（PMMA）",
   "label": "ポリメタクリル酸メチル",
   "formula": "(C5H8O2)n",
   "island": "polymer",
   "tier": "secondary",
   "x": 3954,
   "y": 2104,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=pmma"
  },
  {
   "id": "acrylonitrile",
   "name": "アクリロニトリル",
   "label": "アクリロニトリル",
   "formula": "C3H3N",
   "island": "polymer",
   "tier": "secondary",
   "x": 4254,
   "y": 2104,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=acrylonitrile"
  },
  {
   "id": "pan",
   "name": "ポリアクリロニトリル（PAN）",
   "label": "ポリアクリロニトリル",
   "formula": "(C3H3N)n",
   "island": "polymer",
   "tier": "secondary",
   "x": 4554,
   "y": 2104,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=pan"
  },
  {
   "id": "pva",
   "name": "ポリビニルアルコール（PVA）",
   "label": "ポリビニルアルコール",
   "formula": "(C2H4O)n",
   "island": "polymer",
   "tier": "secondary",
   "x": 5154,
   "y": 2104,
   "w": 192,
   "h": 132,
   "row": 1,
   "col": 5,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=pva"
  },
  {
   "id": "br",
   "name": "ポリブタジエン（BR）",
   "label": "ポリブタジエン",
   "formula": "(C4H6)n",
   "island": "polymer",
   "tier": "secondary",
   "x": 3654,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=synthetic-rubber&focus=br"
  },
  {
   "id": "butadiene",
   "name": "1,3-ブタジエン",
   "label": "1,3-ブタジエン",
   "formula": "C4H6",
   "island": "polymer",
   "tier": "secondary",
   "x": 3954,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=butadiene"
  },
  {
   "id": "sbr",
   "name": "スチレン-ブタジエンゴム（SBR）",
   "label": "スチレン-ブタジエンゴム",
   "formula": "組成依存",
   "island": "polymer",
   "tier": "secondary",
   "x": 4254,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=synthetic-rubber&focus=sbr"
  },
  {
   "id": "chloroprene",
   "name": "クロロプレン（2-クロロ-1,3-ブタジエン）",
   "label": "クロロプレン",
   "formula": "C4H5Cl",
   "island": "polymer",
   "tier": "secondary",
   "x": 4554,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=chloroprene"
  },
  {
   "id": "chloroprene-rubber",
   "name": "クロロプレンゴム（CR）",
   "label": "クロロプレンゴム",
   "formula": "(C4H5Cl)n",
   "island": "polymer",
   "tier": "secondary",
   "x": 4854,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 4,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=synthetic-rubber&focus=chloroprene-rubber"
  },
  {
   "id": "vinylon",
   "name": "ビニロン（部分ホルマール化ポリビニルアルコール）",
   "label": "ビニロン",
   "formula": "組成依存",
   "island": "polymer",
   "tier": "primary",
   "x": 5154,
   "y": 2346,
   "w": 192,
   "h": 132,
   "row": 2,
   "col": 5,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=engineering-plastic&focus=vinylon"
  },
  {
   "id": "isoprene",
   "name": "イソプレン（2-メチル-1,3-ブタジエン）",
   "label": "イソプレン",
   "formula": "C5H8",
   "island": "polymer",
   "tier": "secondary",
   "x": 3654,
   "y": 2588,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=isoprene"
  },
  {
   "id": "iir",
   "name": "ブチルゴム（IIR、イソブチレン-イソプレン共重合体）",
   "label": "ブチルゴム",
   "formula": "組成依存",
   "island": "polymer",
   "tier": "secondary",
   "x": 3954,
   "y": 2588,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=synthetic-rubber&focus=iir"
  },
  {
   "id": "caprolactam",
   "name": "ε-カプロラクタム",
   "label": "ε-カプロラクタム",
   "formula": "C6H11NO",
   "island": "polymer",
   "tier": "primary",
   "x": 4254,
   "y": 2588,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=caprolactam"
  },
  {
   "id": "nylon6",
   "name": "ナイロン-6",
   "label": "ナイロン-6",
   "formula": "(C6H11NO)n",
   "island": "polymer",
   "tier": "primary",
   "x": 4554,
   "y": 2588,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=nylon6"
  },
  {
   "id": "adipic-acid",
   "name": "アジピン酸（ヘキサン二酸）",
   "label": "アジピン酸",
   "formula": "C6H10O4",
   "island": "polymer",
   "tier": "primary",
   "x": 4854,
   "y": 2588,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 4,
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=6&shape=d-butane-c6&focus=adipic-acid"
  },
  {
   "id": "nylon66",
   "name": "ナイロン-6,6",
   "label": "ナイロン-6,6",
   "formula": "(C12H22N2O2)n",
   "island": "polymer",
   "tier": "primary",
   "x": 5154,
   "y": 2588,
   "w": 192,
   "h": 132,
   "row": 3,
   "col": 5,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=nylon66"
  },
  {
   "id": "terephthalic-acid",
   "name": "テレフタル酸（ベンゼン-1,4-ジカルボン酸）",
   "label": "テレフタル酸",
   "formula": "C8H6O4",
   "island": "polymer",
   "tier": "primary",
   "x": 3654,
   "y": 2830,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 0,
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-coohx2&focus=terephthalic-acid"
  },
  {
   "id": "pet",
   "name": "ポリエチレンテレフタラート（PET）",
   "label": "ポリエチレンテレフタラ…",
   "formula": "(C10H8O4)n",
   "island": "polymer",
   "tier": "primary",
   "x": 3954,
   "y": 2830,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=pet"
  },
  {
   "id": "urea",
   "name": "尿素",
   "label": "尿素",
   "formula": "CH4N2O",
   "island": "polymer",
   "tier": "secondary",
   "x": 4254,
   "y": 2830,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=urea"
  },
  {
   "id": "urea-resin",
   "name": "尿素樹脂（ユリア樹脂）",
   "label": "尿素樹脂",
   "formula": "組成依存",
   "island": "polymer",
   "tier": "secondary",
   "x": 4554,
   "y": 2830,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=thermosetting&focus=urea-resin"
  },
  {
   "id": "melamine",
   "name": "メラミン",
   "label": "メラミン",
   "formula": "C3H6N6",
   "island": "polymer",
   "tier": "secondary",
   "x": 4854,
   "y": 2830,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 4,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=melamine"
  },
  {
   "id": "hexamethylenediamine",
   "name": "ヘキサメチレンジアミン",
   "label": "ヘキサメチレンジアミン",
   "formula": "C6H16N2",
   "island": "polymer",
   "tier": "primary",
   "x": 5154,
   "y": 2830,
   "w": 192,
   "h": 132,
   "row": 4,
   "col": 5,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=hexamethylenediamine"
  },
  {
   "id": "polyethylene",
   "name": "ポリエチレン",
   "label": "ポリエチレン",
   "formula": "(C2H4)n",
   "island": "polymer",
   "tier": "primary",
   "x": 3654,
   "y": 3072,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 0,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=polyethylene"
  },
  {
   "id": "polypropylene",
   "name": "ポリプロピレン",
   "label": "ポリプロピレン",
   "formula": "(C3H6)n",
   "island": "polymer",
   "tier": "primary",
   "x": 3954,
   "y": 3072,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 1,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=polypropylene"
  },
  {
   "id": "polystyrene",
   "name": "ポリスチレン",
   "label": "ポリスチレン",
   "formula": "(C8H8)n",
   "island": "polymer",
   "tier": "primary",
   "x": 4254,
   "y": 3072,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 2,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=polystyrene"
  },
  {
   "id": "polyacetylene",
   "name": "ポリアセチレン",
   "label": "ポリアセチレン",
   "formula": "(C2H2)n",
   "island": "polymer",
   "tier": "primary",
   "x": 4554,
   "y": 3072,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 3,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=conductive&focus=polyacetylene"
  },
  {
   "id": "melamine-resin",
   "name": "メラミン樹脂",
   "label": "メラミン樹脂",
   "formula": "組成依存",
   "island": "polymer",
   "tier": "secondary",
   "x": 4854,
   "y": 3072,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 4,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=thermosetting&focus=melamine-resin"
  },
  {
   "id": "phenol-resin",
   "name": "フェノール樹脂（フェノール-ホルムアルデヒド樹脂）",
   "label": "フェノール樹脂",
   "formula": "組成依存",
   "island": "polymer",
   "tier": "secondary",
   "x": 5154,
   "y": 3072,
   "w": 192,
   "h": 132,
   "row": 5,
   "col": 5,
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=thermosetting&focus=phenol-resin"
  }
 ],
 "edges": [
  {
   "id": "acetone--propan-2-ol",
   "from": "acetone",
   "to": "propan-2-ol",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     214,
     96
    ],
    [
     322,
     96
    ]
   ],
   "labelPos": {
    "x": 268,
    "y": 83,
    "anchor": "middle"
   },
   "label": "還元",
   "type": "reduction",
   "lane": -14,
   "reactionIds": [
    "acetone-reduction"
   ],
   "tier": "secondary"
  },
  {
   "id": "propan-2-ol--acetone",
   "from": "propan-2-ol",
   "to": "acetone",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     322,
     124
    ],
    [
     214,
     124
    ]
   ],
   "labelPos": {
    "x": 268,
    "y": 111,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 14,
   "reactionIds": [
    "propan-2-ol-oxidation",
    "propan-2-ol-cuo-oxidation"
   ],
   "tier": "primary"
  },
  {
   "id": "propyne--acetone",
   "from": "propyne",
   "to": "acetone",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     118,
     286
    ],
    [
     118,
     176
    ]
   ],
   "labelPos": {
    "x": 138,
    "y": 231,
    "anchor": "middle"
   },
   "label": "水和",
   "type": "hydration",
   "lane": 0,
   "reactionIds": [
    "propyne-hydration"
   ],
   "tier": "secondary"
  },
  {
   "id": "propan-2-ol--iodoform",
   "from": "propan-2-ol",
   "to": "iodoform",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     514,
     110
    ],
    [
     622,
     110
    ]
   ],
   "labelPos": {
    "x": 568,
    "y": 97,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 0,
   "reactionIds": [
    "propan-2-ol-iodoform"
   ],
   "tier": "secondary"
  },
  {
   "id": "propene--propan-2-ol",
   "from": "propene",
   "to": "propan-2-ol",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     418,
     286
    ],
    [
     418,
     176
    ]
   ],
   "labelPos": {
    "x": 438,
    "y": 231,
    "anchor": "middle"
   },
   "label": "水和",
   "type": "hydration",
   "lane": 0,
   "reactionIds": [
    "propene-hydration"
   ],
   "tier": "primary"
  },
  {
   "id": "ethanal--acetic-acid",
   "from": "ethanal",
   "to": "acetic-acid",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     1114,
     110
    ],
    [
     1222,
     110
    ]
   ],
   "labelPos": {
    "x": 1168,
    "y": 97,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 0,
   "reactionIds": [
    "ethanal-oxidation-acetic"
   ],
   "tier": "primary"
  },
  {
   "id": "ethanal--ethanol",
   "from": "ethanal",
   "to": "ethanol",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1004,
     176
    ],
    [
     1004,
     286
    ]
   ],
   "labelPos": {
    "x": 1024,
    "y": 231,
    "anchor": "middle"
   },
   "label": "還元",
   "type": "reduction",
   "lane": -14,
   "reactionIds": [
    "ethanal-reduction"
   ],
   "tier": "secondary"
  },
  {
   "id": "ethanol--ethanal",
   "from": "ethanol",
   "to": "ethanal",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1032,
     286
    ],
    [
     1032,
     176
    ]
   ],
   "labelPos": {
    "x": 1052,
    "y": 231,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 14,
   "reactionIds": [
    "ethanol-oxidation-ethanal",
    "ethanol-cuo-oxidation",
    "ethanol-dichromate-oxidation-ethanal"
   ],
   "tier": "primary"
  },
  {
   "id": "acetic-acid--acetic-anhydride",
   "from": "acetic-acid",
   "to": "acetic-anhydride",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     1414,
     96
    ],
    [
     1522,
     96
    ]
   ],
   "labelPos": {
    "x": 1468,
    "y": 83,
    "anchor": "middle"
   },
   "label": "縮合",
   "type": "condensation",
   "lane": -14,
   "reactionIds": [
    "acetic-acid-anhydride"
   ],
   "tier": "primary"
  },
  {
   "id": "acetic-anhydride--acetic-acid",
   "from": "acetic-anhydride",
   "to": "acetic-acid",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     1522,
     124
    ],
    [
     1414,
     124
    ]
   ],
   "labelPos": {
    "x": 1468,
    "y": 111,
    "anchor": "middle"
   },
   "label": "置換",
   "type": "substitution",
   "lane": 14,
   "reactionIds": [
    "cellulose-acetylation",
    "acetic-anhydride-hydrolysis"
   ],
   "tier": "secondary"
  },
  {
   "id": "acetic-acid--ethyl-acetate",
   "from": "acetic-acid",
   "to": "ethyl-acetate",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1304,
     176
    ],
    [
     1304,
     286
    ]
   ],
   "labelPos": {
    "x": 1531.5,
    "y": 231,
    "anchor": "middle"
   },
   "label": "エステル化",
   "type": "esterification",
   "lane": -14,
   "reactionIds": [
    "acetic-acid-ethanol-esterification"
   ],
   "tier": "primary"
  },
  {
   "id": "ethyl-acetate--acetic-acid",
   "from": "ethyl-acetate",
   "to": "acetic-acid",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1332,
     286
    ],
    [
     1332,
     176
    ]
   ],
   "labelPos": {
    "x": 1361,
    "y": 247,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 14,
   "reactionIds": [
    "ethyl-acetate-hydrolysis"
   ],
   "tier": "primary"
  },
  {
   "id": "propene--propane",
   "from": "propene",
   "to": "propane",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     418,
     418
    ],
    [
     418,
     528
    ]
   ],
   "labelPos": {
    "x": 447,
    "y": 473,
    "anchor": "middle"
   },
   "label": "水素付加",
   "type": "hydrogenation",
   "lane": 0,
   "reactionIds": [
    "propene-hydrogenation"
   ],
   "tier": "primary"
  },
  {
   "id": "ethanol--diethyl-ether",
   "from": "ethanol",
   "to": "diethyl-ether",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     922,
     352
    ],
    [
     814,
     352
    ]
   ],
   "labelPos": {
    "x": 868,
    "y": 339,
    "anchor": "middle"
   },
   "label": "縮合",
   "type": "condensation",
   "lane": 0,
   "reactionIds": [
    "ethanol-dehydration-ether"
   ],
   "tier": "primary"
  },
  {
   "id": "ethanol--ethyl-acetate",
   "from": "ethanol",
   "to": "ethyl-acetate",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     1114,
     338
    ],
    [
     1222,
     338
    ]
   ],
   "labelPos": {
    "x": 1168,
    "y": 325,
    "anchor": "middle"
   },
   "label": "エステル化",
   "type": "esterification",
   "lane": -14,
   "reactionIds": [
    "acetic-acid-ethanol-esterification"
   ],
   "tier": "primary"
  },
  {
   "id": "ethyl-acetate--ethanol",
   "from": "ethyl-acetate",
   "to": "ethanol",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     1222,
     366
    ],
    [
     1114,
     366
    ]
   ],
   "labelPos": {
    "x": 1168,
    "y": 353,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 14,
   "reactionIds": [
    "ethyl-acetate-hydrolysis",
    "ethyl-acetate-saponification"
   ],
   "tier": "secondary"
  },
  {
   "id": "ethanol--ethene",
   "from": "ethanol",
   "to": "ethene",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1004,
     418
    ],
    [
     1004,
     528
    ]
   ],
   "labelPos": {
    "x": 1024,
    "y": 473,
    "anchor": "middle"
   },
   "label": "脱離",
   "type": "elimination",
   "lane": -14,
   "reactionIds": [
    "ethanol-dehydration-ethene"
   ],
   "tier": "primary"
  },
  {
   "id": "ethene--ethanol",
   "from": "ethene",
   "to": "ethanol",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1032,
     528
    ],
    [
     1032,
     418
    ]
   ],
   "labelPos": {
    "x": 1052,
    "y": 473,
    "anchor": "middle"
   },
   "label": "水和",
   "type": "hydration",
   "lane": 14,
   "reactionIds": [
    "ethene-hydration"
   ],
   "tier": "primary"
  },
  {
   "id": "ethyl-acetate--sodium-acetate",
   "from": "ethyl-acetate",
   "to": "sodium-acetate",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     1414,
     352
    ],
    [
     1522,
     352
    ]
   ],
   "labelPos": {
    "x": 1468,
    "y": 339,
    "anchor": "middle"
   },
   "label": "けん化",
   "type": "saponification",
   "lane": 0,
   "reactionIds": [
    "ethyl-acetate-saponification"
   ],
   "tier": "secondary"
  },
  {
   "id": "sodium-acetate--methane",
   "from": "sodium-acetate",
   "to": "methane",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1618,
     418
    ],
    [
     1618,
     528
    ]
   ],
   "labelPos": {
    "x": 1638,
    "y": 473,
    "anchor": "middle"
   },
   "label": "分解",
   "type": "decomposition",
   "lane": 0,
   "reactionIds": [
    "sodium-acetate-decarboxylation"
   ],
   "tier": "primary"
  },
  {
   "id": "ethene--bromoethane",
   "from": "ethene",
   "to": "bromoethane",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     922,
     594
    ],
    [
     814,
     594
    ]
   ],
   "labelPos": {
    "x": 868,
    "y": 581,
    "anchor": "middle"
   },
   "label": "付加",
   "type": "addition",
   "lane": 0,
   "reactionIds": [
    "ethene-hydrogen-bromide"
   ],
   "tier": "primary"
  },
  {
   "id": "ethene--ethane",
   "from": "ethene",
   "to": "ethane",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     1114,
     594
    ],
    [
     1222,
     594
    ]
   ],
   "labelPos": {
    "x": 1168,
    "y": 581,
    "anchor": "middle"
   },
   "label": "水素付加",
   "type": "hydrogenation",
   "lane": 0,
   "reactionIds": [
    "ethene-hydrogenation"
   ],
   "tier": "primary"
  },
  {
   "id": "ethyne--ethene",
   "from": "ethyne",
   "to": "ethene",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1018,
     770
    ],
    [
     1018,
     660
    ]
   ],
   "labelPos": {
    "x": 1047,
    "y": 715,
    "anchor": "middle"
   },
   "label": "水素付加",
   "type": "hydrogenation",
   "lane": 0,
   "reactionIds": [
    "ethyne-partial-hydrogenation"
   ],
   "tier": "primary"
  },
  {
   "id": "methane--chloromethane",
   "from": "methane",
   "to": "chloromethane",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1618,
     660
    ],
    [
     1618,
     770
    ]
   ],
   "labelPos": {
    "x": 1656,
    "y": 715,
    "anchor": "middle"
   },
   "label": "ラジカル置換",
   "type": "radical-substitution",
   "lane": 0,
   "reactionIds": [
    "methane-chlorination"
   ],
   "tier": "primary"
  },
  {
   "id": "methanol--sodium-methoxide",
   "from": "methanol",
   "to": "sodium-methoxide",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     118,
     1012
    ],
    [
     118,
     902
    ]
   ],
   "labelPos": {
    "x": 147,
    "y": 957,
    "anchor": "middle"
   },
   "label": "金属反応",
   "type": "metal-reaction",
   "lane": 0,
   "reactionIds": [
    "methanol-sodium"
   ],
   "tier": "primary"
  },
  {
   "id": "formaldehyde--formic-acid",
   "from": "formaldehyde",
   "to": "formic-acid",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     418,
     1012
    ],
    [
     418,
     902
    ]
   ],
   "labelPos": {
    "x": 438,
    "y": 957,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 0,
   "reactionIds": [
    "formaldehyde-oxidation-formic"
   ],
   "tier": "primary"
  },
  {
   "id": "ethyne--bromoethene",
   "from": "ethyne",
   "to": "bromoethene",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     922,
     836
    ],
    [
     814,
     836
    ]
   ],
   "labelPos": {
    "x": 868,
    "y": 823,
    "anchor": "middle"
   },
   "label": "付加",
   "type": "addition",
   "lane": 0,
   "reactionIds": [
    "ethyne-hydrogen-bromide"
   ],
   "tier": "primary"
  },
  {
   "id": "ethyne--silver-acetylide",
   "from": "ethyne",
   "to": "silver-acetylide",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     1114,
     836
    ],
    [
     1222,
     836
    ]
   ],
   "labelPos": {
    "x": 1168,
    "y": 823,
    "anchor": "middle"
   },
   "label": "沈殿",
   "type": "precipitation",
   "lane": 0,
   "reactionIds": [
    "ethyne-silver-acetylide"
   ],
   "tier": "primary"
  },
  {
   "id": "ethyne--copper-i-acetylide",
   "from": "ethyne",
   "to": "copper-i-acetylide",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1018,
     902
    ],
    [
     1018,
     1012
    ]
   ],
   "labelPos": {
    "x": 1018,
    "y": 957,
    "anchor": "middle"
   },
   "label": "沈殿",
   "type": "precipitation",
   "lane": 0,
   "reactionIds": [
    "ethyne-copper-acetylide"
   ],
   "tier": "primary"
  },
  {
   "id": "methanol--formaldehyde",
   "from": "methanol",
   "to": "formaldehyde",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     214,
     1078
    ],
    [
     322,
     1078
    ]
   ],
   "labelPos": {
    "x": 268,
    "y": 1065,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 0,
   "reactionIds": [
    "methanol-oxidation-formaldehyde",
    "methanol-cuo-oxidation"
   ],
   "tier": "primary"
  },
  {
   "id": "1,2-dibromoethene--1,1,2,2-tetrabromoethane",
   "from": "1,2-dibromoethene",
   "to": "1,1,2,2-tetrabromoethane",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1318,
     1144
    ],
    [
     1318,
     1254
    ]
   ],
   "labelPos": {
    "x": 1338,
    "y": 1199,
    "anchor": "middle"
   },
   "label": "付加",
   "type": "addition",
   "lane": 0,
   "reactionIds": [
    "dibromoethene-bromine-addition"
   ],
   "tier": "secondary"
  },
  {
   "id": "butan-1-ol--butanal",
   "from": "butan-1-ol",
   "to": "butanal",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1604,
     1144
    ],
    [
     1604,
     1254
    ]
   ],
   "labelPos": {
    "x": 1624,
    "y": 1199,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": -14,
   "reactionIds": [
    "butan-1-ol-oxidation"
   ],
   "tier": "secondary"
  },
  {
   "id": "butanal--butan-1-ol",
   "from": "butanal",
   "to": "butan-1-ol",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1632,
     1254
    ],
    [
     1632,
     1144
    ]
   ],
   "labelPos": {
    "x": 1652,
    "y": 1199,
    "anchor": "middle"
   },
   "label": "還元",
   "type": "reduction",
   "lane": 14,
   "reactionIds": [
    "butanal-reduction"
   ],
   "tier": "secondary"
  },
  {
   "id": "propanal--propionic-acid",
   "from": "propanal",
   "to": "propionic-acid",
   "island": "aliphatic",
   "orientation": "v",
   "points": [
    [
     1018,
     1496
    ],
    [
     1018,
     1386
    ]
   ],
   "labelPos": {
    "x": 1038,
    "y": 1441,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 0,
   "reactionIds": [
    "propanal-oxidation"
   ],
   "tier": "secondary"
  },
  {
   "id": "2-methylpropan-2-ol--isobutene",
   "from": "2-methylpropan-2-ol",
   "to": "isobutene",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     322,
     1562
    ],
    [
     214,
     1562
    ]
   ],
   "labelPos": {
    "x": 268,
    "y": 1549,
    "anchor": "middle"
   },
   "label": "脱水",
   "type": "elimination",
   "lane": 0,
   "reactionIds": [
    "2-methylpropan-2-ol-dehydration"
   ],
   "tier": "secondary"
  },
  {
   "id": "2-methylpropan-2-ol--2-chloro-2-methylpropane",
   "from": "2-methylpropan-2-ol",
   "to": "2-chloro-2-methylpropane",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     514,
     1562
    ],
    [
     622,
     1562
    ]
   ],
   "labelPos": {
    "x": 568,
    "y": 1549,
    "anchor": "middle"
   },
   "label": "置換",
   "type": "substitution",
   "lane": 0,
   "reactionIds": [
    "2-methylpropan-2-ol-hydrogen-chloride"
   ],
   "tier": "secondary"
  },
  {
   "id": "propanal--propan-1-ol",
   "from": "propanal",
   "to": "propan-1-ol",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     1114,
     1548
    ],
    [
     1222,
     1548
    ]
   ],
   "labelPos": {
    "x": 1168,
    "y": 1535,
    "anchor": "middle"
   },
   "label": "還元",
   "type": "reduction",
   "lane": -14,
   "reactionIds": [
    "propanal-reduction"
   ],
   "tier": "secondary"
  },
  {
   "id": "propan-1-ol--propanal",
   "from": "propan-1-ol",
   "to": "propanal",
   "island": "aliphatic",
   "orientation": "h",
   "points": [
    [
     1222,
     1576
    ],
    [
     1114,
     1576
    ]
   ],
   "labelPos": {
    "x": 1168,
    "y": 1563,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 14,
   "reactionIds": [
    "propan-1-ol-oxidation"
   ],
   "tier": "secondary"
  },
  {
   "id": "sodium-benzoate--benzoic-acid",
   "from": "sodium-benzoate",
   "to": "benzoic-acid",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     1920,
     176
    ],
    [
     1920,
     286
    ]
   ],
   "labelPos": {
    "x": 1940,
    "y": 231,
    "anchor": "middle"
   },
   "label": "中和",
   "type": "neutralization",
   "lane": -14,
   "reactionIds": [
    "sodium-benzoate-acidification"
   ],
   "tier": "secondary"
  },
  {
   "id": "benzoic-acid--sodium-benzoate",
   "from": "benzoic-acid",
   "to": "sodium-benzoate",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     1948,
     286
    ],
    [
     1948,
     176
    ]
   ],
   "labelPos": {
    "x": 1968,
    "y": 231,
    "anchor": "middle"
   },
   "label": "中和",
   "type": "neutralization",
   "lane": 14,
   "reactionIds": [
    "benzoic-acid-neutralization"
   ],
   "tier": "primary"
  },
  {
   "id": "o-xylene--phthalic-acid",
   "from": "o-xylene",
   "to": "phthalic-acid",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     3230,
     110
    ],
    [
     3338,
     110
    ]
   ],
   "labelPos": {
    "x": 3284,
    "y": 97,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 0,
   "reactionIds": [
    "aromatic-side-chain-oxidation-o-xylene-phthalic-acid"
   ],
   "tier": "secondary"
  },
  {
   "id": "phthalic-acid--phthalic-anhydride",
   "from": "phthalic-acid",
   "to": "phthalic-anhydride",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     3420,
     176
    ],
    [
     3420,
     286
    ]
   ],
   "labelPos": {
    "x": 3440,
    "y": 231,
    "anchor": "middle"
   },
   "label": "縮合",
   "type": "condensation",
   "lane": -14,
   "reactionIds": [
    "phthalic-acid-anhydride"
   ],
   "tier": "primary"
  },
  {
   "id": "phthalic-anhydride--phthalic-acid",
   "from": "phthalic-anhydride",
   "to": "phthalic-acid",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     3448,
     286
    ],
    [
     3448,
     176
    ]
   ],
   "labelPos": {
    "x": 3477,
    "y": 231,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 14,
   "reactionIds": [
    "phthalic-anhydride-hydrolysis"
   ],
   "tier": "secondary"
  },
  {
   "id": "toluene--benzoic-acid",
   "from": "toluene",
   "to": "benzoic-acid",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     2138,
     352
    ],
    [
     2030,
     352
    ]
   ],
   "labelPos": {
    "x": 2084,
    "y": 339,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 0,
   "reactionIds": [
    "toluene-oxidation-benzoic-acid"
   ],
   "tier": "secondary"
  },
  {
   "id": "benzaldehyde--benzoic-acid",
   "from": "benzaldehyde",
   "to": "benzoic-acid",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     1934,
     528
    ],
    [
     1934,
     418
    ]
   ],
   "labelPos": {
    "x": 1954,
    "y": 473,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 0,
   "reactionIds": [
    "benzaldehyde-oxidation"
   ],
   "tier": "primary"
  },
  {
   "id": "benzenesulfonic-acid--sodium-benzenesulfonate",
   "from": "benzenesulfonic-acid",
   "to": "sodium-benzenesulfonate",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     2738,
     352
    ],
    [
     2630,
     352
    ]
   ],
   "labelPos": {
    "x": 2684,
    "y": 339,
    "anchor": "middle"
   },
   "label": "中和",
   "type": "neutralization",
   "lane": 0,
   "reactionIds": [
    "benzenesulfonic-acid-neutralization"
   ],
   "tier": "secondary"
  },
  {
   "id": "sodium-benzenesulfonate--sodium-phenoxide",
   "from": "sodium-benzenesulfonate",
   "to": "sodium-phenoxide",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     2534,
     418
    ],
    [
     2534,
     528
    ]
   ],
   "labelPos": {
    "x": 2554,
    "y": 473,
    "anchor": "middle"
   },
   "label": "置換",
   "type": "substitution",
   "lane": 0,
   "reactionIds": [
    "sodium-benzenesulfonate-alkali-fusion"
   ],
   "tier": "secondary"
  },
  {
   "id": "phthalic-anhydride--phenolphthalein",
   "from": "phthalic-anhydride",
   "to": "phenolphthalein",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     3338,
     352
    ],
    [
     3230,
     352
    ]
   ],
   "labelPos": {
    "x": 3284,
    "y": 339,
    "anchor": "middle"
   },
   "label": "縮合",
   "type": "condensation",
   "lane": 0,
   "reactionIds": [
    "phenol-phthalein"
   ],
   "tier": "primary"
  },
  {
   "id": "benzyl-alcohol--benzaldehyde",
   "from": "benzyl-alcohol",
   "to": "benzaldehyde",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     2138,
     594
    ],
    [
     2030,
     594
    ]
   ],
   "labelPos": {
    "x": 2084,
    "y": 581,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 0,
   "reactionIds": [
    "benzyl-alcohol-oxidation"
   ],
   "tier": "primary"
  },
  {
   "id": "sodium-phenoxide--sodium-salicylate",
   "from": "sodium-phenoxide",
   "to": "sodium-salicylate",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     2630,
     594
    ],
    [
     2738,
     594
    ]
   ],
   "labelPos": {
    "x": 2684,
    "y": 581,
    "anchor": "middle"
   },
   "label": "カルボキシ化",
   "type": "carboxylation",
   "lane": 0,
   "reactionIds": [
    "sodium-phenoxide-carboxylation"
   ],
   "tier": "secondary"
  },
  {
   "id": "sodium-phenoxide--phenol",
   "from": "sodium-phenoxide",
   "to": "phenol",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     2520,
     660
    ],
    [
     2520,
     770
    ]
   ],
   "labelPos": {
    "x": 2540,
    "y": 715,
    "anchor": "middle"
   },
   "label": "中和",
   "type": "neutralization",
   "lane": -14,
   "reactionIds": [
    "sodium-phenoxide-acidification"
   ],
   "tier": "primary"
  },
  {
   "id": "phenol--sodium-phenoxide",
   "from": "phenol",
   "to": "sodium-phenoxide",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     2548,
     770
    ],
    [
     2548,
     660
    ]
   ],
   "labelPos": {
    "x": 2568,
    "y": 715,
    "anchor": "middle"
   },
   "label": "中和",
   "type": "neutralization",
   "lane": 14,
   "reactionIds": [
    "phenol-acid-neutralization"
   ],
   "tier": "primary"
  },
  {
   "id": "sodium-salicylate--salicylic-acid",
   "from": "sodium-salicylate",
   "to": "salicylic-acid",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     2930,
     594
    ],
    [
     3038,
     594
    ]
   ],
   "labelPos": {
    "x": 2984,
    "y": 581,
    "anchor": "middle"
   },
   "label": "中和",
   "type": "neutralization",
   "lane": 0,
   "reactionIds": [
    "sodium-salicylate-acidification"
   ],
   "tier": "secondary"
  },
  {
   "id": "salicylic-acid--aspirin",
   "from": "salicylic-acid",
   "to": "aspirin",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     3230,
     580
    ],
    [
     3338,
     580
    ]
   ],
   "labelPos": {
    "x": 3284,
    "y": 567,
    "anchor": "middle"
   },
   "label": "アセチル化",
   "type": "acetylation",
   "lane": -14,
   "reactionIds": [
    "salicylic-acid-acetylation"
   ],
   "tier": "primary"
  },
  {
   "id": "aspirin--salicylic-acid",
   "from": "aspirin",
   "to": "salicylic-acid",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     3338,
     608
    ],
    [
     3230,
     608
    ]
   ],
   "labelPos": {
    "x": 3284,
    "y": 595,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 14,
   "reactionIds": [
    "aspirin-hydrolysis"
   ],
   "tier": "primary"
  },
  {
   "id": "salicylic-acid--methyl-salicylate",
   "from": "salicylic-acid",
   "to": "methyl-salicylate",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     3120,
     660
    ],
    [
     3120,
     770
    ]
   ],
   "labelPos": {
    "x": 3153.5,
    "y": 715,
    "anchor": "middle"
   },
   "label": "エステル化",
   "type": "esterification",
   "lane": -14,
   "reactionIds": [
    "salicylic-acid-methyl-esterification"
   ],
   "tier": "primary"
  },
  {
   "id": "methyl-salicylate--salicylic-acid",
   "from": "methyl-salicylate",
   "to": "salicylic-acid",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     3148,
     770
    ],
    [
     3148,
     660
    ]
   ],
   "labelPos": {
    "x": 3177,
    "y": 731,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 14,
   "reactionIds": [
    "methyl-salicylate-hydrolysis"
   ],
   "tier": "primary"
  },
  {
   "id": "phenol--picric-acid",
   "from": "phenol",
   "to": "picric-acid",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     2438,
     836
    ],
    [
     2330,
     836
    ]
   ],
   "labelPos": {
    "x": 2384,
    "y": 823,
    "anchor": "middle"
   },
   "label": "ニトロ化",
   "type": "nitration",
   "lane": 0,
   "reactionIds": [
    "phenol-nitration"
   ],
   "tier": "primary"
  },
  {
   "id": "cumene-hydroperoxide--phenol",
   "from": "cumene-hydroperoxide",
   "to": "phenol",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     2738,
     836
    ],
    [
     2630,
     836
    ]
   ],
   "labelPos": {
    "x": 2684,
    "y": 823,
    "anchor": "middle"
   },
   "label": "分解",
   "type": "decomposition",
   "lane": 0,
   "reactionIds": [
    "cumene-hydroperoxide-decomposition"
   ],
   "tier": "primary"
  },
  {
   "id": "benzenediazonium-chloride--phenol",
   "from": "benzenediazonium-chloride",
   "to": "phenol",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     2534,
     1012
    ],
    [
     2534,
     902
    ]
   ],
   "labelPos": {
    "x": 2554,
    "y": 957,
    "anchor": "middle"
   },
   "label": "置換",
   "type": "substitution",
   "lane": 0,
   "reactionIds": [
    "diazonium-substitution-benzenediazonium-chloride-phenol"
   ],
   "tier": "secondary"
  },
  {
   "id": "cumene--cumene-hydroperoxide",
   "from": "cumene",
   "to": "cumene-hydroperoxide",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     2834,
     1012
    ],
    [
     2834,
     902
    ]
   ],
   "labelPos": {
    "x": 2854,
    "y": 957,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 0,
   "reactionIds": [
    "cumene-oxidation"
   ],
   "tier": "primary"
  },
  {
   "id": "ethylbenzene--styrene",
   "from": "ethylbenzene",
   "to": "styrene",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     3434,
     902
    ],
    [
     3434,
     1012
    ]
   ],
   "labelPos": {
    "x": 3454,
    "y": 957,
    "anchor": "middle"
   },
   "label": "脱離",
   "type": "elimination",
   "lane": 0,
   "reactionIds": [
    "ethylbenzene-dehydrogenation"
   ],
   "tier": "primary"
  },
  {
   "id": "benzenediazonium-chloride--p-hydroxyazobenzene",
   "from": "benzenediazonium-chloride",
   "to": "p-hydroxyazobenzene",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     2438,
     1078
    ],
    [
     2330,
     1078
    ]
   ],
   "labelPos": {
    "x": 2384,
    "y": 1065,
    "anchor": "middle"
   },
   "label": "カップリング",
   "type": "coupling",
   "lane": 0,
   "reactionIds": [
    "diazonium-phenol-coupling"
   ],
   "tier": "primary"
  },
  {
   "id": "aniline--benzenediazonium-chloride",
   "from": "aniline",
   "to": "benzenediazonium-chloride",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     2534,
     1254
    ],
    [
     2534,
     1144
    ]
   ],
   "labelPos": {
    "x": 2563,
    "y": 1199,
    "anchor": "middle"
   },
   "label": "ジアゾ化",
   "type": "diazotization",
   "lane": 0,
   "reactionIds": [
    "aniline-diazotization"
   ],
   "tier": "primary"
  },
  {
   "id": "benzene--chlorobenzene",
   "from": "benzene",
   "to": "chlorobenzene",
   "island": "aromatic",
   "orientation": "v",
   "points": [
    [
     3134,
     1254
    ],
    [
     3134,
     1144
    ]
   ],
   "labelPos": {
    "x": 3167.5,
    "y": 1199,
    "anchor": "middle"
   },
   "label": "芳香族置換",
   "type": "aromatic-substitution",
   "lane": 0,
   "reactionIds": [
    "benzene-chlorination"
   ],
   "tier": "primary"
  },
  {
   "id": "aniline-hydrochloride--aniline",
   "from": "aniline-hydrochloride",
   "to": "aniline",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     2330,
     1306
    ],
    [
     2438,
     1306
    ]
   ],
   "labelPos": {
    "x": 2384,
    "y": 1293,
    "anchor": "middle"
   },
   "label": "中和",
   "type": "neutralization",
   "lane": -14,
   "reactionIds": [
    "aniline-hydrochloride-basification"
   ],
   "tier": "secondary"
  },
  {
   "id": "aniline--aniline-hydrochloride",
   "from": "aniline",
   "to": "aniline-hydrochloride",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     2438,
     1334
    ],
    [
     2330,
     1334
    ]
   ],
   "labelPos": {
    "x": 2384,
    "y": 1321,
    "anchor": "middle"
   },
   "label": "中和",
   "type": "neutralization",
   "lane": 14,
   "reactionIds": [
    "aniline-hydrochloride"
   ],
   "tier": "primary"
  },
  {
   "id": "nitrobenzene--aniline",
   "from": "nitrobenzene",
   "to": "aniline",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     2738,
     1320
    ],
    [
     2630,
     1320
    ]
   ],
   "labelPos": {
    "x": 2684,
    "y": 1307,
    "anchor": "middle"
   },
   "label": "還元",
   "type": "reduction",
   "lane": 0,
   "reactionIds": [
    "nitrobenzene-reduction"
   ],
   "tier": "primary"
  },
  {
   "id": "benzene--nitrobenzene",
   "from": "benzene",
   "to": "nitrobenzene",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     3038,
     1320
    ],
    [
     2930,
     1320
    ]
   ],
   "labelPos": {
    "x": 2984,
    "y": 1307,
    "anchor": "middle"
   },
   "label": "ニトロ化",
   "type": "nitration",
   "lane": 0,
   "reactionIds": [
    "benzene-nitration"
   ],
   "tier": "primary"
  },
  {
   "id": "benzene--hexachlorocyclohexane",
   "from": "benzene",
   "to": "hexachlorocyclohexane",
   "island": "aromatic",
   "orientation": "h",
   "points": [
    [
     3230,
     1320
    ],
    [
     3338,
     1320
    ]
   ],
   "labelPos": {
    "x": 3284,
    "y": 1307,
    "anchor": "middle"
   },
   "label": "付加",
   "type": "addition",
   "lane": 0,
   "reactionIds": [
    "benzene-chlorine-addition"
   ],
   "tier": "primary"
  },
  {
   "id": "oxalic-acid--dimethyl-oxalate",
   "from": "oxalic-acid",
   "to": "dimethyl-oxalate",
   "island": "lipid",
   "orientation": "v",
   "points": [
    [
     3750,
     528
    ],
    [
     3750,
     418
    ]
   ],
   "labelPos": {
    "x": 3783.5,
    "y": 473,
    "anchor": "middle"
   },
   "label": "エステル化",
   "type": "esterification",
   "lane": 0,
   "reactionIds": [
    "oxalic-acid-methanol-esterification"
   ],
   "tier": "secondary"
  },
  {
   "id": "stearic-acid--sodium-stearate",
   "from": "stearic-acid",
   "to": "sodium-stearate",
   "island": "lipid",
   "orientation": "v",
   "points": [
    [
     4050,
     528
    ],
    [
     4050,
     418
    ]
   ],
   "labelPos": {
    "x": 4070,
    "y": 473,
    "anchor": "middle"
   },
   "label": "中和",
   "type": "neutralization",
   "lane": 0,
   "reactionIds": [
    "stearic-acid-neutralization"
   ],
   "tier": "primary"
  },
  {
   "id": "linoleic-acid--trilinolein",
   "from": "linoleic-acid",
   "to": "trilinolein",
   "island": "lipid",
   "orientation": "h",
   "points": [
    [
     4446,
     338
    ],
    [
     4554,
     338
    ]
   ],
   "labelPos": {
    "x": 4500,
    "y": 325,
    "anchor": "middle"
   },
   "label": "エステル化",
   "type": "esterification",
   "lane": -14,
   "reactionIds": [
    "glycerol-linoleic-esterification"
   ],
   "tier": "secondary"
  },
  {
   "id": "trilinolein--linoleic-acid",
   "from": "trilinolein",
   "to": "linoleic-acid",
   "island": "lipid",
   "orientation": "h",
   "points": [
    [
     4554,
     366
    ],
    [
     4446,
     366
    ]
   ],
   "labelPos": {
    "x": 4500,
    "y": 353,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 14,
   "reactionIds": [
    "triglyceride-hydrolysis-trilinolein-glycerol-linoleic-acid"
   ],
   "tier": "secondary"
  },
  {
   "id": "trilinolein--glycerol",
   "from": "trilinolein",
   "to": "glycerol",
   "island": "lipid",
   "orientation": "v",
   "points": [
    [
     4636,
     418
    ],
    [
     4636,
     528
    ]
   ],
   "labelPos": {
    "x": 4665,
    "y": 473,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": -14,
   "reactionIds": [
    "triglyceride-hydrolysis-trilinolein-glycerol-linoleic-acid"
   ],
   "tier": "secondary"
  },
  {
   "id": "glycerol--trilinolein",
   "from": "glycerol",
   "to": "trilinolein",
   "island": "lipid",
   "orientation": "v",
   "points": [
    [
     4664,
     528
    ],
    [
     4664,
     418
    ]
   ],
   "labelPos": {
    "x": 4697.5,
    "y": 489,
    "anchor": "middle"
   },
   "label": "エステル化",
   "type": "esterification",
   "lane": 14,
   "reactionIds": [
    "glycerol-linoleic-esterification"
   ],
   "tier": "secondary"
  },
  {
   "id": "oleic-acid--sodium-oleate",
   "from": "oleic-acid",
   "to": "sodium-oleate",
   "island": "lipid",
   "orientation": "v",
   "points": [
    [
     5250,
     528
    ],
    [
     5250,
     418
    ]
   ],
   "labelPos": {
    "x": 5270,
    "y": 473,
    "anchor": "middle"
   },
   "label": "中和",
   "type": "neutralization",
   "lane": 0,
   "reactionIds": [
    "oleic-acid-neutralization"
   ],
   "tier": "primary"
  },
  {
   "id": "stearic-acid--tristearin",
   "from": "stearic-acid",
   "to": "tristearin",
   "island": "lipid",
   "orientation": "h",
   "points": [
    [
     4146,
     580
    ],
    [
     4254,
     580
    ]
   ],
   "labelPos": {
    "x": 4200,
    "y": 567,
    "anchor": "middle"
   },
   "label": "エステル化",
   "type": "esterification",
   "lane": -14,
   "reactionIds": [
    "glycerol-stearic-esterification"
   ],
   "tier": "primary"
  },
  {
   "id": "tristearin--stearic-acid",
   "from": "tristearin",
   "to": "stearic-acid",
   "island": "lipid",
   "orientation": "h",
   "points": [
    [
     4254,
     608
    ],
    [
     4146,
     608
    ]
   ],
   "labelPos": {
    "x": 4200,
    "y": 595,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 14,
   "reactionIds": [
    "tristearin-hydrolysis"
   ],
   "tier": "primary"
  },
  {
   "id": "tristearin--glycerol",
   "from": "tristearin",
   "to": "glycerol",
   "island": "lipid",
   "orientation": "h",
   "points": [
    [
     4446,
     580
    ],
    [
     4554,
     580
    ]
   ],
   "labelPos": {
    "x": 4500,
    "y": 567,
    "anchor": "middle"
   },
   "label": "けん化",
   "type": "saponification",
   "lane": -14,
   "reactionIds": [
    "tristearin-saponification",
    "tristearin-hydrolysis"
   ],
   "tier": "primary"
  },
  {
   "id": "glycerol--tristearin",
   "from": "glycerol",
   "to": "tristearin",
   "island": "lipid",
   "orientation": "h",
   "points": [
    [
     4554,
     608
    ],
    [
     4446,
     608
    ]
   ],
   "labelPos": {
    "x": 4500,
    "y": 595,
    "anchor": "middle"
   },
   "label": "エステル化",
   "type": "esterification",
   "lane": 14,
   "reactionIds": [
    "glycerol-stearic-esterification"
   ],
   "tier": "primary"
  },
  {
   "id": "glycerol--triolein",
   "from": "glycerol",
   "to": "triolein",
   "island": "lipid",
   "orientation": "h",
   "points": [
    [
     4746,
     580
    ],
    [
     4854,
     580
    ]
   ],
   "labelPos": {
    "x": 4800,
    "y": 567,
    "anchor": "middle"
   },
   "label": "エステル化",
   "type": "esterification",
   "lane": -14,
   "reactionIds": [
    "glycerol-oleic-esterification"
   ],
   "tier": "secondary"
  },
  {
   "id": "triolein--glycerol",
   "from": "triolein",
   "to": "glycerol",
   "island": "lipid",
   "orientation": "h",
   "points": [
    [
     4854,
     608
    ],
    [
     4746,
     608
    ]
   ],
   "labelPos": {
    "x": 4800,
    "y": 595,
    "anchor": "middle"
   },
   "label": "けん化",
   "type": "saponification",
   "lane": 14,
   "reactionIds": [
    "triolein-saponification"
   ],
   "tier": "secondary"
  },
  {
   "id": "glycerol--tripalmitin",
   "from": "glycerol",
   "to": "tripalmitin",
   "island": "lipid",
   "orientation": "v",
   "points": [
    [
     4636,
     660
    ],
    [
     4636,
     770
    ]
   ],
   "labelPos": {
    "x": 4669.5,
    "y": 715,
    "anchor": "middle"
   },
   "label": "エステル化",
   "type": "esterification",
   "lane": -14,
   "reactionIds": [
    "glycerol-palmitic-esterification"
   ],
   "tier": "secondary"
  },
  {
   "id": "tripalmitin--glycerol",
   "from": "tripalmitin",
   "to": "glycerol",
   "island": "lipid",
   "orientation": "v",
   "points": [
    [
     4664,
     770
    ],
    [
     4664,
     660
    ]
   ],
   "labelPos": {
    "x": 4688.5,
    "y": 731,
    "anchor": "middle"
   },
   "label": "けん化",
   "type": "saponification",
   "lane": 14,
   "reactionIds": [
    "tripalmitin-saponification",
    "triglyceride-hydrolysis-tripalmitin-glycerol-palmitic-acid"
   ],
   "tier": "secondary"
  },
  {
   "id": "oleic-acid--triolein",
   "from": "oleic-acid",
   "to": "triolein",
   "island": "lipid",
   "orientation": "h",
   "points": [
    [
     5154,
     594
    ],
    [
     5046,
     594
    ]
   ],
   "labelPos": {
    "x": 5100,
    "y": 581,
    "anchor": "middle"
   },
   "label": "エステル化",
   "type": "esterification",
   "lane": 0,
   "reactionIds": [
    "glycerol-oleic-esterification"
   ],
   "tier": "secondary"
  },
  {
   "id": "maleic-anhydride--maleic-acid",
   "from": "maleic-anhydride",
   "to": "maleic-acid",
   "island": "lipid",
   "orientation": "h",
   "points": [
    [
     4146,
     822
    ],
    [
     4254,
     822
    ]
   ],
   "labelPos": {
    "x": 4200,
    "y": 809,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": -14,
   "reactionIds": [
    "maleic-anhydride-hydrolysis"
   ],
   "tier": "secondary"
  },
  {
   "id": "maleic-acid--maleic-anhydride",
   "from": "maleic-acid",
   "to": "maleic-anhydride",
   "island": "lipid",
   "orientation": "h",
   "points": [
    [
     4254,
     850
    ],
    [
     4146,
     850
    ]
   ],
   "labelPos": {
    "x": 4200,
    "y": 837,
    "anchor": "middle"
   },
   "label": "縮合",
   "type": "condensation",
   "lane": 14,
   "reactionIds": [
    "maleic-acid-anhydride"
   ],
   "tier": "primary"
  },
  {
   "id": "tripalmitin--sodium-palmitate",
   "from": "tripalmitin",
   "to": "sodium-palmitate",
   "island": "lipid",
   "orientation": "h",
   "points": [
    [
     4746,
     836
    ],
    [
     4854,
     836
    ]
   ],
   "labelPos": {
    "x": 4800,
    "y": 823,
    "anchor": "middle"
   },
   "label": "けん化",
   "type": "saponification",
   "lane": 0,
   "reactionIds": [
    "tripalmitin-saponification"
   ],
   "tier": "secondary"
  },
  {
   "id": "tripalmitin--palmitic-acid",
   "from": "tripalmitin",
   "to": "palmitic-acid",
   "island": "lipid",
   "orientation": "v",
   "points": [
    [
     4636,
     902
    ],
    [
     4636,
     1012
    ]
   ],
   "labelPos": {
    "x": 4665,
    "y": 957,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": -14,
   "reactionIds": [
    "triglyceride-hydrolysis-tripalmitin-glycerol-palmitic-acid"
   ],
   "tier": "secondary"
  },
  {
   "id": "palmitic-acid--tripalmitin",
   "from": "palmitic-acid",
   "to": "tripalmitin",
   "island": "lipid",
   "orientation": "v",
   "points": [
    [
     4664,
     1012
    ],
    [
     4664,
     902
    ]
   ],
   "labelPos": {
    "x": 4697.5,
    "y": 973,
    "anchor": "middle"
   },
   "label": "エステル化",
   "type": "esterification",
   "lane": 14,
   "reactionIds": [
    "glycerol-palmitic-esterification"
   ],
   "tier": "secondary"
  },
  {
   "id": "fructose--mannose",
   "from": "fructose",
   "to": "mannose",
   "island": "sugar",
   "orientation": "h",
   "points": [
    [
     322,
     1928
    ],
    [
     214,
     1928
    ]
   ],
   "labelPos": {
    "x": 268,
    "y": 1915,
    "anchor": "middle"
   },
   "label": "異性化",
   "type": "isomerization",
   "lane": 0,
   "reactionIds": [
    "fructose-base-isomerization"
   ],
   "tier": "secondary"
  },
  {
   "id": "sucrose--fructose",
   "from": "sucrose",
   "to": "fructose",
   "island": "sugar",
   "orientation": "v",
   "points": [
    [
     418,
     2104
    ],
    [
     418,
     1994
    ]
   ],
   "labelPos": {
    "x": 447,
    "y": 2049,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 0,
   "reactionIds": [
    "sucrose-hydrolysis"
   ],
   "tier": "primary"
  },
  {
   "id": "glucose--sorbitol",
   "from": "glucose",
   "to": "sorbitol",
   "island": "sugar",
   "orientation": "v",
   "points": [
    [
     718,
     2104
    ],
    [
     718,
     1994
    ]
   ],
   "labelPos": {
    "x": 738,
    "y": 2049,
    "anchor": "middle"
   },
   "label": "還元",
   "type": "reduction",
   "lane": 0,
   "reactionIds": [
    "glucose-reduction"
   ],
   "tier": "secondary"
  },
  {
   "id": "cellulose--cellulose-nitrate",
   "from": "cellulose",
   "to": "cellulose-nitrate",
   "island": "sugar",
   "orientation": "v",
   "points": [
    [
     1018,
     2104
    ],
    [
     1018,
     1994
    ]
   ],
   "labelPos": {
    "x": 1038,
    "y": 2049,
    "anchor": "middle"
   },
   "label": "置換",
   "type": "substitution",
   "lane": 0,
   "reactionIds": [
    "cellulose-nitration"
   ],
   "tier": "secondary"
  },
  {
   "id": "lactose--galactose",
   "from": "lactose",
   "to": "galactose",
   "island": "sugar",
   "orientation": "v",
   "points": [
    [
     118,
     2346
    ],
    [
     118,
     2236
    ]
   ],
   "labelPos": {
    "x": 147,
    "y": 2291,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 0,
   "reactionIds": [
    "lactose-hydrolysis"
   ],
   "tier": "secondary"
  },
  {
   "id": "sucrose--glucose",
   "from": "sucrose",
   "to": "glucose",
   "island": "sugar",
   "orientation": "h",
   "points": [
    [
     514,
     2170
    ],
    [
     622,
     2170
    ]
   ],
   "labelPos": {
    "x": 568,
    "y": 2157,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 0,
   "reactionIds": [
    "sucrose-hydrolysis"
   ],
   "tier": "primary"
  },
  {
   "id": "cellulose--glucose",
   "from": "cellulose",
   "to": "glucose",
   "island": "sugar",
   "orientation": "h",
   "points": [
    [
     922,
     2170
    ],
    [
     814,
     2170
    ]
   ],
   "labelPos": {
    "x": 868,
    "y": 2157,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 0,
   "reactionIds": [
    "cellulose-hydrolysis"
   ],
   "tier": "secondary"
  },
  {
   "id": "maltose--glucose",
   "from": "maltose",
   "to": "glucose",
   "island": "sugar",
   "orientation": "v",
   "points": [
    [
     718,
     2346
    ],
    [
     718,
     2236
    ]
   ],
   "labelPos": {
    "x": 747,
    "y": 2291,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 0,
   "reactionIds": [
    "maltose-hydrolysis"
   ],
   "tier": "secondary"
  },
  {
   "id": "cellulose--cellulose-acetate",
   "from": "cellulose",
   "to": "cellulose-acetate",
   "island": "sugar",
   "orientation": "v",
   "points": [
    [
     1018,
     2236
    ],
    [
     1018,
     2346
    ]
   ],
   "labelPos": {
    "x": 1038,
    "y": 2291,
    "anchor": "middle"
   },
   "label": "置換",
   "type": "substitution",
   "lane": 0,
   "reactionIds": [
    "cellulose-acetylation"
   ],
   "tier": "secondary"
  },
  {
   "id": "starch--maltose",
   "from": "starch",
   "to": "maltose",
   "island": "sugar",
   "orientation": "h",
   "points": [
    [
     514,
     2412
    ],
    [
     622,
     2412
    ]
   ],
   "labelPos": {
    "x": 568,
    "y": 2399,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 0,
   "reactionIds": [
    "starch-hydrolysis-maltose"
   ],
   "tier": "primary"
  },
  {
   "id": "cysteine--cystine",
   "from": "cysteine",
   "to": "cystine",
   "island": "amino",
   "orientation": "v",
   "points": [
    [
     1934,
     1994
    ],
    [
     1934,
     2104
    ]
   ],
   "labelPos": {
    "x": 1954,
    "y": 2049,
    "anchor": "middle"
   },
   "label": "酸化",
   "type": "oxidation",
   "lane": 0,
   "reactionIds": [
    "cysteine-oxidation"
   ],
   "tier": "secondary"
  },
  {
   "id": "alanylglycine--alanine",
   "from": "alanylglycine",
   "to": "alanine",
   "island": "amino",
   "orientation": "h",
   "points": [
    [
     2330,
     2156
    ],
    [
     2438,
     2156
    ]
   ],
   "labelPos": {
    "x": 2384,
    "y": 2143,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": -14,
   "reactionIds": [
    "alanylglycine-hydrolysis"
   ],
   "tier": "secondary"
  },
  {
   "id": "alanine--alanylglycine",
   "from": "alanine",
   "to": "alanylglycine",
   "island": "amino",
   "orientation": "h",
   "points": [
    [
     2438,
     2184
    ],
    [
     2330,
     2184
    ]
   ],
   "labelPos": {
    "x": 2384,
    "y": 2171,
    "anchor": "middle"
   },
   "label": "ペプチド結合",
   "type": "peptide-bond",
   "lane": 14,
   "reactionIds": [
    "alanine-glycine-peptide"
   ],
   "tier": "secondary"
  },
  {
   "id": "alanylglycine--glycine",
   "from": "alanylglycine",
   "to": "glycine",
   "island": "amino",
   "orientation": "v",
   "points": [
    [
     2220,
     2236
    ],
    [
     2220,
     2346
    ]
   ],
   "labelPos": {
    "x": 2249,
    "y": 2291,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": -14,
   "reactionIds": [
    "alanylglycine-hydrolysis"
   ],
   "tier": "secondary"
  },
  {
   "id": "glycine--alanylglycine",
   "from": "glycine",
   "to": "alanylglycine",
   "island": "amino",
   "orientation": "v",
   "points": [
    [
     2248,
     2346
    ],
    [
     2248,
     2236
    ]
   ],
   "labelPos": {
    "x": 2277,
    "y": 2307,
    "anchor": "middle"
   },
   "label": "ペプチド",
   "type": "peptide-bond",
   "lane": 14,
   "reactionIds": [
    "alanine-glycine-peptide"
   ],
   "tier": "secondary"
  },
  {
   "id": "alanine--glycylalanine",
   "from": "alanine",
   "to": "glycylalanine",
   "island": "amino",
   "orientation": "v",
   "points": [
    [
     2520,
     2236
    ],
    [
     2520,
     2346
    ]
   ],
   "labelPos": {
    "x": 2549,
    "y": 2291,
    "anchor": "middle"
   },
   "label": "ペプチド",
   "type": "peptide-bond",
   "lane": -14,
   "reactionIds": [
    "glycine-alanine-peptide"
   ],
   "tier": "primary"
  },
  {
   "id": "glycylalanine--alanine",
   "from": "glycylalanine",
   "to": "alanine",
   "island": "amino",
   "orientation": "v",
   "points": [
    [
     2548,
     2346
    ],
    [
     2548,
     2236
    ]
   ],
   "labelPos": {
    "x": 2577,
    "y": 2307,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 14,
   "reactionIds": [
    "glycylalanine-hydrolysis"
   ],
   "tier": "primary"
  },
  {
   "id": "glycylglycine--glycine",
   "from": "glycylglycine",
   "to": "glycine",
   "island": "amino",
   "orientation": "h",
   "points": [
    [
     2030,
     2398
    ],
    [
     2138,
     2398
    ]
   ],
   "labelPos": {
    "x": 2084,
    "y": 2385,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": -14,
   "reactionIds": [
    "glycylglycine-hydrolysis"
   ],
   "tier": "secondary"
  },
  {
   "id": "glycine--glycylglycine",
   "from": "glycine",
   "to": "glycylglycine",
   "island": "amino",
   "orientation": "h",
   "points": [
    [
     2138,
     2426
    ],
    [
     2030,
     2426
    ]
   ],
   "labelPos": {
    "x": 2084,
    "y": 2413,
    "anchor": "middle"
   },
   "label": "ペプチド結合",
   "type": "peptide-bond",
   "lane": 14,
   "reactionIds": [
    "glycine-glycine-peptide"
   ],
   "tier": "secondary"
  },
  {
   "id": "glycine--glycylalanine",
   "from": "glycine",
   "to": "glycylalanine",
   "island": "amino",
   "orientation": "h",
   "points": [
    [
     2330,
     2398
    ],
    [
     2438,
     2398
    ]
   ],
   "labelPos": {
    "x": 2384,
    "y": 2385,
    "anchor": "middle"
   },
   "label": "ペプチド結合",
   "type": "peptide-bond",
   "lane": -14,
   "reactionIds": [
    "glycine-alanine-peptide"
   ],
   "tier": "primary"
  },
  {
   "id": "glycylalanine--glycine",
   "from": "glycylalanine",
   "to": "glycine",
   "island": "amino",
   "orientation": "h",
   "points": [
    [
     2438,
     2426
    ],
    [
     2330,
     2426
    ]
   ],
   "labelPos": {
    "x": 2384,
    "y": 2413,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 14,
   "reactionIds": [
    "glycylalanine-hydrolysis"
   ],
   "tier": "primary"
  },
  {
   "id": "vinyl-chloride--pvc",
   "from": "vinyl-chloride",
   "to": "pvc",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     3846,
     1928
    ],
    [
     3954,
     1928
    ]
   ],
   "labelPos": {
    "x": 3900,
    "y": 1915,
    "anchor": "middle"
   },
   "label": "付加重合",
   "type": "addition-polymerization",
   "lane": 0,
   "reactionIds": [
    "vinyl-chloride-polymerization"
   ],
   "tier": "primary"
  },
  {
   "id": "tetrafluoroethylene--ptfe",
   "from": "tetrafluoroethylene",
   "to": "ptfe",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     4446,
     1928
    ],
    [
     4554,
     1928
    ]
   ],
   "labelPos": {
    "x": 4500,
    "y": 1915,
    "anchor": "middle"
   },
   "label": "付加重合",
   "type": "addition-polymerization",
   "lane": 0,
   "reactionIds": [
    "tetrafluoroethylene-polymerization"
   ],
   "tier": "secondary"
  },
  {
   "id": "vinyl-acetate--pvac",
   "from": "vinyl-acetate",
   "to": "pvac",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     5046,
     1928
    ],
    [
     5154,
     1928
    ]
   ],
   "labelPos": {
    "x": 5100,
    "y": 1915,
    "anchor": "middle"
   },
   "label": "付加重合",
   "type": "addition-polymerization",
   "lane": 0,
   "reactionIds": [
    "vinyl-acetate-polymerization"
   ],
   "tier": "secondary"
  },
  {
   "id": "pvac--pva",
   "from": "pvac",
   "to": "pva",
   "island": "polymer",
   "orientation": "v",
   "points": [
    [
     5250,
     1994
    ],
    [
     5250,
     2104
    ]
   ],
   "labelPos": {
    "x": 5279,
    "y": 2049,
    "anchor": "middle"
   },
   "label": "加水分解",
   "type": "hydrolysis",
   "lane": 0,
   "reactionIds": [
    "pvac-hydrolysis"
   ],
   "tier": "secondary"
  },
  {
   "id": "methyl-methacrylate--pmma",
   "from": "methyl-methacrylate",
   "to": "pmma",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     3846,
     2170
    ],
    [
     3954,
     2170
    ]
   ],
   "labelPos": {
    "x": 3900,
    "y": 2157,
    "anchor": "middle"
   },
   "label": "付加重合",
   "type": "addition-polymerization",
   "lane": 0,
   "reactionIds": [
    "mma-polymerization"
   ],
   "tier": "secondary"
  },
  {
   "id": "acrylonitrile--pan",
   "from": "acrylonitrile",
   "to": "pan",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     4446,
     2170
    ],
    [
     4554,
     2170
    ]
   ],
   "labelPos": {
    "x": 4500,
    "y": 2157,
    "anchor": "middle"
   },
   "label": "付加重合",
   "type": "addition-polymerization",
   "lane": 0,
   "reactionIds": [
    "acrylonitrile-polymerization"
   ],
   "tier": "secondary"
  },
  {
   "id": "pva--vinylon",
   "from": "pva",
   "to": "vinylon",
   "island": "polymer",
   "orientation": "v",
   "points": [
    [
     5250,
     2236
    ],
    [
     5250,
     2346
    ]
   ],
   "labelPos": {
    "x": 5270,
    "y": 2291,
    "anchor": "middle"
   },
   "label": "縮合",
   "type": "condensation",
   "lane": 0,
   "reactionIds": [
    "pva-formalization"
   ],
   "tier": "primary"
  },
  {
   "id": "butadiene--br",
   "from": "butadiene",
   "to": "br",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     3954,
     2412
    ],
    [
     3846,
     2412
    ]
   ],
   "labelPos": {
    "x": 3900,
    "y": 2399,
    "anchor": "middle"
   },
   "label": "付加重合",
   "type": "addition-polymerization",
   "lane": 0,
   "reactionIds": [
    "butadiene-polymerization"
   ],
   "tier": "secondary"
  },
  {
   "id": "butadiene--sbr",
   "from": "butadiene",
   "to": "sbr",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     4146,
     2412
    ],
    [
     4254,
     2412
    ]
   ],
   "labelPos": {
    "x": 4200,
    "y": 2399,
    "anchor": "middle"
   },
   "label": "付加重合",
   "type": "addition-polymerization",
   "lane": 0,
   "reactionIds": [
    "styrene-butadiene-copolymerization"
   ],
   "tier": "secondary"
  },
  {
   "id": "chloroprene--chloroprene-rubber",
   "from": "chloroprene",
   "to": "chloroprene-rubber",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     4746,
     2412
    ],
    [
     4854,
     2412
    ]
   ],
   "labelPos": {
    "x": 4800,
    "y": 2399,
    "anchor": "middle"
   },
   "label": "付加重合",
   "type": "addition-polymerization",
   "lane": 0,
   "reactionIds": [
    "chloroprene-polymerization"
   ],
   "tier": "secondary"
  },
  {
   "id": "isoprene--iir",
   "from": "isoprene",
   "to": "iir",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     3846,
     2654
    ],
    [
     3954,
     2654
    ]
   ],
   "labelPos": {
    "x": 3900,
    "y": 2641,
    "anchor": "middle"
   },
   "label": "付加重合",
   "type": "addition-polymerization",
   "lane": 0,
   "reactionIds": [
    "iir-copolymerization"
   ],
   "tier": "secondary"
  },
  {
   "id": "caprolactam--nylon6",
   "from": "caprolactam",
   "to": "nylon6",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     4446,
     2654
    ],
    [
     4554,
     2654
    ]
   ],
   "labelPos": {
    "x": 4500,
    "y": 2641,
    "anchor": "middle"
   },
   "label": "開環重合",
   "type": "ring-opening-polymerization",
   "lane": 0,
   "reactionIds": [
    "caprolactam-ring-opening"
   ],
   "tier": "primary"
  },
  {
   "id": "adipic-acid--nylon66",
   "from": "adipic-acid",
   "to": "nylon66",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     5046,
     2654
    ],
    [
     5154,
     2654
    ]
   ],
   "labelPos": {
    "x": 5100,
    "y": 2641,
    "anchor": "middle"
   },
   "label": "縮重合",
   "type": "condensation-polymerization",
   "lane": 0,
   "reactionIds": [
    "nylon66-condensation"
   ],
   "tier": "primary"
  },
  {
   "id": "hexamethylenediamine--nylon66",
   "from": "hexamethylenediamine",
   "to": "nylon66",
   "island": "polymer",
   "orientation": "v",
   "points": [
    [
     5250,
     2830
    ],
    [
     5250,
     2720
    ]
   ],
   "labelPos": {
    "x": 5274.5,
    "y": 2775,
    "anchor": "middle"
   },
   "label": "縮重合",
   "type": "condensation-polymerization",
   "lane": 0,
   "reactionIds": [
    "nylon66-condensation",
    "nylon66-acid-chloride-condensation"
   ],
   "tier": "secondary"
  },
  {
   "id": "terephthalic-acid--pet",
   "from": "terephthalic-acid",
   "to": "pet",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     3846,
     2896
    ],
    [
     3954,
     2896
    ]
   ],
   "labelPos": {
    "x": 3900,
    "y": 2883,
    "anchor": "middle"
   },
   "label": "縮重合",
   "type": "condensation-polymerization",
   "lane": 0,
   "reactionIds": [
    "pet-condensation"
   ],
   "tier": "primary"
  },
  {
   "id": "urea--urea-resin",
   "from": "urea",
   "to": "urea-resin",
   "island": "polymer",
   "orientation": "h",
   "points": [
    [
     4446,
     2896
    ],
    [
     4554,
     2896
    ]
   ],
   "labelPos": {
    "x": 4500,
    "y": 2883,
    "anchor": "middle"
   },
   "label": "縮重合",
   "type": "condensation-polymerization",
   "lane": 0,
   "reactionIds": [
    "urea-resin-condensation"
   ],
   "tier": "secondary"
  },
  {
   "id": "melamine--melamine-resin",
   "from": "melamine",
   "to": "melamine-resin",
   "island": "polymer",
   "orientation": "v",
   "points": [
    [
     4950,
     2962
    ],
    [
     4950,
     3072
    ]
   ],
   "labelPos": {
    "x": 4974.5,
    "y": 3017,
    "anchor": "middle"
   },
   "label": "縮重合",
   "type": "condensation-polymerization",
   "lane": 0,
   "reactionIds": [
    "melamine-resin-condensation"
   ],
   "tier": "secondary"
  }
 ],
 "chips": [
  {
   "id": "chip:ethene>1,2-dibromoethane",
   "from": "ethene",
   "targetId": "1,2-dibromoethane",
   "x": 926,
   "y": 664,
   "w": 74,
   "h": 18,
   "label": "→ 1,2-ジBrエタン",
   "reactionIds": [
    "ethene-bromine-addition"
   ],
   "tier": "primary",
   "targetIsland": "aliphatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:ethene>ethanal",
   "from": "ethene",
   "targetId": "ethanal",
   "x": 1036,
   "y": 664,
   "w": 74,
   "h": 18,
   "label": "→ エタナール",
   "reactionIds": [
    "ethene-wacker-oxidation"
   ],
   "tier": "secondary",
   "targetIsland": "aliphatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:ethene>polyethylene",
   "from": "ethene",
   "targetId": "polyethylene",
   "x": 926,
   "y": 684,
   "w": 74,
   "h": 18,
   "label": "→ ポリエチレン",
   "reactionIds": [
    "ethene-polymerization"
   ],
   "tier": "primary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:ethyne>1,2-dibromoethene",
   "from": "ethyne",
   "targetId": "1,2-dibromoethene",
   "x": 926,
   "y": 906,
   "w": 74,
   "h": 18,
   "label": "→ 1,2-ジBrエテン",
   "reactionIds": [
    "ethyne-bromine-addition"
   ],
   "tier": "secondary",
   "targetIsland": "aliphatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:ethyne>ethanal",
   "from": "ethyne",
   "targetId": "ethanal",
   "x": 1036,
   "y": 906,
   "w": 74,
   "h": 18,
   "label": "→ エタナール",
   "reactionIds": [
    "alkyne-hydration-ethyne-ethanal"
   ],
   "tier": "secondary",
   "targetIsland": "aliphatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:ethyne>ethane",
   "from": "ethyne",
   "targetId": "ethane",
   "x": 926,
   "y": 926,
   "w": 74,
   "h": 18,
   "label": "→ エタン",
   "reactionIds": [
    "ethyne-full-hydrogenation"
   ],
   "tier": "primary",
   "targetIsland": "aliphatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:ethyne>polyacetylene",
   "from": "ethyne",
   "targetId": "polyacetylene",
   "x": 1036,
   "y": 926,
   "w": 74,
   "h": 18,
   "label": "→ ポリアセチレン",
   "reactionIds": [
    "polyacetylene-polymerization"
   ],
   "tier": "primary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:ethyne>vinyl-acetate",
   "from": "ethyne",
   "targetId": "vinyl-acetate",
   "x": 926,
   "y": 946,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸ビニル",
   "reactionIds": [
    "ethyne-acetic-acid-vinyl-acetate"
   ],
   "tier": "secondary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:ethyne>vinyl-chloride",
   "from": "ethyne",
   "targetId": "vinyl-chloride",
   "x": 1036,
   "y": 946,
   "w": 74,
   "h": 18,
   "label": "→ 塩化ビニル",
   "reactionIds": [
    "ethyne-hydrogen-chloride"
   ],
   "tier": "secondary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:ethanol>acetic-acid",
   "from": "ethanol",
   "targetId": "acetic-acid",
   "x": 926,
   "y": 422,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸",
   "reactionIds": [
    "ethanol-oxidation-acetic",
    "ethanol-dichromate-oxidation-acetic-acid"
   ],
   "tier": "secondary",
   "targetIsland": "aliphatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:ethanol>ethyl-butyrate",
   "from": "ethanol",
   "targetId": "ethyl-butyrate",
   "x": 1036,
   "y": 422,
   "w": 74,
   "h": 18,
   "label": "→ 酪酸エチル",
   "reactionIds": [
    "butanoic-acid-ethanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:ethanol>ethyl-formate",
   "from": "ethanol",
   "targetId": "ethyl-formate",
   "x": 926,
   "y": 442,
   "w": 74,
   "h": 18,
   "label": "→ ギ酸エチル",
   "reactionIds": [
    "formic-acid-ethanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:ethanol>ethyl-propionate",
   "from": "ethanol",
   "targetId": "ethyl-propionate",
   "x": 1036,
   "y": 442,
   "w": 74,
   "h": 18,
   "label": "→ プロピオン酸Et",
   "reactionIds": [
    "propionic-acid-ethanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:ethanol>sodium-ethoxide",
   "from": "ethanol",
   "targetId": "sodium-ethoxide",
   "x": 926,
   "y": 462,
   "w": 74,
   "h": 18,
   "label": "→ ナトリウムエトキシド",
   "reactionIds": [
    "ethanol-sodium"
   ],
   "tier": "primary",
   "targetIsland": "aliphatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:acetic-acid>butyl-acetate",
   "from": "acetic-acid",
   "targetId": "butyl-acetate",
   "x": 1226,
   "y": 180,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸ブチル",
   "reactionIds": [
    "acetic-acid-butanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:acetic-acid>isoamyl-acetate",
   "from": "acetic-acid",
   "targetId": "isoamyl-acetate",
   "x": 1336,
   "y": 180,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸イソアミル",
   "reactionIds": [
    "acetic-acid-isoamyl-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:acetic-acid>methyl-acetate",
   "from": "acetic-acid",
   "targetId": "methyl-acetate",
   "x": 1226,
   "y": 200,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸メチル",
   "reactionIds": [
    "acetic-acid-methanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:acetic-acid>sodium-acetate",
   "from": "acetic-acid",
   "targetId": "sodium-acetate",
   "x": 1336,
   "y": 200,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸ナトリウム",
   "reactionIds": [
    "acetic-acid-neutralization",
    "acetic-acid-sodium-carbonate"
   ],
   "tier": "primary",
   "targetIsland": "aliphatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:acetic-acid>triacetin",
   "from": "acetic-acid",
   "targetId": "triacetin",
   "x": 1226,
   "y": 220,
   "w": 74,
   "h": 18,
   "label": "→ トリアセチン",
   "reactionIds": [
    "acetic-acid-glycerol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:acetic-acid>vinyl-acetate",
   "from": "acetic-acid",
   "targetId": "vinyl-acetate",
   "x": 1336,
   "y": 220,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸ビニル",
   "reactionIds": [
    "ethyne-acetic-acid-vinyl-acetate"
   ],
   "tier": "secondary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:methanol>dimethyl-oxalate",
   "from": "methanol",
   "targetId": "dimethyl-oxalate",
   "x": 26,
   "y": 1148,
   "w": 74,
   "h": 18,
   "label": "→ シュウ酸ジメチル",
   "reactionIds": [
    "oxalic-acid-methanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:methanol>methyl-acetate",
   "from": "methanol",
   "targetId": "methyl-acetate",
   "x": 136,
   "y": 1148,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸メチル",
   "reactionIds": [
    "acetic-acid-methanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:methanol>methyl-formate",
   "from": "methanol",
   "targetId": "methyl-formate",
   "x": 26,
   "y": 1168,
   "w": 74,
   "h": 18,
   "label": "→ ギ酸メチル",
   "reactionIds": [
    "formic-acid-methanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:methanol>methyl-propionate",
   "from": "methanol",
   "targetId": "methyl-propionate",
   "x": 136,
   "y": 1168,
   "w": 74,
   "h": 18,
   "label": "→ プロピオン酸Me",
   "reactionIds": [
    "propionic-acid-methanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:methanol>methyl-salicylate",
   "from": "methanol",
   "targetId": "methyl-salicylate",
   "x": 26,
   "y": 1188,
   "w": 74,
   "h": 18,
   "label": "→ サリチル酸メチル",
   "reactionIds": [
    "salicylic-acid-methyl-esterification"
   ],
   "tier": "primary",
   "targetIsland": "aromatic",
   "isCrossIsland": true
  },
  {
   "id": "chip:butan-1-ol>butyl-acetate",
   "from": "butan-1-ol",
   "targetId": "butyl-acetate",
   "x": 1526,
   "y": 1148,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸ブチル",
   "reactionIds": [
    "acetic-acid-butanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:3-methylbutan-1-ol>isoamyl-acetate",
   "from": "3-methylbutan-1-ol",
   "targetId": "isoamyl-acetate",
   "x": 326,
   "y": 1390,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸イソアミル",
   "reactionIds": [
    "acetic-acid-isoamyl-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:formic-acid>ethyl-formate",
   "from": "formic-acid",
   "targetId": "ethyl-formate",
   "x": 326,
   "y": 906,
   "w": 74,
   "h": 18,
   "label": "→ ギ酸エチル",
   "reactionIds": [
    "formic-acid-ethanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:formic-acid>methyl-formate",
   "from": "formic-acid",
   "targetId": "methyl-formate",
   "x": 436,
   "y": 906,
   "w": 74,
   "h": 18,
   "label": "→ ギ酸メチル",
   "reactionIds": [
    "formic-acid-methanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:propionic-acid>ethyl-propionate",
   "from": "propionic-acid",
   "targetId": "ethyl-propionate",
   "x": 926,
   "y": 1390,
   "w": 74,
   "h": 18,
   "label": "→ プロピオン酸Et",
   "reactionIds": [
    "propionic-acid-ethanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:propionic-acid>methyl-propionate",
   "from": "propionic-acid",
   "targetId": "methyl-propionate",
   "x": 1036,
   "y": 1390,
   "w": 74,
   "h": 18,
   "label": "→ プロピオン酸Me",
   "reactionIds": [
    "propionic-acid-methanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:butanoic-acid>ethyl-butyrate",
   "from": "butanoic-acid",
   "targetId": "ethyl-butyrate",
   "x": 1526,
   "y": 1632,
   "w": 74,
   "h": 18,
   "label": "→ 酪酸エチル",
   "reactionIds": [
    "butanoic-acid-ethanol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": true
  },
  {
   "id": "chip:acetic-anhydride>acetanilide",
   "from": "acetic-anhydride",
   "targetId": "acetanilide",
   "x": 1526,
   "y": 180,
   "w": 74,
   "h": 18,
   "label": "→ アセトアニリド",
   "reactionIds": [
    "aniline-acetic-anhydride"
   ],
   "tier": "primary",
   "targetIsland": "aromatic",
   "isCrossIsland": true
  },
  {
   "id": "chip:acetic-anhydride>aspirin",
   "from": "acetic-anhydride",
   "targetId": "aspirin",
   "x": 1636,
   "y": 180,
   "w": 74,
   "h": 18,
   "label": "→ アセチルサリチル酸",
   "reactionIds": [
    "salicylic-acid-acetylation"
   ],
   "tier": "primary",
   "targetIsland": "aromatic",
   "isCrossIsland": true
  },
  {
   "id": "chip:acetic-anhydride>cellulose-acetate",
   "from": "acetic-anhydride",
   "targetId": "cellulose-acetate",
   "x": 1526,
   "y": 200,
   "w": 74,
   "h": 18,
   "label": "→ セルロースアセテート",
   "reactionIds": [
    "cellulose-acetylation"
   ],
   "tier": "secondary",
   "targetIsland": "sugar",
   "isCrossIsland": true
  },
  {
   "id": "chip:propene>cumene",
   "from": "propene",
   "targetId": "cumene",
   "x": 326,
   "y": 422,
   "w": 74,
   "h": 18,
   "label": "→ クメン",
   "reactionIds": [
    "benzene-propene-cumene"
   ],
   "tier": "secondary",
   "targetIsland": "aromatic",
   "isCrossIsland": true
  },
  {
   "id": "chip:propene>polypropylene",
   "from": "propene",
   "targetId": "polypropylene",
   "x": 436,
   "y": 422,
   "w": 74,
   "h": 18,
   "label": "→ ポリプロピレン",
   "reactionIds": [
    "propene-polymerization"
   ],
   "tier": "primary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:isobutene>2-chloro-2-methylpropane",
   "from": "isobutene",
   "targetId": "2-chloro-2-methylpropane",
   "x": 26,
   "y": 1632,
   "w": 74,
   "h": 18,
   "label": "→ 2-クロロ-2-メチルプロパン",
   "reactionIds": [
    "isobutene-hydrogen-chloride"
   ],
   "tier": "secondary",
   "targetIsland": "aliphatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:isobutene>iir",
   "from": "isobutene",
   "targetId": "iir",
   "x": 136,
   "y": 1632,
   "w": 74,
   "h": 18,
   "label": "→ IIR",
   "reactionIds": [
    "iir-copolymerization"
   ],
   "tier": "secondary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:formaldehyde>melamine-resin",
   "from": "formaldehyde",
   "targetId": "melamine-resin",
   "x": 326,
   "y": 1148,
   "w": 74,
   "h": 18,
   "label": "→ メラミン樹脂",
   "reactionIds": [
    "melamine-resin-condensation"
   ],
   "tier": "secondary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:formaldehyde>phenol-resin",
   "from": "formaldehyde",
   "targetId": "phenol-resin",
   "x": 436,
   "y": 1148,
   "w": 74,
   "h": 18,
   "label": "→ フェノール樹脂",
   "reactionIds": [
    "phenol-resin-condensation"
   ],
   "tier": "secondary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:formaldehyde>urea-resin",
   "from": "formaldehyde",
   "targetId": "urea-resin",
   "x": 326,
   "y": 1168,
   "w": 74,
   "h": 18,
   "label": "→ 尿素樹脂",
   "reactionIds": [
    "urea-resin-condensation"
   ],
   "tier": "secondary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:acetone>iodoform",
   "from": "acetone",
   "targetId": "iodoform",
   "x": 26,
   "y": 180,
   "w": 74,
   "h": 18,
   "label": "→ ヨードホルム",
   "reactionIds": [
    "acetone-iodoform"
   ],
   "tier": "secondary",
   "targetIsland": "aliphatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:aspirin>acetic-acid",
   "from": "aspirin",
   "targetId": "acetic-acid",
   "x": 3342,
   "y": 664,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸",
   "reactionIds": [
    "aspirin-hydrolysis"
   ],
   "tier": "primary",
   "targetIsland": "aliphatic",
   "isCrossIsland": true
  },
  {
   "id": "chip:methyl-salicylate>methanol",
   "from": "methyl-salicylate",
   "targetId": "methanol",
   "x": 3042,
   "y": 906,
   "w": 74,
   "h": 18,
   "label": "→ メタノール",
   "reactionIds": [
    "methyl-salicylate-hydrolysis"
   ],
   "tier": "primary",
   "targetIsland": "aliphatic",
   "isCrossIsland": true
  },
  {
   "id": "chip:benzene>benzenesulfonic-acid",
   "from": "benzene",
   "targetId": "benzenesulfonic-acid",
   "x": 3042,
   "y": 1390,
   "w": 74,
   "h": 18,
   "label": "→ ベンゼンスルホン酸",
   "reactionIds": [
    "benzene-sulfonation"
   ],
   "tier": "primary",
   "targetIsland": "aromatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:benzene>cumene",
   "from": "benzene",
   "targetId": "cumene",
   "x": 3152,
   "y": 1390,
   "w": 74,
   "h": 18,
   "label": "→ クメン",
   "reactionIds": [
    "benzene-propene-cumene"
   ],
   "tier": "secondary",
   "targetIsland": "aromatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:benzene>cyclohexane",
   "from": "benzene",
   "targetId": "cyclohexane",
   "x": 3042,
   "y": 1410,
   "w": 74,
   "h": 18,
   "label": "→ シクロヘキサン",
   "reactionIds": [
    "arene-hydrogenation-benzene-cyclohexane"
   ],
   "tier": "secondary",
   "targetIsland": "aliphatic",
   "isCrossIsland": true
  },
  {
   "id": "chip:phenol>2,4,6-tribromophenol",
   "from": "phenol",
   "targetId": "2,4,6-tribromophenol",
   "x": 2442,
   "y": 906,
   "w": 74,
   "h": 18,
   "label": "→ 2,4,6-トリブロモフェノール",
   "reactionIds": [
    "phenol-bromination"
   ],
   "tier": "primary",
   "targetIsland": "aromatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:phenol>p-hydroxyazobenzene",
   "from": "phenol",
   "targetId": "p-hydroxyazobenzene",
   "x": 2552,
   "y": 906,
   "w": 74,
   "h": 18,
   "label": "→ p-ヒドロキシアゾベンゼン",
   "reactionIds": [
    "diazonium-phenol-coupling"
   ],
   "tier": "primary",
   "targetIsland": "aromatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:phenol>phenol-resin",
   "from": "phenol",
   "targetId": "phenol-resin",
   "x": 2442,
   "y": 926,
   "w": 74,
   "h": 18,
   "label": "→ フェノール樹脂",
   "reactionIds": [
    "phenol-resin-condensation"
   ],
   "tier": "secondary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:phenol>phenolphthalein",
   "from": "phenol",
   "targetId": "phenolphthalein",
   "x": 2552,
   "y": 926,
   "w": 74,
   "h": 18,
   "label": "→ フェノールフタレイン",
   "reactionIds": [
    "phenol-phthalein"
   ],
   "tier": "primary",
   "targetIsland": "aromatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:phenol>phenyl-acetate",
   "from": "phenol",
   "targetId": "phenyl-acetate",
   "x": 2442,
   "y": 946,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸フェニル",
   "reactionIds": [
    "phenol-acetylation"
   ],
   "tier": "secondary",
   "targetIsland": "aromatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:aniline>acetanilide",
   "from": "aniline",
   "targetId": "acetanilide",
   "x": 2442,
   "y": 1390,
   "w": 74,
   "h": 18,
   "label": "→ アセトアニリド",
   "reactionIds": [
    "aniline-acetic-anhydride"
   ],
   "tier": "primary",
   "targetIsland": "aromatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:cumene-hydroperoxide>acetone",
   "from": "cumene-hydroperoxide",
   "targetId": "acetone",
   "x": 2742,
   "y": 906,
   "w": 74,
   "h": 18,
   "label": "→ アセトン",
   "reactionIds": [
    "cumene-hydroperoxide-decomposition"
   ],
   "tier": "primary",
   "targetIsland": "aliphatic",
   "isCrossIsland": true
  },
  {
   "id": "chip:styrene>polystyrene",
   "from": "styrene",
   "targetId": "polystyrene",
   "x": 3342,
   "y": 1148,
   "w": 74,
   "h": 18,
   "label": "→ ポリスチレン",
   "reactionIds": [
    "styrene-polymerization"
   ],
   "tier": "primary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:styrene>sbr",
   "from": "styrene",
   "targetId": "sbr",
   "x": 3452,
   "y": 1148,
   "w": 74,
   "h": 18,
   "label": "→ SBR",
   "reactionIds": [
    "styrene-butadiene-copolymerization"
   ],
   "tier": "secondary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:p-xylene>terephthalic-acid",
   "from": "p-xylene",
   "targetId": "terephthalic-acid",
   "x": 1842,
   "y": 1390,
   "w": 74,
   "h": 18,
   "label": "→ テレフタル酸",
   "reactionIds": [
    "p-xylene-oxidation"
   ],
   "tier": "primary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:chlorobenzene>sodium-phenoxide",
   "from": "chlorobenzene",
   "targetId": "sodium-phenoxide",
   "x": 3042,
   "y": 1148,
   "w": 74,
   "h": 18,
   "label": "→ ナトリウムフェノキシド",
   "reactionIds": [
    "chlorobenzene-dow-phenol"
   ],
   "tier": "primary",
   "targetIsland": "aromatic",
   "isCrossIsland": false
  },
  {
   "id": "chip:glycerol>triacetin",
   "from": "glycerol",
   "targetId": "triacetin",
   "x": 4558,
   "y": 664,
   "w": 74,
   "h": 18,
   "label": "→ トリアセチン",
   "reactionIds": [
    "acetic-acid-glycerol-esterification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": false
  },
  {
   "id": "chip:tristearin>sodium-stearate",
   "from": "tristearin",
   "targetId": "sodium-stearate",
   "x": 4258,
   "y": 664,
   "w": 74,
   "h": 18,
   "label": "→ ステアリン酸ナトリウム",
   "reactionIds": [
    "tristearin-saponification"
   ],
   "tier": "primary",
   "targetIsland": "lipid",
   "isCrossIsland": false
  },
  {
   "id": "chip:triolein>sodium-oleate",
   "from": "triolein",
   "targetId": "sodium-oleate",
   "x": 4858,
   "y": 664,
   "w": 74,
   "h": 18,
   "label": "→ オレイン酸ナトリウム",
   "reactionIds": [
    "triolein-saponification"
   ],
   "tier": "secondary",
   "targetIsland": "lipid",
   "isCrossIsland": false
  },
  {
   "id": "chip:triolein>tristearin",
   "from": "triolein",
   "targetId": "tristearin",
   "x": 4968,
   "y": 664,
   "w": 74,
   "h": 18,
   "label": "→ トリステアリン",
   "reactionIds": [
    "triolein-hydrogenation"
   ],
   "tier": "primary",
   "targetIsland": "lipid",
   "isCrossIsland": false
  },
  {
   "id": "chip:ethylene-glycol>pet",
   "from": "ethylene-glycol",
   "targetId": "pet",
   "x": 5158,
   "y": 1148,
   "w": 74,
   "h": 18,
   "label": "→ PET",
   "reactionIds": [
    "pet-condensation"
   ],
   "tier": "primary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:ethyl-propionate>ethanol",
   "from": "ethyl-propionate",
   "targetId": "ethanol",
   "x": 5158,
   "y": 180,
   "w": 74,
   "h": 18,
   "label": "→ エタノール",
   "reactionIds": [
    "ethyl-propionate-saponification"
   ],
   "tier": "secondary",
   "targetIsland": "aliphatic",
   "isCrossIsland": true
  },
  {
   "id": "chip:ethyl-propionate>propionic-acid",
   "from": "ethyl-propionate",
   "targetId": "propionic-acid",
   "x": 5268,
   "y": 180,
   "w": 74,
   "h": 18,
   "label": "→ プロピオン酸",
   "reactionIds": [
    "ethyl-propionate-saponification"
   ],
   "tier": "secondary",
   "targetIsland": "aliphatic",
   "isCrossIsland": true
  },
  {
   "id": "chip:adipoyl-chloride>nylon66",
   "from": "adipoyl-chloride",
   "targetId": "nylon66",
   "x": 3658,
   "y": 1148,
   "w": 74,
   "h": 18,
   "label": "→ ナイロン-6,6",
   "reactionIds": [
    "nylon66-acid-chloride-condensation"
   ],
   "tier": "secondary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:lactose>glucose",
   "from": "lactose",
   "targetId": "glucose",
   "x": 26,
   "y": 2482,
   "w": 74,
   "h": 18,
   "label": "→ グルコース",
   "reactionIds": [
    "lactose-hydrolysis"
   ],
   "tier": "secondary",
   "targetIsland": "sugar",
   "isCrossIsland": false
  },
  {
   "id": "chip:starch>glucose",
   "from": "starch",
   "targetId": "glucose",
   "x": 326,
   "y": 2482,
   "w": 74,
   "h": 18,
   "label": "→ グルコース",
   "reactionIds": [
    "starch-hydrolysis-glucose"
   ],
   "tier": "primary",
   "targetIsland": "sugar",
   "isCrossIsland": false
  },
  {
   "id": "chip:glucose>ethanol",
   "from": "glucose",
   "targetId": "ethanol",
   "x": 626,
   "y": 2240,
   "w": 74,
   "h": 18,
   "label": "→ エタノール",
   "reactionIds": [
    "glucose-fermentation"
   ],
   "tier": "primary",
   "targetIsland": "aliphatic",
   "isCrossIsland": true
  },
  {
   "id": "chip:cellulose>acetic-acid",
   "from": "cellulose",
   "targetId": "acetic-acid",
   "x": 926,
   "y": 2240,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸",
   "reactionIds": [
    "cellulose-acetylation"
   ],
   "tier": "secondary",
   "targetIsland": "aliphatic",
   "isCrossIsland": true
  },
  {
   "id": "chip:fructose>glucose",
   "from": "fructose",
   "targetId": "glucose",
   "x": 326,
   "y": 1998,
   "w": 74,
   "h": 18,
   "label": "→ グルコース",
   "reactionIds": [
    "fructose-base-isomerization"
   ],
   "tier": "secondary",
   "targetIsland": "sugar",
   "isCrossIsland": false
  },
  {
   "id": "chip:protein>",
   "from": "protein",
   "targetId": "",
   "x": 2142,
   "y": 1998,
   "w": 74,
   "h": 18,
   "label": "→ アミノ酸類",
   "reactionIds": [
    "protein-hydrolysis"
   ],
   "tier": "secondary",
   "targetIsland": null,
   "isCrossIsland": false
  },
  {
   "id": "chip:6-aminohexanoic-acid>nylon6",
   "from": "6-aminohexanoic-acid",
   "targetId": "nylon6",
   "x": 2442,
   "y": 1998,
   "w": 74,
   "h": 18,
   "label": "→ ナイロン-6",
   "reactionIds": [
    "nylon6-from-aminoacid"
   ],
   "tier": "secondary",
   "targetIsland": "polymer",
   "isCrossIsland": true
  },
  {
   "id": "chip:pvac>acetic-acid",
   "from": "pvac",
   "targetId": "acetic-acid",
   "x": 5158,
   "y": 1998,
   "w": 74,
   "h": 18,
   "label": "→ 酢酸",
   "reactionIds": [
    "pvac-hydrolysis"
   ],
   "tier": "secondary",
   "targetIsland": "aliphatic",
   "isCrossIsland": true
  },
  {
   "id": "chip-in:ethene>polyethylene",
   "from": "polyethylene",
   "targetId": "ethene",
   "direction": "in",
   "x": 3658,
   "y": 3208,
   "w": 74,
   "h": 18,
   "label": "← エテン",
   "reactionIds": [
    "ethene-polymerization"
   ],
   "tier": "primary",
   "targetIsland": "aliphatic",
   "isCrossIsland": true
  },
  {
   "id": "chip-in:propene>polypropylene",
   "from": "polypropylene",
   "targetId": "propene",
   "direction": "in",
   "x": 3958,
   "y": 3208,
   "w": 74,
   "h": 18,
   "label": "← プロペン",
   "reactionIds": [
    "propene-polymerization"
   ],
   "tier": "primary",
   "targetIsland": "aliphatic",
   "isCrossIsland": true
  },
  {
   "id": "chip-in:styrene>polystyrene",
   "from": "polystyrene",
   "targetId": "styrene",
   "direction": "in",
   "x": 4258,
   "y": 3208,
   "w": 74,
   "h": 18,
   "label": "← スチレン",
   "reactionIds": [
    "styrene-polymerization"
   ],
   "tier": "primary",
   "targetIsland": "aromatic",
   "isCrossIsland": true
  },
  {
   "id": "chip-in:ethyne>polyacetylene",
   "from": "polyacetylene",
   "targetId": "ethyne",
   "direction": "in",
   "x": 4558,
   "y": 3208,
   "w": 74,
   "h": 18,
   "label": "← エチン",
   "reactionIds": [
    "polyacetylene-polymerization"
   ],
   "tier": "primary",
   "targetIsland": "aliphatic",
   "isCrossIsland": true
  },
  {
   "id": "chip-in:phenol>phenol-resin",
   "from": "phenol-resin",
   "targetId": "phenol",
   "direction": "in",
   "x": 5158,
   "y": 3208,
   "w": 74,
   "h": 18,
   "label": "← フェノール",
   "reactionIds": [
    "phenol-resin-condensation"
   ],
   "tier": "primary",
   "targetIsland": "aromatic",
   "isCrossIsland": true
  }
 ],
 "isolated": [
  {
   "id": "1,3-dibromopropane",
   "name": "1,3-ジブロモプロパン（トリメチレンジブロミド）",
   "label": "1,3-ジブロモプロパン",
   "formula": "C3H6Br2",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=3&shape=d-propane-c3&focus=1%2C3-dibromopropane"
  },
  {
   "id": "1-bromopropane",
   "name": "1-ブロモプロパン",
   "label": "1-ブロモプロパン",
   "formula": "C3H7Br",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=3&shape=d-propane-c3&focus=1-bromopropane"
  },
  {
   "id": "1-chloro-2-methylpropane",
   "name": "1-クロロ-2-メチルプロパン（イソブチルクロリド）",
   "label": "1-クロロ-2-メチル…",
   "formula": "C4H9Cl",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=4&shape=d-isobutane-c4&focus=1-chloro-2-methylpropane"
  },
  {
   "id": "1-chlorobutane",
   "name": "1-クロロブタン",
   "label": "1-クロロブタン",
   "formula": "C4H9Cl",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=4&shape=d-butane-c4&focus=1-chlorobutane"
  },
  {
   "id": "1-chloropropane",
   "name": "1-クロロプロパン",
   "label": "1-クロロプロパン",
   "formula": "C3H7Cl",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=3&shape=d-propane-c3&focus=1-chloropropane"
  },
  {
   "id": "1-chloropropene",
   "name": "1-クロロプロペン",
   "label": "1-クロロプロペン",
   "formula": "C3H5Cl",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=3&shape=d-propene-c3&focus=1-chloropropene"
  },
  {
   "id": "2,2-dimethylbutane",
   "name": "2,2-ジメチルブタン（ネオヘキサン）",
   "label": "2,2-ジメチルブタン",
   "formula": "C6H14",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=6&shape=d-2%2C2-dimethylbutane-c6&focus=2%2C2-dimethylbutane"
  },
  {
   "id": "2,3-dimethylbutane",
   "name": "2,3-ジメチルブタン（ジイソプロピル）",
   "label": "2,3-ジメチルブタン",
   "formula": "C6H14",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=6&shape=d-2%2C3-dimethylbutane-c6&focus=2%2C3-dimethylbutane"
  },
  {
   "id": "2-bromopropane",
   "name": "2-ブロモプロパン（イソプロピルブロミド）",
   "label": "2-ブロモプロパン",
   "formula": "C3H7Br",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=3&shape=d-propane-c3&focus=2-bromopropane"
  },
  {
   "id": "2-chlorobutane",
   "name": "2-クロロブタン",
   "label": "2-クロロブタン",
   "formula": "C4H9Cl",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=4&shape=d-butane-c4&focus=2-chlorobutane"
  },
  {
   "id": "2-chloropropane",
   "name": "2-クロロプロパン（イソプロピルクロリド）",
   "label": "2-クロロプロパン",
   "formula": "C3H7Cl",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=3&shape=d-propane-c3&focus=2-chloropropane"
  },
  {
   "id": "2-chloropropene",
   "name": "2-クロロプロペン",
   "label": "2-クロロプロペン",
   "formula": "C3H5Cl",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=3&shape=d-propene-c3&focus=2-chloropropene"
  },
  {
   "id": "2-methylpentane",
   "name": "2-メチルペンタン（イソヘキサン）",
   "label": "2-メチルペンタン",
   "formula": "C6H14",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=6&shape=d-2-methylpentane-c6&focus=2-methylpentane"
  },
  {
   "id": "3-chloropropene",
   "name": "3-クロロプロペン（アリルクロリド）",
   "label": "3-クロロプロペン",
   "formula": "C3H5Cl",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=3&shape=d-propene-c3&focus=3-chloropropene"
  },
  {
   "id": "3-methylpentane",
   "name": "3-メチルペンタン",
   "label": "3-メチルペンタン",
   "formula": "C6H14",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=6&shape=d-3-methylpentane-c6&focus=3-methylpentane"
  },
  {
   "id": "acrolein",
   "name": "アクロレイン（プロペナール）",
   "label": "アクロレイン",
   "formula": "C3H4O",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=aldehyde&cpartial=3&shape=d-ethene-c3&focus=acrolein"
  },
  {
   "id": "allyl-alcohol",
   "name": "アリルアルコール（プロパ-2-エン-1-オール）",
   "label": "アリルアルコール",
   "formula": "C3H6O",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=3&shape=d-propene-c3&focus=allyl-alcohol"
  },
  {
   "id": "but-1-ene",
   "name": "ブタ-1-エン（1-ブテン）",
   "label": "ブタ-1-エン",
   "formula": "C4H8",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkene&cpartial=4&shape=d-but-1-ene-c4&focus=but-1-ene"
  },
  {
   "id": "but-1-yne",
   "name": "ブタ-1-イン（1-ブチン）",
   "label": "ブタ-1-イン",
   "formula": "C4H6",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkyne&cpartial=4&shape=d-but-1-yne-c4&focus=but-1-yne"
  },
  {
   "id": "but-2-ene",
   "name": "ブタ-2-エン（2-ブテン）",
   "label": "ブタ-2-エン",
   "formula": "C4H8",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkene&cpartial=4&shape=d-but-2-ene-c4&focus=but-2-ene"
  },
  {
   "id": "but-2-yne",
   "name": "ブタ-2-イン（2-ブチン）",
   "label": "ブタ-2-イン",
   "formula": "C4H6",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkyne&cpartial=4&shape=d-but-2-yne-c4&focus=but-2-yne"
  },
  {
   "id": "but-3-enoic-acid",
   "name": "ブタ-3-エン酸",
   "label": "ブタ-3-エン酸",
   "formula": "C4H6O2",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=4&shape=d-propene-c4&focus=but-3-enoic-acid"
  },
  {
   "id": "butane",
   "name": "ブタン",
   "label": "ブタン",
   "formula": "C4H10",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=4&shape=d-butane-c4&focus=butane"
  },
  {
   "id": "carbon-tetrachloride",
   "name": "テトラクロロメタン（四塩化炭素）",
   "label": "テトラクロロメタン",
   "formula": "CCl4",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=1&shape=d-methane-c1&focus=carbon-tetrachloride"
  },
  {
   "id": "chlorocyclohexane",
   "name": "クロロシクロヘキサン",
   "label": "クロロシクロヘキサン",
   "formula": "C6H11Cl",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=cyclohexane&preset=tray&focus=chlorocyclohexane"
  },
  {
   "id": "chloroethane",
   "name": "クロロエタン（塩化エチル）",
   "label": "クロロエタン",
   "formula": "C2H5Cl",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=2&shape=d-ethane-c2&focus=chloroethane"
  },
  {
   "id": "chloroform",
   "name": "トリクロロメタン（クロロホルム）",
   "label": "トリクロロメタン",
   "formula": "CHCl3",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=1&shape=d-methane-c1&focus=chloroform"
  },
  {
   "id": "crotonic-acid",
   "name": "クロトン酸（ブタ-2-エン酸）",
   "label": "クロトン酸",
   "formula": "C4H6O2",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=4&shape=d-propene-c4&focus=crotonic-acid"
  },
  {
   "id": "cyclobutane",
   "name": "シクロブタン",
   "label": "シクロブタン",
   "formula": "C4H8",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=cyclobutane&preset=none&focus=cyclobutane"
  },
  {
   "id": "cyclohexene",
   "name": "シクロヘキセン",
   "label": "シクロヘキセン",
   "formula": "C6H10",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=cyclohexene&preset=none&focus=cyclohexene"
  },
  {
   "id": "cyclopentane",
   "name": "シクロペンタン",
   "label": "シクロペンタン",
   "formula": "C5H10",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=cyclopentane&preset=none&focus=cyclopentane"
  },
  {
   "id": "cyclopropane",
   "name": "シクロプロパン",
   "label": "シクロプロパン",
   "formula": "C3H6",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=cyclopropane&preset=none&focus=cyclopropane"
  },
  {
   "id": "decane",
   "name": "デカン",
   "label": "デカン",
   "formula": "C10H22",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=10&shape=d-decane-c10&focus=decane"
  },
  {
   "id": "dichloromethane",
   "name": "ジクロロメタン（塩化メチレン）",
   "label": "ジクロロメタン",
   "formula": "CH2Cl2",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=1&shape=d-methane-c1&focus=dichloromethane"
  },
  {
   "id": "eicosane",
   "name": "エイコサン",
   "label": "エイコサン",
   "formula": "C20H42",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=20&shape=d-eicosane-c20&focus=eicosane"
  },
  {
   "id": "ethenol",
   "name": "エテノール（ビニルアルコール）",
   "label": "エテノール",
   "formula": "C2H4O",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=2&shape=d-ethene-c2&focus=ethenol"
  },
  {
   "id": "heptane",
   "name": "ヘプタン",
   "label": "ヘプタン",
   "formula": "C7H16",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=7&shape=d-heptane-c7&focus=heptane"
  },
  {
   "id": "hexane",
   "name": "ヘキサン",
   "label": "ヘキサン",
   "formula": "C6H14",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=6&shape=d-hexane-c6&focus=hexane"
  },
  {
   "id": "iodoethane",
   "name": "ヨードエタン（ヨウ化エチル）",
   "label": "ヨードエタン",
   "formula": "C2H5I",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=halogen&cpartial=2&shape=d-ethane-c2&focus=iodoethane"
  },
  {
   "id": "isobutane",
   "name": "2-メチルプロパン（イソブタン）",
   "label": "2-メチルプロパン",
   "formula": "C4H10",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=4&shape=d-isobutane-c4&focus=isobutane"
  },
  {
   "id": "isopentane",
   "name": "2-メチルブタン（イソペンタン）",
   "label": "2-メチルブタン",
   "formula": "C5H12",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=5&shape=d-isopentane-c5&focus=isopentane"
  },
  {
   "id": "neopentane",
   "name": "2,2-ジメチルプロパン（ネオペンタン）",
   "label": "2,2-ジメチルプロパン",
   "formula": "C5H12",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=5&shape=d-neopentane-c5&focus=neopentane"
  },
  {
   "id": "nonane",
   "name": "ノナン",
   "label": "ノナン",
   "formula": "C9H20",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=9&shape=d-nonane-c9&focus=nonane"
  },
  {
   "id": "octane",
   "name": "オクタン",
   "label": "オクタン",
   "formula": "C8H18",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=8&shape=d-octane-c8&focus=octane"
  },
  {
   "id": "pent-1-ene",
   "name": "ペンタ-1-エン",
   "label": "ペンタ-1-エン",
   "formula": "C5H10",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkene&cpartial=5&shape=d-pent-1-ene-c5&focus=pent-1-ene"
  },
  {
   "id": "pent-1-yne",
   "name": "ペンタ-1-イン",
   "label": "ペンタ-1-イン",
   "formula": "C5H8",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkyne&cpartial=5&shape=d-pent-1-yne-c5&focus=pent-1-yne"
  },
  {
   "id": "pent-2-ene",
   "name": "ペンタ-2-エン",
   "label": "ペンタ-2-エン",
   "formula": "C5H10",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkene&cpartial=5&shape=d-pent-2-ene-c5&focus=pent-2-ene"
  },
  {
   "id": "pent-2-yne",
   "name": "ペンタ-2-イン",
   "label": "ペンタ-2-イン",
   "formula": "C5H8",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkyne&cpartial=5&shape=d-pent-2-yne-c5&focus=pent-2-yne"
  },
  {
   "id": "pentane",
   "name": "ペンタン",
   "label": "ペンタン",
   "formula": "C5H12",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alkane&cpartial=5&shape=d-pentane-c5&focus=pentane"
  },
  {
   "id": "prop-1-en-1-ol",
   "name": "プロパ-1-エン-1-オール",
   "label": "プロパ-1-エン-1-…",
   "formula": "C3H6O",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=3&shape=d-propene-c3&focus=prop-1-en-1-ol"
  },
  {
   "id": "prop-1-en-2-ol",
   "name": "プロパ-1-エン-2-オール（イソプロペニルアルコール）",
   "label": "プロパ-1-エン-2-…",
   "formula": "C3H6O",
   "region": "hydrocarbon",
   "regionName": "炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=3&shape=d-propene-c3&focus=prop-1-en-2-ol"
  },
  {
   "id": "anthracene",
   "name": "アントラセン",
   "label": "アントラセン",
   "formula": "C14H10",
   "region": "aromatic",
   "regionName": "芳香族炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=anthracene&preset=none&focus=anthracene"
  },
  {
   "id": "m-xylene",
   "name": "m-キシレン（1,3-ジメチルベンゼン）",
   "label": "m-キシレン",
   "formula": "C8H10",
   "region": "aromatic",
   "regionName": "芳香族炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch3x2&focus=m-xylene"
  },
  {
   "id": "naphthalene",
   "name": "ナフタレン",
   "label": "ナフタレン",
   "formula": "C10H8",
   "region": "aromatic",
   "regionName": "芳香族炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=naphthalene&preset=none&focus=naphthalene"
  },
  {
   "id": "p-dichlorobenzene",
   "name": "p-ジクロロベンゼン（1,4-ジクロロベンゼン）",
   "label": "p-ジクロロベンゼン",
   "formula": "C6H4Cl2",
   "region": "aromatic",
   "regionName": "芳香族炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-clx2&focus=p-dichlorobenzene"
  },
  {
   "id": "p-divinylbenzene",
   "name": "p-ジビニルベンゼン",
   "label": "p-ジビニルベンゼン",
   "formula": "C10H10",
   "region": "aromatic",
   "regionName": "芳香族炭化水素",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch_ch2x2&focus=p-divinylbenzene"
  },
  {
   "id": "1-methoxypropane",
   "name": "1-メトキシプロパン（メチルプロピルエーテル）",
   "label": "1-メトキシプロパン",
   "formula": "C4H10O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=ether&cpartial=4&shape=d-methane%2Bpropane-c4&focus=1-methoxypropane"
  },
  {
   "id": "2,2-dimethylpropan-1-ol",
   "name": "2,2-ジメチルプロパン-1-オール（ネオペンチルアルコール）",
   "label": "2,2-ジメチルプロパ…",
   "formula": "C5H12O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=5&shape=d-neopentane-c5&focus=2%2C2-dimethylpropan-1-ol"
  },
  {
   "id": "2-methoxypropane",
   "name": "2-メトキシプロパン（メチルイソプロピルエーテル）",
   "label": "2-メトキシプロパン",
   "formula": "C4H10O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=ether&cpartial=4&shape=d-methane%2Bpropane-c4&focus=2-methoxypropane"
  },
  {
   "id": "2-methylbutan-1-ol",
   "name": "2-メチルブタン-1-オール",
   "label": "2-メチルブタン-1-…",
   "formula": "C5H12O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=5&shape=d-isopentane-c5&focus=2-methylbutan-1-ol"
  },
  {
   "id": "2-methylbutan-2-ol",
   "name": "2-メチルブタン-2-オール（tert-アミルアルコール）",
   "label": "2-メチルブタン-2-…",
   "formula": "C5H12O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=5&shape=d-isopentane-c5&focus=2-methylbutan-2-ol"
  },
  {
   "id": "2-methylpropan-1-ol",
   "name": "2-メチルプロパン-1-オール（イソブタノール）",
   "label": "2-メチルプロパン-1…",
   "formula": "C4H10O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=4&shape=d-isobutane-c4&focus=2-methylpropan-1-ol"
  },
  {
   "id": "3-methylbutan-2-ol",
   "name": "3-メチルブタン-2-オール",
   "label": "3-メチルブタン-2-…",
   "formula": "C5H12O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=5&shape=d-isopentane-c5&focus=3-methylbutan-2-ol"
  },
  {
   "id": "butan-2-ol",
   "name": "ブタン-2-オール（2-ブタノール）",
   "label": "ブタン-2-オール",
   "formula": "C4H10O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=4&shape=d-butane-c4&focus=butan-2-ol"
  },
  {
   "id": "dimethyl-ether",
   "name": "ジメチルエーテル（メトキシメタン）",
   "label": "ジメチルエーテル",
   "formula": "C2H6O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=ether&cpartial=2&shape=d-methanex2-c2&focus=dimethyl-ether"
  },
  {
   "id": "ethanolamine",
   "name": "エタノールアミン（2-アミノエタン-1-オール）",
   "label": "エタノールアミン",
   "formula": "C2H7NO",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amino-alcohol&cpartial=2&shape=d-ethane-c2&focus=ethanolamine"
  },
  {
   "id": "methoxyethane",
   "name": "メトキシエタン（メチルエチルエーテル）",
   "label": "メトキシエタン",
   "formula": "C3H8O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=ether&cpartial=3&shape=d-ethane%2Bmethane-c3&focus=methoxyethane"
  },
  {
   "id": "pentan-1-ol",
   "name": "ペンタン-1-オール（1-ペンタノール）",
   "label": "ペンタン-1-オール",
   "formula": "C5H12O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=5&shape=d-pentane-c5&focus=pentan-1-ol"
  },
  {
   "id": "pentan-2-ol",
   "name": "ペンタン-2-オール（2-ペンタノール）",
   "label": "ペンタン-2-オール",
   "formula": "C5H12O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=5&shape=d-pentane-c5&focus=pentan-2-ol"
  },
  {
   "id": "pentan-3-ol",
   "name": "ペンタン-3-オール（3-ペンタノール）",
   "label": "ペンタン-3-オール",
   "formula": "C5H12O",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=alcohol&cpartial=5&shape=d-pentane-c5&focus=pentan-3-ol"
  },
  {
   "id": "propylene-glycol",
   "name": "プロピレングリコール（プロパン-1,2-ジオール）",
   "label": "プロピレングリコール",
   "formula": "C3H8O2",
   "region": "alcohol-ether",
   "regionName": "アルコール・エーテル",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=polyol&cpartial=3&shape=d-propane-c3&focus=propylene-glycol"
  },
  {
   "id": "2,2-dimethylpropanal",
   "name": "2,2-ジメチルプロパナール（ピバルアルデヒド）",
   "label": "2,2-ジメチルプロパ…",
   "formula": "C5H10O",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=aldehyde&cpartial=5&shape=d-isobutane-c5&focus=2%2C2-dimethylpropanal"
  },
  {
   "id": "2,2-dimethylpropanoic-acid",
   "name": "2,2-ジメチルプロパン酸（ピバル酸）",
   "label": "2,2-ジメチルプロパ…",
   "formula": "C5H10O2",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=5&shape=d-isobutane-c5&focus=2%2C2-dimethylpropanoic-acid"
  },
  {
   "id": "2-methylbutanal",
   "name": "2-メチルブタナール",
   "label": "2-メチルブタナール",
   "formula": "C5H10O",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=aldehyde&cpartial=5&shape=d-butane-c5&focus=2-methylbutanal"
  },
  {
   "id": "2-methylbutanoic-acid",
   "name": "2-メチルブタン酸",
   "label": "2-メチルブタン酸",
   "formula": "C5H10O2",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=5&shape=d-butane-c5&focus=2-methylbutanoic-acid"
  },
  {
   "id": "2-methylpropanal",
   "name": "2-メチルプロパナール（イソブチルアルデヒド）",
   "label": "2-メチルプロパナール",
   "formula": "C4H8O",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=aldehyde&cpartial=4&shape=d-propane-c4&focus=2-methylpropanal"
  },
  {
   "id": "2-methylpropanoic-acid",
   "name": "2-メチルプロパン酸（イソ酪酸）",
   "label": "2-メチルプロパン酸",
   "formula": "C4H8O2",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=4&shape=d-propane-c4&focus=2-methylpropanoic-acid"
  },
  {
   "id": "3-methylbutanal",
   "name": "3-メチルブタナール（イソ吉草アルデヒド）",
   "label": "3-メチルブタナール",
   "formula": "C5H10O",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=aldehyde&cpartial=5&shape=d-isobutane-c5&focus=3-methylbutanal"
  },
  {
   "id": "3-methylbutanoic-acid",
   "name": "3-メチルブタン酸（イソ吉草酸）",
   "label": "3-メチルブタン酸",
   "formula": "C5H10O2",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=5&shape=d-isobutane-c5&focus=3-methylbutanoic-acid"
  },
  {
   "id": "acrylic-acid",
   "name": "アクリル酸（プロペン酸）",
   "label": "アクリル酸",
   "formula": "C3H4O2",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=3&shape=d-ethene-c3&focus=acrylic-acid"
  },
  {
   "id": "butanone",
   "name": "ブタン-2-オン（メチルエチルケトン）",
   "label": "ブタン-2-オン",
   "formula": "C4H8O",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=ketone&cpartial=4&shape=d-ethane%2Bmethane-c4&focus=butanone"
  },
  {
   "id": "calcium-acetate",
   "name": "酢酸カルシウム",
   "label": "酢酸カルシウム",
   "formula": "C4H6CaO4",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=carboxylate-salt&focus=calcium-acetate"
  },
  {
   "id": "citric-acid",
   "name": "クエン酸（2-ヒドロキシプロパン-1,2,3-トリカルボン酸）",
   "label": "クエン酸",
   "formula": "C6H8O7",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=6&shape=d-propane-c6&focus=citric-acid"
  },
  {
   "id": "fumaric-acid",
   "name": "フマル酸（トランス-ブテン二酸）",
   "label": "フマル酸",
   "formula": "C4H4O4",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=4&shape=d-ethene-c4&focus=fumaric-acid"
  },
  {
   "id": "glutaric-acid",
   "name": "グルタル酸（ペンタン二酸）",
   "label": "グルタル酸",
   "formula": "C5H8O4",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=5&shape=d-propane-c5&focus=glutaric-acid"
  },
  {
   "id": "ibuprofen",
   "name": "イブプロフェン",
   "label": "イブプロフェン",
   "formula": "C13H18O2",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=tray&focus=ibuprofen"
  },
  {
   "id": "lactic-acid",
   "name": "乳酸（2-ヒドロキシプロパン酸）",
   "label": "乳酸",
   "formula": "C3H6O3",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=3&shape=d-ethane-c3&focus=lactic-acid"
  },
  {
   "id": "lead-ii-acetate",
   "name": "酢酸鉛(II)",
   "label": "酢酸鉛(II)",
   "formula": "C4H6O4Pb",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=carboxylate-salt&focus=lead-ii-acetate"
  },
  {
   "id": "m-hydroxybenzoic-acid",
   "name": "m-ヒドロキシ安息香酸",
   "label": "m-ヒドロキシ安息香酸",
   "formula": "C7H6O3",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-coohx1_ohx1&focus=m-hydroxybenzoic-acid"
  },
  {
   "id": "malic-acid",
   "name": "リンゴ酸（2-ヒドロキシブタン二酸）",
   "label": "リンゴ酸",
   "formula": "C4H6O5",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=4&shape=d-ethane-c4&focus=malic-acid"
  },
  {
   "id": "malonic-acid",
   "name": "マロン酸（プロパン二酸）",
   "label": "マロン酸",
   "formula": "C3H4O4",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=3&shape=d-methane-c3&focus=malonic-acid"
  },
  {
   "id": "methacrylic-acid",
   "name": "メタクリル酸（2-メチルプロペン酸）",
   "label": "メタクリル酸",
   "formula": "C4H6O2",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=4&shape=d-propene-c4&focus=methacrylic-acid"
  },
  {
   "id": "p-hydroxybenzoic-acid",
   "name": "p-ヒドロキシ安息香酸",
   "label": "p-ヒドロキシ安息香酸",
   "formula": "C7H6O3",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-coohx1_ohx1&focus=p-hydroxybenzoic-acid"
  },
  {
   "id": "pentan-3-one",
   "name": "ペンタン-3-オン（ジエチルケトン）",
   "label": "ペンタン-3-オン",
   "formula": "C5H10O",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=ketone&cpartial=5&shape=d-ethanex2-c5&focus=pentan-3-one"
  },
  {
   "id": "pentanal",
   "name": "ペンタナール（吉草アルデヒド）",
   "label": "ペンタナール",
   "formula": "C5H10O",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=aldehyde&cpartial=5&shape=d-butane-c5&focus=pentanal"
  },
  {
   "id": "pentanoic-acid",
   "name": "ペンタン酸（吉草酸）",
   "label": "ペンタン酸",
   "formula": "C5H10O2",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=5&shape=d-butane-c5&focus=pentanoic-acid"
  },
  {
   "id": "pyruvic-acid",
   "name": "ピルビン酸（2-オキソプロパン酸）",
   "label": "ピルビン酸",
   "formula": "C3H4O3",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=3&shape=d-methane-c3&focus=pyruvic-acid"
  },
  {
   "id": "succinic-acid",
   "name": "コハク酸（ブタン二酸）",
   "label": "コハク酸",
   "formula": "C4H6O4",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=4&shape=d-ethane-c4&focus=succinic-acid"
  },
  {
   "id": "tartaric-acid",
   "name": "酒石酸（2,3-ジヒドロキシブタン二酸）",
   "label": "酒石酸",
   "formula": "C4H6O6",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=carboxylic&cpartial=4&shape=d-ethane-c4&focus=tartaric-acid"
  },
  {
   "id": "terephthaloyl-chloride",
   "name": "テレフタル酸ジクロリド",
   "label": "テレフタル酸ジクロリド",
   "formula": "C8H4Cl2O2",
   "region": "carbonyl",
   "regionName": "アルデヒド・ケトン・カルボン酸",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-coclx2&focus=terephthaloyl-chloride"
  },
  {
   "id": "arachidonic-acid",
   "name": "アラキドン酸（全シス-5,8,11,14-エイコサテトラエン酸）",
   "label": "アラキドン酸",
   "formula": "C20H32O2",
   "region": "ester-lipid",
   "regionName": "エステル・油脂・セッケン",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=lipid&family=fatty-acid&focus=arachidonic-acid"
  },
  {
   "id": "diphenyl-oxalate",
   "name": "シュウ酸ジフェニル（ジフェニルオキサラート）",
   "label": "シュウ酸ジフェニル",
   "formula": "C14H10O4",
   "region": "ester-lipid",
   "regionName": "エステル・油脂・セッケン",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=diphenyl-oxalate"
  },
  {
   "id": "docosahexaenoic-acid",
   "name": "ドコサヘキサエン酸（DHA、全シス-4,7,10,13,16,19）",
   "label": "ドコサヘキサエン酸",
   "formula": "C22H32O2",
   "region": "ester-lipid",
   "regionName": "エステル・油脂・セッケン",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=lipid&family=fatty-acid&focus=docosahexaenoic-acid"
  },
  {
   "id": "eicosapentaenoic-acid",
   "name": "エイコサペンタエン酸（EPA、全シス-5,8,11,14,17）",
   "label": "エイコサペンタエン酸",
   "formula": "C20H30O2",
   "region": "ester-lipid",
   "regionName": "エステル・油脂・セッケン",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=lipid&family=fatty-acid&focus=eicosapentaenoic-acid"
  },
  {
   "id": "elaidic-acid",
   "name": "エライジン酸（トランス-9-オクタデセン酸）",
   "label": "エライジン酸",
   "formula": "C18H34O2",
   "region": "ester-lipid",
   "regionName": "エステル・油脂・セッケン",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=lipid&family=fatty-acid&focus=elaidic-acid"
  },
  {
   "id": "las",
   "name": "直鎖アルキルベンゼンスルホン酸ナトリウム（LAS）",
   "label": "直鎖アルキルベンゼンス…",
   "formula": "C18H29NaO3S",
   "region": "ester-lipid",
   "regionName": "エステル・油脂・セッケン",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=soap&family=synthetic-detergent&focus=las"
  },
  {
   "id": "lauric-acid",
   "name": "ラウリン酸（ドデカン酸）",
   "label": "ラウリン酸",
   "formula": "C12H24O2",
   "region": "ester-lipid",
   "regionName": "エステル・油脂・セッケン",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=lipid&family=fatty-acid&focus=lauric-acid"
  },
  {
   "id": "linolenic-acid",
   "name": "リノレン酸（9,12,15-オクタデカトリエン酸）",
   "label": "リノレン酸",
   "formula": "C18H30O2",
   "region": "ester-lipid",
   "regionName": "エステル・油脂・セッケン",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=lipid&family=fatty-acid&focus=linolenic-acid"
  },
  {
   "id": "myristic-acid",
   "name": "ミリスチン酸（テトラデカン酸）",
   "label": "ミリスチン酸",
   "formula": "C14H28O2",
   "region": "ester-lipid",
   "regionName": "エステル・油脂・セッケン",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=lipid&family=fatty-acid&focus=myristic-acid"
  },
  {
   "id": "propyl-formate",
   "name": "ギ酸プロピル（メタン酸プロピル）",
   "label": "ギ酸プロピル",
   "formula": "C4H8O2",
   "region": "ester-lipid",
   "regionName": "エステル・油脂・セッケン",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=ester&cpartial=4&shape=d-h%2Bpropane-c4&focus=propyl-formate"
  },
  {
   "id": "sds",
   "name": "ドデシル硫酸ナトリウム（SDS）",
   "label": "ドデシル硫酸ナトリウム",
   "formula": "C12H25NaO4S",
   "region": "ester-lipid",
   "regionName": "エステル・油脂・セッケン",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=soap&family=synthetic-detergent&focus=sds"
  },
  {
   "id": "sodium-laurate",
   "name": "ラウリン酸ナトリウム",
   "label": "ラウリン酸ナトリウム",
   "formula": "C12H23NaO2",
   "region": "ester-lipid",
   "regionName": "エステル・油脂・セッケン",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=soap&family=fatty-acid-salt&focus=sodium-laurate"
  },
  {
   "id": "1-naphthol",
   "name": "1-ナフトール（α-ナフトール）",
   "label": "1-ナフトール",
   "formula": "C10H8O",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=naphthalene&preset=p-ohx1&focus=1-naphthol"
  },
  {
   "id": "2-naphthol",
   "name": "2-ナフトール（β-ナフトール）",
   "label": "2-ナフトール",
   "formula": "C10H8O",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=naphthalene&preset=p-ohx1&focus=2-naphthol"
  },
  {
   "id": "2-nitrobenzaldehyde",
   "name": "2-ニトロベンズアルデヒド",
   "label": "2-ニトロベンズアルデ…",
   "formula": "C7H5NO3",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-chox1_no2x1&focus=2-nitrobenzaldehyde"
  },
  {
   "id": "acetaminophen",
   "name": "アセトアミノフェン",
   "label": "アセトアミノフェン",
   "formula": "C8H9NO2",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-nhcoch3x1_ohx1&focus=acetaminophen"
  },
  {
   "id": "alizarin",
   "name": "アリザリン",
   "label": "アリザリン",
   "formula": "C14H8O4",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=alizarin"
  },
  {
   "id": "anisole",
   "name": "アニソール（メトキシベンゼン）",
   "label": "アニソール",
   "formula": "C7H8O",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-och3x1&focus=anisole"
  },
  {
   "id": "benzonitrile",
   "name": "ベンゾニトリル（シアノベンゼン）",
   "label": "ベンゾニトリル",
   "formula": "C7H5N",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-cnx1&focus=benzonitrile"
  },
  {
   "id": "bisphenol-a",
   "name": "ビスフェノールA（BPA）",
   "label": "ビスフェノールA",
   "formula": "C15H16O2",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=bisphenol-a"
  },
  {
   "id": "carminic-acid",
   "name": "カルミン酸",
   "label": "カルミン酸",
   "formula": "C22H20O13",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=carminic-acid"
  },
  {
   "id": "carthamin",
   "name": "カルタミン",
   "label": "カルタミン",
   "formula": "C43H42O22",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=carthamin"
  },
  {
   "id": "catechol",
   "name": "カテコール（ベンゼン-1,2-ジオール）",
   "label": "カテコール",
   "formula": "C6H6O2",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ohx2&focus=catechol"
  },
  {
   "id": "dibromoindigo",
   "name": "ジブロモインジゴ（6,6′-ジブロモインジゴ）",
   "label": "ジブロモインジゴ",
   "formula": "C16H8Br2N2O2",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=dibromoindigo"
  },
  {
   "id": "disodium-salicylate",
   "name": "サリチル酸二ナトリウム",
   "label": "サリチル酸二ナトリウム",
   "formula": "C7H4Na2O3",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=phenoxide-sulfonate&focus=disodium-salicylate"
  },
  {
   "id": "guaiacol",
   "name": "グアイアコール（2-メトキシフェノール）",
   "label": "グアイアコール",
   "formula": "C7H8O2",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-och3x1_ohx1&focus=guaiacol"
  },
  {
   "id": "hydroquinone",
   "name": "ヒドロキノン（ベンゼン-1,4-ジオール）",
   "label": "ヒドロキノン",
   "formula": "C6H6O2",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ohx2&focus=hydroquinone"
  },
  {
   "id": "indigo",
   "name": "インジゴ",
   "label": "インジゴ",
   "formula": "C16H10N2O2",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=indigo"
  },
  {
   "id": "isophthalic-acid",
   "name": "イソフタル酸（ベンゼン-1,3-ジカルボン酸）",
   "label": "イソフタル酸",
   "formula": "C8H6O4",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-coohx2&focus=isophthalic-acid"
  },
  {
   "id": "m-cresol",
   "name": "m-クレゾール（3-メチルフェノール）",
   "label": "m-クレゾール",
   "formula": "C7H8O",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch3x1_ohx1&focus=m-cresol"
  },
  {
   "id": "m-nitrotoluene",
   "name": "m-ニトロトルエン（3-ニトロトルエン）",
   "label": "m-ニトロトルエン",
   "formula": "C7H7NO2",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch3x1_no2x1&focus=m-nitrotoluene"
  },
  {
   "id": "methyl-orange",
   "name": "メチルオレンジ（アゾ染料）",
   "label": "メチルオレンジ",
   "formula": "C14H14N3NaO3S",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=dye-drug&family=dye&focus=methyl-orange"
  },
  {
   "id": "ninhydrin",
   "name": "ニンヒドリン",
   "label": "ニンヒドリン",
   "formula": "C9H6O4",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=ninhydrin"
  },
  {
   "id": "o-cresol",
   "name": "o-クレゾール（2-メチルフェノール）",
   "label": "o-クレゾール",
   "formula": "C7H8O",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch3x1_ohx1&focus=o-cresol"
  },
  {
   "id": "o-nitrophenol",
   "name": "o-ニトロフェノール（2-ニトロフェノール）",
   "label": "o-ニトロフェノール",
   "formula": "C6H5NO3",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-no2x1_ohx1&focus=o-nitrophenol"
  },
  {
   "id": "o-nitrotoluene",
   "name": "o-ニトロトルエン（2-ニトロトルエン）",
   "label": "o-ニトロトルエン",
   "formula": "C7H7NO2",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch3x1_no2x1&focus=o-nitrotoluene"
  },
  {
   "id": "p-cresol",
   "name": "p-クレゾール（4-メチルフェノール）",
   "label": "p-クレゾール",
   "formula": "C7H8O",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch3x1_ohx1&focus=p-cresol"
  },
  {
   "id": "p-nitrophenol",
   "name": "p-ニトロフェノール（4-ニトロフェノール）",
   "label": "p-ニトロフェノール",
   "formula": "C6H5NO3",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-no2x1_ohx1&focus=p-nitrophenol"
  },
  {
   "id": "p-nitrotoluene",
   "name": "p-ニトロトルエン（4-ニトロトルエン）",
   "label": "p-ニトロトルエン",
   "formula": "C7H7NO2",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch3x1_no2x1&focus=p-nitrotoluene"
  },
  {
   "id": "phenoxide-ion",
   "name": "フェノキシドイオン",
   "label": "フェノキシドイオン",
   "formula": "C6H5O",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-o_x1&focus=phenoxide-ion"
  },
  {
   "id": "quercetin",
   "name": "ケルセチン",
   "label": "ケルセチン",
   "formula": "C15H10O7",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=quercetin"
  },
  {
   "id": "resorcinol",
   "name": "レゾルシノール（ベンゼン-1,3-ジオール）",
   "label": "レゾルシノール",
   "formula": "C6H6O2",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ohx2&focus=resorcinol"
  },
  {
   "id": "shikonin",
   "name": "シコニン",
   "label": "シコニン",
   "formula": "C16H16O5",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=complex-ring&preset=tray&focus=shikonin"
  },
  {
   "id": "sulfanilamide",
   "name": "スルファニルアミド",
   "label": "スルファニルアミド",
   "formula": "C6H8N2O2S",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-nh2x1_so2nh2x1&focus=sulfanilamide"
  },
  {
   "id": "sulfanilic-acid",
   "name": "スルファニル酸（p-アミノベンゼンスルホン酸）",
   "label": "スルファニル酸",
   "formula": "C6H7NO3S",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-nh2x1_so3hx1&focus=sulfanilic-acid"
  },
  {
   "id": "tnt",
   "name": "2,4,6-トリニトロトルエン（TNT）",
   "label": "2,4,6-トリニトロ…",
   "formula": "C7H5N3O6",
   "region": "phenol-aromatic",
   "regionName": "フェノール類・芳香族化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-ch3x1_no2x3&focus=tnt"
  },
  {
   "id": "2-methylpropan-1-amine",
   "name": "2-メチルプロパン-1-アミン（イソブチルアミン）",
   "label": "2-メチルプロパン-1…",
   "formula": "C4H11N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=4&shape=d-isobutane-c4&focus=2-methylpropan-1-amine"
  },
  {
   "id": "2-methylpropan-2-amine",
   "name": "2-メチルプロパン-2-アミン（tert-ブチルアミン）",
   "label": "2-メチルプロパン-2…",
   "formula": "C4H11N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=4&shape=d-isobutane-c4&focus=2-methylpropan-2-amine"
  },
  {
   "id": "acetonitrile",
   "name": "アセトニトリル（エタンニトリル）",
   "label": "アセトニトリル",
   "formula": "C2H3N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=nitrile&cpartial=2&shape=d-methane-c2&focus=acetonitrile"
  },
  {
   "id": "butan-1-amine",
   "name": "ブタン-1-アミン（n-ブチルアミン）",
   "label": "ブタン-1-アミン",
   "formula": "C4H11N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=4&shape=d-butane-c4&focus=butan-1-amine"
  },
  {
   "id": "butan-2-amine",
   "name": "ブタン-2-アミン（sec-ブチルアミン）",
   "label": "ブタン-2-アミン",
   "formula": "C4H11N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=4&shape=d-butane-c4&focus=butan-2-amine"
  },
  {
   "id": "butanenitrile",
   "name": "ブタンニトリル（ブチロニトリル）",
   "label": "ブタンニトリル",
   "formula": "C4H7N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=nitrile&cpartial=4&shape=d-propane-c4&focus=butanenitrile"
  },
  {
   "id": "diethylamine",
   "name": "ジエチルアミン",
   "label": "ジエチルアミン",
   "formula": "C4H11N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=4&shape=d-ethanex2-c4&focus=diethylamine"
  },
  {
   "id": "diethylenetriamine",
   "name": "ジエチレントリアミン（DETA）",
   "label": "ジエチレントリアミン",
   "formula": "C4H13N3",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=4&shape=d-ethanex2-c4&focus=diethylenetriamine"
  },
  {
   "id": "dimethylamine",
   "name": "ジメチルアミン",
   "label": "ジメチルアミン",
   "formula": "C2H7N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=2&shape=d-methanex2-c2&focus=dimethylamine"
  },
  {
   "id": "ethylamine",
   "name": "エチルアミン（エタンアミン）",
   "label": "エチルアミン",
   "formula": "C2H7N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=2&shape=d-ethane-c2&focus=ethylamine"
  },
  {
   "id": "ethylmethylamine",
   "name": "エチルメチルアミン（N-メチルエタンアミン）",
   "label": "エチルメチルアミン",
   "formula": "C3H9N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=3&shape=d-ethane%2Bmethane-c3&focus=ethylmethylamine"
  },
  {
   "id": "isopropylamine",
   "name": "イソプロピルアミン（プロパン-2-アミン）",
   "label": "イソプロピルアミン",
   "formula": "C3H9N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=3&shape=d-propane-c3&focus=isopropylamine"
  },
  {
   "id": "methylamine",
   "name": "メチルアミン（メタンアミン）",
   "label": "メチルアミン",
   "formula": "CH5N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=1&shape=d-methane-c1&focus=methylamine"
  },
  {
   "id": "n,n-dimethylaniline",
   "name": "N,N-ジメチルアニリン",
   "label": "N,N-ジメチルアニリン",
   "formula": "C8H11N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-n_ch3_2x1&focus=n%2Cn-dimethylaniline"
  },
  {
   "id": "n,n-dimethylethanamine",
   "name": "N,N-ジメチルエタンアミン",
   "label": "N,N-ジメチルエタン…",
   "formula": "C4H11N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=4&shape=d-ethane%2Bmethanex2-c4&focus=n%2Cn-dimethylethanamine"
  },
  {
   "id": "n-methylpropan-1-amine",
   "name": "N-メチルプロパン-1-アミン",
   "label": "N-メチルプロパン-1…",
   "formula": "C4H11N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=4&shape=d-methane%2Bpropane-c4&focus=n-methylpropan-1-amine"
  },
  {
   "id": "n-methylpropan-2-amine",
   "name": "N-メチルプロパン-2-アミン",
   "label": "N-メチルプロパン-2…",
   "formula": "C4H11N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=4&shape=d-methane%2Bpropane-c4&focus=n-methylpropan-2-amine"
  },
  {
   "id": "nitromethane",
   "name": "ニトロメタン",
   "label": "ニトロメタン",
   "formula": "CH3NO2",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=nitro&cpartial=1&shape=d-methane-c1&focus=nitromethane"
  },
  {
   "id": "p-phenylenediamine",
   "name": "p-フェニレンジアミン（ベンゼン-1,4-ジアミン）",
   "label": "p-フェニレンジアミン",
   "formula": "C6H8N2",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=ring&system=benzene&preset=p-nh2x2&focus=p-phenylenediamine"
  },
  {
   "id": "propanenitrile",
   "name": "プロパンニトリル（プロピオニトリル）",
   "label": "プロパンニトリル",
   "formula": "C3H5N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=nitrile&cpartial=3&shape=d-ethane-c3&focus=propanenitrile"
  },
  {
   "id": "propylamine",
   "name": "プロピルアミン（プロパン-1-アミン）",
   "label": "プロピルアミン",
   "formula": "C3H9N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=3&shape=d-propane-c3&focus=propylamine"
  },
  {
   "id": "triethylamine",
   "name": "トリエチルアミン",
   "label": "トリエチルアミン",
   "formula": "C6H15N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=6&shape=d-ethanex3-c6&focus=triethylamine"
  },
  {
   "id": "trimethylamine",
   "name": "トリメチルアミン",
   "label": "トリメチルアミン",
   "formula": "C3H9N",
   "region": "nitrogen",
   "regionName": "窒素化合物",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=chain&family=amine&cpartial=3&shape=d-methanex3-c3&focus=trimethylamine"
  },
  {
   "id": "amylopectin",
   "name": "アミロペクチン",
   "label": "アミロペクチン",
   "formula": "(C6H10O5)n",
   "region": "sugar",
   "regionName": "糖類",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=sugar&family=polysaccharide&focus=amylopectin"
  },
  {
   "id": "cellobiose",
   "name": "セロビオース",
   "label": "セロビオース",
   "formula": "C12H22O11",
   "region": "sugar",
   "regionName": "糖類",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=sugar&family=disaccharide&focus=cellobiose"
  },
  {
   "id": "chitin",
   "name": "キチン",
   "label": "キチン",
   "formula": "(C8H13NO5)n",
   "region": "sugar",
   "regionName": "糖類",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=sugar&family=polysaccharide&focus=chitin"
  },
  {
   "id": "deoxyribose",
   "name": "デオキシリボース",
   "label": "デオキシリボース",
   "formula": "C5H10O4",
   "region": "sugar",
   "regionName": "糖類",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=sugar&family=monosaccharide&focus=deoxyribose"
  },
  {
   "id": "dextrin",
   "name": "デキストリン",
   "label": "デキストリン",
   "formula": "(C6H10O5)n",
   "region": "sugar",
   "regionName": "糖類",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=sugar&family=polysaccharide&focus=dextrin"
  },
  {
   "id": "glycogen",
   "name": "グリコーゲン",
   "label": "グリコーゲン",
   "formula": "(C6H10O5)n",
   "region": "sugar",
   "regionName": "糖類",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=sugar&family=polysaccharide&focus=glycogen"
  },
  {
   "id": "inositol",
   "name": "イノシトール（シクリトール）",
   "label": "イノシトール",
   "formula": "C6H12O6",
   "region": "sugar",
   "regionName": "糖類",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=sugar&family=cyclitol&focus=inositol"
  },
  {
   "id": "isomaltose",
   "name": "イソマルトース",
   "label": "イソマルトース",
   "formula": "C12H22O11",
   "region": "sugar",
   "regionName": "糖類",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=sugar&family=disaccharide&focus=isomaltose"
  },
  {
   "id": "ribose",
   "name": "リボース",
   "label": "リボース",
   "formula": "C5H10O5",
   "region": "sugar",
   "regionName": "糖類",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=sugar&family=monosaccharide&focus=ribose"
  },
  {
   "id": "salicin",
   "name": "サリシン（サリチルアルコールβ-D-グルコピラノシド）",
   "label": "サリシン",
   "formula": "C13H18O7",
   "region": "sugar",
   "regionName": "糖類",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=sugar&family=glycoside&focus=salicin"
  },
  {
   "id": "trehalose",
   "name": "トレハロース",
   "label": "トレハロース",
   "formula": "C12H22O11",
   "region": "sugar",
   "regionName": "糖類",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=sugar&family=disaccharide&focus=trehalose"
  },
  {
   "id": "albumin",
   "name": "アルブミン",
   "label": "アルブミン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=albumin"
  },
  {
   "id": "amylase",
   "name": "アミラーゼ",
   "label": "アミラーゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=amylase"
  },
  {
   "id": "arginine",
   "name": "アルギニン",
   "label": "アルギニン",
   "formula": "C6H14N4O2",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=arginine"
  },
  {
   "id": "asparagine",
   "name": "アスパラギン",
   "label": "アスパラギン",
   "formula": "C4H8N2O3",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=asparagine"
  },
  {
   "id": "aspartame",
   "name": "アスパルテーム",
   "label": "アスパルテーム",
   "formula": "C14H18N2O5",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=peptide&focus=aspartame"
  },
  {
   "id": "aspartic-acid",
   "name": "アスパラギン酸",
   "label": "アスパラギン酸",
   "formula": "C4H7NO4",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=aspartic-acid"
  },
  {
   "id": "atpase",
   "name": "ATPアーゼ（ATP加水分解酵素）",
   "label": "ATPアーゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=atpase"
  },
  {
   "id": "casein",
   "name": "カゼイン",
   "label": "カゼイン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=casein"
  },
  {
   "id": "catalase",
   "name": "カタラーゼ（過酸化水素分解酵素）",
   "label": "カタラーゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=catalase"
  },
  {
   "id": "cellobiase",
   "name": "セロビアーゼ（β-グルコシダーゼ）",
   "label": "セロビアーゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=cellobiase"
  },
  {
   "id": "cellulase",
   "name": "セルラーゼ",
   "label": "セルラーゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=cellulase"
  },
  {
   "id": "choline",
   "name": "コリン（2-ヒドロキシエチル）トリメチルアンモニウム",
   "label": "コリン",
   "formula": "C5H14NO",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=organic-salt&family=quaternary-ammonium&focus=choline"
  },
  {
   "id": "collagen",
   "name": "コラーゲン",
   "label": "コラーゲン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=collagen"
  },
  {
   "id": "erepsin",
   "name": "エレプシン（ペプチド分解酵素群）",
   "label": "エレプシン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=erepsin"
  },
  {
   "id": "fibroin",
   "name": "フィブロイン",
   "label": "フィブロイン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=fibroin"
  },
  {
   "id": "gelatin",
   "name": "ゼラチン",
   "label": "ゼラチン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=gelatin"
  },
  {
   "id": "gliadin",
   "name": "グリアジン",
   "label": "グリアジン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=gliadin"
  },
  {
   "id": "globin",
   "name": "グロビン",
   "label": "グロビン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=globin"
  },
  {
   "id": "globulin",
   "name": "グロブリン",
   "label": "グロブリン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=globulin"
  },
  {
   "id": "glutamic-acid",
   "name": "グルタミン酸",
   "label": "グルタミン酸",
   "formula": "C5H9NO4",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=glutamic-acid"
  },
  {
   "id": "glutamine",
   "name": "グルタミン",
   "label": "グルタミン",
   "formula": "C5H10N2O3",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=glutamine"
  },
  {
   "id": "glutathione",
   "name": "グルタチオン",
   "label": "グルタチオン",
   "formula": "C10H17N3O6S",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=peptide&focus=glutathione"
  },
  {
   "id": "glutelin",
   "name": "グルテリン",
   "label": "グルテリン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=glutelin"
  },
  {
   "id": "glutenin",
   "name": "グルテニン",
   "label": "グルテニン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=glutenin"
  },
  {
   "id": "helicase",
   "name": "ヘリカーゼ（DNA二重鎖をほどく酵素）",
   "label": "ヘリカーゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=helicase"
  },
  {
   "id": "heme",
   "name": "ヘム（ヘムb）",
   "label": "ヘム",
   "formula": "C34H32FeN4O4",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-other&focus=heme"
  },
  {
   "id": "hemocyanin",
   "name": "ヘモシアニン",
   "label": "ヘモシアニン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=hemocyanin"
  },
  {
   "id": "hemoglobin",
   "name": "ヘモグロビン",
   "label": "ヘモグロビン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=hemoglobin"
  },
  {
   "id": "histidine",
   "name": "ヒスチジン",
   "label": "ヒスチジン",
   "formula": "C6H9N3O2",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=histidine"
  },
  {
   "id": "histone",
   "name": "ヒストン",
   "label": "ヒストン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=histone"
  },
  {
   "id": "hordein",
   "name": "ホルデイン",
   "label": "ホルデイン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=hordein"
  },
  {
   "id": "insulin",
   "name": "インスリン",
   "label": "インスリン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=insulin"
  },
  {
   "id": "isoleucine",
   "name": "イソロイシン",
   "label": "イソロイシン",
   "formula": "C6H13NO2",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=isoleucine"
  },
  {
   "id": "keratin",
   "name": "ケラチン",
   "label": "ケラチン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=keratin"
  },
  {
   "id": "lactase",
   "name": "ラクターゼ（ラクトース加水分解酵素）",
   "label": "ラクターゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=lactase"
  },
  {
   "id": "leucine",
   "name": "ロイシン",
   "label": "ロイシン",
   "formula": "C6H13NO2",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=leucine"
  },
  {
   "id": "lipase",
   "name": "リパーゼ（油脂加水分解酵素）",
   "label": "リパーゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=lipase"
  },
  {
   "id": "lysine",
   "name": "リシン",
   "label": "リシン",
   "formula": "C6H14N2O2",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=lysine"
  },
  {
   "id": "maltase",
   "name": "マルターゼ（マルトース加水分解酵素）",
   "label": "マルターゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=maltase"
  },
  {
   "id": "methionine",
   "name": "メチオニン",
   "label": "メチオニン",
   "formula": "C5H11NO2S",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=methionine"
  },
  {
   "id": "mucin",
   "name": "ムチン",
   "label": "ムチン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=mucin"
  },
  {
   "id": "oryzenin",
   "name": "オリゼニン",
   "label": "オリゼニン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=oryzenin"
  },
  {
   "id": "pepsin",
   "name": "ペプシン",
   "label": "ペプシン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=pepsin"
  },
  {
   "id": "phenylalanine",
   "name": "フェニルアラニン",
   "label": "フェニルアラニン",
   "formula": "C9H11NO2",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=phenylalanine"
  },
  {
   "id": "proline",
   "name": "プロリン",
   "label": "プロリン",
   "formula": "C5H9NO2",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=proline"
  },
  {
   "id": "protamine",
   "name": "プロタミン",
   "label": "プロタミン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=protamine"
  },
  {
   "id": "protease",
   "name": "プロテアーゼ（タンパク質分解酵素の総称）",
   "label": "プロテアーゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=protease"
  },
  {
   "id": "salmine",
   "name": "サルミン",
   "label": "サルミン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=protein&focus=salmine"
  },
  {
   "id": "serine",
   "name": "セリン",
   "label": "セリン",
   "formula": "C3H7NO3",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=serine"
  },
  {
   "id": "sucrase",
   "name": "スクラーゼ（スクロース加水分解酵素）",
   "label": "スクラーゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=sucrase"
  },
  {
   "id": "threonine",
   "name": "スレオニン",
   "label": "スレオニン",
   "formula": "C4H9NO3",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=threonine"
  },
  {
   "id": "trypsin",
   "name": "トリプシン（タンパク質分解酵素）",
   "label": "トリプシン",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=trypsin"
  },
  {
   "id": "tryptophan",
   "name": "トリプトファン",
   "label": "トリプトファン",
   "formula": "C11H12N2O2",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=tryptophan"
  },
  {
   "id": "tyrosine",
   "name": "チロシン",
   "label": "チロシン",
   "formula": "C9H11NO3",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=tyrosine"
  },
  {
   "id": "urease",
   "name": "ウレアーゼ（尿素加水分解酵素）",
   "label": "ウレアーゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=urease"
  },
  {
   "id": "valine",
   "name": "バリン",
   "label": "バリン",
   "formula": "C5H11NO2",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=amino-acid&focus=valine"
  },
  {
   "id": "zymase",
   "name": "チマーゼ（アルコール発酵酵素群）",
   "label": "チマーゼ",
   "formula": "組成依存",
   "region": "amino",
   "regionName": "アミノ酸・タンパク質",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=amino&family=enzyme&focus=zymase"
  },
  {
   "id": "abs",
   "name": "ABS樹脂（アクリロニトリル-ブタジエン-スチレン共重合体）",
   "label": "ABS樹脂",
   "formula": "組成依存",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=engineering-plastic&focus=abs"
  },
  {
   "id": "adenine",
   "name": "アデニン",
   "label": "アデニン",
   "formula": "C5H5N5",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=nucleic-base&focus=adenine"
  },
  {
   "id": "adenosine",
   "name": "アデノシン",
   "label": "アデノシン",
   "formula": "C10H13N5O4",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=nucleotide&focus=adenosine"
  },
  {
   "id": "adp",
   "name": "ADP（アデノシン二リン酸）",
   "label": "ADP",
   "formula": "C10H15N5O10P2",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=nucleotide&focus=adp"
  },
  {
   "id": "alginic-acid",
   "name": "アルギン酸",
   "label": "アルギン酸",
   "formula": "(C6H8O6)n",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=natural-polysaccharide&focus=alginic-acid"
  },
  {
   "id": "alkyd-resin",
   "name": "アルキド樹脂",
   "label": "アルキド樹脂",
   "formula": "組成依存",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=thermosetting&focus=alkyd-resin"
  },
  {
   "id": "anion-exchange-resin",
   "name": "陰イオン交換樹脂",
   "label": "陰イオン交換樹脂",
   "formula": "(C12H18ClN)n",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=ion-exchange&focus=anion-exchange-resin"
  },
  {
   "id": "aramid",
   "name": "アラミド繊維（ケブラー）",
   "label": "アラミド繊維",
   "formula": "(C14H10N2O2)n",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=engineering-plastic&focus=aramid"
  },
  {
   "id": "atp",
   "name": "ATP（アデノシン三リン酸）",
   "label": "ATP",
   "formula": "C10H16N5O13P3",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=nucleotide&focus=atp"
  },
  {
   "id": "cation-exchange-resin",
   "name": "陽イオン交換樹脂",
   "label": "陽イオン交換樹脂",
   "formula": "(C8H7NaO3S)n",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=ion-exchange&focus=cation-exchange-resin"
  },
  {
   "id": "cytosine",
   "name": "シトシン",
   "label": "シトシン",
   "formula": "C4H5N3O",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=nucleic-base&focus=cytosine"
  },
  {
   "id": "dimethyldichlorosilane",
   "name": "ジメチルジクロロシラン",
   "label": "ジメチルジクロロシラン",
   "formula": "C2H6Cl2Si",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=dimethyldichlorosilane"
  },
  {
   "id": "dna",
   "name": "DNA（デオキシリボ核酸）",
   "label": "DNA",
   "formula": "組成依存",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=nucleic-acid&focus=dna"
  },
  {
   "id": "epichlorohydrin",
   "name": "エピクロロヒドリン",
   "label": "エピクロロヒドリン",
   "formula": "C3H5ClO",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=epichlorohydrin"
  },
  {
   "id": "epoxy-resin",
   "name": "エポキシ樹脂",
   "label": "エポキシ樹脂",
   "formula": "組成依存",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=thermosetting&focus=epoxy-resin"
  },
  {
   "id": "guanine",
   "name": "グアニン",
   "label": "グアニン",
   "formula": "C5H5N5O",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=nucleic-base&focus=guanine"
  },
  {
   "id": "natural-rubber",
   "name": "天然ゴム（シス-1,4-ポリイソプレン）",
   "label": "天然ゴム",
   "formula": "(C5H8)n",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=natural-rubber&focus=natural-rubber"
  },
  {
   "id": "nbr",
   "name": "ニトリルゴム（NBR、アクリロニトリル-ブタジエン共重合体）",
   "label": "ニトリルゴム",
   "formula": "組成依存",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=synthetic-rubber&focus=nbr"
  },
  {
   "id": "phosgene",
   "name": "ホスゲン（塩化カルボニル）",
   "label": "ホスゲン",
   "formula": "CCl2O",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=phosgene"
  },
  {
   "id": "pla",
   "name": "ポリ乳酸（PLA）",
   "label": "ポリ乳酸",
   "formula": "(C3H4O2)n",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=engineering-plastic&focus=pla"
  },
  {
   "id": "polyaniline",
   "name": "ポリアニリン（導電性高分子）",
   "label": "ポリアニリン",
   "formula": "(C6H5N)n",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=conductive&focus=polyaniline"
  },
  {
   "id": "polycarbonate",
   "name": "ポリカーボネート（PC）",
   "label": "ポリカーボネート",
   "formula": "(C16H14O3)n",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=engineering-plastic&focus=polycarbonate"
  },
  {
   "id": "polyurethane",
   "name": "ポリウレタン",
   "label": "ポリウレタン",
   "formula": "組成依存",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=thermosetting&focus=polyurethane"
  },
  {
   "id": "pvdc",
   "name": "ポリ塩化ビニリデン（PVDC）",
   "label": "ポリ塩化ビニリデン",
   "formula": "(C2H2Cl2)n",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=general-plastic&focus=pvdc"
  },
  {
   "id": "rna",
   "name": "RNA（リボ核酸）",
   "label": "RNA",
   "formula": "組成依存",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=nucleic-acid&focus=rna"
  },
  {
   "id": "silicone",
   "name": "シリコーン（ポリジメチルシロキサン）",
   "label": "シリコーン",
   "formula": "(C2H6OSi)n",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=thermosetting&focus=silicone"
  },
  {
   "id": "sodium-alginate",
   "name": "アルギン酸ナトリウム",
   "label": "アルギン酸ナトリウム",
   "formula": "(C6H7NaO6)n",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=natural-polysaccharide&focus=sodium-alginate"
  },
  {
   "id": "sodium-polyacrylate",
   "name": "ポリアクリル酸ナトリウム",
   "label": "ポリアクリル酸ナトリウム",
   "formula": "(C3H3NaO2)n",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=engineering-plastic&focus=sodium-polyacrylate"
  },
  {
   "id": "thymine",
   "name": "チミン",
   "label": "チミン",
   "formula": "C5H6N2O2",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=nucleic-base&focus=thymine"
  },
  {
   "id": "unsaturated-polyester",
   "name": "不飽和ポリエステル樹脂",
   "label": "不飽和ポリエステル樹脂",
   "formula": "組成依存",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=thermosetting&focus=unsaturated-polyester"
  },
  {
   "id": "uracil",
   "name": "ウラシル",
   "label": "ウラシル",
   "formula": "C4H4N2O2",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=natural-polymer&family=nucleic-base&focus=uracil"
  },
  {
   "id": "vinylidene-chloride",
   "name": "塩化ビニリデン（1,1-ジクロロエテン）",
   "label": "塩化ビニリデン",
   "formula": "C2H2Cl2",
   "region": "polymer",
   "regionName": "高分子・材料",
   "tier": "isolated",
   "builder": "../app10/index.html?mode=other&category=synthetic-polymer&family=monomer&focus=vinylidene-chloride"
  }
 ],
 "reactions": {
  "methane-chlorination": {
   "id": "methane-chlorination",
   "type": "radical-substitution",
   "typeLabel": "ラジカル置換",
   "conditions": "塩素と混合して紫外線を当てる",
   "note": "塩素化は一置換で止まらず、ジ・トリ・テトラ塩化物の混合物になる。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 10.2（2026-11-10 確認）"
   ],
   "substrates": [
    "methane"
   ],
   "products": [
    "chloromethane"
   ]
  },
  "ethene-bromine-addition": {
   "id": "ethene-bromine-addition",
   "type": "addition",
   "typeLabel": "付加",
   "conditions": "臭素を付加させる",
   "note": "水が共存する条件ではハロヒドリン生成など別の経路が起こるため、この付加反応とは区別する。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 8.2（2026-11-10 確認）"
   ],
   "substrates": [
    "ethene"
   ],
   "products": [
    "1,2-dibromoethane"
   ]
  },
  "ethene-hydrogen-bromide": {
   "id": "ethene-hydrogen-bromide",
   "type": "addition",
   "typeLabel": "付加",
   "conditions": "臭化水素を付加させる",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 7.7（2026-11-10 確認）"
   ],
   "substrates": [
    "ethene"
   ],
   "products": [
    "bromoethane"
   ]
  },
  "ethene-hydrogenation": {
   "id": "ethene-hydrogenation",
   "type": "hydrogenation",
   "typeLabel": "水素付加",
   "conditions": "パラジウムや白金の触媒で水素を付加させる",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 8.6（2026-11-10 確認）"
   ],
   "substrates": [
    "ethene"
   ],
   "products": [
    "ethane"
   ]
  },
  "ethene-hydration": {
   "id": "ethene-hydration",
   "type": "hydration",
   "typeLabel": "水和",
   "conditions": "強酸触媒で水を付加させる",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 7.7（2026-11-10 確認）"
   ],
   "substrates": [
    "ethene"
   ],
   "products": [
    "ethanol"
   ]
  },
  "propene-hydrogenation": {
   "id": "propene-hydrogenation",
   "type": "hydrogenation",
   "typeLabel": "水素付加",
   "conditions": "パラジウムや白金の触媒で水素を付加させる",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 8.6（2026-11-10 確認）"
   ],
   "substrates": [
    "propene"
   ],
   "products": [
    "propane"
   ]
  },
  "propene-hydration": {
   "id": "propene-hydration",
   "type": "hydration",
   "typeLabel": "水和",
   "conditions": "強酸触媒で水を付加させる",
   "note": "水素が多い炭素にH、置換の多い炭素にOHがつく（マルコフニコフ則）。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 7.7（2026-11-10 確認）",
    "OpenStax Organic Chemistry (McMurry) 7.8（2026-11-10 確認）"
   ],
   "substrates": [
    "propene"
   ],
   "products": [
    "propan-2-ol"
   ]
  },
  "ethyne-partial-hydrogenation": {
   "id": "ethyne-partial-hydrogenation",
   "type": "hydrogenation",
   "typeLabel": "水素付加",
   "conditions": "選択的な部分還元触媒で水素を付加させる",
   "note": "アルケンで停止する保証はない。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 9.5（2026-11-17 確認）"
   ],
   "substrates": [
    "ethyne"
   ],
   "products": [
    "ethene"
   ]
  },
  "ethyne-full-hydrogenation": {
   "id": "ethyne-full-hydrogenation",
   "type": "hydrogenation",
   "typeLabel": "水素付加",
   "conditions": "触媒で十分な量の水素を付加させる",
   "note": "アルケンを経てアルカンまで還元される。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 9.5（2026-11-17 確認）"
   ],
   "substrates": [
    "ethyne"
   ],
   "products": [
    "ethane"
   ]
  },
  "ethyne-hydrogen-bromide": {
   "id": "ethyne-hydrogen-bromide",
   "type": "addition",
   "typeLabel": "付加",
   "conditions": "臭化水素を1回付加させる",
   "note": "さらに付加すると 1,1-ジブロモエタンなどになる可能性がある。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 9.3（2026-11-17 確認）"
   ],
   "substrates": [
    "ethyne"
   ],
   "products": [
    "bromoethene"
   ]
  },
  "ethyne-silver-acetylide": {
   "id": "ethyne-silver-acetylide",
   "type": "precipitation",
   "typeLabel": "沈殿生成",
   "conditions": "Ag(I)（硝酸銀のアンモニア水など）を加える",
   "note": "末端アルキンの H が Ag に置き換わり沈殿する。錯体・対イオンは省略。水素ガスは発生しない。",
   "tier": "primary",
   "sources": [
    "LibreTexts (Vollhardt & Schore) 13.5（2026-11-17 確認）"
   ],
   "substrates": [
    "ethyne"
   ],
   "products": [
    "silver-acetylide"
   ]
  },
  "ethyne-copper-acetylide": {
   "id": "ethyne-copper-acetylide",
   "type": "precipitation",
   "typeLabel": "沈殿生成",
   "conditions": "Cu(I) を加える",
   "note": "末端アルキンの H が Cu(I) に置き換わり沈殿する。Cu(II) ではない。",
   "tier": "primary",
   "sources": [
    "LibreTexts (Vollhardt & Schore) 13.5（2026-11-17 確認）"
   ],
   "substrates": [
    "ethyne"
   ],
   "products": [
    "copper-i-acetylide"
   ]
  },
  "ethanol-dehydration-ethene": {
   "id": "ethanol-dehydration-ethene",
   "type": "elimination",
   "typeLabel": "脱離",
   "conditions": "濃硫酸を加えて約170℃に加熱する",
   "note": "分子内脱水。低温側ではジエチルエーテルが生じる。",
   "tier": "primary",
   "sources": [
    "Chemguide Dehydration of ethanol（2026-11-17 確認）"
   ],
   "substrates": [
    "ethanol"
   ],
   "products": [
    "ethene"
   ]
  },
  "ethanol-dehydration-ether": {
   "id": "ethanol-dehydration-ether",
   "type": "condensation",
   "typeLabel": "縮合",
   "conditions": "硫酸触媒で脱水縮合させる",
   "note": "一次アルコールに限られる。二次・第三級アルコールでは脱水してアルケンが生じる。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 18.2（2026-11-10 確認）"
   ],
   "substrates": [
    "ethanol"
   ],
   "products": [
    "diethyl-ether"
   ]
  },
  "benzene-chlorine-addition": {
   "id": "benzene-chlorine-addition",
   "type": "addition",
   "typeLabel": "付加",
   "conditions": "光を当てて塩素を付加させる",
   "note": "異性体混合物。γ体単一を主張しない。",
   "tier": "primary",
   "sources": [
    "Chemguide Halogenation of arenes（2026-11-17 確認）"
   ],
   "substrates": [
    "benzene"
   ],
   "products": [
    "hexachlorocyclohexane"
   ]
  },
  "methanol-oxidation-formaldehyde": {
   "id": "methanol-oxidation-formaldehyde",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "Dess–Martin 試薬で酸化する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.7（2026-11-10 確認）"
   ],
   "substrates": [
    "methanol"
   ],
   "products": [
    "formaldehyde"
   ]
  },
  "formaldehyde-oxidation-formic": {
   "id": "formaldehyde-oxidation-formic",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "塩基性過マンガン酸カリウムまたは熱い硝酸で酸化する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 19.3（2026-11-10 確認）"
   ],
   "substrates": [
    "formaldehyde"
   ],
   "products": [
    "formic-acid"
   ]
  },
  "ethanol-oxidation-ethanal": {
   "id": "ethanol-oxidation-ethanal",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "Dess–Martin 試薬で酸化する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.7（2026-11-10 確認）"
   ],
   "substrates": [
    "ethanol"
   ],
   "products": [
    "ethanal"
   ]
  },
  "ethanal-oxidation-acetic": {
   "id": "ethanal-oxidation-acetic",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "塩基性過マンガン酸カリウムまたは熱い硝酸で酸化する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 19.3（2026-11-10 確認）"
   ],
   "substrates": [
    "ethanal"
   ],
   "products": [
    "acetic-acid"
   ]
  },
  "ethanol-oxidation-acetic": {
   "id": "ethanol-oxidation-acetic",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "塩基性水溶液中で過マンガン酸カリウムと加熱し、酸性にしてカルボン酸を得る",
   "note": "アルデヒドを経るが、さらに酸化されてカルボン酸になる。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.7（2026-11-10 確認）"
   ],
   "substrates": [
    "ethanol"
   ],
   "products": [
    "acetic-acid"
   ]
  },
  "propan-1-ol-oxidation": {
   "id": "propan-1-ol-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "Dess–Martin 試薬で酸化する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.7（2026-11-10 確認）"
   ],
   "substrates": [
    "propan-1-ol"
   ],
   "products": [
    "propanal"
   ]
  },
  "propan-2-ol-oxidation": {
   "id": "propan-2-ol-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "Dess–Martin 試薬で酸化する",
   "note": "第二級アルコールはケトンになる。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.7（2026-11-10 確認）"
   ],
   "substrates": [
    "propan-2-ol"
   ],
   "products": [
    "acetone"
   ]
  },
  "butan-1-ol-oxidation": {
   "id": "butan-1-ol-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "Dess–Martin 試薬で酸化する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.7（2026-11-10 確認）"
   ],
   "substrates": [
    "butan-1-ol"
   ],
   "products": [
    "butanal"
   ]
  },
  "propanal-oxidation": {
   "id": "propanal-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "塩基性過マンガン酸カリウムまたは熱い硝酸で酸化する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 19.3（2026-11-10 確認）"
   ],
   "substrates": [
    "propanal"
   ],
   "products": [
    "propionic-acid"
   ]
  },
  "benzyl-alcohol-oxidation": {
   "id": "benzyl-alcohol-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "Dess–Martin 試薬で酸化する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.7（2026-11-10 確認）"
   ],
   "substrates": [
    "benzyl-alcohol"
   ],
   "products": [
    "benzaldehyde"
   ]
  },
  "benzaldehyde-oxidation": {
   "id": "benzaldehyde-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "塩基性過マンガン酸カリウムまたは熱い硝酸で酸化する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 19.3（2026-11-10 確認）"
   ],
   "substrates": [
    "benzaldehyde"
   ],
   "products": [
    "benzoic-acid"
   ]
  },
  "ethanal-reduction": {
   "id": "ethanal-reduction",
   "type": "reduction",
   "typeLabel": "還元",
   "conditions": "水素化ホウ素ナトリウム（NaBH4）で還元する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.4（2026-11-10 確認）"
   ],
   "substrates": [
    "ethanal"
   ],
   "products": [
    "ethanol"
   ]
  },
  "acetone-reduction": {
   "id": "acetone-reduction",
   "type": "reduction",
   "typeLabel": "還元",
   "conditions": "水素化ホウ素ナトリウム（NaBH4）で還元する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.4（2026-11-10 確認）"
   ],
   "substrates": [
    "acetone"
   ],
   "products": [
    "propan-2-ol"
   ]
  },
  "propanal-reduction": {
   "id": "propanal-reduction",
   "type": "reduction",
   "typeLabel": "還元",
   "conditions": "水素化ホウ素ナトリウム（NaBH4）で還元する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.4（2026-11-10 確認）"
   ],
   "substrates": [
    "propanal"
   ],
   "products": [
    "propan-1-ol"
   ]
  },
  "butanal-reduction": {
   "id": "butanal-reduction",
   "type": "reduction",
   "typeLabel": "還元",
   "conditions": "水素化ホウ素ナトリウム（NaBH4）で還元する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.4（2026-11-10 確認）"
   ],
   "substrates": [
    "butanal"
   ],
   "products": [
    "butan-1-ol"
   ]
  },
  "ethanol-sodium": {
   "id": "ethanol-sodium",
   "type": "metal-reaction",
   "typeLabel": "金属との反応",
   "conditions": "金属ナトリウムと反応させる",
   "note": "アルコールの O–H が Na に置き換わり、水素が発生する。",
   "tier": "primary",
   "sources": [
    "Chemguide Alcohols (14–16)（2026-11-17 確認）"
   ],
   "substrates": [
    "ethanol"
   ],
   "products": [
    "sodium-ethoxide"
   ]
  },
  "methanol-sodium": {
   "id": "methanol-sodium",
   "type": "metal-reaction",
   "typeLabel": "金属との反応",
   "conditions": "金属ナトリウムと反応させる",
   "note": "アルコールの O–H が Na に置き換わり、水素が発生する。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.2（2026-11-17 確認）"
   ],
   "substrates": [
    "methanol"
   ],
   "products": [
    "sodium-methoxide"
   ]
  },
  "acetic-acid-ethanol-esterification": {
   "id": "acetic-acid-ethanol-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "水が取れてエステルができる。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "acetic-acid",
    "ethanol"
   ],
   "products": [
    "ethyl-acetate"
   ]
  },
  "acetic-acid-methanol-esterification": {
   "id": "acetic-acid-methanol-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "acetic-acid",
    "methanol"
   ],
   "products": [
    "methyl-acetate"
   ]
  },
  "acetic-acid-butanol-esterification": {
   "id": "acetic-acid-butanol-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "acetic-acid",
    "butan-1-ol"
   ],
   "products": [
    "butyl-acetate"
   ]
  },
  "acetic-acid-isoamyl-esterification": {
   "id": "acetic-acid-isoamyl-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "果実のような香りのするエステル。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "acetic-acid",
    "3-methylbutan-1-ol"
   ],
   "products": [
    "isoamyl-acetate"
   ]
  },
  "acetic-acid-glycerol-esterification": {
   "id": "acetic-acid-glycerol-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "acetic-acid",
    "glycerol"
   ],
   "products": [
    "triacetin"
   ]
  },
  "formic-acid-methanol-esterification": {
   "id": "formic-acid-methanol-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "formic-acid",
    "methanol"
   ],
   "products": [
    "methyl-formate"
   ]
  },
  "formic-acid-ethanol-esterification": {
   "id": "formic-acid-ethanol-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "formic-acid",
    "ethanol"
   ],
   "products": [
    "ethyl-formate"
   ]
  },
  "propionic-acid-methanol-esterification": {
   "id": "propionic-acid-methanol-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "propionic-acid",
    "methanol"
   ],
   "products": [
    "methyl-propionate"
   ]
  },
  "propionic-acid-ethanol-esterification": {
   "id": "propionic-acid-ethanol-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "propionic-acid",
    "ethanol"
   ],
   "products": [
    "ethyl-propionate"
   ]
  },
  "butanoic-acid-ethanol-esterification": {
   "id": "butanoic-acid-ethanol-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "butanoic-acid",
    "ethanol"
   ],
   "products": [
    "ethyl-butyrate"
   ]
  },
  "oxalic-acid-methanol-esterification": {
   "id": "oxalic-acid-methanol-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "oxalic-acid",
    "methanol"
   ],
   "products": [
    "dimethyl-oxalate"
   ]
  },
  "acetic-acid-anhydride": {
   "id": "acetic-acid-anhydride",
   "type": "condensation",
   "typeLabel": "縮合",
   "conditions": "P4O10（脱水剤）で脱水する",
   "note": "2 分子の酸から無水物と水ができる正味の変化。リン酸種は創作しない。",
   "tier": "primary",
   "sources": [
    "実教出版 Web理科教材（化学） 酢酸（2026-11-17 確認）"
   ],
   "substrates": [
    "acetic-acid"
   ],
   "products": [
    "acetic-anhydride"
   ]
  },
  "salicylic-acid-methyl-esterification": {
   "id": "salicylic-acid-methyl-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "salicylic-acid",
    "methanol"
   ],
   "products": [
    "methyl-salicylate"
   ]
  },
  "salicylic-acid-acetylation": {
   "id": "salicylic-acid-acetylation",
   "type": "acetylation",
   "typeLabel": "アセチル化",
   "conditions": "無水酢酸でアセチル化する",
   "note": "−OH がアセチル化されたエステル。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 21.5（2026-11-10 確認）"
   ],
   "substrates": [
    "salicylic-acid",
    "acetic-anhydride"
   ],
   "products": [
    "aspirin"
   ]
  },
  "aspirin-hydrolysis": {
   "id": "aspirin-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "水酸化ナトリウム水溶液で加水分解したのち酸を加える",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 21.6（2026-11-10 確認）"
   ],
   "substrates": [
    "aspirin"
   ],
   "products": [
    "salicylic-acid",
    "acetic-acid"
   ]
  },
  "methyl-salicylate-hydrolysis": {
   "id": "methyl-salicylate-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "水酸化ナトリウム水溶液で加水分解したのち酸を加える",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 21.6（2026-11-10 確認）"
   ],
   "substrates": [
    "methyl-salicylate"
   ],
   "products": [
    "salicylic-acid",
    "methanol"
   ]
  },
  "ethyl-acetate-hydrolysis": {
   "id": "ethyl-acetate-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "水酸化ナトリウム水溶液で加水分解したのち酸を加える",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 21.6（2026-11-10 確認）"
   ],
   "substrates": [
    "ethyl-acetate"
   ],
   "products": [
    "acetic-acid",
    "ethanol"
   ]
  },
  "acetic-acid-neutralization": {
   "id": "acetic-acid-neutralization",
   "type": "neutralization",
   "typeLabel": "中和",
   "conditions": "水酸化ナトリウム水溶液で中和する",
   "note": "",
   "tier": "primary",
   "sources": [
    "Chemguide Acidity of carboxylic acids（2026-11-17 確認）"
   ],
   "substrates": [
    "acetic-acid"
   ],
   "products": [
    "sodium-acetate"
   ]
  },
  "acetic-acid-sodium-carbonate": {
   "id": "acetic-acid-sodium-carbonate",
   "type": "neutralization",
   "typeLabel": "中和",
   "conditions": "炭酸水素ナトリウム（NaHCO3）と反応させる",
   "note": "旧 ID は carbonate だが、実際の条件は炭酸水素ナトリウム。CO2 が発生する。",
   "tier": "primary",
   "sources": [
    "Chemguide Acidity of carboxylic acids（2026-11-17 確認）"
   ],
   "substrates": [
    "acetic-acid"
   ],
   "products": [
    "sodium-acetate"
   ]
  },
  "sodium-acetate-decarboxylation": {
   "id": "sodium-acetate-decarboxylation",
   "type": "decomposition",
   "typeLabel": "分解",
   "conditions": "ソーダ石灰（CaO 補助）とともに加熱する",
   "note": "メタンが発生する。",
   "tier": "primary",
   "sources": [
    "Chemguide Decarboxylation（2026-11-17 確認）"
   ],
   "substrates": [
    "sodium-acetate"
   ],
   "products": [
    "methane"
   ]
  },
  "benzoic-acid-neutralization": {
   "id": "benzoic-acid-neutralization",
   "type": "neutralization",
   "typeLabel": "中和",
   "conditions": "水酸化ナトリウム水溶液で中和する",
   "note": "",
   "tier": "primary",
   "sources": [
    "実教出版 Web理科教材（化学） 安息香酸（2026-11-17 確認）"
   ],
   "substrates": [
    "benzoic-acid"
   ],
   "products": [
    "sodium-benzoate"
   ]
  },
  "glycerol-stearic-esterification": {
   "id": "glycerol-stearic-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "glycerol",
    "stearic-acid"
   ],
   "products": [
    "tristearin"
   ]
  },
  "glycerol-palmitic-esterification": {
   "id": "glycerol-palmitic-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "glycerol",
    "palmitic-acid"
   ],
   "products": [
    "tripalmitin"
   ]
  },
  "glycerol-oleic-esterification": {
   "id": "glycerol-oleic-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "glycerol",
    "oleic-acid"
   ],
   "products": [
    "triolein"
   ]
  },
  "glycerol-linoleic-esterification": {
   "id": "glycerol-linoleic-esterification",
   "type": "esterification",
   "typeLabel": "エステル化",
   "conditions": "強酸触媒を用いる（Fischer エステル化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "glycerol",
    "linoleic-acid"
   ],
   "products": [
    "trilinolein"
   ]
  },
  "tristearin-saponification": {
   "id": "tristearin-saponification",
   "type": "saponification",
   "typeLabel": "けん化",
   "conditions": "水酸化ナトリウム水溶液と加熱する（けん化）",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 27.2（2026-11-10 確認）"
   ],
   "substrates": [
    "tristearin"
   ],
   "products": [
    "sodium-stearate",
    "glycerol"
   ]
  },
  "tripalmitin-saponification": {
   "id": "tripalmitin-saponification",
   "type": "saponification",
   "typeLabel": "けん化",
   "conditions": "水酸化ナトリウム水溶液と加熱する（けん化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 27.2（2026-11-10 確認）"
   ],
   "substrates": [
    "tripalmitin"
   ],
   "products": [
    "sodium-palmitate",
    "glycerol"
   ]
  },
  "triolein-saponification": {
   "id": "triolein-saponification",
   "type": "saponification",
   "typeLabel": "けん化",
   "conditions": "水酸化ナトリウム水溶液と加熱する（けん化）",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 27.2（2026-11-10 確認）"
   ],
   "substrates": [
    "triolein"
   ],
   "products": [
    "sodium-oleate",
    "glycerol"
   ]
  },
  "tristearin-hydrolysis": {
   "id": "tristearin-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "水酸化ナトリウム水溶液で加水分解したのち酸を加える",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 21.6（2026-11-10 確認）"
   ],
   "substrates": [
    "tristearin"
   ],
   "products": [
    "stearic-acid",
    "glycerol"
   ]
  },
  "triolein-hydrogenation": {
   "id": "triolein-hydrogenation",
   "type": "hydrogenation",
   "typeLabel": "水素付加",
   "conditions": "パラジウムなどの触媒で水素を付加させる",
   "note": "液体の油脂が固体に近づく。部分的な水素化ではシス-トランス異性化も起こる。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 8.6（2026-11-10 確認）"
   ],
   "substrates": [
    "triolein"
   ],
   "products": [
    "tristearin"
   ]
  },
  "maleic-acid-anhydride": {
   "id": "maleic-acid-anhydride",
   "type": "condensation",
   "typeLabel": "縮合",
   "conditions": "加熱する",
   "note": "分子内脱水で無水物になる。",
   "tier": "primary",
   "sources": [
    "実教出版 Web理科教材（化学） 無水マレイン酸（2026-11-17 確認）"
   ],
   "substrates": [
    "maleic-acid"
   ],
   "products": [
    "maleic-anhydride"
   ]
  },
  "phthalic-acid-anhydride": {
   "id": "phthalic-acid-anhydride",
   "type": "condensation",
   "typeLabel": "縮合",
   "conditions": "加熱する",
   "note": "分子内脱水で無水物になる。",
   "tier": "primary",
   "sources": [
    "実教出版 Web理科教材（化学） 無水フタル酸（2026-11-17 確認）"
   ],
   "substrates": [
    "phthalic-acid"
   ],
   "products": [
    "phthalic-anhydride"
   ]
  },
  "stearic-acid-neutralization": {
   "id": "stearic-acid-neutralization",
   "type": "neutralization",
   "typeLabel": "中和",
   "conditions": "水酸化ナトリウム水溶液で中和する",
   "note": "",
   "tier": "primary",
   "sources": [
    "Chemguide Acidity of carboxylic acids（2026-11-17 確認）"
   ],
   "substrates": [
    "stearic-acid"
   ],
   "products": [
    "sodium-stearate"
   ]
  },
  "oleic-acid-neutralization": {
   "id": "oleic-acid-neutralization",
   "type": "neutralization",
   "typeLabel": "中和",
   "conditions": "水酸化ナトリウム水溶液で中和する",
   "note": "C=C は保持される。",
   "tier": "primary",
   "sources": [
    "Chemguide Acidity of carboxylic acids（2026-11-17 確認）"
   ],
   "substrates": [
    "oleic-acid"
   ],
   "products": [
    "sodium-oleate"
   ]
  },
  "benzene-nitration": {
   "id": "benzene-nitration",
   "type": "nitration",
   "typeLabel": "ニトロ化",
   "conditions": "濃硝酸と濃硫酸の混合物でニトロ化する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 16.2（2026-11-10 確認）"
   ],
   "substrates": [
    "benzene"
   ],
   "products": [
    "nitrobenzene"
   ]
  },
  "benzene-sulfonation": {
   "id": "benzene-sulfonation",
   "type": "sulfonation",
   "typeLabel": "スルホン化",
   "conditions": "発煙硫酸でスルホン化する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 16.2（2026-11-10 確認）"
   ],
   "substrates": [
    "benzene"
   ],
   "products": [
    "benzenesulfonic-acid"
   ]
  },
  "benzene-chlorination": {
   "id": "benzene-chlorination",
   "type": "aromatic-substitution",
   "typeLabel": "芳香族置換",
   "conditions": "塩化鉄(III)触媒のもとで塩素と反応させる",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 16.2（2026-11-10 確認）"
   ],
   "substrates": [
    "benzene"
   ],
   "products": [
    "chlorobenzene"
   ]
  },
  "nitrobenzene-reduction": {
   "id": "nitrobenzene-reduction",
   "type": "reduction",
   "typeLabel": "還元",
   "conditions": "スズや鉄などの還元剤で還元する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 16.2（2026-11-10 確認）"
   ],
   "substrates": [
    "nitrobenzene"
   ],
   "products": [
    "aniline"
   ]
  },
  "aniline-hydrochloride": {
   "id": "aniline-hydrochloride",
   "type": "neutralization",
   "typeLabel": "中和",
   "conditions": "塩酸を加える",
   "note": "水は生成しない。",
   "tier": "primary",
   "sources": [
    "実教出版 Web理科教材（化学） アニリン（2026-11-17 確認）",
    "Chemguide Amines（2026-11-17 確認）"
   ],
   "substrates": [
    "aniline"
   ],
   "products": [
    "aniline-hydrochloride"
   ]
  },
  "phenol-bromination": {
   "id": "phenol-bromination",
   "type": "aromatic-substitution",
   "typeLabel": "芳香族置換",
   "conditions": "臭素水を加える",
   "note": "2,4,6-位が置換され、白色沈殿が生じる。",
   "tier": "primary",
   "sources": [
    "Chemguide Ring reactions of phenol（2026-11-17 確認）"
   ],
   "substrates": [
    "phenol"
   ],
   "products": [
    "2,4,6-tribromophenol"
   ]
  },
  "phenol-nitration": {
   "id": "phenol-nitration",
   "type": "nitration",
   "typeLabel": "ニトロ化",
   "conditions": "濃硝酸で逐次ニトロ化する",
   "note": "酸化・タール副生があり、濃硝酸で単一生成物を保証しない。",
   "tier": "primary",
   "sources": [
    "Chemguide Ring reactions of phenol（2026-11-17 確認）"
   ],
   "substrates": [
    "phenol"
   ],
   "products": [
    "picric-acid"
   ]
  },
  "phenol-phthalein": {
   "id": "phenol-phthalein",
   "type": "condensation",
   "typeLabel": "縮合",
   "conditions": "酸触媒で縮合させる",
   "note": "指示薬の色変化は別の現象。",
   "tier": "primary",
   "sources": [
    "市立札幌山の手支援学校 該当欄（2026-11-17 確認）"
   ],
   "substrates": [
    "phenol",
    "phthalic-anhydride"
   ],
   "products": [
    "phenolphthalein"
   ]
  },
  "aniline-diazotization": {
   "id": "aniline-diazotization",
   "type": "diazotization",
   "typeLabel": "ジアゾ化",
   "conditions": "亜硝酸（亜硝酸ナトリウムと酸）を作用させてジアゾニウム塩にする",
   "note": "生じたジアゾニウム塩は不安定で、温度が上がると分解する。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 24.8（2026-11-10 確認）"
   ],
   "substrates": [
    "aniline"
   ],
   "products": [
    "benzenediazonium-chloride"
   ]
  },
  "diazonium-phenol-coupling": {
   "id": "diazonium-phenol-coupling",
   "type": "coupling",
   "typeLabel": "カップリング",
   "conditions": "フェノールとカップリングさせる",
   "note": "アゾ基を介して2つの環がつながる。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 24.8（2026-11-10 確認）"
   ],
   "substrates": [
    "benzenediazonium-chloride",
    "phenol"
   ],
   "products": [
    "p-hydroxyazobenzene"
   ]
  },
  "aniline-acetic-anhydride": {
   "id": "aniline-acetic-anhydride",
   "type": "acetylation",
   "typeLabel": "アセチル化",
   "conditions": "無水酢酸でアセチル化する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 24.8（2026-11-10 確認）"
   ],
   "substrates": [
    "aniline",
    "acetic-anhydride"
   ],
   "products": [
    "acetanilide"
   ]
  },
  "cumene-oxidation": {
   "id": "cumene-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "高温で空気（酸素）により酸化する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.9（2026-11-10 確認）"
   ],
   "substrates": [
    "cumene"
   ],
   "products": [
    "cumene-hydroperoxide"
   ]
  },
  "cumene-hydroperoxide-decomposition": {
   "id": "cumene-hydroperoxide-decomposition",
   "type": "decomposition",
   "typeLabel": "分解",
   "conditions": "酸で分解する",
   "note": "フェノールとアセトンを同時に得る。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.9（2026-11-10 確認）"
   ],
   "substrates": [
    "cumene-hydroperoxide"
   ],
   "products": [
    "phenol",
    "acetone"
   ]
  },
  "phenol-acid-neutralization": {
   "id": "phenol-acid-neutralization",
   "type": "neutralization",
   "typeLabel": "中和",
   "conditions": "水酸化ナトリウム水溶液に溶かす",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.2（2026-11-10 確認）"
   ],
   "substrates": [
    "phenol"
   ],
   "products": [
    "sodium-phenoxide"
   ]
  },
  "sodium-phenoxide-carboxylation": {
   "id": "sodium-phenoxide-carboxylation",
   "type": "carboxylation",
   "typeLabel": "カルボキシ化",
   "conditions": "二酸化炭素を加圧下でフェノキシドに作用させる（Kolbe–Schmitt）。",
   "note": "CO2 の炭素が環に加わる。o/p 選択性は条件依存で、単一生成物を保証しない。",
   "tier": "secondary",
   "sources": [
    "Organic Chemistry Data (Reusch) Reusch アルコール反応性（2026-11-17 確認）"
   ],
   "substrates": [
    "sodium-phenoxide"
   ],
   "products": [
    "sodium-salicylate"
   ]
  },
  "sodium-salicylate-acidification": {
   "id": "sodium-salicylate-acidification",
   "type": "neutralization",
   "typeLabel": "中和",
   "conditions": "サリチル酸塩を酸処理して遊離酸にする。",
   "note": "酸処理で遊離酸にする総括。",
   "tier": "secondary",
   "sources": [
    "Organic Chemistry Data (Reusch) Reusch アルコール反応性（2026-11-17 確認）"
   ],
   "substrates": [
    "sodium-salicylate"
   ],
   "products": [
    "salicylic-acid"
   ]
  },
  "sucrose-hydrolysis": {
   "id": "sucrose-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "酸または酵素（インベルターゼ）で加水分解する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 25.8（2026-11-10 確認）"
   ],
   "substrates": [
    "sucrose"
   ],
   "products": [
    "glucose",
    "fructose"
   ]
  },
  "maltose-hydrolysis": {
   "id": "maltose-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "マルトースの酸または酵素加水分解。",
   "note": "α-1,4 グリコシド結合の加水分解。",
   "tier": "secondary",
   "sources": [
    "Organic Chemistry Data (Reusch) Reusch 炭水化物（2026-11-17 確認）"
   ],
   "substrates": [
    "maltose"
   ],
   "products": [
    "glucose"
   ]
  },
  "lactose-hydrolysis": {
   "id": "lactose-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "ラクトースの加水分解。",
   "note": "β-1,4 ガラクトシド結合の加水分解。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §25.8（2026-11-17 確認）"
   ],
   "substrates": [
    "lactose"
   ],
   "products": [
    "glucose",
    "galactose"
   ]
  },
  "starch-hydrolysis-maltose": {
   "id": "starch-hydrolysis-maltose",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "酵素で加水分解する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 25.8（2026-11-10 確認）"
   ],
   "substrates": [
    "starch"
   ],
   "products": [
    "maltose"
   ]
  },
  "starch-hydrolysis-glucose": {
   "id": "starch-hydrolysis-glucose",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "酵素（α-グリコシダーゼ）で加水分解する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 25.9（2026-11-10 確認）"
   ],
   "substrates": [
    "starch"
   ],
   "products": [
    "glucose"
   ]
  },
  "cellulose-hydrolysis": {
   "id": "cellulose-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "多糖の完全加水分解。",
   "note": "β-グリコシド結合の完全加水分解の総括。有限鎖の末端は省略する。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §25.9（2026-11-17 確認）",
    "Organic Chemistry Data (Reusch) Reusch 炭水化物（2026-11-17 確認）"
   ],
   "substrates": [
    "cellulose"
   ],
   "products": [
    "glucose"
   ]
  },
  "glucose-reduction": {
   "id": "glucose-reduction",
   "type": "reduction",
   "typeLabel": "還元",
   "conditions": "水素化ホウ素ナトリウム（NaBH4）で還元する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 25.6（2026-11-10 確認）"
   ],
   "substrates": [
    "glucose"
   ],
   "products": [
    "sorbitol"
   ]
  },
  "glucose-fermentation": {
   "id": "glucose-fermentation",
   "type": "fermentation",
   "typeLabel": "発酵",
   "conditions": "酵母（酵素系）による発酵",
   "note": "解糖・脱炭酸・還元の総括。二酸化炭素が副生する。",
   "tier": "primary",
   "sources": [
    "Chemguide Alcohols (14–16)（2026-11-17 確認）"
   ],
   "substrates": [
    "glucose"
   ],
   "products": [
    "ethanol"
   ]
  },
  "cellulose-acetylation": {
   "id": "cellulose-acetylation",
   "type": "substitution",
   "typeLabel": "置換",
   "conditions": "セルロースの酸触媒アセチル化。",
   "note": "置換度は可変（0〜3）。この模式は代表的な置換を示し、完全三置換の全製品を表さない。 d はセルロース単位あたりの置換度（0≤d≤3）で、完全置換に固定しない。",
   "tier": "secondary",
   "sources": [
    "Organic Chemistry Data (Reusch) Reusch 炭水化物（2026-11-17 確認）"
   ],
   "substrates": [
    "cellulose",
    "acetic-anhydride"
   ],
   "products": [
    "cellulose-acetate",
    "acetic-acid"
   ]
  },
  "cellulose-nitration": {
   "id": "cellulose-nitration",
   "type": "substitution",
   "typeLabel": "置換",
   "conditions": "セルロースの硝酸エステル化。",
   "note": "置換度は可変。実験の配合・手順は扱わない。 d はセルロース単位あたりの置換度（0≤d≤3）で、完全置換に固定しない。",
   "tier": "secondary",
   "sources": [
    "Organic Chemistry Data (Reusch) Reusch 炭水化物（2026-11-17 確認）"
   ],
   "substrates": [
    "cellulose"
   ],
   "products": [
    "cellulose-nitrate"
   ]
  },
  "glycine-alanine-peptide": {
   "id": "glycine-alanine-peptide",
   "type": "peptide-bond",
   "typeLabel": "ペプチド結合",
   "conditions": "保護基と縮合剤（DCC/EDC）を用いて結合させる",
   "note": "ペプチド結合（アミド結合）の形成。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 26.4（2026-11-10 確認）",
    "OpenStax Organic Chemistry (McMurry) 26.7（2026-11-10 確認）"
   ],
   "substrates": [
    "glycine",
    "alanine"
   ],
   "products": [
    "glycylalanine"
   ]
  },
  "glycine-glycine-peptide": {
   "id": "glycine-glycine-peptide",
   "type": "peptide-bond",
   "typeLabel": "ペプチド結合",
   "conditions": "保護基と縮合剤（DCC/EDC）を用いて結合させる",
   "note": "ペプチド結合（アミド結合）の形成。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 26.4（2026-11-10 確認）",
    "OpenStax Organic Chemistry (McMurry) 26.7（2026-11-10 確認）"
   ],
   "substrates": [
    "glycine"
   ],
   "products": [
    "glycylglycine"
   ]
  },
  "alanine-glycine-peptide": {
   "id": "alanine-glycine-peptide",
   "type": "peptide-bond",
   "typeLabel": "ペプチド結合",
   "conditions": "保護基と縮合剤（DCC/EDC）を用いて結合させる",
   "note": "ペプチド結合（アミド結合）の形成。結合の向きで別のペプチドになる。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 26.4（2026-11-10 確認）",
    "OpenStax Organic Chemistry (McMurry) 26.7（2026-11-10 確認）"
   ],
   "substrates": [
    "alanine",
    "glycine"
   ],
   "products": [
    "alanylglycine"
   ]
  },
  "cysteine-oxidation": {
   "id": "cysteine-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "穏やかに酸化する",
   "note": "ジスルフィド結合（−S–S−）ができる。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 26.4（2026-11-10 確認）"
   ],
   "substrates": [
    "cysteine"
   ],
   "products": [
    "cystine"
   ]
  },
  "protein-hydrolysis": {
   "id": "protein-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "酸・塩基または酵素で加水分解する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 26.5（2026-11-10 確認）"
   ],
   "substrates": [
    "protein"
   ],
   "products": []
  },
  "glycylalanine-hydrolysis": {
   "id": "glycylalanine-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "酸・塩基または酵素で加水分解する",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 26.5（2026-11-10 確認）"
   ],
   "substrates": [
    "glycylalanine"
   ],
   "products": [
    "glycine",
    "alanine"
   ]
  },
  "glycylglycine-hydrolysis": {
   "id": "glycylglycine-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "酸・塩基または酵素で加水分解する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 26.5（2026-11-10 確認）"
   ],
   "substrates": [
    "glycylglycine"
   ],
   "products": [
    "glycine"
   ]
  },
  "alanylglycine-hydrolysis": {
   "id": "alanylglycine-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "酸・塩基または酵素で加水分解する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 26.5（2026-11-10 確認）"
   ],
   "substrates": [
    "alanylglycine"
   ],
   "products": [
    "alanine",
    "glycine"
   ]
  },
  "ethene-polymerization": {
   "id": "ethene-polymerization",
   "type": "addition-polymerization",
   "typeLabel": "付加重合",
   "conditions": "ラジカル開始剤（過酸化ベンゾイルなど）を用いて重合させる",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 8.10（2026-11-10 確認）"
   ],
   "substrates": [
    "ethene"
   ],
   "products": [
    "polyethylene"
   ]
  },
  "propene-polymerization": {
   "id": "propene-polymerization",
   "type": "addition-polymerization",
   "typeLabel": "付加重合",
   "conditions": "開始剤を用いて重合させる",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 8.10（2026-11-10 確認）"
   ],
   "substrates": [
    "propene"
   ],
   "products": [
    "polypropylene"
   ]
  },
  "styrene-polymerization": {
   "id": "styrene-polymerization",
   "type": "addition-polymerization",
   "typeLabel": "付加重合",
   "conditions": "ラジカル開始剤、またはアニオン重合（ブチルリチウム）で重合させる",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 8.10（2026-11-10 確認）",
    "OpenStax Organic Chemistry (McMurry) 31.1（2026-11-10 確認）"
   ],
   "substrates": [
    "styrene"
   ],
   "products": [
    "polystyrene"
   ]
  },
  "vinyl-chloride-polymerization": {
   "id": "vinyl-chloride-polymerization",
   "type": "addition-polymerization",
   "typeLabel": "付加重合",
   "conditions": "開始剤を用いて重合させる",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 8.10（2026-11-10 確認）"
   ],
   "substrates": [
    "vinyl-chloride"
   ],
   "products": [
    "pvc"
   ]
  },
  "tetrafluoroethylene-polymerization": {
   "id": "tetrafluoroethylene-polymerization",
   "type": "addition-polymerization",
   "typeLabel": "付加重合",
   "conditions": "テトラフルオロエチレンの付加重合。",
   "note": "付加重合の一般則。開始剤・末端は省略する。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §8.10（2026-11-17 確認）"
   ],
   "substrates": [
    "tetrafluoroethylene"
   ],
   "products": [
    "ptfe"
   ]
  },
  "vinyl-acetate-polymerization": {
   "id": "vinyl-acetate-polymerization",
   "type": "addition-polymerization",
   "typeLabel": "付加重合",
   "conditions": "酢酸ビニルの付加重合。",
   "note": "付加重合の一般則。開始剤・末端は省略する。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §8.10（2026-11-17 確認）"
   ],
   "substrates": [
    "vinyl-acetate"
   ],
   "products": [
    "pvac"
   ]
  },
  "mma-polymerization": {
   "id": "mma-polymerization",
   "type": "addition-polymerization",
   "typeLabel": "付加重合",
   "conditions": "メタクリル酸メチルの付加重合。",
   "note": "付加重合の一般則。開始剤・末端は省略する。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §8.10（2026-11-17 確認）"
   ],
   "substrates": [
    "methyl-methacrylate"
   ],
   "products": [
    "pmma"
   ]
  },
  "acrylonitrile-polymerization": {
   "id": "acrylonitrile-polymerization",
   "type": "addition-polymerization",
   "typeLabel": "付加重合",
   "conditions": "アクリロニトリルのラジカル付加重合。",
   "note": "付加重合の一般則。開始剤・末端は省略する。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §8.10（2026-11-17 確認）"
   ],
   "substrates": [
    "acrylonitrile"
   ],
   "products": [
    "pan"
   ]
  },
  "butadiene-polymerization": {
   "id": "butadiene-polymerization",
   "type": "addition-polymerization",
   "typeLabel": "付加重合",
   "conditions": "ブタジエンの付加重合。",
   "note": "1,4 結合を代表として示す。cis/trans/1,2 結合の分布は主張しない。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §14.6（2026-11-17 確認）"
   ],
   "substrates": [
    "butadiene"
   ],
   "products": [
    "br"
   ]
  },
  "chloroprene-polymerization": {
   "id": "chloroprene-polymerization",
   "type": "addition-polymerization",
   "typeLabel": "付加重合",
   "conditions": "クロロプレンの付加重合。",
   "note": "1,4 結合を代表として示す。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §14.6（2026-11-17 確認）",
    "Organic Chemistry Data (Reusch) Reusch 高分子（2026-11-17 確認）"
   ],
   "substrates": [
    "chloroprene"
   ],
   "products": [
    "chloroprene-rubber"
   ]
  },
  "styrene-butadiene-copolymerization": {
   "id": "styrene-butadiene-copolymerization",
   "type": "addition-polymerization",
   "typeLabel": "付加重合",
   "conditions": "スチレンとブタジエンの共重合。",
   "note": "スチレン−ブタジエンゴム（SBR）。組成比・配列は不定。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §31.3（2026-11-17 確認）"
   ],
   "substrates": [
    "butadiene",
    "styrene"
   ],
   "products": [
    "sbr"
   ]
  },
  "iir-copolymerization": {
   "id": "iir-copolymerization",
   "type": "addition-polymerization",
   "typeLabel": "付加重合",
   "conditions": "イソブテンとイソプレンのカチオン共重合。",
   "note": "ブチルゴム（IIR）。組成比・配列は不定。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §31.3（2026-11-17 確認）"
   ],
   "substrates": [
    "isobutene",
    "isoprene"
   ],
   "products": [
    "iir"
   ]
  },
  "pvac-hydrolysis": {
   "id": "pvac-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "ポリ酢酸ビニルを塩基で加水分解し、酢酸塩を酸処理して酢酸にする（主鎖は PVA のまま）。",
   "note": "加水分解の段階で主鎖はポリビニルアルコールになっており、酸処理は酢酸塩を酢酸にする操作。N/O の係数は有限鎖の完全式を主張しない。",
   "tier": "secondary",
   "sources": [
    "Organic Chemistry Data (Reusch) Reusch 問題 PVA（2026-11-17 確認）",
    "OpenStax Organic Chemistry (McMurry) §21.6（2026-11-17 確認）"
   ],
   "substrates": [
    "pvac"
   ],
   "products": [
    "pva",
    "acetic-acid"
   ]
  },
  "pva-formalization": {
   "id": "pva-formalization",
   "type": "condensation",
   "typeLabel": "縮合",
   "conditions": "酸触媒でホルムアルデヒドを作用させる",
   "note": "部分アセタール化。HCHO と水を各 x、未反応 OH を y、OH 総数を n とすると 2x + y = n。主に同一鎖内の OH 対による環状アセタールで、全鎖間架橋や全 OH の消失を主張しない。",
   "tier": "primary",
   "sources": [
    "繊維学会誌 11(9)（2026-11-17 確認）",
    "大学入試センター 化学 問4b（2026-11-17 確認）"
   ],
   "substrates": [
    "pva"
   ],
   "products": [
    "vinylon"
   ]
  },
  "caprolactam-ring-opening": {
   "id": "caprolactam-ring-opening",
   "type": "ring-opening-polymerization",
   "typeLabel": "開環重合",
   "conditions": "少量の水を加えて加熱し、開環重合させる",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 31.4（2026-11-10 確認）"
   ],
   "substrates": [
    "caprolactam"
   ],
   "products": [
    "nylon6"
   ]
  },
  "nylon66-condensation": {
   "id": "nylon66-condensation",
   "type": "condensation-polymerization",
   "typeLabel": "縮重合",
   "conditions": "脱水縮合させる",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 31.4（2026-11-10 確認）"
   ],
   "substrates": [
    "adipic-acid",
    "hexamethylenediamine"
   ],
   "products": [
    "nylon66"
   ]
  },
  "pet-condensation": {
   "id": "pet-condensation",
   "type": "condensation-polymerization",
   "typeLabel": "縮重合",
   "conditions": "脱水縮合させる",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 31.4（2026-11-10 確認）"
   ],
   "substrates": [
    "terephthalic-acid",
    "ethylene-glycol"
   ],
   "products": [
    "pet"
   ]
  },
  "nylon6-from-aminoacid": {
   "id": "nylon6-from-aminoacid",
   "type": "condensation-polymerization",
   "typeLabel": "縮重合",
   "conditions": "6-アミノヘキサン酸の脱水重縮合。",
   "note": "末端を省略した模式式。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §21.9（2026-11-17 確認）"
   ],
   "substrates": [
    "6-aminohexanoic-acid"
   ],
   "products": [
    "nylon6"
   ]
  },
  "urea-resin-condensation": {
   "id": "urea-resin-condensation",
   "type": "condensation-polymerization",
   "typeLabel": "縮重合",
   "conditions": "アルデヒドとの付加縮合による熱硬化性樹脂。",
   "note": "架橋したネットワークの代表模式。固定した H2O 係数や架橋組成は主張しない。",
   "tier": "secondary",
   "sources": [
    "Organic Chemistry Data (Reusch) Reusch 高分子（2026-11-17 確認）"
   ],
   "substrates": [
    "urea",
    "formaldehyde"
   ],
   "products": [
    "urea-resin"
   ]
  },
  "melamine-resin-condensation": {
   "id": "melamine-resin-condensation",
   "type": "condensation-polymerization",
   "typeLabel": "縮重合",
   "conditions": "アルデヒドとの付加縮合による熱硬化性樹脂。",
   "note": "架橋したネットワークの代表模式。固定した H2O 係数や架橋組成は主張しない。",
   "tier": "secondary",
   "sources": [
    "Organic Chemistry Data (Reusch) Reusch 高分子（2026-11-17 確認）"
   ],
   "substrates": [
    "melamine",
    "formaldehyde"
   ],
   "products": [
    "melamine-resin"
   ]
  },
  "phenol-resin-condensation": {
   "id": "phenol-resin-condensation",
   "type": "condensation-polymerization",
   "typeLabel": "縮重合",
   "conditions": "アルデヒドとの付加縮合による熱硬化性樹脂。",
   "note": "架橋したネットワークの代表模式。固定した H2O 係数や架橋組成は主張しない。",
   "tier": "secondary",
   "sources": [
    "Organic Chemistry Data (Reusch) Reusch 高分子（2026-11-17 確認）"
   ],
   "substrates": [
    "phenol",
    "formaldehyde"
   ],
   "products": [
    "phenol-resin"
   ]
  },
  "polyacetylene-polymerization": {
   "id": "polyacetylene-polymerization",
   "type": "polymerization",
   "typeLabel": "重合",
   "conditions": "触媒重合させる",
   "note": "導電性はドーピングによる別の現象。",
   "tier": "primary",
   "sources": [
    "Nobel Prize Chemistry 2000（2026-11-17 確認）"
   ],
   "substrates": [
    "ethyne"
   ],
   "products": [
    "polyacetylene"
   ]
  },
  "ethylbenzene-dehydrogenation": {
   "id": "ethylbenzene-dehydrogenation",
   "type": "elimination",
   "typeLabel": "脱離",
   "conditions": "触媒とともに加熱して脱水素する",
   "note": "",
   "tier": "primary",
   "sources": [
    "実教出版 Web理科教材（化学） スチレン（2026-11-17 確認）"
   ],
   "substrates": [
    "ethylbenzene"
   ],
   "products": [
    "styrene"
   ]
  },
  "isobutene-hydrogen-chloride": {
   "id": "isobutene-hydrogen-chloride",
   "type": "addition",
   "typeLabel": "付加",
   "conditions": "塩化水素を付加させる",
   "note": "マルコフニコフ則に従い、置換の多い炭素にClがつく。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 7.7（2026-11-10 確認）",
    "OpenStax Organic Chemistry (McMurry) 7.8（2026-11-10 確認）"
   ],
   "substrates": [
    "isobutene"
   ],
   "products": [
    "2-chloro-2-methylpropane"
   ]
  },
  "propyne-hydration": {
   "id": "propyne-hydration",
   "type": "hydration",
   "typeLabel": "水和",
   "conditions": "硫酸水銀(II)触媒と硫酸酸性水で水和させる",
   "note": "末端アルキンはメチルケトンになる。エノールを経てケト-エノール互変異性する。アセチレンは個別例を確認していないため収録しない。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 9.4（2026-11-10 確認）"
   ],
   "substrates": [
    "propyne"
   ],
   "products": [
    "acetone"
   ]
  },
  "2-methylpropan-2-ol-hydrogen-chloride": {
   "id": "2-methylpropan-2-ol-hydrogen-chloride",
   "type": "substitution",
   "typeLabel": "置換",
   "conditions": "塩酸と0℃で反応させる",
   "note": "第三級アルコールはSN1でハロゲン化される。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "2-methylpropan-2-ol"
   ],
   "products": [
    "2-chloro-2-methylpropane"
   ]
  },
  "2-methylpropan-2-ol-dehydration": {
   "id": "2-methylpropan-2-ol-dehydration",
   "type": "elimination",
   "typeLabel": "脱離",
   "conditions": "温めた硫酸水溶液で脱水させる",
   "note": "第三級アルコールは酸触媒で脱水されやすい。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.6（2026-11-10 確認）"
   ],
   "substrates": [
    "2-methylpropan-2-ol"
   ],
   "products": [
    "isobutene"
   ]
  },
  "p-xylene-oxidation": {
   "id": "p-xylene-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "空気とコバルト(III)触媒で酸化する",
   "note": "ベンジル位のC–Hが必要。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 16.8（2026-11-10 確認）"
   ],
   "substrates": [
    "p-xylene"
   ],
   "products": [
    "terephthalic-acid"
   ]
  },
  "chlorobenzene-dow-phenol": {
   "id": "chlorobenzene-dow-phenol",
   "type": "substitution",
   "typeLabel": "置換",
   "conditions": "水酸化ナトリウムと高温・高圧で反応させる",
   "note": "ダウ法。生じたフェノキシドを酸で処理するとフェノールになる。",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.9（2026-11-10 確認）",
    "OpenStax Organic Chemistry (McMurry) 17.2（2026-11-10 確認）"
   ],
   "substrates": [
    "chlorobenzene"
   ],
   "products": [
    "sodium-phenoxide"
   ]
  },
  "sodium-phenoxide-acidification": {
   "id": "sodium-phenoxide-acidification",
   "type": "neutralization",
   "typeLabel": "中和",
   "conditions": "強酸を加える",
   "note": "",
   "tier": "primary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 17.2（2026-11-10 確認）"
   ],
   "substrates": [
    "sodium-phenoxide"
   ],
   "products": [
    "phenol"
   ]
  },
  "ethyl-propionate-saponification": {
   "id": "ethyl-propionate-saponification",
   "type": "saponification",
   "typeLabel": "けん化",
   "conditions": "水酸化ナトリウム水溶液で加水分解したのち酸を加える",
   "note": "塩基で加水分解するとカルボン酸塩とアルコールになり、酸を加えるとカルボン酸が遊離する。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 21.6（2026-11-10 確認）"
   ],
   "substrates": [
    "ethyl-propionate"
   ],
   "products": [
    "propionic-acid",
    "ethanol"
   ]
  },
  "fructose-base-isomerization": {
   "id": "fructose-base-isomerization",
   "type": "isomerization",
   "typeLabel": "異性化",
   "conditions": "塩基性水溶液で異性化させる",
   "note": "ケト-エノール互変異性を経てアルドースの混合物になる。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 25.6（2026-11-10 確認）"
   ],
   "substrates": [
    "fructose"
   ],
   "products": [
    "glucose",
    "mannose"
   ]
  },
  "methanol-cuo-oxidation": {
   "id": "methanol-cuo-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "酸化銅(II)を加えて加熱する",
   "note": "CuO は酸化剤（触媒ではない）。CuO 自身は Cu に還元され、水が副生する。",
   "tier": "primary",
   "sources": [
    "埼玉県立松山高等学校 公開記事 2011-06-30（2026-11-17 確認）",
    "Royal Society of Chemistry (Education) Oxidation of ethanol（2026-11-17 確認）"
   ],
   "substrates": [
    "methanol"
   ],
   "products": [
    "formaldehyde"
   ]
  },
  "ethanol-cuo-oxidation": {
   "id": "ethanol-cuo-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "酸化銅(II)を加えて加熱する",
   "note": "CuO は酸化剤（触媒ではない）。CuO 自身は Cu に還元され、水が副生する。第一級アルコールの一般則。",
   "tier": "primary",
   "sources": [
    "Royal Society of Chemistry (Education) Oxidation of ethanol（2026-11-17 確認）"
   ],
   "substrates": [
    "ethanol"
   ],
   "products": [
    "ethanal"
   ]
  },
  "propan-2-ol-cuo-oxidation": {
   "id": "propan-2-ol-cuo-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "酸化銅(II)を加えて加熱する",
   "note": "CuO は酸化剤（触媒ではない）。第二級アルコールはケトンになる。CuO 自身は Cu に還元され、水が副生する。",
   "tier": "primary",
   "sources": [
    "Royal Society of Chemistry (Education) Oxidation of ethanol（2026-11-17 確認）"
   ],
   "substrates": [
    "propan-2-ol"
   ],
   "products": [
    "acetone"
   ]
  },
  "ethanol-dichromate-oxidation-ethanal": {
   "id": "ethanol-dichromate-oxidation-ethanal",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "酸性二クロム酸塩（Na₂Cr₂O₇）を加えて加熱する",
   "note": "酸性二クロム酸塩は酸化剤（触媒ではない）。第一段階の総括。反応がアルデヒドで確実に止まる保証はない。[O] は酸素1原子分の形式当量で、実在する孤立酸素原子ではない。",
   "tier": "primary",
   "sources": [
    "Royal Society of Chemistry (Education) Oxidation of ethanol（2026-11-17 確認）"
   ],
   "substrates": [
    "ethanol"
   ],
   "products": [
    "ethanal"
   ]
  },
  "ethanol-dichromate-oxidation-acetic-acid": {
   "id": "ethanol-dichromate-oxidation-acetic-acid",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "酸性二クロム酸塩（Na₂Cr₂O₇）を加えて加熱する",
   "note": "酸性二クロム酸塩は酸化剤（触媒ではない）。エタノール→エタナール→酢酸の多段階の総括。2[O] は酸素2原子分の形式当量で、実在する孤立酸素原子ではない。",
   "tier": "secondary",
   "sources": [
    "Royal Society of Chemistry (Education) Oxidation of ethanol（2026-11-17 確認）"
   ],
   "substrates": [
    "ethanol"
   ],
   "products": [
    "acetic-acid"
   ]
  },
  "alkyne-hydration-ethyne-ethanal": {
   "id": "alkyne-hydration-ethyne-ethanal",
   "type": "hydration",
   "typeLabel": "水和",
   "conditions": "水銀(II)触媒によるアルキンの水和。エノールを経て互変異性化する。",
   "note": "多段階の総括経路。エノール中間体は物質として収録していない。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §9.4（2026-11-17 確認）"
   ],
   "substrates": [
    "ethyne"
   ],
   "products": [
    "ethanal"
   ]
  },
  "diazonium-substitution-benzenediazonium-chloride-phenol": {
   "id": "diazonium-substitution-benzenediazonium-chloride-phenol",
   "type": "substitution",
   "typeLabel": "置換",
   "conditions": "ジアゾニウム塩を水系で加熱する。",
   "note": "ジアゾニウム塩は低温で扱う反応性の高い中間体。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §24.8（2026-11-17 確認）"
   ],
   "substrates": [
    "benzenediazonium-chloride"
   ],
   "products": [
    "phenol"
   ]
  },
  "arene-hydrogenation-benzene-cyclohexane": {
   "id": "arene-hydrogenation-benzene-cyclohexane",
   "type": "hydrogenation",
   "typeLabel": "水素付加",
   "conditions": "ベンゼン環を H2（Rh などの強い条件）で接触水素化する。",
   "note": "芳香環全体の水素化を、係数を省略した構造変換として示す。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §16.9（2026-11-17 確認）"
   ],
   "substrates": [
    "benzene"
   ],
   "products": [
    "cyclohexane"
   ]
  },
  "aromatic-side-chain-oxidation-o-xylene-phthalic-acid": {
   "id": "aromatic-side-chain-oxidation-o-xylene-phthalic-acid",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "KMnO4 などの強い酸化で、芳香環の側鎖のメチル基をカルボキシ基にする。",
   "note": "o-キシレンの両方のメチル基が酸化された生成物を示す。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §16.8（2026-11-17 確認）"
   ],
   "substrates": [
    "o-xylene"
   ],
   "products": [
    "phthalic-acid"
   ]
  },
  "triglyceride-hydrolysis-tripalmitin-glycerol-palmitic-acid": {
   "id": "triglyceride-hydrolysis-tripalmitin-glycerol-palmitic-acid",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "トリアシルグリセロールを完全加水分解してグリセリンと脂肪酸にする。",
   "note": "3つのエステル結合が加水分解される。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §21.6（2026-11-17 確認）"
   ],
   "substrates": [
    "tripalmitin"
   ],
   "products": [
    "glycerol",
    "palmitic-acid"
   ]
  },
  "triglyceride-hydrolysis-trilinolein-glycerol-linoleic-acid": {
   "id": "triglyceride-hydrolysis-trilinolein-glycerol-linoleic-acid",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "トリアシルグリセロールを完全加水分解してグリセリンと脂肪酸にする。",
   "note": "3つのエステル結合が加水分解される。C=C は保持される。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) §21.6（2026-11-17 確認）"
   ],
   "substrates": [
    "trilinolein"
   ],
   "products": [
    "glycerol",
    "linoleic-acid"
   ]
  },
  "toluene-oxidation-benzoic-acid": {
   "id": "toluene-oxidation-benzoic-acid",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "KMnO4 で酸化したのち酸処理する",
   "note": "塩・workup は省略。[O] は酸素1原子分の形式当量。",
   "tier": "secondary",
   "sources": [
    "実教出版 Web理科教材（化学） トルエン（2026-11-17 確認）",
    "実教出版 Web理科教材（化学） 安息香酸（2026-11-17 確認）"
   ],
   "substrates": [
    "toluene"
   ],
   "products": [
    "benzoic-acid"
   ]
  },
  "benzene-propene-cumene": {
   "id": "benzene-propene-cumene",
   "type": "aromatic-substitution",
   "typeLabel": "芳香族置換",
   "conditions": "酸触媒でプロペンを付加（アルキル化）させる",
   "note": "",
   "tier": "secondary",
   "sources": [
    "実教出版 Web理科教材（化学） フェノール（2026-11-17 確認）",
    "Chemistry Steps Reactions of Phenols（2026-11-17 確認）"
   ],
   "substrates": [
    "benzene",
    "propene"
   ],
   "products": [
    "cumene"
   ]
  },
  "benzenesulfonic-acid-neutralization": {
   "id": "benzenesulfonic-acid-neutralization",
   "type": "neutralization",
   "typeLabel": "中和",
   "conditions": "水酸化ナトリウム水溶液で中和する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "Chemistry Steps Reactions of Phenols（2026-11-17 確認）"
   ],
   "substrates": [
    "benzenesulfonic-acid"
   ],
   "products": [
    "sodium-benzenesulfonate"
   ]
  },
  "sodium-benzenesulfonate-alkali-fusion": {
   "id": "sodium-benzenesulfonate-alkali-fusion",
   "type": "substitution",
   "typeLabel": "置換",
   "conditions": "水酸化ナトリウムと融解する",
   "note": "正味では +2NaOH → +Na2SO3 + H2O。Na2SO3・水は T のため図に書かない。",
   "tier": "secondary",
   "sources": [
    "Chemistry Steps Reactions of Phenols（2026-11-17 確認）",
    "UMass Amherst Chapter 21（2026-11-17 確認）"
   ],
   "substrates": [
    "sodium-benzenesulfonate"
   ],
   "products": [
    "sodium-phenoxide"
   ]
  },
  "ethyl-acetate-saponification": {
   "id": "ethyl-acetate-saponification",
   "type": "saponification",
   "typeLabel": "けん化",
   "conditions": "水酸化ナトリウム水溶液で加水分解する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "実教出版 Web理科教材（化学） 酢酸エチル（2026-11-17 確認）"
   ],
   "substrates": [
    "ethyl-acetate"
   ],
   "products": [
    "sodium-acetate",
    "ethanol"
   ]
  },
  "ethyne-hydrogen-chloride": {
   "id": "ethyne-hydrogen-chloride",
   "type": "addition",
   "typeLabel": "付加",
   "conditions": "塩化水素を1回付加させる",
   "note": "追加付加の可能性はある。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 9.3（2026-11-17 確認）",
    "香川高等専門学校 紀要 7（2026-11-17 確認）"
   ],
   "substrates": [
    "ethyne"
   ],
   "products": [
    "vinyl-chloride"
   ]
  },
  "ethyne-acetic-acid-vinyl-acetate": {
   "id": "ethyne-acetic-acid-vinyl-acetate",
   "type": "addition",
   "typeLabel": "付加",
   "conditions": "教育用の歴史的経路（触媒・温度の詳細は未確認）",
   "note": "触媒・温度の詳細は創作しない。",
   "tier": "secondary",
   "sources": [
    "大学入試センター 化学 問4b（2026-11-17 確認）",
    "香川高等専門学校 紀要 7（2026-11-17 確認）"
   ],
   "substrates": [
    "ethyne",
    "acetic-acid"
   ],
   "products": [
    "vinyl-acetate"
   ]
  },
  "ethene-wacker-oxidation": {
   "id": "ethene-wacker-oxidation",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "触媒酸化（Wacker 酸化）",
   "note": "触媒の具体組成は断定しない。",
   "tier": "secondary",
   "sources": [
    "実教出版 Web理科教材（化学） アセトアルデヒド（2026-11-17 確認）"
   ],
   "substrates": [
    "ethene"
   ],
   "products": [
    "ethanal"
   ]
  },
  "nylon66-acid-chloride-condensation": {
   "id": "nylon66-acid-chloride-condensation",
   "type": "condensation-polymerization",
   "typeLabel": "縮重合",
   "conditions": "二酸塩化物とジアミンの重縮合",
   "note": "末端・塩は省略。",
   "tier": "secondary",
   "sources": [
    "市立札幌山の手支援学校 該当欄（2026-11-17 確認）"
   ],
   "substrates": [
    "adipoyl-chloride",
    "hexamethylenediamine"
   ],
   "products": [
    "nylon66"
   ]
  },
  "acetic-anhydride-hydrolysis": {
   "id": "acetic-anhydride-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "水と反応させる",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 21.5（2026-11-17 確認）"
   ],
   "substrates": [
    "acetic-anhydride"
   ],
   "products": [
    "acetic-acid"
   ]
  },
  "maleic-anhydride-hydrolysis": {
   "id": "maleic-anhydride-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "水と反応させる",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 21.5（2026-11-17 確認）"
   ],
   "substrates": [
    "maleic-anhydride"
   ],
   "products": [
    "maleic-acid"
   ]
  },
  "phthalic-anhydride-hydrolysis": {
   "id": "phthalic-anhydride-hydrolysis",
   "type": "hydrolysis",
   "typeLabel": "加水分解",
   "conditions": "水と反応させる",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 21.5（2026-11-17 確認）"
   ],
   "substrates": [
    "phthalic-anhydride"
   ],
   "products": [
    "phthalic-acid"
   ]
  },
  "phenol-acetylation": {
   "id": "phenol-acetylation",
   "type": "acetylation",
   "typeLabel": "アセチル化",
   "conditions": "無水酢酸でアセチル化する",
   "note": "",
   "tier": "secondary",
   "sources": [
    "Chemguide Other reactions of phenol（2026-11-17 確認）"
   ],
   "substrates": [
    "phenol"
   ],
   "products": [
    "phenyl-acetate"
   ]
  },
  "acetone-iodoform": {
   "id": "acetone-iodoform",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "ヨウ素と水酸化ナトリウムを加える",
   "note": "α位のヨウ素化ののち開裂する。",
   "tier": "secondary",
   "sources": [
    "Chemguide Iodoform reaction (carbonyls)（2026-11-17 確認）"
   ],
   "substrates": [
    "acetone"
   ],
   "products": [
    "iodoform"
   ]
  },
  "propan-2-ol-iodoform": {
   "id": "propan-2-ol-iodoform",
   "type": "oxidation",
   "typeLabel": "酸化",
   "conditions": "ヨウ素と水酸化ナトリウムを加える",
   "note": "酸化でアセトンになったのちヨードホルム反応する。",
   "tier": "secondary",
   "sources": [
    "Chemguide Iodoform reaction (alcohols)（2026-11-17 確認）",
    "Chemguide Iodoform reaction (carbonyls)（2026-11-17 確認）"
   ],
   "substrates": [
    "propan-2-ol"
   ],
   "products": [
    "iodoform"
   ]
  },
  "aniline-hydrochloride-basification": {
   "id": "aniline-hydrochloride-basification",
   "type": "neutralization",
   "typeLabel": "中和",
   "conditions": "水酸化ナトリウム水溶液を加える",
   "note": "",
   "tier": "secondary",
   "sources": [
    "Chemguide Amines（2026-11-17 確認）"
   ],
   "substrates": [
    "aniline-hydrochloride"
   ],
   "products": [
    "aniline"
   ]
  },
  "sodium-benzoate-acidification": {
   "id": "sodium-benzoate-acidification",
   "type": "neutralization",
   "typeLabel": "中和",
   "conditions": "塩酸を加える",
   "note": "",
   "tier": "secondary",
   "sources": [
    "実教出版 Web理科教材（化学） 安息香酸（2026-11-17 確認）"
   ],
   "substrates": [
    "sodium-benzoate"
   ],
   "products": [
    "benzoic-acid"
   ]
  },
  "ethyne-bromine-addition": {
   "id": "ethyne-bromine-addition",
   "type": "addition",
   "typeLabel": "付加",
   "conditions": "臭素を1回付加させる",
   "note": "E/Z 単一を保証しない。",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 9.3（2026-11-17 確認）"
   ],
   "substrates": [
    "ethyne"
   ],
   "products": [
    "1,2-dibromoethene"
   ]
  },
  "dibromoethene-bromine-addition": {
   "id": "dibromoethene-bromine-addition",
   "type": "addition",
   "typeLabel": "付加",
   "conditions": "臭素をさらに付加させる",
   "note": "",
   "tier": "secondary",
   "sources": [
    "OpenStax Organic Chemistry (McMurry) 9.3（2026-11-17 確認）"
   ],
   "substrates": [
    "1,2-dibromoethene"
   ],
   "products": [
    "1,1,2,2-tetrabromoethane"
   ]
  }
 }
};
});
