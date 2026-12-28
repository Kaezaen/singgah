// Own scenes for places that stand on the map as points. Simplified on purpose. Shapes follow
// public descriptions and photographs, colours and details are free. Awaiting a cultural review.
import { card } from './cards.js';
import * as E from './engine.js';
import { CORAL, GOLD, GRASS, LEAF, LEAF2, MID, PINK, SEA, person } from './kit.js';
import * as B from './objects.js';
import {
  TILE,
  bed,
  birds,
  day,
  fill,
  hills,
  inside,
  line,
  meadow,
  outline,
  poly,
  rect,
  rising,
  trail,
  woods,
} from './scenery.js';
const { ramp, rnd, smooth, curve, fbm, dab } = E;

/* ---- Masjid Raya Sumatera Barat: a roof like a cloth lifted at four corners ---- */
const mosque = card(
  201,
  (p, g) => {
    day(p, 214);
    E.cloud(p, 66, 118, 150, 46);
    E.cloud(p, 356, 128, 160, 48);
    hills(
      p,
      [
        [-10, 184],
        [70, 162],
        [150, 176],
        [240, 168],
        [330, 150],
        [430, 176],
      ],
      222,
      51,
    );
    woods(g, 214, 21, { rise: 12, depth: 30 });
    meadow(g, 232);
    trail(g, [
      [150, 256],
      [270, 256],
      [350, 330],
      [70, 330],
    ]);
  },
  (p, g) => {
    // The tower stands apart, behind the hall.
    inside(g, () => {
      poly(
        g,
        [
          [381, 240],
          [397, 240],
          [393.5, 112],
          [384.5, 112],
        ],
        '#F4EBD6',
      );
      poly(
        g,
        [
          [390, 240],
          [397, 240],
          [393.5, 112],
          [390, 112],
        ],
        '#D8C7A6',
      );
      for (const [y, h] of [
        [126, 26],
        [178, 26],
      ])
        rect(g, 384, y, 10.4, h, '#8A4630');
      rect(g, 380, 108, 18, 5, '#FFF8E8');
      poly(
        g,
        [
          [384, 108],
          [394, 108],
          [389, 74],
        ],
        '#8A4630',
      );
    });
    rising(g, () => {
      const brown = ramp('#4A2419', '#74392A', '#9A553B', '#BD7A54', '#DDA67C');
      // The two far corners show above the sagging edge.
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(210 + s * 96, 58);
        g.quadraticCurveTo(210 + s * 74, 104, 210, 122);
        g.lineTo(210, 150);
        g.lineTo(210 + s * 104, 130);
        g.closePath();
        fill(g, s < 0 ? '#D9CDB2' : '#C9BB9C');
      }
      const wall = (d) => (c) => {
        c.beginPath();
        c.moveTo(52 - d, 26 - d * 2.4);
        c.bezierCurveTo(92, 92 - d, 146, 128 - d, 210, 130 - d);
        c.bezierCurveTo(274, 128 - d, 328, 92 - d, 368 + d, 26 - d * 2.4);
        c.bezierCurveTo(350 + d, 104, 330 + d, 180, 326 + d, 246);
        c.lineTo(94 - d, 246);
        c.bezierCurveTo(90 - d, 180, 70 - d, 104, 52 - d, 26 - d * 2.4);
        c.closePath();
      };
      g.save();
      g.globalAlpha = 0.34;
      dab(g, 226, 262, 176, 10, 0, '#14342E');
      g.restore();
      wall(5)(g);
      fill(g, '#FFFBF0');
      E.ground(
        g,
        wall(-4),
        50,
        370,
        30,
        246,
        brown,
        (x, y) => 0.62 - 0.0011 * (x - 60) - 0.1 * smooth(150, 246, y),
        { l: [6, 12], h: [1.8, 2.8], step: 4 },
      );
      // Woven triangles in rows, like songket.
      g.save();
      wall(-4)(g);
      g.clip();
      const thread = ['#E9BC66', '#F6E3B4', '#C98A4A'];
      for (let row = 0; row < 15; row++) {
        const y = 48 + row * 14.4;
        for (let i = -1; i < 24; i++) {
          const x = 44 + i * 15 + (row % 2) * 7.5;
          g.globalAlpha = 0.9 - 0.0011 * Math.max(0, x - 60);
          poly(
            g,
            [
              [x, y],
              [x + 5.6, y + 9.6],
              [x - 5.6, y + 9.6],
            ],
            thread[(row + (i % 3) + 3) % 3],
          );
          if (row % 3 === 1)
            poly(
              g,
              [
                [x, y + 3.4],
                [x + 2.6, y + 8],
                [x - 2.6, y + 8],
              ],
              '#74392A',
            );
        }
        g.globalAlpha = 0.5;
        line(
          g,
          [
            [40, y + 12],
            [380, y + 12],
          ],
          1.2,
          '#F6E3B4',
        );
      }
      g.restore();
      // White corner posts, then the edge that lifts to meet them in one point.
      for (const s of [-1, 1]) {
        const X = (x) => 210 + s * x;
        g.beginPath();
        g.moveTo(X(166), 10);
        g.bezierCurveTo(X(149), 104, X(126), 180, X(121), 250);
        g.lineTo(X(107), 250);
        g.bezierCurveTo(X(113), 180, X(137), 104, X(152), 40);
        g.closePath();
        fill(g, s < 0 ? '#FFF6E2' : '#E9DDC2');
        // The corner rises above the frame, where only an outline sets it off from a pale page.
        g.strokeStyle = '#B08F5C';
        g.lineWidth = 1.5;
        g.stroke();
      }
      const edge = (d) => {
        g.beginPath();
        g.moveTo(44, 10);
        g.bezierCurveTo(88, 82 + d * 0.4, 144, 121 + d, 210, 123 + d);
        g.bezierCurveTo(276, 121 + d, 332, 82 + d * 0.4, 376, 10);
        g.bezierCurveTo(336, 96 + d, 278, 131 + d, 210, 133 + d);
        g.bezierCurveTo(142, 131 + d, 84, 96 + d, 44, 10);
        g.closePath();
      };
      edge(2.6);
      fill(g, '#CDBB95');
      edge(0);
      fill(g, '#FFFDF6');
      g.strokeStyle = '#B08F5C';
      g.lineWidth = 1.2;
      g.stroke();
    });
    inside(g, () => {
      // An open lower floor and broad steps.
      rect(g, 86, 238, 248, 22, '#FFF8E8');
      rect(g, 92, 243, 236, 15, '#3F4B4A');
      for (let i = 0; i <= 12; i++) rect(g, 90 + i * 19.6, 241, 5, 19, '#FFF8E8');
      rect(g, 80, 234, 260, 6, '#FFFDF6');
      rect(g, 80, 239, 260, 1.6, '#CDBB95');
      for (let i = 0; i < 5; i++) {
        rect(g, 152 - i * 5, 252 + i * 4.4, 116 + i * 10, 4.4, i % 2 ? '#EADDC0' : '#FBF2DC');
        rect(g, 152 - i * 5, 255.4 + i * 4.4, 116 + i * 10, 1, '#C9B68E');
      }
      person(g, 176, 292, 10.5, ['#FFFDF6', '#FFFFFF', '#2A1F1C']);
      person(g, 190, 294, 8, ['#2E7C8F', '#8AC6D0', '#EDE3C8']);
      person(g, 246, 290, 10.5, ['#D9502F', '#F58A5E', '#F6E3B4']);
      B.tree(g, 30, 266, 82, 70, LEAF);
      E.palm(g, 358, 278, 92, 10, { f: 0.4, n: 12, nuts: false });
      bed(g, 40, 304, 52, PINK);
      bed(g, 386, 304, 50, CORAL);
    });
  },
);

/* ---- Jembatan Siti Nurbaya: a low yellow arch over the Batang Arau ---- */
const bridge = card(
  202,
  (p, g) => {
    day(p, 190);
    E.cloud(p, 270, 112, 180, 52);
    E.cloud(p, 390, 146, 110, 30, { a: 0.8, n: 11 });
    // The green hill by the river mouth.
    E.forest(
      g,
      curve([
        [-10, 104],
        [50, 82],
        [110, 92],
        [170, 128],
        [230, 164],
        [290, 184],
      ]),
      206,
      -10,
      290,
      LEAF2,
      { s0: 5, s1: 8, fold: 40, seed: 14, contrast: 1.25 },
    );
    woods(g, 192, 9, { r: MID, rise: 12, depth: 16 });
    // Old houses along the far bank.
    for (const [x, w, h, wall, roof] of [
      [252, 34, 24, '#F6E9CB', 0.4],
      [290, 40, 30, '#E9B9A4', 0.55],
      [334, 34, 26, '#CFE0D2', 0.35],
      [372, 46, 32, '#F6E9CB', 0.5],
    ]) {
      const y = 208;
      rect(g, x, y - h, w, h, wall);
      rect(g, x + w * 0.72, y - h, w * 0.28, h, '#00000018');
      poly(
        g,
        [
          [x - 4, y - h + 1],
          [x + w + 4, y - h + 1],
          [x + w - 5, y - h - 13],
          [x + 5, y - h - 13],
        ],
        TILE(roof),
      );
      for (let i = 0; i < 3; i++) rect(g, x + 5 + (i * (w - 8)) / 3, y - h + 8, 5, 9, '#3F5C62');
    }
    E.water(
      g,
      -6,
      430,
      206,
      312,
      SEA,
      (x, y) => 0.62 - 0.4 * smooth(208, 290, y) + 0.08 * smooth(200, 420, x),
      { step: 2.4, len: [8, 28] },
    );
    g.save();
    g.globalAlpha = 0.4;
    for (let i = 0; i < 60; i++)
      dab(g, rnd(-6, 250), rnd(208, 232), rnd(10, 28), 1.5, 0, LEAF(0.35));
    // The yellow side of the bridge on the water.
    for (let i = 0; i < 70; i++) dab(g, rnd(20, 410), rnd(236, 262), rnd(8, 26), 1.5, 0, '#F2C14A');
    g.restore();
    E.wavelets(g, 10, 410, 236, 302, 26, '#F3FAF1', { s: [4, 11] });
  },
  (p, g) => {
    inside(g, () => {
      const top = (x) => 158 + 0.00062 * (x - 210) ** 2;
      // The girder is thin in the middle of a span and deep over each pier.
      const depth = (x) => {
        const middle = x < 104 ? -2 : x > 316 ? 422 : 210;
        return 11 + 23 * Math.min(1, Math.abs(x - middle) / 106) ** 2;
      };
      // Piers in the river.
      for (const x of [104, 316]) {
        rect(g, x - 13, top(x) + 26, 26, 62, '#B9B29C');
        rect(g, x - 13, top(x) + 26, 9, 62, '#DDD5BD');
        rect(g, x - 19, top(x) + 31, 38, 8, '#CFC7AE');
        dab(g, x, top(x) + 90, 26, 5, 0, '#E9F6EE');
      }
      // A girder that grows deeper toward each pier.
      const side = [];
      for (let x = -8; x <= 428; x += 4) side.push([x, top(x)]);
      for (let x = 428; x >= -8; x -= 4) side.push([x, top(x) + depth(x)]);
      poly(g, side, '#D99A1E');
      g.save();
      g.translate(0, -3.4);
      poly(g, side, '#F7C948');
      g.restore();
      const along = (d, from = -8, to = 428) => {
        const points = [];
        for (let x = from; x <= to; x += 6) points.push([x, top(x) + d]);
        return points;
      };
      line(g, along(-3), 7, '#8D918C');
      line(g, along(-6.4), 2.6, '#E4DDC8');
      // Red railing with gilded posts.
      for (let x = -4; x < 428; x += 7)
        line(
          g,
          [
            [x, top(x) - 7],
            [x, top(x) - 20],
          ],
          1.5,
          '#B2332A',
        );
      line(g, along(-8), 2, '#B2332A');
      line(g, along(-21), 3.2, '#CF4436');
      for (let x = 24; x < 420; x += 42) {
        rect(g, x - 3, top(x) - 25, 6, 19, '#33413F');
        dab(g, x, top(x) - 27, 3.4, 3.4, 0, '#F2B94F');
      }
      person(g, 150, top(150) - 8, 8.4, ['#2E7C8F', '#6DB5C6']);
      person(g, 163, top(163) - 8, 7, ['#E9A93A', '#FFD67E']);
      person(g, 262, top(262) - 8, 8.4, ['#D9502F', '#F58A5E'], 1);
    });
    rising(g, () => {
      // Street lamps, the tallest in the middle of the picture.
      for (const [x, h] of [
        [45, 74],
        [128, 92],
        [211, 106],
        [294, 92],
        [377, 74],
      ]) {
        const y = 150 + 0.00062 * (x - 210) ** 2;
        line(
          g,
          [
            [x, y],
            [x, y - h],
          ],
          4.4,
          '#33413F',
        );
        line(
          g,
          [
            [x, y - h * 0.34],
            [x, y - h * 0.5],
          ],
          5.4,
          '#D9A73C',
        );
        dab(g, x, y - 2, 6, 4, 0, '#33413F');
        for (const s of [-1, 1]) {
          g.beginPath();
          g.moveTo(x, y - h + 3);
          g.quadraticCurveTo(x + s * 9, y - h - 7, x + s * 14, y - h + 3);
          g.strokeStyle = '#33413F';
          g.lineWidth = 2.4;
          g.stroke();
          dab(g, x + s * 14, y - h + 8, 9, 9, 0, '#FFE9A84D');
          dab(g, x + s * 14, y - h + 8, 5, 5.6, 0, '#FFF1C4');
          rect(g, x + s * 14 - 4, y - h + 1.4, 8, 2.6, '#33413F');
        }
        dab(g, x, y - h - 1, 3, 4, 0, '#F2B94F');
      }
    });
    inside(g, () => {
      B.fishingBoat(g, 206, 278, 0.8);
      B.fishingBoat(g, 376, 246, 0.44, { flip: -1 });
      E.canopy(g, 22, 306, 58, 30, LEAF, { flat: 0.2 });
      E.flowers(g, 28, 296, 40, 12, 8, 8.5, CORAL);
      E.bigLeaf(g, 420, 330, 106, -2.2, LEAF, { t: 0.5 });
    });
    birds(g, 330, 84);
  },
);

/* ---- Candi Padang Roco: low brick remains under a shelter ---- */
const temple = card(
  203,
  (p, g) => {
    day(p, 190);
    E.cloud(p, 70, 116, 160, 46);
    E.cloud(p, 360, 126, 150, 42);
    woods(g, 176, 31, { r: MID, rise: 26, depth: 50 });
    woods(g, 196, 32, { r: LEAF2, rise: 20, depth: 40 });
    meadow(g, 226);
    // The Batang Hari passes behind the trees.
    E.water(g, -6, 430, 212, 226, SEA, () => 0.62, { step: 2.2, len: [8, 20] });
    line(
      g,
      [
        [-6, 227],
        [430, 227],
      ],
      4,
      GRASS(0.4),
    );
    trail(g, [
      [150, 276],
      [250, 268],
      [330, 330],
      [90, 330],
    ]);
  },
  (p, g) => {
    const P = B.cam(206, 264, 53, -0.5, { pitch: 0.2, dist: 13 });
    const at = (...a) => P(...a);
    const BRICK = ramp('#7E3A2A', '#A4533A', '#C67452', '#E09A74', '#F2BFA0');
    const quad = (points, colour) =>
      poly(
        g,
        points.map((q) => at(...q)),
        colour,
      );
    /** Brick courses on one side of a square step. `u` runs along the wall from 0 to 1. */
    const courses = (spot, y0, y1, tone, across) => {
      const rows = Math.max(1, Math.round((y1 - y0) / 0.062));
      for (let r = 0; r < rows; r++) {
        const [a, b] = [y0 + ((y1 - y0) * r) / rows, y0 + ((y1 - y0) * (r + 0.86)) / rows];
        for (let i = -1; i < across; i++) {
          const from = Math.max(0, (i + (r % 2) * 0.5) / across),
            to = Math.min(1, (i + (r % 2) * 0.5 + 0.93) / across);
          if (to <= from) continue;
          poly(
            g,
            [at(...spot(from, a)), at(...spot(to, a)), at(...spot(to, b)), at(...spot(from, b))],
            BRICK(tone + rnd(-0.13, 0.13)),
          );
        }
      }
    };
    const step = (half, y0, y1) => {
      quad(
        [
          [-half, y0, half],
          [half, y0, half],
          [half, y1, half],
          [-half, y1, half],
        ],
        BRICK(0.12),
      );
      quad(
        [
          [-half, y0, -half],
          [-half, y0, half],
          [-half, y1, half],
          [-half, y1, -half],
        ],
        BRICK(0.24),
      );
      courses((u, y) => [-half + 2 * half * u, y, half], y0, y1, 0.44, Math.round(half * 11));
      courses((u, y) => [-half, y, -half + 2 * half * u], y0, y1, 0.72, Math.round(half * 9));
      quad(
        [
          [-half, y1, half],
          [half, y1, half],
          [half, y1, -half],
          [-half, y1, -half],
        ],
        BRICK(0.8),
      );
    };
    const roofline = 2.28,
      eave = 2.45,
      posts = 2.12;
    const post = (x, z) => {
      const [a, b] = [at(x, 0, z), at(x, roofline, z)];
      line(g, [a, b], 5, '#2F6E8C');
      line(
        g,
        [
          [a[0] - 1.2, a[1]],
          [b[0] - 1.2, b[1]],
        ],
        1.6,
        '#7DB4C6',
      );
      line(g, [a, at(x, 0.2, z)], 6, '#E9B93F');
    };
    rising(g, () => {
      E.palm(g, 30, 266, 198, 18, { f: 0.34, n: 14 });
      g.save();
      g.globalAlpha = 0.3;
      E.blob(
        g,
        [
          [-2.5, 0, 2.4],
          [2.7, 0, 2.4],
          [2.9, 0, -2.3],
          [-2.3, 0, -2.4],
        ].map((q) => at(...q)),
      );
      fill(g, '#14342E');
      g.restore();
      for (const x of [-posts, 0, posts]) post(x, -posts);
      post(posts, 0);
      // Three steps with a moulding, worn away at the top.
      step(1.62, 0, 0.2);
      step(1.46, 0.2, 0.52);
      step(1.54, 0.52, 0.6);
      step(1.24, 0.6, 0.86);
      E.reseed(77);
      for (let i = 0; i < 26; i++) {
        const [x, z] = [rnd(-1.05, 1.05), rnd(-1.05, 1.05)],
          h = 0.86 + rnd(0.02, 0.2) * (1 - Math.max(Math.abs(x), Math.abs(z)) * 0.6);
        const [px, py] = at(x, h, z);
        dab(g, px, py, rnd(7, 14), rnd(3, 6), rnd(-0.2, 0.2), BRICK(rnd(0.5, 0.9)));
      }
      // Stairs toward the visitor, the highest step first.
      for (let i = 4; i >= 0; i--) {
        const [z0, z1, y] = [1.46 + (4 - i) * 0.13, 1.4, 0.12 * (i + 1)];
        quad(
          [
            [-0.42, 0, z0 + 0.13],
            [0.42, 0, z0 + 0.13],
            [0.42, y, z0 + 0.13],
            [-0.42, y, z0 + 0.13],
          ],
          BRICK(0.38 + i * 0.02),
        );
        courses((u, h) => [-0.42 + 0.84 * u, h, z0 + 0.13], Math.max(0, y - 0.12), y, 0.5, 6);
        quad(
          [
            [-0.42, 0, z1],
            [-0.42, 0, z0 + 0.13],
            [-0.42, y, z0 + 0.13],
            [-0.42, y, z1],
          ],
          BRICK(0.66),
        );
        quad(
          [
            [-0.42, y, z0 + 0.13],
            [0.42, y, z0 + 0.13],
            [0.42, y, z1],
            [-0.42, y, z1],
          ],
          BRICK(0.86),
        );
      }
      for (const z of [-posts, 0, posts]) post(-posts, z);
      post(posts, posts);
      // The shelter: a plain hipped roof of metal sheets.
      const metal = ramp('#3F5458', '#5E777B', '#86A0A0', '#B3C6C0', '#DCE6DA');
      const ridge = 3.42;
      const sheet = (points, tone) => {
        const shape = points.map((q) => at(...q));
        E.ground(
          g,
          outline(shape),
          Math.min(...shape.map((q) => q[0])),
          Math.max(...shape.map((q) => q[0])),
          Math.min(...shape.map((q) => q[1])),
          Math.max(...shape.map((q) => q[1])),
          metal,
          () => tone,
          { l: [8, 16], h: [1.6, 2.8], step: 4 },
        );
      };
      sheet(
        [
          [-eave, roofline, eave],
          [eave, roofline, eave],
          [0.9, ridge, 0],
          [-0.9, ridge, 0],
        ],
        0.5,
      );
      sheet(
        [
          [-eave, roofline, -eave],
          [-eave, roofline, eave],
          [-0.9, ridge, 0],
        ],
        0.78,
      );
      g.globalAlpha = 0.5;
      for (let i = 1; i < 16; i++) {
        const u = i / 16;
        line(
          g,
          [at(-eave + 2 * eave * u, roofline, eave), at(-0.9 + 1.8 * u, ridge, 0)],
          1.4,
          metal(0.2),
        );
      }
      for (let i = 1; i < 8; i++)
        line(
          g,
          [at(-eave, roofline, -eave + (2 * eave * i) / 8), at(-0.9, ridge, 0)],
          1.2,
          metal(0.4),
        );
      g.globalAlpha = 1;
      line(g, [at(-0.9, ridge, 0), at(0.9, ridge, 0)], 5, metal(0.92));
      line(g, [at(-0.9, ridge, 0), at(-eave, roofline, eave)], 3.4, metal(0.95));
      line(
        g,
        [at(-eave, roofline, -eave), at(-eave, roofline, eave), at(eave, roofline, eave)],
        4.4,
        '#8A5638',
      );
    });
    inside(g, () => {
      person(g, 118, 288, 11, ['#D9502F', '#F58A5E'], 1);
      person(g, 133, 290, 8.4, ['#E9A93A', '#FFD67E']);
      person(g, 316, 296, 11, ['#2E7C8F', '#6DB5C6']);
      B.tree(g, 402, 252, 96, 76, LEAF);
      bed(g, 40, 306, 50, GOLD);
      bed(g, 392, 306, 46, PINK);
    });
  },
);

/* ---- Kelok Sembilan: a road that loops on tall piers between steep hills ---- */
const bends = card(
  204,
  (p, g) => {
    day(p, 180);
    E.cloud(p, 214, 108, 170, 48);
    hills(
      p,
      [
        [-10, 150],
        [130, 146],
        [190, 120],
        [232, 134],
        [290, 142],
        [430, 150],
      ],
      196,
      61,
    );
    E.mist(p, 214, 170, 260, 16, '#FBF6E6', 0.8);
    E.forest(
      g,
      curve([
        [-10, 54],
        [50, 70],
        [110, 104],
        [170, 146],
        [226, 178],
      ]),
      232,
      -10,
      226,
      LEAF2,
      { s0: 5, s1: 8, fold: 40, seed: 25, contrast: 1.3 },
    );
    E.forest(
      g,
      curve([
        [214, 178],
        [262, 142],
        [312, 98],
        [366, 60],
        [430, 48],
      ]),
      232,
      212,
      430,
      LEAF,
      { s0: 5, s1: 8, fold: 40, seed: 27, contrast: 1.2 },
    );
    E.forest(g, (x) => 196 - 6 * fbm(x / 40, 3), 320, -8, 428, LEAF2, {
      s0: 7,
      s1: 12,
      fold: 46,
      seed: 33,
    });
  },
  (p, g) => {
    // The road from far to near: x, y and visible width.
    const stops = [
      [232, 168, 5],
      [196, 172, 7],
      [140, 178, 10],
      [96, 186, 14],
      [82, 198, 17],
      [112, 210, 20],
      [180, 213, 23],
      [262, 208, 26],
      [330, 210, 30],
      [368, 230, 34],
      [346, 254, 38],
      [262, 268, 44],
      [160, 280, 52],
      [60, 298, 60],
      [-50, 328, 70],
    ];
    const between = (axis) => {
      const track = curve(stops.map((stop, i) => [i, stop[axis]]));
      return (t) => track(t * (stops.length - 1));
    };
    const [X, Y, R] = [0, 1, 2].map(between);
    const road = [];
    for (let i = 0; i <= 420; i++) {
      const t = i / 420;
      road.push([X(t), Y(t), R(t)]);
    }
    /** The road seen at a slant is an ellipse at each step, so bends keep their true width. */
    const lay = (grow, drop, colour) => {
      for (const [x, y, r] of road)
        dab(
          g,
          x,
          y + drop * (r / 30),
          r * 0.5 + grow * (r / 34),
          (r * 0.5 + grow * (r / 34)) * 0.44,
          0,
          colour,
        );
    };
    inside(g, () => {
      // Piers, longest under the far loops.
      for (let i = 14; i < 330; i += 19) {
        const [x, y, r] = road[i],
          w = 2 + r * 0.15,
          tall = 26 + r * 0.9;
        rect(g, x - w, y, w * 2, tall, '#A9A690');
        rect(g, x - w, y, w * 0.9, tall, '#DAD4BD');
        rect(g, x - w * 1.8, y + r * 0.16, w * 3.6, r * 0.16, '#C6BFA8');
        E.canopy(g, x + rnd(-4, 4), y + tall + 3, 9 + r * 0.4, 5 + r * 0.16, LEAF, { flat: 0.2 });
      }
      lay(2.4, 8, '#9A957F');
      lay(2.4, 5, '#CFC8B0');
      lay(3, 0, '#FFF6DF');
      lay(0.4, 0, '#69767A');
      g.save();
      g.globalAlpha = 0.5;
      for (const [x, y, r] of road)
        if (rnd() < 0.5)
          dab(
            g,
            x + rnd(-0.3, 0.3) * r,
            y + rnd(-0.1, 0.1) * r,
            r * 0.16,
            r * 0.03,
            0,
            rnd() < 0.5 ? '#7D8A8C' : '#5B686C',
          );
      g.restore();
      for (let i = 60; i < 410; i += 11) {
        const [a, b] = [road[i], road[i + 5]];
        line(
          g,
          [
            [a[0], a[1]],
            [b[0], b[1]],
          ],
          0.5 + a[2] * 0.035,
          '#FFF3CF',
        );
      }
      /** A small car, longer than tall, on its side of the road. */
      const car = (i, side, colour, long = 1) => {
        const [x, y, r] = road[i],
          s = r / 40,
          cy = y + side * r * 0.1;
        dab(g, x + 2 * s, cy + 2 * s, 12 * s * long, 3 * s, 0, '#00000040');
        g.fillStyle = colour;
        g.beginPath();
        g.roundRect(x - 11 * s * long, cy - 9 * s, 22 * s * long, 9.4 * s, 2.4 * s);
        g.fill();
        g.beginPath();
        g.roundRect(x - 7 * s * long, cy - 15 * s, 14 * s * long, 8 * s, 2.4 * s);
        g.fill();
        rect(g, x - 5.6 * s * long, cy - 13.4 * s, 11.2 * s * long, 4.6 * s, '#DDF0F2');
        for (const at of [-6.6, 6.6])
          dab(g, x + at * s * long, cy + 0.6 * s, 2.7 * s, 2.7 * s, 0, '#26302F');
      };
      car(196, -1, '#F2B94F');
      car(238, 1, '#FFFDF6', 1.5);
      car(318, -1, '#D9502F');
      car(352, 1, '#2E7C8F', 1.4);
      E.canopy(g, 282, 306, 56, 24, LEAF, { flat: 0.2 });
      E.canopy(g, 340, 302, 56, 28, LEAF, { flat: 0.2 });
      bed(g, 388, 300, 56, CORAL);
      E.flowers(g, 292, 299, 44, 9, 6, 8, GOLD);
    });
    rising(g, () => {
      B.tree(g, 392, 74, 62, 66, LEAF);
      E.canopy(g, 346, 82, 34, 19, LEAF);
      E.canopy(g, 18, 62, 40, 24, LEAF);
      E.canopy(g, 68, 84, 32, 18, LEAF2);
    });
    birds(g, 196, 84);
  },
);

/** Keyed by the slug of each place, which also names its files. */
export const places = {
  'masjid-raya-sumatera-barat': mosque,
  'jembatan-siti-nurbaya': bridge,
  'candi-padang-roco': temple,
  'kelok-sembilan': bends,
};
