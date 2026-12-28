// One general scene per category, for places without a painting of their own.
// Each shows a kind of place. None may look like a landmark that has its own painting.
import { card } from './cards.js';
import * as E from './engine.js';
import {
  BLUE,
  CORAL,
  FARH,
  GOLD,
  GRASS,
  LEAF,
  LEAF2,
  MID,
  PINK,
  SAND,
  SEA,
  island as islet,
  person,
  sky,
} from './kit.js';
import * as B from './objects.js';
import {
  W,
  H,
  STONE,
  LIME,
  CLIFF,
  WOOD,
  PAVE,
  TILE,
  fill,
  poly,
  rect,
  line,
  arch,
  outline,
  soft,
  inside,
  rising,
  day,
  hills,
  woods,
  meadow,
  trail,
  bed,
  face,
  birds,
} from './scenery.js';
const { ramp, rnd, smooth, curve, fbm, dab, clamp } = E;

/* ---- Water and coast ---- */
export const coast = card(
  101,
  (p, g) => {
    day(p, 170);
    E.cloud(p, 300, 132, 190, 58);
    E.cloud(p, 130, 146, 120, 32, { a: 0.8, n: 11 });
    E.water(g, -6, 430, 162, 250, SEA, (_, y) => 0.3 + 0.5 * smooth(170, 236, y), {
      step: 2.4,
      len: [7, 28],
    });
    islet(p, 330, 172, 96, 22, MID, 3.6);
    islet(p, 240, 168, 44, 11, FARH, 3);
    const shore = [
      [-10, 246],
      [90, 232],
      [210, 226],
      [330, 214],
      [480, 198],
      [480, 400],
      [-60, 400],
    ];
    const lower = (d) => shore.map(([x, y], i) => [x, i < 5 ? y + d : y]);
    soft(lower(-11))(g);
    fill(g, '#BDE7DC');
    soft(lower(-5))(g);
    fill(g, '#FFFEF8');
    E.ground(g, soft(shore), -10, W, 200, H, SAND, (_, y) => 0.42 + 0.3 * smooth(210, 290, y), {
      l: [8, 18],
      h: [1.6, 3],
      step: 2.6,
    });
    E.wavelets(g, 20, 400, 178, 214, 18, '#F3FAF1', { s: [4, 10] });
  },
  (p, g) => {
    inside(g, () => {
      B.fishingBoat(g, 374, 188, 0.54, { flip: -1 });
      dab(g, 262, 290, 84, 9, -0.04, '#6B4A2B33');
      poly(
        g,
        [
          [196, 282],
          [262, 278],
          [280, 296],
          [206, 301],
        ],
        '#2F8AA0',
      );
      line(
        g,
        [
          [212, 281],
          [223, 300],
        ],
        4,
        '#FFF6DF',
      );
      line(
        g,
        [
          [244, 279.5],
          [260, 298],
        ],
        4,
        '#FFF6DF',
      );
      B.umbrella(g, 250, 288, 3.5);
      person(g, 330, 262, 11, ['#D9502F', '#F58A5E'], 1);
      person(g, 346, 265, 8, ['#2E7C8F', '#6DB5C6']);
      dab(g, 176, 298, 8, 5, 0, '#E9A93A');
      dab(g, 176, 295, 8, 3, 0, '#FFD67E');
    });
    rising(g, () => {
      E.palm(g, 42, 336, 262, 58, { f: 0.34, n: 15 });
    });
    inside(g, () => bed(g, 20, 306, 46, CORAL));
    birds(g, 196, 82);
  },
);

export const island = card(
  102,
  (p, g) => {
    day(p, 158);
    E.cloud(p, 92, 138, 170, 54);
    E.cloud(p, 340, 124, 160, 48);
    E.water(
      g,
      -6,
      430,
      152,
      312,
      SEA,
      (x, y) =>
        0.26 +
        0.62 * smooth(1.25, 0.5, Math.hypot((x - 206) / 190, (y - 238) / 44)) +
        0.12 * smooth(160, 152, y),
      { step: 2.4, len: [7, 30] },
    );
    islet(p, 372, 160, 84, 18, FARH, 3.2);
    E.wavelets(g, 0, 420, 172, 304, 40, '#F3FAF1', {
      s: [3, 12],
      ok: (x, y) => Math.hypot((x - 206) / 175, (y - 238) / 38) > 1,
    });
    dab(g, 206, 243, 146, 24, 0, '#FFFEF8');
    E.ground(
      g,
      (c) => {
        c.beginPath();
        c.ellipse(206, 239, 138, 20, 0, 0, 7);
      },
      60,
      350,
      218,
      262,
      SAND,
      (_, y) => 0.4 + 0.4 * smooth(222, 256, y),
      { l: [8, 16], h: [1.6, 2.8], step: 2.6 },
    );
    E.forest(
      g,
      curve([
        [112, 236],
        [140, 206],
        [196, 184],
        [256, 194],
        [300, 236],
      ]),
      236,
      114,
      300,
      LEAF,
      { s0: 6, s1: 8.5, fold: 34, seed: 8, contrast: 1.2 },
    );
  },
  (p, g) => {
    rising(g, () => {
      E.palm(g, 152, 240, 150, -46, { f: 0.36, n: 13 });
      E.palm(g, 262, 240, 138, 52, { f: 0.36, n: 13 });
      E.palm(g, 204, 246, 184, 14, { f: 0.33, n: 15 });
    });
    inside(g, () => {
      person(g, 176, 250, 8, ['#D9502F', '#F58A5E'], 1);
      person(g, 188, 252, 6.4, ['#E9A93A', '#FFD67E']);
      B.fishingBoat(g, 330, 276, 0.8, { flip: -1 });
      dab(g, 96, 292, 16, 5, 0.1, '#F7845C66');
      dab(g, 120, 299, 11, 4, -0.1, '#E8668A66');
    });
    birds(g, 326, 82);
  },
);

export const lake = card(
  103,
  (p, g) => {
    day(p, 176);
    E.cloud(p, 120, 128, 190, 56);
    E.cloud(p, 330, 140, 120, 32, { a: 0.8, n: 11 });
    hills(
      p,
      [
        [-10, 162],
        [70, 138],
        [150, 158],
        [240, 118],
        [310, 96],
        [372, 124],
        [430, 150],
      ],
      190,
      21,
    );
    E.mist(p, 210, 176, 420, 14, '#FBF6E6', 0.8);
    woods(g, 180, 6, { rise: 18, depth: 14, r: MID });
    E.water(g, -6, 430, 186, 312, SEA, (_, y) => 0.7 - 0.42 * smooth(186, 262, y), {
      step: 2.4,
      len: [8, 30],
    });
    g.save();
    g.globalAlpha = 0.35;
    for (let i = 0; i < 60; i++) dab(g, rnd(0, 420), rnd(188, 208), rnd(10, 30), 1.4, 0, MID(0.32));
    g.restore();
    E.wavelets(g, 10, 410, 206, 300, 30, '#F3FAF1', { s: [3, 11] });
  },
  (p, g) => {
    inside(g, () => {
      // A jetty that runs away from the visitor.
      const at = (t, side) => [
        E.lerp(196, 208, t) + side * E.lerp(66, 15, t),
        E.lerp(316, 214, 1 - (1 - t) ** 1.6),
      ];
      for (const t of [0.06, 0.24, 0.42, 0.6, 0.78, 0.96])
        for (const side of [-1, 1]) {
          const [x, y] = at(t, side),
            s = E.lerp(1, 0.28, t);
          line(
            g,
            [
              [x, y - 16 * s],
              [x, y + 26 * s],
            ],
            8 * s,
            WOOD(0.16),
          );
          dab(g, x, y + 27 * s, 9 * s, 2 * s, 0, '#E9F6EE');
        }
      for (let i = 0; i < 22; i++) {
        const a = i / 22,
          b = (i + 0.86) / 22;
        poly(g, [at(a, -1), at(a, 1), at(b, 1), at(b, -1)], WOOD(rnd(0.56, 0.86)));
      }
      B.canoe(g, 326, 262, 0.62);
      person(g, 206, 236, 9, ['#E9A93A', '#FFD67E', '#F2D7A0'], 1);
      for (const [x, y, s] of [
        [44, 292, 1],
        [78, 302, 0.8],
        [28, 272, 0.7],
        [104, 288, 0.6],
      ]) {
        dab(g, x, y, 17 * s, 6 * s, 0, LEAF(0.3));
        dab(g, x - 2, y - 1, 14 * s, 4.4 * s, 0, LEAF(0.62));
      }
      E.flower(g, 52, 286, 8, PINK);
      E.flower(g, 82, 298, 7, PINK);
    });
    rising(g, () => {
      line(
        g,
        [
          [404, 320],
          [392, 220],
          [372, 120],
        ],
        13,
        '#4A3026',
      );
      line(
        g,
        [
          [400, 320],
          [388, 220],
          [369, 122],
        ],
        4,
        '#8B5E42',
      );
      line(
        g,
        [
          [384, 178],
          [344, 130],
          [318, 112],
        ],
        6,
        '#4A3026',
      );
      E.canopy(g, 366, 66, 56, 42, LEAF);
      E.canopy(g, 312, 98, 36, 24, LEAF);
    });
    inside(g, () => bed(g, 398, 306, 44, GOLD));
    birds(g, 92, 84);
  },
);

export const waterfall = card(
  104,
  (p, g) => {
    day(p, 110);
    woods(g, 92, 4, { r: MID, rise: 22, depth: 60 });
    // Two shoulders of dark rock hold the fall.
    const left = [
        [-20, 100],
        [80, 84],
        [168, 82],
        [176, 150],
        [160, 236],
        [150, 262],
        [-20, 270],
      ],
      right = [
        [440, 92],
        [330, 80],
        [252, 82],
        [246, 150],
        [262, 236],
        [272, 262],
        [440, 270],
      ];
    rect(g, 140, 84, 140, 170, STONE(0.18));
    face(g, soft(left), -10, 190, 78, 266, STONE, (x, y) => 0.5 - 0.0012 * y + 0.0006 * x);
    face(g, soft(right), 236, 430, 78, 266, STONE, (x, y) => 0.42 - 0.0009 * y);
    for (const [x, y, rx, ry] of [
      [24, 128, 52, 26],
      [92, 104, 46, 22],
      [48, 200, 44, 24],
      [118, 172, 26, 16],
      [400, 124, 54, 26],
      [330, 102, 44, 20],
      [378, 204, 48, 26],
      [306, 176, 24, 15],
    ])
      E.canopy(g, x, y, rx, ry, LEAF, { flat: 0.2 });
    // Falling water in long strands.
    E.blob(g, [
      [176, 74],
      [246, 74],
      [244, 150],
      [256, 252],
      [166, 252],
      [178, 150],
    ]);
    fill(g, '#CFEDEE');
    for (let i = 0; i < 90; i++) {
      const u = rnd(-1, 1),
        y = rnd(78, 226),
        x = 211 + u * (30 + 10 * smooth(150, 250, y));
      line(
        g,
        [
          [x, y],
          [x + u * 2, y + rnd(16, 46)],
        ],
        rnd(1.4, 4.4),
        ['#FFFFFF', '#FFFFFF', '#A9DCE0', '#7FC3D0'][Math.floor(rnd(4))],
      );
    }
    E.water(
      g,
      -6,
      430,
      246,
      312,
      SEA,
      (x, y) => 0.72 - 0.5 * smooth(248, 300, y) - 0.0012 * Math.abs(x - 210),
      { step: 2.4, len: [8, 28] },
    );
    for (let i = 0; i < 46; i++) {
      const u = rnd(-1, 1);
      dab(
        g,
        211 + u * 66,
        250 + rnd(-9, 9) * (1 - Math.abs(u) * 0.4),
        rnd(6, 15),
        rnd(3, 7),
        0,
        '#FFFFFF',
      );
    }
    E.mist(p, 211, 240, 190, 30, '#FFFFFF', 0.55, 18);
  },
  (p, g) => {
    inside(g, () => {
      for (const [x, y, w, h] of [
        [92, 272, 62, 34],
        [48, 288, 78, 40],
        [326, 272, 58, 32],
        [374, 290, 84, 42],
        [140, 282, 30, 15],
        [284, 284, 34, 16],
      ]) {
        dab(g, x, y + 3, w * 0.62, h * 0.15, 0, '#E9F6EE');
        E.rock(g, x, y, w, h, STONE);
      }
      person(g, 94, 243, 10, ['#D9502F', '#F58A5E']);
      person(g, 108, 246, 8, ['#E9A93A', '#FFD67E']);
      E.wavelets(g, 150, 280, 274, 304, 12, '#FFFFFF', { s: [5, 12] });
      E.bigLeaf(g, 414, 326, 104, -2.2, LEAF, { t: 0.5 });
      E.bigLeaf(g, 6, 326, 104, -0.95, LEAF2, { t: 0.52 });
    });
    rising(g, () => {
      B.tree(g, 60, 112, 90, 98, LEAF);
      B.tree(g, 366, 108, 84, 90, LEAF);
      E.canopy(g, 142, 80, 34, 18, LEAF2);
      E.canopy(g, 280, 80, 36, 18, LEAF2);
    });
  },
);

export const spring = card(
  105,
  (p, g) => {
    day(p, 140);
    woods(g, 118, 9, { r: MID, rise: 26, depth: 60 });
    woods(g, 158, 3, { r: LEAF2, rise: 24, depth: 60 });
    meadow(g, 204, 0.6);
    dab(g, 214, 258, 168, 47, 0, STONE(0.4));
    g.save();
    g.beginPath();
    g.ellipse(214, 254, 156, 40, 0, 0, 7);
    g.clip();
    E.water(
      g,
      40,
      390,
      210,
      300,
      ramp('#1F7F86', '#3BA3A2', '#72C8BD', '#B5E6D8', '#E6F8EE'),
      (x, y) => 0.62 - 0.4 * smooth(226, 292, y) + 0.1 * smooth(80, 0, Math.abs(x - 160)),
      { step: 2.4, len: [8, 24] },
    );
    E.wavelets(g, 80, 350, 226, 288, 22, '#FFFFFF', { s: [4, 11] });
    g.restore();
  },
  (p, g) => {
    inside(g, () => {
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 - 0.4,
          s = 0.8 + 0.35 * Math.sin(a);
        E.rock(
          g,
          214 + Math.cos(a) * 164,
          260 + Math.sin(a) * 43,
          rnd(30, 44) * s,
          rnd(15, 22) * s,
          LIME,
        );
      }
      // Bathers up to their shoulders.
      for (const [x, y, s, skin, hair] of [
        [246, 252, 1, '#C98C60', '#2A1F1C'],
        [282, 262, 1.05, '#B97A4E', '#3A2620'],
      ]) {
        dab(g, x, y + 9 * s, 21 * s, 4 * s, 0, '#FFFFFF99');
        dab(g, x, y + 4 * s, 12 * s, 7 * s, 0, skin);
        dab(g, x, y - 9 * s, 7 * s, 8 * s, 0, skin);
        dab(g, x, y - 12.5 * s, 7.4 * s, 5.6 * s, 0, hair);
      }
      // A bamboo spout.
      line(
        g,
        [
          [28, 188],
          [118, 206],
        ],
        12,
        '#6E8B3A',
      );
      line(
        g,
        [
          [28, 185],
          [118, 203],
        ],
        4,
        '#B9CC6E',
      );
      for (const x of [52, 84, 112])
        line(
          g,
          [
            [x, 188 + (x - 28) * 0.2 - 6],
            [x - 1, 188 + (x - 28) * 0.2 + 7],
          ],
          2.4,
          '#4C6428',
        );
      line(
        g,
        [
          [70, 200],
          [68, 236],
        ],
        8,
        WOOD(0.3),
      );
      for (const [x, w, c] of [
        [121, 8, '#CFEDEE'],
        [120, 4, '#FFFFFF'],
        [125, 2, '#8CCBD6'],
      ]) {
        g.beginPath();
        g.moveTo(x - 2, 205);
        g.quadraticCurveTo(x + 11, 212, x + 11, 240);
        g.strokeStyle = c;
        g.lineWidth = w;
        g.stroke();
      }
      dab(g, 132, 242, 20, 6, 0, '#FFFFFF');
      E.bigLeaf(g, 412, 326, 118, -2.1, LEAF, { t: 0.5 });
      E.bigLeaf(g, 430, 312, 104, -1.75, LEAF2, { t: 0.52 });
      bed(g, 28, 306, 46, PINK);
    });
    // Steam, soft at the edges.
    E.layer(p, (q) => {
      q.filter = `blur(${4 * p.s}px)`;
      for (const [x, top, w, a] of [
        [176, 104, 13, 0.62],
        [214, 78, 17, 0.7],
        [322, 132, 11, 0.55],
      ]) {
        q.globalAlpha = a;
        q.strokeStyle = '#FFFFFF';
        for (const [from, width] of [
          [0, w],
          [0.35, w * 0.6],
        ]) {
          const y = E.lerp(236, top, from);
          q.lineWidth = width;
          q.beginPath();
          q.moveTo(x, y);
          q.bezierCurveTo(x - 30, y - 34, x + 30, (y + top) / 2, x + 4, (y + top) / 2 - 14);
          q.quadraticCurveTo(x - 16, top + 18, x + 8, top);
          q.stroke();
        }
      }
      q.filter = 'none';
    });
    rising(g, () => {
      B.tree(g, 372, 216, 178, 126, LEAF);
    });
  },
);

/* ---- Rock and open country ---- */
/** A steep wall. Ribs run down it and ledges cross it. */
const cliff = (g, points, tone) => {
  const xs = points.map(([x]) => x),
    ys = points.map(([, y]) => y),
    [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  E.ground(
    g,
    outline(points),
    x0,
    x1,
    y0,
    y1,
    CLIFF,
    (x, y) => tone + 1.5 * (fbm(x / 15 + 4, y / 120) - 0.5) - 0.16 * smooth(y0, y1, y),
    { l: [5, 10], h: [2.4, 4], ang: () => 1.5, step: 4 },
  );
  g.save();
  E.poly(g, points);
  g.clip();
  for (let i = 0; i < 26; i++) {
    const [x, y] = [rnd(x0, x1), rnd(y0 + 16, y1)],
      long = rnd(2, 6);
    for (let k = 0; k < long; k++) {
      const at = y + 5 * (fbm((x + k * 9) / 20, y) - 0.5);
      dab(g, x + k * 9, at + 3, rnd(6, 10), rnd(1.2, 2.4), 0.05, CLIFF(0.2));
      dab(g, x + k * 9, at, rnd(6, 10), rnd(1.4, 2.4), 0.05, CLIFF(0.92));
    }
  }
  g.restore();
};

export const cave = card(
  106,
  (p, g) => {
    day(p, 170);
    E.cloud(p, 60, 112, 130, 40);
    woods(g, 170, 5, { r: MID, rise: 20, depth: 70 });
    meadow(g, 222);
    face(
      g,
      soft([
        [18, 330],
        [30, 220],
        [62, 128],
        [128, 74],
        [226, 58],
        [320, 78],
        [384, 134],
        [410, 226],
        [424, 330],
      ]),
      10,
      424,
      54,
      H,
      LIME,
      (x, y) => 0.72 - 0.0011 * x - 0.0006 * y,
    );
    const mouth = [
      [104, 340],
      [110, 246],
      [126, 196],
      [160, 176],
      [178, 132],
      [226, 112],
      [262, 136],
      [286, 142],
      [318, 196],
      [322, 262],
      [332, 340],
    ];
    E.blob(g, mouth);
    fill(g, '#1E2928');
    g.save();
    E.blob(g, mouth);
    g.clip();
    const glow = g.createRadialGradient(228, 240, 6, 222, 226, 112);
    glow.addColorStop(0, '#FFE7A6');
    glow.addColorStop(0.3, '#EBA04A');
    glow.addColorStop(0.66, '#7A3F22CC');
    glow.addColorStop(1, '#1E292800');
    g.fillStyle = glow;
    g.fillRect(90, 100, 260, 220);
    // Folds of rock deeper inside, then dripstone in loose clusters.
    for (const points of [
      [
        [92, 330],
        [112, 214],
        [140, 196],
        [152, 246],
        [142, 330],
      ],
      [
        [340, 330],
        [320, 210],
        [298, 192],
        [286, 242],
        [300, 330],
      ],
    ]) {
      E.blob(g, points);
      fill(g, '#39403C');
    }
    for (const [x, y, w, h] of [
      [150, 168, 9, 30],
      [163, 156, 7, 52],
      [174, 146, 5, 24],
      [205, 112, 6, 26],
      [214, 110, 5, 44],
      [268, 128, 6, 22],
      [280, 134, 9, 62],
      [294, 150, 7, 36],
      [304, 166, 5, 20],
    ])
      for (const [side, tone] of [
        [1, 0.4],
        [-0.2, 0.7],
      ]) {
        g.beginPath();
        g.moveTo(x - w, y - 6);
        g.quadraticCurveTo(x - w * 0.3, y + h * 0.4, x, y + h);
        g.quadraticCurveTo(x + w * 0.3 * side, y + h * 0.4, x + w * side, y - 6);
        g.closePath();
        fill(g, LIME(tone));
      }
    E.rock(g, 150, 292, 34, 26, LIME);
    E.rock(g, 296, 292, 30, 20, LIME);
    g.restore();
    trail(g, [
      [188, 276],
      [250, 276],
      [320, 330],
      [120, 330],
    ]);
  },
  (p, g) => {
    inside(g, () => {
      person(g, 214, 286, 15, ['#D9502F', '#F58A5E', '#2A1F1C']);
      dab(g, 233, 268, 15, 15, 0, '#FFE08A55');
      dab(g, 233, 268, 4.6, 5.6, 0, '#FFF3C4');
      for (const [x, y, w, h] of [
        [88, 296, 58, 36],
        [338, 298, 64, 40],
        [48, 304, 50, 28],
        [380, 306, 48, 26],
      ])
        E.rock(g, x, y, w, h, LIME);
      E.canopy(g, 30, 302, 46, 24, LEAF, { flat: 0.3 });
      E.canopy(g, 396, 302, 46, 24, LEAF, { flat: 0.3 });
      E.flowers(g, 396, 294, 34, 10, 7, 8, CORAL);
      // Vines over the edge.
      for (const [x, y, l] of [
        [132, 118, 62],
        [292, 124, 54],
        [312, 140, 70],
      ]) {
        line(
          g,
          [
            [x, y],
            [x + 3, y + l * 0.5],
            [x - 1, y + l],
          ],
          2,
          LEAF(0.3),
        );
        for (let i = 0; i < 9; i++)
          E.leaf(g, x + rnd(-6, 7), y + (l * i) / 9, 11, 5, rnd(0.4, 2.6), LEAF(rnd(0.4, 0.8)));
      }
    });
    rising(g, () => {
      B.tree(g, 262, 78, 66, 74, LEAF);
      E.canopy(g, 140, 74, 52, 27, LEAF);
      E.canopy(g, 206, 58, 44, 22, LEAF2);
      E.canopy(g, 332, 88, 44, 22, LEAF);
      E.canopy(g, 74, 126, 34, 20, LEAF2);
      E.canopy(g, 384, 140, 32, 20, LEAF2);
    });
  },
);

export const landscape = card(
  107,
  (p, g) => {
    day(p, 176);
    E.cloud(p, 210, 124, 170, 48);
    hills(
      p,
      [
        [-10, 168],
        [90, 150],
        [170, 130],
        [226, 112],
        [280, 138],
        [350, 154],
        [430, 160],
      ],
      196,
      17,
    );
    E.mist(p, 210, 186, 420, 16, '#FBF6E6', 0.8);
    woods(g, 192, 7, { r: MID, rise: 12, depth: 20 });
    E.ground(
      g,
      outline([
        [0, 206],
        [W, 206],
        [W, H],
        [0, H],
      ]),
      0,
      W,
      206,
      H,
      GRASS,
      (_, y) => 0.8 - 0.32 * smooth(212, 300, y),
      { l: [6, 14], h: [1.6, 3], step: 3 },
    );
    // Rice fields on the valley floor.
    for (const [points, tone] of [
      [
        [
          [150, 214],
          [196, 212],
          [190, 224],
          [138, 226],
        ],
        0.92,
      ],
      [
        [
          [232, 212],
          [284, 214],
          [300, 226],
          [242, 225],
        ],
        0.84,
      ],
      [
        [
          [132, 230],
          [186, 228],
          [176, 246],
          [110, 248],
        ],
        0.72,
      ],
      [
        [
          [250, 230],
          [306, 231],
          [326, 248],
          [264, 248],
        ],
        0.96,
      ],
    ]) {
      poly(g, points, GRASS(tone));
      const [a, b, c, d] = points;
      for (let i = 1; i < 5; i++) {
        const t = i / 5;
        line(
          g,
          [
            [E.lerp(a[0], d[0], t), E.lerp(a[1], d[1], t)],
            [E.lerp(b[0], c[0], t), E.lerp(b[1], c[1], t)],
          ],
          1.2,
          GRASS(tone - 0.28),
        );
      }
    }
    // A river that winds toward the visitor.
    for (const [w, c] of [
      [1.35, '#E9D9A6'],
      [1, SEA(0.5)],
    ])
      for (let i = 0; i < 60; i++) {
        const t = i / 59,
          y = 210 + 100 * t ** 1.3;
        dab(
          g,
          212 + Math.sin(t * 7.2) * (8 + 26 * t),
          y,
          (3 + 22 * t) * w,
          (1.6 + 3.4 * t) * (w > 1 ? 1.2 : 1),
          0,
          c,
        );
      }
    for (let i = 0; i < 34; i++) {
      const t = rnd(),
        y = 210 + 100 * t ** 1.3;
      dab(
        g,
        212 + Math.sin(t * 7.2) * (8 + 26 * t) + rnd(-1, 1) * (2 + 15 * t),
        y,
        2 + 9 * t,
        0.7 + 1.1 * t,
        0,
        SEA(rnd(0.7, 1)),
      );
    }
    cliff(
      g,
      [
        [-20, 96],
        [72, 100],
        [104, 116],
        [98, 170],
        [112, 214],
        [84, 262],
        [-20, 296],
      ],
      0.7,
    );
  },
  (p, g) => {
    rising(g, () => {
      const right = [
        [440, 58],
        [344, 60],
        [312, 78],
        [320, 140],
        [302, 196],
        [330, 256],
        [440, 292],
      ];
      g.save();
      g.beginPath();
      g.rect(0, 0, W, H);
      g.clip();
      cliff(g, right, 0.54);
      g.restore();
      B.tree(g, 372, 72, 56, 62, LEAF);
      E.canopy(g, 336, 66, 32, 18, LEAF);
      E.canopy(g, 404, 62, 24, 18, LEAF2);
    });
    inside(g, () => {
      for (const [x, y, rx, ry] of [
        [34, 98, 52, 20],
        [88, 112, 28, 13],
        [30, 268, 58, 24],
        [92, 256, 30, 15],
        [394, 270, 62, 28],
        [330, 256, 32, 16],
        [318, 150, 17, 11],
        [102, 176, 16, 10],
      ])
        E.canopy(g, x, y, rx, ry, LEAF, { flat: 0.2 });
      B.hut(g, 160, 232, 0.8);
      B.hut(g, 292, 230, 0.7);
      // A lookout with a wooden rail.
      E.ground(
        g,
        soft([
          [-20, 292],
          [90, 284],
          [180, 300],
          [196, 330],
          [-20, 330],
        ]),
        0,
        200,
        282,
        H,
        PAVE,
        () => 0.56,
        { l: [6, 12], h: [1.6, 3], step: 3 },
      );
      person(g, 76, 297, 15, ['#D9502F', '#F58A5E'], 1);
      person(g, 100, 299, 11, ['#2E7C8F', '#6DB5C6']);
      for (const x of [16, 56, 96, 136, 172])
        line(
          g,
          [
            [x, 280 + x * 0.03],
            [x, 308 + x * 0.03],
          ],
          5,
          WOOD(0.3),
        );
      for (const y of [284, 296])
        line(
          g,
          [
            [-4, y],
            [176, y + 5],
          ],
          4,
          WOOD(0.62),
        );
      bed(g, 398, 308, 40, GOLD);
    });
    birds(g, 188, 80);
  },
);

export const forest = card(
  108,
  (p, g) => {
    E.ground(
      g,
      outline([
        [0, 0],
        [W, 0],
        [W, H],
        [0, H],
      ]),
      0,
      W,
      0,
      H,
      LEAF,
      (x, y) => 0.24 + 0.62 * smooth(210, 0, Math.hypot(x - 226, (y - 92) * 1.2)),
      { l: [8, 16], h: [4, 6], ang: () => 0.7, step: 5 },
    );
    for (const [x, y, rx, ry] of [
      [60, 150, 90, 40],
      [360, 150, 90, 44],
      [210, 176, 80, 24],
    ])
      E.canopy(g, x, y, rx, ry, MID, { lo: 0.1, hi: 0.8 });
    // Tall trunks, the nearer ones darker.
    for (const [x, w, tone, foot] of [
      [142, 11, 0.62, 214],
      [286, 13, 0.58, 218],
      [330, 9, 0.7, 206],
      [100, 9, 0.7, 206],
    ]) {
      poly(
        g,
        [
          [x - w * 0.6, -5],
          [x + w * 0.6, -5],
          [x + w, foot - 20],
          [x + w * 2.1, foot],
          [x - w * 2.1, foot],
          [x - w, foot - 20],
        ],
        WOOD(tone * 0.5),
      );
      line(
        g,
        [
          [x - w * 0.4, 0],
          [x - w * 0.7, foot - 18],
        ],
        w * 0.4,
        WOOD(tone),
      );
    }
    E.ground(
      g,
      outline([
        [0, 212],
        [W, 212],
        [W, H],
        [0, H],
      ]),
      0,
      W,
      212,
      H,
      ramp('#2A2A1E', '#4C4026', '#7A6034', '#A98648', '#D3B56E'),
      (x, y) => 0.42 - 0.2 * smooth(250, 310, y) + 0.2 * smooth(160, 0, Math.abs(x - 210)),
      { l: [6, 13], h: [2, 3.4], ang: (x) => x * 0.05, step: 3 },
    );
    for (let i = 0; i < 40; i++)
      E.leaf(
        g,
        rnd(0, 420),
        rnd(222, 306),
        rnd(8, 16),
        rnd(3, 5),
        rnd(3),
        ['#8E5A2B', '#B98A3E', '#5D7A3A', '#D19A4A'][Math.floor(rnd(4))],
      );
    // Light through the crowns.
    g.save();
    g.globalAlpha = 0.16;
    for (const [x, w] of [
      [176, 26],
      [232, 38],
      [286, 20],
    ])
      poly(
        g,
        [
          [x, 0],
          [x + w * 0.5, 0],
          [x + w - 40, 230],
          [x - 60, 230],
        ],
        '#FFF6C8',
      );
    g.restore();
  },
  (p, g) => {
    inside(g, () => {
      for (const [x, y, l, a] of [
        [70, 262, 96, -2.5],
        [350, 262, 96, -0.7],
        [96, 246, 84, -2.0],
        [330, 246, 84, -1.15],
      ])
        E.bigLeaf(g, x, y, l, a, LEAF, { t: 0.44 });
      // Rafflesia: five fleshy lobes around a deep bowl.
      dab(g, 214, 274, 124, 26, 0, '#1A1A1255');
      g.save();
      g.translate(212, 238);
      g.scale(1, 0.64);
      const lobes = [-1.57, -0.31, 0.94, 2.2, 3.46];
      for (const a of [lobes[0], lobes[1], lobes[4], lobes[2], lobes[3]]) {
        g.save();
        g.rotate(a);
        dab(g, 66, 5, 50, 43, 0, '#7A2219');
        dab(g, 64, 0, 48, 41, 0, '#C93F2A');
        dab(g, 60, -6, 38, 30, 0, '#DE5A3C');
        g.save();
        g.beginPath();
        g.ellipse(64, 0, 46, 39, 0, 0, 7);
        g.clip();
        for (let i = 0; i < 26; i++)
          dab(
            g,
            rnd(28, 108),
            rnd(-36, 36),
            rnd(2.4, 6),
            rnd(2, 4.4),
            rnd(3),
            i % 3 ? '#FFD9B8' : '#F4A98A',
          );
        g.restore();
        g.restore();
      }
      dab(g, 0, 4, 45, 45, 0, '#8E2A1E');
      dab(g, 0, 0, 43, 42, 0, '#E9764E');
      dab(g, -4, -4, 36, 34, 0, '#F39A6C');
      dab(g, 0, 3, 28, 25, 0, '#4E130F');
      dab(g, 0, 9, 23, 17, 0, '#8E2A1E');
      for (let i = 0; i < 9; i++) dab(g, rnd(-14, 14), rnd(2, 16), 2, 5, 0, '#F2A32E');
      g.restore();
      // A bud on the way.
      dab(g, 350, 288, 24, 6, 0, '#1A1A1255');
      dab(g, 350, 274, 19, 17, 0, '#8E2A1E');
      dab(g, 346, 270, 14, 12, 0, '#C9583A');
      line(
        g,
        [
          [350, 258],
          [344, 272],
          [348, 288],
        ],
        2,
        '#6B1F1A',
      );
      E.bigLeaf(g, 6, 330, 116, -1.0, LEAF2, { t: 0.56 });
      E.bigLeaf(g, 418, 330, 104, -2.2, LEAF2, { t: 0.56 });
    });
    rising(g, () => {
      // The nearest tree stands on wide roots and leaves the frame.
      poly(
        g,
        [
          [26, 52],
          [66, 52],
          [70, 180],
          [88, 238],
          [128, 262],
          [-20, 268],
          [-20, 240],
          [18, 196],
        ],
        WOOD(0.18),
      );
      for (const [a, b, c] of [
        [
          [34, 56],
          [30, 190],
          [-6, 256],
        ],
        [
          [46, 56],
          [48, 200],
          [40, 262],
        ],
        [
          [58, 56],
          [62, 186],
          [100, 254],
        ],
      ])
        line(g, [a, b, c], 5, WOOD(0.46));
      E.canopy(g, 44, 58, 66, 36, LEAF);
      E.canopy(g, 108, 74, 36, 20, LEAF);
    });
  },
);

export const farm = card(
  109,
  (p, g) => {
    day(p, 180);
    E.cloud(p, 92, 122, 150, 44);
    E.cloud(p, 356, 132, 120, 34, { a: 0.85, n: 11 });
    E.mountain(
      p,
      curve([
        [-10, 184],
        [90, 176],
        [170, 132],
        [222, 78],
        [246, 76],
        [300, 128],
        [370, 168],
        [430, 180],
      ]),
      206,
      -10,
      430,
      BLUE,
      { fold: 30, seed: 5, mist: '#F6F1DC', fade: 0.75, contrast: 1.2, peak: 234 },
    );
    E.mist(p, 210, 192, 420, 16, '#FBF6E6', 0.85);
    woods(g, 192, 11, { rise: 10, depth: 16 });
    rect(g, 0, 200, W, 110, LEAF(0.2));
    // Tea in rows that follow the slope, wider toward the visitor.
    for (let i = 0; i < 11; i++) {
      const y = 202 + 5.4 * i + 0.66 * i * i,
        s = 3 + i * 0.95,
        row = (x) => y + Math.sin(x / 74 + i * 0.22) * (4 + i * 0.7) - 12 * smooth(0, 420, x);
      for (let x = -8; x < 430; x += s * 0.95)
        dab(g, x, row(x) + s * 0.9, s * 1.1, s * 0.9, 0, LEAF(0.08));
      for (const [d, lo, hi, k] of [
        [0.35, 0.28, 0.46, 1],
        [-0.15, 0.46, 0.68, 0.78],
        [-0.55, 0.68, 0.98, 0.5],
      ])
        for (let x = -8; x < 430; x += s * 0.62)
          E.leaf(
            g,
            x + rnd(-2, 2),
            row(x) + s * d + rnd(-1, 1),
            s * 1.9 * k,
            s * 1.05 * k,
            rnd(-0.9, 0.9),
            LEAF(rnd(lo, hi)),
          );
    }
  },
  (p, g) => {
    inside(g, () => {
      // A tea picker with a basket on the back.
      const [x, y] = [252, 284];
      dab(g, x + 4, y + 4, 34, 7, 0, '#0F3A3355');
      E.poly(g, [
        [x - 20, y + 4],
        [x + 18, y + 4],
        [x + 13, y - 34],
        [x - 13, y - 34],
      ]);
      fill(g, '#2E7C8F');
      poly(
        g,
        [
          [x - 20, y + 4],
          [x - 6, y + 4],
          [x - 4, y - 34],
          [x - 13, y - 34],
        ],
        '#4FA0AE',
      );
      dab(g, x, y - 46, 16, 20, 0, '#D9502F');
      dab(g, x - 5, y - 49, 8, 15, 0, '#F58A5E');
      line(
        g,
        [
          [x - 12, y - 54],
          [x - 28, y - 38],
          [x - 42, y - 36],
        ],
        7,
        '#D9502F',
      );
      dab(g, x - 45, y - 36, 4.4, 4, 0, '#C98C60');
      dab(g, x, y - 72, 9, 10, 0, '#C98C60');
      poly(
        g,
        [
          [x + 8, y - 60],
          [x + 34, y - 62],
          [x + 29, y - 26],
          [x + 12, y - 26],
        ],
        '#B98A3E',
      );
      for (let i = 0; i < 4; i++)
        line(
          g,
          [
            [x + 9 + i, y - 54 + i * 8],
            [x + 33 - i, y - 56 + i * 8],
          ],
          2,
          '#7A5A24',
        );
      E.canopy(g, x + 21, y - 64, 15, 8, LEAF2, { hi: 1 });
      dab(g, x, y - 77, 23, 6, 0, '#C9923F');
      poly(
        g,
        [
          [x - 22, y - 78],
          [x + 22, y - 78],
          [x, y - 98],
        ],
        '#E9B65C',
      );
      poly(
        g,
        [
          [x - 22, y - 78],
          [x - 4, y - 78],
          [x, y - 98],
        ],
        '#FFDC93',
      );
      // Leaves in front of the skirt.
      for (let i = 0; i < 46; i++)
        E.leaf(g, rnd(206, 306), 292 + rnd(-7, 8), 15, 8, rnd(-0.9, 0.9), LEAF(rnd(0.3, 0.95)));
      bed(g, 46, 304, 56, GOLD, LEAF2);
      E.flowers(g, 100, 304, 22, 6, 4, 8, PINK);
    });
    rising(g, () => {
      B.tree(g, 88, 226, 196, 128, LEAF);
    });
    birds(g, 316, 92);
  },
);

/* ---- Buildings ---- */
export const village = card(
  110,
  (p, g) => {
    day(p, 196);
    E.cloud(p, 330, 124, 170, 52);
    E.cloud(p, 70, 136, 130, 36, { a: 0.85, n: 11 });
    hills(
      p,
      [
        [-10, 166],
        [80, 132],
        [160, 158],
        [250, 166],
        [340, 130],
        [430, 160],
      ],
      210,
      26,
    );
    woods(g, 196, 12, { rise: 18, depth: 40 });
    meadow(g, 222);
    // Flooded fields with young rice in front of the houses.
    for (const [y, tone] of [
      [272, 0.72],
      [292, 0.6],
    ]) {
      E.ground(
        g,
        outline([
          [0, y],
          [W, y - 6],
          [W, y + 20],
          [0, y + 22],
        ]),
        0,
        W,
        y - 6,
        y + 22,
        SEA,
        () => tone,
        { l: [8, 16], h: [1.4, 2.4], step: 3 },
      );
      line(
        g,
        [
          [-4, y],
          [W, y - 6],
        ],
        5,
        GRASS(0.36),
      );
      line(
        g,
        [
          [-4, y - 2],
          [W, y - 8],
        ],
        2,
        GRASS(0.86),
      );
      for (let x = 8; x < W; x += 15)
        E.grass(g, x + rnd(-2, 2), y + 15 - x * 0.014, 10, GRASS, 6, 0.6);
    }
  },
  (p, g) => {
    B.rumahGadang(g, 338, 238, 21, { yaw: -0.5 });
    B.rumahGadang(g, 168, 262, 39, { yaw: -0.5 });
    inside(g, () => {
      person(g, 236, 268, 9, ['#D9502F', '#F58A5E'], 1);
      person(g, 248, 269, 6.8, ['#E9A93A', '#FFD67E']);
      person(g, 300, 300, 10, ['#2E7C8F', '#6DB5C6'], 1);
    });
    rising(g, () => {
      E.palm(g, 392, 262, 196, -22, { f: 0.34, n: 14 });
    });
    inside(g, () => {
      bed(g, 22, 280, 38, CORAL);
      bed(g, 404, 274, 34, PINK);
    });
    birds(g, 292, 78);
  },
);

export const heritage = card(
  111,
  (p, g) => {
    day(p, 200);
    E.cloud(p, 320, 128, 180, 56);
    E.cloud(p, 80, 134, 140, 40, { a: 0.85, n: 11 });
    hills(
      p,
      [
        [-10, 150],
        [60, 128],
        [140, 160],
        [220, 170],
        [300, 142],
        [366, 116],
        [430, 146],
      ],
      212,
      31,
    );
    woods(g, 200, 14, { rise: 14, depth: 40 });
    meadow(g, 224);
    trail(g, [
      [236, 236],
      [262, 236],
      [300, 262],
      [262, 330],
      [120, 330],
      [196, 272],
    ]);
    B.tree(g, 62, 246, 118, 100, LEAF);
    B.tree(g, 372, 244, 104, 88, LEAF);
  },
  (p, g) => {
    /** A standing stone with a carved fern curl. */
    const stone = (x, y, w, h, seed, curl) => {
      E.reseed(seed);
      g.save();
      g.globalAlpha = 0.34;
      dab(g, x + w * 0.24, y, w * 0.86, w * 0.14, 0, '#14342E');
      g.restore();
      const body = (c) => {
        c.beginPath();
        c.moveTo(x - w * 0.54, y);
        c.bezierCurveTo(
          x - w * 0.58,
          y - h * 0.3,
          x - w * 0.44,
          y - h * 0.56,
          x - w * 0.3,
          y - h * 0.76,
        );
        c.quadraticCurveTo(x - w * 0.24, y - h * 0.93, x + w * 0.08, y - h);
        c.quadraticCurveTo(x + w * 0.36, y - h * 1.01, x + w * 0.42, y - h * 0.88);
        c.quadraticCurveTo(x + w * 0.34, y - h * 0.78, x + w * 0.38, y - h * 0.64);
        c.bezierCurveTo(x + w * 0.5, y - h * 0.42, x + w * 0.56, y - h * 0.2, x + w * 0.52, y);
        c.closePath();
      };
      face(
        g,
        body,
        x - w * 0.6,
        x + w * 0.6,
        y - h * 1.05,
        y + 4,
        STONE,
        (at, up) =>
          clamp(
            0.64 -
              (0.46 * (at - x)) / w +
              (0.1 * (y - up)) / h +
              0.3 * (fbm(at / 26, up / 60) - 0.5),
          ),
        1.25,
      );
      if (curl) {
        // Fern tips that roll up, one large and one small.
        const roll = (cx, cy, size, turn, foot) =>
          [
            [w * 0.016, STONE(0.98), 0.066],
            [0, '#46524F', 0.066],
          ].forEach(([d, colour, k]) => {
            const points = [];
            for (let i = 0; i <= 60; i++) {
              const t = i / 60,
                a = 0.3 + t * 9.2,
                q = size * (1 - t * 0.86);
              points.push([cx + d + turn * Math.cos(a) * q, cy + d - Math.sin(a) * q]);
            }
            g.beginPath();
            g.moveTo(foot[0] + d, foot[1] + d);
            g.quadraticCurveTo(cx + d + turn * size * 1.14, cy + d + size * 1.3, ...points[0]);
            for (const point of points) g.lineTo(...point);
            g.strokeStyle = colour;
            g.lineWidth = w * k;
            g.stroke();
          });
        roll(x + w * 0.02, y - h * 0.62, w * 0.23, -1, [x + w * 0.06, y - h * 0.1]);
        roll(x + w * 0.2, y - h * 0.3, w * 0.13, 1, [x + w * 0.06, y - h * 0.1]);
      }
      for (let i = 0; i < 6; i++)
        dab(
          g,
          x + rnd(-w, w) * 0.34,
          y - rnd(0.05, 0.9) * h,
          rnd(3, 7),
          rnd(2, 4),
          rnd(3),
          '#7FA05A77',
        );
      for (let i = 0; i < 7; i++)
        E.grass(g, x + (i / 6 - 0.5) * w * 1.1, y + 5, w * 0.16 + 4, GRASS, 6, 0.55);
    };
    inside(g, () => {
      stone(118, 256, 34, 74, 5, true);
      stone(318, 252, 30, 62, 6, false);
      stone(352, 268, 38, 84, 7, true);
      stone(76, 274, 40, 62, 8, false);
    });
    stone(206, 288, 118, 252, 9, true);
    inside(g, () => {
      person(g, 296, 290, 11, ['#D9502F', '#F58A5E'], 1);
      person(g, 310, 292, 8.4, ['#2E7C8F', '#6DB5C6']);
      bed(g, 34, 306, 50, CORAL);
      bed(g, 396, 306, 48, GOLD);
    });
  },
);

export const museum = card(
  112,
  (p, g) => {
    day(p, 206);
    E.cloud(p, 74, 134, 160, 50);
    E.cloud(p, 352, 122, 170, 52);
    woods(g, 206, 15, { rise: 16, depth: 40 });
    meadow(g, 230);
    trail(g, [
      [176, 262],
      [244, 262],
      [320, 330],
      [100, 330],
    ]);
    B.tree(g, 34, 258, 126, 96, LEAF);
    B.tree(g, 392, 258, 120, 92, LEAF);
  },
  (p, g) => {
    const wall = ramp('#C9B48A', '#E3D0A6', '#F6E9CB', '#FFFAEA');
    const block = (x, y, w, h, tone) =>
      E.ground(
        g,
        outline([
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
        ]),
        x,
        x + w,
        y,
        y + h,
        wall,
        () => tone,
        { l: [8, 16], h: [1.4, 2.4], step: 4 },
      );
    rising(g, () => {
      // The flag stands behind the roof and leaves the frame.
      line(
        g,
        [
          [210, 104],
          [210, 34],
        ],
        3,
        '#8A5A3C',
      );
      dab(g, 210, 32, 4, 4, 0, '#F2B94F');
      for (const [y, c] of [
        [50, '#D8382B'],
        [61, '#FFFDF6'],
      ]) {
        g.beginPath();
        g.moveTo(211, y);
        g.quadraticCurveTo(226, y - 4, 238, y + 1);
        g.quadraticCurveTo(248, y + 4, 256, y);
        g.lineTo(256, y + 11);
        g.quadraticCurveTo(248, y + 15, 238, y + 12);
        g.quadraticCurveTo(226, y + 7, 211, y + 11);
        g.closePath();
        fill(g, c);
      }
    });
    inside(g, () => {
      dab(g, 226, 268, 186, 9, 0, '#14342E55');
      // Wings on both sides.
      for (const [x, tone] of [
        [52, 0.62],
        [294, 0.44],
      ]) {
        block(x, 176, 74, 88, tone);
        poly(
          g,
          [
            [x - 6, 178],
            [x + 80, 178],
            [x + 70, 156],
            [x + 4, 156],
          ],
          TILE(0.42),
        );
        for (let i = 0; i < 9; i++)
          line(
            g,
            [
              [x + 4 + i * 8, 157],
              [x - 4 + i * 10, 177],
            ],
            1.4,
            TILE(0.2),
          );
        line(
          g,
          [
            [x + 4, 156],
            [x + 70, 156],
          ],
          3,
          TILE(0.8),
        );
        for (const at of [x + 20, x + 54]) {
          arch(g, at, 11, 192, 236, '#FFFDF3');
          arch(g, at, 8, 195, 235, '#2F5C66');
          line(
            g,
            [
              [at, 196],
              [at, 235],
            ],
            2,
            '#FFFDF3',
          );
          line(
            g,
            [
              [at - 8, 215],
              [at + 8, 215],
            ],
            2,
            '#FFFDF3',
          );
        }
      }
      // The hall behind its columns.
      rect(g, 124, 146, 172, 112, '#6B4636');
      arch(g, 210, 17, 178, 258, '#33241F');
      rect(g, 208.6, 190, 2.8, 68, '#8A5A3C');
      dab(g, 210, 214, 34, 34, 0, '#FFD98A22');
      for (const x of [128, 156, 184, 224, 252, 280]) {
        block(x, 150, 13, 106, 0.86);
        rect(g, x + 9, 150, 4, 106, wall(0.24));
        rect(g, x - 2.5, 146, 18, 6, wall(0.95));
        rect(g, x - 2.5, 252, 18, 6, wall(0.7));
      }
      block(114, 132, 192, 16, 0.9);
      rect(g, 114, 145, 192, 3, wall(0.2));
      for (let i = 0; i < 4; i++) block(118 - i * 9, 257 + i * 7, 184 + i * 18, 7, 0.95 - i * 0.12);
      for (let i = 0; i < 4; i++)
        rect(g, 118 - i * 9, 262.6 + i * 7, 184 + i * 18, 1.6, wall(0.14));
      poly(
        g,
        [
          [106, 134],
          [314, 134],
          [210, 82],
        ],
        TILE(0.3),
      );
      poly(
        g,
        [
          [130, 128],
          [290, 128],
          [210, 90],
        ],
        wall(0.8),
      );
      poly(
        g,
        [
          [106, 134],
          [210, 82],
          [210, 90],
          [126, 132],
        ],
        TILE(0.72),
      );
      line(
        g,
        [
          [104, 134],
          [316, 134],
        ],
        4,
        wall(1),
      );
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        line(
          g,
          [
            [210 + Math.cos(a) * 9, 113 + Math.sin(a) * 9],
            [210 + Math.cos(a) * 13, 113 + Math.sin(a) * 13],
          ],
          2.4,
          '#E9A23C',
        );
      }
      dab(g, 210, 113, 7.4, 7.4, 0, '#F2B94F');
      person(g, 172, 298, 11, ['#D9502F', '#F58A5E']);
      person(g, 187, 300, 8, ['#E9A93A', '#FFD67E']);
      person(g, 258, 296, 11, ['#2E7C8F', '#6DB5C6'], 1);
      bed(g, 44, 302, 54, CORAL);
      bed(g, 380, 302, 54, CORAL);
    });
  },
);

export const worship = card(
  113,
  (p, g) => {
    sky(p, 206, [
      [0, '#86C3DE'],
      [0.45, '#C4E0E0'],
      [0.8, '#FBE6BE'],
      [1, '#FFD49A'],
    ]);
    E.cloud(p, 82, 132, 160, 46);
    E.cloud(p, 350, 142, 150, 40);
    hills(
      p,
      [
        [-10, 176],
        [80, 158],
        [180, 170],
        [290, 156],
        [360, 136],
        [430, 160],
      ],
      212,
      41,
    );
    woods(g, 206, 16, { rise: 14, depth: 36 });
    meadow(g, 230);
    trail(g, [
      [-20, 256],
      [440, 256],
      [440, 276],
      [-20, 276],
    ]);
    // The pool for washing mirrors the walls.
    E.water(
      g,
      0,
      W,
      276,
      H,
      SEA,
      (x, y) => 0.62 - 0.3 * smooth(278, 306, y) + 0.2 * smooth(90, 20, Math.abs(x - 210)),
      { step: 2.4, len: [8, 24] },
    );
    rect(g, 0, 272, W, 6, '#F4E6C4');
    rect(g, 0, 277, W, 2, '#B79F72');
  },
  (p, g) => {
    const roof = ramp('#2A2626', '#3F3835', '#5C514A', '#83736A', '#B3A08F');
    /** One of the stacked roofs. Its edges sweep up a little. */
    const tier = (half, top, bottom, near) => {
      const shape = (c) => {
        c.beginPath();
        c.moveTo(210 - near, top);
        c.lineTo(210 + near, top);
        c.quadraticCurveTo(
          210 + half * 0.62,
          bottom - (bottom - top) * 0.24,
          210 + half,
          bottom - 5,
        );
        c.quadraticCurveTo(210, bottom + 7, 210 - half, bottom - 5);
        c.quadraticCurveTo(210 - half * 0.62, bottom - (bottom - top) * 0.24, 210 - near, top);
        c.closePath();
      };
      E.ground(
        g,
        shape,
        210 - half,
        210 + half,
        top,
        bottom + 6,
        roof,
        (x) => 0.62 - (0.4 * (x - 210 + half)) / (2 * half),
        { l: [6, 12], h: [1.8, 2.6], step: 3.4 },
      );
      g.beginPath();
      g.moveTo(210 - half, bottom - 5);
      g.quadraticCurveTo(210, bottom + 7, 210 + half, bottom - 5);
      g.strokeStyle = '#F2B94F';
      g.lineWidth = 3.4;
      g.stroke();
    };
    inside(g, () => {
      dab(g, 226, 262, 176, 8, 0, '#14342E44');
      rect(g, 84, 186, 252, 74, '#FFF8E4');
      E.ground(
        g,
        outline([
          [84, 186],
          [336, 186],
          [336, 260],
          [84, 260],
        ]),
        84,
        336,
        186,
        260,
        ramp('#D9C49B', '#EFDFBC', '#FBF2DA', '#FFFDF3'),
        (x) => 0.92 - 0.0014 * (x - 84),
        { l: [8, 16], h: [1.4, 2.4], step: 4 },
      );
      rect(g, 80, 254, 260, 9, '#D9C49B');
      for (const x of [110, 146, 274, 310]) {
        arch(g, x, 12, 202, 252, '#E9A23C');
        arch(g, x, 9, 205, 252, '#2F7F78');
        line(
          g,
          [
            [x, 207],
            [x, 252],
          ],
          1.8,
          '#FFF6DE',
        );
        line(
          g,
          [
            [x - 9, 228],
            [x + 9, 228],
          ],
          1.8,
          '#FFF6DE',
        );
      }
      arch(g, 210, 26, 188, 260, '#E9A23C');
      arch(g, 210, 21, 193, 260, '#1E5B57');
      arch(g, 210, 14, 201, 260, '#FFD98A');
      dab(g, 210, 252, 14, 10, 0, '#F2A32E66');
    });
    rising(g, () => {
      rect(g, 134, 128, 152, 24, '#FFF3D2');
      for (let x = 142; x < 284; x += 12) rect(g, x, 134, 6, 12, '#2F7F78');
      rect(g, 168, 82, 84, 20, '#FFF3D2');
      for (let x = 174; x < 250; x += 11) rect(g, x, 87, 5, 10, '#2F7F78');
      tier(152, 142, 188, 74);
      tier(98, 94, 132, 40);
      tier(56, 46, 86, 3);
      line(
        g,
        [
          [210, 48],
          [210, 20],
        ],
        3,
        '#C98A2A',
      );
      for (const [y, r] of [
        [44, 5],
        [35, 3.6],
      ])
        dab(g, 210, y, r, r, 0, '#F2B94F');
      g.beginPath();
      g.arc(210, 18, 8, -0.5, 3.64);
      g.strokeStyle = '#F2A32E';
      g.lineWidth = 3.4;
      g.stroke();
      E.palm(g, 48, 264, 168, -14, { f: 0.36, n: 13 });
      E.palm(g, 380, 264, 150, 16, { f: 0.36, n: 13 });
    });
    inside(g, () => {
      g.save();
      g.globalAlpha = 0.34;
      for (let i = 0; i < 40; i++)
        dab(g, rnd(96, 324), rnd(281, 304), rnd(8, 22), 1.6, 0, '#FFF8E4');
      for (let i = 0; i < 12; i++)
        dab(g, rnd(196, 224), rnd(281, 304), rnd(5, 11), 1.6, 0, '#FFC95C');
      g.restore();
      person(g, 168, 269, 9.5, ['#FFFDF6', '#FFFFFF', '#2A1F1C']);
      person(g, 252, 270, 9.5, ['#2E7C8F', '#8AC6D0', '#EDE3C8']);
      person(g, 264, 271, 7, ['#E9A93A', '#FFD67E', '#FFF3D2']);
      bed(g, 24, 274, 30, PINK);
      bed(g, 398, 274, 30, PINK);
    });
  },
);

export const building = card(
  114,
  (p, g) => {
    day(p, 220);
    E.cloud(p, 70, 110, 160, 48);
    E.cloud(p, 350, 104, 150, 44);
    woods(g, 176, 18, { rise: 24, depth: 90 });
    E.ground(
      g,
      outline([
        [0, 256],
        [W, 256],
        [W, H],
        [0, H],
      ]),
      0,
      W,
      256,
      H,
      PAVE,
      (_, y) => 0.62 - 0.24 * smooth(270, 310, y),
      { l: [7, 15], h: [1.6, 3.2], step: 3.4 },
    );
  },
  (p, g) => {
    const pane = (x, y, w, h, shutter) => {
      arch(g, x, w / 2 + 2.6, y - 2.6, y + h + 2, '#FFF8E4');
      arch(g, x, w / 2, y, y + h, '#26444A');
      line(
        g,
        [
          [x, y + 2],
          [x, y + h],
        ],
        1.8,
        '#FFF8E4',
      );
      line(
        g,
        [
          [x - w / 2, y + h * 0.5],
          [x + w / 2, y + h * 0.5],
        ],
        1.8,
        '#FFF8E4',
      );
      for (const s of [-1, 1]) {
        const at = x + s * (w / 2 + 6.6);
        rect(g, at - 4.4, y + 4, 8.8, h - 3, shutter);
        for (let i = 0; i < 5; i++)
          rect(g, at - 3.4, y + 7 + (i * (h - 8)) / 5, 6.8, 1.4, '#00000033');
      }
      rect(g, x - w / 2 - 11, y + h + 1, w + 22, 4, '#FFF8E4');
    };
    const plaster = (shape, x0, x1, y0, y1, r) =>
      E.ground(g, shape, x0, x1, y0, y1, r, (x) => 0.82 - (0.4 * (x - x0)) / (x1 - x0), {
        l: [8, 16],
        h: [1.4, 2.6],
        step: 4,
      });
    inside(g, () => {
      dab(g, 220, 264, 214, 8, 0, '#4A2F1E44');
      // Left: cream walls under a tiled roof, over an arcade.
      plaster(
        outline([
          [14, 142],
          [140, 142],
          [140, 262],
          [14, 262],
        ]),
        14,
        140,
        142,
        262,
        ramp('#D3BC8C', '#EAD9B0', '#F9EED2', '#FFFBEC'),
      );
      E.ground(
        g,
        outline([
          [4, 146],
          [144, 146],
          [136, 108],
          [24, 108],
        ]),
        4,
        144,
        108,
        146,
        TILE,
        (x) => 0.62 - 0.0016 * x,
        { l: [4, 7], h: [2, 3], ang: () => 1.4, step: 4 },
      );
      line(
        g,
        [
          [24, 108],
          [136, 108],
        ],
        4,
        TILE(0.86),
      );
      line(
        g,
        [
          [2, 146],
          [144, 146],
        ],
        4,
        '#FFF8E4',
      );
      for (const x of [42, 78, 114]) pane(x, 156, 14, 28, '#C8743A');
      rect(g, 14, 196, 126, 6, '#FFF8E4');
      for (const x of [38, 78, 118]) {
        arch(g, x, 17, 206, 262, '#FFF8E4');
        arch(g, x, 13.4, 210, 262, '#4B3A33');
        arch(g, x, 8, 220, 262, '#7A4A36');
      }
      // Right: green walls with a parapet.
      plaster(
        outline([
          [278, 132],
          [408, 132],
          [408, 262],
          [278, 262],
        ]),
        278,
        408,
        132,
        262,
        ramp('#3F7F78', '#62A096', '#8CC0B0', '#B9DBC8'),
      );
      rect(g, 272, 124, 142, 9, '#FFF8E4');
      for (let x = 278; x < 410; x += 11) rect(g, x, 110, 5, 14, '#FFF3D2');
      rect(g, 272, 105, 142, 6, '#FFF8E4');
      for (const x of [302, 343, 384]) pane(x, 148, 14, 32, '#F6E3B4');
      rect(g, 278, 194, 130, 6, '#FFF8E4');
      for (const x of [302, 384]) pane(x, 212, 15, 34, '#F6E3B4');
      arch(g, 343, 14, 206, 262, '#FFF8E4');
      arch(g, 343, 10.4, 210, 262, '#7A3A32');
    });
    rising(g, () => {
      // Middle: a rose gable that leaves the frame.
      const gable = (d) => (c) => {
        c.beginPath();
        c.moveTo(136 - d, 263);
        c.lineTo(136 - d, 112 - d);
        c.quadraticCurveTo(160 - d, 108 - d, 160 - d, 80 - d);
        c.quadraticCurveTo(182 - d, 76 - d, 182 - d * 0.5, 54 - d);
        c.quadraticCurveTo(209, 22 - d, 236 + d * 0.5, 54 - d);
        c.quadraticCurveTo(236 + d, 76 - d, 258 + d, 80 - d);
        c.quadraticCurveTo(258 + d, 108 - d, 282 + d, 112 - d);
        c.lineTo(282 + d, 263);
        c.closePath();
      };
      gable(7)(g);
      fill(g, '#8E4238');
      gable(5)(g);
      fill(g, '#FFF8E4');
      plaster(gable(0), 136, 282, 30, 263, ramp('#B24F48', '#D9705F', '#EE9A80', '#F8BDA2'));
      dab(g, 209, 76, 14, 14, 0, '#FFF8E4');
      dab(g, 209, 76, 10, 10, 0, '#26444A');
      line(
        g,
        [
          [209, 66],
          [209, 86],
        ],
        1.8,
        '#FFF8E4',
      );
      line(
        g,
        [
          [199, 76],
          [219, 76],
        ],
        1.8,
        '#FFF8E4',
      );
      rect(g, 130, 108, 158, 7, '#FFF8E4');
      for (const x of [166, 209, 252]) pane(x, 128, 16, 42, '#2F7F68');
      // A balcony over the door.
      rect(g, 138, 186, 142, 7, '#FFF8E4');
      for (let x = 146; x < 276; x += 9)
        line(
          g,
          [
            [x, 172],
            [x, 186],
          ],
          2,
          '#26444A',
        );
      line(
        g,
        [
          [142, 172],
          [276, 172],
        ],
        3,
        '#26444A',
      );
      for (const x of [162, 256]) pane(x, 208, 15, 36, '#2F7F68');
      arch(g, 209, 20, 200, 263, '#FFF8E4');
      arch(g, 209, 15.6, 204, 263, '#2F7F68');
      line(
        g,
        [
          [209, 206],
          [209, 262],
        ],
        2,
        '#1E5748',
      );
      dab(g, 214, 238, 2, 2, 0, '#FFC95C');
    });
    inside(g, () => {
      B.lamp(g, 126, 288, 86);
      B.lamp(g, 300, 288, 86);
      person(g, 176, 288, 11.5, ['#E9A93A', '#FFD67E']);
      person(g, 244, 292, 12, ['#2E7C8F', '#6DB5C6'], 1);
      person(g, 260, 294, 8.4, ['#D9502F', '#F58A5E']);
      bed(g, 30, 304, 48, PINK);
      bed(g, 394, 304, 46, CORAL);
    });
  },
);

/* ---- Animals ---- */
export const wildlife = card(
  115,
  (p, g) => {
    day(p, 150);
    E.cloud(p, 96, 124, 170, 50);
    E.cloud(p, 300, 134, 150, 38, { a: 0.85 });
    E.water(g, -6, 430, 146, 232, SEA, (_, y) => 0.3 + 0.56 * smooth(156, 222, y), {
      step: 2.4,
      len: [7, 28],
    });
    islet(p, 72, 154, 90, 20, FARH, 3.2);
    E.wavelets(g, 10, 410, 162, 200, 20, '#F3FAF1', { s: [4, 10] });
    const shore = [
      [-20, 206],
      [80, 212],
      [200, 206],
      [320, 212],
      [480, 200],
      [480, 400],
      [-60, 400],
    ];
    const lower = (d) => shore.map(([x, y], i) => [x, i < 5 ? y + d : y]);
    soft(lower(-9))(g);
    fill(g, '#BDE7DC');
    soft(lower(-3))(g);
    fill(g, '#FFFEF8');
    E.ground(g, soft(lower(3)), -10, W, 204, H, SAND, (_, y) => 0.4 + 0.34 * smooth(216, 290, y), {
      l: [8, 18],
      h: [1.6, 3],
      step: 2.6,
    });
  },
  (p, g) => {
    inside(g, () => {
      /** A whistling duck at the edge of the water. */
      const duck = (x, y, s, flip) => {
        g.save();
        g.translate(x, y);
        g.scale(s * flip, s);
        dab(g, 2, 21, 17, 2.6, 0, '#6B4A2B44');
        for (const at of [-2, 5])
          line(
            g,
            [
              [at, 8],
              [at + 1, 21],
            ],
            2.2,
            '#5E5A60',
          );
        E.blob(g, [
          [-16, -4],
          [-4, -11],
          [10, -9],
          [22, 0],
          [12, 9],
          [-6, 10],
          [-16, 4],
        ]);
        fill(g, '#8A4B24');
        E.blob(g, [
          [-4, -9],
          [8, -8],
          [23, 0],
          [10, 4],
          [-4, 1],
        ]);
        fill(g, '#4E3324');
        for (const at of [0, 6, 12]) dab(g, at, -3 + at * 0.12, 4.6, 1.5, 0.2, '#B9793F');
        g.strokeStyle = '#C08A54';
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(-11, 0);
        g.quadraticCurveTo(-20, -9, -16, -20);
        g.stroke();
        dab(g, -17, -23, 6.4, 5.6, -0.2, '#C9945E');
        dab(g, -16, -26, 5, 2.4, -0.2, '#5C3A26');
        poly(
          g,
          [
            [-22, -24],
            [-31, -20.6],
            [-22, -20],
          ],
          '#3B3A40',
        );
        dab(g, -19.4, -23.8, 1.2, 1.3, 0, '#1B1512');
        g.restore();
      };
      duck(118, 206, 0.86, -1);
      duck(40, 214, 1.02, -1);
      duck(82, 226, 1.12, 1);
      // A sea turtle on its way to the water, seen from above and behind.
      const skin = ramp('#4F7145', '#7F9E5C', '#BFCB88', '#EDE6B2', '#FAF5D4');
      const turtle = (draw, dx = 0, dy = 0) => {
        g.save();
        g.translate(244 + dx, 250 + dy);
        g.scale(1, 0.62);
        g.rotate(-1.12);
        draw();
        g.restore();
      };
      const fin = (side, points) => {
        g.beginPath();
        g.moveTo(side * points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i += 3) {
          const [a, b, c] = points.slice(i, i + 3);
          g.bezierCurveTo(side * a[0], a[1], side * b[0], b[1], side * c[0], c[1]);
        }
        g.closePath();
      };
      const front = [
          [24, -46],
          [58, -88],
          [112, -78],
          [124, -4],
          [100, -34],
          [72, -34],
          [34, -12],
        ],
        back = [
          [18, 50],
          [48, 44],
          [74, 62],
          [68, 100],
          [46, 96],
          [24, 82],
          [8, 62],
        ];
      const limbs = (colour) => {
        for (const side of [-1, 1])
          for (const points of [front, back]) {
            fin(side, points);
            fill(g, colour ?? skin(side < 0 ? 0.9 : 0.72));
            if (colour) continue;
            g.save();
            g.clip();
            const [cx, cy] = points === front ? [82, -50] : [48, 74];
            for (let i = 0; i < 22; i++)
              dab(
                g,
                side * (cx + rnd(-44, 40)),
                cy + rnd(-34, 40),
                rnd(4, 8),
                rnd(3, 6),
                rnd(3),
                skin(rnd(0.12, 0.42)),
              );
            g.restore();
          }
        dab(g, 0, -76, 20, 32, 0, colour ?? skin(0.8));
        dab(g, 0, -96, 21, 24, 0, colour ?? skin(0.88));
      };
      turtle(
        () => {
          limbs('#7A5A3666');
          dab(g, 0, 0, 58, 72, 0, '#7A5A3666');
        },
        8,
        16,
      );
      turtle(() => {
        limbs();
        for (const side of [-1, 1]) {
          dab(g, side * 13, -104, 4.4, 5.4, 0, '#22302C');
          dab(g, side * 13 - 1, -106, 1.6, 2, 0, '#FFFFFF');
        }
        for (const [x, y] of [
          [0, -98],
          [-7, -88],
          [8, -86],
          [0, -76],
        ])
          dab(g, x, y, 5, 4, 0, skin(0.34));
      });
      // The shell is a dome, so its rim sits lower than its crown.
      const rim = [
        [0, -74],
        [42, -62],
        [60, -22],
        [54, 24],
        [27, 64],
        [0, 82],
        [-27, 64],
        [-54, 24],
        [-60, -22],
        [-42, -62],
      ];
      const shell = (k) =>
        E.blob(
          g,
          rim.map(([x, y]) => [x * k, y * k]),
        );
      const horn = ramp('#5A3520', '#8A5529', '#BC7F36', '#E3AE55', '#F6D68C');
      turtle(
        () => {
          shell(1.1);
          fill(g, '#3A2419');
        },
        0,
        6,
      );
      turtle(() => {
        shell(1.08);
        fill(g, horn(0.5));
        shell(0.94);
        fill(g, horn(0.1));
      });
      // Small plates along the rim.
      turtle(() => {
        for (let i = 0; i < 26; i++) {
          const a = (i / 26) * Math.PI * 2,
            [x, y] = [Math.cos(a) * 53, Math.sin(a) * 70 + 1];
          line(
            g,
            [
              [x * 0.95, y * 0.95 - 2],
              [x * 1.07, y * 1.07 + 2],
            ],
            2,
            horn(0.1),
          );
        }
      });
      turtle(
        () => {
          E.ground(
            g,
            (c) =>
              E.blob(
                c,
                rim.map(([x, y]) => [x * 0.9, y * 0.9]),
              ),
            -56,
            56,
            -68,
            72,
            horn,
            (x, y) => 0.6 + 0.0042 * x - 0.003 * y,
            { l: [6, 11], h: [2.4, 4], ang: (x, y) => Math.atan2(y, x), step: 4 },
          );
          // Seams between the plates.
          shell(0.93);
          g.clip();
          const spine = [
            [12, -54],
            [21, -42],
            [13, -29],
            [22, -16],
            [14, -3],
            [21, 10],
            [12, 22],
            [18, 33],
            [9, 44],
            [5, 62],
          ];
          for (const [width, colour] of [
            [4.4, horn(0.04)],
            [1.2, horn(0.42)],
          ]) {
            for (const side of [-1, 1]) {
              line(
                g,
                spine.map(([x, y]) => [side * x, y]),
                width,
                colour,
              );
              for (const [from, to] of [
                [1, [50, -50]],
                [3, [58, -18]],
                [5, [53, 20]],
                [7, [36, 50]],
              ])
                line(
                  g,
                  [
                    [side * spine[from][0], spine[from][1]],
                    [side * to[0], to[1]],
                  ],
                  width,
                  colour,
                );
            }
            for (const i of [0, 2, 4, 6, 8])
              line(g, [[-spine[i][0], spine[i][1]], spine[i]], width, colour);
          }
          g.globalAlpha = 0.5;
          for (const [x, y, w, h] of [
            [8, -44, 8, 4],
            [9, -18, 9, 4.6],
            [8, 8, 8, 4],
            [38, -34, 7, 7],
            [40, -4, 7, 7],
            [-28, -36, 7, 6],
          ])
            dab(g, x, y, w, h, 0.3, horn(1));
          g.globalAlpha = 1;
        },
        0,
        -7,
      );
      for (const [x, y, a, c] of [
        [60, 296, 0.3, '#F0785A'],
        [120, 302, -0.4, '#FFF3D2'],
        [380, 252, 0.2, '#FFF3D2'],
      ]) {
        dab(g, x, y, 8, 5, a, c);
        dab(g, x - 1.6, y - 1.4, 4.4, 2.4, a, '#FFFFFF99');
      }
    });
    rising(g, () => {
      E.palm(g, 396, 262, 200, -28, { f: 0.34, n: 15 });
    });
    inside(g, () => bed(g, 402, 302, 42, CORAL));
    for (const [x, y] of [
      [214, 92],
      [240, 82],
      [262, 96],
    ])
      B.bird(g, x, y, 9);
  },
);
