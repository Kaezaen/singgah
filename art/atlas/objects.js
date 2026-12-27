// Buildings, boats and small props. Buildings are projected from simple 3D forms.
import { rnd, clamp, lerp, smooth, mix, ramp, poly, dab, canopy, noise, blob } from './engine.js';
/** Small perspective camera. x right, y up, z toward the viewer. */
export function cam(ox, oy, s, yaw, { pitch = 0.0, dist = 9 } = {}) {
  const c = Math.cos(yaw),
    n = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  return (x, y, z) => {
    const X = x * c - z * n,
      Z = x * n + z * c,
      Y = y * cp - Z * sp,
      Q = y * sp + Z * cp,
      k = dist / (dist - Q);
    return [ox + X * s * k, oy - Y * s * k];
  };
}
const quad = (g, P, a, b, c, d, f) => {
  poly(g, [P(...a), P(...b), P(...c), P(...d)]);
  g.fillStyle = f;
  g.fill();
};
const line = (g, P, a, b, w, c) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(...P(...a));
  g.lineTo(...P(...b));
  g.stroke();
};

export function rumahGadang(
  g,
  ox,
  oy,
  s,
  { yaw = -0.5, pitch = 0.05, porch = true, palace = false } = {},
) {
  const P = cam(ox, oy, s, yaw, { pitch, dist: 11 }),
    u = s / 60;
  const wood = ramp('#4B2A1E', '#7B4228', '#AE6438', '#D58C50', '#F0BD7C'),
    thatch = ramp('#2A2626', '#3F3835', '#5C514A', '#83736A', '#B3A08F');
  const HL = 2.35,
    HD = 0.78,
    F = 0.62,
    W = 1.5; // half length, half depth, floor, wall top
  const flare = (y) => 1 + (0.075 * (y - F)) / (W - F);
  // ground shadow
  g.save();
  g.globalAlpha = 0.34;
  blob(g, [
    P(-HL - 0.1, 0, HD + 0.1),
    P(HL + 0.3, 0, HD + 0.25),
    P(HL + 0.9, 0, -0.1),
    P(HL + 0.4, 0, -HD),
    P(-HL, 0, -HD),
  ]);
  g.fillStyle = '#14342E';
  g.fill();
  g.restore();
  // stilts
  quad(
    g,
    P,
    [-HL, 0.02, -HD * 0.6],
    [HL, 0.02, -HD * 0.6],
    [HL, F, -HD * 0.6],
    [-HL, F, -HD * 0.6],
    '#2B1D19',
  );
  for (const z of [-HD, 0, HD])
    for (let i = 0; i <= 8; i++) {
      const x = lerp(-HL, HL, i / 8);
      line(g, P, [x, 0, z], [x, F, z], (z > 0 ? 5.2 : 4) * u, wood(z > 0 ? 0.3 : 0.1));
      if (z > 0) line(g, P, [x - 0.018, 0, z], [x - 0.018, F, z], 1.6 * u, wood(0.72));
    }
  // left gable wall (lit) and front wall
  const L = (z, y) => [-HL * flare(y), y, z * flare(y)],
    FR = (x, y) => [x * flare(y), y, HD * flare(y)];
  poly(g, [P(...L(-HD, F)), P(...L(HD, F)), P(...L(HD, W)), P(...L(-HD, W))]);
  g.fillStyle = wood(0.74);
  g.fill();
  poly(g, [P(...FR(-HL, F)), P(...FR(HL, F)), P(...FR(HL, W)), P(...FR(-HL, W))]);
  g.fillStyle = wood(0.5);
  g.fill();
  const orn = ['#F2C25B', '#C8402C', '#2F6F57', '#F6E3B4'];
  const band = (fn, n, y0, y1, base) => {
    poly(g, [P(...fn(0, y0)), P(...fn(1, y0)), P(...fn(1, y1)), P(...fn(0, y1))]);
    g.fillStyle = base;
    g.fill();
    for (let i = 0; i < n; i++) {
      const p = P(...fn((i + 0.5) / n, (y0 + y1) / 2)),
        q = P(...fn((i + 0.95) / n, (y0 + y1) / 2)),
        w = Math.abs(q[0] - p[0]) * 0.75,
        h = Math.abs(P(...fn(0.5, y1))[1] - P(...fn(0.5, y0))[1]) * 0.3;
      g.fillStyle = orn[i % 4];
      g.beginPath();
      g.moveTo(p[0] - w, p[1]);
      g.lineTo(p[0], p[1] - h);
      g.lineTo(p[0] + w, p[1]);
      g.lineTo(p[0], p[1] + h);
      g.fill();
    }
  };
  const fx = (t, y) => FR(lerp(-HL, HL, t), y),
    lx = (t, y) => L(lerp(-HD, HD, t), y);
  // planks
  for (let i = 0; i < 56; i++) {
    const t = i / 56;
    const a = P(...fx(t, F)),
      b = P(...fx(t, W));
    g.strokeStyle = wood(rnd(0.34, 0.66));
    g.globalAlpha = 0.6;
    g.lineWidth = 2.2 * u;
    g.beginPath();
    g.moveTo(...a);
    g.lineTo(...b);
    g.stroke();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 16; i++) {
    const t = i / 16;
    g.strokeStyle = wood(rnd(0.64, 0.9));
    g.globalAlpha = 0.6;
    g.lineWidth = 2.2 * u;
    g.beginPath();
    g.moveTo(...P(...lx(t, F)));
    g.lineTo(...P(...lx(t, W)));
    g.stroke();
  }
  g.globalAlpha = 1;
  band(fx, 40, F + 0.02, F + 0.17, '#7A2F22');
  band(lx, 12, F + 0.02, F + 0.17, '#A5452F');
  band(fx, 46, W - 0.2, W - 0.07, '#2C5A4A');
  band(lx, 14, W - 0.2, W - 0.07, '#3E7A62');
  // posts and windows
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    line(g, (...a) => P(...a), fx(t, F - 0.02), fx(t, W), 4.4 * u, wood(0.2));
    const o = fx(t, F - 0.02),
      q = fx(t, W);
    line(g, P, [o[0] - 0.02, o[1], o[2]], [q[0] - 0.02, q[1], q[2]], 1.5 * u, wood(0.85));
  }
  for (let i = 0; i < 8; i++) {
    if (porch && (i === 3 || i === 4)) continue;
    const a = (i + 0.24) / 8,
      b = (i + 0.76) / 8,
      y0 = F + 0.26,
      y1 = W - 0.28,
      Q = (t, y) => P(...fx(t, y));
    poly(g, [
      Q(a - 0.012, y0 - 0.03),
      Q(b + 0.012, y0 - 0.03),
      Q(b + 0.012, y1 + 0.04),
      Q(a - 0.012, y1 + 0.04),
    ]);
    g.fillStyle = '#F3D48C';
    g.fill();
    poly(g, [Q(a, y0), Q(b, y0), Q(b, y1), Q(a, y1)]);
    g.fillStyle = '#2A1A17';
    g.fill();
    for (const [c, d, k] of [
      [a, a + 0.024, 0.8],
      [b - 0.024, b, 0.62],
    ]) {
      poly(g, [Q(c, y0), Q(d, y0), Q(d, y1), Q(c, y1)]);
      g.fillStyle = mix('#B7402B', '#E2744A', k - 0.2);
      g.fill();
    }
    poly(g, [Q(a + 0.024, y0), Q(b - 0.024, y0), Q(b - 0.024, y0 + 0.12), Q(a + 0.024, y0 + 0.12)]);
    g.fillStyle = '#7A2F22';
    g.fill();
  }
  {
    const Q = (t, y) => P(...lx(t, y));
    for (const [a, b] of [
      [0.2, 0.42],
      [0.58, 0.8],
    ]) {
      poly(g, [
        Q(a - 0.03, F + 0.23),
        Q(b + 0.03, F + 0.23),
        Q(b + 0.03, W - 0.25),
        Q(a - 0.03, W - 0.25),
      ]);
      g.fillStyle = '#FBE3A6';
      g.fill();
      poly(g, [Q(a, F + 0.26), Q(b, F + 0.26), Q(b, W - 0.28), Q(a, W - 0.28)]);
      g.fillStyle = '#37211B';
      g.fill();
    }
    for (const t of [0, 0.5, 1])
      line(g, P, lx(t, F), lx(t, W), 4.2 * u, wood(t === 1 ? 0.3 : 0.55));
  }
  line(g, P, fx(0, F), fx(1, F), 4 * u, wood(0.12));
  line(g, P, lx(0, F), lx(1, F), 4 * u, wood(0.45));

  // roofs: nested saddles, outer first
  const tier = (a, h0, hTip, ea, e, ew, pw) => {
    const ridge = (t) => {
      const q = Math.abs(t);
      return [t * a * (1 + 0.0 * q), h0 + (hTip - h0) * (0.32 * q * q + 0.68 * Math.pow(q, pw)), 0];
    };
    const eave = (t, z) => [t * ea, e + 0.16 * Math.pow(Math.abs(t), 3), z * ew];
    const S = (t, v, z = 1) => {
      const r = ridge(t),
        k = eave(t, z);
      const vv = v;
      return [
        lerp(r[0], k[0], Math.pow(vv, 0.72)),
        lerp(r[1], k[1], Math.pow(vv, 0.62)),
        lerp(0, k[2], Math.pow(vv, 1.15)),
      ];
    };
    const T = Array.from({ length: 61 }, (_, i) => i / 30 - 1);
    // back slope peeks past the gable on the left
    poly(g, [
      ...T.map((t) => P(...ridge(t))),
      ...T.slice()
        .reverse()
        .map((t) => P(...eave(t, -1))),
    ]);
    g.fillStyle = thatch(0.06);
    g.fill();
    // left gable: carved panel framed by the roof edge
    const V = Array.from({ length: 21 }, (_, i) => i / 20),
      gl = (z) => V.map((v) => P(...S(-1, v, z)));
    poly(g, [...gl(-1), ...gl(1).slice().reverse()]);
    g.fillStyle = '#8E3B28';
    g.fill();
    g.save();
    poly(g, [...gl(-1), ...gl(1).slice().reverse()]);
    g.clip();
    for (let i = 0; i < 9; i++) {
      const v = 0.34 + i * 0.075;
      const a1 = P(...S(-1, v, -1)),
        b1 = P(...S(-1, v, 1));
      g.lineWidth = 2.4 * u;
      g.strokeStyle = ['#F2C25B', '#C8402C', '#3E7A62'][i % 3];
      g.beginPath();
      g.moveTo(...a1);
      g.lineTo(...b1);
      g.stroke();
      for (let j = 1; j < 7; j++) {
        const k = j / 7;
        dab(
          g,
          lerp(a1[0], b1[0], k),
          lerp(a1[1], b1[1], k) + 2.6 * u,
          1.5 * u,
          1.5 * u,
          0,
          orn[(i + j) % 4],
        );
      }
    }
    g.restore();
    // front slope
    poly(g, [
      ...T.map((t) => P(...S(t, 0))),
      ...T.slice()
        .reverse()
        .map((t) => P(...S(t, 1))),
    ]);
    g.fillStyle = thatch(0.3);
    g.fill();
    g.save();
    poly(g, [
      ...T.map((t) => P(...S(t, 0))),
      ...T.slice()
        .reverse()
        .map((t) => P(...S(t, 1))),
    ]);
    g.clip();
    for (let i = 0; i < 520; i++) {
      const t = rnd(-1, 1),
        v0 = rnd(-0.05, 0.85),
        v1 = v0 + rnd(0.12, 0.34);
      const k = clamp(
        0.42 -
          0.26 * t * Math.abs(t) -
          (v0 - 0.35) * 0.34 +
          (noise(t * 9, v0 * 3 + a) - 0.5) * 0.45 +
          rnd(-0.1, 0.1),
      );
      g.strokeStyle = thatch(k);
      g.lineWidth = rnd(1.4, 3.4) * u;
      g.beginPath();
      for (let j = 0; j <= 4; j++) {
        const q = P(...S(t, clamp(lerp(v0, v1, j / 4), 0, 1)));
        if (j) g.lineTo(...q);
        else g.moveTo(...q);
      }
      g.stroke();
    }
    for (let c = 1; c < 5; c++) {
      g.strokeStyle = thatch(0.02);
      g.globalAlpha = 0.4;
      g.lineWidth = 1.3 * u;
      poly(
        g,
        T.map((t) => P(...S(t, c / 5 + 0.02))),
        false,
      );
      g.stroke();
    }
    g.globalAlpha = 1;
    g.restore();
    // edges
    poly(g, gl(-1), false);
    g.strokeStyle = thatch(0.25);
    g.lineWidth = 3.4 * u;
    g.stroke();
    poly(g, gl(1), false);
    g.strokeStyle = '#E9B863';
    g.lineWidth = 4 * u;
    g.stroke();
    g.strokeStyle = '#B7402B';
    g.lineWidth = 1.6 * u;
    g.stroke();
    poly(
      g,
      V.map((v) => P(...S(1, v, 1))),
      false,
    );
    g.strokeStyle = '#A5452F';
    g.lineWidth = 3 * u;
    g.stroke();
    poly(
      g,
      T.map((t) => P(...ridge(t))),
      false,
    );
    g.strokeStyle = thatch(0.12);
    g.lineWidth = 4.6 * u;
    g.stroke();
    poly(
      g,
      T.map((t) => {
        const q = P(...ridge(t));
        return [q[0] - 0.8 * u, q[1] - 1.1 * u];
      }),
      false,
    );
    g.strokeStyle = thatch(0.94);
    g.lineWidth = 1.7 * u;
    g.stroke();
    poly(
      g,
      T.map((t) => P(...S(t, 1))),
      false,
    );
    g.strokeStyle = '#7A2F22';
    g.lineWidth = 5 * u;
    g.stroke();
    poly(
      g,
      T.map((t) => {
        const q = P(...S(t, 1));
        return [q[0], q[1] - 1.4 * u];
      }),
      false,
    );
    g.strokeStyle = '#E9B863';
    g.lineWidth = 1.8 * u;
    g.stroke();
    // finials
    for (const t of [-1, 1]) {
      const a0 = P(...ridge(t * 0.965)),
        b0 = P(...ridge(t)),
        d = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]),
        nx = (b0[0] - a0[0]) / d,
        ny = (b0[1] - a0[1]) / d;
      const l = 17 * u,
        ex = b0[0] + nx * l * 0.6,
        ey = b0[1] + ny * l - l * 0.25;
      g.strokeStyle = thatch(0.1);
      g.lineWidth = 5 * u;
      g.beginPath();
      g.moveTo(...a0);
      g.lineTo(...b0);
      g.stroke();
      poly(g, [
        [b0[0] - 2.6 * u, b0[1]],
        [ex, ey],
        [b0[0] + 2.6 * u, b0[1] + 0.5 * u],
      ]);
      g.fillStyle = '#F7E6B8';
      g.fill();
      dab(g, b0[0], b0[1], 3.1 * u, 2.2 * u, 0, '#E9B863');
    }
  };
  // The palace carries eleven gonjong: five nested roofs with two points each, plus the porch.
  tier(2.78, 2.12, 3.62, 2.62, 1.42, 1.12, 3.4);
  if (palace) tier(2.26, 2.27, 3.76, 2.12, 1.67, 0.99, 3.4);
  tier(1.72, 2.42, palace ? 3.9 : 3.78, 1.62, 1.92, 0.86, 3.4);
  if (palace) {
    tier(1.22, 2.66, 3.94, 1.14, 2.16, 0.72, 3.2);
    const w = 0.86,
      d = 0.5,
      y0 = 2.02,
      y1 = 2.98;
    poly(g, [P(-w, y0, -d), P(-w, y0, d), P(-w, y1, d), P(-w, y1, -d)]);
    g.fillStyle = wood(0.74);
    g.fill();
    poly(g, [P(-w, y0, d), P(w, y0, d), P(w, y1, d), P(-w, y1, d)]);
    g.fillStyle = wood(0.5);
    g.fill();
    for (let i = 0; i < 9; i++) {
      const z = -d + (i * d) / 4;
      line(g, P, [-w, y0, z], [-w, y1, z], 2 * u, wood(i % 2 ? 0.9 : 0.5));
    }
    quad(
      g,
      P,
      [-w - 0.01, y0 + 0.46, -0.24],
      [-w - 0.01, y0 + 0.46, 0.24],
      [-w - 0.01, y1 - 0.12, 0.24],
      [-w - 0.01, y1 - 0.12, -0.24],
      '#FBE3A6',
    );
    quad(
      g,
      P,
      [-w - 0.02, y0 + 0.5, -0.17],
      [-w - 0.02, y0 + 0.5, 0.17],
      [-w - 0.02, y1 - 0.16, 0.17],
      [-w - 0.02, y1 - 0.16, -0.17],
      '#37211B',
    );
    quad(
      g,
      P,
      [-w, y0 + 0.3, d],
      [w, y0 + 0.3, d],
      [w, y0 + 0.42, d],
      [-w, y0 + 0.42, d],
      '#7A2F22',
    );
    for (let i = 0; i < 7; i++) {
      const a = -w + 0.06 + i * 0.245;
      quad(
        g,
        P,
        [a, y0 + 0.42, d],
        [a + 0.16, y0 + 0.42, d],
        [a + 0.16, y1 - 0.1, d],
        [a, y1 - 0.1, d],
        i % 2 ? '#C8402C' : '#F3D48C',
      );
    }
    tier(1.02, 3.3, 4.42, 0.98, 2.92, 0.66, 3.2);
  }
  // porch with its own gonjong facing the viewer
  if (porch) {
    const pw = 0.5,
      z0 = HD * 1.05,
      z1 = HD + 0.62;
    for (const x of [-pw, pw]) {
      line(g, P, [x, 0, z1], [x, F + 0.72, z1], 5 * u, wood(0.28));
      line(g, P, [x - 0.02, 0, z1], [x - 0.02, F + 0.72, z1], 1.7 * u, wood(0.85));
    }
    quad(
      g,
      P,
      [-0.22, F, z0],
      [0.22, F, z0],
      [0.22, W - 0.18, z0],
      [-0.22, W - 0.18, z0],
      '#2A1A17',
    );
    quad(
      g,
      P,
      [-0.22, F, z0],
      [-0.14, F, z0],
      [-0.14, W - 0.18, z0],
      [-0.22, W - 0.18, z0],
      '#D8623F',
    );
    quad(g, P, [0.14, F, z0], [0.22, F, z0], [0.22, W - 0.18, z0], [0.14, W - 0.18, z0], '#B7402B');
    quad(
      g,
      P,
      [-pw, F - 0.05, z1],
      [pw, F - 0.05, z1],
      [pw, F + 0.03, z1],
      [-pw, F + 0.03, z1],
      wood(0.62),
    );
    quad(
      g,
      P,
      [-pw, F + 0.03, z0],
      [pw, F + 0.03, z0],
      [pw, F + 0.03, z1],
      [-pw, F + 0.03, z1],
      wood(0.8),
    );
    for (let i = 0; i < 6; i++) {
      const y = F - 0.05 - i * 0.1,
        z = z1 + 0.02 + i * 0.13;
      quad(g, P, [-0.27, y - 0.1, z], [0.27, y - 0.1, z], [0.27, y, z], [-0.27, y, z], wood(0.42));
      quad(
        g,
        P,
        [-0.27, y, z - 0.13],
        [0.27, y, z - 0.13],
        [0.27, y, z],
        [-0.27, y, z],
        wood(0.88),
      );
    }
    for (const x of [-0.29, 0.29])
      line(g, P, [x, F + 0.3, z1], [x, 0.12, z1 + 0.72], 3 * u, wood(0.3));
    const e = F + 0.68,
      tip = 2.62,
      G = (t, v) => [
        lerp(0, t * 0.74, Math.pow(v, 1.5)),
        lerp(tip, e, Math.pow(v, 0.62)),
        z1 + 0.1 + 0.22 * (1 - v),
      ],
      V = Array.from({ length: 17 }, (_, i) => i / 16);
    for (const t of [1, -1]) {
      const q = [
        ...V.map((v) => P(...G(t, v))),
        ...V.slice()
          .reverse()
          .map((v) => P(lerp(0, t * 0.7, v), lerp(1.95, e + 0.06, Math.pow(v, 0.8)), z0 - 0.1)),
      ];
      poly(g, q);
      g.fillStyle = thatch(t < 0 ? 0.5 : 0.12);
      g.fill();
    }
    const pan = [
      ...V.map((v) => P(...G(-1, v))),
      ...V.slice()
        .reverse()
        .map((v) => P(...G(1, v))),
    ];
    poly(g, pan);
    g.fillStyle = '#A23A28';
    g.fill();
    g.save();
    poly(g, pan);
    g.clip();
    for (let i = 0; i < 8; i++) {
      const y = e + 0.06 + i * 0.13;
      g.strokeStyle = ['#F2C25B', '#3E7A62', '#E4744A'][i % 3];
      g.lineWidth = 2.2 * u;
      g.beginPath();
      g.moveTo(...P(-0.8, y, z1 + 0.12));
      g.lineTo(...P(0.8, y, z1 + 0.12));
      g.stroke();
      for (let j = -5; j <= 5; j++) {
        const p = P(j * 0.12, y + 0.065, z1 + 0.12);
        dab(g, p[0], p[1], 1.7 * u, 1.7 * u, 0, orn[(i + j + 8) % 4]);
      }
    }
    g.restore();
    for (const t of [1, -1]) {
      poly(
        g,
        V.map((v) => P(...G(t, v))),
        false,
      );
      g.strokeStyle = '#3A322F';
      g.lineWidth = 6 * u;
      g.stroke();
      g.strokeStyle = '#E9B863';
      g.lineWidth = 2.3 * u;
      g.stroke();
    }
    const q = P(0, tip, z1 + 0.32);
    poly(g, [
      [q[0] - 2.4 * u, q[1] + 2 * u],
      [q[0], q[1] - 15 * u],
      [q[0] + 2.4 * u, q[1] + 2 * u],
    ]);
    g.fillStyle = '#F7E6B8';
    g.fill();
  }
}

export function jamGadang(g, ox, oy, s, { yaw = 0.62 } = {}) {
  const P = cam(ox, oy, s, yaw, { pitch: 0.07, dist: 55 }),
    u = s / 60;
  const lit = ramp('#D9C49B', '#EFDFBC', '#FBF2DA', '#FFFDF3'),
    sh = ramp('#7F98A2', '#A6B9BC', '#C9D2CB', '#E4E3D2');
  g.save();
  g.globalAlpha = 0.3;
  blob(g, [P(-1, 0, 1), P(1.2, 0, 1.2), P(2.6, 0, -0.2), P(2.3, 0, -1), P(0, 0, -1)]);
  g.fillStyle = '#1F4A44';
  g.fill();
  g.restore();
  const faces = [
    [(t, y, w) => [t, y, w], 0],
    [(t, y, w) => [w, y, -t], 1],
  ];
  // front-left face is z=+w (lit), right face is x=+w (shade)
  const box = (w, y0, y1, a = 0.6, b = 0.45, w1 = w) => {
    poly(g, [P(-w, y0, w), P(w, y0, w), P(w1, y1, w1), P(-w1, y1, w1)]);
    g.fillStyle = lit(a);
    g.fill();
    poly(g, [P(w, y0, w), P(w, y0, -w), P(w1, y1, -w1), P(w1, y1, w1)]);
    g.fillStyle = sh(b);
    g.fill();
    const tex = (f, r, c) => {
      for (let i = 0; i < 34; i++) {
        const t = rnd(-0.92, 0.92),
          y = rnd(y0 + 0.03, y1 - 0.03),
          p = P(...f(t, y));
        g.globalAlpha = 0.4;
        dab(
          g,
          p[0],
          p[1],
          rnd(2, 6) * u,
          rnd(1, 2) * u,
          rnd(-0.1, 0.1),
          r(clamp(c + rnd(-0.35, 0.3))),
        );
        g.globalAlpha = 1;
      }
    };
    tex((t, y) => [t * w * 0.95, y, w], lit, a);
    tex((t, y) => [w, y, t * w * 0.95], sh, b);
  };
  const top = (w, y, c = '#FFFDF3') => {
    if (y > 1) return;
    poly(g, [P(-w, y, w), P(w, y, w), P(w, y, -w), P(-w, y, -w)]);
    g.fillStyle = c;
    g.fill();
  };
  const ledge = (w, y, h) => {
    for (const [f, k] of faces) {
      poly(g, [
        P(...f(-w + 0.08, y, w - 0.08)),
        P(...f(w - 0.08, y, w - 0.08)),
        P(...f(w - 0.08, y - 0.1, w - 0.08)),
        P(...f(-w + 0.08, y - 0.1, w - 0.08)),
      ]);
      g.fillStyle = k ? '#5F7F8D' : '#CDB489';
      g.globalAlpha = 0.55;
      g.fill();
      g.globalAlpha = 1;
    }
    box(w, y, y + h, 0.95, 0.72);
    line(g, P, [-w, y, w], [w, y, w], 1.5 * u, '#C2A877');
    line(g, P, [w, y, w], [w, y, -w], 1.5 * u, '#6F8A95');
    top(w, y + h);
  };

  const arch = (f, w, cx, y0, hw, h, c, fr) => {
    const pts = (k) => {
      const q = [[cx - hw - k, y0]];
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI - (i / 10) * Math.PI;
        q.push([cx + Math.cos(a) * (hw + k), y0 + h - hw + Math.sin(a) * (hw + k)]);
      }
      q.push([cx + hw + k, y0]);
      return q.map(([t, y]) => P(...f(t, y, w)));
    };
    poly(g, pts(0.05));
    g.fillStyle = fr;
    g.fill();
    poly(g, pts(0));
    g.fillStyle = c;
    g.fill();
  };
  const win = (f, w, cx, y0, hw, h, k) => {
    const R = (a, b, c, d, col) => {
      poly(g, [
        P(...f(cx + a, y0 + b, w)),
        P(...f(cx + c, y0 + b, w)),
        P(...f(cx + c, y0 + d, w)),
        P(...f(cx + a, y0 + d, w)),
      ]);
      g.fillStyle = col;
      g.fill();
    };
    R(-hw - 0.05, -0.05, hw + 0.05, h + 0.05, k ? '#EDEBDC' : '#FFFFFA');
    R(-hw, 0, hw, h, k ? '#3C5B69' : '#4D7280');
    R(-hw, h * 0.45, hw, h * 0.52, k ? '#DADFD6' : '#F6F0DC');
    R(-hw, h * 0.62, -hw * 0.1, h * 0.96, k ? '#6E919B' : '#9CC4CC');
    R(-hw, -0.09, hw, -0.04, k ? '#8FA3A6' : '#CDB88B');
  };
  const w = 0.74,
    TOP = 1.32 + 3 * 1.07 + 1.18 + 0.19;
  // roof: crossed saddles with four gonjong
  const th = ramp('#2B2524', '#443A36', '#695A50', '#9A8571'),
    b = w + 0.26,
    e = TOP,
    h0 = e + 0.6,
    tip = e + 1.9,
    A = b + 0.18,
    V = Array.from({ length: 19 }, (_, i) => i / 18);
  const arm = (dir) => {
    const M = (a, yy, c) =>
      dir === 0 ? [c, yy, a] : dir === 1 ? [a, yy, -c] : dir === 2 ? [-c, yy, -a] : [-a, yy, c];
    const ridge = (t) =>
        M(A * t * (1 - 0.02 * t), h0 + (tip - h0) * (0.18 * t * t + 0.82 * Math.pow(t, 3)), 0),
      val = (t, k) => M(b * t, lerp(h0 - 0.05, e + 0.02, Math.pow(t, 0.8)), k * b * t);
    for (const k of dir === 0 || dir === 3 ? [1, -1] : [-1, 1]) {
      const q = [
        ...V.map((t) => P(...ridge(t))),
        ...V.slice()
          .reverse()
          .map((t) => P(...val(t, k))),
      ];
      poly(g, q);
      const face = dir === 0 ? (k < 0 ? 0.55 : 0.2) : dir === 1 ? (k < 0 ? 0.12 : 0.34) : 0.12;
      g.fillStyle = th(face);
      g.fill();
      g.save();
      poly(g, q);
      g.clip();
      for (let i = 0; i < 70; i++) {
        const t = rnd(0.05, 1),
          p0 = P(...ridge(t)),
          p1 = P(...val(t, k)),
          v = rnd(0, 0.7);
        g.strokeStyle = th(clamp(face + rnd(-0.2, 0.28)));
        g.lineWidth = rnd(1.2, 2.8) * u;
        g.beginPath();
        g.moveTo(lerp(p0[0], p1[0], v), lerp(p0[1], p1[1], v));
        g.lineTo(lerp(p0[0], p1[0], v + 0.3), lerp(p0[1], p1[1], v + 0.3));
        g.stroke();
      }
      g.restore();
    }
    // gable
    const G = (t, k) =>
      M(
        lerp(A * 0.98, b + 0.02, Math.pow(t, 0.6)),
        lerp(tip, e + 0.02, Math.pow(t, 0.52)),
        k * b * Math.pow(t, 1.65),
      );
    const pan = [
      ...V.map((t) => P(...G(t, -1))),
      ...V.slice()
        .reverse()
        .map((t) => P(...G(t, 1))),
    ];
    if (dir < 2) {
      poly(g, pan);
      g.fillStyle = dir ? '#8A3324' : '#C24A30';
      g.fill();
      g.save();
      poly(g, pan);
      g.clip();
      for (let i = 0; i < 9; i++) {
        const yy = e + 0.1 + i * 0.13;
        for (let j = -7; j <= 7; j++) {
          const p = P(...M(b + 0.06 + i * 0.01, yy, j * 0.13 + (i % 2) * 0.065));
          dab(
            g,
            p[0],
            p[1],
            2.3 * u,
            2.3 * u,
            0,
            [dir ? '#C9973F' : '#F6C95F', dir ? '#2F6F57' : '#3E8468', dir ? '#D9C49B' : '#FBE9BF'][
              (i + j + 9) % 3
            ],
          );
        }
      }
      g.restore();
      for (const k of [-1, 1]) {
        poly(
          g,
          V.map((t) => P(...G(t, k))),
          false,
        );
        g.strokeStyle = th(0.05);
        g.lineWidth = 6.5 * u;
        g.stroke();
        g.strokeStyle = dir ? '#C9973F' : '#F2C25B';
        g.lineWidth = 2 * u;
        g.stroke();
      }
      line(
        g,
        P,
        M(b + 0.03, e + 0.03, -b),
        M(b + 0.03, e + 0.03, b),
        5 * u,
        dir ? '#5E251B' : '#8E3B28',
      );
      line(
        g,
        P,
        M(b + 0.03, e + 0.07, -b),
        M(b + 0.03, e + 0.07, b),
        1.8 * u,
        dir ? '#C9973F' : '#F2C25B',
      );
    }
    poly(
      g,
      V.map((t) => P(...ridge(t))),
      false,
    );
    g.strokeStyle = th(0.02);
    g.lineWidth = 5 * u;
    g.stroke();
    poly(
      g,
      V.map((t) => {
        const q = P(...ridge(t));
        return [q[0] - u, q[1] - u];
      }),
      false,
    );
    g.strokeStyle = th(0.9);
    g.lineWidth = 1.6 * u;
    g.stroke();
    const q = P(...ridge(1)),
      q0 = P(...ridge(0.94)),
      nx = q[0] - q0[0],
      ny = q[1] - q0[1],
      d = Math.hypot(nx, ny);
    poly(g, [
      [q[0] - 2.6 * u, q[1] + 2 * u],
      [q[0] + (nx / d) * 9 * u, q[1] + (ny / d) * 19 * u],
      [q[0] + 2.6 * u, q[1] + 2 * u],
    ]);
    g.fillStyle = '#F7E6B8';
    g.fill();
    dab(g, q[0], q[1] + u, 3 * u, 2.4 * u, 0, '#E9B863');
  };
  [2, 3].forEach(arm);
  // steps and base
  box(1.28, 0, 0.12, 0.55, 0.35);
  top(1.28, 0.12, '#F6EBCF');
  box(1.12, 0.12, 0.24, 0.6, 0.38);
  top(1.12, 0.24, '#FBF3DC');
  box(0.96, 0.24, 1.2, 0.62, 0.45);
  ledge(1.03, 1.2, 0.12);
  for (const [f, k] of faces) {
    for (const c of [-0.6, 0.6])
      arch(f, 0.965, c, 0.3, 0.13, 0.58, k ? '#3C5B69' : '#557984', k ? '#E4E3D2' : '#FFFDF3');
    arch(f, 0.965, 0, 0.24, 0.2, 0.8, k ? '#4A2C22' : '#7B4228', k ? '#E4E3D2' : '#FFFDF3');
  }
  // balustrade
  for (const [f] of faces)
    for (let i = -6; i <= 6; i++)
      line(g, P, f(i * 0.155, 1.32, 0.99), f(i * 0.155, 1.5, 0.99), 2.3 * u, '#FBF2DA');
  for (const [f, k] of faces)
    line(g, P, f(-0.98, 1.5, 0.99), f(0.98, 1.5, 0.99), 3 * u, k ? '#C9D2CB' : '#FFFDF3');
  let y = 1.32;
  for (let i = 0; i < 3; i++) {
    box(w, y, y + 0.98, 0.62, 0.42);
    for (const [f, k] of faces)
      for (const c of [-0.32, 0.32]) win(f, w + 0.005, c, y + 0.28, 0.13, 0.5, k);
    for (const [f, k] of faces)
      for (const t of [-w + 0.05, w - 0.05])
        line(g, P, f(t, y, w + 0.01), f(t, y + 0.98, w + 0.01), 4 * u, k ? sh(0.72) : lit(0.95));
    y += 0.98;
    ledge(w + 0.08, y, 0.09);
    y += 0.09;
  }
  // clock room
  box(w + 0.03, y, y + 1.18, 0.7, 0.46);
  for (const [f, k] of faces) {
    const W = w + 0.04,
      cy = y + 0.6,
      E = (r, z = 0) =>
        Array.from({ length: 40 }, (_, i) =>
          P(...f(Math.cos((i / 40) * 6.283) * r, cy + Math.sin((i / 40) * 6.283) * r, W + z)),
        );
    poly(g, E(0.56));
    g.fillStyle = k ? '#8A6A3C' : '#D9A648';
    g.fill();
    poly(g, E(0.51));
    g.fillStyle = '#28494B';
    g.fill();
    poly(g, E(0.45));
    g.fillStyle = k ? '#E6E4D2' : '#FFFEF6';
    g.fill();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283,
        q = i % 3 ? 0.36 : 0.33;
      line(
        g,
        P,
        f(Math.cos(a) * q, cy + Math.sin(a) * q, W),
        f(Math.cos(a) * 0.42, cy + Math.sin(a) * 0.42, W),
        (i % 3 ? 1.5 : 2.6) * u,
        '#233B3C',
      );
    }
    line(g, P, f(0, cy, W), f(-0.17, cy + 0.17, W), 3.1 * u, '#1D3233');
    line(g, P, f(0, cy, W), f(0.2, cy + 0.27, W), 2.3 * u, '#1D3233');
    const c = P(...f(0, cy, W));
    dab(g, c[0], c[1], 2.6 * u, 2.6 * u, 0, '#C8402C');
    for (const t of [-w + 0.05, w - 0.05])
      line(g, P, f(t, y, W), f(t, y + 1.18, W), 4 * u, k ? sh(0.72) : lit(0.95));
  }
  y += 1.18;
  ledge(w + 0.12, y, 0.1);
  y += 0.1;
  ledge(w + 0.2, y, 0.09);
  poly(g, [
    P(0, h0 + 0.12, 0),
    P(b - 0.55, e + 0.02, b),
    P(b, e + 0.02, b),
    P(b, e + 0.02, b - 0.55),
  ]);
  g.fillStyle = th(0.1);
  g.fill();
  [1, 0].forEach(arm);
}

/** Wooden fishing boat seen three-quarter from the side, bow to the right. */
export function fishingBoat(g, x, y, s, { flip = 1 } = {}) {
  g.save();
  g.translate(x, y);
  g.scale(s * flip, s);
  const w = ramp('#3E241B', '#7B4228', '#B4683A', '#E29A58', '#FBCB86');
  g.save();
  g.globalAlpha = 0.5;
  for (let i = 0; i < 13; i++)
    dab(
      g,
      rnd(-6, 6),
      8 + i * 2.4,
      72 - i * 4.4 + rnd(-8, 8),
      1.6,
      0,
      mix('#1C5578', '#7B4228', i < 4 ? 0.45 : 0.12),
    );
  g.restore();
  // hull
  const hull = () => {
    g.beginPath();
    g.moveTo(-86, -22);
    g.quadraticCurveTo(-78, 8, -50, 11);
    g.lineTo(48, 11);
    g.quadraticCurveTo(86, 6, 108, -42);
    g.quadraticCurveTo(70, -16, 20, -13);
    g.quadraticCurveTo(-40, -10, -86, -22);
    g.closePath();
  };
  g.beginPath();
  g.moveTo(-86, -22);
  g.quadraticCurveTo(-30, -26, 20, -20);
  g.quadraticCurveTo(72, -20, 108, -42);
  g.quadraticCurveTo(70, -10, 20, -8);
  g.quadraticCurveTo(-40, -6, -86, -22);
  g.fillStyle = w(0.12);
  g.fill();
  // far side details then canopy
  g.strokeStyle = w(0.25);
  g.lineWidth = 3.4;
  for (const px of [-52, -16, 20]) {
    g.beginPath();
    g.moveTo(px, -16);
    g.lineTo(px, -52);
    g.stroke();
  }
  g.strokeStyle = w(0.3);
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(38, -14);
  g.lineTo(38, -104);
  g.stroke();
  g.strokeStyle = w(0.85);
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(36.8, -14);
  g.lineTo(36.8, -103);
  g.stroke();
  g.strokeStyle = '#5C4334';
  g.lineWidth = 1.1;
  for (const [a, b] of [
    [104, -40],
    [-84, -22],
  ]) {
    g.beginPath();
    g.moveTo(38, -100);
    g.lineTo(a, b);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(39, -103);
  g.quadraticCurveTo(50, -110, 60, -102);
  g.quadraticCurveTo(68, -97, 76, -101);
  g.lineTo(75, -88);
  g.quadraticCurveTo(66, -84, 58, -89);
  g.quadraticCurveTo(48, -94, 39, -88);
  g.fillStyle = '#E4573A';
  g.fill();
  g.beginPath();
  g.moveTo(39, -95);
  g.quadraticCurveTo(48, -101, 58, -95.5);
  g.quadraticCurveTo(66, -90, 75.5, -94.5);
  g.lineTo(75, -88);
  g.quadraticCurveTo(66, -84, 58, -89);
  g.quadraticCurveTo(48, -94, 39, -88);
  g.fillStyle = '#FFF6DF';
  g.fill();
  g.beginPath();
  g.moveTo(-64, -50);
  g.quadraticCurveTo(-18, -72, 30, -52);
  g.lineTo(27, -44);
  g.quadraticCurveTo(-18, -60, -61, -42);
  g.closePath();
  g.fillStyle = '#C98A3E';
  g.fill();
  g.beginPath();
  g.moveTo(-64, -50);
  g.quadraticCurveTo(-18, -74, 30, -52);
  g.quadraticCurveTo(-18, -64, -64, -50);
  g.fillStyle = '#FFD98C';
  g.fill();
  g.strokeStyle = '#9A6330';
  g.lineWidth = 1;
  for (let i = 0; i < 9; i++) {
    const a = -58 + i * 10;
    g.beginPath();
    g.moveTo(a, -51 - Math.sin(((i + 0.7) / 9) * 3.1) * 9);
    g.lineTo(a + 1, -45 - Math.sin(((i + 0.7) / 9) * 3.1) * 7);
    g.stroke();
  }
  // person
  dab(g, -4, -25, 8, 12, 0, '#2E7C8F');
  dab(g, -6.5, -28, 4, 8, 0, '#5AAEBB');
  dab(g, -4, -40, 5, 5.4, 0, '#B97A4E');
  g.beginPath();
  g.moveTo(-14, -42);
  g.quadraticCurveTo(-4, -56, 6, -42);
  g.closePath();
  g.fillStyle = '#F2D28B';
  g.fill();
  hull();
  g.fillStyle = w(0.45);
  g.fill();
  g.save();
  hull();
  g.clip();
  for (let i = 0; i < 120; i++) {
    const px = rnd(-86, 108),
      v = rnd();
    const top = lerp(-13, -40, smooth(20, 108, px));
    dab(
      g,
      px,
      lerp(top, 11, v),
      rnd(7, 18),
      rnd(1.2, 2.4),
      -0.02 - 0.45 * smooth(50, 108, px),
      w(clamp(0.7 - v * 0.6 - (px / 108) * 0.1 + rnd(-0.1, 0.1))),
    );
  }
  const strip = (o, c, l) => {
    g.strokeStyle = c;
    g.lineWidth = l;
    g.beginPath();
    g.moveTo(-90, -19 + o);
    g.quadraticCurveTo(-40, -6 + o, 20, -9 + o);
    g.quadraticCurveTo(72, -13 + o, 112, -40 + o);
    g.stroke();
  };
  strip(4, '#FFF1CF', 4.4);
  strip(8.5, '#2E8294', 4.2);
  strip(12.5, '#E4573A', 3);
  g.restore();
  g.strokeStyle = w(0.98);
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(-86, -22);
  g.quadraticCurveTo(-40, -10, 20, -13);
  g.quadraticCurveTo(70, -16, 108, -42);
  g.stroke();
  g.strokeStyle = w(0.2);
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(104, -38);
  g.quadraticCurveTo(110, -48, 109, -58);
  g.stroke();
  dab(g, 109, -59, 3, 3, 0, '#F2C25B');
  g.strokeStyle = '#F7F3E4';
  g.lineWidth = 2.4;
  g.globalAlpha = 0.9;
  g.beginPath();
  g.moveTo(-64, 12);
  g.quadraticCurveTo(-20, 9, 8, 12);
  g.quadraticCurveTo(38, 15, 72, 9);
  g.stroke();
  g.globalAlpha = 1;
  g.restore();
}

export function canoe(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const w = ramp('#3E241B', '#7B4228', '#B4683A', '#E29A58', '#FBCB86');
  g.globalAlpha = 0.42;
  for (let i = 0; i < 14; i++)
    dab(
      g,
      rnd(-3, 3),
      9 + i * 2.6,
      66 - i * 4.2 + rnd(-6, 6),
      1.6,
      0,
      i < 5 ? '#4A3A35' : '#1F5A74',
    );
  g.globalAlpha = 1;
  g.beginPath();
  g.moveTo(-82, -15);
  g.quadraticCurveTo(0, -1, 82, -17);
  g.quadraticCurveTo(0, -14, -82, -15);
  g.fillStyle = w(0.08);
  g.fill();
  // paddler
  g.strokeStyle = '#7B4228';
  g.lineWidth = 2.8;
  g.beginPath();
  g.moveTo(-16, -50);
  g.lineTo(26, 10);
  g.stroke();
  dab(g, 28, 13, 7, 3.2, 0.95, '#B4683A');
  g.beginPath();
  g.moveTo(-13, -6);
  g.quadraticCurveTo(-15, -36, -2, -38);
  g.quadraticCurveTo(12, -36, 13, -6);
  g.fillStyle = '#D9502F';
  g.fill();
  g.beginPath();
  g.moveTo(-12, -8);
  g.quadraticCurveTo(-13, -34, -3, -36);
  g.quadraticCurveTo(-4, -22, -5, -8);
  g.fillStyle = '#F58A5E';
  g.fill();
  g.strokeStyle = '#D9502F';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(7, -31);
  g.quadraticCurveTo(14, -24, 9, -15);
  g.stroke();
  dab(g, 9, -14, 3, 3, 0, '#C08558');
  g.strokeStyle = '#F58A5E';
  g.beginPath();
  g.moveTo(-8, -32);
  g.quadraticCurveTo(-15, -36, -13, -44);
  g.stroke();
  dab(g, -13, -45, 3, 3, 0, '#C08558');
  dab(g, 0, -43, 6.4, 7, 0, '#C08558');
  g.beginPath();
  g.moveTo(-19, -45);
  g.quadraticCurveTo(-6, -55, 0, -64);
  g.quadraticCurveTo(6, -55, 19, -45);
  g.quadraticCurveTo(0, -40, -19, -45);
  g.fillStyle = '#E3B261';
  g.fill();
  g.beginPath();
  g.moveTo(-19, -45);
  g.quadraticCurveTo(-6, -55, 0, -64);
  g.quadraticCurveTo(0, -52, -3, -43);
  g.fillStyle = '#FFE3A1';
  g.fill();
  const hull = () => {
    g.beginPath();
    g.moveTo(-88, -20);
    g.quadraticCurveTo(-60, 9, -26, 10);
    g.lineTo(28, 10);
    g.quadraticCurveTo(62, 8, 88, -22);
    g.quadraticCurveTo(0, 0, -88, -20);
    g.closePath();
  };
  hull();
  g.fillStyle = w(0.45);
  g.fill();
  g.save();
  hull();
  g.clip();
  for (let i = 0; i < 70; i++) {
    const px = rnd(-86, 86),
      v = rnd();
    dab(
      g,
      px,
      lerp(-8 - Math.abs(px) * 0.12, 10, v),
      rnd(8, 18),
      rnd(1.1, 2.2),
      px * 0.004 * -1,
      w(clamp(0.78 - v * 0.65 + rnd(-0.1, 0.1))),
    );
  }
  g.restore();
  g.strokeStyle = w(1);
  g.lineWidth = 2.3;
  g.beginPath();
  g.moveTo(-88, -20);
  g.quadraticCurveTo(0, 0, 88, -22);
  g.stroke();
  g.strokeStyle = '#F4F6EC';
  g.globalAlpha = 0.85;
  g.lineWidth = 2;
  for (const [a, b, c] of [
    [-60, 46, 12],
    [-92, -66, 8],
    [64, 104, 7],
  ]) {
    g.beginPath();
    g.moveTo(a, c);
    g.quadraticCurveTo((a + b) / 2, c + 3, b, c);
    g.stroke();
  }
  g.restore();
}

export function lamp(g, x, y, h) {
  g.strokeStyle = '#1D3A36';
  g.lineWidth = h * 0.035;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y - h);
  g.stroke();
  g.strokeStyle = '#5C8478';
  g.lineWidth = h * 0.012;
  g.beginPath();
  g.moveTo(x - h * 0.012, y);
  g.lineTo(x - h * 0.012, y - h);
  g.stroke();
  poly(g, [
    [x - h * 0.05, y],
    [x + h * 0.05, y],
    [x + h * 0.03, y - h * 0.07],
    [x - h * 0.03, y - h * 0.07],
  ]);
  g.fillStyle = '#1D3A36';
  g.fill();
  poly(g, [
    [x - h * 0.045, y - h],
    [x + h * 0.045, y - h],
    [x + h * 0.07, y - h * 1.13],
    [x - h * 0.07, y - h * 1.13],
  ]);
  g.fillStyle = '#FFE9B0';
  g.fill();
  g.strokeStyle = '#1D3A36';
  g.lineWidth = h * 0.016;
  g.stroke();
  poly(g, [
    [x - h * 0.09, y - h * 1.13],
    [x + h * 0.09, y - h * 1.13],
    [x, y - h * 1.21],
  ]);
  g.fillStyle = '#1D3A36';
  g.fill();
}
export function tree(g, x, y, h, w, r, { trunk = ramp('#3A2822', '#6B4633', '#A87650') } = {}) {
  const b = h * 0.036;
  g.save();
  for (const [dx, ty, k] of [
    [0, -h * 0.62, 1],
    [-w * 0.26, -h * 0.6, 0.55],
    [w * 0.26, -h * 0.63, 0.55],
  ]) {
    poly(g, [
      [x - b * k * 1.4, y],
      [x + b * k * 1.4, y],
      [x + dx + b * 0.4 * k, y + ty],
      [x + dx - b * 0.4 * k, y + ty],
    ]);
    g.fillStyle = trunk(0.4);
    g.fill();
    g.strokeStyle = trunk(0.95);
    g.lineWidth = b * 0.45 * k;
    g.beginPath();
    g.moveTo(x - b * k * 0.8, y);
    g.lineTo(x + dx - b * 0.2 * k, y + ty);
    g.stroke();
  }
  g.restore();
  canopy(g, x + w * 0.2, y - h * 0.6, w * 0.34, h * 0.24, r, { clump: 0.42, hi: 0.8 });
  canopy(g, x - w * 0.24, y - h * 0.6, w * 0.34, h * 0.25, r, { clump: 0.42 });
  canopy(g, x + w * 0.02, y - h * 0.78, w * 0.38, h * 0.27, r, { clump: 0.42 });
}
export function bird(g, x, y, s, c = '#2F5560') {
  g.strokeStyle = c;
  g.lineWidth = s * 0.16;
  g.beginPath();
  g.moveTo(x - s, y - s * 0.25);
  g.quadraticCurveTo(x - s * 0.45, y - s * 0.55, x, y);
  g.quadraticCurveTo(x + s * 0.5, y - s * 0.62, x + s * 1.05, y - s * 0.42);
  g.stroke();
}

/** Barrel wave with a surfer. */
export function surf(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  for (let i = 0; i < 16; i++)
    dab(
      g,
      rnd(-120, 120),
      18 + rnd(0, 16),
      rnd(18, 46),
      rnd(1.5, 3.2),
      0,
      mix('#2B7FA3', '#CFEDE6', rnd()),
    );
  const body = () => {
    g.beginPath();
    g.moveTo(-128, 22);
    g.bezierCurveTo(-112, -4, -104, -60, -46, -84);
    g.bezierCurveTo(-4, -100, 42, -88, 62, -52);
    g.bezierCurveTo(44, -66, 16, -66, 0, -48);
    g.bezierCurveTo(-18, -28, -6, 4, 40, 10);
    g.bezierCurveTo(74, 14, 104, 14, 132, 22);
    g.bezierCurveTo(60, 34, -60, 34, -128, 22);
    g.closePath();
  };
  body();
  const k = g.createLinearGradient(-60, -90, 30, 30);
  k.addColorStop(0, '#2F8FB0');
  k.addColorStop(0.45, '#1F6A8E');
  k.addColorStop(0.8, '#3FA6B8');
  k.addColorStop(1, '#A9DDD6');
  g.fillStyle = k;
  g.fill();
  g.save();
  body();
  g.clip();
  for (let i = 0; i < 30; i++) {
    const t = i / 30;
    g.strokeStyle = mix('#9FDAD6', '#1C5F83', rnd());
    g.globalAlpha = 0.6;
    g.lineWidth = rnd(1.2, 3);
    g.beginPath();
    g.moveTo(-124 + t * 70, 24);
    g.bezierCurveTo(-108 + t * 74, -10, -98 + t * 80, -56 + t * 26, -44 + t * 62, -80 + t * 22);
    g.stroke();
  }
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = '#D9F2EC';
    g.globalAlpha = 0.55;
    g.lineWidth = rnd(1, 2.2);
    const o = i * 3.4;
    g.beginPath();
    g.moveTo(-14 - o * 0.7, -34 + o * 0.5);
    g.bezierCurveTo(-22 - o * 0.6, -10 + o * 0.3, 10 - o * 0.4, 14 + o * 0.2, 60, 16 + o * 0.2);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.restore();
  // lip foam
  const lip = (t) => {
    return t < 0.5
      ? (() => {
          t = t * 2;
          const b = 1 - t;
          const q = (p0, p1, p2, p3) =>
            b * b * b * p0 + 3 * b * b * t * p1 + 3 * b * t * t * p2 + t * t * t * p3;
          return [q(-118, -104, -100, -46), q(4, -20, -62, -84)];
        })()
      : (() => {
          t = t * 2 - 1;
          const b = 1 - t;
          const q = (p0, p1, p2, p3) =>
            b * b * b * p0 + 3 * b * b * t * p1 + 3 * b * t * t * p2 + t * t * t * p3;
          return [q(-46, -4, 42, 62), q(-84, -100, -88, -52)];
        })();
  };
  for (let i = 0; i < 150; i++) {
    const t = 0.12 + rnd() * 0.88,
      [a, b] = lip(t);
    dab(
      g,
      a + rnd(-6, 6) * (0.4 + t),
      b + rnd(-7, 5) * (0.4 + t),
      rnd(2.4, 7) * (0.45 + t * 0.8),
      rnd(2, 5.4) * (0.45 + t * 0.8),
      0,
      rnd() < 0.78 ? '#FFFEF8' : '#CDEBE6',
    );
  }
  for (let i = 0; i < 34; i++) {
    const t = 0.45 + rnd() * 0.55,
      [a, b] = lip(t);
    dab(g, a + rnd(-14, 20), b - rnd(4, 24), rnd(0.8, 2.4), rnd(0.8, 2.4), 0, '#FFFEF8');
  }
  for (let i = 0; i < 60; i++)
    dab(
      g,
      rnd(-130, 136),
      20 + rnd(-3, 8),
      rnd(4, 13),
      rnd(1.6, 4.2),
      0,
      rnd() < 0.75 ? '#FFFEF8' : '#CDEBE6',
    );
  // surfer
  g.save();
  g.translate(26, 2);
  g.rotate(-0.16);
  dab(g, 2, 6, 40, 5, 0, '#C98A3E');
  dab(g, 2, 4.6, 40, 4.2, 0, '#FFE7B0');
  dab(g, 2, 4.4, 30, 1.1, 0, '#E4573A');
  g.lineCap = 'round';
  g.strokeStyle = '#A9694A';
  g.lineWidth = 6.4;
  g.beginPath();
  g.moveTo(-14, 2);
  g.lineTo(-8, -12);
  g.lineTo(2, -19);
  g.stroke();
  g.beginPath();
  g.moveTo(18, 2);
  g.lineTo(16, -11);
  g.lineTo(4, -19);
  g.stroke();
  g.strokeStyle = '#1D3A46';
  g.lineWidth = 8.4;
  g.beginPath();
  g.moveTo(-6, -14);
  g.lineTo(3, -20);
  g.lineTo(13, -14);
  g.stroke();
  g.strokeStyle = '#D9502F';
  g.lineWidth = 11.5;
  g.beginPath();
  g.moveTo(3, -22);
  g.lineTo(9, -37);
  g.stroke();
  g.strokeStyle = '#F58A5E';
  g.lineWidth = 4.6;
  g.beginPath();
  g.moveTo(0.5, -23);
  g.lineTo(6, -37);
  g.stroke();
  g.strokeStyle = '#B97A4E';
  g.lineWidth = 4.8;
  g.beginPath();
  g.moveTo(5, -38);
  g.quadraticCurveTo(-10, -40, -20, -32);
  g.stroke();
  g.beginPath();
  g.moveTo(12, -37);
  g.quadraticCurveTo(24, -34, 32, -40);
  g.stroke();
  dab(g, 14, -49, 6.6, 7.2, 0, '#B97A4E');
  dab(g, 12, -53, 7, 5, -0.3, '#2A1F1C');
  g.restore();
  g.restore();
}
export function hut(g, x, y, s, roof = ['#D9683F', '#F0905C', '#A9452B']) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  dab(g, 3, 1, 17, 3, 0, '#1B4A3A55');
  poly(g, [
    [-13, 0],
    [3, 0],
    [3, -9],
    [-13, -9],
  ]);
  g.fillStyle = '#FBF0D2';
  g.fill();
  poly(g, [
    [3, 0],
    [13, -1.5],
    [13, -10],
    [3, -9],
  ]);
  g.fillStyle = '#D9C49B';
  g.fill();
  poly(g, [
    [3, -9],
    [8, -17],
    [13, -10],
  ]);
  g.fillStyle = '#E8D5AC';
  g.fill();
  poly(g, [
    [-16, -7.6],
    [3.6, -7.6],
    [8.6, -18.5],
    [-10, -18.5],
  ]);
  g.fillStyle = roof[0];
  g.fill();
  poly(g, [
    [-16, -7.6],
    [-10, -18.5],
    [8.6, -18.5],
    [7.9, -17],
    [-9.2, -17],
    [-13.6, -7.6],
  ]);
  g.fillStyle = roof[1];
  g.fill();
  poly(g, [
    [8.6, -18.5],
    [15.4, -8.6],
    [13.4, -8.2],
    [8.2, -16],
  ]);
  g.fillStyle = roof[2];
  g.fill();
  g.fillStyle = '#4D7280';
  g.fillRect(-10, -6, 3.6, 3.8);
  g.fillStyle = '#7B4228';
  g.fillRect(-3.4, -6.4, 3.6, 6.4);
  g.restore();
}
export function umbrella(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  dab(g, 9, 1, 20, 3.4, 0, '#6B4A2B44');
  g.strokeStyle = '#8B5E42';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-3, -30);
  g.stroke();
  for (let i = 0; i < 6; i++) {
    const a = -22 + i * 7.4,
      b = a + 7.4;
    g.beginPath();
    g.moveTo(-3, -44);
    g.quadraticCurveTo(a * 0.8, -40, a - 1, -26);
    g.lineTo(b - 1, -26);
    g.quadraticCurveTo(b * 0.8, -40, -3, -44);
    g.fillStyle = i % 2 ? '#FFF6DF' : i < 3 ? '#F0785A' : '#D9502F';
    g.fill();
  }
  dab(g, -3, -44.5, 2, 2, 0, '#F2C25B');
  g.restore();
}
