// Small painted location points, one per category. One bold object each, so they read at 40 px.
import * as E from './engine.js';
import { GRASS, LEAF, SEA } from './kit.js';
const { ramp, rnd, dab, poly, blob } = E;

const CX = 60,
  CY = 58,
  R = 45;
const INK = '#193F38',
  PAPER = '#FFFDF6',
  STONE = ramp('#3C4A4A', '#66716C', '#98998C', '#C8C2AC', '#ECE4CC'),
  WOOD = ramp('#4B2A1E', '#7B4228', '#AE6438', '#D58C50', '#F0BD7C');

const fill = (g, colour) => {
  g.fillStyle = colour;
  g.fill();
};
const stroke = (g, points, width, colour) => {
  poly(g, points, false);
  g.strokeStyle = colour;
  g.lineWidth = width;
  g.stroke();
};
const band = (g, y0, y1, colour) => {
  g.fillStyle = colour;
  g.fillRect(0, y0, 120, y1 - y0);
};
/** Loose horizontal strokes keep flat areas from looking like vector art. */
const brush = (g, y0, y1, r, lo, hi, n = 46) => {
  for (let i = 0; i < n; i++)
    dab(g, rnd(8, 112), rnd(y0, y1), rnd(4, 13), rnd(0.8, 2.1), 0, r(rnd(lo, hi)));
};
const sky = (g, low = '#FFF0CC') => {
  const wash = g.createLinearGradient(0, 12, 0, 80);
  wash.addColorStop(0, '#8FD0DF');
  wash.addColorStop(1, low);
  g.fillStyle = wash;
  g.fillRect(0, 0, 120, 120);
};
const sea = (g, y) => {
  band(g, y, 120, SEA(0.36));
  brush(g, y + 2, 110, SEA, 0.2, 0.75);
};
const hill = (g, points, r, tone) => {
  blob(g, points);
  fill(g, r(tone));
  g.save();
  g.clip();
  const xs = points.map(([x]) => x),
    ys = points.map(([, y]) => y);
  for (let i = 0; i < 70; i++) {
    const x = rnd(Math.min(...xs), Math.max(...xs));
    const y = rnd(Math.min(...ys), Math.max(...ys));
    dab(g, x, y, rnd(3, 8), rnd(1.4, 3.4), -0.4, r(tone + rnd(-0.18, 0.2) - (x - 60) * 0.002));
  }
  g.restore();
};

const scenes = {
  coast(g) {
    sky(g);
    dab(g, 82, 36, 9, 9, 0, '#FFC95C');
    sea(g, 52);
    blob(g, [
      [0, 78],
      [44, 74],
      [92, 90],
      [124, 84],
      [120, 124],
      [0, 124],
    ]);
    fill(g, '#F6DDA6');
    stroke(
      g,
      [
        [8, 78],
        [34, 75],
        [62, 80],
        [88, 88],
        [110, 86],
      ],
      4,
      '#FFFFFF',
    );
    stroke(
      g,
      [
        [46, 92],
        [55, 50],
      ],
      3.4,
      WOOD(0.45),
    );
    g.save();
    g.translate(55, 54);
    g.rotate(0.2);
    const cloth = ['#E4523A', '#FFF3DC', '#E4523A', '#FFF3DC', '#C63E2B'];
    cloth.forEach((colour, i) => {
      g.beginPath();
      g.moveTo(0, -17);
      const a = -30 + i * 12;
      g.quadraticCurveTo(a * 0.85, -14, a, 4);
      g.quadraticCurveTo(a + 6, 9, a + 12, 4);
      g.quadraticCurveTo((a + 12) * 0.85, -14, 0, -17);
      fill(g, colour);
    });
    g.restore();
  },
  island(g) {
    sky(g);
    sea(g, 60);
    dab(g, 60, 82, 38, 9, 0, SEA(0.8));
    dab(g, 60, 80, 32, 7, 0, '#F9E4B4');
    hill(
      g,
      [
        [34, 80],
        [42, 62],
        [62, 58],
        [82, 68],
        [86, 80],
      ],
      LEAF,
      0.42,
    );
    E.palm(g, 56, 78, 50, 10, { f: 0.5, n: 11, nuts: false });
  },
  lake(g) {
    sky(g);
    hill(
      g,
      [
        [4, 74],
        [20, 40],
        [48, 28],
        [74, 44],
        [104, 34],
        [118, 74],
      ],
      LEAF,
      0.4,
    );
    dab(g, 60, 78, 47, 21, 0, GRASS(0.72));
    dab(g, 60, 79, 40, 16, 0, SEA(0.34));
    for (let i = 0; i < 16; i++)
      dab(g, rnd(32, 88), rnd(68, 90), rnd(4, 9), 1, 0, SEA(rnd(0.5, 0.95)));
    blob(g, [
      [38, 76],
      [60, 80],
      [82, 75],
      [76, 87],
      [46, 88],
    ]);
    fill(g, '#B9552F');
    dab(g, 60, 70, 5, 7, 0, '#F2A32E');
    dab(g, 60, 61, 9, 3.4, 0, '#FFE3A1');
  },
  waterfall(g) {
    band(g, 0, 120, LEAF(0.3));
    brush(g, 12, 100, LEAF, 0.15, 0.62, 90);
    blob(g, [
      [40, 6],
      [80, 6],
      [78, 60],
      [84, 92],
      [36, 92],
      [44, 60],
    ]);
    fill(g, STONE(0.3));
    blob(g, [
      [47, 8],
      [73, 8],
      [72, 60],
      [78, 90],
      [42, 90],
      [49, 60],
    ]);
    fill(g, '#DDF3F2');
    for (const [x, c] of [
      [53, '#8CCBD6'],
      [60, '#FFFFFF'],
      [67, '#A9DCE0'],
    ])
      stroke(
        g,
        [
          [x, 10],
          [x - 1, 50],
          [x + (x - 60) * 0.5, 88],
        ],
        3.2,
        c,
      );
    dab(g, 60, 96, 46, 14, 0, SEA(0.45));
    for (const [x, w] of [
      [45, 11],
      [60, 15],
      [76, 11],
    ])
      dab(g, x, 88, w, 6, 0, '#FFFFFF');
  },
  spring(g) {
    band(g, 0, 120, GRASS(0.35));
    brush(g, 12, 70, LEAF, 0.35, 0.72, 60);
    dab(g, 60, 82, 44, 20, 0, STONE(0.42));
    dab(g, 60, 80, 36, 14, 0, '#4FB7B5');
    dab(g, 54, 77, 22, 6, 0, '#8ADAD1');
    for (const [x, y, w] of [
      [22, 80, 9],
      [34, 95, 11],
      [84, 95, 11],
      [98, 80, 9],
    ])
      E.rock(g, x, y + 5, w * 2, w * 1.3, STONE);
    for (const [x, h] of [
      [44, 34],
      [60, 24],
      [76, 34],
    ]) {
      g.beginPath();
      g.moveTo(x, 72);
      g.bezierCurveTo(x - 12, 60, x + 12, 52, x, 42);
      g.bezierCurveTo(x - 7, 36, x - 3, h + 2, x + 3, h - 4);
      g.strokeStyle = PAPER;
      g.lineWidth = 6;
      g.stroke();
    }
  },
  cave(g) {
    sky(g);
    hill(
      g,
      [
        [2, 112],
        [10, 46],
        [38, 18],
        [80, 20],
        [110, 46],
        [118, 112],
      ],
      STONE,
      0.5,
    );
    blob(g, [
      [26, 116],
      [31, 74],
      [44, 50],
      [66, 44],
      [84, 58],
      [92, 84],
      [94, 116],
    ]);
    fill(g, '#26302F');
    blob(g, [
      [40, 116],
      [44, 82],
      [58, 66],
      [72, 72],
      [80, 90],
      [82, 116],
    ]);
    fill(g, '#C9772E');
    blob(g, [
      [50, 116],
      [54, 90],
      [62, 80],
      [70, 88],
      [73, 116],
    ]);
    fill(g, '#FFD978');
    for (const [x, y, w, h] of [
      [47, 52, 4, 17],
      [73, 50, 5, 21],
    ]) {
      poly(g, [
        [x - w, y - 5],
        [x + w, y - 5],
        [x, y + h],
      ]);
      fill(g, STONE(0.62));
    }
    E.canopy(g, 20, 34, 15, 9, LEAF);
    E.canopy(g, 100, 34, 14, 9, LEAF);
  },
  landscape(g) {
    sky(g);
    dab(g, 60, 44, 10, 10, 0, '#FFC95C');
    hill(
      g,
      [
        [28, 76],
        [48, 56],
        [72, 58],
        [94, 78],
      ],
      LEAF,
      0.62,
    );
    band(g, 74, 120, GRASS(0.66));
    brush(g, 76, 108, GRASS, 0.45, 0.95);
    const cliff = ramp('#6E3A2C', '#A35A3C', '#CF8656', '#EBB57E', '#F8DDAE');
    for (const side of [-1, 1]) {
      const X = (x) => 60 + side * x;
      poly(g, [
        [X(60), 14],
        [X(26), 20],
        [X(21), 46],
        [X(25), 60],
        [X(17), 86],
        [X(60), 96],
      ]);
      fill(g, cliff(side < 0 ? 0.62 : 0.38));
      for (const x of [30, 38, 46])
        stroke(
          g,
          [
            [X(x), 24],
            [X(x - 2), 56],
            [X(x - 5), 84],
          ],
          3,
          cliff(side < 0 ? 0.36 : 0.18),
        );
      E.canopy(g, X(40), 18, 21, 8, LEAF);
      E.canopy(g, X(32), 90, 20, 8, LEAF);
    }
    stroke(
      g,
      [
        [60, 74],
        [54, 84],
        [66, 94],
        [58, 108],
      ],
      6,
      SEA(0.62),
    );
  },
  forest(g) {
    band(g, 0, 120, LEAF(0.2));
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + 0.3;
      E.leaf(
        g,
        60 + Math.cos(a) * 34,
        60 + Math.sin(a) * 34,
        40,
        13,
        a,
        LEAF(0.4 + (i % 3) * 0.14),
      );
    }
    for (let i = 0; i < 5; i++) {
      const a = -1.57 + i * 1.2566,
        x = 60 + Math.cos(a) * 19,
        y = 60 + Math.sin(a) * 18;
      dab(g, x + 1, y + 2, 17.5, 13.5, a, '#8E2A20');
      dab(g, x, y, 16.5, 12.5, a, '#D9482F');
      for (const [u, v] of [
        [3, -5],
        [6, 4],
        [-3, 1],
        [11, 0],
      ])
        dab(
          g,
          x + Math.cos(a) * u - Math.sin(a) * v,
          y + Math.sin(a) * u + Math.cos(a) * v,
          2.3,
          1.8,
          a,
          '#FFD9B0',
        );
    }
    dab(g, 60, 60, 14, 12.5, 0, '#F08A5A');
    dab(g, 60, 61, 9.5, 8, 0, '#6B1F1A');
    dab(g, 58, 59, 3.6, 2.6, 0, '#F2A32E');
  },
  farm(g) {
    sky(g);
    hill(
      g,
      [
        [30, 60],
        [56, 24],
        [66, 22],
        [98, 60],
      ],
      ramp('#4F86A6', '#6B9FBA', '#8CB9CB', '#B2D2D8', '#D8E7E0'),
      0.4,
    );
    band(g, 52, 120, GRASS(0.5));
    for (let i = 0; i < 7; i++) {
      const y = 56 + i * 8 + i * i * 0.35,
        w = 5.4 + i * 0.7,
        row = (d) =>
          Array.from({ length: 13 }, (_, k) => [k * 10, y + d + Math.sin(k * 0.55 + i * 0.25) * 5]);
      stroke(g, row(2.6), w + 1.5, LEAF(0.16));
      stroke(g, row(0), w, LEAF(0.52));
      stroke(g, row(-1.7), w * 0.36, LEAF(0.86));
    }
  },
  village(g) {
    sky(g);
    band(g, 84, 120, GRASS(0.62));
    brush(g, 86, 108, GRASS, 0.45, 0.95, 30);
    for (const x of [32, 46, 60, 74, 88])
      stroke(
        g,
        [
          [x, 80],
          [x, 93],
        ],
        3.6,
        WOOD(0.2),
      );
    poly(g, [
      [25, 60],
      [95, 60],
      [90, 83],
      [30, 83],
    ]);
    fill(g, WOOD(0.52));
    for (const x of [36, 49, 71, 84]) {
      g.fillStyle = '#FFE3A1';
      g.fillRect(x - 4.4, 65, 8.8, 12);
      g.fillStyle = '#B7402B';
      g.fillRect(x - 2.4, 66.6, 4.8, 9);
    }
    g.fillStyle = '#4B2A1E';
    g.fillRect(56, 65, 8, 18);
    const roof = (half, tip, ridge, eave, colour) => {
      g.beginPath();
      g.moveTo(60 - half, tip);
      g.quadraticCurveTo(60 - half * 0.72, ridge + 1, 60, ridge);
      g.quadraticCurveTo(60 + half * 0.72, ridge + 1, 60 + half, tip);
      g.quadraticCurveTo(60 + half * 0.93, eave - 12, 60 + half * 0.94, eave);
      g.quadraticCurveTo(60, eave + 5, 60 - half * 0.94, eave);
      g.quadraticCurveTo(60 - half * 0.93, eave - 12, 60 - half, tip);
      fill(g, colour);
      g.strokeStyle = '#F2B94F';
      g.lineWidth = 2;
      g.stroke();
      for (const s of [-1, 1]) dab(g, 60 + s * half, tip - 2, 1.7, 4, 0, '#FFF0B0');
    };
    roof(41, 26, 48, 63, '#3F3835');
    roof(25, 21, 41, 53, '#5C514A');
  },
  heritage(g) {
    sky(g);
    band(g, 82, 120, GRASS(0.62));
    brush(g, 84, 108, GRASS, 0.45, 0.95, 30);
    E.rock(g, 28, 92, 22, 24, STONE);
    E.rock(g, 93, 93, 22, 30, STONE);
    dab(g, 64, 95, 25, 5, 0, '#2F6B4B');
    g.beginPath();
    g.moveTo(42, 95);
    g.bezierCurveTo(37, 62, 42, 34, 52, 26);
    g.bezierCurveTo(62, 18, 77, 24, 78, 40);
    g.bezierCurveTo(80, 60, 82, 80, 80, 95);
    g.closePath();
    fill(g, STONE(0.6));
    g.save();
    g.clip();
    for (let i = 0; i < 80; i++) {
      const x = rnd(38, 84);
      dab(
        g,
        x,
        rnd(20, 96),
        rnd(2, 6),
        rnd(1, 3),
        1.2,
        STONE(0.95 - (x - 36) * 0.014 + rnd(-0.1, 0.1)),
      );
    }
    g.restore();
    g.strokeStyle = '#4A5552';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(58, 86);
    g.bezierCurveTo(54, 66, 54, 52, 60, 45);
    g.bezierCurveTo(68, 38, 74, 48, 68, 54);
    g.bezierCurveTo(64, 57, 60, 53, 63, 50);
    g.stroke();
  },
  museum(g) {
    sky(g);
    band(g, 84, 120, GRASS(0.62));
    brush(g, 88, 108, GRASS, 0.45, 0.95, 24);
    const block = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };
    block(27, 52, 66, 32, '#7A4A36');
    for (const x of [30, 45, 61, 76]) {
      block(x, 52, 14, 32, '#FBF0D4');
      block(x + 10, 52, 4, 32, '#DCC59C');
    }
    block(22, 82, 76, 7, '#FBF0D4');
    block(18, 88, 84, 6, '#DCC59C');
    block(23, 46, 74, 8, '#FFF8E4');
    poly(g, [
      [18, 47],
      [60, 20],
      [102, 47],
    ]);
    fill(g, '#C95A35');
    poly(g, [
      [34, 43],
      [60, 26],
      [86, 43],
    ]);
    fill(g, '#F08A5A');
    dab(g, 60, 37, 5, 5, 0, '#FFE3A1');
  },
  worship(g) {
    sky(g, '#FFE2B4');
    band(g, 86, 120, GRASS(0.62));
    brush(g, 90, 108, GRASS, 0.45, 0.95, 24);
    g.fillStyle = '#FFF6DE';
    g.fillRect(32, 66, 56, 24);
    for (const x of [41, 60, 79]) {
      g.beginPath();
      g.moveTo(x - 5, 90);
      g.lineTo(x - 5, 77);
      g.quadraticCurveTo(x - 5, 71, x, 69);
      g.quadraticCurveTo(x + 5, 71, x + 5, 77);
      g.lineTo(x + 5, 90);
      fill(g, '#2F7F78');
    }
    // Stacked pyramid roofs, as on the old mosques of the highlands.
    const tier = (half, top, bottom) => {
      const near = half * 0.34;
      poly(g, [
        [60 - near, top],
        [60 + near, top],
        [60 + half, bottom],
        [60 - half, bottom],
      ]);
      fill(g, '#3F3835');
      poly(g, [
        [60 - near, top],
        [60, top],
        [60 - half * 0.1, bottom],
        [60 - half, bottom],
      ]);
      fill(g, '#6B5E55');
      stroke(
        g,
        [
          [60 - half, bottom],
          [60 + half, bottom],
        ],
        2.8,
        '#F2B94F',
      );
    };
    tier(39, 51, 68);
    tier(27, 39, 53);
    poly(g, [
      [60, 23],
      [77, 41],
      [43, 41],
    ]);
    fill(g, '#3F3835');
    poly(g, [
      [60, 23],
      [58, 41],
      [43, 41],
    ]);
    fill(g, '#6B5E55');
    stroke(
      g,
      [
        [43, 41],
        [77, 41],
      ],
      2.4,
      '#F2B94F',
    );
    g.beginPath();
    g.arc(60, 18.5, 4.6, -0.6, 3.7);
    g.strokeStyle = '#F2A32E';
    g.lineWidth = 2.4;
    g.stroke();
  },
  // New categories go last. The order sets the seed of each picture, so earlier ones stay as painted.
  wildlife(g) {
    band(g, 0, 120, SEA(0.3));
    brush(g, 12, 106, SEA, 0.2, 0.72, 60);
    g.save();
    g.translate(57, 59);
    g.rotate(0.55);
    g.scale(0.94, 0.94);
    // A sea turtle from above. The same outline, moved aside and darkened, is its shadow.
    const body = (skin) => {
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(s * 9, -20);
        g.bezierCurveTo(s * 24, -34, s * 41, -22, s * 43, 3);
        g.bezierCurveTo(s * 35, -7, s * 25, -9, s * 13, -3);
        g.closePath();
        fill(g, skin);
        g.beginPath();
        g.moveTo(s * 6, 20);
        g.bezierCurveTo(s * 18, 18, s * 25, 26, s * 22, 38);
        g.bezierCurveTo(s * 15, 36, s * 8, 32, s * 3, 25);
        g.closePath();
        fill(g, skin);
      }
      dab(g, 0, -31, 8.6, 11, 0, skin);
    };
    g.save();
    g.translate(5, 7);
    body('#12405B');
    dab(g, 0, 0, 23, 27, 0, '#12405B');
    g.restore();
    body('#F3E3A6');
    for (const s of [-1, 1]) {
      for (const [x, y, w] of [
        [21, -20, 3.4],
        [29, -15, 3],
        [35, -8, 2.4],
        [15, 27, 2.6],
      ])
        dab(g, s * x, y, w, w * 0.8, 0, '#5C8F4E');
      dab(g, s * 5.4, -34, 1.7, 2.1, 0, INK);
    }
    dab(g, 0, 0, 22, 27, 0, '#4B2A1E');
    dab(g, -0.8, -1, 19, 24, 0, '#A85A2A');
    for (const [x, y, w, h, c] of [
      [0, -14, 7, 6, '#F2B94F'],
      [0, 0, 8, 6.4, '#FFC95C'],
      [0, 13.4, 6.6, 5.4, '#E9A23C'],
      [-13, -7, 4, 6, '#F2B94F'],
      [-13, 7, 4, 6, '#E9A23C'],
      [13, -7, 4, 6, '#DB8E34'],
      [13, 7, 4, 6, '#CF8030'],
    ])
      dab(g, x, y, w, h, 0, c);
    g.restore();
  },
  building(g) {
    sky(g);
    band(g, 90, 120, '#E9D3A4');
    brush(g, 92, 108, ramp('#C79A66', '#E0BC85', '#FBEBC6'), 0.2, 0.9, 24);
    // A trading house with a curved gable. Its rose wall keeps it apart from the museum.
    const gable = (grow) => {
      g.beginPath();
      g.moveTo(26 - grow, 92);
      g.lineTo(26 - grow, 50 - grow);
      g.lineTo(33 - grow, 50 - grow);
      g.quadraticCurveTo(43 - grow, 48 - grow, 42 - grow, 36 - grow);
      g.quadraticCurveTo(51 - grow, 35 - grow, 50 - grow * 0.6, 27 - grow);
      g.quadraticCurveTo(60, 16 - grow, 70 + grow * 0.6, 27 - grow);
      g.quadraticCurveTo(69 + grow, 35 - grow, 78 + grow, 36 - grow);
      g.quadraticCurveTo(77 + grow, 48 - grow, 87 + grow, 50 - grow);
      g.lineTo(94 + grow, 50 - grow);
      g.lineTo(94 + grow, 92);
      g.closePath();
    };
    gable(4);
    fill(g, '#7A3A32');
    gable(2.6);
    fill(g, '#FFF8E4');
    gable(-1.6);
    fill(g, '#D9705F');
    g.save();
    g.clip();
    for (let i = 0; i < 60; i++) {
      const x = rnd(26, 94);
      const wall = ramp('#B24F48', '#D9705F', '#EE9A80');
      dab(g, x, rnd(20, 92), rnd(3, 8), rnd(1, 2.2), 0, wall(0.85 - (x - 26) * 0.009));
    }
    g.restore();
    dab(g, 60, 36, 7, 7, 0, '#FFF8E4');
    dab(g, 60, 36, 4.4, 4.4, 0, '#26444A');
    g.fillStyle = '#FFF8E4';
    g.fillRect(24, 50, 72, 5);
    const arch = (x, half, top, bottom, colour) => {
      g.beginPath();
      g.moveTo(x - half, bottom);
      g.lineTo(x - half, top + half);
      g.arc(x, top + half, half, Math.PI, 0);
      g.lineTo(x + half, bottom);
      g.closePath();
      fill(g, colour);
    };
    for (const x of [38, 82]) {
      arch(x, 5.6, 59, 80, '#FFF8E4');
      arch(x, 3.6, 61.4, 79, '#26444A');
      g.fillStyle = '#2F7F68';
      g.fillRect(x - 9.4, 64, 5, 16);
      g.fillRect(x + 4.4, 64, 5, 16);
      g.fillStyle = '#FFF8E4';
      g.fillRect(x - 9.4, 80, 18.8, 3);
    }
    arch(60, 10, 59, 92, '#FFF8E4');
    arch(60, 7, 62.4, 92, '#2F7F68');
    g.fillStyle = '#1E5748';
    g.fillRect(59.1, 63, 1.8, 29);
    dab(g, 63.6, 79, 1.5, 1.5, 0, '#FFC95C');
  },
};

/** Circle joined to its tip by two tangents. */
const outline = (g, grow) => {
  const r = R + grow,
    d = 66 + grow * 1.25,
    open = Math.acos(r / d);
  g.beginPath();
  g.arc(CX, CY, r, Math.PI / 2 + open, Math.PI / 2 - open + Math.PI * 2);
  g.lineTo(CX, CY + d);
  g.closePath();
};

function point(paint, seed) {
  const p = E.canvas(120, 136, 4),
    { g } = p;
  E.reseed(seed);
  dab(g, CX, 126, 17, 5, 0, '#14342E55');
  outline(g, 7);
  fill(g, INK);
  outline(g, 5);
  fill(g, PAPER);
  g.save();
  g.beginPath();
  g.arc(CX, CY, R, 0, 7);
  g.clip();
  paint(g);
  g.restore();
  E.grain(p, 0.05);
  return p;
}

/** A songket ring for a group of points. The count stays HTML text. */
function group() {
  const p = E.canvas(120, 120, 4),
    { g } = p;
  dab(g, 60, 63, 57, 56, 0, '#14342E44');
  dab(g, 60, 60, 56, 56, 0, INK);
  dab(g, 60, 60, 53, 53, 0, '#B7402B');
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    dab(
      g,
      60 + Math.cos(a) * 45.5,
      60 + Math.sin(a) * 45.5,
      5,
      3.4,
      a,
      i % 2 ? '#FFC95C' : '#FFF0B0',
    );
  }
  dab(g, 60, 60, 38.5, 38.5, 0, '#F2B94F');
  dab(g, 60, 60, 36, 36, 0, PAPER);
  E.grain(p, 0.04);
  return p;
}

export const pins = Object.fromEntries(
  Object.entries(scenes).map(([category, paint], i) => [category, () => point(paint, 40 + i)]),
);
pins.group = group;
