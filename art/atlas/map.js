// Illustrated province in two compositions. Landmarks are separate, see landmarks.js.
// `keep` ellipses leave clear ground for them. Units match src/catalog/map.demo.ts.
import * as E from './engine.js';
import * as B from './objects.js';
import { BLUE, GRASS, LEAF, LEAF2, MID, SAND, SEA, sky } from './kit.js';
const { ramp, rnd, lerp, clamp, smooth, curve, noise, fbm } = E;

const landRamp = (y, H, r) => E.tint(r, '#E3EED6', 0.34 * (1 - smooth(0, 0.42, y / H)));
function bushes(g, x0, x1, y, n, s, r) {
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    E.canopy(
      g,
      lerp(x0, x1, u) + rnd(-4, 4),
      y + rnd(-3, 4),
      s * rnd(0.8, 1.3),
      s * rnd(0.55, 0.8),
      r,
      { flat: 0.5, detail: 0.7 },
    );
  }
}
function hill(p, x, y, w, h, r, seed) {
  const g = p.g,
    t = (u) => {
      const v = (u - x) / (w / 2);
      return Math.abs(v) >= 1
        ? y + 50
        : y - h * Math.pow(1 - v * v, 0.8) * (0.8 + 0.34 * fbm((u / w) * 4 + seed, seed));
    };
  E.forest(g, t, y, x - w * 0.495, x + w * 0.495, r, {
    s0: 5.4,
    s1: 8,
    fold: w * 0.2,
    seed,
    contrast: 1.35,
    depth: 0.7,
  });
  bushes(g, x - w * 0.47, x + w * 0.47, y - 2, Math.round(w / 26), 14, r);
}
function mound(p, x, y, w, h, seed) {
  const g = p.g,
    t = (u) => {
      const v = (u - x) / (w / 2);
      return Math.abs(v) >= 1
        ? y + 40
        : y - h * Math.pow(Math.cos(v * 1.5708), 1.25) * (0.88 + 0.2 * fbm((u / w) * 5, seed));
    };
  E.mountain(p, t, y, x - w * 0.49, x + w * 0.49, GRASS, {
    fold: w * 0.12,
    seed,
    contrast: 0.95,
    fade: 0,
    peak: x,
  });
  bushes(g, x - w * 0.45, x + w * 0.45, y, Math.round(w / 30), 11, LEAF2);
}
function paddies(g, x, y, w, h, n, seed) {
  for (let i = 0; i < n; i++) {
    const t = i / n,
      cx = x + w * 0.05 * Math.sin(t * 5 + seed),
      cy = y - h * 0.66 * t,
      rw = w * 0.5 * (1 - t * 0.74),
      rh = h * 0.4 * (1 - t * 0.62),
      pts = (o) =>
        Array.from({ length: 22 }, (_, j) => {
          const a = (j / 22) * 6.283,
            k = 0.84 + 0.3 * fbm(Math.cos(a) * 1.6 + seed, Math.sin(a) * 1.6 + seed + t * 0.6);
          return [cx + Math.cos(a) * rw * k, cy + Math.sin(a) * rh * k + o];
        });
    E.blob(g, pts(h * 0.036));
    g.fillStyle = GRASS(0.1);
    g.fill();
    E.blob(g, pts(h * 0.016));
    g.fillStyle = GRASS(1);
    g.fill();
    E.blob(g, pts(0));
    g.fillStyle = i % 4 === 2 ? '#BFE0D2' : GRASS(0.6 + 0.22 * (i % 2));
    g.fill();
    g.save();
    g.clip();
    for (let j = 0; j < (rw * rh) / 70; j++) {
      const a = rnd(6.283),
        d = Math.sqrt(rnd());
      const px = cx + Math.cos(a) * rw * d,
        py = cy + Math.sin(a) * rh * d;
      if (i % 4 === 2) E.dab(g, px, py, rnd(5, 12), 1, 0, rnd() < 0.5 ? '#EAF6EA' : '#8CC4BC');
      g.strokeStyle = GRASS(rnd(0.45, 1));
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + rnd(-1, 1), py - rnd(2.5, 4.5));
      g.stroke();
    }
    g.restore();
  }
  const ty = y - h * 0.66 * (1 - 1 / n);
  for (let i = 0; i < 5; i++)
    E.canopy(
      g,
      x + rnd(-0.13, 0.13) * w,
      ty - h * 0.1 + i * 2.4,
      (rnd(12, 18) * w) / 260,
      (rnd(9, 13) * w) / 260,
      LEAF2,
      { detail: 0.8 },
    );
  for (const [a, k] of [
    [-0.44, 0.12],
    [0.45, 0.06],
    [-0.3, 0.3],
    [0.33, 0.32],
  ])
    E.canopy(g, x + a * w, y + k * h, 15, 11, LEAF, { detail: 0.8, flat: 0.4 });
}
/** A cone whose gullies run down from the summit. */
function volcano(p, vx, vy, w, h) {
  const r = ramp('#1D5868', '#2F7484', '#5497A0', '#92C2B6', '#D3E6C8');
  E.layer(
    p,
    (g) => {
      const T = (x) => {
        const v = Math.abs(x - vx) / (w / 2);
        return vy + h * Math.pow(v, 0.72) - (noise(x / 9, 3) - 0.5) * 3;
      };
      g.beginPath();
      g.moveTo(vx - w / 2, vy + h);
      for (let x = vx - w / 2; x <= vx + w / 2; x += 3)
        g.lineTo(x, Math.max(T(x), vy + 5 + Math.abs(x - vx) * 0.12));
      g.closePath();
      g.fillStyle = r(0.4);
      g.fill();
      g.save();
      g.clip();
      for (let y = vy; y < vy + h; y += 3.4)
        for (let x = vx - w / 2; x < vx + w / 2; x += 5) {
          const X = x + rnd(-3, 3),
            Y = y + rnd(-2, 2),
            d = Y - vy + 16,
            a = (X - vx) / d,
            H = (q) => fbm(q * 3.1 + 5, d / 150);
          const L = 0.46 + (H(a + 0.07) - H(a - 0.07)) * 2.3 - a * 0.13;
          E.dab(
            g,
            X,
            Y,
            rnd(4, 8.5),
            rnd(1.5, 2.7),
            Math.atan2(d, X - vx),
            r(clamp(L + rnd(-0.05, 0.05))),
          );
        }
      g.restore();
    },
    (g) => {
      g.globalCompositeOperation = 'source-atop';
      const k = g.createLinearGradient(0, vy + h * 0.35, 0, vy + h);
      k.addColorStop(0, '#BFDCC000');
      k.addColorStop(1, '#A9CFA6E0');
      g.fillStyle = k;
      g.fillRect(0, 0, p.w, p.h);
    },
  );
  bushes(
    p.g,
    vx - w * 0.49,
    vx + w * 0.49,
    vy + h,
    Math.round(w / 22),
    14,
    E.tint(LEAF2, '#E3EED6', 0.2),
  );
}
function trail(g, pts, w, c) {
  const f = (o, q) => {
    g.strokeStyle = q;
    g.lineWidth = o;
    g.beginPath();
    g.moveTo(...pts[0]);
    for (let i = 1; i < pts.length - 1; i++)
      g.quadraticCurveTo(
        ...pts[i],
        (pts[i][0] + pts[i + 1][0]) / 2,
        (pts[i][1] + pts[i + 1][1]) / 2,
      );
    g.lineTo(...pts.at(-1));
    g.stroke();
  };
  c.forEach(([o, q]) => f(w * o, q));
}
const road = (g, pts, w) =>
  trail(g, pts, w, [
    [1.35, '#8FA45C'],
    [1.12, '#CFA672'],
    [1, '#F2DBA9'],
    [0.5, '#FAEBC8'],
  ]);
const river = (g, pts, w) =>
  trail(g, pts, w, [
    [1.6, '#E9DDB0'],
    [1.22, '#5E9F80'],
    [1, '#2F85A8'],
    [0.62, '#4FA6BE'],
    [0.18, '#C6EAE4'],
  ]);
function isle(p, x, y, w, h, a, seed) {
  const g = p.g;
  const ca = Math.cos(a),
    sa = Math.sin(a),
    P = (u, v) => [x + u * ca - v * sa * 0.8, y + u * sa + v * ca],
    B0 = (k, o) =>
      Array.from({ length: 18 }, (_, i) => {
        const q = (i / 18) * 6.283,
          z = 0.82 + 0.36 * fbm(Math.cos(q) * 1.5 + seed, Math.sin(q) * 1.5 + seed);
        return P(Math.cos(q) * ((w / 2) * z + k), Math.sin(q) * ((h / 2) * z + k * 0.7) + o);
      });
  E.blob(g, B0(20, 5));
  g.fillStyle = '#4FA6BE99';
  g.fill();
  E.blob(g, B0(11, 4));
  g.fillStyle = '#A9DDD6';
  g.fill();
  E.blob(g, B0(6, 3));
  g.fillStyle = '#FFFEF8';
  g.fill();
  E.blob(g, B0(1, 2));
  g.fillStyle = SAND(0.42);
  g.fill();
  E.blob(g, B0(-1, 0));
  g.fillStyle = SAND(0.72);
  g.fill();
  E.blob(g, B0(-8, -2));
  g.fillStyle = GRASS(0.5);
  g.fill();
  const it = [];
  for (let i = 0; i < w / 8; i++) it.push(P(rnd(-w * 0.4, w * 0.4), rnd(-h * 0.2, h * 0.14)));
  it.sort((a, b) => a[1] - b[1]).forEach(([u, v], i) =>
    i % 4 === 3
      ? E.palm(g, u, v + 4, rnd(34, 48), rnd(-9, 9), { f: 0.46, n: 11, nuts: false })
      : E.canopy(g, u, v - 4, rnd(10, 16), rnd(8, 12), LEAF2, { detail: 0.7 }),
  );
}

function mapScene(o) {
  const { W, H, s, coast: cp } = o,
    p = E.canvas(W, H, s),
    g = p.g;
  E.reseed(o.seed);
  const cx = curve(cp),
    hz = o.hz;
  sky(p, hz + 8, [
    [0, '#A9D8E6'],
    [0.6, '#DDEEE2'],
    [1, '#FFEBC6'],
  ]);
  o.clouds.forEach((c) => E.cloud(p, ...c));
  E.mountain(p, curve(o.far), hz + 42, -10, W + 10, BLUE, {
    fold: 46,
    seed: 5,
    mist: '#F1F3E0',
    fade: 0.7,
    contrast: 1.1,
  });
  // sea
  E.water(
    g,
    -10,
    W + 10,
    hz,
    H,
    SEA,
    (x, y) => {
      const d = cx(y) - x;
      return (
        0.17 +
        0.5 * smooth(120, 0, d) +
        0.34 * smooth(hz + 150, hz, y) +
        0.1 * (fbm(x / 190, y / 90) - 0.5) * 2
      );
    },
    { step: 3.4, len: [14, 40] },
  );
  E.layer(p, (q) => {
    q.filter = `blur(${13 * s}px)`;
    o.isles.forEach(([x, y, w, h, a]) =>
      E.dab(q, x, y + 6, w * 0.5 + 30, h * 0.5 + 24, a, '#6CC0C4B0'),
    );
    q.filter = 'none';
  });
  E.wavelets(g, 0, W, hz + 40, H - 10, o.waves, '#EAF7F0', {
    s: [7, 17],
    ok: (x, y) =>
      x < cx(y) - 46 && !o.quiet.some(([a, b, r]) => Math.hypot(x - a, (y - b) * 1.3) < r),
  });
  // coast
  const L =
    (d, amp = 9, f = 15) =>
    (c) => {
      c.beginPath();
      c.moveTo(cx(hz) + d, hz);
      for (let y = hz; y <= H + 6; y += 4)
        c.lineTo(cx(y) + d + (noise(y / f, 7) - 0.5) * amp * 2, y);
      c.lineTo(W + 20, H + 6);
      c.lineTo(W + 20, hz);
      c.closePath();
    };
  [
    [-34, '#4FA6BE66'],
    [-22, '#8FD4D0'],
    [-12, '#D9F2EC'],
    [-7, '#FFFEF8'],
  ].forEach(([d, c]) => {
    L(d, 9 + Math.abs(d) * 0.12)(g);
    g.fillStyle = c;
    g.fill();
  });
  for (let y = hz + 20; y < H; y += 15) {
    const q = rnd(14, 46),
      a = Math.atan2(16, cx(y + 8) - cx(y - 8));
    E.dab(
      g,
      cx(y) - q,
      y + rnd(-5, 5),
      rnd(4, 13),
      rnd(0.8, 1.8),
      a + rnd(-0.2, 0.2),
      rnd() < 0.6 ? '#FFFEF8' : '#CDEBE6',
    );
  }
  E.ground(g, L(0), 0, W + 20, hz, H, SAND, (x, y) => 0.4 + 0.34 * smooth(0, 60, x - cx(y)), {
    l: [9, 16],
    h: [2, 3],
    step: 3.4,
  });
  const green = (c) => {
    c.beginPath();
    c.moveTo(cx(hz) + 6, hz);
    for (let y = hz; y <= H + 6; y += 4) {
      let b = o.beach(y);
      c.lineTo(cx(y) + b + (noise(y / 11, 2) - 0.5) * 13, y);
    }
    c.lineTo(W + 20, H + 6);
    c.lineTo(W + 20, hz);
    c.closePath();
  };
  E.ground(
    g,
    green,
    0,
    W + 20,
    hz,
    H,
    GRASS,
    (x, y) => 0.5 + 0.3 * (fbm(x / 170, y / 110) - 0.5) * 2 - 0.04,
    { l: [9, 15], h: [2.2, 3.4], step: 3.6, ang: (x, y) => (noise(x / 120, y / 90) - 0.5) * 1.2 },
  );
  if (o.river) river(g, o.river, 17);
  // everything that stands up, far to near
  const F = [];
  const add = (y, f) => F.push([y, f]);
  const [vx, vy, vw, vb] = o.volcano;
  add(vb, () => volcano(p, vx, vy, vw, vb - vy));
  const K = [
      ...o.keep,
      ...o.roads.flatMap((q) => q[1].map(([a, b]) => [a, b, 46, 30])),
      ...(o.river || []).map(([a, b]) => [a, b, 40, 34]),
    ],
    H2 = [...o.hills];
  let made = 0;
  for (let i = 0; i < 900 && made < o.auto; i++) {
    const x = rnd(0, W + 30),
      y = rnd(hz + 90, H + 30),
      w = rnd(110, 210),
      h = w * rnd(0.26, 0.4);
    if (
      x - w * 0.5 < cx(y) + o.beach(y) + 8 ||
      K.some(
        ([a, b, rx, ry]) =>
          Math.hypot((x - a) / (rx + w * 0.42), (y - h * 0.35 - b) / (ry + h * 0.4)) < 1,
      ) ||
      H2.some((q) => Math.hypot((q[0] - x) / 1.7, q[1] - y) < 44)
    )
      continue;
    made++;
    H2.push([x, y, w, h]);
    if (made % 5 === 2) o.mounds.push([x, y, w, h * 1.1]);
    else o.hills.push([x, y, w, h]);
  }
  o.hills.forEach(([x, y, w, h], i) =>
    add(y, () =>
      hill(
        p,
        x,
        y,
        w,
        h,
        landRamp(
          y,
          H,
          i % 3 === 1
            ? LEAF2
            : i % 3 === 2
              ? ramp('#174B41', '#2C6B52', '#549465', '#97C06C', '#DDE394')
              : MID,
        ),
        i * 1.7 + 1,
      ),
    ),
  );
  o.mounds.forEach(([x, y, w, h], i) => add(y, () => mound(p, x, y, w, h, i * 2.3 + 4)));
  o.paddies.forEach(([x, y, w, h, n], i) =>
    add(y - h * 0.2, () => paddies(g, x, y, w, h, n, i * 3 + 2)),
  );
  o.roads.forEach((r) => add(r[0], () => road(g, r[1], r[2] || 9)));
  o.huts.forEach(([x, y, z]) => add(y, () => B.hut(g, x, y, z || 1)));
  o.gadang.forEach(([x, y, z]) => add(y, () => B.rumahGadang(g, x, y, z, { porch: true })));
  o.palms.forEach(([x, y, h, l]) =>
    add(y, () => E.palm(g, x, y, h, l, { f: 0.44, n: 13, nuts: false })),
  );
  o.rocks.forEach(([x, y, w, h]) =>
    add(y, () => {
      E.dab(g, x - 3, y + 2, w * 0.62, h * 0.2, 0, '#FFFEF8');
      E.rock(g, x, y, w, h);
    }),
  );
  const free = (x, y) =>
    x > cx(y) + o.beach(y) + 14 &&
    !K.some(([a, b]) => Math.hypot(x - a, (y - b) * 1.3) < 20) &&
    !o.keep.some(([a, b, rx, ry]) => Math.hypot((x - a) / rx, (y - b) / ry) < 1);
  for (let i = 0, k = 0; i < o.trees * 9 && k < o.trees; i++) {
    const x = rnd(0, W),
      y = rnd(hz + 110, H + 16);
    if (!free(x, y) || fbm(x / 90 + 3, y / 70) < 0.37) continue;
    k++;
    const z = rnd(12, 21),
      t = rnd();
    add(y, () => {
      const r = landRamp(y, H, t < 0.5 ? LEAF : LEAF2);
      if (t < 0.2)
        return E.palm(g, x, y, rnd(44, 62), rnd(-12, 12), { f: 0.45, n: 11, nuts: false });
      g.strokeStyle = '#5A3A2A';
      g.lineWidth = z * 0.24;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y - z * 0.8);
      g.stroke();
      E.canopy(g, x, y - z * 1.15, z, z * 0.86, r, { detail: 0.8, clump: 0.42 });
    });
  }
  F.sort((a, b) => a[0] - b[0]).forEach((f) => f[1]());
  o.isles.forEach((i, k) => isle(p, ...i, k * 2.1 + 1));
  o.boats.forEach(([x, y, z, f]) => B.fishingBoat(g, x, y, z, { flip: f || 1 }));
  o.over.forEach((c) => E.cloud(p, ...c));
  o.birds.forEach((b) => B.bird(g, ...b));
  E.grain(p, 0.05);
  return p;
}

const wideMap = {
  W: 1760,
  H: 1000,
  s: 1.75,
  seed: 77,
  hz: 44,
  coast: [
    [40, 20],
    [80, 58],
    [160, 118],
    [250, 196],
    [330, 268],
    [400, 322],
    [480, 392],
    [560, 486],
    [620, 580],
    [680, 664],
    [750, 752],
    [800, 812],
    [860, 892],
    [920, 990],
    [1006, 1180],
  ],
  beach: (y) => 13 + smooth(690, 770, y) * 150 - smooth(850, 930, y) * 120,
  far: [
    [-10, 46],
    [200, 44],
    [420, 30],
    [640, 40],
    [860, 22],
    [1040, 34],
    [1300, 30],
    [1500, 14],
    [1640, 28],
    [1780, 20],
  ],
  volcano: [1290, 12, 480, 212],
  clouds: [
    [300, 40, 220, 40],
    [1010, 46, 200, 36],
    [1600, 40, 200, 40],
  ],
  over: [
    [1160, 112, 170, 40, { a: 0.96 }],
    [1420, 120, 150, 36, { a: 0.96 }],
    [700, 104, 130, 28, { a: 0.9, n: 11 }],
  ],
  birds: [
    [560, 72, 8],
    [578, 64, 6],
    [1100, 250, 8],
    [1118, 242, 6],
  ],
  waves: 150,
  quiet: [
    [252, 760, 170],
    [110, 392, 80],
    [395, 640, 80],
    [620, 915, 100],
  ],
  isles: [
    [92, 560, 170, 62, 0.42],
    [190, 632, 150, 54, 0.4],
    [66, 712, 110, 60, 0.75],
    [150, 858, 110, 44, 0.5],
    [300, 908, 190, 66, 0.42],
    [432, 968, 110, 44, 0.4],
  ],
  boats: [
    [110, 385, 0.5],
    [395, 632, 0.52, -1],
    [620, 905, 0.6],
  ],
  river: [
    [1392, 196],
    [1452, 262],
    [1400, 330],
    [1500, 430],
    [1580, 500],
    [1500, 590],
    [1420, 690],
    [1480, 800],
    [1420, 900],
    [1450, 1010],
  ],
  hills: [
    [1170, 94, 220, 54],
    [1400, 94, 220, 54],
    [130, 84, 190, 40],
    [300, 86, 260, 52],
    [500, 82, 280, 48],
    [700, 88, 300, 58],
    [900, 84, 280, 50],
    [1060, 92, 240, 56],
    [1500, 90, 260, 58],
    [1690, 86, 280, 60],
    [150, 128, 190, 50],
    [330, 132, 330, 66],
    [590, 138, 340, 72],
    [860, 148, 330, 80],
    [1060, 160, 260, 66],
    [1600, 160, 460, 92],
    [1250, 236, 380, 54],
    [720, 236, 250, 84],
    [1000, 250, 300, 96],
    [1640, 300, 360, 132],
    [1220, 318, 220, 70],
    [1700, 470, 260, 120],
    [1650, 640, 300, 120],
    [1300, 560, 170, 64],
    [1600, 820, 360, 140],
    [1290, 800, 240, 96],
    [1350, 985, 360, 120],
    [1690, 985, 300, 140],
    [700, 560, 170, 60],
  ],
  mounds: [
    [640, 318, 170, 72],
    [930, 340, 150, 64],
    [1240, 690, 190, 80],
    [820, 640, 190, 72],
  ],
  paddies: [
    [1300, 430, 330, 170, 7],
    [1120, 420, 170, 90, 5],
    [600, 470, 130, 60, 4],
  ],
  roads: [
    [
      380,
      [
        [362, 440],
        [430, 430],
        [500, 430],
        [610, 430],
        [690, 440],
        [800, 420],
      ],
      9,
    ],
    [
      424,
      [
        [800, 420],
        [930, 470],
        [960, 540],
        [1040, 590],
        [1080, 668],
      ],
      9,
    ],
    [
      650,
      [
        [1080, 640],
        [1000, 720],
        [960, 730],
        [940, 772],
      ],
      9,
    ],
    [
      425,
      [
        [800, 420],
        [940, 424],
        [1060, 480],
        [1180, 520],
        [1290, 520],
      ],
      8,
    ],
  ],
  huts: [
    [352, 430, 1.1],
    [384, 446, 1],
    [470, 420, 1],
    [540, 430, 1.05],
    [575, 556, 1.1],
    [616, 538, 1],
    [690, 630, 1],
    [960, 488, 1],
    [1190, 540, 1.05],
    [1230, 528, 1],
    [1530, 360, 1],
    [1560, 372, 0.95],
    [1160, 250, 0.9],
    [1390, 640, 1],
  ],
  gadang: [
    [682, 424, 14],
    [930, 424, 14],
  ],
  palms: [
    [150, 170, 52, -6],
    [208, 236, 58, -8],
    [262, 300, 60, -9],
    [318, 372, 62, -8],
    [372, 420, 60, -9],
    [404, 470, 62, -10],
    [470, 520, 64, -10],
    [540, 570, 66, -9],
    [640, 640, 70, -10],
    [690, 676, 70, -8],
    [1010, 890, 84, -10],
    [1062, 930, 92, -12],
    [1110, 962, 90, 8],
    [1050, 800, 80, 10],
    [1090, 850, 86, -8],
  ],
  rocks: [
    [620, 672, 40, 22],
    [655, 700, 52, 30],
    [700, 730, 38, 20],
    [905, 900, 50, 26],
    [950, 930, 70, 38],
    [1006, 952, 48, 24],
    [880, 884, 30, 15],
    [250, 320, 22, 12],
    [300, 384, 26, 14],
  ],
  trees: 420,
  auto: 30,
  keep: [
    [470, 270, 220, 130],
    [800, 400, 120, 90],
    [800, 300, 70, 130],
    [1080, 600, 190, 90],
    [1060, 500, 150, 130],
    [930, 800, 190, 90],
    [1300, 410, 190, 100],
    [1120, 410, 100, 60],
    [600, 465, 80, 45],
    [680, 400, 70, 50],
    [930, 400, 70, 50],
    [640, 430, 120, 34],
    [960, 500, 60, 80],
    [1000, 700, 70, 60],
  ],
};
const tallMap = {
  W: 780,
  H: 1560,
  s: 2,
  seed: 41,
  hz: 120,
  coast: [
    [110, -20],
    [240, 8],
    [340, 34],
    [440, 70],
    [540, 112],
    [640, 178],
    [760, 236],
    [880, 276],
    [1000, 320],
    [1100, 372],
    [1200, 434],
    [1290, 500],
    [1380, 574],
    [1460, 660],
    [1566, 800],
  ],
  beach: (y) => 13 + smooth(1150, 1230, y) * 110 - smooth(1330, 1420, y) * 84,
  far: [
    [-10, 112],
    [120, 100],
    [260, 108],
    [420, 92],
    [560, 104],
    [700, 88],
    [790, 96],
  ],
  volcano: [570, 120, 430, 320],
  clouds: [
    [130, 96, 220, 56],
    [420, 70, 180, 44],
    [700, 90, 170, 44],
  ],
  over: [
    [452, 232, 150, 38, { a: 0.96 }],
    [690, 222, 150, 36, { a: 0.96 }],
  ],
  birds: [
    [330, 170, 9],
    [352, 160, 7],
  ],
  waves: 120,
  quiet: [
    [214, 1130, 170],
    [70, 760, 90],
    [330, 1400, 90],
  ],
  isles: [
    [84, 892, 130, 54, 0.5],
    [60, 990, 96, 48, 0.7],
    [84, 1262, 120, 50, 0.5],
    [196, 1330, 140, 54, 0.42],
    [420, 1500, 150, 56, 0.4],
    [290, 1530, 70, 30, 0.4],
  ],
  boats: [
    [84, 742, 0.5],
    [318, 1412, 0.52, -1],
  ],
  river: [
    [640, 330],
    [690, 420],
    [640, 520],
    [720, 640],
    [690, 760],
    [760, 860],
    [720, 980],
    [790, 1080],
  ],
  hills: [
    [560, 172, 220, 40],
    [640, 178, 200, 44],
    [60, 172, 240, 56],
    [250, 176, 260, 62],
    [430, 170, 200, 46],
    [740, 180, 200, 66],
    [140, 222, 260, 64],
    [340, 226, 240, 60],
    [60, 270, 240, 70],
    [250, 268, 300, 84],
    [720, 300, 300, 90],
    [440, 336, 260, 60],
    [90, 340, 160, 60],
    [690, 430, 220, 90],
    [430, 470, 180, 64],
    [740, 590, 170, 90],
    [330, 700, 170, 66],
    [730, 780, 180, 90],
    [390, 1000, 150, 54],
    [700, 1040, 220, 86],
    [620, 1130, 200, 60],
    [740, 1420, 240, 110],
    [700, 1545, 260, 96],
  ],
  mounds: [
    [400, 590, 140, 60],
    [690, 880, 150, 64],
  ],
  paddies: [
    [690, 690, 200, 110, 6],
    [300, 790, 120, 58, 4],
  ],
  roads: [
    [
      600,
      [
        [146, 612],
        [230, 640],
        [330, 630],
        [430, 670],
        [540, 650],
      ],
      9,
    ],
    [
      655,
      [
        [540, 650],
        [600, 760],
        [560, 830],
        [540, 900],
        [510, 960],
      ],
      9,
    ],
    [
      965,
      [
        [510, 960],
        [560, 1070],
        [540, 1130],
        [580, 1180],
      ],
      9,
    ],
  ],
  huts: [
    [150, 600, 1.05],
    [200, 622, 1],
    [330, 602, 1],
    [620, 770, 1],
    [300, 880, 1.05],
    [345, 898, 1],
    [640, 940, 1],
    [440, 1090, 1],
    [650, 1160, 1],
  ],
  gadang: [
    [400, 676, 13],
    [690, 560, 13],
  ],
  palms: [
    [60, 400, 56, -7],
    [104, 500, 58, -8],
    [180, 612, 60, -9],
    [232, 710, 62, -8],
    [270, 820, 64, -9],
    [310, 930, 66, -10],
    [352, 1030, 66, -8],
    [404, 1120, 68, -9],
    [640, 1330, 80, -10],
    [690, 1370, 84, 8],
    [720, 1300, 80, -8],
  ],
  rocks: [
    [405, 1190, 36, 20],
    [438, 1222, 46, 26],
    [560, 1376, 48, 26],
    [604, 1404, 62, 34],
    [652, 1420, 40, 20],
    [210, 712, 24, 13],
  ],
  trees: 300,
  auto: 24,
  keep: [
    [250, 430, 200, 130],
    [540, 610, 120, 110],
    [540, 520, 70, 130],
    [510, 950, 190, 90],
    [500, 840, 150, 120],
    [580, 1270, 190, 90],
    [690, 680, 115, 66],
    [300, 785, 72, 42],
    [400, 650, 60, 50],
    [330, 640, 160, 30],
    [570, 780, 50, 70],
    [550, 1080, 50, 80],
  ],
};
export const mapWide = () => mapScene(wideMap);
export const mapTall = () => mapScene(tallMap);
