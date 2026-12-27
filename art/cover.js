import { boat, house, rock } from './objects.js';
import { createPainter, css, curve, ink, mix, ramp, smooth } from './brush.js';

export const near = [ink.shade, ink.forest, '#4C8267', '#A3C198'];
export const middle = ['#3F7063', '#5F9079', ink.sage, '#A9C5A8'];

/** Pale morning sky with large dry marks and a warm glow above the horizon. */
export function sky(p, horizon, { quiet = 0, calm, clouds = [] } = {}) {
  const { page: g, width, field, fbm, stroke, between, spread } = p;
  const stops = [
    [0, '#BFD9E5'],
    [0.38, '#D8E8EC'],
    [0.75, '#EEF0E8'],
    [1, '#F6EEDD'],
  ];
  g.fillStyle = css(ink.mist);
  g.fillRect(0, 0, width, p.height);
  field(g, [0, 0, width, horizon + 6], {
    step: [16, 7],
    length: 96,
    size: 13,
    jitter: 0.12,
    dry: 0.4,
    alpha: 0.55,
    vary: 0.012,
    color: (x, y) => {
      const [from, to] = calm ?? [width * 0.3, width * 0.62];
      const pale = quiet * (1 - smooth(from, to, x));
      const paint = ramp(stops, y / horizon + (fbm(x / 210 + y / 160, y / 44, 3) - 0.5) * 0.36);
      return mix(paint, '#F1F4EF', pale * 0.62);
    },
    angle: (x, y) => (fbm(x / 240, y / 90, 2) - 0.5) * 0.4,
  });
  for (const [cx, cy, w, h, strength] of clouds)
    for (let i = 0; i < w * 1.5; i++) {
      const t = spread(1);
      const lift0 = Math.sqrt(1 - t * t) * between(0, 1);
      const px = cx + t * w * 0.5;
      const py = cy - lift0 * h * (0.55 + 0.75 * fbm(px / 26, cy, 2));
      const low = 1 - lift0;
      stroke(
        g,
        px,
        py,
        spread(0.35),
        between(14, 40),
        between(4, 9),
        mix('#FCF9F0', '#C9DCE3', low * 0.75),
        {
          alpha: 0.42 * strength,
          dry: 0.4,
          vary: 0.01,
        },
      );
    }
}

/** Horizontal broken water marks, light at the horizon and deeper toward the viewer. */
export function sea(p, top, bottom, options = {}) {
  const { width, field, fbm, layer } = p;
  const {
    stops = [
      [0, '#A9CCD9'],
      [0.14, '#7DB1CB'],
      [0.42, ink.ocean],
      [0.8, ink.deep],
      [1, '#245F84'],
    ],
    shoal = () => 0,
    outline,
    reflect = () => null,
  } = options;
  const depth = bottom - top;
  layer(
    outline ??
      ((g) => {
        g.rect(-2, top, width + 4, depth + 4);
      }),
    ink.ocean,
    (g) => {
      for (const [size, alpha, step] of [
        [7, 0.8, [13, 3.4]],
        [3, 0.6, [15, 3.2]],
      ])
        field(g, [0, top, width, bottom], {
          step,
          length: size * 7,
          size,
          jitter: 0.045,
          dry: 0.5,
          alpha,
          vary: 0.03,
          bristle: 1.1,
          color: (x, y) => {
            const t = (y - top) / depth;
            const swell = fbm(x / 120 + t * 3, t * 13, 3) - 0.5;
            const water = ramp(stops, t + swell * 0.42);
            const green = shoal(x, y);
            const bounced = reflect(x, y);
            const base = mix(water, ink.shallow, green);
            return bounced ? mix(base, bounced[0], bounced[1]) : base;
          },
        });
    },
  );
}

/** Sparse broken wave glints. Longer and warmer toward the viewer. */
export function glints(p, top, bottom, count, clear = () => true, size = 1) {
  const { page: g, width, between, spread } = p;
  for (let i = 0; i < count; i++) {
    const t = between(0.05, 1) ** 1.2;
    const y = top + t * (bottom - top);
    let x = between(0, width);
    const run = 1 + Math.floor(between(0, 3.4));
    for (let k = 0; k < run; k++) {
      const l = between(6, 20) * (0.45 + t * 0.9) * size;
      const h = (0.5 + t * 1.05) * between(0.7, 1.25) * size;
      if (clear(x, y)) {
        const py = y + spread(1.8);
        g.fillStyle = css(mix('#DCEBEE', '#F4F3E8', t), between(0.45, 0.88));
        g.beginPath();
        g.moveTo(x - l / 2, py + h * 0.4);
        g.quadraticCurveTo(x - l * 0.1, py - h * 1.5, x + l / 2, py + spread(h));
        g.quadraticCurveTo(x, py + h * 0.5, x - l / 2, py + h * 0.4);
        g.fill();
      }
      x += l * between(0.9, 1.7);
    }
  }
}

/** Sand, foam and wet edge following a shoreline given as [x, y] points. */
export function beach(p, shore, base, close) {
  const { field, fbm, layer, stroke, between, spread, page } = p;
  const trace = (g, dx = 0, dy = 0) =>
    shore.forEach(([x, y], i) => {
      if (!i) return g.moveTo(x + dx, y + dy);
      const [px, py] = shore[i - 1];
      g.quadraticCurveTo(px + dx, py + dy, (px + x) / 2 + dx, (py + y) / 2 + dy);
    });
  const spots = [];
  for (let i = 1; i < shore.length; i++) {
    const [ax, ay] = shore[i - 1];
    const [bx, by] = shore[i];
    const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 4);
    for (let k = 0; k < steps; k++)
      spots.push([
        ax + ((bx - ax) * k) / steps,
        ay + ((by - ay) * k) / steps,
        Math.atan2(by - ay, bx - ax),
      ]);
  }
  layer(
    (g) => {
      trace(g);
      close(g);
    },
    base,
    (g) => {
      const [xs, ys] = [shore.map((s) => s[0]), shore.map((s) => s[1])];
      field(g, [Math.min(...xs) - 10, Math.min(...ys) - 30, p.width, Math.max(...ys) + 10], {
        step: [10, 4.5],
        length: 38,
        size: 5.5,
        jitter: 0.2,
        alpha: 0.6,
        color: (x, y) => mix(ink.sand, '#D8BE98', fbm(x / 60, y / 15, 3) * 1.5 - 0.3),
        angle: 0.12,
      });
      for (const [x, y, a] of spots)
        stroke(g, x + spread(5), y + spread(4), a + spread(0.2), 26, 5, ink.wet, {
          alpha: 0.55,
          dry: 0.5,
        });
    },
  );
  for (const [offset, alpha, w] of [
    [-7, 0.55, 2],
    [-1, 0.9, 2.8],
  ])
    for (const [x, y, a] of spots) {
      if (p.rnd() < 0.42) continue;
      const nx = Math.sin(a) * offset;
      const ny = -Math.cos(a) * offset;
      stroke(
        page,
        x + nx + spread(3),
        y - ny + spread(1.4),
        a + spread(0.16),
        between(7, 21),
        w,
        '#F6F5EC',
        {
          alpha,
          dry: 0.6,
          bristle: 1,
        },
      );
    }
}

/** Sunlit clearing with loose grass marks. */
export function meadow(p, outline, box, tones = ['#5C8C6B', ink.sage, '#C5D0A6', '#3B705A']) {
  const { field, fbm, layer } = p;
  layer(outline, tones[0], (g) => {
    field(g, box, {
      step: [7, 4],
      length: 20,
      size: 4.6,
      jitter: 0.3,
      alpha: 0.75,
      dry: 0.45,
      color: (x, y) =>
        ramp(
          [
            [0.24, tones[3]],
            [0.44, tones[0]],
            [0.6, tones[1]],
            [0.82, tones[2]],
          ],
          fbm(x / 62, y / 17, 3) + p.spread(0.12),
        ),
      angle: (x, y) => 0.08 + (fbm(x / 90, y / 40, 2) - 0.5) * 0.7,
    });
  });
}

/** A soft dirt path given as a closed outline. */
export function path(p, outline, box) {
  p.layer(outline, '#D9C8A5', (g) =>
    p.field(g, box, {
      step: [8, 4],
      length: 24,
      size: 4,
      alpha: 0.6,
      color: () => mix('#E8DABB', '#BDA786', p.rnd()),
      angle: -0.12,
    }),
  );
}

/** Loose tufts that break up the edge where grass meets sand or a path. */
export function tufts(p, points, tones = near) {
  const { page: g, between, spread } = p;
  for (const [x, y, reach, count] of points)
    for (let i = 0; i < count; i++) {
      const px = x + spread(reach);
      const py = y + spread(reach * 0.16);
      const l = between(2.4, 6);
      g.strokeStyle = css(mix(tones[1], tones[2], p.rnd() * 1.15), 0.85);
      g.lineWidth = between(0.6, 1.05);
      g.beginPath();
      g.moveTo(px, py);
      g.quadraticCurveTo(px + spread(0.8), py - l * 0.6, px + spread(2.6), py - l);
      g.stroke();
    }
}

function bay(p, horizon) {
  p.repaint({
    sizes: [3.2],
    keep: (x, y) => (y < horizon + 3 ? 2 : 0),
    flow: () => 0.03,
  });
}

/** `mid` keeps the shore of the wide scene but redraws the ranges to clear a closer heading. */
export function wideCover(format = 'wide') {
  const mid = format === 'mid';
  const W = 1440;
  const H = 351;
  const p = createPainter({ width: W, height: H, scale: 2, seed: 2112, left: mid ? 480 : 0 });
  const { page: g, layer, ridge, forest, foliage, palm } = p;
  const horizon = 213;
  sky(p, horizon, {
    quiet: 1,
    calm: mid ? [860, 1120] : undefined,
    clouds: mid
      ? [
          [1090, 46, 190, 22, 0.85],
          [1330, 64, 200, 22, 0.7],
          [620, 176, 260, 12, 0.5],
        ]
      : [
          [770, 70, 240, 22, 0.8],
          [1000, 52, 200, 24, 0.85],
          [520, 172, 300, 14, 0.5],
          [1300, 60, 230, 24, 0.7],
        ],
  });

  const far = curve(
    mid
      ? [
          [480, 200],
          [600, 195],
          [720, 190],
          [820, 178],
          [890, 154],
          [940, 118],
          [978, 98],
          [1002, 96],
          [1036, 112],
          [1090, 138],
          [1160, 126],
          [1230, 96],
          [1270, 92],
          [1330, 112],
          [1440, 128],
        ]
      : [
          [0, 200],
          [150, 193],
          [300, 199],
          [450, 186],
          [560, 172],
          [650, 138],
          [716, 104],
          [748, 92],
          [772, 95],
          [812, 122],
          [872, 146],
          [940, 122],
          [1000, 84],
          [1036, 70],
          [1068, 76],
          [1130, 112],
          [1220, 134],
          [1330, 118],
          [1440, 128],
        ],
  );
  ridge(far, horizon + 4, {
    light: '#C4D9DF',
    body: '#A4C4D1',
    dark: '#7DA8BB',
    foot: '#E4EBE6',
    rough: 5,
    spur: 58,
    size: 5,
  });
  const second = curve(
    mid
      ? [
          [480, 208],
          [620, 204],
          [760, 194],
          [860, 180],
          [940, 166],
          [1060, 146],
          [1160, 124],
          [1230, 116],
          [1300, 122],
          [1440, 104],
        ]
      : [
          [0, 207],
          [120, 203],
          [260, 209],
          [470, 207],
          [590, 194],
          [700, 172],
          [800, 158],
          [880, 168],
          [960, 150],
          [1060, 140],
          [1160, 116],
          [1230, 104],
          [1300, 114],
          [1440, 96],
        ],
  );
  ridge(second, horizon + 4, {
    light: '#96BBBA',
    body: '#73A0A6',
    dark: '#4E7F8D',
    foot: '#BFD5CF',
    rough: 7,
    spur: 44,
    size: 4.4,
  });
  const third = curve([
    [560, 214],
    [640, 206],
    [740, 194],
    [840, 184],
    [930, 190],
    [1030, 172],
    [1140, 160],
    [1260, 142],
    [1360, 132],
    [1440, 136],
  ]);
  layer(
    (c) => {
      c.moveTo(580, horizon + 6);
      for (let x = 580; x <= W + 4; x += 3) c.lineTo(x, third(x) + 5);
      c.lineTo(W + 4, horizon + 30);
    },
    '#6F9D8A',
    () => {},
  );
  forest(g, third, () => horizon + 2, [600, W], {
    from: 7,
    to: 11,
    rows: 5,
    leaf: [1.8, 2.6],
    far: ['#6C9A93', '#83AD9F', '#9CBFAC', '#B4CEBB'],
    near: middle,
  });

  sea(p, horizon, H, {
    shoal: (x, y) =>
      Math.max(
        smooth(235, 70, Math.hypot(x - 940, (y - 322) * 2)),
        smooth(120, 20, Math.hypot(x - 850, (y - 248) * 3.4)),
      ) * 0.95,
    reflect: (x, y) => {
      if (x < 560 || y > horizon + 34) return null;
      return ['#7BA79F', 0.55 * (1 - (y - horizon) / 34) * smooth(560, 760, x)];
    },
  });

  // Small wooded point across the bay.
  layer(
    (c) => {
      c.moveTo(-4, 216);
      c.quadraticCurveTo(90, 205, 214, 218);
      c.quadraticCurveTo(110, 225, -4, 223);
    },
    '#D9CFB4',
    () => {},
  );
  forest(
    g,
    curve([
      [0, 196],
      [70, 203],
      [140, 210],
      [196, 216],
    ]),
    () => 217,
    [-4, 172],
    {
      from: 6,
      to: 8,
      rows: 3,
      leaf: [1.8, 2.4],
      far: middle,
      near: ['#336657', '#4E806B', '#7EA78D', '#A9C5A4'],
    },
  );

  const hill = curve([
    [900, 226],
    [980, 204],
    [1070, 192],
    [1180, 184],
    [1320, 168],
    [1440, 158],
  ]);
  layer(
    (c) => {
      c.moveTo(880, 236);
      for (let x = 900; x <= W + 4; x += 4) c.lineTo(x, hill(x) + 6);
      c.lineTo(W + 4, 262);
      c.lineTo(1010, 262);
      c.lineTo(896, 238);
    },
    ink.forest,
    () => {},
  );
  forest(g, hill, (x) => 238 + (x - 900) * 0.02, [905, W], {
    from: 11,
    to: 17,
    rows: 4,
    leaf: [2.6, 3.6],
    far: ['#2F6555', '#4C8069', '#7BA88C', '#A5C3A2'],
    near,
  });

  beach(
    p,
    [
      [846, 236],
      [816, 245],
      [838, 258],
      [896, 264],
      [948, 276],
      [972, 294],
      [950, 312],
      [908, 328],
      [884, 358],
    ],
    ink.sand,
    (c) => {
      c.lineTo(W, 356);
      c.lineTo(W, 232);
      c.lineTo(846, 232);
    },
  );
  meadow(
    p,
    (c) => {
      c.moveTo(872, 234);
      c.quadraticCurveTo(960, 240, 1022, 262);
      c.quadraticCurveTo(1082, 288, 1050, 312);
      c.quadraticCurveTo(1012, 334, 1026, 358);
      c.lineTo(W + 4, 356);
      c.lineTo(W + 4, 216);
      c.lineTo(880, 226);
    },
    [860, 226, W, 356],
  );
  path(
    p,
    (c) => {
      c.moveTo(1180, 277);
      c.quadraticCurveTo(1168, 298, 1104, 304);
      c.quadraticCurveTo(1064, 308, 1036, 318);
      c.lineTo(1046, 325);
      c.quadraticCurveTo(1072, 316, 1118, 312);
      c.quadraticCurveTo(1186, 306, 1202, 277);
    },
    [1030, 276, 1206, 326],
  );
  bay(p, horizon);
  glints(p, horizon + 6, H - 8, 62, (x, y) => x < 900 - Math.max(0, 262 - y) * 1.5);

  for (const [x, y, w, h] of [
    [828, 250, 15, 7],
    [846, 256, 22, 10],
    [868, 259, 13, 6],
  ])
    rock(p, g, x, y, w, h);
  for (const [x, y, r] of [
    [1010, 246, 17],
    [1040, 240, 22],
    [1066, 254, 15],
    [1330, 238, 34],
    [1382, 244, 38],
    [1430, 236, 40],
  ])
    foliage(g, x, y, r, r * 0.86, near, { leaf: 3.5 });
  palm(g, 1024, 262, 92, -16, { tones: near });
  palm(g, 1356, 262, 172, -34, { tones: near });
  house(p, g, 1192, 276, 1.04);
  palm(g, 1412, 292, 206, 10, { tones: near });
  for (const [x, y, r] of [
    [1078, 276, 13],
    [1096, 280, 9],
    [1300, 280, 15],
    [1322, 286, 19],
    [1350, 296, 24],
  ])
    foliage(g, x, y, r, r * 0.8, near, { leaf: 3 });
  tufts(p, [
    [960, 246, 60, 40],
    [1048, 290, 26, 40],
    [1036, 330, 22, 34],
    [1110, 300, 60, 46],
    [1220, 318, 90, 60],
    [1260, 286, 50, 40],
  ]);

  boat(p, g, 640, 268, 0.86);

  // Near leaves frame the lower corner without covering the bay.
  const front = [ink.shade, '#22574A', '#3F7C62', '#8FB591'];
  for (const [x, y, r] of [
    [1090, 356, 26],
    [1140, 350, 34],
    [1205, 352, 36],
    [1270, 344, 42],
    [1340, 338, 46],
    [1410, 330, 54],
  ])
    foliage(g, x, y, r, r * 0.82, front, { leaf: 4.8 });

  p.grain(1);
  p.tornEdge(15);
  return p;
}

/** Reframed for phones: calm sky for the heading, shore and house below it. */
export function phoneCover() {
  const W = 390;
  const H = 300;
  const p = createPainter({ width: W, height: H, scale: 3, seed: 411 });
  const { page: g, layer, ridge, forest, foliage, palm } = p;
  const horizon = 197;
  sky(p, horizon, {
    quiet: 1,
    clouds: [
      [70, 134, 110, 13, 0.8],
      [330, 112, 120, 14, 0.7],
    ],
  });
  const far = curve([
    [0, 178],
    [40, 170],
    [84, 146],
    [116, 122],
    [134, 114],
    [150, 119],
    [184, 144],
    [222, 140],
    [262, 118],
    [300, 124],
    [345, 144],
    [390, 138],
  ]);
  ridge(far, horizon + 3, {
    light: '#C4D9DF',
    body: '#A4C4D1',
    dark: '#7DA8BB',
    foot: '#E4EBE6',
    rough: 4,
    spur: 38,
    size: 4,
  });
  const second = curve([
    [0, 190],
    [60, 184],
    [120, 172],
    [170, 163],
    [220, 168],
    [280, 152],
    [340, 142],
    [390, 134],
  ]);
  ridge(second, horizon + 3, {
    light: '#96BBBA',
    body: '#73A0A6',
    dark: '#4E7F8D',
    foot: '#BFD5CF',
    rough: 5,
    spur: 32,
    size: 3.6,
  });
  const third = curve([
    [70, 198],
    [120, 192],
    [180, 184],
    [240, 178],
    [310, 168],
    [390, 158],
  ]);
  layer(
    (c) => {
      c.moveTo(84, horizon + 4);
      for (let x = 84; x <= W + 4; x += 3) c.lineTo(x, third(x) + 4);
      c.lineTo(W + 4, horizon + 20);
    },
    '#6F9D8A',
    () => {},
  );
  forest(g, third, () => horizon + 1, [92, W], {
    from: 5,
    to: 9,
    rows: 4,
    leaf: [1.6, 2.3],
    far: ['#6C9A93', '#83AD9F', '#9CBFAC', '#B4CEBB'],
    near: middle,
  });
  sea(p, horizon, H, {
    shoal: (x, y) => smooth(112, 24, Math.hypot(x - 176, (y - 264) * 1.5)) * 0.95,
    reflect: (x, y) =>
      x < 70 || y > horizon + 24
        ? null
        : ['#7BA79F', 0.5 * (1 - (y - horizon) / 24) * smooth(70, 150, x)],
  });
  const hill = curve([
    [176, 208],
    [220, 190],
    [290, 180],
    [390, 168],
  ]);
  layer(
    (c) => {
      c.moveTo(170, 214);
      for (let x = 176; x <= W + 4; x += 4) c.lineTo(x, hill(x) + 5);
      c.lineTo(W + 4, 232);
      c.lineTo(200, 220);
    },
    ink.forest,
    () => {},
  );
  forest(g, hill, () => 220, [182, W], {
    from: 8,
    to: 13,
    rows: 4,
    leaf: [2.2, 3],
    far: ['#2F6555', '#4C8069', '#7BA88C', '#A5C3A2'],
    near,
  });
  beach(
    p,
    [
      [172, 212],
      [150, 220],
      [166, 230],
      [196, 236],
      [206, 250],
      [188, 266],
      [160, 280],
      [146, 306],
    ],
    ink.sand,
    (c) => {
      c.lineTo(W + 4, 306);
      c.lineTo(W + 4, 208);
      c.lineTo(172, 208);
    },
  );
  meadow(
    p,
    (c) => {
      c.moveTo(184, 210);
      c.quadraticCurveTo(228, 222, 240, 240);
      c.quadraticCurveTo(252, 264, 226, 278);
      c.quadraticCurveTo(208, 290, 212, 306);
      c.lineTo(W + 4, 306);
      c.lineTo(W + 4, 206);
    },
    [180, 206, W, 304],
  );
  path(
    p,
    (c) => {
      c.moveTo(270, 251);
      c.quadraticCurveTo(262, 268, 224, 276);
      c.lineTo(228, 282);
      c.quadraticCurveTo(280, 276, 284, 251);
    },
    [220, 250, 286, 284],
  );
  bay(p, horizon);
  glints(p, horizon + 5, H - 8, 26, (x, y) => x < 142 - Math.max(0, 230 - y) * 0.4, 0.62);
  for (const [x, y, w, h] of [
    [158, 223, 11, 5],
    [170, 230, 15, 7],
  ])
    rock(p, g, x, y, w, h);
  for (const [x, y, r] of [
    [196, 216, 8],
    [210, 222, 11],
    [346, 218, 22],
    [384, 222, 24],
  ])
    foliage(g, x, y, r, r * 0.86, near, { leaf: 3 });
  palm(g, 203, 230, 66, -13, { tones: near });
  palm(g, 352, 240, 112, -10, { tones: near });
  house(p, g, 277, 251, 0.66);
  palm(g, 384, 262, 132, 4, { tones: near });
  for (const [x, y, r] of [
    [346, 254, 10],
    [360, 262, 14],
    [212, 258, 7],
  ])
    foliage(g, x, y, r, r * 0.8, near, { leaf: 2.6 });
  tufts(p, [
    [226, 268, 14, 26],
    [222, 290, 14, 24],
    [300, 274, 56, 50],
  ]);
  boat(p, g, 82, 240, 0.66);
  const front = [ink.shade, '#22574A', '#3F7C62', '#8FB591'];
  for (const [x, y, r] of [
    [268, 303, 16],
    [300, 300, 20],
    [338, 296, 24],
    [378, 290, 30],
  ])
    foliage(g, x, y, r, r * 0.82, front, { leaf: 3.8 });
  p.grain(1);
  p.tornEdge(9);
  return p;
}
