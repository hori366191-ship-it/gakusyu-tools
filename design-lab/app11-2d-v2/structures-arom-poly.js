/*
 * 統一 2D 有機反応マップ（design-lab/app11-2d-v2）— 後半 45 物質の完全構造式
 *  ・島② 芳香族化合物 30 物質
 *  ・島⑥ 高分子・単量体 15 物質
 *
 * すべて type:"custom" / mode:"expanded"、全原子 h:0・全座標明示。
 * ベンゼン環のケクレ二重結合は ring:true と ringCenter を明示する。
 * 高分子は繰り返し単位を全原子展開し、両端に開放単結合（ダミー端点）と
 * polymerBracket:{x1,x2,yTop,yBottom,sub:"n"} を付与する。
 *
 * 描画は ../../site/shared/organic-structure.js の createRenderer をそのまま使う。
 * 検証は同ディレクトリの verify-structures-arom-poly.cjs。
 */
(function (root, factory) {
  var map = factory();
  if (typeof module === 'object' && module.exports) module.exports = map;
  if (root) {
    root.RP2DV2_STRUCTURES = Object.assign(root.RP2DV2_STRUCTURES || {}, map);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  return {
 "hexachlorocyclohexane": {
  "formula": "C6H6Cl6",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 420,
   "height": 260,
   "atoms": [
    {
     "el": "C",
     "x": 220,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 60,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "Cl",
     "x": 278,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 248.68,
     "y": 170.96,
     "h": 0
    },
    {
     "el": "Cl",
     "x": 209,
     "y": 249.51,
     "h": 0
    },
    {
     "el": "H",
     "x": 158.87,
     "y": 244.6,
     "h": 0
    },
    {
     "el": "Cl",
     "x": 71,
     "y": 249.51,
     "h": 0
    },
    {
     "el": "H",
     "x": 50.19,
     "y": 203.64,
     "h": 0
    },
    {
     "el": "Cl",
     "x": 2,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 31.32,
     "y": 89.04,
     "h": 0
    },
    {
     "el": "Cl",
     "x": 71,
     "y": 10.49,
     "h": 0
    },
    {
     "el": "H",
     "x": 121.13,
     "y": 15.4,
     "h": 0
    },
    {
     "el": "Cl",
     "x": 209,
     "y": 10.49,
     "h": 0
    },
    {
     "el": "H",
     "x": 229.81,
     "y": 56.36,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 0,
     "b": 7,
     "order": 1
    },
    {
     "a": 1,
     "b": 8,
     "order": 1
    },
    {
     "a": 1,
     "b": 9,
     "order": 1
    },
    {
     "a": 2,
     "b": 10,
     "order": 1
    },
    {
     "a": 2,
     "b": 11,
     "order": 1
    },
    {
     "a": 3,
     "b": 12,
     "order": 1
    },
    {
     "a": 3,
     "b": 13,
     "order": 1
    },
    {
     "a": 4,
     "b": 14,
     "order": 1
    },
    {
     "a": 4,
     "b": 15,
     "order": 1
    },
    {
     "a": 5,
     "b": 16,
     "order": 1
    },
    {
     "a": 5,
     "b": 17,
     "order": 1
    }
   ]
  }
 },
 "benzene": {
  "formula": "C6H6",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 420,
   "height": 260,
   "atoms": [
    {
     "el": "C",
     "x": 220,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 60,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "H",
     "x": 268,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 12,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 19.15,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 19.15,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 1,
     "b": 7,
     "order": 1
    },
    {
     "a": 2,
     "b": 8,
     "order": 1
    },
    {
     "a": 3,
     "b": 9,
     "order": 1
    },
    {
     "a": 4,
     "b": 10,
     "order": 1
    },
    {
     "a": 5,
     "b": 11,
     "order": 1
    }
   ]
  }
 },
 "chlorobenzene": {
  "formula": "C6H5Cl",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 420,
   "height": 260,
   "atoms": [
    {
     "el": "C",
     "x": 220,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 60,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "Cl",
     "x": 275,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 12,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 19.15,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 19.15,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 1,
     "b": 7,
     "order": 1
    },
    {
     "a": 2,
     "b": 8,
     "order": 1
    },
    {
     "a": 3,
     "b": 9,
     "order": 1
    },
    {
     "a": 4,
     "b": 10,
     "order": 1
    },
    {
     "a": 5,
     "b": 11,
     "order": 1
    }
   ]
  }
 },
 "benzenesulfonic-acid": {
  "formula": "C6H6O3S",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 460,
   "height": 260,
   "atoms": [
    {
     "el": "C",
     "x": 220,
     "y": 150,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 219.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 219.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 60,
     "y": 150,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 80.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 80.72,
     "h": 0
    },
    {
     "el": "S",
     "x": 275,
     "y": 150,
     "h": 0
    },
    {
     "el": "O",
     "x": 290.22,
     "y": 189.15,
     "h": 0
    },
    {
     "el": "O",
     "x": 290.22,
     "y": 110.85,
     "h": 0
    },
    {
     "el": "O",
     "x": 319,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 357,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 260.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 260.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 12,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 39.15,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 39.15,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 6,
     "b": 7,
     "order": 2
    },
    {
     "a": 6,
     "b": 8,
     "order": 2
    },
    {
     "a": 6,
     "b": 9,
     "order": 1
    },
    {
     "a": 9,
     "b": 10,
     "order": 1
    },
    {
     "a": 1,
     "b": 11,
     "order": 1
    },
    {
     "a": 2,
     "b": 12,
     "order": 1
    },
    {
     "a": 3,
     "b": 13,
     "order": 1
    },
    {
     "a": 4,
     "b": 14,
     "order": 1
    },
    {
     "a": 5,
     "b": 15,
     "order": 1
    }
   ]
  }
 },
 "cumene": {
  "formula": "C9H12",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 420,
   "height": 260,
   "atoms": [
    {
     "el": "C",
     "x": 220,
     "y": 160,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 229.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 229.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 60,
     "y": 160,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 90.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 90.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 270,
     "y": 160,
     "h": 0
    },
    {
     "el": "C",
     "x": 298.68,
     "y": 119.04,
     "h": 0
    },
    {
     "el": "H",
     "x": 323.91,
     "y": 83,
     "h": 0
    },
    {
     "el": "H",
     "x": 341.18,
     "y": 130.43,
     "h": 0
    },
    {
     "el": "H",
     "x": 273.44,
     "y": 83,
     "h": 0
    },
    {
     "el": "C",
     "x": 298.68,
     "y": 200.96,
     "h": 0
    },
    {
     "el": "H",
     "x": 323.91,
     "y": 237,
     "h": 0
    },
    {
     "el": "H",
     "x": 273.44,
     "y": 237,
     "h": 0
    },
    {
     "el": "H",
     "x": 341.18,
     "y": 189.57,
     "h": 0
    },
    {
     "el": "H",
     "x": 316,
     "y": 160,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 270.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 270.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 12,
     "y": 160,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 49.15,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 49.15,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 160
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 160
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 160
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 160
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 160
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 160
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 6,
     "b": 7,
     "order": 1
    },
    {
     "a": 7,
     "b": 8,
     "order": 1
    },
    {
     "a": 7,
     "b": 9,
     "order": 1
    },
    {
     "a": 7,
     "b": 10,
     "order": 1
    },
    {
     "a": 6,
     "b": 11,
     "order": 1
    },
    {
     "a": 11,
     "b": 12,
     "order": 1
    },
    {
     "a": 11,
     "b": 13,
     "order": 1
    },
    {
     "a": 11,
     "b": 14,
     "order": 1
    },
    {
     "a": 6,
     "b": 15,
     "order": 1
    },
    {
     "a": 1,
     "b": 16,
     "order": 1
    },
    {
     "a": 2,
     "b": 17,
     "order": 1
    },
    {
     "a": 3,
     "b": 18,
     "order": 1
    },
    {
     "a": 4,
     "b": 19,
     "order": 1
    },
    {
     "a": 5,
     "b": 20,
     "order": 1
    }
   ]
  }
 },
 "phenol": {
  "formula": "C6H6O",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 420,
   "height": 260,
   "atoms": [
    {
     "el": "C",
     "x": 220,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 60,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "O",
     "x": 270,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 307.57,
     "y": 116.28,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 12,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 19.15,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 19.15,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 6,
     "b": 7,
     "order": 1
    },
    {
     "a": 1,
     "b": 8,
     "order": 1
    },
    {
     "a": 2,
     "b": 9,
     "order": 1
    },
    {
     "a": 3,
     "b": 10,
     "order": 1
    },
    {
     "a": 4,
     "b": 11,
     "order": 1
    },
    {
     "a": 5,
     "b": 12,
     "order": 1
    }
   ]
  }
 },
 "sodium-phenoxide": {
  "formula": "C6H5NaO",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 420,
   "height": 260,
   "atoms": [
    {
     "el": "C",
     "x": 220,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 60,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "O",
     "x": 270,
     "y": 130,
     "h": 0,
     "charge": "-"
    },
    {
     "el": "Na",
     "x": 300,
     "y": 210,
     "h": 0,
     "charge": "+",
     "skipValence": true
    },
    {
     "el": "H",
     "x": 204,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 12,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 19.15,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 19.15,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 1,
     "b": 8,
     "order": 1
    },
    {
     "a": 2,
     "b": 9,
     "order": 1
    },
    {
     "a": 3,
     "b": 10,
     "order": 1
    },
    {
     "a": 4,
     "b": 11,
     "order": 1
    },
    {
     "a": 5,
     "b": 12,
     "order": 1
    }
   ]
  }
 },
 "salicylic-acid": {
  "formula": "C7H6O3",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 420,
   "height": 260,
   "atoms": [
    {
     "el": "C",
     "x": 260,
     "y": 150,
     "h": 0
    },
    {
     "el": "C",
     "x": 220,
     "y": 219.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 140,
     "y": 219.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 150,
     "h": 0
    },
    {
     "el": "C",
     "x": 140,
     "y": 80.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 220,
     "y": 80.72,
     "h": 0
    },
    {
     "el": "O",
     "x": 310,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 347.57,
     "y": 136.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 245,
     "y": 262.58,
     "h": 0
    },
    {
     "el": "O",
     "x": 203.79,
     "y": 270.69,
     "h": 0
    },
    {
     "el": "O",
     "x": 282.87,
     "y": 280.74,
     "h": 0
    },
    {
     "el": "H",
     "x": 317.13,
     "y": 297.17,
     "h": 0
    },
    {
     "el": "H",
     "x": 116,
     "y": 260.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 52,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 116,
     "y": 39.15,
     "h": 0
    },
    {
     "el": "H",
     "x": 244,
     "y": 39.15,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 180,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 180,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 180,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 180,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 180,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 180,
      "y": 150
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 6,
     "b": 7,
     "order": 1
    },
    {
     "a": 1,
     "b": 8,
     "order": 1
    },
    {
     "a": 8,
     "b": 9,
     "order": 2
    },
    {
     "a": 8,
     "b": 10,
     "order": 1
    },
    {
     "a": 10,
     "b": 11,
     "order": 1
    },
    {
     "a": 2,
     "b": 12,
     "order": 1
    },
    {
     "a": 3,
     "b": 13,
     "order": 1
    },
    {
     "a": 4,
     "b": 14,
     "order": 1
    },
    {
     "a": 5,
     "b": 15,
     "order": 1
    }
   ]
  }
 },
 "nitrobenzene": {
  "formula": "C6H5NO2",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 420,
   "height": 260,
   "atoms": [
    {
     "el": "C",
     "x": 220,
     "y": 150,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 219.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 219.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 60,
     "y": 150,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 80.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 80.72,
     "h": 0
    },
    {
     "el": "N",
     "x": 270,
     "y": 150,
     "h": 0,
     "charge": "+"
    },
    {
     "el": "O",
     "x": 294.09,
     "y": 184.41,
     "h": 0
    },
    {
     "el": "O",
     "x": 294.09,
     "y": 115.59,
     "h": 0,
     "charge": "-"
    },
    {
     "el": "H",
     "x": 204,
     "y": 260.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 260.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 12,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 39.15,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 39.15,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 6,
     "b": 7,
     "order": 2
    },
    {
     "a": 6,
     "b": 8,
     "order": 1
    },
    {
     "a": 1,
     "b": 9,
     "order": 1
    },
    {
     "a": 2,
     "b": 10,
     "order": 1
    },
    {
     "a": 3,
     "b": 11,
     "order": 1
    },
    {
     "a": 4,
     "b": 12,
     "order": 1
    },
    {
     "a": 5,
     "b": 13,
     "order": 1
    }
   ]
  }
 },
 "aniline": {
  "formula": "C6H7N",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 420,
   "height": 260,
   "atoms": [
    {
     "el": "C",
     "x": 220,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 60,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "N",
     "x": 270,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 294.86,
     "y": 161.33,
     "h": 0
    },
    {
     "el": "H",
     "x": 294.86,
     "y": 98.67,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 12,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 19.15,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 19.15,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 6,
     "b": 7,
     "order": 1
    },
    {
     "a": 6,
     "b": 8,
     "order": 1
    },
    {
     "a": 1,
     "b": 9,
     "order": 1
    },
    {
     "a": 2,
     "b": 10,
     "order": 1
    },
    {
     "a": 3,
     "b": 11,
     "order": 1
    },
    {
     "a": 4,
     "b": 12,
     "order": 1
    },
    {
     "a": 5,
     "b": 13,
     "order": 1
    }
   ]
  }
 },
 "acetanilide": {
  "formula": "C8H9NO",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 440,
   "height": 300,
   "atoms": [
    {
     "el": "C",
     "x": 220,
     "y": 150,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 219.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 219.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 60,
     "y": 150,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 80.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 80.72,
     "h": 0
    },
    {
     "el": "N",
     "x": 272,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 308.86,
     "y": 129.86,
     "h": 0
    },
    {
     "el": "C",
     "x": 272,
     "y": 200,
     "h": 0
    },
    {
     "el": "O",
     "x": 272,
     "y": 242,
     "h": 0
    },
    {
     "el": "C",
     "x": 322,
     "y": 200,
     "h": 0
    },
    {
     "el": "H",
     "x": 366,
     "y": 200,
     "h": 0
    },
    {
     "el": "H",
     "x": 337.05,
     "y": 241.35,
     "h": 0
    },
    {
     "el": "H",
     "x": 337.05,
     "y": 158.65,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 260.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 260.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 12,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 39.15,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 39.15,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 150
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 6,
     "b": 7,
     "order": 1
    },
    {
     "a": 6,
     "b": 8,
     "order": 1
    },
    {
     "a": 8,
     "b": 9,
     "order": 2
    },
    {
     "a": 8,
     "b": 10,
     "order": 1
    },
    {
     "a": 10,
     "b": 11,
     "order": 1
    },
    {
     "a": 10,
     "b": 12,
     "order": 1
    },
    {
     "a": 10,
     "b": 13,
     "order": 1
    },
    {
     "a": 1,
     "b": 14,
     "order": 1
    },
    {
     "a": 2,
     "b": 15,
     "order": 1
    },
    {
     "a": 3,
     "b": 16,
     "order": 1
    },
    {
     "a": 4,
     "b": 17,
     "order": 1
    },
    {
     "a": 5,
     "b": 18,
     "order": 1
    }
   ]
  }
 },
 "benzenediazonium-chloride": {
  "formula": "C6H5ClN2",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 440,
   "height": 260,
   "atoms": [
    {
     "el": "C",
     "x": 220,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 60,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "N",
     "x": 270,
     "y": 130,
     "h": 0,
     "charge": "+"
    },
    {
     "el": "N",
     "x": 316,
     "y": 130,
     "h": 0
    },
    {
     "el": "Cl",
     "x": 360,
     "y": 176,
     "h": 0,
     "charge": "-"
    },
    {
     "el": "H",
     "x": 204,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 12,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 19.15,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 19.15,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 6,
     "b": 7,
     "order": 3
    },
    {
     "a": 1,
     "b": 9,
     "order": 1
    },
    {
     "a": 2,
     "b": 10,
     "order": 1
    },
    {
     "a": 3,
     "b": 11,
     "order": 1
    },
    {
     "a": 4,
     "b": 12,
     "order": 1
    },
    {
     "a": 5,
     "b": 13,
     "order": 1
    }
   ]
  }
 },
 "p-hydroxyazobenzene": {
  "formula": "C12H10N2O",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 700,
   "height": 220,
   "atoms": [
    {
     "el": "C",
     "x": 80,
     "y": 0,
     "h": 0
    },
    {
     "el": "C",
     "x": 40,
     "y": 69.28,
     "h": 0
    },
    {
     "el": "C",
     "x": -40,
     "y": 69.28,
     "h": 0
    },
    {
     "el": "C",
     "x": -80,
     "y": 0,
     "h": 0
    },
    {
     "el": "C",
     "x": -40,
     "y": -69.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 40,
     "y": -69.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 400,
     "y": 0,
     "h": 0
    },
    {
     "el": "C",
     "x": 360,
     "y": 69.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 280,
     "y": 69.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 240,
     "y": 0,
     "h": 0
    },
    {
     "el": "C",
     "x": 280,
     "y": -69.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 360,
     "y": -69.28,
     "h": 0
    },
    {
     "el": "O",
     "x": -130,
     "y": 0,
     "h": 0
    },
    {
     "el": "H",
     "x": -170,
     "y": 0,
     "h": 0
    },
    {
     "el": "N",
     "x": 130,
     "y": 0,
     "h": 0
    },
    {
     "el": "N",
     "x": 176,
     "y": 0,
     "h": 0
    },
    {
     "el": "H",
     "x": 64,
     "y": 110.85,
     "h": 0
    },
    {
     "el": "H",
     "x": -64,
     "y": 110.85,
     "h": 0
    },
    {
     "el": "H",
     "x": -64,
     "y": -110.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 64,
     "y": -110.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 448,
     "y": 0,
     "h": 0
    },
    {
     "el": "H",
     "x": 384,
     "y": 110.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 256,
     "y": 110.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 256,
     "y": -110.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 384,
     "y": -110.85,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 0,
      "y": 0
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 0,
      "y": 0
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 0,
      "y": 0
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 0,
      "y": 0
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 0,
      "y": 0
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 0,
      "y": 0
     }
    },
    {
     "a": 6,
     "b": 7,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 320,
      "y": 0
     }
    },
    {
     "a": 7,
     "b": 8,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 320,
      "y": 0
     }
    },
    {
     "a": 8,
     "b": 9,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 320,
      "y": 0
     }
    },
    {
     "a": 9,
     "b": 10,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 320,
      "y": 0
     }
    },
    {
     "a": 10,
     "b": 11,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 320,
      "y": 0
     }
    },
    {
     "a": 11,
     "b": 6,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 320,
      "y": 0
     }
    },
    {
     "a": 3,
     "b": 12,
     "order": 1
    },
    {
     "a": 12,
     "b": 13,
     "order": 1
    },
    {
     "a": 0,
     "b": 14,
     "order": 1
    },
    {
     "a": 14,
     "b": 15,
     "order": 2
    },
    {
     "a": 9,
     "b": 15,
     "order": 1
    },
    {
     "a": 1,
     "b": 16,
     "order": 1
    },
    {
     "a": 2,
     "b": 17,
     "order": 1
    },
    {
     "a": 4,
     "b": 18,
     "order": 1
    },
    {
     "a": 5,
     "b": 19,
     "order": 1
    },
    {
     "a": 6,
     "b": 20,
     "order": 1
    },
    {
     "a": 7,
     "b": 21,
     "order": 1
    },
    {
     "a": 8,
     "b": 22,
     "order": 1
    },
    {
     "a": 10,
     "b": 23,
     "order": 1
    },
    {
     "a": 11,
     "b": 24,
     "order": 1
    }
   ]
  }
 },
 "benzoic-acid": {
  "formula": "C7H6O2",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 420,
   "height": 260,
   "atoms": [
    {
     "el": "C",
     "x": 220,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 199.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 60,
     "y": 130,
     "h": 0
    },
    {
     "el": "C",
     "x": 100,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 60.72,
     "h": 0
    },
    {
     "el": "C",
     "x": 270,
     "y": 130,
     "h": 0
    },
    {
     "el": "O",
     "x": 270,
     "y": 172,
     "h": 0
    },
    {
     "el": "O",
     "x": 270,
     "y": 88,
     "h": 0
    },
    {
     "el": "H",
     "x": 305.1,
     "y": 68.82,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 240.85,
     "h": 0
    },
    {
     "el": "H",
     "x": 12,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 76,
     "y": 19.15,
     "h": 0
    },
    {
     "el": "H",
     "x": 204,
     "y": 19.15,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 140,
      "y": 130
     }
    },
    {
     "a": 0,
     "b": 6,
     "order": 1
    },
    {
     "a": 6,
     "b": 7,
     "order": 2
    },
    {
     "a": 6,
     "b": 8,
     "order": 1
    },
    {
     "a": 8,
     "b": 9,
     "order": 1
    },
    {
     "a": 1,
     "b": 10,
     "order": 1
    },
    {
     "a": 2,
     "b": 11,
     "order": 1
    },
    {
     "a": 3,
     "b": 12,
     "order": 1
    },
    {
     "a": 4,
     "b": 13,
     "order": 1
    },
    {
     "a": 5,
     "b": 14,
     "order": 1
    }
   ]
  }
 },
 "cumene-hydroperoxide": {
  "formula": "C9H12O2",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 519,
   "height": 312,
   "atoms": [
    {
     "el": "C",
     "x": 270,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 130,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 266,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 68,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 266,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "C",
     "x": 342,
     "y": 150,
     "h": 0
    },
    {
     "el": "C",
     "x": 330.19,
     "y": 216.97,
     "h": 0
    },
    {
     "el": "H",
     "x": 321.51,
     "y": 266.21,
     "h": 0
    },
    {
     "el": "H",
     "x": 283.21,
     "y": 199.87,
     "h": 0
    },
    {
     "el": "H",
     "x": 380.19,
     "y": 216.97,
     "h": 0
    },
    {
     "el": "C",
     "x": 330.19,
     "y": 83.03,
     "h": 0
    },
    {
     "el": "H",
     "x": 321.51,
     "y": 33.79,
     "h": 0
    },
    {
     "el": "H",
     "x": 380.19,
     "y": 83.03,
     "h": 0
    },
    {
     "el": "H",
     "x": 283.21,
     "y": 100.13,
     "h": 0
    },
    {
     "el": "O",
     "x": 408,
     "y": 150,
     "h": 0
    },
    {
     "el": "O",
     "x": 461.69,
     "y": 119,
     "h": 0
    },
    {
     "el": "H",
     "x": 506.73,
     "y": 93,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 6,
     "order": 1
    },
    {
     "a": 2,
     "b": 7,
     "order": 1
    },
    {
     "a": 3,
     "b": 8,
     "order": 1
    },
    {
     "a": 4,
     "b": 9,
     "order": 1
    },
    {
     "a": 5,
     "b": 10,
     "order": 1
    },
    {
     "a": 0,
     "b": 11,
     "order": 1
    },
    {
     "a": 11,
     "b": 12,
     "order": 1
    },
    {
     "a": 12,
     "b": 13,
     "order": 1
    },
    {
     "a": 12,
     "b": 14,
     "order": 1
    },
    {
     "a": 12,
     "b": 15,
     "order": 1
    },
    {
     "a": 11,
     "b": 16,
     "order": 1
    },
    {
     "a": 16,
     "b": 17,
     "order": 1
    },
    {
     "a": 16,
     "b": 18,
     "order": 1
    },
    {
     "a": 16,
     "b": 19,
     "order": 1
    },
    {
     "a": 11,
     "b": 20,
     "order": 1
    },
    {
     "a": 20,
     "b": 21,
     "order": 1
    },
    {
     "a": 21,
     "b": 22,
     "order": 1
    }
   ]
  }
 },
 "2,4,6-tribromophenol": {
  "formula": "C6H3Br3O",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 392,
   "height": 326,
   "atoms": [
    {
     "el": "C",
     "x": 270,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 130,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 134,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "O",
     "x": 338,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 370.12,
     "y": 195.87,
     "h": 0
    },
    {
     "el": "Br",
     "x": 271,
     "y": 272.98,
     "h": 0
    },
    {
     "el": "Br",
     "x": 58,
     "y": 150,
     "h": 0
    },
    {
     "el": "Br",
     "x": 271,
     "y": 27.02,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 6,
     "order": 1
    },
    {
     "a": 4,
     "b": 7,
     "order": 1
    },
    {
     "a": 0,
     "b": 8,
     "order": 1
    },
    {
     "a": 8,
     "b": 9,
     "order": 1
    },
    {
     "a": 1,
     "b": 10,
     "order": 1
    },
    {
     "a": 3,
     "b": 11,
     "order": 1
    },
    {
     "a": 5,
     "b": 12,
     "order": 1
    }
   ]
  }
 },
 "picric-acid": {
  "formula": "C6H3N3O7",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 420,
   "height": 423,
   "atoms": [
    {
     "el": "C",
     "x": 270,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 130,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 134,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "O",
     "x": 338,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 370.12,
     "y": 195.87,
     "h": 0
    },
    {
     "el": "N",
     "x": 271,
     "y": 272.98,
     "h": 0,
     "charge": "+"
    },
    {
     "el": "O",
     "x": 243,
     "y": 321.47,
     "h": 0
    },
    {
     "el": "O",
     "x": 327,
     "y": 272.98,
     "h": 0,
     "charge": "-"
    },
    {
     "el": "N",
     "x": 58,
     "y": 150,
     "h": 0,
     "charge": "+"
    },
    {
     "el": "O",
     "x": 30,
     "y": 101.5,
     "h": 0
    },
    {
     "el": "O",
     "x": 30,
     "y": 198.5,
     "h": 0,
     "charge": "-"
    },
    {
     "el": "N",
     "x": 271,
     "y": 27.02,
     "h": 0,
     "charge": "+"
    },
    {
     "el": "O",
     "x": 327,
     "y": 27.02,
     "h": 0
    },
    {
     "el": "O",
     "x": 243,
     "y": -21.47,
     "h": 0,
     "charge": "-"
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 6,
     "order": 1
    },
    {
     "a": 4,
     "b": 7,
     "order": 1
    },
    {
     "a": 0,
     "b": 8,
     "order": 1
    },
    {
     "a": 8,
     "b": 9,
     "order": 1
    },
    {
     "a": 1,
     "b": 10,
     "order": 1
    },
    {
     "a": 10,
     "b": 11,
     "order": 2
    },
    {
     "a": 10,
     "b": 12,
     "order": 1
    },
    {
     "a": 3,
     "b": 13,
     "order": 1
    },
    {
     "a": 13,
     "b": 14,
     "order": 2
    },
    {
     "a": 13,
     "b": 15,
     "order": 1
    },
    {
     "a": 5,
     "b": 16,
     "order": 1
    },
    {
     "a": 16,
     "b": 17,
     "order": 2
    },
    {
     "a": 16,
     "b": 18,
     "order": 1
    }
   ]
  }
 },
 "methyl-salicylate": {
  "formula": "C8H8O3",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 459,
   "height": 398,
   "atoms": [
    {
     "el": "C",
     "x": 270,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 130,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 134,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 68,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 266,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "C",
     "x": 344,
     "y": 150,
     "h": 0
    },
    {
     "el": "O",
     "x": 374.74,
     "y": 199.19,
     "h": 0
    },
    {
     "el": "O",
     "x": 374.74,
     "y": 100.81,
     "h": 0
    },
    {
     "el": "C",
     "x": 409.71,
     "y": 44.84,
     "h": 0
    },
    {
     "el": "H",
     "x": 436.21,
     "y": 2.44,
     "h": 0
    },
    {
     "el": "H",
     "x": 446.87,
     "y": 78.3,
     "h": 0
    },
    {
     "el": "H",
     "x": 363.35,
     "y": 26.11,
     "h": 0
    },
    {
     "el": "O",
     "x": 269,
     "y": 269.51,
     "h": 0
    },
    {
     "el": "H",
     "x": 245.33,
     "y": 320.26,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 6,
     "order": 1
    },
    {
     "a": 3,
     "b": 7,
     "order": 1
    },
    {
     "a": 4,
     "b": 8,
     "order": 1
    },
    {
     "a": 5,
     "b": 9,
     "order": 1
    },
    {
     "a": 0,
     "b": 10,
     "order": 1
    },
    {
     "a": 10,
     "b": 11,
     "order": 2
    },
    {
     "a": 10,
     "b": 12,
     "order": 1
    },
    {
     "a": 12,
     "b": 13,
     "order": 1
    },
    {
     "a": 13,
     "b": 14,
     "order": 1
    },
    {
     "a": 13,
     "b": 15,
     "order": 1
    },
    {
     "a": 13,
     "b": 16,
     "order": 1
    },
    {
     "a": 1,
     "b": 17,
     "order": 1
    },
    {
     "a": 17,
     "b": 18,
     "order": 1
    }
   ]
  }
 },
 "aspirin": {
  "formula": "C9H8O4",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 431,
   "height": 422,
   "atoms": [
    {
     "el": "C",
     "x": 270,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 130,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 134,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 68,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 266,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "C",
     "x": 344,
     "y": 150,
     "h": 0
    },
    {
     "el": "O",
     "x": 374.74,
     "y": 199.19,
     "h": 0
    },
    {
     "el": "O",
     "x": 374.74,
     "y": 100.81,
     "h": 0
    },
    {
     "el": "H",
     "x": 402.29,
     "y": 56.71,
     "h": 0
    },
    {
     "el": "O",
     "x": 269,
     "y": 269.51,
     "h": 0
    },
    {
     "el": "C",
     "x": 303,
     "y": 328.4,
     "h": 0
    },
    {
     "el": "O",
     "x": 272.26,
     "y": 377.59,
     "h": 0
    },
    {
     "el": "C",
     "x": 368.96,
     "y": 326.1,
     "h": 0
    },
    {
     "el": "H",
     "x": 418.93,
     "y": 324.35,
     "h": 0
    },
    {
     "el": "H",
     "x": 362,
     "y": 375.61,
     "h": 0
    },
    {
     "el": "H",
     "x": 358.56,
     "y": 277.19,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 6,
     "order": 1
    },
    {
     "a": 3,
     "b": 7,
     "order": 1
    },
    {
     "a": 4,
     "b": 8,
     "order": 1
    },
    {
     "a": 5,
     "b": 9,
     "order": 1
    },
    {
     "a": 0,
     "b": 10,
     "order": 1
    },
    {
     "a": 10,
     "b": 11,
     "order": 2
    },
    {
     "a": 10,
     "b": 12,
     "order": 1
    },
    {
     "a": 12,
     "b": 13,
     "order": 1
    },
    {
     "a": 1,
     "b": 14,
     "order": 1
    },
    {
     "a": 14,
     "b": 15,
     "order": 1
    },
    {
     "a": 15,
     "b": 16,
     "order": 2
    },
    {
     "a": 15,
     "b": 17,
     "order": 1
    },
    {
     "a": 17,
     "b": 18,
     "order": 1
    },
    {
     "a": 17,
     "b": 19,
     "order": 1
    },
    {
     "a": 17,
     "b": 20,
     "order": 1
    }
   ]
  }
 },
 "phenolphthalein": {
  "formula": "C20H14O4",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 480,
   "height": 679,
   "atoms": [
    {
     "el": "C",
     "x": 260,
     "y": 300,
     "h": 0
    },
    {
     "el": "C",
     "x": 194,
     "y": 286,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 161,
     "y": 343.16,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 95,
     "y": 343.16,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 62,
     "y": 286,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 95,
     "y": 228.84,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 161,
     "y": 228.84,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 194.58,
     "y": 385.28,
     "h": 0
    },
    {
     "el": "H",
     "x": 65,
     "y": 395.12,
     "h": 0
    },
    {
     "el": "H",
     "x": 2,
     "y": 286,
     "h": 0
    },
    {
     "el": "H",
     "x": 65,
     "y": 176.88,
     "h": 0
    },
    {
     "el": "C",
     "x": 194,
     "y": 171.68,
     "h": 0
    },
    {
     "el": "O",
     "x": 164.89,
     "y": 116.94,
     "h": 0
    },
    {
     "el": "O",
     "x": 231,
     "y": 238,
     "h": 0
    },
    {
     "el": "C",
     "x": 272.5,
     "y": 229.09,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 221.94,
     "y": 186.67,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 233.4,
     "y": 121.67,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 295.42,
     "y": 99.1,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 345.98,
     "y": 141.52,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 334.52,
     "y": 206.52,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 156.79,
     "y": 202.13,
     "h": 0
    },
    {
     "el": "H",
     "x": 187.44,
     "y": 83.11,
     "h": 0
    },
    {
     "el": "H",
     "x": 402.36,
     "y": 121,
     "h": 0
    },
    {
     "el": "H",
     "x": 380.49,
     "y": 245.09,
     "h": 0
    },
    {
     "el": "O",
     "x": 307.23,
     "y": 32.13,
     "h": 0
    },
    {
     "el": "H",
     "x": 357.99,
     "y": 8.47,
     "h": 0
    },
    {
     "el": "C",
     "x": 272.5,
     "y": 370.91,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 334.52,
     "y": 393.48,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 345.98,
     "y": 458.48,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 295.42,
     "y": 500.9,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 233.4,
     "y": 478.33,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 221.94,
     "y": 413.33,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 380.49,
     "y": 354.91,
     "h": 0
    },
    {
     "el": "H",
     "x": 402.36,
     "y": 479,
     "h": 0
    },
    {
     "el": "H",
     "x": 187.44,
     "y": 516.89,
     "h": 0
    },
    {
     "el": "H",
     "x": 165.56,
     "y": 392.81,
     "h": 0
    },
    {
     "el": "O",
     "x": 307.23,
     "y": 567.87,
     "h": 0
    },
    {
     "el": "H",
     "x": 267.63,
     "y": 607.47,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 1,
     "b": 2,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 128,
      "y": 286
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 128,
      "y": 286
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 128,
      "y": 286
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 128,
      "y": 286
     }
    },
    {
     "a": 5,
     "b": 6,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 128,
      "y": 286
     }
    },
    {
     "a": 6,
     "b": 1,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 128,
      "y": 286
     }
    },
    {
     "a": 0,
     "b": 1,
     "order": 1
    },
    {
     "a": 2,
     "b": 7,
     "order": 1
    },
    {
     "a": 3,
     "b": 8,
     "order": 1
    },
    {
     "a": 4,
     "b": 9,
     "order": 1
    },
    {
     "a": 5,
     "b": 10,
     "order": 1
    },
    {
     "a": 6,
     "b": 11,
     "order": 1
    },
    {
     "a": 11,
     "b": 12,
     "order": 2
    },
    {
     "a": 11,
     "b": 13,
     "order": 1
    },
    {
     "a": 13,
     "b": 0,
     "order": 1
    },
    {
     "a": 0,
     "b": 14,
     "order": 1
    },
    {
     "a": 14,
     "b": 15,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 283.9634485180364,
      "y": 164.0965300843153
     }
    },
    {
     "a": 15,
     "b": 16,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 283.9634485180364,
      "y": 164.0965300843153
     }
    },
    {
     "a": 16,
     "b": 17,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 283.9634485180364,
      "y": 164.0965300843153
     }
    },
    {
     "a": 17,
     "b": 18,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 283.9634485180364,
      "y": 164.0965300843153
     }
    },
    {
     "a": 18,
     "b": 19,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 283.9634485180364,
      "y": 164.0965300843153
     }
    },
    {
     "a": 19,
     "b": 14,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 283.9634485180364,
      "y": 164.0965300843153
     }
    },
    {
     "a": 15,
     "b": 20,
     "order": 1
    },
    {
     "a": 16,
     "b": 21,
     "order": 1
    },
    {
     "a": 18,
     "b": 22,
     "order": 1
    },
    {
     "a": 19,
     "b": 23,
     "order": 1
    },
    {
     "a": 17,
     "b": 24,
     "order": 1
    },
    {
     "a": 24,
     "b": 25,
     "order": 1
    },
    {
     "a": 0,
     "b": 26,
     "order": 1
    },
    {
     "a": 26,
     "b": 27,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 283.9634485180364,
      "y": 435.9034699156847
     }
    },
    {
     "a": 27,
     "b": 28,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 283.9634485180364,
      "y": 435.9034699156847
     }
    },
    {
     "a": 28,
     "b": 29,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 283.9634485180364,
      "y": 435.9034699156847
     }
    },
    {
     "a": 29,
     "b": 30,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 283.9634485180364,
      "y": 435.9034699156847
     }
    },
    {
     "a": 30,
     "b": 31,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 283.9634485180364,
      "y": 435.9034699156847
     }
    },
    {
     "a": 31,
     "b": 26,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 283.9634485180364,
      "y": 435.9034699156847
     }
    },
    {
     "a": 27,
     "b": 32,
     "order": 1
    },
    {
     "a": 28,
     "b": 33,
     "order": 1
    },
    {
     "a": 30,
     "b": 34,
     "order": 1
    },
    {
     "a": 31,
     "b": 35,
     "order": 1
    },
    {
     "a": 29,
     "b": 36,
     "order": 1
    },
    {
     "a": 36,
     "b": 37,
     "order": 1
    }
   ]
  }
 },
 "aniline-hydrochloride": {
  "formula": "C6H8ClN",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 444,
   "height": 309,
   "atoms": [
    {
     "el": "C",
     "x": 270,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 130,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 266,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 68,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 266,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "N",
     "x": 340,
     "y": 150,
     "h": 0,
     "charge": "+"
    },
    {
     "el": "H",
     "x": 394,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 335.47,
     "y": 201.8,
     "h": 0
    },
    {
     "el": "H",
     "x": 335.47,
     "y": 98.2,
     "h": 0
    },
    {
     "el": "Cl",
     "x": 432,
     "y": 236,
     "h": 0,
     "charge": "-"
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 6,
     "order": 1
    },
    {
     "a": 2,
     "b": 7,
     "order": 1
    },
    {
     "a": 3,
     "b": 8,
     "order": 1
    },
    {
     "a": 4,
     "b": 9,
     "order": 1
    },
    {
     "a": 5,
     "b": 10,
     "order": 1
    },
    {
     "a": 0,
     "b": 11,
     "order": 1
    },
    {
     "a": 11,
     "b": 12,
     "order": 1
    },
    {
     "a": 11,
     "b": 13,
     "order": 1
    },
    {
     "a": 11,
     "b": 14,
     "order": 1
    }
   ]
  }
 },
 "benzyl-alcohol": {
  "formula": "C7H8O",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 461,
   "height": 309,
   "atoms": [
    {
     "el": "C",
     "x": 270,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 130,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 266,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 68,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 266,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "C",
     "x": 342,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 324.21,
     "y": 198.86,
     "h": 0
    },
    {
     "el": "H",
     "x": 324.21,
     "y": 101.14,
     "h": 0
    },
    {
     "el": "O",
     "x": 408,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 449.37,
     "y": 184.71,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 6,
     "order": 1
    },
    {
     "a": 2,
     "b": 7,
     "order": 1
    },
    {
     "a": 3,
     "b": 8,
     "order": 1
    },
    {
     "a": 4,
     "b": 9,
     "order": 1
    },
    {
     "a": 5,
     "b": 10,
     "order": 1
    },
    {
     "a": 0,
     "b": 11,
     "order": 1
    },
    {
     "a": 11,
     "b": 12,
     "order": 1
    },
    {
     "a": 11,
     "b": 13,
     "order": 1
    },
    {
     "a": 11,
     "b": 14,
     "order": 1
    },
    {
     "a": 14,
     "b": 15,
     "order": 1
    }
   ]
  }
 },
 "benzaldehyde": {
  "formula": "C7H6O",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 381,
   "height": 309,
   "atoms": [
    {
     "el": "C",
     "x": 270,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 130,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 266,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 68,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 266,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "C",
     "x": 340,
     "y": 150,
     "h": 0
    },
    {
     "el": "O",
     "x": 369,
     "y": 200.23,
     "h": 0
    },
    {
     "el": "H",
     "x": 369,
     "y": 99.77,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 6,
     "order": 1
    },
    {
     "a": 2,
     "b": 7,
     "order": 1
    },
    {
     "a": 3,
     "b": 8,
     "order": 1
    },
    {
     "a": 4,
     "b": 9,
     "order": 1
    },
    {
     "a": 5,
     "b": 10,
     "order": 1
    },
    {
     "a": 0,
     "b": 11,
     "order": 1
    },
    {
     "a": 11,
     "b": 12,
     "order": 2
    },
    {
     "a": 11,
     "b": 13,
     "order": 1
    }
   ]
  }
 },
 "sodium-benzoate": {
  "formula": "C7H5NaO2",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 442,
   "height": 309,
   "atoms": [
    {
     "el": "C",
     "x": 270,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 130,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 266,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 68,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 266,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "C",
     "x": 344,
     "y": 150,
     "h": 0
    },
    {
     "el": "O",
     "x": 374.74,
     "y": 199.19,
     "h": 0
    },
    {
     "el": "O",
     "x": 374.74,
     "y": 100.81,
     "h": 0,
     "charge": "-"
    },
    {
     "el": "Na",
     "x": 430,
     "y": 250,
     "h": 0,
     "charge": "+",
     "skipValence": true
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 6,
     "order": 1
    },
    {
     "a": 2,
     "b": 7,
     "order": 1
    },
    {
     "a": 3,
     "b": 8,
     "order": 1
    },
    {
     "a": 4,
     "b": 9,
     "order": 1
    },
    {
     "a": 5,
     "b": 10,
     "order": 1
    },
    {
     "a": 0,
     "b": 11,
     "order": 1
    },
    {
     "a": 11,
     "b": 12,
     "order": 2
    },
    {
     "a": 11,
     "b": 13,
     "order": 1
    }
   ]
  }
 },
 "phthalic-acid": {
  "formula": "C8H6O4",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 414,
   "height": 370,
   "atoms": [
    {
     "el": "C",
     "x": 310,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 275,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 205,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 170,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 205,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 275,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 174,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 108,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 174,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 306,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "C",
     "x": 384,
     "y": 150,
     "h": 0
    },
    {
     "el": "O",
     "x": 414.74,
     "y": 199.19,
     "h": 0
    },
    {
     "el": "O",
     "x": 414.74,
     "y": 100.81,
     "h": 0
    },
    {
     "el": "H",
     "x": 442.29,
     "y": 56.71,
     "h": 0
    },
    {
     "el": "C",
     "x": 312,
     "y": 274.71,
     "h": 0
    },
    {
     "el": "O",
     "x": 284.77,
     "y": 325.92,
     "h": 0
    },
    {
     "el": "O",
     "x": 369.96,
     "y": 276.73,
     "h": 0
    },
    {
     "el": "H",
     "x": 421.93,
     "y": 278.55,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 240,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 240,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 240,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 240,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 240,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 240,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 6,
     "order": 1
    },
    {
     "a": 3,
     "b": 7,
     "order": 1
    },
    {
     "a": 4,
     "b": 8,
     "order": 1
    },
    {
     "a": 5,
     "b": 9,
     "order": 1
    },
    {
     "a": 0,
     "b": 10,
     "order": 1
    },
    {
     "a": 10,
     "b": 11,
     "order": 2
    },
    {
     "a": 10,
     "b": 12,
     "order": 1
    },
    {
     "a": 12,
     "b": 13,
     "order": 1
    },
    {
     "a": 1,
     "b": 14,
     "order": 1
    },
    {
     "a": 14,
     "b": 15,
     "order": 2
    },
    {
     "a": 14,
     "b": 16,
     "order": 1
    },
    {
     "a": 16,
     "b": 17,
     "order": 1
    }
   ]
  }
 },
 "phthalic-anhydride": {
  "formula": "C8H4O3",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 363,
   "height": 309,
   "atoms": [
    {
     "el": "C",
     "x": 270,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 130,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 134,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 68,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 266,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "C",
     "x": 323.69,
     "y": 181,
     "h": 0
    },
    {
     "el": "C",
     "x": 288.69,
     "y": 241.62,
     "h": 0
    },
    {
     "el": "O",
     "x": 351.22,
     "y": 237.31,
     "h": 0
    },
    {
     "el": "O",
     "x": 297.34,
     "y": 127.1,
     "h": 0
    },
    {
     "el": "O",
     "x": 228.83,
     "y": 245.75,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 6,
     "order": 1
    },
    {
     "a": 3,
     "b": 7,
     "order": 1
    },
    {
     "a": 4,
     "b": 8,
     "order": 1
    },
    {
     "a": 5,
     "b": 9,
     "order": 1
    },
    {
     "a": 0,
     "b": 10,
     "order": 1
    },
    {
     "a": 1,
     "b": 11,
     "order": 1
    },
    {
     "a": 10,
     "b": 12,
     "order": 1
    },
    {
     "a": 11,
     "b": 12,
     "order": 1
    },
    {
     "a": 10,
     "b": 13,
     "order": 2
    },
    {
     "a": 11,
     "b": 14,
     "order": 2
    }
   ]
  }
 },
 "p-xylene": {
  "formula": "C8H10",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 468,
   "height": 309,
   "atoms": [
    {
     "el": "C",
     "x": 310,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 275,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 205,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 170,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 205,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 275,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 306,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 174,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 174,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 306,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "C",
     "x": 382,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 434,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 372.97,
     "y": 201.21,
     "h": 0
    },
    {
     "el": "H",
     "x": 372.97,
     "y": 98.79,
     "h": 0
    },
    {
     "el": "C",
     "x": 98,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 46,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 107.03,
     "y": 98.79,
     "h": 0
    },
    {
     "el": "H",
     "x": 107.03,
     "y": 201.21,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 240,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 240,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 240,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 240,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 240,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 240,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 6,
     "order": 1
    },
    {
     "a": 2,
     "b": 7,
     "order": 1
    },
    {
     "a": 4,
     "b": 8,
     "order": 1
    },
    {
     "a": 5,
     "b": 9,
     "order": 1
    },
    {
     "a": 0,
     "b": 10,
     "order": 1
    },
    {
     "a": 10,
     "b": 11,
     "order": 1
    },
    {
     "a": 10,
     "b": 12,
     "order": 1
    },
    {
     "a": 10,
     "b": 13,
     "order": 1
    },
    {
     "a": 3,
     "b": 14,
     "order": 1
    },
    {
     "a": 14,
     "b": 15,
     "order": 1
    },
    {
     "a": 14,
     "b": 16,
     "order": 1
    },
    {
     "a": 14,
     "b": 17,
     "order": 1
    }
   ]
  }
 },
 "terephthalic-acid": {
  "formula": "C8H6O4",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 485,
   "height": 309,
   "atoms": [
    {
     "el": "C",
     "x": 330,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 295,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 225,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 190,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 225,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 295,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 326,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 194,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 194,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 326,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "C",
     "x": 404,
     "y": 150,
     "h": 0
    },
    {
     "el": "O",
     "x": 434.74,
     "y": 199.19,
     "h": 0
    },
    {
     "el": "O",
     "x": 434.74,
     "y": 100.81,
     "h": 0
    },
    {
     "el": "H",
     "x": 462.29,
     "y": 56.71,
     "h": 0
    },
    {
     "el": "C",
     "x": 116,
     "y": 150,
     "h": 0
    },
    {
     "el": "O",
     "x": 85.26,
     "y": 100.81,
     "h": 0
    },
    {
     "el": "O",
     "x": 85.26,
     "y": 199.19,
     "h": 0
    },
    {
     "el": "H",
     "x": 57.71,
     "y": 243.29,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 260,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 260,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 260,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 260,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 260,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 260,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 6,
     "order": 1
    },
    {
     "a": 2,
     "b": 7,
     "order": 1
    },
    {
     "a": 4,
     "b": 8,
     "order": 1
    },
    {
     "a": 5,
     "b": 9,
     "order": 1
    },
    {
     "a": 0,
     "b": 10,
     "order": 1
    },
    {
     "a": 10,
     "b": 11,
     "order": 2
    },
    {
     "a": 10,
     "b": 12,
     "order": 1
    },
    {
     "a": 12,
     "b": 13,
     "order": 1
    },
    {
     "a": 3,
     "b": 14,
     "order": 1
    },
    {
     "a": 14,
     "b": 15,
     "order": 2
    },
    {
     "a": 14,
     "b": 16,
     "order": 1
    },
    {
     "a": 16,
     "b": 17,
     "order": 1
    }
   ]
  }
 },
 "ethylbenzene": {
  "formula": "C8H10",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 474,
   "height": 309,
   "atoms": [
    {
     "el": "C",
     "x": 270,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 130,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 266,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 68,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 266,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "C",
     "x": 342,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 324.21,
     "y": 198.86,
     "h": 0
    },
    {
     "el": "H",
     "x": 324.21,
     "y": 101.14,
     "h": 0
    },
    {
     "el": "C",
     "x": 412,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 462,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 403.32,
     "y": 199.24,
     "h": 0
    },
    {
     "el": "H",
     "x": 403.32,
     "y": 100.76,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 6,
     "order": 1
    },
    {
     "a": 2,
     "b": 7,
     "order": 1
    },
    {
     "a": 3,
     "b": 8,
     "order": 1
    },
    {
     "a": 4,
     "b": 9,
     "order": 1
    },
    {
     "a": 5,
     "b": 10,
     "order": 1
    },
    {
     "a": 0,
     "b": 11,
     "order": 1
    },
    {
     "a": 11,
     "b": 12,
     "order": 1
    },
    {
     "a": 11,
     "b": 13,
     "order": 1
    },
    {
     "a": 11,
     "b": 14,
     "order": 1
    },
    {
     "a": 14,
     "b": 15,
     "order": 1
    },
    {
     "a": 14,
     "b": 16,
     "order": 1
    },
    {
     "a": 14,
     "b": 17,
     "order": 1
    }
   ]
  }
 },
 "styrene": {
  "formula": "C8H8",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 444,
   "height": 309,
   "atoms": [
    {
     "el": "C",
     "x": 270,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 210.62,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 130,
     "y": 150,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 165,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 235,
     "y": 89.38,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 266,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 264.32,
     "h": 0
    },
    {
     "el": "H",
     "x": 68,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 134,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "H",
     "x": 266,
     "y": 35.68,
     "h": 0
    },
    {
     "el": "C",
     "x": 340,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 340,
     "y": 98,
     "h": 0
    },
    {
     "el": "C",
     "x": 406,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 432,
     "y": 195.03,
     "h": 0
    },
    {
     "el": "H",
     "x": 432,
     "y": 104.97,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 2,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 2,
     "b": 3,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 3,
     "b": 4,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 4,
     "b": 5,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 5,
     "b": 0,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 200,
      "y": 150
     }
    },
    {
     "a": 1,
     "b": 6,
     "order": 1
    },
    {
     "a": 2,
     "b": 7,
     "order": 1
    },
    {
     "a": 3,
     "b": 8,
     "order": 1
    },
    {
     "a": 4,
     "b": 9,
     "order": 1
    },
    {
     "a": 5,
     "b": 10,
     "order": 1
    },
    {
     "a": 0,
     "b": 11,
     "order": 1
    },
    {
     "a": 11,
     "b": 12,
     "order": 1
    },
    {
     "a": 11,
     "b": 13,
     "order": 2
    },
    {
     "a": 13,
     "b": 14,
     "order": 1
    },
    {
     "a": 13,
     "b": 15,
     "order": 1
    }
   ]
  }
 },
 "vinyl-chloride": {
  "formula": "C2H3Cl",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 240,
   "height": 172,
   "atoms": [
    {
     "el": "C",
     "x": 150,
     "y": 180,
     "h": 0
    },
    {
     "el": "C",
     "x": 226,
     "y": 180,
     "h": 0
    },
    {
     "el": "H",
     "x": 124,
     "y": 134,
     "h": 0
    },
    {
     "el": "H",
     "x": 124,
     "y": 226,
     "h": 0
    },
    {
     "el": "H",
     "x": 260,
     "y": 224,
     "h": 0
    },
    {
     "el": "Cl",
     "x": 284,
     "y": 142,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 2
    },
    {
     "a": 0,
     "b": 2,
     "order": 1
    },
    {
     "a": 0,
     "b": 3,
     "order": 1
    },
    {
     "a": 1,
     "b": 4,
     "order": 1
    },
    {
     "a": 1,
     "b": 5,
     "order": 1
    }
   ]
  }
 },
 "caprolactam": {
  "formula": "C6H11NO",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 331,
   "height": 332,
   "atoms": [
    {
     "el": "N",
     "x": 230,
     "y": 132,
     "h": 0
    },
    {
     "el": "C",
     "x": 290.98,
     "y": 161.37,
     "h": 0
    },
    {
     "el": "C",
     "x": 306.04,
     "y": 227.36,
     "h": 0
    },
    {
     "el": "C",
     "x": 263.84,
     "y": 280.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 196.16,
     "y": 280.28,
     "h": 0
    },
    {
     "el": "C",
     "x": 153.96,
     "y": 227.36,
     "h": 0
    },
    {
     "el": "C",
     "x": 169.02,
     "y": 161.37,
     "h": 0
    },
    {
     "el": "O",
     "x": 339.46,
     "y": 122.71,
     "h": 0
    },
    {
     "el": "H",
     "x": 230,
     "y": 80,
     "h": 0
    },
    {
     "el": "H",
     "x": 355.73,
     "y": 212.03,
     "h": 0
    },
    {
     "el": "H",
     "x": 344.16,
     "y": 262.73,
     "h": 0
    },
    {
     "el": "H",
     "x": 306.81,
     "y": 309.57,
     "h": 0
    },
    {
     "el": "H",
     "x": 259.96,
     "y": 332.13,
     "h": 0
    },
    {
     "el": "H",
     "x": 200.04,
     "y": 332.13,
     "h": 0
    },
    {
     "el": "H",
     "x": 153.19,
     "y": 309.57,
     "h": 0
    },
    {
     "el": "H",
     "x": 115.84,
     "y": 262.73,
     "h": 0
    },
    {
     "el": "H",
     "x": 104.27,
     "y": 212.03,
     "h": 0
    },
    {
     "el": "H",
     "x": 117.6,
     "y": 153.62,
     "h": 0
    },
    {
     "el": "H",
     "x": 150.02,
     "y": 112.96,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 1
    },
    {
     "a": 1,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 3,
     "b": 4,
     "order": 1
    },
    {
     "a": 4,
     "b": 5,
     "order": 1
    },
    {
     "a": 5,
     "b": 6,
     "order": 1
    },
    {
     "a": 6,
     "b": 0,
     "order": 1
    },
    {
     "a": 1,
     "b": 7,
     "order": 2
    },
    {
     "a": 0,
     "b": 8,
     "order": 1
    },
    {
     "a": 2,
     "b": 9,
     "order": 1
    },
    {
     "a": 2,
     "b": 10,
     "order": 1
    },
    {
     "a": 3,
     "b": 11,
     "order": 1
    },
    {
     "a": 3,
     "b": 12,
     "order": 1
    },
    {
     "a": 4,
     "b": 13,
     "order": 1
    },
    {
     "a": 4,
     "b": 14,
     "order": 1
    },
    {
     "a": 5,
     "b": 15,
     "order": 1
    },
    {
     "a": 5,
     "b": 16,
     "order": 1
    },
    {
     "a": 6,
     "b": 17,
     "order": 1
    },
    {
     "a": 6,
     "b": 18,
     "order": 1
    }
   ]
  }
 },
 "adipic-acid": {
  "formula": "C6H10O4",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 430,
   "height": 252,
   "atoms": [
    {
     "el": "C",
     "x": 130,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 200,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 270,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 340,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 410,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 480,
     "y": 200,
     "h": 0
    },
    {
     "el": "H",
     "x": 200,
     "y": 148,
     "h": 0
    },
    {
     "el": "H",
     "x": 200,
     "y": 252,
     "h": 0
    },
    {
     "el": "H",
     "x": 270,
     "y": 148,
     "h": 0
    },
    {
     "el": "H",
     "x": 270,
     "y": 252,
     "h": 0
    },
    {
     "el": "H",
     "x": 340,
     "y": 148,
     "h": 0
    },
    {
     "el": "H",
     "x": 340,
     "y": 252,
     "h": 0
    },
    {
     "el": "H",
     "x": 410,
     "y": 148,
     "h": 0
    },
    {
     "el": "H",
     "x": 410,
     "y": 252,
     "h": 0
    },
    {
     "el": "O",
     "x": 130,
     "y": 140,
     "h": 0
    },
    {
     "el": "O",
     "x": 130,
     "y": 260,
     "h": 0
    },
    {
     "el": "H",
     "x": 130,
     "y": 312,
     "h": 0
    },
    {
     "el": "O",
     "x": 480,
     "y": 140,
     "h": 0
    },
    {
     "el": "O",
     "x": 480,
     "y": 260,
     "h": 0
    },
    {
     "el": "H",
     "x": 480,
     "y": 312,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 1
    },
    {
     "a": 1,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 3,
     "b": 4,
     "order": 1
    },
    {
     "a": 4,
     "b": 5,
     "order": 1
    },
    {
     "a": 1,
     "b": 6,
     "order": 1
    },
    {
     "a": 1,
     "b": 7,
     "order": 1
    },
    {
     "a": 2,
     "b": 8,
     "order": 1
    },
    {
     "a": 2,
     "b": 9,
     "order": 1
    },
    {
     "a": 3,
     "b": 10,
     "order": 1
    },
    {
     "a": 3,
     "b": 11,
     "order": 1
    },
    {
     "a": 4,
     "b": 12,
     "order": 1
    },
    {
     "a": 4,
     "b": 13,
     "order": 1
    },
    {
     "a": 0,
     "b": 14,
     "order": 2
    },
    {
     "a": 0,
     "b": 15,
     "order": 1
    },
    {
     "a": 15,
     "b": 16,
     "order": 1
    },
    {
     "a": 5,
     "b": 17,
     "order": 2
    },
    {
     "a": 5,
     "b": 18,
     "order": 1
    },
    {
     "a": 18,
     "b": 19,
     "order": 1
    }
   ]
  }
 },
 "hexamethylenediamine": {
  "formula": "C6H16N2",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 620,
   "height": 184,
   "atoms": [
    {
     "el": "N",
     "x": 56,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 120,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 184,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 248,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 312,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 376,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 440,
     "y": 200,
     "h": 0
    },
    {
     "el": "N",
     "x": 504,
     "y": 200,
     "h": 0
    },
    {
     "el": "H",
     "x": 120,
     "y": 148,
     "h": 0
    },
    {
     "el": "H",
     "x": 120,
     "y": 252,
     "h": 0
    },
    {
     "el": "H",
     "x": 184,
     "y": 148,
     "h": 0
    },
    {
     "el": "H",
     "x": 184,
     "y": 252,
     "h": 0
    },
    {
     "el": "H",
     "x": 248,
     "y": 148,
     "h": 0
    },
    {
     "el": "H",
     "x": 248,
     "y": 252,
     "h": 0
    },
    {
     "el": "H",
     "x": 312,
     "y": 148,
     "h": 0
    },
    {
     "el": "H",
     "x": 312,
     "y": 252,
     "h": 0
    },
    {
     "el": "H",
     "x": 376,
     "y": 148,
     "h": 0
    },
    {
     "el": "H",
     "x": 376,
     "y": 252,
     "h": 0
    },
    {
     "el": "H",
     "x": 440,
     "y": 148,
     "h": 0
    },
    {
     "el": "H",
     "x": 440,
     "y": 252,
     "h": 0
    },
    {
     "el": "H",
     "x": 10,
     "y": 170,
     "h": 0
    },
    {
     "el": "H",
     "x": 10,
     "y": 230,
     "h": 0
    },
    {
     "el": "H",
     "x": 550,
     "y": 170,
     "h": 0
    },
    {
     "el": "H",
     "x": 550,
     "y": 230,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 1
    },
    {
     "a": 1,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 3,
     "b": 4,
     "order": 1
    },
    {
     "a": 4,
     "b": 5,
     "order": 1
    },
    {
     "a": 5,
     "b": 6,
     "order": 1
    },
    {
     "a": 6,
     "b": 7,
     "order": 1
    },
    {
     "a": 1,
     "b": 8,
     "order": 1
    },
    {
     "a": 1,
     "b": 9,
     "order": 1
    },
    {
     "a": 2,
     "b": 10,
     "order": 1
    },
    {
     "a": 2,
     "b": 11,
     "order": 1
    },
    {
     "a": 3,
     "b": 12,
     "order": 1
    },
    {
     "a": 3,
     "b": 13,
     "order": 1
    },
    {
     "a": 4,
     "b": 14,
     "order": 1
    },
    {
     "a": 4,
     "b": 15,
     "order": 1
    },
    {
     "a": 5,
     "b": 16,
     "order": 1
    },
    {
     "a": 5,
     "b": 17,
     "order": 1
    },
    {
     "a": 6,
     "b": 18,
     "order": 1
    },
    {
     "a": 6,
     "b": 19,
     "order": 1
    },
    {
     "a": 0,
     "b": 20,
     "order": 1
    },
    {
     "a": 0,
     "b": 21,
     "order": 1
    },
    {
     "a": 7,
     "b": 22,
     "order": 1
    },
    {
     "a": 7,
     "b": 23,
     "order": 1
    }
   ]
  }
 },
 "ethylene-glycol": {
  "formula": "C2H6O2",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 368,
   "height": 184,
   "atoms": [
    {
     "el": "O",
     "x": 110,
     "y": 190,
     "h": 0
    },
    {
     "el": "C",
     "x": 182,
     "y": 190,
     "h": 0
    },
    {
     "el": "C",
     "x": 254,
     "y": 190,
     "h": 0
    },
    {
     "el": "O",
     "x": 326,
     "y": 190,
     "h": 0
    },
    {
     "el": "H",
     "x": 74,
     "y": 158,
     "h": 0
    },
    {
     "el": "H",
     "x": 362,
     "y": 158,
     "h": 0
    },
    {
     "el": "H",
     "x": 182,
     "y": 138,
     "h": 0
    },
    {
     "el": "H",
     "x": 182,
     "y": 242,
     "h": 0
    },
    {
     "el": "H",
     "x": 254,
     "y": 138,
     "h": 0
    },
    {
     "el": "H",
     "x": 254,
     "y": 242,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 1
    },
    {
     "a": 1,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 0,
     "b": 4,
     "order": 1
    },
    {
     "a": 3,
     "b": 5,
     "order": 1
    },
    {
     "a": 1,
     "b": 6,
     "order": 1
    },
    {
     "a": 1,
     "b": 7,
     "order": 1
    },
    {
     "a": 2,
     "b": 8,
     "order": 1
    },
    {
     "a": 2,
     "b": 9,
     "order": 1
    }
   ]
  }
 },
 "polyethylene": {
  "formula": "(C2H4)n",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 320,
   "height": 184,
   "atoms": [
    {
     "el": "C",
     "x": 86,
     "y": 190,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 326,
     "y": 190,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 156,
     "y": 190,
     "h": 0
    },
    {
     "el": "C",
     "x": 256,
     "y": 190,
     "h": 0
    },
    {
     "el": "H",
     "x": 156,
     "y": 138,
     "h": 0
    },
    {
     "el": "H",
     "x": 156,
     "y": 242,
     "h": 0
    },
    {
     "el": "H",
     "x": 256,
     "y": 138,
     "h": 0
    },
    {
     "el": "H",
     "x": 256,
     "y": 242,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 3,
     "b": 1,
     "order": 1
    },
    {
     "a": 2,
     "b": 4,
     "order": 1
    },
    {
     "a": 2,
     "b": 5,
     "order": 1
    },
    {
     "a": 3,
     "b": 6,
     "order": 1
    },
    {
     "a": 3,
     "b": 7,
     "order": 1
    }
   ],
   "polymerBracket": {
    "x1": 121,
    "x2": 291,
    "yTop": 118,
    "yBottom": 262,
    "sub": "n"
   }
  }
 },
 "polypropylene": {
  "formula": "(C3H6)n",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 340,
   "height": 254,
   "atoms": [
    {
     "el": "C",
     "x": 76,
     "y": 190,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 336,
     "y": 190,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 146,
     "y": 190,
     "h": 0
    },
    {
     "el": "C",
     "x": 246,
     "y": 190,
     "h": 0
    },
    {
     "el": "H",
     "x": 146,
     "y": 138,
     "h": 0
    },
    {
     "el": "H",
     "x": 146,
     "y": 242,
     "h": 0
    },
    {
     "el": "H",
     "x": 246,
     "y": 138,
     "h": 0
    },
    {
     "el": "C",
     "x": 246,
     "y": 260,
     "h": 0
    },
    {
     "el": "H",
     "x": 246,
     "y": 312,
     "h": 0
    },
    {
     "el": "H",
     "x": 200,
     "y": 286,
     "h": 0
    },
    {
     "el": "H",
     "x": 292,
     "y": 286,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 3,
     "b": 1,
     "order": 1
    },
    {
     "a": 2,
     "b": 4,
     "order": 1
    },
    {
     "a": 2,
     "b": 5,
     "order": 1
    },
    {
     "a": 3,
     "b": 6,
     "order": 1
    },
    {
     "a": 3,
     "b": 7,
     "order": 1
    },
    {
     "a": 7,
     "b": 8,
     "order": 1
    },
    {
     "a": 7,
     "b": 9,
     "order": 1
    },
    {
     "a": 7,
     "b": 10,
     "order": 1
    }
   ],
   "polymerBracket": {
    "x1": 111,
    "x2": 291,
    "yTop": 118,
    "yBottom": 322,
    "sub": "n"
   }
  }
 },
 "polystyrene": {
  "formula": "(C8H8)n",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 356,
   "height": 404,
   "atoms": [
    {
     "el": "C",
     "x": 80,
     "y": 170,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 330,
     "y": 170,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 150,
     "y": 170,
     "h": 0
    },
    {
     "el": "C",
     "x": 250,
     "y": 170,
     "h": 0
    },
    {
     "el": "H",
     "x": 150,
     "y": 118,
     "h": 0
    },
    {
     "el": "H",
     "x": 150,
     "y": 222,
     "h": 0
    },
    {
     "el": "H",
     "x": 250,
     "y": 118,
     "h": 0
    },
    {
     "el": "C",
     "x": 250,
     "y": 256,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 305.43,
     "y": 288,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 305.43,
     "y": 352,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 250,
     "y": 384,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 194.57,
     "y": 352,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 194.57,
     "y": 288,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 355.66,
     "y": 259,
     "h": 0
    },
    {
     "el": "H",
     "x": 355.66,
     "y": 381,
     "h": 0
    },
    {
     "el": "H",
     "x": 250,
     "y": 442,
     "h": 0
    },
    {
     "el": "H",
     "x": 144.34,
     "y": 381,
     "h": 0
    },
    {
     "el": "H",
     "x": 144.34,
     "y": 259,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 3,
     "b": 1,
     "order": 1
    },
    {
     "a": 2,
     "b": 4,
     "order": 1
    },
    {
     "a": 2,
     "b": 5,
     "order": 1
    },
    {
     "a": 3,
     "b": 6,
     "order": 1
    },
    {
     "a": 3,
     "b": 7,
     "order": 1
    },
    {
     "a": 7,
     "b": 8,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 250,
      "y": 320
     }
    },
    {
     "a": 8,
     "b": 9,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 250,
      "y": 320
     }
    },
    {
     "a": 9,
     "b": 10,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 250,
      "y": 320
     }
    },
    {
     "a": 10,
     "b": 11,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 250,
      "y": 320
     }
    },
    {
     "a": 11,
     "b": 12,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 250,
      "y": 320
     }
    },
    {
     "a": 12,
     "b": 7,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 250,
      "y": 320
     }
    },
    {
     "a": 8,
     "b": 13,
     "order": 1
    },
    {
     "a": 9,
     "b": 14,
     "order": 1
    },
    {
     "a": 10,
     "b": 15,
     "order": 1
    },
    {
     "a": 11,
     "b": 16,
     "order": 1
    },
    {
     "a": 12,
     "b": 17,
     "order": 1
    }
   ],
   "polymerBracket": {
    "x1": 115,
    "x2": 290,
    "yTop": 98,
    "yBottom": 452,
    "sub": "n"
   }
  }
 },
 "pvc": {
  "formula": "(C2H3Cl)n",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 340,
   "height": 198,
   "atoms": [
    {
     "el": "C",
     "x": 76,
     "y": 190,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 336,
     "y": 190,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 146,
     "y": 190,
     "h": 0
    },
    {
     "el": "C",
     "x": 246,
     "y": 190,
     "h": 0
    },
    {
     "el": "H",
     "x": 146,
     "y": 138,
     "h": 0
    },
    {
     "el": "H",
     "x": 146,
     "y": 242,
     "h": 0
    },
    {
     "el": "H",
     "x": 246,
     "y": 138,
     "h": 0
    },
    {
     "el": "Cl",
     "x": 246,
     "y": 256,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 3,
     "b": 1,
     "order": 1
    },
    {
     "a": 2,
     "b": 4,
     "order": 1
    },
    {
     "a": 2,
     "b": 5,
     "order": 1
    },
    {
     "a": 3,
     "b": 6,
     "order": 1
    },
    {
     "a": 3,
     "b": 7,
     "order": 1
    }
   ],
   "polymerBracket": {
    "x1": 111,
    "x2": 291,
    "yTop": 118,
    "yBottom": 276,
    "sub": "n"
   }
  }
 },
 "polyacetylene": {
  "formula": "(C2H2)n",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 320,
   "height": 184,
   "atoms": [
    {
     "el": "C",
     "x": 90,
     "y": 190,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 330,
     "y": 190,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 160,
     "y": 190,
     "h": 0
    },
    {
     "el": "C",
     "x": 260,
     "y": 190,
     "h": 0
    },
    {
     "el": "H",
     "x": 160,
     "y": 138,
     "h": 0
    },
    {
     "el": "H",
     "x": 260,
     "y": 242,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 2
    },
    {
     "a": 3,
     "b": 1,
     "order": 1
    },
    {
     "a": 2,
     "b": 4,
     "order": 1
    },
    {
     "a": 3,
     "b": 5,
     "order": 1
    }
   ],
   "polymerBracket": {
    "x1": 125,
    "x2": 295,
    "yTop": 118,
    "yBottom": 262,
    "sub": "n"
   }
  }
 },
 "pva": {
  "formula": "(C2H4O)n",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 340,
   "height": 224,
   "atoms": [
    {
     "el": "C",
     "x": 76,
     "y": 180,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 336,
     "y": 180,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 146,
     "y": 180,
     "h": 0
    },
    {
     "el": "C",
     "x": 246,
     "y": 180,
     "h": 0
    },
    {
     "el": "H",
     "x": 146,
     "y": 128,
     "h": 0
    },
    {
     "el": "H",
     "x": 146,
     "y": 232,
     "h": 0
    },
    {
     "el": "H",
     "x": 246,
     "y": 128,
     "h": 0
    },
    {
     "el": "O",
     "x": 246,
     "y": 244,
     "h": 0
    },
    {
     "el": "H",
     "x": 290,
     "y": 272,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 3,
     "b": 1,
     "order": 1
    },
    {
     "a": 2,
     "b": 4,
     "order": 1
    },
    {
     "a": 2,
     "b": 5,
     "order": 1
    },
    {
     "a": 3,
     "b": 6,
     "order": 1
    },
    {
     "a": 3,
     "b": 7,
     "order": 1
    },
    {
     "a": 7,
     "b": 8,
     "order": 1
    }
   ],
   "polymerBracket": {
    "x1": 111,
    "x2": 291,
    "yTop": 108,
    "yBottom": 292,
    "sub": "n"
   }
  }
 },
 "vinylon": {
  "formula": "(C5H8O2)n",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 420,
   "height": 292,
   "atoms": [
    {
     "el": "C",
     "x": 46,
     "y": 150,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 386,
     "y": 150,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 110,
     "y": 150,
     "h": 0
    },
    {
     "el": "C",
     "x": 180,
     "y": 150,
     "h": 0
    },
    {
     "el": "C",
     "x": 250,
     "y": 150,
     "h": 0
    },
    {
     "el": "C",
     "x": 320,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 110,
     "y": 98,
     "h": 0
    },
    {
     "el": "H",
     "x": 110,
     "y": 202,
     "h": 0
    },
    {
     "el": "H",
     "x": 180,
     "y": 98,
     "h": 0
    },
    {
     "el": "H",
     "x": 250,
     "y": 98,
     "h": 0
    },
    {
     "el": "H",
     "x": 250,
     "y": 202,
     "h": 0
    },
    {
     "el": "H",
     "x": 320,
     "y": 98,
     "h": 0
    },
    {
     "el": "O",
     "x": 180,
     "y": 222,
     "h": 0
    },
    {
     "el": "O",
     "x": 320,
     "y": 222,
     "h": 0
    },
    {
     "el": "C",
     "x": 250,
     "y": 270,
     "h": 0
    },
    {
     "el": "H",
     "x": 206,
     "y": 310,
     "h": 0
    },
    {
     "el": "H",
     "x": 294,
     "y": 310,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 3,
     "b": 4,
     "order": 1
    },
    {
     "a": 4,
     "b": 5,
     "order": 1
    },
    {
     "a": 5,
     "b": 1,
     "order": 1
    },
    {
     "a": 2,
     "b": 6,
     "order": 1
    },
    {
     "a": 2,
     "b": 7,
     "order": 1
    },
    {
     "a": 3,
     "b": 8,
     "order": 1
    },
    {
     "a": 4,
     "b": 9,
     "order": 1
    },
    {
     "a": 4,
     "b": 10,
     "order": 1
    },
    {
     "a": 5,
     "b": 11,
     "order": 1
    },
    {
     "a": 3,
     "b": 12,
     "order": 1
    },
    {
     "a": 5,
     "b": 13,
     "order": 1
    },
    {
     "a": 12,
     "b": 14,
     "order": 1
    },
    {
     "a": 13,
     "b": 14,
     "order": 1
    },
    {
     "a": 14,
     "b": 15,
     "order": 1
    },
    {
     "a": 14,
     "b": 16,
     "order": 1
    }
   ],
   "polymerBracket": {
    "x1": 78,
    "x2": 353,
    "yTop": 78,
    "yBottom": 346,
    "sub": "n"
   }
  }
 },
 "nylon6": {
  "formula": "(C6H11NO)n",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 530,
   "height": 202,
   "atoms": [
    {
     "el": "N",
     "x": 110,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 165,
     "y": 178,
     "h": 0
    },
    {
     "el": "C",
     "x": 220,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 275,
     "y": 178,
     "h": 0
    },
    {
     "el": "C",
     "x": 330,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 385,
     "y": 178,
     "h": 0
    },
    {
     "el": "C",
     "x": 440,
     "y": 200,
     "h": 0
    },
    {
     "el": "C",
     "x": 50,
     "y": 200,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 500,
     "y": 200,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "H",
     "x": 68,
     "y": 174,
     "h": 0
    },
    {
     "el": "H",
     "x": 165,
     "y": 128,
     "h": 0
    },
    {
     "el": "H",
     "x": 165,
     "y": 228,
     "h": 0
    },
    {
     "el": "H",
     "x": 220,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 220,
     "y": 250,
     "h": 0
    },
    {
     "el": "H",
     "x": 275,
     "y": 128,
     "h": 0
    },
    {
     "el": "H",
     "x": 275,
     "y": 228,
     "h": 0
    },
    {
     "el": "H",
     "x": 330,
     "y": 150,
     "h": 0
    },
    {
     "el": "H",
     "x": 330,
     "y": 250,
     "h": 0
    },
    {
     "el": "H",
     "x": 385,
     "y": 128,
     "h": 0
    },
    {
     "el": "H",
     "x": 385,
     "y": 228,
     "h": 0
    },
    {
     "el": "O",
     "x": 440,
     "y": 140,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 1
    },
    {
     "a": 1,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 3,
     "b": 4,
     "order": 1
    },
    {
     "a": 4,
     "b": 5,
     "order": 1
    },
    {
     "a": 5,
     "b": 6,
     "order": 1
    },
    {
     "a": 7,
     "b": 0,
     "order": 1
    },
    {
     "a": 6,
     "b": 8,
     "order": 1
    },
    {
     "a": 0,
     "b": 9,
     "order": 1
    },
    {
     "a": 1,
     "b": 10,
     "order": 1
    },
    {
     "a": 1,
     "b": 11,
     "order": 1
    },
    {
     "a": 2,
     "b": 12,
     "order": 1
    },
    {
     "a": 2,
     "b": 13,
     "order": 1
    },
    {
     "a": 3,
     "b": 14,
     "order": 1
    },
    {
     "a": 3,
     "b": 15,
     "order": 1
    },
    {
     "a": 4,
     "b": 16,
     "order": 1
    },
    {
     "a": 4,
     "b": 17,
     "order": 1
    },
    {
     "a": 5,
     "b": 18,
     "order": 1
    },
    {
     "a": 5,
     "b": 19,
     "order": 1
    },
    {
     "a": 6,
     "b": 20,
     "order": 2
    }
   ],
   "polymerBracket": {
    "x1": 80,
    "x2": 470,
    "yTop": 116,
    "yBottom": 276,
    "sub": "n"
   }
  }
 },
 "nylon66": {
  "formula": "(C12H22N2O2)n",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 860,
   "height": 232,
   "atoms": [
    {
     "el": "N",
     "x": 90,
     "y": 220,
     "h": 0
    },
    {
     "el": "C",
     "x": 142,
     "y": 180,
     "h": 0
    },
    {
     "el": "C",
     "x": 194,
     "y": 220,
     "h": 0
    },
    {
     "el": "C",
     "x": 246,
     "y": 180,
     "h": 0
    },
    {
     "el": "C",
     "x": 298,
     "y": 220,
     "h": 0
    },
    {
     "el": "C",
     "x": 350,
     "y": 180,
     "h": 0
    },
    {
     "el": "C",
     "x": 402,
     "y": 220,
     "h": 0
    },
    {
     "el": "N",
     "x": 454,
     "y": 180,
     "h": 0
    },
    {
     "el": "C",
     "x": 506,
     "y": 220,
     "h": 0
    },
    {
     "el": "C",
     "x": 558,
     "y": 180,
     "h": 0
    },
    {
     "el": "C",
     "x": 610,
     "y": 220,
     "h": 0
    },
    {
     "el": "C",
     "x": 662,
     "y": 180,
     "h": 0
    },
    {
     "el": "C",
     "x": 714,
     "y": 220,
     "h": 0
    },
    {
     "el": "C",
     "x": 766,
     "y": 180,
     "h": 0
    },
    {
     "el": "C",
     "x": 38,
     "y": 200,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "C",
     "x": 818,
     "y": 200,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "H",
     "x": 90,
     "y": 170,
     "h": 0
    },
    {
     "el": "H",
     "x": 454,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 142,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 142,
     "y": 230,
     "h": 0
    },
    {
     "el": "H",
     "x": 194,
     "y": 170,
     "h": 0
    },
    {
     "el": "H",
     "x": 194,
     "y": 270,
     "h": 0
    },
    {
     "el": "H",
     "x": 246,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 246,
     "y": 230,
     "h": 0
    },
    {
     "el": "H",
     "x": 298,
     "y": 170,
     "h": 0
    },
    {
     "el": "H",
     "x": 298,
     "y": 270,
     "h": 0
    },
    {
     "el": "H",
     "x": 350,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 350,
     "y": 230,
     "h": 0
    },
    {
     "el": "H",
     "x": 402,
     "y": 170,
     "h": 0
    },
    {
     "el": "H",
     "x": 402,
     "y": 270,
     "h": 0
    },
    {
     "el": "H",
     "x": 558,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 558,
     "y": 230,
     "h": 0
    },
    {
     "el": "H",
     "x": 610,
     "y": 170,
     "h": 0
    },
    {
     "el": "H",
     "x": 610,
     "y": 270,
     "h": 0
    },
    {
     "el": "H",
     "x": 662,
     "y": 130,
     "h": 0
    },
    {
     "el": "H",
     "x": 662,
     "y": 230,
     "h": 0
    },
    {
     "el": "H",
     "x": 714,
     "y": 170,
     "h": 0
    },
    {
     "el": "H",
     "x": 714,
     "y": 270,
     "h": 0
    },
    {
     "el": "O",
     "x": 506,
     "y": 282,
     "h": 0
    },
    {
     "el": "O",
     "x": 766,
     "y": 242,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 1
    },
    {
     "a": 1,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 3,
     "b": 4,
     "order": 1
    },
    {
     "a": 4,
     "b": 5,
     "order": 1
    },
    {
     "a": 5,
     "b": 6,
     "order": 1
    },
    {
     "a": 6,
     "b": 7,
     "order": 1
    },
    {
     "a": 7,
     "b": 8,
     "order": 1
    },
    {
     "a": 8,
     "b": 9,
     "order": 1
    },
    {
     "a": 9,
     "b": 10,
     "order": 1
    },
    {
     "a": 10,
     "b": 11,
     "order": 1
    },
    {
     "a": 11,
     "b": 12,
     "order": 1
    },
    {
     "a": 12,
     "b": 13,
     "order": 1
    },
    {
     "a": 14,
     "b": 0,
     "order": 1
    },
    {
     "a": 13,
     "b": 15,
     "order": 1
    },
    {
     "a": 0,
     "b": 16,
     "order": 1
    },
    {
     "a": 7,
     "b": 17,
     "order": 1
    },
    {
     "a": 1,
     "b": 18,
     "order": 1
    },
    {
     "a": 1,
     "b": 19,
     "order": 1
    },
    {
     "a": 2,
     "b": 20,
     "order": 1
    },
    {
     "a": 2,
     "b": 21,
     "order": 1
    },
    {
     "a": 3,
     "b": 22,
     "order": 1
    },
    {
     "a": 3,
     "b": 23,
     "order": 1
    },
    {
     "a": 4,
     "b": 24,
     "order": 1
    },
    {
     "a": 4,
     "b": 25,
     "order": 1
    },
    {
     "a": 5,
     "b": 26,
     "order": 1
    },
    {
     "a": 5,
     "b": 27,
     "order": 1
    },
    {
     "a": 6,
     "b": 28,
     "order": 1
    },
    {
     "a": 6,
     "b": 29,
     "order": 1
    },
    {
     "a": 9,
     "b": 30,
     "order": 1
    },
    {
     "a": 9,
     "b": 31,
     "order": 1
    },
    {
     "a": 10,
     "b": 32,
     "order": 1
    },
    {
     "a": 10,
     "b": 33,
     "order": 1
    },
    {
     "a": 11,
     "b": 34,
     "order": 1
    },
    {
     "a": 11,
     "b": 35,
     "order": 1
    },
    {
     "a": 12,
     "b": 36,
     "order": 1
    },
    {
     "a": 12,
     "b": 37,
     "order": 1
    },
    {
     "a": 8,
     "b": 38,
     "order": 2
    },
    {
     "a": 13,
     "b": 39,
     "order": 2
    }
   ],
   "polymerBracket": {
    "x1": 64,
    "x2": 792,
    "yTop": 110,
    "yBottom": 290,
    "sub": "n"
   }
  }
 },
 "pet": {
  "formula": "(C10H8O4)n",
  "structure": {
   "type": "custom",
   "mode": "expanded",
   "width": 758,
   "height": 291,
   "atoms": [
    {
     "el": "C",
     "x": 46,
     "y": 190,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "O",
     "x": 106,
     "y": 190,
     "h": 0
    },
    {
     "el": "C",
     "x": 176,
     "y": 190,
     "h": 0
    },
    {
     "el": "C",
     "x": 246,
     "y": 190,
     "h": 0
    },
    {
     "el": "O",
     "x": 316,
     "y": 190,
     "h": 0
    },
    {
     "el": "C",
     "x": 386,
     "y": 190,
     "h": 0
    },
    {
     "el": "O",
     "x": 386,
     "y": 128,
     "h": 0
    },
    {
     "el": "C",
     "x": 458,
     "y": 190,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 490,
     "y": 134.57,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 554,
     "y": 134.57,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 586,
     "y": 190,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 554,
     "y": 245.43,
     "h": 0,
     "ring": true
    },
    {
     "el": "C",
     "x": 490,
     "y": 245.43,
     "h": 0,
     "ring": true
    },
    {
     "el": "H",
     "x": 461,
     "y": 84.34,
     "h": 0
    },
    {
     "el": "H",
     "x": 583,
     "y": 84.34,
     "h": 0
    },
    {
     "el": "H",
     "x": 583,
     "y": 295.66,
     "h": 0
    },
    {
     "el": "H",
     "x": 461,
     "y": 295.66,
     "h": 0
    },
    {
     "el": "C",
     "x": 658,
     "y": 190,
     "h": 0
    },
    {
     "el": "O",
     "x": 658,
     "y": 128,
     "h": 0
    },
    {
     "el": "C",
     "x": 724,
     "y": 190,
     "h": 0,
     "label": "",
     "skipValence": true
    },
    {
     "el": "H",
     "x": 176,
     "y": 138,
     "h": 0
    },
    {
     "el": "H",
     "x": 176,
     "y": 242,
     "h": 0
    },
    {
     "el": "H",
     "x": 246,
     "y": 138,
     "h": 0
    },
    {
     "el": "H",
     "x": 246,
     "y": 242,
     "h": 0
    }
   ],
   "bonds": [
    {
     "a": 0,
     "b": 1,
     "order": 1
    },
    {
     "a": 1,
     "b": 2,
     "order": 1
    },
    {
     "a": 2,
     "b": 3,
     "order": 1
    },
    {
     "a": 3,
     "b": 4,
     "order": 1
    },
    {
     "a": 4,
     "b": 5,
     "order": 1
    },
    {
     "a": 5,
     "b": 6,
     "order": 2
    },
    {
     "a": 5,
     "b": 7,
     "order": 1
    },
    {
     "a": 7,
     "b": 8,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 522,
      "y": 190
     }
    },
    {
     "a": 8,
     "b": 9,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 522,
      "y": 190
     }
    },
    {
     "a": 9,
     "b": 10,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 522,
      "y": 190
     }
    },
    {
     "a": 10,
     "b": 11,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 522,
      "y": 190
     }
    },
    {
     "a": 11,
     "b": 12,
     "order": 2,
     "ring": true,
     "ringCenter": {
      "x": 522,
      "y": 190
     }
    },
    {
     "a": 12,
     "b": 7,
     "order": 1,
     "ring": true,
     "ringCenter": {
      "x": 522,
      "y": 190
     }
    },
    {
     "a": 8,
     "b": 13,
     "order": 1
    },
    {
     "a": 9,
     "b": 14,
     "order": 1
    },
    {
     "a": 11,
     "b": 15,
     "order": 1
    },
    {
     "a": 12,
     "b": 16,
     "order": 1
    },
    {
     "a": 10,
     "b": 17,
     "order": 1
    },
    {
     "a": 17,
     "b": 18,
     "order": 2
    },
    {
     "a": 17,
     "b": 19,
     "order": 1
    },
    {
     "a": 2,
     "b": 20,
     "order": 1
    },
    {
     "a": 2,
     "b": 21,
     "order": 1
    },
    {
     "a": 3,
     "b": 22,
     "order": 1
    },
    {
     "a": 3,
     "b": 23,
     "order": 1
    }
   ],
   "polymerBracket": {
    "x1": 76,
    "x2": 691,
    "yTop": 108,
    "yBottom": 272,
    "sub": "n"
   }
  }
 }
};
});
