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
   * 破線引き出し両矢印・点記号/斜体変数記号対応）で全30問を設計・検算済み:
   *  ①電流（8問・電球数2→2→2→2→3→3→4→4）
   *     (1)直列0.6 (2)直列1.5 (3)並列0.5+0.8=1.3 (4)並列1.1-0.4=0.7
   *     (5)0.7+0.5=1.2 (6)0.4+0.8=1.2 (7)左0.6+0.9=右1.0+0.5=1.5
   *     (8)0.3+0.6+0.5=1.4, 中+下合流V=1.1
   *  ②電圧（8問・電球数2→2→2→2→3→3→3→3）
   *     (1)6-2=4 (2)3.5+4.5=8 (3)並列各6 (4)並列各4.5
   *     (5)12-3-4=5, 3+5=8, 5+4=9 (6)並列各9 (7)12-4=8 (8)電源6, 6-2.5=3.5
   *  ③オーム基本・直列 (1)6÷3=2 (2)12÷3=4 (3)0.5×10=5 (4)8, 8÷4=2
   *     (5)6+10=16, 6÷2=3, 10÷2=5 (6)6÷2=3, 3×4=12, 6+12=18
   *     (7)18-12=6, 6÷2=3, 12÷3=4, 2+4=6 (8)2+3=5, 15÷5=3, 6, 9
   *  ④オーム並列・混合 (9)6÷3=2, 6÷6=1, 計3 (10)5-3=2, 3×4=12, 12÷2=6
   *     (11)2+1=3, V=6, 6÷2=3, 6÷1=6, 6÷3=2
   *     (12)V=12, 12÷6=2, 3+2=5, 12÷3=4, 12÷5=2.4
   *     (13)V2=1×6=6, I2=6÷3=2, I1=3, V1=6, V=12, R=4
   *     (14)並列合成4, R=6, I=3, V1=6, V2=12, I1=1, I2=2
   * ============================================================ */
  var ELECTRIC_CIRCUIT = {
    id: 'electric-circuit',
    slug: 'electric-circuit',
    title: '電気回路とオームの法則',
    subject: 'science',
    duplex: true,
    pages: [
      /* ---------- Page 1: ① 電流の大きさ（全8問：電球2個×4 → 3個×2 → 4個×2） ---------- */
      {
        id: 'circuit-current',
        kind: 'circuit-worksheet',
        caption: '① 電流の大きさ',
        lead: '次の各回路で、それぞれ各点での電流の大きさを求めなさい。',
        columns: 2,
        problems: [
          {
            no: '(1)',
            circuit: {
              viewBox: [204, 106],
              wires: [
                [22, 24, 182, 24],
                [22, 24, 22, 82], [182, 24, 182, 82],
                [22, 82, 182, 82]
              ],
              components: [
                { type: 'battery', x: 102, y: 24, polarity: 'left-plus' },
                { type: 'bulb', x: 68, y: 82, r: 10 },
                { type: 'bulb', x: 136, y: 82, r: 10 }
              ],
              blanks: [
                { label: 'P', sep: '…', unit: 'A' }, { label: 'Q', sep: '…', unit: 'A' },
                { label: 'R', sep: '…', unit: 'A' }, { label: 'S', sep: '…', unit: 'A' }
              ],
              nodes: [
                { x: 38, y: 82, label: 'P', labelPos: 'top' },
                { x: 102, y: 82, label: 'Q', labelPos: 'top' },
                { x: 166, y: 82, label: 'R', labelPos: 'top' },
                { x: 152, y: 24, label: 'S', labelPos: 'top' }
              ],
              arrows: [
                { x: 56, y: 24, dir: 'left', arrowSide: 'bottom', label: '0.6 A', labelPos: 'top' }
              ]
            }
          },
          {
            no: '(2)',
            circuit: {
              viewBox: [204, 106],
              wires: [
                [22, 24, 182, 24],
                [22, 24, 22, 82], [182, 24, 182, 82],
                [22, 82, 182, 82]
              ],
              components: [
                { type: 'battery', x: 102, y: 24, polarity: 'left-plus' },
                { type: 'bulb', x: 64, y: 82, r: 10 },
                { type: 'bulb', x: 140, y: 82, r: 10 }
              ],
              blanks: [
                { label: 'P', sep: '…', unit: 'A' }, { label: 'Q', sep: '…', unit: 'A' },
                { label: 'R', sep: '…', unit: 'A' }, { label: 'S', sep: '…', unit: 'A' }
              ],
              nodes: [
                { x: 56, y: 24, label: 'P', labelPos: 'top' },
                { x: 36, y: 82, label: 'Q', labelPos: 'top' },
                { x: 168, y: 82, label: 'R', labelPos: 'top' },
                { x: 152, y: 24, label: 'S', labelPos: 'top' }
              ],
              arrows: [
                { x: 102, y: 82, dir: 'right', arrowSide: 'bottom', label: '1.5 A', labelPos: 'top' }
              ]
            }
          },
          {
            no: '(3)',
            circuit: {
              viewBox: [216, 120],
              wires: [
                [20, 22, 188, 22],
                [20, 22, 20, 80], [20, 80, 44, 80],
                [44, 58, 44, 102], [44, 58, 164, 58], [44, 102, 164, 102], [164, 58, 164, 102],
                [164, 80, 188, 80], [188, 22, 188, 80]
              ],
              components: [
                { type: 'battery', x: 104, y: 22, polarity: 'left-plus' },
                { type: 'bulb', x: 104, y: 58, r: 9.5 },
                { type: 'bulb', x: 104, y: 102, r: 9.5 }
              ],
              blanks: [
                { label: 'P', sep: '…', unit: 'A' }, { label: 'Q', sep: '…', unit: 'A' },
                { label: 'R', sep: '…', unit: 'A' }, { label: 'S', sep: '…', unit: 'A' },
                { label: 'T', sep: '…', unit: 'A' }
              ],
              nodes: [
                { x: 58, y: 22, label: 'P', labelPos: 'top' },
                { x: 140, y: 58, label: 'Q', labelPos: 'top' },
                { x: 140, y: 102, label: 'R', labelPos: 'top' },
                { x: 188, y: 50, label: 'S', labelPos: 'right' },
                { x: 150, y: 22, label: 'T', labelPos: 'top' }
              ],
              arrows: [
                { x: 68, y: 58, dir: 'right', arrowSide: 'bottom', label: '0.5 A', labelPos: 'top' },
                { x: 68, y: 102, dir: 'right', arrowSide: 'bottom', label: '0.8 A', labelPos: 'top' }
              ]
            }
          },
          {
            no: '(4)',
            circuit: {
              viewBox: [216, 120],
              wires: [
                [20, 22, 188, 22],
                [20, 22, 20, 80], [20, 80, 44, 80],
                [44, 58, 44, 102], [44, 58, 164, 58], [44, 102, 164, 102], [164, 58, 164, 102],
                [164, 80, 188, 80], [188, 22, 188, 80]
              ],
              components: [
                { type: 'battery', x: 104, y: 22, polarity: 'left-plus' },
                { type: 'bulb', x: 104, y: 58, r: 9.5 },
                { type: 'bulb', x: 104, y: 102, r: 9.5 }
              ],
              blanks: [
                { label: 'P', sep: '…', unit: 'A' }, { label: 'Q', sep: '…', unit: 'A' },
                { label: 'R', sep: '…', unit: 'A' }, { label: 'S', sep: '…', unit: 'A' },
                { label: 'T', sep: '…', unit: 'A' }
              ],
              nodes: [
                { x: 58, y: 22, label: 'P', labelPos: 'top' },
                { x: 68, y: 58, label: 'Q', labelPos: 'top' },
                { x: 140, y: 58, label: 'R', labelPos: 'top' },
                { x: 68, y: 102, label: 'S', labelPos: 'top' },
                { x: 188, y: 50, label: 'T', labelPos: 'right' }
              ],
              arrows: [
                { x: 150, y: 22, dir: 'left', arrowSide: 'bottom', label: '1.1 A', labelPos: 'top' },
                { x: 140, y: 102, dir: 'right', arrowSide: 'bottom', label: '0.4 A', labelPos: 'top' }
              ]
            }
          },
          {
            no: '(5)',
            layout: 'stack',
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
                { type: 'battery', x: 118, y: 22, polarity: 'left-plus' },
                { type: 'bulb', x: 68, y: 82, r: 10 },
                { type: 'bulb', x: 166, y: 60, r: 10 },
                { type: 'bulb', x: 166, y: 104, r: 10 }
              ],
              blanks: [
                { label: 'P', sep: '…', unit: 'A' }, { label: 'Q', sep: '…', unit: 'A' },
                { label: 'R', sep: '…', unit: 'A' }, { label: 'S', sep: '…', unit: 'A' },
                { label: 'T', sep: '…', unit: 'A' }, { label: 'U', sep: '…', unit: 'A' },
                { label: 'V', sep: '…', unit: 'A' }
              ],
              nodes: [
                { x: 68, y: 22, label: 'P', labelPos: 'top' },
                { x: 40, y: 82, label: 'Q', labelPos: 'top' },
                { x: 98, y: 82, label: 'R', labelPos: 'top' },
                { x: 194, y: 60, label: 'S', labelPos: 'top' },
                { x: 136, y: 104, label: 'T', labelPos: 'top' },
                { x: 194, y: 104, label: 'U', labelPos: 'top' },
                { x: 212, y: 42, label: 'V', labelPos: 'right' }
              ],
              arrows: [
                { x: 168, y: 22, dir: 'left', arrowSide: 'bottom', label: '1.2 A', labelPos: 'top' },
                { x: 136, y: 60, dir: 'right', arrowSide: 'bottom', label: '0.7 A', labelPos: 'top' }
              ]
            }
          },
          {
            no: '(6)',
            layout: 'stack',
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
                { type: 'battery', x: 118, y: 22, polarity: 'left-plus' },
                { type: 'bulb', x: 78, y: 62, r: 10 },
                { type: 'bulb', x: 158, y: 62, r: 10 },
                { type: 'bulb', x: 118, y: 102, r: 10 }
              ],
              blanks: [
                { label: 'P', sep: '…', unit: 'A' }, { label: 'Q', sep: '…', unit: 'A' },
                { label: 'R', sep: '…', unit: 'A' }, { label: 'S', sep: '…', unit: 'A' },
                { label: 'T', sep: '…', unit: 'A' }, { label: 'U', sep: '…', unit: 'A' }
              ],
              nodes: [
                { x: 66, y: 22, label: 'P', labelPos: 'top' },
                { x: 46, y: 62, label: 'Q', labelPos: 'top' },
                { x: 190, y: 62, label: 'R', labelPos: 'top' },
                { x: 170, y: 102, label: 'S', labelPos: 'top' },
                { x: 212, y: 42, label: 'T', labelPos: 'right' },
                { x: 170, y: 22, label: 'U', labelPos: 'top' }
              ],
              arrows: [
                { x: 118, y: 62, dir: 'right', arrowSide: 'bottom', label: '0.4 A', labelPos: 'top' },
                { x: 66, y: 102, dir: 'right', arrowSide: 'bottom', label: '0.8 A', labelPos: 'top' }
              ]
            }
          },
          {
            no: '(7)',
            layout: 'stack',
            blankCols: 3,
            circuit: {
              viewBox: [256, 124],
              wires: [
                [18, 22, 238, 22],
                [18, 22, 18, 82], [18, 82, 36, 82],
                [36, 60, 36, 104], [36, 60, 114, 60], [36, 104, 114, 104], [114, 60, 114, 104],
                [114, 82, 142, 82],
                [142, 60, 142, 104], [142, 60, 220, 60], [142, 104, 220, 104], [220, 60, 220, 104],
                [220, 82, 238, 82], [238, 22, 238, 82]
              ],
              components: [
                { type: 'battery', x: 128, y: 22, polarity: 'left-plus' },
                { type: 'bulb', x: 75, y: 60, r: 9.5 },
                { type: 'bulb', x: 75, y: 104, r: 9.5 },
                { type: 'bulb', x: 181, y: 60, r: 9.5 },
                { type: 'bulb', x: 181, y: 104, r: 9.5 }
              ],
              blanks: [
                { label: 'P', sep: '…', unit: 'A' }, { label: 'Q', sep: '…', unit: 'A' },
                { label: 'R', sep: '…', unit: 'A' }, { label: 'S', sep: '…', unit: 'A' },
                { label: 'T', sep: '…', unit: 'A' }, { label: 'U', sep: '…', unit: 'A' },
                { label: 'V', sep: '…', unit: 'A' }, { label: 'W', sep: '…', unit: 'A' }
              ],
              nodes: [
                { x: 98, y: 60, label: 'P', labelPos: 'top' },
                { x: 52, y: 104, label: 'Q', labelPos: 'top' },
                { x: 98, y: 104, label: 'R', labelPos: 'top' },
                { x: 128, y: 82, label: 'S', labelPos: 'top' },
                { x: 158, y: 60, label: 'T', labelPos: 'top' },
                { x: 204, y: 60, label: 'U', labelPos: 'top' },
                { x: 204, y: 104, label: 'V', labelPos: 'top' },
                { x: 188, y: 22, label: 'W', labelPos: 'top' }
              ],
              arrows: [
                { x: 68, y: 22, dir: 'left', arrowSide: 'bottom', label: '1.5 A', labelPos: 'top' },
                { x: 52, y: 60, dir: 'right', arrowSide: 'bottom', label: '0.6 A', labelPos: 'top' },
                { x: 158, y: 104, dir: 'right', arrowSide: 'bottom', label: '0.5 A', labelPos: 'top' }
              ]
            }
          },
          {
            no: '(8)',
            layout: 'stack',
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
                { type: 'battery', x: 116, y: 20, polarity: 'left-plus' },
                { type: 'bulb', x: 62, y: 86, r: 9.5 },
                { type: 'bulb', x: 162, y: 52, r: 9.5 },
                { type: 'bulb', x: 162, y: 86, r: 9.5 },
                { type: 'bulb', x: 162, y: 120, r: 9.5 }
              ],
              blanks: [
                { label: 'P', sep: '…', unit: 'A' }, { label: 'Q', sep: '…', unit: 'A' },
                { label: 'R', sep: '…', unit: 'A' }, { label: 'S', sep: '…', unit: 'A' },
                { label: 'T', sep: '…', unit: 'A' }, { label: 'U', sep: '…', unit: 'A' },
                { label: 'V', sep: '…', unit: 'A' }, { label: 'W', sep: '…', unit: 'A' },
                { label: 'X', sep: '…', unit: 'A' }
              ],
              nodes: [
                { x: 36, y: 86, label: 'P', labelPos: 'top' },
                { x: 88, y: 86, label: 'Q', labelPos: 'top' },
                { x: 192, y: 52, label: 'R', labelPos: 'top' },
                { x: 192, y: 86, label: 'S', labelPos: 'top' },
                { x: 126, y: 120, label: 'T', labelPos: 'top' },
                { x: 192, y: 120, label: 'U', labelPos: 'top' },
                { x: 212, y: 69, label: 'V', labelPos: 'right' },
                { x: 212, y: 36, label: 'W', labelPos: 'right' },
                { x: 170, y: 20, label: 'X', labelPos: 'top' }
              ],
              arrows: [
                { x: 66, y: 20, dir: 'left', arrowSide: 'bottom', label: '1.4 A', labelPos: 'top' },
                { x: 126, y: 52, dir: 'right', arrowSide: 'bottom', label: '0.3 A', labelPos: 'top' },
                { x: 126, y: 86, dir: 'right', arrowSide: 'bottom', label: '0.6 A', labelPos: 'top' }
              ]
            }
          }
        ]
      },
      /* ---------- Page 2: ② 電圧の大きさ（全8問：電球2個×4 → 3個×4） ---------- */
      {
        id: 'circuit-voltage',
        kind: 'circuit-worksheet',
        caption: '② 電圧の大きさ',
        lead: '次の各回路で、それぞれ各部分に加わる電圧の大きさを求めなさい。',
        columns: 2,
        problems: [
          {
            no: '(1)',
            circuit: {
              viewBox: [200, 114],
              wires: [
                [22, 24, 178, 24],
                [22, 24, 22, 76], [178, 24, 178, 76],
                [22, 76, 178, 76]
              ],
              components: [
                { type: 'battery', x: 100, y: 24, polarity: 'left-plus', label: '6 V', labelPos: 'top' },
                { type: 'bulb', x: 66, y: 76, r: 10 },
                { type: 'bulb', x: 134, y: 76, r: 10 }
              ],
              blanks: [
                { label: 'QR間', sep: '…', unit: 'V' },
                { label: 'PR間', sep: '…', unit: 'V' }
              ],
              nodes: [
                { x: 36, y: 76, label: 'P', labelPos: 'top' },
                { x: 100, y: 76, label: 'Q', labelPos: 'top' },
                { x: 164, y: 76, label: 'R', labelPos: 'top' }
              ],
              arrows: [],
              spans: [
                { x1: 36, y1: 76, x2: 100, y2: 76, side: 'bottom', dist: 18, label: '2 V' }
              ]
            }
          },
          {
            no: '(2)',
            circuit: {
              viewBox: [200, 114],
              wires: [
                [22, 24, 178, 24],
                [22, 24, 22, 76], [178, 24, 178, 76],
                [22, 76, 178, 76]
              ],
              components: [
                { type: 'battery', x: 100, y: 24, polarity: 'left-plus', label: '電源', labelPos: 'top', isVar: false },
                { type: 'bulb', x: 66, y: 76, r: 10 },
                { type: 'bulb', x: 134, y: 76, r: 10 }
              ],
              blanks: [
                { label: '電源', sep: '…', unit: 'V' },
                { label: 'PR間', sep: '…', unit: 'V' }
              ],
              nodes: [
                { x: 36, y: 76, label: 'P', labelPos: 'top' },
                { x: 100, y: 76, label: 'Q', labelPos: 'top' },
                { x: 164, y: 76, label: 'R', labelPos: 'top' }
              ],
              arrows: [],
              spans: [
                { x1: 36, y1: 76, x2: 100, y2: 76, side: 'bottom', dist: 18, label: '3.5 V' },
                { x1: 100, y1: 76, x2: 164, y2: 76, side: 'bottom', dist: 18, label: '4.5 V' }
              ]
            }
          },
          {
            no: '(3)',
            circuit: {
              viewBox: [204, 120],
              wires: [
                [22, 24, 182, 24],
                [22, 24, 22, 82], [22, 82, 54, 82],
                [54, 60, 54, 104], [54, 60, 150, 60], [54, 104, 150, 104], [150, 60, 150, 104],
                [150, 82, 182, 82], [182, 24, 182, 82]
              ],
              components: [
                { type: 'battery', x: 102, y: 24, polarity: 'left-plus', label: '6 V', labelPos: 'top' },
                { type: 'bulb', x: 102, y: 60, r: 9.5 },
                { type: 'bulb', x: 102, y: 104, r: 9.5 }
              ],
              blanks: [
                { label: 'QR間', sep: '…', unit: 'V' },
                { label: 'ST間', sep: '…', unit: 'V' },
                { label: 'PU間', sep: '…', unit: 'V' }
              ],
              nodes: [
                { x: 38, y: 82, label: 'P', labelPos: 'top' },
                { x: 72, y: 60, label: 'Q', labelPos: 'top' },
                { x: 132, y: 60, label: 'R', labelPos: 'top' },
                { x: 72, y: 104, label: 'S', labelPos: 'top' },
                { x: 132, y: 104, label: 'T', labelPos: 'top' },
                { x: 166, y: 82, label: 'U', labelPos: 'top' }
              ],
              arrows: [],
              spans: []
            }
          },
          {
            no: '(4)',
            circuit: {
              viewBox: [204, 134, 0, -4],
              wires: [
                [22, 22, 182, 22],
                [22, 22, 22, 80], [22, 80, 54, 80],
                [54, 58, 54, 102], [54, 58, 150, 58], [54, 102, 150, 102], [150, 58, 150, 102],
                [150, 80, 182, 80], [182, 22, 182, 80]
              ],
              components: [
                { type: 'battery', x: 102, y: 22, polarity: 'left-plus', label: '電源', labelPos: 'top', isVar: false },
                { type: 'bulb', x: 102, y: 58, r: 9.5 },
                { type: 'bulb', x: 102, y: 102, r: 9.5 }
              ],
              blanks: [
                { label: '電源', sep: '…', unit: 'V' },
                { label: 'QR間', sep: '…', unit: 'V' },
                { label: 'PU間', sep: '…', unit: 'V' }
              ],
              nodes: [
                { x: 38, y: 80, label: 'P', labelPos: 'top' },
                { x: 72, y: 58, label: 'Q', labelPos: 'top' },
                { x: 132, y: 58, label: 'R', labelPos: 'top' },
                { x: 72, y: 102, label: 'S', labelPos: 'top' },
                { x: 132, y: 102, label: 'T', labelPos: 'top' },
                { x: 166, y: 80, label: 'U', labelPos: 'top' }
              ],
              arrows: [],
              spans: [
                { x1: 72, y1: 102, x2: 132, y2: 102, side: 'bottom', dist: 18, label: '4.5 V' }
              ]
            }
          },
          {
            no: '(5)',
            circuit: {
              viewBox: [216, 114],
              wires: [
                [16, 24, 200, 24],
                [16, 24, 16, 76], [200, 24, 200, 76],
                [16, 76, 200, 76]
              ],
              components: [
                { type: 'battery', x: 108, y: 24, polarity: 'left-plus', label: '12 V', labelPos: 'top' },
                { type: 'bulb', x: 52, y: 76, r: 9.5 },
                { type: 'bulb', x: 108, y: 76, r: 9.5 },
                { type: 'bulb', x: 164, y: 76, r: 9.5 }
              ],
              blanks: [
                { label: 'QR間', sep: '…', unit: 'V' },
                { label: 'PR間', sep: '…', unit: 'V' },
                { label: 'QS間', sep: '…', unit: 'V' },
                { label: 'PS間', sep: '…', unit: 'V' }
              ],
              nodes: [
                { x: 26, y: 76, label: 'P', labelPos: 'top' },
                { x: 80, y: 76, label: 'Q', labelPos: 'top' },
                { x: 136, y: 76, label: 'R', labelPos: 'top' },
                { x: 190, y: 76, label: 'S', labelPos: 'top' }
              ],
              arrows: [],
              spans: [
                { x1: 26, y1: 76, x2: 80, y2: 76, side: 'bottom', dist: 18, label: '3 V' },
                { x1: 136, y1: 76, x2: 190, y2: 76, side: 'bottom', dist: 18, label: '4 V' }
              ]
            }
          },
          {
            no: '(6)',
            circuit: {
              viewBox: [204, 139, 0, -5],
              wires: [
                [22, 22, 182, 22],
                [22, 22, 22, 86], [22, 86, 54, 86],
                [54, 54, 54, 118], [54, 54, 150, 54], [54, 86, 150, 86], [54, 118, 150, 118], [150, 54, 150, 118],
                [150, 86, 182, 86], [182, 22, 182, 86]
              ],
              components: [
                { type: 'battery', x: 102, y: 22, polarity: 'left-plus', label: '9 V', labelPos: 'top' },
                { type: 'bulb', x: 102, y: 54, r: 9 },
                { type: 'bulb', x: 102, y: 86, r: 9 },
                { type: 'bulb', x: 102, y: 118, r: 9 }
              ],
              blanks: [
                { label: 'QR間', sep: '…', unit: 'V' },
                { label: 'ST間', sep: '…', unit: 'V' },
                { label: 'UV間', sep: '…', unit: 'V' },
                { label: 'PW間', sep: '…', unit: 'V' }
              ],
              nodes: [
                { x: 38, y: 86, label: 'P', labelPos: 'top' },
                { x: 72, y: 54, label: 'Q', labelPos: 'top' },
                { x: 132, y: 54, label: 'R', labelPos: 'top' },
                { x: 72, y: 86, label: 'S', labelPos: 'top' },
                { x: 132, y: 86, label: 'T', labelPos: 'top' },
                { x: 72, y: 118, label: 'U', labelPos: 'top' },
                { x: 132, y: 118, label: 'V', labelPos: 'top' },
                { x: 166, y: 86, label: 'W', labelPos: 'top' }
              ],
              arrows: [],
              spans: []
            }
          },
          {
            no: '(7)',
            circuit: {
              viewBox: [224, 129, 0, -5],
              wires: [
                [16, 22, 208, 22],
                [16, 22, 16, 80], [16, 80, 102, 80],
                [102, 58, 102, 102], [102, 58, 186, 58], [102, 102, 186, 102], [186, 58, 186, 102],
                [186, 80, 208, 80], [208, 22, 208, 80]
              ],
              components: [
                { type: 'battery', x: 112, y: 22, polarity: 'left-plus', label: '12 V', labelPos: 'top' },
                { type: 'bulb', x: 58, y: 80, r: 9.5 },
                { type: 'bulb', x: 144, y: 58, r: 9.5 },
                { type: 'bulb', x: 144, y: 102, r: 9.5 }
              ],
              blanks: [
                { label: 'RS間', sep: '…', unit: 'V' },
                { label: 'TU間', sep: '…', unit: 'V' },
                { label: 'QV間', sep: '…', unit: 'V' },
                { label: 'PV間', sep: '…', unit: 'V' }
              ],
              nodes: [
                { x: 30, y: 80, label: 'P', labelPos: 'top' },
                { x: 86, y: 80, label: 'Q', labelPos: 'top' },
                { x: 118, y: 58, label: 'R', labelPos: 'top' },
                { x: 170, y: 58, label: 'S', labelPos: 'top' },
                { x: 118, y: 102, label: 'T', labelPos: 'top' },
                { x: 170, y: 102, label: 'U', labelPos: 'top' },
                { x: 197, y: 80, label: 'V', labelPos: 'top' }
              ],
              arrows: [],
              spans: [
                { x1: 30, y1: 80, x2: 86, y2: 80, side: 'bottom', dist: 18, label: '4 V' }
              ]
            }
          },
          {
            no: '(8)',
            circuit: {
              viewBox: [224, 139, 0, -5],
              wires: [
                [16, 22, 208, 22],
                [16, 22, 16, 80], [16, 80, 40, 80],
                [40, 56, 40, 106], [40, 56, 184, 56], [40, 106, 184, 106], [184, 56, 184, 106],
                [184, 80, 208, 80], [208, 22, 208, 80]
              ],
              components: [
                { type: 'battery', x: 112, y: 22, polarity: 'left-plus', label: '電源', labelPos: 'top', isVar: false },
                { type: 'bulb', x: 80, y: 56, r: 9 },
                { type: 'bulb', x: 144, y: 56, r: 9 },
                { type: 'bulb', x: 112, y: 106, r: 9 }
              ],
              blanks: [
                { label: '電源', sep: '…', unit: 'V' },
                { label: 'RS間', sep: '…', unit: 'V' },
                { label: 'PV間', sep: '…', unit: 'V' }
              ],
              nodes: [
                { x: 28, y: 80, label: 'P', labelPos: 'top' },
                { x: 54, y: 56, label: 'Q', labelPos: 'top' },
                { x: 112, y: 56, label: 'R', labelPos: 'top' },
                { x: 170, y: 56, label: 'S', labelPos: 'top' },
                { x: 82, y: 106, label: 'T', labelPos: 'top' },
                { x: 142, y: 106, label: 'U', labelPos: 'top' },
                { x: 196, y: 80, label: 'V', labelPos: 'top' }
              ],
              arrows: [],
              spans: [
                { x1: 54, y1: 56, x2: 112, y2: 56, side: 'bottom', dist: 17, label: '2.5 V' },
                { x1: 82, y1: 106, x2: 142, y2: 106, side: 'bottom', dist: 17, label: '6 V' }
              ]
            }
          }
        ]
      },
      /* ---------- Page 3: ③ オームの法則（基本・直列） ---------- */
      {
        id: 'ohm-basic-series',
        kind: 'circuit-worksheet',
        caption: '③ オームの法則（基本・直列）',
        lead: '次の各回路の電流・電圧・抵抗を求めなさい。',
        virDiagram: true,
        varLabels: true,
        columns: 2,
        problems: [
          {
            no: '(1)',
            circuit: {
              viewBox: [196, 108],
              wires: [
                [32, 24, 164, 24], [32, 80, 164, 80],
                [32, 24, 32, 80], [164, 24, 164, 80]
              ],
              components: [
                { type: 'battery', x: 98, y: 80, polarity: 'left-plus', label: '6 V', labelPos: 'bottom' },
                { type: 'resistor', x: 98, y: 24, label: '3 Ω', labelPos: 'top' }
              ],
              blanks: [{ label: 'I', sep: '=', unit: 'A' }],
              nodes: [],
              arrows: [{ x: 164, y: 52, dir: 'down', arrowSide: 'right', label: 'I', labelPos: 'left' }],
              spans: []
            }
          },
          {
            no: '(2)',
            circuit: {
              viewBox: [196, 108],
              wires: [
                [32, 24, 164, 24], [32, 80, 164, 80],
                [32, 24, 32, 80], [164, 24, 164, 80]
              ],
              components: [
                { type: 'battery', x: 98, y: 80, polarity: 'left-plus', label: '12 V', labelPos: 'bottom' },
                { type: 'resistor', x: 98, y: 24, label: 'R', labelPos: 'top' }
              ],
              blanks: [{ label: 'R', sep: '=', unit: 'Ω' }],
              nodes: [],
              arrows: [{ x: 32, y: 52, dir: 'up', arrowSide: 'left', label: '3 A', labelPos: 'right' }],
              spans: []
            }
          },
          {
            no: '(3)',
            circuit: {
              viewBox: [196, 108],
              wires: [
                [32, 24, 164, 24], [32, 80, 164, 80],
                [32, 24, 32, 80], [164, 24, 164, 80]
              ],
              components: [
                { type: 'battery', x: 98, y: 80, polarity: 'left-plus', label: 'V', labelPos: 'bottom' },
                { type: 'resistor', x: 98, y: 24, label: '10 Ω', labelPos: 'top' }
              ],
              blanks: [{ label: 'V', sep: '=', unit: 'V' }],
              nodes: [],
              arrows: [{ x: 136, y: 80, dir: 'left', arrowSide: 'bottom', label: '0.5 A', labelPos: 'top' }],
              spans: []
            }
          },
          {
            no: '(4)',
            circuit: {
              viewBox: [196, 108],
              wires: [
                [32, 24, 164, 24], [32, 80, 164, 80],
                [32, 24, 32, 80], [164, 24, 164, 80]
              ],
              components: [
                { type: 'battery', x: 98, y: 80, polarity: 'left-plus', label: '8 V', labelPos: 'bottom' },
                { type: 'resistor', x: 98, y: 24, label: '4 Ω', labelPos: 'top' }
              ],
              blanks: [
                { label: 'V', sep: '=', unit: 'V' },
                { label: 'I', sep: '=', unit: 'A' }
              ],
              nodes: [],
              arrows: [{ x: 60, y: 80, dir: 'left', arrowSide: 'bottom', label: 'I', labelPos: 'top' }],
              spans: [
                { x1: 70, y1: 24, x2: 126, y2: 24, side: 'bottom', dist: 16, label: 'V' }
              ]
            }
          },
          {
            no: '(5)',
            circuit: {
              viewBox: [204, 110],
              wires: [
                [22, 24, 182, 24], [22, 82, 182, 82],
                [22, 24, 22, 82], [182, 24, 182, 82]
              ],
              components: [
                { type: 'battery', x: 102, y: 82, polarity: 'left-plus', label: 'V', labelPos: 'bottom' },
                { type: 'resistor', x: 64, y: 24, w: 32, label: 'R_1', labelPos: 'top' },
                { type: 'resistor', x: 140, y: 24, w: 32, label: 'R_2', labelPos: 'top' }
              ],
              blanks: [
                { label: 'V', sep: '=', unit: 'V' },
                { label: 'R_1', sep: '=', unit: 'Ω' },
                { label: 'R_2', sep: '=', unit: 'Ω' }
              ],
              nodes: [],
              arrows: [{ x: 146, y: 82, dir: 'left', arrowSide: 'bottom', label: '2 A', labelPos: 'top' }],
              spans: [
                { x1: 38, y1: 24, x2: 90, y2: 24, side: 'bottom', dist: 17, label: '6 V' },
                { x1: 114, y1: 24, x2: 166, y2: 24, side: 'bottom', dist: 17, label: '10 V' }
              ]
            }
          },
          {
            no: '(6)',
            circuit: {
              viewBox: [204, 110],
              wires: [
                [22, 24, 182, 24], [22, 82, 182, 82],
                [22, 24, 22, 82], [182, 24, 182, 82]
              ],
              components: [
                { type: 'battery', x: 102, y: 82, polarity: 'left-plus', label: 'V', labelPos: 'bottom' },
                { type: 'resistor', x: 64, y: 24, w: 32, label: '2 Ω', labelPos: 'top' },
                { type: 'resistor', x: 140, y: 24, w: 32, label: '4 Ω', labelPos: 'top' }
              ],
              blanks: [
                { label: 'I', sep: '=', unit: 'A' },
                { label: 'V_1', sep: '=', unit: 'V' },
                { label: 'V', sep: '=', unit: 'V' }
              ],
              nodes: [],
              arrows: [{ x: 146, y: 82, dir: 'left', arrowSide: 'bottom', label: 'I', labelPos: 'top' }],
              spans: [
                { x1: 38, y1: 24, x2: 90, y2: 24, side: 'bottom', dist: 17, label: '6 V' },
                { x1: 114, y1: 24, x2: 166, y2: 24, side: 'bottom', dist: 17, label: 'V_1' }
              ]
            }
          },
          {
            no: '(7)',
            circuit: {
              viewBox: [204, 110],
              wires: [
                [22, 24, 182, 24], [22, 82, 182, 82],
                [22, 24, 22, 82], [182, 24, 182, 82]
              ],
              components: [
                { type: 'battery', x: 102, y: 82, polarity: 'left-plus', label: '18 V', labelPos: 'bottom' },
                { type: 'resistor', x: 64, y: 24, w: 32, label: '2 Ω', labelPos: 'top' },
                { type: 'resistor', x: 140, y: 24, w: 32, label: 'R_1', labelPos: 'top' }
              ],
              blanks: [
                { label: 'V_1', sep: '=', unit: 'V' },
                { label: 'I', sep: '=', unit: 'A' },
                { label: 'R_1', sep: '=', unit: 'Ω' },
                { label: 'R', sep: '=', unit: 'Ω' }
              ],
              nodes: [],
              arrows: [{ x: 58, y: 82, dir: 'left', arrowSide: 'bottom', label: 'I', labelPos: 'top' }],
              spans: [
                { x1: 38, y1: 24, x2: 90, y2: 24, side: 'bottom', dist: 17, label: 'V_1' },
                { x1: 114, y1: 24, x2: 166, y2: 24, side: 'bottom', dist: 17, label: '12 V' }
              ],
              texts: [{ x: 102, y: 66, text: '全抵抗 R' }]
            }
          },
          {
            no: '(8)',
            circuit: {
              viewBox: [204, 110],
              wires: [
                [22, 24, 182, 24], [22, 82, 182, 82],
                [22, 24, 22, 82], [182, 24, 182, 82]
              ],
              components: [
                { type: 'battery', x: 102, y: 82, polarity: 'left-plus', label: '15 V', labelPos: 'bottom' },
                { type: 'resistor', x: 64, y: 24, w: 32, label: '2 Ω', labelPos: 'top' },
                { type: 'resistor', x: 140, y: 24, w: 32, label: '3 Ω', labelPos: 'top' }
              ],
              blanks: [
                { label: 'R', sep: '=', unit: 'Ω' },
                { label: 'I', sep: '=', unit: 'A' },
                { label: 'V_1', sep: '=', unit: 'V' },
                { label: 'V_2', sep: '=', unit: 'V' }
              ],
              nodes: [],
              arrows: [{ x: 146, y: 82, dir: 'left', arrowSide: 'bottom', label: 'I', labelPos: 'top' }],
              spans: [
                { x1: 38, y1: 24, x2: 90, y2: 24, side: 'bottom', dist: 17, label: 'V_1' },
                { x1: 114, y1: 24, x2: 166, y2: 24, side: 'bottom', dist: 17, label: 'V_2' }
              ],
              texts: [{ x: 102, y: 66, text: '全抵抗 R' }]
            }
          }
        ]
      },
      /* ---------- Page 4: ④ オームの法則（並列・混合） ---------- */
      {
        id: 'ohm-parallel-mix',
        kind: 'circuit-worksheet',
        caption: '④ オームの法則（並列・混合）',
        lead: '次の各回路の電流・電圧・抵抗を求めなさい。',
        varLabels: true,
        columns: 2,
        problems: [
          {
            no: '(9)',
            circuit: {
              viewBox: [206, 122],
              wires: [
                [22, 50, 22, 98], [22, 50, 48, 50],
                [48, 28, 48, 72], [48, 28, 162, 28], [48, 72, 162, 72], [162, 28, 162, 72],
                [162, 50, 184, 50], [184, 50, 184, 98],
                [22, 98, 184, 98]
              ],
              components: [
                { type: 'battery', x: 103, y: 98, polarity: 'left-plus', label: '6 V', labelPos: 'bottom' },
                { type: 'resistor', x: 122, y: 28, w: 32, label: '3 Ω', labelPos: 'top' },
                { type: 'resistor', x: 122, y: 72, w: 32, label: '6 Ω', labelPos: 'top' }
              ],
              blanks: [
                { label: 'I_1', sep: '=', unit: 'A' },
                { label: 'I_2', sep: '=', unit: 'A' },
                { label: 'I', sep: '=', unit: 'A' }
              ],
              nodes: [],
              arrows: [
                { x: 74, y: 28, dir: 'right', arrowSide: 'bottom', label: 'I_1', labelPos: 'top' },
                { x: 74, y: 72, dir: 'right', arrowSide: 'bottom', label: 'I_2', labelPos: 'top' },
                { x: 148, y: 98, dir: 'left', arrowSide: 'bottom', label: 'I', labelPos: 'top' }
              ],
              spans: []
            }
          },
          {
            no: '(10)',
            circuit: {
              viewBox: [206, 122],
              wires: [
                [22, 50, 22, 98], [22, 50, 48, 50],
                [48, 28, 48, 72], [48, 28, 162, 28], [48, 72, 162, 72], [162, 28, 162, 72],
                [162, 50, 184, 50], [184, 50, 184, 98],
                [22, 98, 184, 98]
              ],
              components: [
                { type: 'battery', x: 103, y: 98, polarity: 'left-plus', label: 'V', labelPos: 'bottom' },
                { type: 'resistor', x: 122, y: 28, w: 32, label: '4 Ω', labelPos: 'top' },
                { type: 'resistor', x: 122, y: 72, w: 32, label: 'R_1', labelPos: 'top' }
              ],
              blanks: [
                { label: 'I_1', sep: '=', unit: 'A' },
                { label: 'V', sep: '=', unit: 'V' },
                { label: 'R_1', sep: '=', unit: 'Ω' }
              ],
              nodes: [],
              arrows: [
                { x: 74, y: 28, dir: 'right', arrowSide: 'bottom', label: '3 A', labelPos: 'top' },
                { x: 74, y: 72, dir: 'right', arrowSide: 'bottom', label: 'I_1', labelPos: 'top' },
                { x: 58, y: 98, dir: 'left', arrowSide: 'bottom', label: '5 A', labelPos: 'top' }
              ],
              spans: []
            }
          },
          {
            no: '(11)',
            circuit: {
              viewBox: [206, 138],
              wires: [
                [22, 46, 22, 102], [22, 46, 48, 46],
                [48, 26, 48, 64], [48, 26, 162, 26], [48, 64, 162, 64], [162, 26, 162, 64],
                [162, 46, 184, 46], [184, 46, 184, 102],
                [22, 102, 184, 102]
              ],
              components: [
                { type: 'battery', x: 103, y: 102, polarity: 'left-plus', label: 'V', labelPos: 'bottom' },
                { type: 'resistor', x: 122, y: 26, w: 32, label: 'R_1', labelPos: 'top' },
                { type: 'resistor', x: 122, y: 64, w: 32, label: 'R_2', labelPos: 'top' }
              ],
              blanks: [
                { label: 'I', sep: '=', unit: 'A' },
                { label: 'V', sep: '=', unit: 'V' },
                { label: 'R_1', sep: '=', unit: 'Ω' },
                { label: 'R_2', sep: '=', unit: 'Ω' },
                { label: 'R', sep: '=', unit: 'Ω' }
              ],
              nodes: [],
              arrows: [
                { x: 74, y: 26, dir: 'right', arrowSide: 'bottom', label: '2 A', labelPos: 'top' },
                { x: 74, y: 64, dir: 'right', arrowSide: 'bottom', label: '1 A', labelPos: 'top' },
                { x: 148, y: 102, dir: 'left', arrowSide: 'bottom', label: 'I', labelPos: 'top' }
              ],
              spans: [
                { x1: 58, y1: 64, x2: 156, y2: 64, side: 'bottom', dist: 16, label: '6 V' }
              ],
              texts: [{ x: 103, y: 134, text: '全抵抗 R' }]
            }
          },
          {
            no: '(12)',
            circuit: {
              viewBox: [206, 138],
              wires: [
                [22, 48, 22, 102], [22, 48, 48, 48],
                [48, 24, 48, 72], [48, 24, 162, 24], [48, 72, 162, 72], [162, 24, 162, 72],
                [162, 48, 184, 48], [184, 48, 184, 102],
                [22, 102, 184, 102]
              ],
              components: [
                { type: 'battery', x: 103, y: 102, polarity: 'left-plus', label: 'V', labelPos: 'bottom' },
                { type: 'resistor', x: 122, y: 24, w: 32, label: 'R_1', labelPos: 'top' },
                { type: 'resistor', x: 122, y: 72, w: 32, label: '6 Ω', labelPos: 'top' }
              ],
              blanks: [
                { label: 'V', sep: '=', unit: 'V' },
                { label: 'I_1', sep: '=', unit: 'A' },
                { label: 'I', sep: '=', unit: 'A' },
                { label: 'R_1', sep: '=', unit: 'Ω' },
                { label: 'R', sep: '=', unit: 'Ω' }
              ],
              nodes: [],
              arrows: [
                { x: 74, y: 24, dir: 'right', arrowSide: 'bottom', label: '3 A', labelPos: 'top' },
                { x: 74, y: 72, dir: 'right', arrowSide: 'bottom', label: 'I_1', labelPos: 'top' },
                { x: 58, y: 102, dir: 'left', arrowSide: 'bottom', label: 'I', labelPos: 'top' }
              ],
              spans: [
                { x1: 92, y1: 24, x2: 152, y2: 24, side: 'bottom', dist: 16, label: '12 V' }
              ],
              texts: [{ x: 103, y: 134, text: '全抵抗 R' }]
            }
          },
          {
            no: '(13)',
            layout: 'stack',
            blankCols: 2,
            circuit: {
              viewBox: [256, 144],
              wires: [
                [18, 48, 18, 108], [18, 48, 108, 48],
                [108, 26, 108, 68], [108, 26, 224, 26], [108, 68, 224, 68], [224, 26, 224, 68],
                [224, 48, 238, 48], [238, 48, 238, 108],
                [18, 108, 238, 108]
              ],
              components: [
                { type: 'battery', x: 128, y: 108, polarity: 'left-plus', label: 'V', labelPos: 'bottom' },
                { type: 'resistor', x: 76, y: 48, w: 30, label: '2 Ω', labelPos: 'top' },
                { type: 'resistor', x: 184, y: 26, w: 32, label: '6 Ω', labelPos: 'top' },
                { type: 'resistor', x: 184, y: 68, w: 32, label: '3 Ω', labelPos: 'top' }
              ],
              blanks: [
                { label: 'V_2', sep: '=', unit: 'V' },
                { label: 'I_2', sep: '=', unit: 'A' },
                { label: 'I_1', sep: '=', unit: 'A' },
                { label: 'V_1', sep: '=', unit: 'V' },
                { label: 'V', sep: '=', unit: 'V' },
                { label: 'R', sep: '=', unit: 'Ω' }
              ],
              nodes: [],
              arrows: [
                { x: 38, y: 48, dir: 'right', arrowSide: 'bottom', label: 'I_1', labelPos: 'top' },
                { x: 136, y: 26, dir: 'right', arrowSide: 'bottom', label: '1 A', labelPos: 'top' },
                { x: 136, y: 68, dir: 'right', arrowSide: 'bottom', label: 'I_2', labelPos: 'top' }
              ],
              spans: [
                { x1: 52, y1: 48, x2: 100, y2: 48, side: 'bottom', dist: 18, label: 'V_1' },
                { x1: 118, y1: 68, x2: 214, y2: 68, side: 'bottom', dist: 19, label: 'V_2' }
              ],
              texts: [{ x: 128, y: 140, text: '全抵抗 R' }]
            }
          },
          {
            no: '(14)',
            layout: 'stack',
            blankCols: 2,
            circuit: {
              viewBox: [256, 144],
              wires: [
                [18, 48, 18, 108], [18, 48, 108, 48],
                [108, 26, 108, 68], [108, 26, 224, 26], [108, 68, 224, 68], [224, 26, 224, 68],
                [224, 48, 238, 48], [238, 48, 238, 108],
                [18, 108, 238, 108]
              ],
              components: [
                { type: 'battery', x: 128, y: 108, polarity: 'left-plus', label: '18 V', labelPos: 'bottom' },
                { type: 'resistor', x: 76, y: 48, w: 30, label: '2 Ω', labelPos: 'top' },
                { type: 'resistor', x: 184, y: 26, w: 32, label: '12 Ω', labelPos: 'top' },
                { type: 'resistor', x: 184, y: 68, w: 32, label: '6 Ω', labelPos: 'top' }
              ],
              blanks: [
                { label: 'R', sep: '=', unit: 'Ω' },
                { label: 'I', sep: '=', unit: 'A' },
                { label: 'V_1', sep: '=', unit: 'V' },
                { label: 'V_2', sep: '=', unit: 'V' },
                { label: 'I_1', sep: '=', unit: 'A' },
                { label: 'I_2', sep: '=', unit: 'A' }
              ],
              nodes: [],
              arrows: [
                { x: 38, y: 48, dir: 'right', arrowSide: 'bottom', label: 'I', labelPos: 'top' },
                { x: 136, y: 26, dir: 'right', arrowSide: 'bottom', label: 'I_1', labelPos: 'top' },
                { x: 136, y: 68, dir: 'right', arrowSide: 'bottom', label: 'I_2', labelPos: 'top' }
              ],
              spans: [
                { x1: 52, y1: 48, x2: 100, y2: 48, side: 'bottom', dist: 18, label: 'V_1' },
                { x1: 118, y1: 68, x2: 214, y2: 68, side: 'bottom', dist: 19, label: 'V_2' }
              ],
              texts: [{ x: 128, y: 140, text: '全抵抗 R' }]
            }
          }
        ]
      },
      /* ---------- Page 5: 解答（①②） ---------- */
      {
        id: 'circuit-ans-1',
        kind: 'answer-sheet',
        answer: true,
        caption: '解答（①電流・②電圧）',
        sections: [
          {
            title: '① 電流の大きさ',
            columns: 2,
            items: [
              {
                no: '(1)',
                answers: [
                  { label: 'P', value: '0.6 A' }, { label: 'Q', value: '0.6 A' },
                  { label: 'R', value: '0.6 A' }, { label: 'S', value: '0.6 A' }
                ],
                note: '直列回路ではどの点でも電流の大きさは等しい'
              },
              {
                no: '(2)',
                answers: [
                  { label: 'P', value: '1.5 A' }, { label: 'Q', value: '1.5 A' },
                  { label: 'R', value: '1.5 A' }, { label: 'S', value: '1.5 A' }
                ],
                note: '直列回路ではどの点でも電流の大きさは等しい'
              },
              {
                no: '(3)',
                answers: [
                  { label: 'P', value: '1.3 A' }, { label: 'Q', value: '0.5 A' },
                  { label: 'R', value: '0.8 A' }, { label: 'S', value: '1.3 A' },
                  { label: 'T', value: '1.3 A' }
                ],
                note: '並列の主幹＝0.5＋0.8＝1.3 A'
              },
              {
                no: '(4)',
                answers: [
                  { label: 'P', value: '1.1 A' }, { label: 'Q', value: '0.7 A' },
                  { label: 'R', value: '0.7 A' }, { label: 'S', value: '0.4 A' },
                  { label: 'T', value: '1.1 A' }
                ],
                note: '上枝＝1.1－0.4＝0.7 A'
              },
              {
                no: '(5)',
                answers: [
                  { label: 'P', value: '1.2 A' }, { label: 'Q', value: '1.2 A' },
                  { label: 'R', value: '1.2 A' }, { label: 'S', value: '0.7 A' },
                  { label: 'T', value: '0.5 A' }, { label: 'U', value: '0.5 A' },
                  { label: 'V', value: '1.2 A' }
                ],
                note: '主幹1.2 A＝上枝0.7 A＋下枝0.5 A'
              },
              {
                no: '(6)',
                answers: [
                  { label: 'P', value: '1.2 A' }, { label: 'Q', value: '0.4 A' },
                  { label: 'R', value: '0.4 A' }, { label: 'S', value: '0.8 A' },
                  { label: 'T', value: '1.2 A' }, { label: 'U', value: '1.2 A' }
                ],
                note: '直列の枝は電流が同じ。主幹＝0.4＋0.8＝1.2 A'
              },
              {
                no: '(7)',
                answers: [
                  { label: 'P', value: '0.6 A' }, { label: 'Q', value: '0.9 A' },
                  { label: 'R', value: '0.9 A' }, { label: 'S', value: '1.5 A' },
                  { label: 'T', value: '1.0 A' }, { label: 'U', value: '1.0 A' },
                  { label: 'V', value: '0.5 A' }, { label: 'W', value: '1.5 A' }
                ],
                note: '左並列0.6＋0.9＝中央S 1.5 A＝右並列1.0＋0.5'
              },
              {
                no: '(8)',
                answers: [
                  { label: 'P', value: '1.4 A' }, { label: 'Q', value: '1.4 A' },
                  { label: 'R', value: '0.3 A' }, { label: 'S', value: '0.6 A' },
                  { label: 'T', value: '0.5 A' }, { label: 'U', value: '0.5 A' },
                  { label: 'V', value: '1.1 A' }, { label: 'W', value: '1.4 A' },
                  { label: 'X', value: '1.4 A' }
                ],
                note: '下枝＝1.4－0.3－0.6＝0.5 A。合流点V＝0.6＋0.5＝1.1 A'
              }
            ]
          },
          {
            title: '② 電圧の大きさ',
            columns: 2,
            items: [
              {
                no: '(1)',
                answers: [
                  { label: 'QR間', value: '4 V' },
                  { label: 'PR間', value: '6 V' }
                ],
                note: '6－2＝4 V、直列の合計は電源電圧に等しい'
              },
              {
                no: '(2)',
                answers: [
                  { label: '電源', value: '8 V' },
                  { label: 'PR間', value: '8 V' }
                ],
                note: '直列の合計3.5＋4.5＝8 Vが電源電圧に等しい'
              },
              {
                no: '(3)',
                answers: [
                  { label: 'QR間', value: '6 V' },
                  { label: 'ST間', value: '6 V' },
                  { label: 'PU間', value: '6 V' }
                ],
                note: '並列の各枝の電圧は電源電圧に等しい'
              },
              {
                no: '(4)',
                answers: [
                  { label: '電源', value: '4.5 V' },
                  { label: 'QR間', value: '4.5 V' },
                  { label: 'PU間', value: '4.5 V' }
                ],
                note: '並列では各枝・電源の電圧がすべて等しい'
              },
              {
                no: '(5)',
                answers: [
                  { label: 'QR間', value: '5 V' },
                  { label: 'PR間', value: '8 V' },
                  { label: 'QS間', value: '9 V' },
                  { label: 'PS間', value: '12 V' }
                ],
                note: 'QR＝12－3－4＝5 V、PR＝3＋5＝8 V、QS＝5＋4＝9 V'
              },
              {
                no: '(6)',
                answers: [
                  { label: 'QR間', value: '9 V' },
                  { label: 'ST間', value: '9 V' },
                  { label: 'UV間', value: '9 V' },
                  { label: 'PW間', value: '9 V' }
                ],
                note: '並列の各枝の電圧は電源電圧に等しい'
              },
              {
                no: '(7)',
                answers: [
                  { label: 'RS間', value: '8 V' },
                  { label: 'TU間', value: '8 V' },
                  { label: 'QV間', value: '8 V' },
                  { label: 'PV間', value: '12 V' }
                ],
                note: '並列部＝12－4＝8 V（各枝とも8 V）、全体は12 V'
              },
              {
                no: '(8)',
                answers: [
                  { label: '電源', value: '6 V' },
                  { label: 'RS間', value: '3.5 V' },
                  { label: 'PV間', value: '6 V' }
                ],
                note: '下枝6 V＝電源電圧。RS間＝6－2.5＝3.5 V'
              }
            ]
          }
        ]
      },
      /* ---------- Page 6: 解答（③④） ---------- */
      {
        id: 'circuit-ans-2',
        kind: 'answer-sheet',
        answer: true,
        caption: '解答（③④オームの法則）',
        sections: [
          {
            title: '③ オームの法則（基本・直列）',
            columns: 2,
            varLabels: true,
            items: [
              {
                no: '(1)',
                answers: [{ label: 'I', value: '2 A' }],
                note: 'I＝V÷R＝6÷3＝2 A'
              },
              {
                no: '(2)',
                answers: [{ label: 'R', value: '4 Ω' }],
                note: 'R＝V÷I＝12÷3＝4 Ω'
              },
              {
                no: '(3)',
                answers: [{ label: 'V', value: '5 V' }],
                note: 'V＝I×R＝0.5×10＝5 V'
              },
              {
                no: '(4)',
                answers: [
                  { label: 'V', value: '8 V' },
                  { label: 'I', value: '2 A' }
                ],
                note: '単一抵抗の電圧は電源電圧8 V。I＝8÷4＝2 A'
              },
              {
                no: '(5)',
                answers: [
                  { label: 'V', value: '16 V' },
                  { label: 'R_1', value: '3 Ω' },
                  { label: 'R_2', value: '5 Ω' }
                ],
                note: 'V＝6＋10＝16 V、R₁＝6÷2＝3 Ω、R₂＝10÷2＝5 Ω'
              },
              {
                no: '(6)',
                answers: [
                  { label: 'I', value: '3 A' },
                  { label: 'V_1', value: '12 V' },
                  { label: 'V', value: '18 V' }
                ],
                note: 'I＝6÷2＝3 A、V₁＝3×4＝12 V、V＝6＋12＝18 V'
              },
              {
                no: '(7)',
                answers: [
                  { label: 'V_1', value: '6 V' },
                  { label: 'I', value: '3 A' },
                  { label: 'R_1', value: '4 Ω' },
                  { label: 'R', value: '6 Ω' }
                ],
                note: 'V₁＝18－12＝6 V、I＝6÷2＝3 A、R₁＝12÷3＝4 Ω、R＝2＋4＝6 Ω'
              },
              {
                no: '(8)',
                answers: [
                  { label: 'R', value: '5 Ω' },
                  { label: 'I', value: '3 A' },
                  { label: 'V_1', value: '6 V' },
                  { label: 'V_2', value: '9 V' }
                ],
                note: 'R＝2＋3＝5 Ω、I＝15÷5＝3 A、V₁＝3×2＝6 V、V₂＝3×3＝9 V'
              }
            ]
          },
          {
            title: '④ オームの法則（並列・混合）',
            columns: 2,
            varLabels: true,
            items: [
              {
                no: '(9)',
                answers: [
                  { label: 'I_1', value: '2 A' },
                  { label: 'I_2', value: '1 A' },
                  { label: 'I', value: '3 A' }
                ],
                note: 'I₁＝6÷3＝2 A、I₂＝6÷6＝1 A、I＝2＋1＝3 A'
              },
              {
                no: '(10)',
                answers: [
                  { label: 'I_1', value: '2 A' },
                  { label: 'V', value: '12 V' },
                  { label: 'R_1', value: '6 Ω' }
                ],
                note: 'I₁＝5－3＝2 A、V＝3×4＝12 V、R₁＝12÷2＝6 Ω'
              },
              {
                no: '(11)',
                answers: [
                  { label: 'I', value: '3 A' },
                  { label: 'V', value: '6 V' },
                  { label: 'R_1', value: '3 Ω' },
                  { label: 'R_2', value: '6 Ω' },
                  { label: 'R', value: '2 Ω' }
                ],
                note: 'I＝2＋1＝3 A、V＝6 V、R₁＝6÷2＝3 Ω、R₂＝6÷1＝6 Ω、R＝6÷3＝2 Ω'
              },
              {
                no: '(12)',
                answers: [
                  { label: 'V', value: '12 V' },
                  { label: 'I_1', value: '2 A' },
                  { label: 'I', value: '5 A' },
                  { label: 'R_1', value: '4 Ω' },
                  { label: 'R', value: '2.4 Ω' }
                ],
                note: 'V＝12 V、I₁＝12÷6＝2 A、I＝3＋2＝5 A、R₁＝12÷3＝4 Ω、R＝12÷5＝2.4 Ω'
              },
              {
                no: '(13)',
                answers: [
                  { label: 'V_2', value: '6 V' },
                  { label: 'I_2', value: '2 A' },
                  { label: 'I_1', value: '3 A' },
                  { label: 'V_1', value: '6 V' },
                  { label: 'V', value: '12 V' },
                  { label: 'R', value: '4 Ω' }
                ],
                note: 'V₂＝1×6＝6 V、I₂＝6÷3＝2 A、I₁＝1＋2＝3 A、V₁＝3×2＝6 V、V＝12 V、R＝12÷3＝4 Ω'
              },
              {
                no: '(14)',
                answers: [
                  { label: 'R', value: '6 Ω' },
                  { label: 'I', value: '3 A' },
                  { label: 'V_1', value: '6 V' },
                  { label: 'V_2', value: '12 V' },
                  { label: 'I_1', value: '1 A' },
                  { label: 'I_2', value: '2 A' }
                ],
                note: '並列合成4 Ω、R＝2＋4＝6 Ω、I＝18÷6＝3 A、V₁＝6 V、V₂＝12 V、I₁＝1 A、I₂＝2 A'
              }
            ]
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
