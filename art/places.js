import { canoe, clockTower, rock } from './objects.js';
import { beach, glints, meadow, middle, near, path, sea, sky, tufts } from './cover.js';
import { createPainter, css, curve, ink, mix, smooth } from './brush.js';

// Every place has two compositions. `tall` serves the desktop story and narrow phone cards,
// `wide` serves desktop cards and the story header on small screens.
const tall = { width: 640, height: 485, scale: 2 };
const wide = { width: 640, height: 291, scale: 2.5 };
const at = (points, dx, dy, sx = 1, sy = sx) =>
  curve(points.map(([x, y]) => [dx + x * sx, dy + y * sy]));
const front = [ink.shade, '#22574A', '#3F7C62', '#8FB591'];
const cool = { light: '#C4D9DF', body: '#A4C4D1', dark: '#7DA8BB', foot: '#E4EBE6' };
const blue = { light: '#96BBBA', body: '#73A0A6', dark: '#4E7F8D', foot: '#BFD5CF' };

export function jamGadang(format) {
  const isTall = format === 'tall';
  const p = createPainter({ ...(isTall ? tall : wide), seed: 1926 });
  const { page: g, width: W, height: H, ridge, forest, foliage } = p;
  const ground = isTall ? 392 : 238;
  sky(p, ground, {
    clouds: isTall
      ? [
          [150, 176, 190, 26, 0.95],
          [500, 128, 210, 28, 0.95],
          [350, 262, 260, 16, 0.6],
        ]
      : [
          [150, 92, 180, 20, 0.95],
          [500, 62, 200, 24, 0.95],
        ],
  });
  const lift0 = isTall ? 286 : 146;
  ridge(
    at(
      [
        [0, 44],
        [90, 24],
        [170, 0],
        [214, -8],
        [262, 8],
        [350, 38],
        [430, 20],
        [500, -6],
        [548, -14],
        [596, 4],
        [640, 22],
      ],
      0,
      lift0,
    ),
    ground,
    {
      ...cool,
      rough: 5,
      spur: 48,
      size: 5,
    },
  );
  ridge(
    at(
      [
        [0, 70],
        [110, 62],
        [220, 74],
        [330, 64],
        [420, 70],
        [520, 48],
        [640, 54],
      ],
      0,
      lift0,
    ),
    ground,
    {
      ...blue,
      rough: 6,
      spur: 38,
      size: 4.4,
    },
  );
  const trees = at(
    [
      [0, 78],
      [120, 88],
      [240, 94],
      [400, 95],
      [520, 86],
      [640, 74],
    ],
    0,
    lift0 - (isTall ? 0 : 8),
  );
  forest(g, trees, () => ground - 2, [0, W], {
    from: 9,
    to: 13,
    rows: 3,
    leaf: [2.4, 3],
    far: ['#6C9A93', '#83AD9F', '#9CBFAC', '#B4CEBB'],
    near: middle,
  });
  meadow(p, (c) => c.rect(-4, ground - 6, W + 8, H - ground + 12), [0, ground - 6, W, H]);

  // Garden plaza widening toward the viewer.
  const foot = isTall ? 440 : 273;
  const cx = W / 2;
  path(
    p,
    (c) => {
      c.moveTo(cx - 118, foot - 22);
      c.quadraticCurveTo(cx, foot - 32, cx + 126, foot - 22);
      c.quadraticCurveTo(cx + 178, foot - 8, cx + 120, foot + 8);
      c.quadraticCurveTo(cx + 74, foot + 18, cx + 92, H + 6);
      c.lineTo(cx - 88, H + 6);
      c.quadraticCurveTo(cx - 70, foot + 18, cx - 116, foot + 8);
      c.quadraticCurveTo(cx - 172, foot - 8, cx - 118, foot - 22);
    },
    [cx - 180, foot - 34, cx + 180, H + 4],
  );
  p.repaint({ sizes: [3.2], keep: (x, y) => (y < ground ? 2 : 0), flow: () => 0.04 });

  // Garden trees stay clear of the clock and roof.
  const limb = (x0, y0, x1, y1, w0, w1) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1.2);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const w = w0 + (w1 - w0) * t;
      const x = x0 + (x1 - x0) * t + Math.sin(t * 3) * w0 * 0.18;
      const y = y0 + (y1 - y0) * t;
      for (const [o, tint] of [
        [0.28, '#4B362D'],
        [0, '#6F5343'],
        [-0.3, '#A68A70'],
      ]) {
        g.fillStyle = css(mix(tint, '#6F5343', p.rnd() * 0.35), 0.85);
        g.beginPath();
        g.ellipse(x + o * w, y, w * 0.3, 1.5, 0, 0, 6.29);
        g.fill();
      }
    }
  };
  const trunk = (x, y, h, w) => {
    limb(x, y, x + w * 0.2, y - h, w * 1.25, w * 0.8);
    limb(x, y - h * 0.62, x - h * 0.42, y - h * 1.12, w * 0.6, w * 0.34);
    limb(x + w * 0.2, y - h * 0.7, x + h * 0.46, y - h * 1.18, w * 0.6, w * 0.34);
  };
  const crowns = isTall
    ? [
        [
          80,
          400,
          120,
          [
            [24, -138, 46],
            [-26, -146, 44],
            [-46, -104, 40],
            [44, -100, 38],
            [0, -112, 44],
            [-4, -170, 36],
          ],
        ],
        [
          186,
          402,
          66,
          [
            [12, -76, 24],
            [-14, -74, 24],
            [-22, -56, 21],
            [22, -54, 21],
            [0, -62, 24],
          ],
        ],
        [
          562,
          400,
          124,
          [
            [-22, -146, 46],
            [30, -140, 46],
            [-48, -102, 38],
            [54, -102, 40],
            [4, -114, 46],
            [6, -176, 36],
          ],
        ],
        [
          456,
          404,
          64,
          [
            [-12, -76, 23],
            [14, -74, 25],
            [-22, -54, 20],
            [22, -56, 22],
            [0, -62, 24],
          ],
        ],
      ]
    : [
        [
          72,
          246,
          92,
          [
            [20, -106, 36],
            [-22, -110, 34],
            [-38, -78, 32],
            [36, -76, 31],
            [0, -86, 36],
            [-2, -132, 28],
          ],
        ],
        [
          190,
          250,
          50,
          [
            [9, -58, 19],
            [-11, -56, 19],
            [-18, -42, 17],
            [17, -41, 17],
            [0, -47, 19],
          ],
        ],
        [
          570,
          246,
          94,
          [
            [-18, -110, 35],
            [24, -106, 36],
            [-38, -78, 30],
            [42, -78, 32],
            [2, -88, 36],
            [4, -134, 28],
          ],
        ],
        [
          454,
          250,
          50,
          [
            [-9, -58, 18],
            [11, -56, 20],
            [-18, -41, 16],
            [17, -42, 17],
            [0, -47, 19],
          ],
        ],
      ];
  for (const [x, y, h, blobs] of crowns) {
    g.fillStyle = css(ink.pine, 0.3);
    g.beginPath();
    g.ellipse(x + h * 0.16, y + 2, h * 0.5, h * 0.05, 0, 0, 6.29);
    g.fill();
    trunk(x, y, h * 0.58, h * 0.085);
    for (const [dx, dy, r] of blobs)
      foliage(g, x + dx, y + dy, r, r * 0.84, near, { leaf: h > 80 ? 4.6 : 3.6 });
  }
  clockTower(p, g, cx, foot, isTall ? 1.17 : 0.955);

  // Low hedges with a few terracotta blooms.
  const hedge = isTall
    ? [
        [196, 440, 20],
        [226, 446, 16],
        [168, 446, 24],
        [130, 456, 30],
        [446, 440, 20],
        [416, 446, 16],
        [476, 446, 24],
        [514, 456, 30],
      ]
    : [
        [204, 274, 14],
        [184, 277, 17],
        [156, 282, 21],
        [438, 274, 14],
        [460, 277, 17],
        [488, 282, 21],
      ];
  for (const [x, y, r] of hedge) {
    foliage(g, x, y, r, r * 0.62, near, { leaf: 3.2 });
    for (let i = 0; i < r * 0.42; i++) {
      g.fillStyle = css(mix(ink.terracotta, '#E9C3A4', p.rnd() * 0.7), 0.95);
      g.beginPath();
      g.arc(x + p.spread(r * 0.85), y - r * 0.16 + p.spread(r * 0.4), p.between(1, 1.9), 0, 6.29);
      g.fill();
    }
  }
  const corners = isTall
    ? [
        [20, 480, 48],
        [76, 494, 36],
        [624, 478, 50],
        [566, 494, 38],
      ]
    : [
        [14, 290, 38],
        [64, 298, 26],
        [628, 288, 40],
        [580, 298, 28],
      ];
  for (const [x, y, r] of corners) foliage(g, x, y, r, r * 0.76, front, { leaf: 5 });
  tufts(p, [
    [cx - 128, foot + 14, 46, 40],
    [cx + 134, foot + 14, 46, 40],
  ]);
  p.grain(1);
  return p;
}

export function danauManinjau(format) {
  const isTall = format === 'tall';
  const p = createPainter({ ...(isTall ? tall : wide), seed: 700 });
  const { page: g, width: W, height: H, layer, ridge, forest, foliage, field, fbm } = p;
  const shore = isTall ? 222 : 128;
  const k = isTall ? 1 : 0.62;
  sky(p, shore, {
    clouds: isTall
      ? [
          [330, 96, 270, 26, 0.95],
          [120, 60, 190, 22, 0.7],
          [560, 48, 180, 22, 0.7],
        ]
      : [
          [340, 44, 270, 17, 0.95],
          [560, 24, 160, 13, 0.6],
        ],
  });
  const y0 = (v) => shore - v * k;
  ridge(
    curve([
      [0, y0(116)],
      [90, y0(104)],
      [180, y0(82)],
      [270, y0(74)],
      [350, y0(84)],
      [430, y0(78)],
      [520, y0(100)],
      [640, y0(124)],
    ]),
    shore + 3,
    {
      ...cool,
      rough: 5,
      spur: 46,
      size: 4.6,
    },
  );
  ridge(
    curve([
      [0, y0(96)],
      [100, y0(74)],
      [200, y0(48)],
      [300, y0(38)],
      [380, y0(44)],
      [460, y0(54)],
      [550, y0(82)],
      [640, y0(100)],
    ]),
    shore + 3,
    {
      ...blue,
      rough: 7,
      spur: 36,
      size: 4,
    },
  );
  // The two arms of the crater wall close around the water.
  const left = curve([
    [-10, y0(176)],
    [40, y0(158)],
    [96, y0(112)],
    [150, y0(66)],
    [206, y0(28)],
    [262, y0(4)],
    [290, y0(-2)],
  ]);
  const right = curve([
    [380, y0(-2)],
    [418, y0(10)],
    [470, y0(40)],
    [526, y0(92)],
    [580, y0(142)],
    [650, y0(180)],
  ]);
  for (const [line, x0, x1] of [
    [left, 0, 286],
    [right, 386, W],
  ])
    ridge(line, shore + 5, {
      light: '#8DB39A',
      body: '#5C8C76',
      dark: '#34695B',
      foot: '#6E9D84',
      rough: 7,
      spur: 40,
      size: 5,
      x0,
      x1,
    });
  forest(
    g,
    (x) => left(x) + 9 * k,
    () => shore + 2,
    [0, 262],
    {
      from: 7 * k + 2,
      to: 11 * k + 2,
      rows: 11,
      leaf: [1.9, 2.6],
      far: ['#3F7565', '#5A8D77', '#7FA98C', '#9BBD9F'],
      near: ['#2F6555', '#47806A', '#6D9C80', '#98BA99'],
    },
  );
  forest(
    g,
    (x) => right(x) + 9 * k,
    () => shore + 2,
    [412, W],
    {
      from: 7 * k + 2,
      to: 11 * k + 2,
      rows: 11,
      leaf: [1.9, 2.6],
      far: ['#3F7565', '#5A8D77', '#7FA98C', '#9BBD9F'],
      near: ['#2F6555', '#47806A', '#6D9C80', '#98BA99'],
    },
  );

  const depth = H - shore;
  sea(p, shore, H, {
    stops: [
      [0, '#C9DEE3'],
      [0.12, '#A3C8D6'],
      [0.36, '#6FA8C6'],
      [0.66, ink.ocean],
      [1, ink.deep],
    ],
    reflect: (x, y) => {
      const t = (y - shore) / depth;
      const wall = x < W / 2 ? left(x) : right(x);
      const tall0 = ((shore - wall) / depth) * 0.86;
      if (tall0 <= 0.01) return null;
      const wobble = (fbm(x / 26, y / 5, 2) - 0.5) * 0.12;
      const inside = smooth(tall0 + 0.05, tall0 - 0.12, t + wobble);
      return inside > 0 ? [mix('#4E8576', '#2F6A78', t * 1.4), inside * 0.68] : null;
    },
  });
  // Still water: long pale bands and no surf.
  layer(
    (c) => c.rect(0, shore, W, depth),
    ink.ocean,
    (c) => {
      c.clearRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over';
      field(c, [0, shore + 6, W, H], {
        step: [30, isTall ? 15 : 10],
        length: 84,
        size: 2.6,
        jitter: 0.02,
        dry: 0.75,
        alpha: 0.5,
        color: (x, y) =>
          fbm(x / 150, y / 13, 2) > 0.56 ? mix('#E3EEEF', '#A9CCDA', p.rnd()) : null,
      });
    },
  );
  p.repaint({ sizes: [3], keep: (x, y) => (y < shore + 2 ? 2 : 0), flow: () => 0 });
  glints(p, shore + 10, H, isTall ? 24 : 16);
  canoe(p, g, 322, isTall ? 334 : 206, isTall ? 1.42 : 1.12);

  const corners = isTall
    ? [
        [-4, 470, 56],
        [48, 488, 42],
        [100, 498, 26],
        [646, 462, 62],
        [590, 486, 44],
        [538, 498, 26],
      ]
    : [
        [-6, 284, 42],
        [42, 294, 28],
        [648, 278, 46],
        [596, 294, 30],
      ];
  for (const [x, y, r] of corners) foliage(g, x, y, r, r * 0.8, front, { leaf: 5 });
  tufts(
    p,
    isTall
      ? [
          [112, 484, 40, 30],
          [520, 484, 40, 30],
        ]
      : [
          [78, 288, 30, 22],
          [560, 288, 30, 22],
        ],
  );
  p.grain(1);
  return p;
}

export function pantaiAirManis(format) {
  const isTall = format === 'tall';
  const p = createPainter({ ...(isTall ? tall : wide), seed: 88 });
  const {
    page: g,
    width: W,
    height: H,
    ridge,
    forest,
    foliage,
    palm,
    field,
    layer,
    fbm,
    stroke,
    between,
    spread,
  } = p;
  const horizon = isTall ? 196 : 104;
  sky(p, horizon, {
    clouds: isTall
      ? [
          [190, 122, 260, 28, 0.95],
          [420, 66, 200, 22, 0.7],
        ]
      : [
          [230, 58, 240, 19, 0.95],
          [420, 24, 150, 12, 0.6],
        ],
  });
  const k = isTall ? 1 : 0.68;
  const y0 = (v) => horizon - v * k;
  ridge(
    curve([
      [180, y0(-2)],
      [260, y0(14)],
      [340, y0(36)],
      [420, y0(48)],
      [500, y0(66)],
      [580, y0(84)],
      [640, y0(80)],
    ]),
    horizon + 3,
    {
      ...cool,
      rough: 5,
      spur: 40,
      size: 4.4,
      x0: 190,
    },
  );
  sea(p, horizon, H, {
    shoal: (x, y) => {
      const t = (y - horizon) / (H - horizon);
      return (
        smooth(0.2, 0.62, t + (x / W) * 0.34 - 0.16 + (fbm(x / 80, y / 24, 2) - 0.5) * 0.18) * 0.95
      );
    },
  });

  // Curved, wooded headland.
  const head = curve([
    [330, y0(-4)],
    [364, y0(12)],
    [410, y0(30)],
    [470, y0(42)],
    [540, y0(66)],
    [600, y0(82)],
    [650, y0(88)],
  ]);
  const low = (x) => horizon + (4 + ((x - 330) / 310) * 26) * k;
  layer(
    (c) => {
      c.moveTo(328, horizon + 5);
      for (let x = 332; x <= W + 4; x += 4) c.lineTo(x, head(x) + 5);
      c.lineTo(W + 4, low(W) + 12);
      c.quadraticCurveTo(470, horizon + 18 * k, 328, horizon + 5);
    },
    '#3B7060',
    () => {},
  );
  forest(g, head, low, [344, W], {
    from: 7 * k + 2,
    to: 13 * k + 2,
    rows: 5,
    leaf: [2.2, 3.2],
    far: ['#3F7063', '#5B8F7A', '#82AB92', '#A9C5A8'],
    near,
  });

  for (let x = 336; x < W; x += 6)
    stroke(
      g,
      x,
      low(x) + 9 * k + spread(1),
      0.07,
      between(10, 22),
      2.4 * k + 0.5,
      mix('#D8C7A4', '#8C8A78', p.rnd()),
      { alpha: 0.85, dry: 0.5 },
    );

  const line = isTall
    ? [
        [664, 250],
        [570, 254],
        [490, 268],
        [424, 296],
        [360, 334],
        [280, 376],
        [180, 414],
        [80, 442],
        [-10, 460],
      ]
    : [
        [664, 138],
        [570, 142],
        [490, 154],
        [424, 174],
        [360, 198],
        [280, 224],
        [180, 246],
        [80, 262],
        [-10, 272],
      ];
  beach(p, line, ink.sand, (c) => {
    c.lineTo(-10, H + 6);
    c.lineTo(W + 6, H + 6);
    c.lineTo(W + 6, line[0][1]);
  });
  // Wet sand holds a pale strip of sky beside the foam.
  const edge = curve([...line].reverse());
  layer(
    (c) => {
      c.moveTo(-10, H + 6);
      for (let x = -10; x <= W + 6; x += 6) c.lineTo(x, edge(x) + 2);
      c.lineTo(W + 6, H + 6);
    },
    ink.sand,
    (c) => {
      c.clearRect(0, 0, W, H + 6);
      c.globalCompositeOperation = 'source-over';
      field(c, [0, horizon, W, H], {
        step: [11, 5],
        length: 40,
        size: 5,
        jitter: 0.08,
        dry: 0.5,
        alpha: 0.6,
        color: (x, y) => {
          const d = (y - edge(x)) / (52 * k);
          if (d < 0.04 || d > 1.1 + spread(0.5)) return null;
          return mix(mix('#C2D3D2', '#BC9F7E', smooth(0, 0.62, d)), ink.sand, smooth(0.6, 1.4, d));
        },
        angle: (x) => Math.atan2(edge(x + 8) - edge(x - 8), 16) * 0.7,
      });
    },
  );
  p.repaint({
    sizes: [3.2],
    keep: (x, y) => (y < horizon + 2 || (x > 330 && y < low(x)) ? 2 : 0),
    flow: () => 0.02,
  });

  // Breakers are irregular foam ribbons, open in places and never quite parallel.
  const breaker = (offset, x0, x1, weight, seed) => {
    const middleLine = (x) =>
      edge(x) -
      offset * k * (0.72 + 0.56 * fbm(x / 150, seed, 2)) -
      Math.sin(x / 46 + seed) * 2.6 * k;
    const body = (x) => {
      const fade = smooth(x0, x0 + 70, x) * smooth(x1, x1 - 80, x);
      return weight * k * fade * Math.max(0, fbm(x / 34, seed * 3.1, 3) * 2.7 - 0.72);
    };
    for (let x = x0; x < x1; x += 5) {
      const w = body(x);
      if (w > 0.6)
        stroke(
          g,
          x,
          middleLine(x) - w * 0.9,
          Math.atan2(middleLine(x + 5) - middleLine(x - 5), 10),
          22,
          2.4 + w * 0.7,
          '#4E93A8',
          { alpha: 0.3, dry: 0.5 },
        );
    }
    g.fillStyle = css('#F8F7EE', 0.94);
    for (let x = x0; x < x1; x += 1) {
      const w = body(x);
      if (w <= 0.25) continue;
      const y = middleLine(x);
      const lace = (fbm(x / 5, seed * 7, 2) - 0.35) * w * 1.5;
      g.fillRect(x, y - w * 0.5, 1.4, w * 0.75 + Math.max(0, lace));
    }
    for (let x = x0; x < x1; x += 7) {
      const w = body(x);
      if (w < 1 || p.rnd() < 0.45) continue;
      stroke(
        g,
        x,
        middleLine(x) + w * between(0.7, 1.7),
        spread(0.3) - 0.2,
        between(5, 15),
        1.1,
        '#EEF4F0',
        { alpha: 0.7, bristle: 3 },
      );
    }
  };
  breaker(112, 30, 330, 5.5, 4);
  breaker(72, -10, 410, 8.5, 9);
  breaker(34, -10, 500, 10, 15);
  breaker(5, -10, 660, 7, 23);
  glints(p, horizon + 6, isTall ? 330 : 190, 30, (x, y) => y < edge(x) - 40 * k && x < 420);

  // Shoreline rocks sit where the last wave breaks.
  const rocks = isTall
    ? [
        [288, 330, 60, 34],
        [392, 322, 60, 34],
        [340, 344, 120, 80],
        [250, 356, 52, 24],
        [418, 350, 76, 40],
        [302, 370, 50, 23],
        [380, 376, 58, 26],
        [464, 362, 24, 11],
        [222, 370, 20, 9],
      ]
    : [
        [286, 196, 46, 25],
        [386, 192, 46, 25],
        [338, 206, 96, 58],
        [256, 212, 40, 17],
        [410, 211, 60, 30],
        [300, 222, 38, 16],
        [368, 226, 46, 19],
        [450, 218, 19, 8],
        [228, 221, 16, 7],
      ];
  for (const [x, y, w, h] of rocks) {
    g.fillStyle = css('#3E5557', 0.35);
    g.beginPath();
    g.ellipse(x + w * 0.1, y + 1.5, w * 0.62, Math.max(2, h * 0.13), 0, 0, 6.29);
    g.fill();
    rock(p, g, x, y, w, h);
    for (let i = 0; i < w / 4; i++)
      stroke(
        g,
        x + spread(w * 0.62),
        y + between(-0.5, 4) * k,
        spread(0.14),
        between(6, 17),
        between(1.4, 3.4) * k + 0.4,
        '#F7F7EF',
        {
          alpha: 0.88,
          dry: 0.6,
          bristle: 0.95,
        },
      );
  }
  for (let i = 0; i < 16; i++) {
    g.fillStyle = css('#FBFAF2', between(0.6, 0.95));
    g.beginPath();
    g.arc(
      (isTall ? 272 : 276) + spread(16),
      (isTall ? 304 : 178) + spread(15 * k),
      between(0.6, 1.4),
      0,
      6.29,
    );
    g.fill();
  }

  // The palm enters from the right and leaves the rocks clear.
  if (isTall) {
    foliage(g, 640, 436, 44, 34, near, { leaf: 4.6 });
    foliage(g, 604, 466, 40, 28, near, { leaf: 4.6 });
    palm(g, 648, 452, 356, -114, { tones: near, reach: 140, trunk: 13, fronds: 13 });
    foliage(g, 646, 482, 56, 40, front, { leaf: 5 });
    tufts(p, [[584, 474, 50, 50]]);
  } else {
    foliage(g, 642, 264, 34, 24, near, { leaf: 4 });
    palm(g, 640, 274, 222, -86, { tones: near, reach: 98, trunk: 9, fronds: 13 });
    foliage(g, 640, 290, 46, 28, front, { leaf: 4.6 });
    tufts(p, [[590, 284, 36, 36]]);
  }
  p.grain(1);
  return p;
}
