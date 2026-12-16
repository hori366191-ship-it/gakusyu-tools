/*!
 * site/app12/science-data.js — 中学理科3教材（完全オリジナル）
 *
 * 既存市販教材の数値・回路配置・点ラベル・問題文・表構成は一切流用せず、
 * すべてゼロから教育的に設計したオリジナルデータである。
 * 電気回路・オームの法則の全数値は作成時に Node.js で検算済み。
 * materials.js / history-data.js 等と同様に app.js が教材一覧へ合成する想定で、
 * window.GakusyuPrintExtraMaterials へ push する（未読み込みでも既存教材に影響なし）。
 */
(function (root) {
  'use strict';
  if (!root) return;
  var list = root.GakusyuPrintExtraMaterials = root.GakusyuPrintExtraMaterials || [];
  function pushUnique(mat) {
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].id === mat.id) return;
    }
    list.push(mat);
  }

  /* ============================================================
   * 教材1: 電気回路とオームの法則（A4縦・全6ページ）
   * 中学物理の標準作図記法（水平電源・水平並列・導線脇の小矢印・
   * 破線引き出し両矢印・点記号/斜体変数記号対応）で全26回路を設計・検算済み:
   *  ①電流（8問・電球数2→2→2→2→3→3→4→4）
   *     (1)直列0.6 (2)直列1.5 (3)並列0.5+0.8=1.3 (4)並列1.1-0.4=0.7
   *     (5)0.7+0.5=1.2 (6)0.4+0.8=1.2 (7)左0.6+0.9=右1.0+0.5=1.5
   *     (8)0.3+0.6+0.5=1.4, 中+下合流V=1.1
   *  ②電圧（8問）
   *     (1)6-2=4 (2)3.5+4.5=8 (3)並列各6 (4)並列各4.5
   *     (5)12-3-4=5, 3+5=8, 5+4=9 (6)並列各9 (7)12-4=8
   *     (8)並列3.5, 直列5.5, 電源9, PU間3.5, PV間9
   *  ③オーム基本・直列（基本3問＋V・I・R整理表3問）
   *     (1)9÷15=0.6 (2)300mA=0.3A, 6÷0.3=20 (3)400mA=0.4A, 25×0.4=10
   *     (4)直列2抵抗 12V/10Ω/20Ω → 0.4A, V=4/8, R=30Ω
   *     (5)直列2抵抗 15V/9V/12Ω → 0.5A, R1=18Ω, 全体30Ω
   *     (6)直列3抵抗 0.4A/5Ω/6V/15Ω → V=2/6/6, 電源14V, 35Ω
   *  ④オーム並列・混合（V・I・R整理表4問）
   *     (1)並列2抵抗 12V/20Ω/30Ω → 0.6+0.4=1.0A, 合成12Ω
   *     (2)並列2抵抗 全体1.5A/枝0.9A/15Ω → V=9V, R2=10Ω, 合成6Ω
   *     (3)左2並列＋右直列 12Ω/6Ω/4Ω → V=6/6/6, I=1.5A, 全体12V/8Ω
   *     (4)左直列＋右2並列 20V/4Ω/10Ω/15Ω → I=2.0A, V1=8V, 並列12V, 全体10Ω
   *  解答1: ①電流・②電圧（Page2(8)は新回路へ更新）
   *  解答2: ③基本3問は式＋答え、③(4)〜(6)・④(1)〜(4)はミニ整理表＋メモ
   * ============================================================ */
  var ELECTRIC_CIRCUIT = {
    id: "electric-circuit",
    slug: "electric-circuit",
    title: "電気回路とオームの法則",
    subject: "science",
    duplex: true,
    pages: [
      {
        id: "circuit-current",
        kind: "circuit-worksheet",
        caption: "① 電流の大きさ",
        lead: "下の各回路で、指定された各点を流れる電流の大きさを求めましょう。",
        columns: 2,
        problems: [
          {
            no: "(1)",
            circuit: {
              viewBox: [204, 106],
              wires: [
                [22, 24, 182, 24],
                [22, 24, 22, 82],
                [182, 24, 182, 82],
                [22, 82, 182, 82]
              ],
              components: [
                { type: "battery", x: 102, y: 24, polarity: "left-plus" },
                { type: "bulb", x: 68, y: 82, r: 10 },
                { type: "bulb", x: 136, y: 82, r: 10 }
              ],
              blanks: [
                { label: "P", sep: "…", unit: "A" },
                { label: "Q", sep: "…", unit: "A" },
                { label: "R", sep: "…", unit: "A" },
                { label: "S", sep: "…", unit: "A" }
              ],
              nodes: [
                { x: 38, y: 82, label: "P", labelPos: "top" },
                { x: 102, y: 82, label: "Q", labelPos: "top" },
                { x: 166, y: 82, label: "R", labelPos: "top" },
                { x: 152, y: 24, label: "S", labelPos: "top" }
              ],
              arrows: [
                { x: 56, y: 24, dir: "left", arrowSide: "bottom", label: "0.6 A", labelPos: "top" }
              ]
            }
          },
          {
            no: "(2)",
            circuit: {
              viewBox: [204, 106],
              wires: [
                [22, 24, 182, 24],
                [22, 24, 22, 82],
                [182, 24, 182, 82],
                [22, 82, 182, 82]
              ],
              components: [
                { type: "battery", x: 102, y: 24, polarity: "left-plus" },
                { type: "bulb", x: 64, y: 82, r: 10 },
                { type: "bulb", x: 140, y: 82, r: 10 }
              ],
              blanks: [
                { label: "P", sep: "…", unit: "A" },
                { label: "Q", sep: "…", unit: "A" },
                { label: "R", sep: "…", unit: "A" },
                { label: "S", sep: "…", unit: "A" }
              ],
              nodes: [
                { x: 56, y: 24, label: "P", labelPos: "top" },
                { x: 36, y: 82, label: "Q", labelPos: "top" },
                { x: 168, y: 82, label: "R", labelPos: "top" },
                { x: 152, y: 24, label: "S", labelPos: "top" }
              ],
              arrows: [
                { x: 102, y: 82, dir: "right", arrowSide: "bottom", label: "1.5 A", labelPos: "top" }
              ]
            }
          },
          {
            no: "(3)",
            circuit: {
              viewBox: [216, 120],
              wires: [
                [20, 22, 188, 22],
                [20, 22, 20, 80],
                [20, 80, 44, 80],
                [44, 58, 44, 102],
                [44, 58, 164, 58],
                [44, 102, 164, 102],
                [164, 58, 164, 102],
                [164, 80, 188, 80],
                [188, 22, 188, 80]
              ],
              components: [
                { type: "battery", x: 104, y: 22, polarity: "left-plus" },
                { type: "bulb", x: 104, y: 58, r: 9.5 },
                { type: "bulb", x: 104, y: 102, r: 9.5 }
              ],
              blanks: [
                { label: "P", sep: "…", unit: "A" },
                { label: "Q", sep: "…", unit: "A" },
                { label: "R", sep: "…", unit: "A" },
                { label: "S", sep: "…", unit: "A" },
                { label: "T", sep: "…", unit: "A" }
              ],
              nodes: [
                { x: 58, y: 22, label: "P", labelPos: "top" },
                { x: 140, y: 58, label: "Q", labelPos: "top" },
                { x: 140, y: 102, label: "R", labelPos: "top" },
                { x: 188, y: 50, label: "S", labelPos: "right" },
                { x: 150, y: 22, label: "T", labelPos: "top" }
              ],
              arrows: [
                { x: 68, y: 58, dir: "right", arrowSide: "bottom", label: "0.5 A", labelPos: "top" },
                { x: 68, y: 102, dir: "right", arrowSide: "bottom", label: "0.8 A", labelPos: "top" }
              ]
            }
          },
          {
            no: "(4)",
            circuit: {
              viewBox: [216, 120],
              wires: [
                [20, 22, 188, 22],
                [20, 22, 20, 80],
                [20, 80, 44, 80],
                [44, 58, 44, 102],
                [44, 58, 164, 58],
                [44, 102, 164, 102],
                [164, 58, 164, 102],
                [164, 80, 188, 80],
                [188, 22, 188, 80]
              ],
              components: [
                { type: "battery", x: 104, y: 22, polarity: "left-plus" },
                { type: "bulb", x: 104, y: 58, r: 9.5 },
                { type: "bulb", x: 104, y: 102, r: 9.5 }
              ],
              blanks: [
                { label: "P", sep: "…", unit: "A" },
                { label: "Q", sep: "…", unit: "A" },
                { label: "R", sep: "…", unit: "A" },
                { label: "S", sep: "…", unit: "A" },
                { label: "T", sep: "…", unit: "A" }
              ],
              nodes: [
                { x: 58, y: 22, label: "P", labelPos: "top" },
                { x: 68, y: 58, label: "Q", labelPos: "top" },
                { x: 140, y: 58, label: "R", labelPos: "top" },
                { x: 68, y: 102, label: "S", labelPos: "top" },
                { x: 188, y: 50, label: "T", labelPos: "right" }
              ],
              arrows: [
                { x: 150, y: 22, dir: "left", arrowSide: "bottom", label: "1.1 A", labelPos: "top" },
                { x: 140, y: 102, dir: "right", arrowSide: "bottom", label: "0.4 A", labelPos: "top" }
              ]
            }
          },
          {
            no: "(5)",
            layout: "stack",
            blankCols: 3,
            circuit: {
              viewBox: [242, 122],
              wires: [
                [24, 22, 212, 22],
                [24, 22, 24, 82],
                [24, 82, 114, 82],
                [114, 60, 114, 104],
                [114, 60, 212, 60],
                [114, 104, 212, 104],
                [212, 22, 212, 104]
              ],
              components: [
                { type: "battery", x: 118, y: 22, polarity: "left-plus" },
                { type: "bulb", x: 68, y: 82, r: 10 },
                { type: "bulb", x: 166, y: 60, r: 10 },
                { type: "bulb", x: 166, y: 104, r: 10 }
              ],
              blanks: [
                { label: "P", sep: "…", unit: "A" },
                { label: "Q", sep: "…", unit: "A" },
                { label: "R", sep: "…", unit: "A" },
                { label: "S", sep: "…", unit: "A" },
                { label: "T", sep: "…", unit: "A" },
                { label: "U", sep: "…", unit: "A" },
                { label: "V", sep: "…", unit: "A" }
              ],
              nodes: [
                { x: 68, y: 22, label: "P", labelPos: "top" },
                { x: 40, y: 82, label: "Q", labelPos: "top" },
                { x: 98, y: 82, label: "R", labelPos: "top" },
                { x: 194, y: 60, label: "S", labelPos: "top" },
                { x: 136, y: 104, label: "T", labelPos: "top" },
                { x: 194, y: 104, label: "U", labelPos: "top" },
                { x: 212, y: 42, label: "V", labelPos: "right" }
              ],
              arrows: [
                { x: 168, y: 22, dir: "left", arrowSide: "bottom", label: "1.2 A", labelPos: "top" },
                { x: 136, y: 60, dir: "right", arrowSide: "bottom", label: "0.7 A", labelPos: "top" }
              ]
            }
          },
          {
            no: "(6)",
            layout: "stack",
            blankCols: 3,
            circuit: {
              viewBox: [242, 122],
              wires: [
                [24, 22, 212, 22],
                [24, 22, 24, 102],
                [212, 22, 212, 102],
                [24, 62, 212, 62],
                [24, 102, 212, 102]
              ],
              components: [
                { type: "battery", x: 118, y: 22, polarity: "left-plus" },
                { type: "bulb", x: 78, y: 62, r: 10 },
                { type: "bulb", x: 158, y: 62, r: 10 },
                { type: "bulb", x: 118, y: 102, r: 10 }
              ],
              blanks: [
                { label: "P", sep: "…", unit: "A" },
                { label: "Q", sep: "…", unit: "A" },
                { label: "R", sep: "…", unit: "A" },
                { label: "S", sep: "…", unit: "A" },
                { label: "T", sep: "…", unit: "A" },
                { label: "U", sep: "…", unit: "A" }
              ],
              nodes: [
                { x: 66, y: 22, label: "P", labelPos: "top" },
                { x: 46, y: 62, label: "Q", labelPos: "top" },
                { x: 190, y: 62, label: "R", labelPos: "top" },
                { x: 170, y: 102, label: "S", labelPos: "top" },
                { x: 212, y: 42, label: "T", labelPos: "right" },
                { x: 170, y: 22, label: "U", labelPos: "top" }
              ],
              arrows: [
                { x: 118, y: 62, dir: "right", arrowSide: "bottom", label: "0.4 A", labelPos: "top" },
                { x: 66, y: 102, dir: "right", arrowSide: "bottom", label: "0.8 A", labelPos: "top" }
              ]
            }
          },
          {
            no: "(7)",
            layout: "stack",
            blankCols: 3,
            circuit: {
              viewBox: [256, 124],
              wires: [
                [18, 22, 238, 22],
                [18, 22, 18, 82],
                [18, 82, 36, 82],
                [36, 60, 36, 104],
                [36, 60, 114, 60],
                [36, 104, 114, 104],
                [114, 60, 114, 104],
                [114, 82, 142, 82],
                [142, 60, 142, 104],
                [142, 60, 220, 60],
                [142, 104, 220, 104],
                [220, 60, 220, 104],
                [220, 82, 238, 82],
                [238, 22, 238, 82]
              ],
              components: [
                { type: "battery", x: 128, y: 22, polarity: "left-plus" },
                { type: "bulb", x: 75, y: 60, r: 9.5 },
                { type: "bulb", x: 75, y: 104, r: 9.5 },
                { type: "bulb", x: 181, y: 60, r: 9.5 },
                { type: "bulb", x: 181, y: 104, r: 9.5 }
              ],
              blanks: [
                { label: "P", sep: "…", unit: "A" },
                { label: "Q", sep: "…", unit: "A" },
                { label: "R", sep: "…", unit: "A" },
                { label: "S", sep: "…", unit: "A" },
                { label: "T", sep: "…", unit: "A" },
                { label: "U", sep: "…", unit: "A" },
                { label: "V", sep: "…", unit: "A" },
                { label: "W", sep: "…", unit: "A" }
              ],
              nodes: [
                { x: 98, y: 60, label: "P", labelPos: "top" },
                { x: 52, y: 104, label: "Q", labelPos: "top" },
                { x: 98, y: 104, label: "R", labelPos: "top" },
                { x: 128, y: 82, label: "S", labelPos: "top" },
                { x: 158, y: 60, label: "T", labelPos: "top" },
                { x: 204, y: 60, label: "U", labelPos: "top" },
                { x: 204, y: 104, label: "V", labelPos: "top" },
                { x: 188, y: 22, label: "W", labelPos: "top" }
              ],
              arrows: [
                { x: 68, y: 22, dir: "left", arrowSide: "bottom", label: "1.5 A", labelPos: "top" },
                { x: 52, y: 60, dir: "right", arrowSide: "bottom", label: "0.6 A", labelPos: "top" },
                { x: 158, y: 104, dir: "right", arrowSide: "bottom", label: "0.5 A", labelPos: "top" }
              ]
            }
          },
          {
            no: "(8)",
            layout: "stack",
            blankCols: 3,
            circuit: {
              viewBox: [248, 134],
              wires: [
                [20, 20, 212, 20],
                [20, 20, 20, 86],
                [20, 86, 104, 86],
                [104, 52, 104, 120],
                [104, 52, 212, 52],
                [104, 86, 212, 86],
                [104, 120, 212, 120],
                [212, 20, 212, 120]
              ],
              components: [
                { type: "battery", x: 116, y: 20, polarity: "left-plus" },
                { type: "bulb", x: 62, y: 86, r: 9.5 },
                { type: "bulb", x: 162, y: 52, r: 9.5 },
                { type: "bulb", x: 162, y: 86, r: 9.5 },
                { type: "bulb", x: 162, y: 120, r: 9.5 }
              ],
              blanks: [
                { label: "P", sep: "…", unit: "A" },
                { label: "Q", sep: "…", unit: "A" },
                { label: "R", sep: "…", unit: "A" },
                { label: "S", sep: "…", unit: "A" },
                { label: "T", sep: "…", unit: "A" },
                { label: "U", sep: "…", unit: "A" },
                { label: "V", sep: "…", unit: "A" },
                { label: "W", sep: "…", unit: "A" },
                { label: "X", sep: "…", unit: "A" }
              ],
              nodes: [
                { x: 36, y: 86, label: "P", labelPos: "top" },
                { x: 88, y: 86, label: "Q", labelPos: "top" },
                { x: 192, y: 52, label: "R", labelPos: "top" },
                { x: 192, y: 86, label: "S", labelPos: "top" },
                { x: 126, y: 120, label: "T", labelPos: "top" },
                { x: 192, y: 120, label: "U", labelPos: "top" },
                { x: 212, y: 69, label: "V", labelPos: "right" },
                { x: 212, y: 36, label: "W", labelPos: "right" },
                { x: 170, y: 20, label: "X", labelPos: "top" }
              ],
              arrows: [
                { x: 66, y: 20, dir: "left", arrowSide: "bottom", label: "1.4 A", labelPos: "top" },
                { x: 126, y: 52, dir: "right", arrowSide: "bottom", label: "0.3 A", labelPos: "top" },
                { x: 126, y: 86, dir: "right", arrowSide: "bottom", label: "0.6 A", labelPos: "top" }
              ]
            }
          }
        ]
      },
      {
        id: "circuit-voltage",
        kind: "circuit-worksheet",
        caption: "② 電圧の大きさ",
        lead: "下の各回路で、指定された区間や電源の電圧の大きさを求めましょう。",
        columns: 2,
        problems: [
          {
            no: "(1)",
            circuit: {
              viewBox: [200, 114],
              wires: [
                [22, 24, 178, 24],
                [22, 24, 22, 76],
                [178, 24, 178, 76],
                [22, 76, 178, 76]
              ],
              components: [
                { type: "battery", x: 100, y: 24, polarity: "left-plus", label: "6 V", labelPos: "top" },
                { type: "bulb", x: 66, y: 76, r: 10 },
                { type: "bulb", x: 134, y: 76, r: 10 }
              ],
              blanks: [
                { label: "QR間", sep: "…", unit: "V" },
                { label: "PR間", sep: "…", unit: "V" }
              ],
              nodes: [
                { x: 36, y: 76, label: "P", labelPos: "top" },
                { x: 100, y: 76, label: "Q", labelPos: "top" },
                { x: 164, y: 76, label: "R", labelPos: "top" }
              ],
              arrows: [],
              spans: [
                { x1: 36, y1: 76, x2: 100, y2: 76, side: "bottom", dist: 18, label: "2 V" }
              ]
            }
          },
          {
            no: "(2)",
            circuit: {
              viewBox: [200, 114],
              wires: [
                [22, 24, 178, 24],
                [22, 24, 22, 76],
                [178, 24, 178, 76],
                [22, 76, 178, 76]
              ],
              components: [
                {
                  type: "battery",
                  x: 100,
                  y: 24,
                  polarity: "left-plus",
                  label: "電源",
                  labelPos: "top",
                  isVar: false
                },
                { type: "bulb", x: 66, y: 76, r: 10 },
                { type: "bulb", x: 134, y: 76, r: 10 }
              ],
              blanks: [
                { label: "電源", sep: "…", unit: "V" },
                { label: "PR間", sep: "…", unit: "V" }
              ],
              nodes: [
                { x: 36, y: 76, label: "P", labelPos: "top" },
                { x: 100, y: 76, label: "Q", labelPos: "top" },
                { x: 164, y: 76, label: "R", labelPos: "top" }
              ],
              arrows: [],
              spans: [
                { x1: 36, y1: 76, x2: 100, y2: 76, side: "bottom", dist: 18, label: "3.5 V" },
                { x1: 100, y1: 76, x2: 164, y2: 76, side: "bottom", dist: 18, label: "4.5 V" }
              ]
            }
          },
          {
            no: "(3)",
            circuit: {
              viewBox: [204, 120],
              wires: [
                [22, 24, 182, 24],
                [22, 24, 22, 82],
                [22, 82, 54, 82],
                [54, 60, 54, 104],
                [54, 60, 150, 60],
                [54, 104, 150, 104],
                [150, 60, 150, 104],
                [150, 82, 182, 82],
                [182, 24, 182, 82]
              ],
              components: [
                { type: "battery", x: 102, y: 24, polarity: "left-plus", label: "6 V", labelPos: "top" },
                { type: "bulb", x: 102, y: 60, r: 9.5 },
                { type: "bulb", x: 102, y: 104, r: 9.5 }
              ],
              blanks: [
                { label: "QR間", sep: "…", unit: "V" },
                { label: "ST間", sep: "…", unit: "V" },
                { label: "PU間", sep: "…", unit: "V" }
              ],
              nodes: [
                { x: 38, y: 82, label: "P", labelPos: "top" },
                { x: 72, y: 60, label: "Q", labelPos: "top" },
                { x: 132, y: 60, label: "R", labelPos: "top" },
                { x: 72, y: 104, label: "S", labelPos: "top" },
                { x: 132, y: 104, label: "T", labelPos: "top" },
                { x: 166, y: 82, label: "U", labelPos: "top" }
              ],
              arrows: [],
              spans: []
            }
          },
          {
            no: "(4)",
            circuit: {
              viewBox: [204, 134, 0, -4],
              wires: [
                [22, 22, 182, 22],
                [22, 22, 22, 80],
                [22, 80, 54, 80],
                [54, 58, 54, 102],
                [54, 58, 150, 58],
                [54, 102, 150, 102],
                [150, 58, 150, 102],
                [150, 80, 182, 80],
                [182, 22, 182, 80]
              ],
              components: [
                {
                  type: "battery",
                  x: 102,
                  y: 22,
                  polarity: "left-plus",
                  label: "電源",
                  labelPos: "top",
                  isVar: false
                },
                { type: "bulb", x: 102, y: 58, r: 9.5 },
                { type: "bulb", x: 102, y: 102, r: 9.5 }
              ],
              blanks: [
                { label: "電源", sep: "…", unit: "V" },
                { label: "QR間", sep: "…", unit: "V" },
                { label: "PU間", sep: "…", unit: "V" }
              ],
              nodes: [
                { x: 38, y: 80, label: "P", labelPos: "top" },
                { x: 72, y: 58, label: "Q", labelPos: "top" },
                { x: 132, y: 58, label: "R", labelPos: "top" },
                { x: 72, y: 102, label: "S", labelPos: "top" },
                { x: 132, y: 102, label: "T", labelPos: "top" },
                { x: 166, y: 80, label: "U", labelPos: "top" }
              ],
              arrows: [],
              spans: [
                { x1: 72, y1: 102, x2: 132, y2: 102, side: "bottom", dist: 18, label: "4.5 V" }
              ]
            }
          },
          {
            no: "(5)",
            circuit: {
              viewBox: [216, 114],
              wires: [
                [16, 24, 200, 24],
                [16, 24, 16, 76],
                [200, 24, 200, 76],
                [16, 76, 200, 76]
              ],
              components: [
                { type: "battery", x: 108, y: 24, polarity: "left-plus", label: "12 V", labelPos: "top" },
                { type: "bulb", x: 52, y: 76, r: 9.5 },
                { type: "bulb", x: 108, y: 76, r: 9.5 },
                { type: "bulb", x: 164, y: 76, r: 9.5 }
              ],
              blanks: [
                { label: "QR間", sep: "…", unit: "V" },
                { label: "PR間", sep: "…", unit: "V" },
                { label: "QS間", sep: "…", unit: "V" },
                { label: "PS間", sep: "…", unit: "V" }
              ],
              nodes: [
                { x: 26, y: 76, label: "P", labelPos: "top" },
                { x: 80, y: 76, label: "Q", labelPos: "top" },
                { x: 136, y: 76, label: "R", labelPos: "top" },
                { x: 190, y: 76, label: "S", labelPos: "top" }
              ],
              arrows: [],
              spans: [
                { x1: 26, y1: 76, x2: 80, y2: 76, side: "bottom", dist: 18, label: "3 V" },
                { x1: 136, y1: 76, x2: 190, y2: 76, side: "bottom", dist: 18, label: "4 V" }
              ]
            }
          },
          {
            no: "(6)",
            circuit: {
              viewBox: [204, 139, 0, -5],
              wires: [
                [22, 22, 182, 22],
                [22, 22, 22, 86],
                [22, 86, 54, 86],
                [54, 54, 54, 118],
                [54, 54, 150, 54],
                [54, 86, 150, 86],
                [54, 118, 150, 118],
                [150, 54, 150, 118],
                [150, 86, 182, 86],
                [182, 22, 182, 86]
              ],
              components: [
                { type: "battery", x: 102, y: 22, polarity: "left-plus", label: "9 V", labelPos: "top" },
                { type: "bulb", x: 102, y: 54, r: 9 },
                { type: "bulb", x: 102, y: 86, r: 9 },
                { type: "bulb", x: 102, y: 118, r: 9 }
              ],
              blanks: [
                { label: "QR間", sep: "…", unit: "V" },
                { label: "ST間", sep: "…", unit: "V" },
                { label: "UV間", sep: "…", unit: "V" },
                { label: "PW間", sep: "…", unit: "V" }
              ],
              nodes: [
                { x: 38, y: 86, label: "P", labelPos: "top" },
                { x: 72, y: 54, label: "Q", labelPos: "top" },
                { x: 132, y: 54, label: "R", labelPos: "top" },
                { x: 72, y: 86, label: "S", labelPos: "top" },
                { x: 132, y: 86, label: "T", labelPos: "top" },
                { x: 72, y: 118, label: "U", labelPos: "top" },
                { x: 132, y: 118, label: "V", labelPos: "top" },
                { x: 166, y: 86, label: "W", labelPos: "top" }
              ],
              arrows: [],
              spans: []
            }
          },
          {
            no: "(7)",
            circuit: {
              viewBox: [224, 129, 0, -5],
              wires: [
                [16, 22, 208, 22],
                [16, 22, 16, 80],
                [16, 80, 102, 80],
                [102, 58, 102, 102],
                [102, 58, 186, 58],
                [102, 102, 186, 102],
                [186, 58, 186, 102],
                [186, 80, 208, 80],
                [208, 22, 208, 80]
              ],
              components: [
                { type: "battery", x: 112, y: 22, polarity: "left-plus", label: "12 V", labelPos: "top" },
                { type: "bulb", x: 58, y: 80, r: 9.5 },
                { type: "bulb", x: 144, y: 58, r: 9.5 },
                { type: "bulb", x: 144, y: 102, r: 9.5 }
              ],
              blanks: [
                { label: "RS間", sep: "…", unit: "V" },
                { label: "TU間", sep: "…", unit: "V" },
                { label: "QV間", sep: "…", unit: "V" },
                { label: "PV間", sep: "…", unit: "V" }
              ],
              nodes: [
                { x: 30, y: 80, label: "P", labelPos: "top" },
                { x: 86, y: 80, label: "Q", labelPos: "top" },
                { x: 118, y: 58, label: "R", labelPos: "top" },
                { x: 170, y: 58, label: "S", labelPos: "top" },
                { x: 118, y: 102, label: "T", labelPos: "top" },
                { x: 170, y: 102, label: "U", labelPos: "top" },
                { x: 197, y: 80, label: "V", labelPos: "top" }
              ],
              arrows: [],
              spans: [
                { x1: 30, y1: 80, x2: 86, y2: 80, side: "bottom", dist: 18, label: "4 V" }
              ]
            }
          },
          {
            no: "(8)",
            circuit: {
              viewBox: [236, 128, 0, -4],
              wires: [
                [16, 22, 220, 22],
                [16, 22, 16, 76],
                [16, 76, 40, 76],
                [40, 52, 40, 100],
                [40, 52, 142, 52],
                [40, 100, 142, 100],
                [142, 52, 142, 100],
                [142, 76, 220, 76],
                [220, 22, 220, 76]
              ],
              components: [
                {
                  type: "battery",
                  x: 118,
                  y: 22,
                  polarity: "left-plus",
                  label: "電源",
                  labelPos: "top",
                  isVar: false
                },
                { type: "bulb", x: 91, y: 52, r: 9 },
                { type: "bulb", x: 91, y: 100, r: 9 },
                { type: "bulb", x: 185, y: 76, r: 9 }
              ],
              nodes: [
                { x: 16, y: 62, label: "P", labelPos: "left" },
                { x: 58, y: 52, label: "Q", labelPos: "top" },
                { x: 124, y: 52, label: "R", labelPos: "top" },
                { x: 58, y: 100, label: "S", labelPos: "top" },
                { x: 124, y: 100, label: "T", labelPos: "top" },
                { x: 158, y: 76, label: "U", labelPos: "top" },
                { x: 212, y: 76, label: "V", labelPos: "top" }
              ],
              spans: [
                { x1: 58, y1: 52, x2: 124, y2: 52, side: "bottom", dist: 17, label: "3.5 V" },
                { x1: 158, y1: 76, x2: 212, y2: 76, side: "bottom", dist: 17, label: "5.5 V" }
              ],
              arrows: [],
              blanks: [
                { label: "ST間", sep: "…", unit: "V" },
                { label: "PU間", sep: "…", unit: "V" },
                { label: "電源", sep: "…", unit: "V" },
                { label: "PV間", sep: "…", unit: "V" }
              ]
            }
          }
        ]
      },
      {
        id: "ohm-basic-series",
        kind: "circuit-worksheet",
        caption: "③ オームの法則（基本・直列）",
        lead: "オームの法則を使って、各回路の空欄（電圧・電流・抵抗）を求めましょう。",
        summary: [
          {
            title: "オームの法則",
            lines: ["V = R × I", "I = V ÷ R", "R = V ÷ I"]
          },
          {
            title: "単位の変換",
            lines: ["1 A = 1000 mA", "例：200 mA = 0.2 A"]
          },
          {
            title: "直列のきまり",
            lines: ["I は同じ", "V_全体 = V_1 + V_2", "R_全体 = R_1 + R_2"]
          }
        ],
        basics: [
          {
            no: "(1)",
            kind: "basic",
            ansLabel: "I",
            ans: "0.6",
            unit: "A",
            expr: "9 ÷ 15 = 0.6",
            expr2: "",
            circuit: {
              viewBox: [150, 100, 0, -4],
              wires: [
                [18, 16, 124, 16],
                [18, 16, 18, 64],
                [18, 64, 124, 64],
                [124, 16, 124, 64]
              ],
              components: [
                { type: "resistor", x: 71, y: 16, w: 34, h: 11, label: "15 Ω", labelPos: "top" },
                {
                  type: "battery",
                  x: 71,
                  y: 64,
                  polarity: "left-plus",
                  label: "9 V",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              arrows: [
                { x: 124, y: 40, dir: "down", arrowSide: "right", label: "I", labelPos: "right" }
              ]
            }
          },
          {
            no: "(2)",
            kind: "basic",
            ansLabel: "R",
            ans: "20",
            unit: "Ω",
            expr: "300 mA = 0.3 A",
            expr2: "6 ÷ 0.3 = 20",
            circuit: {
              viewBox: [164, 100, 0, -4],
              wires: [
                [52, 16, 158, 16],
                [52, 16, 52, 64],
                [52, 64, 158, 64],
                [158, 16, 158, 64]
              ],
              components: [
                { type: "resistor", x: 105, y: 16, w: 34, h: 11, label: "R", labelPos: "top" },
                {
                  type: "battery",
                  x: 105,
                  y: 64,
                  polarity: "left-plus",
                  label: "6 V",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              arrows: [
                { x: 52, y: 40, dir: "up", arrowSide: "left", label: "300 mA", labelPos: "left" }
              ]
            }
          },
          {
            no: "(3)",
            kind: "basic",
            ansLabel: "V",
            ans: "10",
            unit: "V",
            expr: "400 mA = 0.4 A",
            expr2: "25 × 0.4 = 10",
            circuit: {
              viewBox: [156, 102, 0, -4],
              wires: [
                [24, 16, 130, 16],
                [24, 16, 24, 64],
                [24, 64, 130, 64],
                [130, 16, 130, 64]
              ],
              components: [
                { type: "resistor", x: 77, y: 16, w: 34, h: 11, label: "25 Ω", labelPos: "top" },
                { type: "battery", x: 77, y: 64, polarity: "left-plus", label: "V", labelPos: "bottom" }
              ],
              arrows: [
                { x: 104, y: 64, dir: "left", arrowSide: "bottom", label: "400 mA", labelPos: "top" }
              ]
            }
          }
        ],
        problems: [
          {
            no: "(4)",
            circuit: {
              viewBox: [240, 122, 0, -6],
              wires: [
                [20, 24, 220, 24],
                [20, 24, 20, 88],
                [220, 24, 220, 88],
                [20, 88, 220, 88]
              ],
              components: [
                { type: "resistor", x: 80, y: 24, w: 34, h: 11 },
                { type: "resistor", x: 160, y: 24, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 120,
                  y: 88,
                  polarity: "left-plus",
                  label: "12 V",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              texts: [
                { x: 80, y: 14, text: "R_1", cls: "lp-svg-label" },
                { x: 80, y: 40, text: "10 Ω", isVar: false, cls: "lp-svg-label" },
                { x: 160, y: 14, text: "R_2", cls: "lp-svg-label" },
                { x: 160, y: 40, text: "20 Ω", isVar: false, cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { R: "10" },
                answer: { V: "4", I: "0.4", R: "10" }
              },
              {
                label: "R_2",
                given: { R: "20" },
                answer: { V: "8", I: "0.4", R: "20" }
              },
              {
                label: "全体",
                given: { V: "12" },
                answer: { V: "12", I: "0.4", R: "30" }
              }
            ],
            memo: "直列は I 共通。R_全体＝30 Ω → I＝12÷30＝0.4 A、V_1＝4 V、V_2＝8 V"
          },
          {
            no: "(5)",
            circuit: {
              viewBox: [240, 122, 0, -6],
              wires: [
                [20, 24, 220, 24],
                [20, 24, 20, 88],
                [220, 24, 220, 88],
                [20, 88, 220, 88]
              ],
              components: [
                { type: "resistor", x: 80, y: 24, w: 34, h: 11 },
                { type: "resistor", x: 160, y: 24, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 120,
                  y: 88,
                  polarity: "left-plus",
                  label: "15 V",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              spans: [
                { x1: 63, y1: 24, x2: 97, y2: 24, side: "bottom", dist: 18, label: "9 V" }
              ],
              texts: [
                { x: 80, y: 14, text: "R_1", cls: "lp-svg-label" },
                { x: 160, y: 14, text: "R_2", cls: "lp-svg-label" },
                { x: 160, y: 40, text: "12 Ω", isVar: false, cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { V: "9" },
                answer: { V: "9", I: "0.5", R: "18" }
              },
              {
                label: "R_2",
                given: { R: "12" },
                answer: { V: "6", I: "0.5", R: "12" }
              },
              {
                label: "全体",
                given: { V: "15" },
                answer: { V: "15", I: "0.5", R: "30" }
              }
            ],
            memo: "V_2＝15－9＝6 V → I＝6÷12＝0.5 A、R_1＝9÷0.5＝18 Ω、R_全体＝30 Ω"
          },
          {
            no: "(6)",
            circuit: {
              viewBox: [240, 122, 0, -6],
              wires: [
                [20, 24, 220, 24],
                [20, 24, 20, 88],
                [220, 24, 220, 88],
                [20, 88, 220, 88]
              ],
              components: [
                { type: "resistor", x: 62, y: 24, w: 34, h: 11 },
                { type: "resistor", x: 120, y: 24, w: 34, h: 11 },
                { type: "resistor", x: 178, y: 24, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 120,
                  y: 88,
                  polarity: "left-plus",
                  label: "電源",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              arrows: [
                { x: 190, y: 88, dir: "left", arrowSide: "bottom", label: "0.4 A", labelPos: "bottom" }
              ],
              spans: [
                { x1: 103, y1: 24, x2: 137, y2: 24, side: "bottom", dist: 18, label: "6 V" }
              ],
              texts: [
                { x: 62, y: 14, text: "R_1", cls: "lp-svg-label" },
                { x: 62, y: 40, text: "5 Ω", isVar: false, cls: "lp-svg-label" },
                { x: 120, y: 14, text: "R_2", cls: "lp-svg-label" },
                { x: 178, y: 14, text: "R_3", cls: "lp-svg-label" },
                { x: 178, y: 40, text: "15 Ω", isVar: false, cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { R: "5" },
                answer: { V: "2", I: "0.4", R: "5" }
              },
              {
                label: "R_2",
                given: { V: "6" },
                answer: { V: "6", I: "0.4", R: "15" }
              },
              {
                label: "R_3",
                given: { R: "15" },
                answer: { V: "6", I: "0.4", R: "15" }
              },
              {
                label: "全体",
                given: { I: "0.4" },
                answer: { V: "14", I: "0.4", R: "35" }
              }
            ],
            memo: "I＝0.4 A 共通。R_2＝6÷0.4＝15 Ω、V_1＝5×0.4＝2 V、V_3＝15×0.4＝6 V、電源 V＝14 V"
          }
        ]
      },
      {
        id: "ohm-parallel-mix",
        kind: "circuit-worksheet",
        caption: "④ オームの法則（並列・混合）",
        lead: "回路図の数値を手がかりに、V・I・R 整理表の空欄をすべて埋めましょう。",
        summary: [
          {
            title: "並列のきまり",
            lines: ["V は同じ", "I_全体 = I_1 + I_2", "1 / R_全体 = 1 / R_1 + 1 / R_2"]
          },
          {
            title: "表を埋めるコツ",
            lines: ["①同じ行に2つ揃ったらオームの法則", "②同じ列は直列・並列のきまりで埋める"]
          }
        ],
        problems: [
          {
            no: "(1)",
            circuit: {
              viewBox: [240, 128, 0, 4],
              wires: [
                [20, 56, 48, 56],
                [192, 56, 220, 56],
                [20, 56, 20, 101],
                [220, 56, 220, 101],
                [20, 101, 220, 101],
                [48, 32, 48, 76],
                [48, 32, 192, 32],
                [48, 76, 192, 76],
                [192, 32, 192, 76]
              ],
              components: [
                { type: "resistor", x: 120, y: 32, w: 34, h: 11 },
                { type: "resistor", x: 120, y: 76, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 120,
                  y: 101,
                  polarity: "left-plus",
                  label: "12 V",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              texts: [
                { x: 120, y: 22, text: "R_1 = 20 Ω", cls: "lp-svg-label" },
                { x: 120, y: 66, text: "R_2 = 30 Ω", cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { R: "20" },
                answer: { V: "12", I: "0.6", R: "20" }
              },
              {
                label: "R_2",
                given: { R: "30" },
                answer: { V: "12", I: "0.4", R: "30" }
              },
              {
                label: "全体",
                given: { V: "12" },
                answer: { V: "12", I: "1.0", R: "12" }
              }
            ],
            memo: "並列は V＝12 V。I_1＝12÷20＝0.6 A、I_2＝12÷30＝0.4 A → I_全体＝1.0 A、R_全体＝12 Ω"
          },
          {
            no: "(2)",
            circuit: {
              viewBox: [240, 128, 0, 4],
              wires: [
                [20, 56, 48, 56],
                [192, 56, 220, 56],
                [20, 56, 20, 101],
                [220, 56, 220, 101],
                [20, 101, 220, 101],
                [48, 32, 48, 76],
                [48, 32, 192, 32],
                [48, 76, 192, 76],
                [192, 32, 192, 76]
              ],
              components: [
                { type: "resistor", x: 120, y: 32, w: 34, h: 11 },
                { type: "resistor", x: 120, y: 76, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 120,
                  y: 101,
                  polarity: "left-plus",
                  label: "電源",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              arrows: [
                { x: 66, y: 101, dir: "left", arrowSide: "bottom", label: "1.5 A", labelPos: "bottom" },
                { x: 80, y: 76, dir: "right", arrowSide: "top", label: "0.9 A", labelPos: "top" }
              ],
              texts: [
                { x: 120, y: 22, text: "R_1 = 15 Ω", cls: "lp-svg-label" },
                { x: 120, y: 66, text: "R_2", cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { R: "15" },
                answer: { V: "9", I: "0.6", R: "15" }
              },
              {
                label: "R_2",
                given: { I: "0.9" },
                answer: { V: "9", I: "0.9", R: "10" }
              },
              {
                label: "全体",
                given: { I: "1.5" },
                answer: { V: "9", I: "1.5", R: "6" }
              }
            ],
            memo: "I_1＝1.5－0.9＝0.6 A → V＝15×0.6＝9 V、R_2＝9÷0.9＝10 Ω、R_全体＝6 Ω"
          },
          {
            no: "(3)",
            circuit: {
              viewBox: [250, 124, 0, 6],
              wires: [
                [18, 58, 18, 101],
                [18, 58, 44, 58],
                [44, 40, 44, 76],
                [44, 40, 164, 40],
                [44, 76, 164, 76],
                [164, 40, 164, 76],
                [164, 58, 187, 58],
                [221, 58, 232, 58],
                [232, 58, 232, 101],
                [18, 101, 232, 101]
              ],
              components: [
                { type: "resistor", x: 112, y: 40, w: 34, h: 11 },
                { type: "resistor", x: 112, y: 76, w: 34, h: 11 },
                { type: "resistor", x: 204, y: 58, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 125,
                  y: 101,
                  polarity: "left-plus",
                  label: "電源",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              arrows: [
                { x: 64, y: 40, dir: "right", arrowSide: "top", label: "0.5 A", labelPos: "top" }
              ],
              texts: [
                { x: 112, y: 29, text: "R_1 = 12 Ω", cls: "lp-svg-label" },
                { x: 112, y: 65, text: "R_2 = 6 Ω", cls: "lp-svg-label" },
                { x: 204, y: 47, text: "R_3 = 4 Ω", cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { R: "12", I: "0.5" },
                answer: { V: "6", I: "0.5", R: "12" }
              },
              {
                label: "R_2",
                given: { R: "6" },
                answer: { V: "6", I: "1.0", R: "6" }
              },
              {
                label: "R_3",
                given: { R: "4" },
                answer: { V: "6", I: "1.5", R: "4" }
              },
              {
                label: "全体",
                given: {},
                answer: { V: "12", I: "1.5", R: "8" }
              }
            ],
            memo: "V_1＝12×0.5＝6 V（並列共通）、I_2＝6÷6＝1.0 A → I_3＝1.5 A、V_3＝1.5×4＝6 V、電源 V＝12 V、R_全体＝8 Ω"
          },
          {
            no: "(4)",
            circuit: {
              viewBox: [250, 124, 0, 6],
              wires: [
                [18, 58, 18, 101],
                [18, 58, 35, 58],
                [69, 58, 86, 58],
                [86, 40, 86, 76],
                [86, 40, 206, 40],
                [86, 76, 206, 76],
                [206, 40, 206, 76],
                [206, 58, 232, 58],
                [232, 58, 232, 101],
                [18, 101, 232, 101]
              ],
              components: [
                { type: "resistor", x: 52, y: 58, w: 34, h: 11 },
                { type: "resistor", x: 146, y: 40, w: 34, h: 11 },
                { type: "resistor", x: 146, y: 76, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 125,
                  y: 101,
                  polarity: "left-plus",
                  label: "20 V",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              texts: [
                { x: 52, y: 47, text: "R_1 = 4 Ω", cls: "lp-svg-label" },
                { x: 146, y: 29, text: "R_2 = 10 Ω", cls: "lp-svg-label" },
                { x: 146, y: 65, text: "R_3 = 15 Ω", cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { R: "4" },
                answer: { V: "8", I: "2.0", R: "4" }
              },
              {
                label: "R_2",
                given: { R: "10" },
                answer: { V: "12", I: "1.2", R: "10" }
              },
              {
                label: "R_3",
                given: { R: "15" },
                answer: { V: "12", I: "0.8", R: "15" }
              },
              {
                label: "全体",
                given: { V: "20" },
                answer: { V: "20", I: "2.0", R: "10" }
              }
            ],
            memo: "10 Ωと15 Ωの並列合成＝6 Ω → R_全体＝4＋6＝10 Ω、I_全体＝20÷10＝2.0 A、V_1＝8 V、並列 V＝12 V、I_2＝1.2 A、I_3＝0.8 A"
          }
        ]
      },
      {
        id: "circuit-ans-1",
        kind: "answer-sheet",
        answer: true,
        caption: "解答（①電流・②電圧）",
        sections: [
          {
            title: "① 電流の大きさ",
            columns: 2,
            items: [
              {
                no: "(1)",
                answers: [
                  { label: "P", value: "0.6 A" },
                  { label: "Q", value: "0.6 A" },
                  { label: "R", value: "0.6 A" },
                  { label: "S", value: "0.6 A" }
                ],
                note: "直列回路ではどの点でも電流の大きさは等しい"
              },
              {
                no: "(2)",
                answers: [
                  { label: "P", value: "1.5 A" },
                  { label: "Q", value: "1.5 A" },
                  { label: "R", value: "1.5 A" },
                  { label: "S", value: "1.5 A" }
                ],
                note: "直列回路ではどの点でも電流の大きさは等しい"
              },
              {
                no: "(3)",
                answers: [
                  { label: "P", value: "1.3 A" },
                  { label: "Q", value: "0.5 A" },
                  { label: "R", value: "0.8 A" },
                  { label: "S", value: "1.3 A" },
                  { label: "T", value: "1.3 A" }
                ],
                note: "並列の主幹＝0.5＋0.8＝1.3 A"
              },
              {
                no: "(4)",
                answers: [
                  { label: "P", value: "1.1 A" },
                  { label: "Q", value: "0.7 A" },
                  { label: "R", value: "0.7 A" },
                  { label: "S", value: "0.4 A" },
                  { label: "T", value: "1.1 A" }
                ],
                note: "上枝＝1.1－0.4＝0.7 A"
              },
              {
                no: "(5)",
                answers: [
                  { label: "P", value: "1.2 A" },
                  { label: "Q", value: "1.2 A" },
                  { label: "R", value: "1.2 A" },
                  { label: "S", value: "0.7 A" },
                  { label: "T", value: "0.5 A" },
                  { label: "U", value: "0.5 A" },
                  { label: "V", value: "1.2 A" }
                ],
                note: "主幹1.2 A＝上枝0.7 A＋下枝0.5 A"
              },
              {
                no: "(6)",
                answers: [
                  { label: "P", value: "1.2 A" },
                  { label: "Q", value: "0.4 A" },
                  { label: "R", value: "0.4 A" },
                  { label: "S", value: "0.8 A" },
                  { label: "T", value: "1.2 A" },
                  { label: "U", value: "1.2 A" }
                ],
                note: "直列の枝は電流が同じ。主幹＝0.4＋0.8＝1.2 A"
              },
              {
                no: "(7)",
                answers: [
                  { label: "P", value: "0.6 A" },
                  { label: "Q", value: "0.9 A" },
                  { label: "R", value: "0.9 A" },
                  { label: "S", value: "1.5 A" },
                  { label: "T", value: "1.0 A" },
                  { label: "U", value: "1.0 A" },
                  { label: "V", value: "0.5 A" },
                  { label: "W", value: "1.5 A" }
                ],
                note: "左並列0.6＋0.9＝中央S 1.5 A＝右並列1.0＋0.5"
              },
              {
                no: "(8)",
                answers: [
                  { label: "P", value: "1.4 A" },
                  { label: "Q", value: "1.4 A" },
                  { label: "R", value: "0.3 A" },
                  { label: "S", value: "0.6 A" },
                  { label: "T", value: "0.5 A" },
                  { label: "U", value: "0.5 A" },
                  { label: "V", value: "1.1 A" },
                  { label: "W", value: "1.4 A" },
                  { label: "X", value: "1.4 A" }
                ],
                note: "下枝＝1.4－0.3－0.6＝0.5 A。合流点V＝0.6＋0.5＝1.1 A"
              }
            ]
          },
          {
            title: "② 電圧の大きさ",
            columns: 2,
            items: [
              {
                no: "(1)",
                answers: [
                  { label: "QR間", value: "4 V" },
                  { label: "PR間", value: "6 V" }
                ],
                note: "6－2＝4 V、直列の合計は電源電圧に等しい"
              },
              {
                no: "(2)",
                answers: [
                  { label: "電源", value: "8 V" },
                  { label: "PR間", value: "8 V" }
                ],
                note: "直列の合計3.5＋4.5＝8 Vが電源電圧に等しい"
              },
              {
                no: "(3)",
                answers: [
                  { label: "QR間", value: "6 V" },
                  { label: "ST間", value: "6 V" },
                  { label: "PU間", value: "6 V" }
                ],
                note: "並列の各枝の電圧は電源電圧に等しい"
              },
              {
                no: "(4)",
                answers: [
                  { label: "電源", value: "4.5 V" },
                  { label: "QR間", value: "4.5 V" },
                  { label: "PU間", value: "4.5 V" }
                ],
                note: "並列では各枝・電源の電圧がすべて等しい"
              },
              {
                no: "(5)",
                answers: [
                  { label: "QR間", value: "5 V" },
                  { label: "PR間", value: "8 V" },
                  { label: "QS間", value: "9 V" },
                  { label: "PS間", value: "12 V" }
                ],
                note: "QR＝12－3－4＝5 V、PR＝3＋5＝8 V、QS＝5＋4＝9 V"
              },
              {
                no: "(6)",
                answers: [
                  { label: "QR間", value: "9 V" },
                  { label: "ST間", value: "9 V" },
                  { label: "UV間", value: "9 V" },
                  { label: "PW間", value: "9 V" }
                ],
                note: "並列の各枝の電圧は電源電圧に等しい"
              },
              {
                no: "(7)",
                answers: [
                  { label: "RS間", value: "8 V" },
                  { label: "TU間", value: "8 V" },
                  { label: "QV間", value: "8 V" },
                  { label: "PV間", value: "12 V" }
                ],
                note: "並列部＝12－4＝8 V（各枝とも8 V）、全体は12 V"
              },
              {
                no: "(8)",
                answers: [
                  { label: "ST間", value: "3.5 V" },
                  { label: "PU間", value: "3.5 V" },
                  { label: "電源", value: "9 V" },
                  { label: "PV間", value: "9 V" }
                ],
                note: "並列部分は等しく3.5 V、電源は3.5＋5.5＝9 V"
              }
            ]
          }
        ]
      },
      {
        id: "circuit-ans-2",
        kind: "answer-sheet",
        answer: true,
        caption: "解答（③④オームの法則）",
        seriesTitle: "③ オームの法則（基本・直列）",
        basic: [
          {
            no: "(1)",
            kind: "basic",
            ansLabel: "I",
            ans: "0.6",
            unit: "A",
            expr: "9 ÷ 15 = 0.6",
            expr2: "",
            circuit: {
              viewBox: [150, 100, 0, -4],
              wires: [
                [18, 16, 124, 16],
                [18, 16, 18, 64],
                [18, 64, 124, 64],
                [124, 16, 124, 64]
              ],
              components: [
                { type: "resistor", x: 71, y: 16, w: 34, h: 11, label: "15 Ω", labelPos: "top" },
                {
                  type: "battery",
                  x: 71,
                  y: 64,
                  polarity: "left-plus",
                  label: "9 V",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              arrows: [
                { x: 124, y: 40, dir: "down", arrowSide: "right", label: "I", labelPos: "right" }
              ]
            }
          },
          {
            no: "(2)",
            kind: "basic",
            ansLabel: "R",
            ans: "20",
            unit: "Ω",
            expr: "300 mA = 0.3 A",
            expr2: "6 ÷ 0.3 = 20",
            circuit: {
              viewBox: [164, 100, 0, -4],
              wires: [
                [52, 16, 158, 16],
                [52, 16, 52, 64],
                [52, 64, 158, 64],
                [158, 16, 158, 64]
              ],
              components: [
                { type: "resistor", x: 105, y: 16, w: 34, h: 11, label: "R", labelPos: "top" },
                {
                  type: "battery",
                  x: 105,
                  y: 64,
                  polarity: "left-plus",
                  label: "6 V",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              arrows: [
                { x: 52, y: 40, dir: "up", arrowSide: "left", label: "300 mA", labelPos: "left" }
              ]
            }
          },
          {
            no: "(3)",
            kind: "basic",
            ansLabel: "V",
            ans: "10",
            unit: "V",
            expr: "400 mA = 0.4 A",
            expr2: "25 × 0.4 = 10",
            circuit: {
              viewBox: [156, 102, 0, -4],
              wires: [
                [24, 16, 130, 16],
                [24, 16, 24, 64],
                [24, 64, 130, 64],
                [130, 16, 130, 64]
              ],
              components: [
                { type: "resistor", x: 77, y: 16, w: 34, h: 11, label: "25 Ω", labelPos: "top" },
                { type: "battery", x: 77, y: 64, polarity: "left-plus", label: "V", labelPos: "bottom" }
              ],
              arrows: [
                { x: 104, y: 64, dir: "left", arrowSide: "bottom", label: "400 mA", labelPos: "top" }
              ]
            }
          }
        ],
        series: [
          {
            no: "(4)",
            circuit: {
              viewBox: [240, 122, 0, -6],
              wires: [
                [20, 24, 220, 24],
                [20, 24, 20, 88],
                [220, 24, 220, 88],
                [20, 88, 220, 88]
              ],
              components: [
                { type: "resistor", x: 80, y: 24, w: 34, h: 11 },
                { type: "resistor", x: 160, y: 24, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 120,
                  y: 88,
                  polarity: "left-plus",
                  label: "12 V",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              texts: [
                { x: 80, y: 14, text: "R_1", cls: "lp-svg-label" },
                { x: 80, y: 40, text: "10 Ω", isVar: false, cls: "lp-svg-label" },
                { x: 160, y: 14, text: "R_2", cls: "lp-svg-label" },
                { x: 160, y: 40, text: "20 Ω", isVar: false, cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { R: "10" },
                answer: { V: "4", I: "0.4", R: "10" }
              },
              {
                label: "R_2",
                given: { R: "20" },
                answer: { V: "8", I: "0.4", R: "20" }
              },
              {
                label: "全体",
                given: { V: "12" },
                answer: { V: "12", I: "0.4", R: "30" }
              }
            ],
            memo: "直列は I 共通。R_全体＝30 Ω → I＝12÷30＝0.4 A、V_1＝4 V、V_2＝8 V"
          },
          {
            no: "(5)",
            circuit: {
              viewBox: [240, 122, 0, -6],
              wires: [
                [20, 24, 220, 24],
                [20, 24, 20, 88],
                [220, 24, 220, 88],
                [20, 88, 220, 88]
              ],
              components: [
                { type: "resistor", x: 80, y: 24, w: 34, h: 11 },
                { type: "resistor", x: 160, y: 24, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 120,
                  y: 88,
                  polarity: "left-plus",
                  label: "15 V",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              spans: [
                { x1: 63, y1: 24, x2: 97, y2: 24, side: "bottom", dist: 18, label: "9 V" }
              ],
              texts: [
                { x: 80, y: 14, text: "R_1", cls: "lp-svg-label" },
                { x: 160, y: 14, text: "R_2", cls: "lp-svg-label" },
                { x: 160, y: 40, text: "12 Ω", isVar: false, cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { V: "9" },
                answer: { V: "9", I: "0.5", R: "18" }
              },
              {
                label: "R_2",
                given: { R: "12" },
                answer: { V: "6", I: "0.5", R: "12" }
              },
              {
                label: "全体",
                given: { V: "15" },
                answer: { V: "15", I: "0.5", R: "30" }
              }
            ],
            memo: "V_2＝15－9＝6 V → I＝6÷12＝0.5 A、R_1＝9÷0.5＝18 Ω、R_全体＝30 Ω"
          },
          {
            no: "(6)",
            circuit: {
              viewBox: [240, 122, 0, -6],
              wires: [
                [20, 24, 220, 24],
                [20, 24, 20, 88],
                [220, 24, 220, 88],
                [20, 88, 220, 88]
              ],
              components: [
                { type: "resistor", x: 62, y: 24, w: 34, h: 11 },
                { type: "resistor", x: 120, y: 24, w: 34, h: 11 },
                { type: "resistor", x: 178, y: 24, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 120,
                  y: 88,
                  polarity: "left-plus",
                  label: "電源",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              arrows: [
                { x: 190, y: 88, dir: "left", arrowSide: "bottom", label: "0.4 A", labelPos: "bottom" }
              ],
              spans: [
                { x1: 103, y1: 24, x2: 137, y2: 24, side: "bottom", dist: 18, label: "6 V" }
              ],
              texts: [
                { x: 62, y: 14, text: "R_1", cls: "lp-svg-label" },
                { x: 62, y: 40, text: "5 Ω", isVar: false, cls: "lp-svg-label" },
                { x: 120, y: 14, text: "R_2", cls: "lp-svg-label" },
                { x: 178, y: 14, text: "R_3", cls: "lp-svg-label" },
                { x: 178, y: 40, text: "15 Ω", isVar: false, cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { R: "5" },
                answer: { V: "2", I: "0.4", R: "5" }
              },
              {
                label: "R_2",
                given: { V: "6" },
                answer: { V: "6", I: "0.4", R: "15" }
              },
              {
                label: "R_3",
                given: { R: "15" },
                answer: { V: "6", I: "0.4", R: "15" }
              },
              {
                label: "全体",
                given: { I: "0.4" },
                answer: { V: "14", I: "0.4", R: "35" }
              }
            ],
            memo: "I＝0.4 A 共通。R_2＝6÷0.4＝15 Ω、V_1＝5×0.4＝2 V、V_3＝15×0.4＝6 V、電源 V＝14 V"
          }
        ],
        parallelTitle: "④ オームの法則（並列・混合）",
        parallel: [
          {
            no: "(1)",
            circuit: {
              viewBox: [240, 128, 0, 4],
              wires: [
                [20, 56, 48, 56],
                [192, 56, 220, 56],
                [20, 56, 20, 101],
                [220, 56, 220, 101],
                [20, 101, 220, 101],
                [48, 32, 48, 76],
                [48, 32, 192, 32],
                [48, 76, 192, 76],
                [192, 32, 192, 76]
              ],
              components: [
                { type: "resistor", x: 120, y: 32, w: 34, h: 11 },
                { type: "resistor", x: 120, y: 76, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 120,
                  y: 101,
                  polarity: "left-plus",
                  label: "12 V",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              texts: [
                { x: 120, y: 22, text: "R_1 = 20 Ω", cls: "lp-svg-label" },
                { x: 120, y: 66, text: "R_2 = 30 Ω", cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { R: "20" },
                answer: { V: "12", I: "0.6", R: "20" }
              },
              {
                label: "R_2",
                given: { R: "30" },
                answer: { V: "12", I: "0.4", R: "30" }
              },
              {
                label: "全体",
                given: { V: "12" },
                answer: { V: "12", I: "1.0", R: "12" }
              }
            ],
            memo: "並列は V＝12 V。I_1＝12÷20＝0.6 A、I_2＝12÷30＝0.4 A → I_全体＝1.0 A、R_全体＝12 Ω"
          },
          {
            no: "(2)",
            circuit: {
              viewBox: [240, 128, 0, 4],
              wires: [
                [20, 56, 48, 56],
                [192, 56, 220, 56],
                [20, 56, 20, 101],
                [220, 56, 220, 101],
                [20, 101, 220, 101],
                [48, 32, 48, 76],
                [48, 32, 192, 32],
                [48, 76, 192, 76],
                [192, 32, 192, 76]
              ],
              components: [
                { type: "resistor", x: 120, y: 32, w: 34, h: 11 },
                { type: "resistor", x: 120, y: 76, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 120,
                  y: 101,
                  polarity: "left-plus",
                  label: "電源",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              arrows: [
                { x: 66, y: 101, dir: "left", arrowSide: "bottom", label: "1.5 A", labelPos: "bottom" },
                { x: 80, y: 76, dir: "right", arrowSide: "top", label: "0.9 A", labelPos: "top" }
              ],
              texts: [
                { x: 120, y: 22, text: "R_1 = 15 Ω", cls: "lp-svg-label" },
                { x: 120, y: 66, text: "R_2", cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { R: "15" },
                answer: { V: "9", I: "0.6", R: "15" }
              },
              {
                label: "R_2",
                given: { I: "0.9" },
                answer: { V: "9", I: "0.9", R: "10" }
              },
              {
                label: "全体",
                given: { I: "1.5" },
                answer: { V: "9", I: "1.5", R: "6" }
              }
            ],
            memo: "I_1＝1.5－0.9＝0.6 A → V＝15×0.6＝9 V、R_2＝9÷0.9＝10 Ω、R_全体＝6 Ω"
          },
          {
            no: "(3)",
            circuit: {
              viewBox: [250, 124, 0, 6],
              wires: [
                [18, 58, 18, 101],
                [18, 58, 44, 58],
                [44, 40, 44, 76],
                [44, 40, 164, 40],
                [44, 76, 164, 76],
                [164, 40, 164, 76],
                [164, 58, 187, 58],
                [221, 58, 232, 58],
                [232, 58, 232, 101],
                [18, 101, 232, 101]
              ],
              components: [
                { type: "resistor", x: 112, y: 40, w: 34, h: 11 },
                { type: "resistor", x: 112, y: 76, w: 34, h: 11 },
                { type: "resistor", x: 204, y: 58, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 125,
                  y: 101,
                  polarity: "left-plus",
                  label: "電源",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              arrows: [
                { x: 64, y: 40, dir: "right", arrowSide: "top", label: "0.5 A", labelPos: "top" }
              ],
              texts: [
                { x: 112, y: 29, text: "R_1 = 12 Ω", cls: "lp-svg-label" },
                { x: 112, y: 65, text: "R_2 = 6 Ω", cls: "lp-svg-label" },
                { x: 204, y: 47, text: "R_3 = 4 Ω", cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { R: "12", I: "0.5" },
                answer: { V: "6", I: "0.5", R: "12" }
              },
              {
                label: "R_2",
                given: { R: "6" },
                answer: { V: "6", I: "1.0", R: "6" }
              },
              {
                label: "R_3",
                given: { R: "4" },
                answer: { V: "6", I: "1.5", R: "4" }
              },
              {
                label: "全体",
                given: {},
                answer: { V: "12", I: "1.5", R: "8" }
              }
            ],
            memo: "V_1＝12×0.5＝6 V（並列共通）、I_2＝6÷6＝1.0 A → I_3＝1.5 A、V_3＝1.5×4＝6 V、電源 V＝12 V、R_全体＝8 Ω"
          },
          {
            no: "(4)",
            circuit: {
              viewBox: [250, 124, 0, 6],
              wires: [
                [18, 58, 18, 101],
                [18, 58, 35, 58],
                [69, 58, 86, 58],
                [86, 40, 86, 76],
                [86, 40, 206, 40],
                [86, 76, 206, 76],
                [206, 40, 206, 76],
                [206, 58, 232, 58],
                [232, 58, 232, 101],
                [18, 101, 232, 101]
              ],
              components: [
                { type: "resistor", x: 52, y: 58, w: 34, h: 11 },
                { type: "resistor", x: 146, y: 40, w: 34, h: 11 },
                { type: "resistor", x: 146, y: 76, w: 34, h: 11 },
                {
                  type: "battery",
                  x: 125,
                  y: 101,
                  polarity: "left-plus",
                  label: "20 V",
                  labelPos: "bottom",
                  isVar: false
                }
              ],
              texts: [
                { x: 52, y: 47, text: "R_1 = 4 Ω", cls: "lp-svg-label" },
                { x: 146, y: 29, text: "R_2 = 10 Ω", cls: "lp-svg-label" },
                { x: 146, y: 65, text: "R_3 = 15 Ω", cls: "lp-svg-label" }
              ]
            },
            rows: [
              {
                label: "R_1",
                given: { R: "4" },
                answer: { V: "8", I: "2.0", R: "4" }
              },
              {
                label: "R_2",
                given: { R: "10" },
                answer: { V: "12", I: "1.2", R: "10" }
              },
              {
                label: "R_3",
                given: { R: "15" },
                answer: { V: "12", I: "0.8", R: "15" }
              },
              {
                label: "全体",
                given: { V: "20" },
                answer: { V: "20", I: "2.0", R: "10" }
              }
            ],
            memo: "10 Ωと15 Ωの並列合成＝6 Ω → R_全体＝4＋6＝10 Ω、I_全体＝20÷10＝2.0 A、V_1＝8 V、並列 V＝12 V、I_2＝1.2 A、I_3＝0.8 A"
          }
        ]
      }
    ]
  };

  /* ============================================================
   * 教材2: 凸レンズの作図と像（A4縦・全2ページ）
   * レンズ式で検算済み（f=4, lensX=13）:
   *  case1 d=10 → di=20/3≒6.7, 倍率2/3（像の高さ2）実像・倒立・小
   *  case2 d=8  → di=8, 倍率1（像の高さ3）実像・倒立・同大
   *  case3 d=6  → di=12, 倍率2（像の高さ4）実像・倒立・大
   *  case4 d=4  → 平行光線となり像はできない
   *  case5 d=2  → di=-4, 倍率2（像の高さ4）虚像・正立・大
   * ============================================================ */
  var lensLead = '次の各位置に物体を置いたとき、凸レンズでできる像について答えなさい。';
  function lensCases(withAnswers) {
    var a = withAnswers;
    return [
      {
        title: '焦点距離の2倍より遠い位置',
        grid: { cols: 26, rows: 10, lensX: 13, f: 4, objX: 3, objH: 3 },
        prompts: [
          { label: '像の大きさ', answer: a ? '実物より小さい' : '' },
          { label: '像の位置', answer: a ? 'レンズの反対側、焦点と焦点距離の2倍の位置の間' : '' },
          { label: '像の向き', answer: a ? '倒立' : '' }
        ]
      },
      {
        title: '焦点距離の2倍の位置',
        grid: { cols: 26, rows: 10, lensX: 13, f: 4, objX: 5, objH: 3 },
        prompts: [
          { label: '像の大きさ', answer: a ? '実物と同じ大きさ' : '' },
          { label: '像の位置', answer: a ? 'レンズの反対側、焦点距離の2倍の位置' : '' },
          { label: '像の向き', answer: a ? '倒立' : '' }
        ]
      },
      {
        title: '焦点と焦点距離の2倍の位置の間',
        grid: { cols: 26, rows: 10, lensX: 13, f: 4, objX: 7, objH: 2 },
        prompts: [
          { label: '像の大きさ', answer: a ? '実物より大きい' : '' },
          { label: '像の位置', answer: a ? 'レンズの反対側、焦点距離の2倍の位置より遠い位置' : '' },
          { label: '像の向き', answer: a ? '倒立' : '' }
        ]
      },
      {
        title: '焦点の位置',
        grid: { cols: 26, rows: 10, lensX: 13, f: 4, objX: 9, objH: 3 },
        prompts: [
          { label: '光の進み方', answer: a ? 'レンズを出た光は平行に進む' : '' },
          { label: '像のでき方', answer: a ? '像はできない' : '' }
        ]
      },
      {
        title: '焦点より内側',
        grid: { cols: 26, rows: 10, lensX: 13, f: 4, objX: 11, objH: 2 },
        prompts: [
          { label: '像の大きさ', answer: a ? '実物より大きい' : '' },
          { label: '像の位置', answer: a ? 'レンズと同じ側、焦点の位置' : '' },
          { label: '像の向き', answer: a ? '正立' : '' }
        ]
      }
    ];
  }

  var CONVEX_LENS = {
    id: 'convex-lens',
    slug: 'convex-lens',
    title: '凸レンズの作図と像',
    subject: 'science',
    pages: [
      {
        id: 'lens-worksheet',
        kind: 'convex-lens',
        caption: '凸レンズの作図と像',
        isAnswer: false,
        lead: lensLead,
        cases: lensCases(false)
      },
      {
        id: 'lens-answer',
        kind: 'convex-lens',
        caption: '凸レンズの作図と像（解答）',
        isAnswer: true,
        answer: true,
        lead: lensLead,
        cases: lensCases(true)
      }
    ]
  };

  /* ============================================================
   * 教材3: 化学記号まとめ（原子・化学式・イオン）（A4縦・全3ページ）
   * 化学式・イオン式は下付き _2、上付き ^+ / ^{2+} / ^{2-} / ^- の統一記法。
   * ============================================================ */
  var CHEMISTRY_SYMBOLS = {
    id: 'chemistry-symbols',
    slug: 'chemistry-symbols',
    title: '化学記号まとめ（原子・化学式・イオン）',
    subject: 'science',
    pages: [
      {
        id: 'chem-summary',
        kind: 'chemistry-summary',
        caption: 'まとめ一覧',
        sections: [
          {
            title: '1. おもな原子の記号',
            colHeaders: ['原子名', '記号'],
            symPct: 32,
            groups: [
              {
                heading: '非金属',
                cols: 2,
                rows: [
                  { name: '水素', symbol: 'H' },
                  { name: '酸素', symbol: 'O' },
                  { name: '窒素', symbol: 'N' },
                  { name: '炭素', symbol: 'C' },
                  { name: '塩素', symbol: 'Cl' },
                  { name: '硫黄', symbol: 'S' },
                  { name: 'ケイ素', symbol: 'Si' },
                  { name: 'リン', symbol: 'P' }
                ]
              },
              {
                heading: '金属',
                cols: 2,
                rows: [
                  { name: 'ナトリウム', symbol: 'Na' },
                  { name: 'カリウム', symbol: 'K' },
                  { name: 'カルシウム', symbol: 'Ca' },
                  { name: 'マグネシウム', symbol: 'Mg' },
                  { name: '鉄', symbol: 'Fe' },
                  { name: '銅', symbol: 'Cu' },
                  { name: '亜鉛', symbol: 'Zn' },
                  { name: '銀', symbol: 'Ag' },
                  { name: 'アルミニウム', symbol: 'Al' },
                  { name: '金', symbol: 'Au' },
                  { name: '水銀', symbol: 'Hg' },
                  { name: '鉛', symbol: 'Pb' }
                ]
              }
            ]
          },
          {
            title: '2. おもな物質の化学式',
            colHeaders: ['物質名', '化学式'],
            symPct: 35,
            groups: [
              {
                heading: '気体・単体',
                cols: 2,
                rows: [
                  { name: '水素', symbol: 'H_2' },
                  { name: '酸素', symbol: 'O_2' },
                  { name: '窒素', symbol: 'N_2' },
                  { name: '塩素', symbol: 'Cl_2' },
                  { name: 'オゾン', symbol: 'O_3' },
                  { name: 'アルゴン', symbol: 'Ar' }
                ]
              },
              {
                heading: '分子をつくる化合物',
                cols: 2,
                rows: [
                  { name: '水', symbol: 'H_2O' },
                  { name: 'アンモニア', symbol: 'NH_3' },
                  { name: 'メタン', symbol: 'CH_4' },
                  { name: '二酸化硫黄', symbol: 'SO_2' },
                  { name: '二酸化炭素', symbol: 'CO_2' },
                  { name: '硫化水素', symbol: 'H_2S' }
                ]
              },
              {
                heading: '分子をつくらない化合物',
                fullWidth: true,
                cols: 3,
                symPct: 34,
                rows: [
                  { name: '塩化ナトリウム', symbol: 'NaCl' },
                  { name: '酸化マグネシウム', symbol: 'MgO' },
                  { name: '酸化カルシウム', symbol: 'CaO' },
                  { name: '酸化銅', symbol: 'CuO' },
                  { name: '酸化銀', symbol: 'Ag_2O' },
                  { name: '硫化鉄', symbol: 'FeS' },
                  { name: '酸化鉄(III)', symbol: 'Fe_2O_3' },
                  { name: '水酸化ナトリウム', symbol: 'NaOH' },
                  { name: '水酸化カルシウム', symbol: 'Ca(OH)_2' },
                  { name: '炭酸水素ナトリウム', symbol: 'NaHCO_3' },
                  { name: '炭酸ナトリウム', symbol: 'Na_2CO_3' },
                  { name: '炭酸カルシウム', symbol: 'CaCO_3' },
                  { name: '塩化銅', symbol: 'CuCl_2' },
                  { name: '硫酸銅', symbol: 'CuSO_4' }
                ]
              }
            ]
          },
          {
            title: '3. おもなイオンの化学式',
            colHeaders: ['イオン名', '化学式'],
            symPct: 33,
            groups: [
              {
                heading: '陽イオン',
                cols: 2,
                symPct: 30,
                rows: [
                  { name: '水素イオン', symbol: 'H^+' },
                  { name: 'ナトリウムイオン', symbol: 'Na^+' },
                  { name: 'カリウムイオン', symbol: 'K^+' },
                  { name: 'カルシウムイオン', symbol: 'Ca^{2+}' },
                  { name: 'マグネシウムイオン', symbol: 'Mg^{2+}' },
                  { name: '銅(II)イオン', symbol: 'Cu^{2+}' },
                  { name: '鉄(III)イオン', symbol: 'Fe^{3+}' },
                  { name: '銀イオン', symbol: 'Ag^+' },
                  { name: '亜鉛イオン', symbol: 'Zn^{2+}' },
                  { name: 'アルミニウムイオン', symbol: 'Al^{3+}' },
                  { name: 'アンモニウムイオン', symbol: 'NH_4^+' },
                  { name: '鉛イオン', symbol: 'Pb^{2+}' }
                ]
              },
              {
                heading: '陰イオン',
                cols: 2,
                symPct: 44,
                rows: [
                  { name: '塩化物イオン', symbol: 'Cl^-' },
                  { name: '水酸化物イオン', symbol: 'OH^-' },
                  { name: '酸化物イオン', symbol: 'O^{2-}' },
                  { name: '硫化物イオン', symbol: 'S^{2-}' },
                  { name: '硝酸イオン', symbol: 'NO_3^-' },
                  { name: '硫酸イオン', symbol: 'SO_4^{2-}' },
                  { name: '炭酸イオン', symbol: 'CO_3^{2-}' },
                  { name: '酢酸イオン', symbol: 'CH_3COO^-' }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'chem-quiz',
        kind: 'quiz-sheet',
        caption: '確認テスト',
        lead: '次の物質名・イオン名に対応する記号または化学式を書きなさい。',
        sections: [
          {
            title: '1. おもな原子の記号',
            kind: 'grid',
            columns: 3,
            rows: [
              { no: 1, prompt: '鉄の原子記号は？', answer: 'Fe' },
              { no: 2, prompt: '塩素の原子記号は？', answer: 'Cl' },
              { no: 3, prompt: 'カルシウムの原子記号は？', answer: 'Ca' },
              { no: 4, prompt: '酸素の原子記号は？', answer: 'O' },
              { no: 5, prompt: '銅の原子記号は？', answer: 'Cu' },
              { no: 6, prompt: '窒素の原子記号は？', answer: 'N' },
              { no: 7, prompt: 'ナトリウムの原子記号は？', answer: 'Na' },
              { no: 8, prompt: '炭素の原子記号は？', answer: 'C' },
              { no: 9, prompt: '銀の原子記号は？', answer: 'Ag' },
              { no: 10, prompt: 'ケイ素の原子記号は？', answer: 'Si' },
              { no: 11, prompt: 'カリウムの原子記号は？', answer: 'K' },
              { no: 12, prompt: '硫黄の原子記号は？', answer: 'S' }
            ]
          },
          {
            title: '2. おもな物質の化学式',
            kind: 'grid',
            columns: 3,
            rows: [
              { no: 1, prompt: '水の化学式は？', answer: 'H_2O' },
              { no: 2, prompt: '酸化マグネシウムの化学式は？', answer: 'MgO' },
              { no: 3, prompt: '二酸化炭素の化学式は？', answer: 'CO_2' },
              { no: 4, prompt: '塩化ナトリウムの化学式は？', answer: 'NaCl' },
              { no: 5, prompt: 'アンモニアの化学式は？', answer: 'NH_3' },
              { no: 6, prompt: '炭酸水素ナトリウムの化学式は？', answer: 'NaHCO_3' },
              { no: 7, prompt: '酸素の化学式は？', answer: 'O_2' },
              { no: 8, prompt: '水酸化ナトリウムの化学式は？', answer: 'NaOH' },
              { no: 9, prompt: '酸化銀の化学式は？', answer: 'Ag_2O' },
              { no: 10, prompt: '酸化銅の化学式は？', answer: 'CuO' },
              { no: 11, prompt: '硫化鉄の化学式は？', answer: 'FeS' },
              { no: 12, prompt: '塩化銅の化学式は？', answer: 'CuCl_2' },
              { no: 13, prompt: '炭酸ナトリウムの化学式は？', answer: 'Na_2CO_3' },
              { no: 14, prompt: '炭酸カルシウムの化学式は？', answer: 'CaCO_3' },
              { no: 15, prompt: 'メタンの化学式は？', answer: 'CH_4' }
            ]
          },
          {
            title: '3. おもなイオンの化学式',
            kind: 'grid',
            columns: 3,
            rows: [
              { no: 1, prompt: '硫酸イオンのイオン式は？', answer: 'SO_4^{2-}' },
              { no: 2, prompt: '水素イオンのイオン式は？', answer: 'H^+' },
              { no: 3, prompt: '水酸化物イオンのイオン式は？', answer: 'OH^-' },
              { no: 4, prompt: 'アンモニウムイオンのイオン式は？', answer: 'NH_4^+' },
              { no: 5, prompt: '塩化物イオンのイオン式は？', answer: 'Cl^-' },
              { no: 6, prompt: '銅(II)イオンのイオン式は？', answer: 'Cu^{2+}' },
              { no: 7, prompt: '硝酸イオンのイオン式は？', answer: 'NO_3^-' },
              { no: 8, prompt: 'ナトリウムイオンのイオン式は？', answer: 'Na^+' },
              { no: 9, prompt: '炭酸イオンのイオン式は？', answer: 'CO_3^{2-}' },
              { no: 10, prompt: 'カルシウムイオンのイオン式は？', answer: 'Ca^{2+}' },
              { no: 11, prompt: '酢酸イオンのイオン式は？', answer: 'CH_3COO^-' },
              { no: 12, prompt: 'マグネシウムイオンのイオン式は？', answer: 'Mg^{2+}' }
            ]
          }
        ]
      },
      {
        id: 'chem-ans',
        kind: 'answer-sheet',
        answer: true,
        caption: '確認テスト 解答',
        sections: [
          {
            title: '1. おもな原子の記号',
            columns: 3,
            items: [
              { no: 1, answers: [{ label: '鉄', value: 'Fe', isFormula: true, symbol: true }] },
              { no: 2, answers: [{ label: '塩素', value: 'Cl', isFormula: true, symbol: true }] },
              { no: 3, answers: [{ label: 'カルシウム', value: 'Ca', isFormula: true, symbol: true }] },
              { no: 4, answers: [{ label: '酸素', value: 'O', isFormula: true, symbol: true }] },
              { no: 5, answers: [{ label: '銅', value: 'Cu', isFormula: true, symbol: true }] },
              { no: 6, answers: [{ label: '窒素', value: 'N', isFormula: true, symbol: true }] },
              { no: 7, answers: [{ label: 'ナトリウム', value: 'Na', isFormula: true, symbol: true }] },
              { no: 8, answers: [{ label: '炭素', value: 'C', isFormula: true, symbol: true }] },
              { no: 9, answers: [{ label: '銀', value: 'Ag', isFormula: true, symbol: true }] },
              { no: 10, answers: [{ label: 'ケイ素', value: 'Si', isFormula: true, symbol: true }] },
              { no: 11, answers: [{ label: 'カリウム', value: 'K', isFormula: true, symbol: true }] },
              { no: 12, answers: [{ label: '硫黄', value: 'S', isFormula: true, symbol: true }] }
            ]
          },
          {
            title: '2. おもな物質の化学式',
            columns: 3,
            items: [
              { no: 1, answers: [{ label: '水', value: 'H_2O', isFormula: true, symbol: true }] },
              { no: 2, answers: [{ label: '酸化マグネシウム', value: 'MgO', isFormula: true, symbol: true }] },
              { no: 3, answers: [{ label: '二酸化炭素', value: 'CO_2', isFormula: true, symbol: true }] },
              { no: 4, answers: [{ label: '塩化ナトリウム', value: 'NaCl', isFormula: true, symbol: true }] },
              { no: 5, answers: [{ label: 'アンモニア', value: 'NH_3', isFormula: true, symbol: true }] },
              { no: 6, answers: [{ label: '炭酸水素ナトリウム', value: 'NaHCO_3', isFormula: true, symbol: true }] },
              { no: 7, answers: [{ label: '酸素', value: 'O_2', isFormula: true, symbol: true }] },
              { no: 8, answers: [{ label: '水酸化ナトリウム', value: 'NaOH', isFormula: true, symbol: true }] },
              { no: 9, answers: [{ label: '酸化銀', value: 'Ag_2O', isFormula: true, symbol: true }] },
              { no: 10, answers: [{ label: '酸化銅', value: 'CuO', isFormula: true, symbol: true }] },
              { no: 11, answers: [{ label: '硫化鉄', value: 'FeS', isFormula: true, symbol: true }] },
              { no: 12, answers: [{ label: '塩化銅', value: 'CuCl_2', isFormula: true, symbol: true }] },
              { no: 13, answers: [{ label: '炭酸ナトリウム', value: 'Na_2CO_3', isFormula: true, symbol: true }] },
              { no: 14, answers: [{ label: '炭酸カルシウム', value: 'CaCO_3', isFormula: true, symbol: true }] },
              { no: 15, answers: [{ label: 'メタン', value: 'CH_4', isFormula: true, symbol: true }] }
            ]
          },
          {
            title: '3. おもなイオンの化学式',
            columns: 3,
            items: [
              { no: 1, answers: [{ label: '硫酸イオン', value: 'SO_4^{2-}', isFormula: true, symbol: true }] },
              { no: 2, answers: [{ label: '水素イオン', value: 'H^+', isFormula: true, symbol: true }] },
              { no: 3, answers: [{ label: '水酸化物イオン', value: 'OH^-', isFormula: true, symbol: true }] },
              { no: 4, answers: [{ label: 'アンモニウムイオン', value: 'NH_4^+', isFormula: true, symbol: true }] },
              { no: 5, answers: [{ label: '塩化物イオン', value: 'Cl^-', isFormula: true, symbol: true }] },
              { no: 6, answers: [{ label: '銅(II)イオン', value: 'Cu^{2+}', isFormula: true, symbol: true }] },
              { no: 7, answers: [{ label: '硝酸イオン', value: 'NO_3^-', isFormula: true, symbol: true }] },
              { no: 8, answers: [{ label: 'ナトリウムイオン', value: 'Na^+', isFormula: true, symbol: true }] },
              { no: 9, answers: [{ label: '炭酸イオン', value: 'CO_3^{2-}', isFormula: true, symbol: true }] },
              { no: 10, answers: [{ label: 'カルシウムイオン', value: 'Ca^{2+}', isFormula: true, symbol: true }] },
              { no: 11, answers: [{ label: '酢酸イオン', value: 'CH_3COO^-', isFormula: true, symbol: true }] },
              { no: 12, answers: [{ label: 'マグネシウムイオン', value: 'Mg^{2+}', isFormula: true, symbol: true }] }
            ]
          }
        ]
      }
    ]
  };

  /* ============================================================
   * 教材4: 天気記号・風力・雲のミニ図鑑（A4縦・1ページ・片面）
   * 気象庁の日本式天気記号12種・16方位・風力階級・雲の高度断面図。
   * ============================================================ */
  var WEATHER_SYMBOLS = {
    id: 'weather-symbols',
    slug: 'weather-symbols',
    title: '天気記号・風力・雲のミニ図鑑',
    subject: 'science',
    pages: [
      {
        id: 'weather-guide',
        kind: 'weather-guide',
        caption: '気象庁の日本式天気記号・16方位・風力階級（0〜12）・雲の高度（中2理科）'
      }
    ]
  };

  pushUnique(ELECTRIC_CIRCUIT);
  pushUnique(CONVEX_LENS);
  pushUnique(CHEMISTRY_SYMBOLS);
  pushUnique(WEATHER_SYMBOLS);
})(typeof self !== 'undefined' ? self : this);
