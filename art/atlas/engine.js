/* global document */
// Cartoon gouache engine for the atlas. Runs in a browser canvas.
// Every form is a silhouette plus sorted tone dabs, lit from the upper left.
export const LX = -0.6,
  LY = -0.8;
let S = 1;
export const reseed = (s) => {
  S = s >>> 0;
};
export const rnd = (a = 1, b) => {
  S = (S + 0x6d2b79f5) >>> 0;
  let t = S;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return b === undefined ? r * a : a + r * (b - a);
};
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  enc = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
function lab(h) {
  const n = parseInt(h.slice(1), 16),
    [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => lin(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function css([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return (
    '#' +
    [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ]
      .map((v) =>
        Math.round(255 * enc(clamp(v)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
export const mix = (a, b, t) => {
  const p = lab(a),
    q = lab(b);
  return css(p.map((v, i) => lerp(v, q[i], t)));
};
/** Colour ramp dark→light as a 0..1 lookup. */
export function ramp(...cs) {
  const N = 96,
    ls = cs.map(lab),
    lut = [];
  for (let i = 0; i <= N; i++) {
    const f = (i / N) * (ls.length - 1),
      k = Math.min(ls.length - 2, Math.floor(f));
    lut.push(css(ls[k].map((v, j) => lerp(v, ls[k + 1][j], f - k))));
  }
  return (t) => lut[Math.round(clamp(t) * N)];
}
export const tint = (r, c, t) => ramp(...[0, 0.25, 0.5, 0.75, 1].map((k) => mix(r(k), c, t)));
const hash = (x, y) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export function noise(x, y = 0) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j,
    a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v);
  return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b);
}
export const fbm = (x, y = 0) =>
  noise(x, y) * 0.55 +
  noise(x * 2.1 + 7, y * 2.1 + 3) * 0.3 +
  noise(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
export function curve(pts) {
  return (x) => {
    if (x <= pts[0][0]) return pts[0][1];
    const n = pts.length;
    if (x >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 1;
    while (pts[i][0] < x) i++;
    const at = (k) => pts[clamp(k, 0, n - 1)],
      [p0, p1, p2, p3] = [at(i - 2), at(i - 1), at(i), at(i + 1)],
      t = (x - p1[0]) / (p2[0] - p1[0]),
      d = p2[0] - p1[0],
      m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0] || 1)) * d,
      m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0] || 1)) * d;
    return (
      (2 * t ** 3 - 3 * t * t + 1) * p1[1] +
      (t ** 3 - 2 * t * t + t) * m1 +
      (-2 * t ** 3 + 3 * t * t) * p2[1] +
      (t ** 3 - t * t) * m2
    );
  };
}
export function canvas(w, h, s) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * s);
  c.height = Math.round(h * s);
  const g = c.getContext('2d');
  g.scale(s, s);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  return { c, g, w, h, s };
}
export function layer(p, fn, post) {
  const q = canvas(p.w, p.h, p.s);
  fn(q.g, q);
  if (post) {
    post(q.g, q);
  }
  p.g.save();
  p.g.setTransform(1, 0, 0, 1, 0, 0);
  p.g.drawImage(q.c, 0, 0);
  p.g.restore();
}
export function poly(g, pts, close = true) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  if (close) g.closePath();
}
export function blob(g, pts) {
  const n = pts.length,
    m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  g.beginPath();
  g.moveTo(...m(pts[n - 1], pts[0]));
  for (let i = 0; i < n; i++) g.quadraticCurveTo(...pts[i], ...m(pts[i], pts[(i + 1) % n]));
  g.closePath();
}
export function dab(g, x, y, l, w, a, c) {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, l, w, a, 0, 7);
  g.fill();
}
export function leaf(g, x, y, l, w, a, c) {
  const ca = Math.cos(a),
    sa = Math.sin(a),
    P = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(...P(-l * 0.5, 0));
  g.quadraticCurveTo(...P(0, -w), ...P(l * 0.5, 0));
  g.quadraticCurveTo(...P(0, w), ...P(-l * 0.5, 0));
  g.fill();
}

/** Rounded foliage mass: dark silhouette, then clumps from shade to light. */
export function canopy(
  g,
  cx,
  cy,
  rx,
  ry,
  r,
  { clump = 0.34, size, lo = 0.02, hi = 1, detail = 1, flat = 0 } = {},
) {
  const R = Math.min(rx, ry),
    cr = R * clump,
    ls = size || cr * 0.42,
    cl = [];
  const n = Math.round(9 + (rx / ry) * 5 + ((rx + ry) / cr) * 1.5);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + rnd(-0.12, 0.12),
      k = rnd(0.74, 0.95);
    let y = Math.sin(a) * ry * k;
    if (flat && y > 0) y *= 1 - flat;
    cl.push([Math.cos(a) * rx * k, y, cr * rnd(0.75, 1.1)]);
  }
  for (let i = 0; i < n * 1.5; i++) {
    const a = rnd(6.283),
      k = Math.sqrt(rnd()) * 0.75;
    let y = Math.sin(a) * ry * k;
    if (flat && y > 0) y *= 1 - flat;
    cl.push([Math.cos(a) * rx * k, y, cr * rnd(0.85, 1.25)]);
  }
  g.fillStyle = r(lo + 0.03);
  g.beginPath();
  g.ellipse(cx, cy - (flat ? ry * flat * 0.3 : 0), rx * 0.86, ry * (0.86 - flat * 0.3), 0, 0, 7);
  g.fill();
  const c2 = cl
    .map(([x, y, q]) => [
      x,
      y,
      q,
      clamp(0.5 + 0.5 * ((x / rx) * LX + (y / ry) * LY) * 1.05 + rnd(-0.1, 0.1)),
    ])
    .sort((a, b) => a[3] - b[3]);
  for (const [x, y, q, L] of c2) {
    dab(g, cx + x + q * 0.12, cy + y + q * 0.18, q * 0.98, q * 0.9, 0, r(lerp(lo, hi, L * 0.42)));
    const k = Math.round(24 * detail),
      ds = [];
    for (let i = 0; i < k; i++) {
      const a = rnd(6.283),
        d = Math.sqrt(rnd());
      const px = Math.cos(a) * d,
        py = Math.sin(a) * d;
      ds.push([px, py, clamp(0.17 + 0.44 * L + 0.4 * (px * LX + py * LY) + rnd(-0.09, 0.1))]);
    }
    ds.sort((a, b) => a[2] - b[2]);
    for (const [px, py, t] of ds)
      leaf(
        g,
        cx + x + px * q,
        cy + y + py * q * 0.92,
        ls * rnd(1.3, 2.2),
        ls * rnd(0.55, 0.85),
        Math.atan2(py, px) + rnd(-0.9, 0.9),
        r(lerp(lo, hi, t)),
      );
  }
}

/** A forested slope made of small round crowns, far to near. `fold` lights the spurs. */
export function forest(
  g,
  top,
  bottom,
  x0,
  x1,
  r,
  { s0 = 5, s1 = 10, fold = 70, lo = 0, hi = 1, depth = 1, seed = 1, contrast = 1 } = {},
) {
  let y = 1e9;
  for (let x = x0; x <= x1; x += 8) y = Math.min(y, top(x));
  g.fillStyle = r(lerp(lo, hi, 0.22));
  g.beginPath();
  g.moveTo(x0, bottom);
  for (let x = x0; x <= x1; x += 4) g.lineTo(x, top(x) + 2);
  g.lineTo(x1, bottom);
  g.fill();
  const h = (x, d) => fbm(x / fold + seed * 9.7, d / (fold * 2.6) + seed);
  for (; y < bottom;) {
    const s = lerp(s0, s1, smooth(0, 1, (y - (bottom - 140 * depth)) / (140 * depth)));
    for (let x = x0 - s; x < x1 + s; x += s * 1.25) {
      const px = x + rnd(-s, s) * 0.5,
        py = y + rnd(-s, s) * 0.35,
        t = top(px);
      if (py < t - s * 0.15) continue;
      const z = rnd(0.72, 1.3);
      const d = py - t;
      const L = clamp(
        0.5 +
          (h(px + fold * 0.13 + d * 0.35, d) - h(px - fold * 0.13 + d * 0.35, d)) * 2.2 * contrast +
          0.18 * smooth(40, 0, d) -
          0.12 * smooth(20, 140, d) +
          rnd(-0.08, 0.08),
      );
      dab(g, px + s * 0.1, py + s * 0.22, s * z * 0.95, s * z * 0.85, 0, r(lerp(lo, hi, L * 0.5)));
      dab(g, px, py, s * z * 0.82, s * z * 0.7, 0, r(lerp(lo, hi, L * 0.72 + 0.05)));
      for (let i = 0; i < 7; i++) {
        const a = rnd(6.283),
          d = Math.sqrt(rnd()) * s * z * 0.78,
          u = Math.cos(a),
          v = Math.sin(a);
        leaf(
          g,
          px + u * d,
          py + v * d * 0.85,
          s * rnd(0.55, 0.95),
          s * rnd(0.2, 0.34),
          a + rnd(-1, 1),
          r(
            lerp(
              lo,
              hi,
              clamp(L * 0.78 + 0.08 + (0.2 * (u * LX + v * LY) * d) / s + rnd(-0.05, 0.07)),
            ),
          ),
        );
      }
    }
    y += s * 0.72;
  }
}

/** Distant mountain with painted spurs that fades into mist. */
export function mountain(
  p,
  top,
  bottom,
  x0,
  x1,
  r,
  { fold = 60, seed = 1, mist = '#EAF1EC', fade = 0.75, contrast = 1, peak } = {},
) {
  layer(
    p,
    (g) => {
      g.beginPath();
      g.moveTo(x0, bottom);
      for (let x = x0; x <= x1; x += 3) g.lineTo(x, top(x) + (noise(x / 5, seed) - 0.5) * 1.6);
      g.lineTo(x1, bottom);
      g.closePath();
      g.fillStyle = r(0.45);
      g.fill();
      g.save();
      g.clip();
      for (let y = 0; y < bottom; y += 3.6)
        for (let x = x0; x < x1; x += 5.4) {
          const px = x + rnd(-4, 4),
            py = y + rnd(-3, 3),
            t = top(px),
            d = py - t;
          if (d < -4) continue;
          const side = peak ? Math.sign(px - peak) * Math.min(1, Math.abs(px - peak) / 60) : 0,
            q = px - side * d * 0.55,
            w = fold * (1 + d / 160);
          const H = (x) => fbm(x / w + seed * 5.3, d / 210 + seed);
          const L =
            0.52 + (H(q + w * 0.16) - H(q - w * 0.16)) * 2.1 * contrast - side * 0.13 * contrast;
          dab(
            g,
            px,
            py,
            rnd(4, 8.5),
            rnd(1.5, 2.6),
            1.1 * (side || 0.4) + rnd(-0.25, 0.25) + (side < 0 ? Math.PI * 0 : 0),
            r(clamp(L + rnd(-0.05, 0.05))),
          );
        }
      g.restore();
    },
    (g) => {
      g.globalCompositeOperation = 'source-atop';
      let m = 1e9;
      for (let x = x0; x <= x1; x += 6) m = Math.min(m, top(x));
      const k = g.createLinearGradient(0, m, 0, bottom);
      k.addColorStop(0, mist + '00');
      k.addColorStop(0.35, mist + '22');
      k.addColorStop(
        1,
        mist +
          Math.round(fade * 255)
            .toString(16)
            .padStart(2, '0'),
      );
      g.fillStyle = k;
      g.fillRect(0, 0, p.w, p.h);
    },
  );
}

export function cloud(
  p,
  cx,
  cy,
  w,
  h,
  { light = '#FFFDF4', mid = '#EAF0EE', dark = '#B9D3DF', a = 1, n = 15 } = {},
) {
  layer(
    p,
    (g) => {
      const cs = [];
      for (let i = 0; i < n; i++) {
        const u = (i / (n - 1)) * 2 - 1,
          e = Math.sqrt(1 - u * u * 0.92);
        cs.push([
          cx + u * w * 0.5 + rnd(-w, w) * 0.02,
          cy - e * h * rnd(0.25, 0.62),
          h * rnd(0.2, 0.36) * (0.55 + e * 0.6),
        ]);
      }
      for (let i = 0; i < n * 0.8; i++) {
        const u = rnd(-0.72, 0.72),
          e = Math.sqrt(1 - u * u);
        cs.push([
          cx + u * w * 0.5,
          cy - e * h * rnd(0, 0.42),
          h * rnd(0.2, 0.34) * (0.5 + e * 0.6),
        ]);
      }
      cs.sort((a, b) => a[1] - b[1]);
      const sh = (x, y, q) =>
        blob(
          g,
          Array.from({ length: 9 }, (_, i) => {
            const a = (i / 9) * 6.283,
              z = q * (1.02 + 0.1 * noise(x + i, y));
            return [x + Math.cos(a) * z, y + Math.sin(a) * z * 0.93];
          }),
        );
      const top = cy - h * 0.95;
      const bk = g.createLinearGradient(0, top, 0, cy + h * 0.1);
      bk.addColorStop(0, light);
      bk.addColorStop(0.5, mid);
      bk.addColorStop(1, dark);
      g.fillStyle = bk;
      for (const [x, y, q] of cs) {
        sh(x, y, q);
        g.fill();
      }
      for (const [x, y, q] of cs) {
        const k = g.createRadialGradient(
          x - q * 0.4,
          y - q * 0.5,
          q * 0.15,
          x - q * 0.12,
          y - q * 0.15,
          q * 0.98,
        );
        k.addColorStop(0, light);
        k.addColorStop(0.5, light + 'D0');
        k.addColorStop(1, light + '00');
        g.fillStyle = k;
        sh(x, y, q);
        g.fill();
      }
    },
    (g) => {
      g.globalCompositeOperation = 'destination-out';
      const k = g.createLinearGradient(0, cy - h * 0.3, 0, cy + h * 0.12);
      k.addColorStop(0, '#0000');
      k.addColorStop(1, '#000');
      g.fillStyle = k;
      g.fillRect(0, cy - h * 0.3, p.w, p.h);
      if (a < 1) {
        g.fillStyle = `rgba(0,0,0,${1 - a})`;
        g.fillRect(0, 0, p.w, p.h);
      }
    },
  );
}

export function mist(p, cx, cy, w, h, c = '#F6F5EA', a = 0.8, n = 26) {
  layer(
    p,
    (g) => {
      g.filter = `blur(${h * 0.28 * p.s}px)`;
      for (let i = 0; i < n; i++) {
        const u = rnd(-1, 1);
        dab(
          g,
          cx + u * w * 0.5,
          cy + rnd(-h, h) * 0.28,
          w * rnd(0.05, 0.14),
          h * rnd(0.16, 0.34) * (1 - u * u * 0.6),
          rnd(-0.06, 0.06),
          c,
        );
      }
      g.filter = 'none';
    },
    (g) => {
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = `rgba(0,0,0,${1 - a})`;
      g.fillRect(0, 0, p.w, p.h);
    },
  );
}

/** Water painted in horizontal strokes. tone(x,y) picks the ramp position. */
export function water(g, x0, x1, y0, y1, r, tone, { step = 3, len = [8, 46], clip } = {}) {
  g.save();
  if (clip) {
    clip(g);
    g.clip();
  }
  for (let y = y0; y < y1; y += 2) {
    g.fillStyle = r(clamp(tone((x0 + x1) / 3, y)));
    g.fillRect(x0, y, x1 - x0, 2.6);
  }
  for (let y = y0; y < y1; y += step) {
    const f = (y - y0) / (y1 - y0),
      l = lerp(len[0], len[1], f),
      h = lerp(1.6, 4.2, f);
    for (let x = x0 - l; x < x1 + l; x += l * 0.85) {
      const px = x + rnd(-l, l) * 0.6;
      dab(
        g,
        px,
        y + rnd(-1.5, 1.5),
        l * rnd(0.6, 1.1),
        h * rnd(0.7, 1.2),
        rnd(-0.02, 0.02),
        r(clamp(tone(px, y) + (fbm(px / l / 2.2, y / h / 3.4) - 0.5) * 0.34 + rnd(-0.035, 0.035))),
      );
    }
  }
  g.restore();
}
export function wavelets(g, x0, x1, y0, y1, n, c, { s = [3, 20], ok = () => true } = {}) {
  for (let i = 0; i < n; i++) {
    const f = Math.sqrt(rnd()),
      y = lerp(y0, y1, f),
      x = rnd(x0, x1),
      l = lerp(s[0], s[1], f) * rnd(0.6, 1.3);
    if (!ok(x, y)) continue;
    g.strokeStyle = c;
    g.globalAlpha = rnd(0.45, 0.95);
    g.lineWidth = lerp(0.8, 2.3, f);
    g.beginPath();
    g.moveTo(x - l, y);
    g.quadraticCurveTo(x - l * 0.4, y - l * 0.2, x, y);
    g.quadraticCurveTo(x + l * 0.45, y + l * 0.13, x + l, y - l * 0.04);
    g.stroke();
  }
  g.globalAlpha = 1;
}

export function rock(
  g,
  x,
  y,
  w,
  h,
  r = ramp('#33403F', '#56615D', '#8A8E82', '#BDB8A2', '#E3DAC0'),
) {
  const n = 9,
    pts = Array.from({ length: n }, (_, i) => {
      const a = Math.PI + (i / (n - 1)) * Math.PI;
      return [x + Math.cos(a) * w * 0.5 * rnd(0.86, 1.08), y + Math.sin(a) * h * rnd(0.82, 1.08)];
    });
  pts.push([x + w * 0.42, y + h * 0.12], [x - w * 0.42, y + h * 0.12]);
  g.save();
  blob(g, pts);
  g.fillStyle = r(0.3);
  g.fill();
  g.clip();
  const ds = [];
  for (let i = 0; i < 70; i++) {
    const u = rnd(-1, 1),
      v = rnd();
    ds.push([
      u,
      v,
      clamp(
        0.46 + 0.36 * (-u * 0.7 + (v - 0.45) * 1.3) + (noise(u * 2.4 + x, v * 3 + y) - 0.5) * 0.5,
      ),
    ]);
  }
  ds.sort((a, b) => a[2] - b[2]);
  for (const [u, v, t] of ds)
    dab(
      g,
      x + u * w * 0.5,
      y - v * h,
      w * rnd(0.07, 0.15),
      h * rnd(0.07, 0.14),
      -0.5 + u * 0.7,
      r(t),
    );
  g.strokeStyle = r(0.05);
  g.globalAlpha = 0.4;
  g.lineWidth = Math.max(0.8, w * 0.018);
  g.beginPath();
  g.moveTo(x + w * 0.08, y - h * 0.8);
  g.lineTo(x + w * 0.16, y - h * 0.45);
  g.lineTo(x + w * 0.07, y - h * 0.1);
  g.stroke();
  g.restore();
}

export function palm(
  g,
  x,
  y,
  h,
  lean,
  {
    f = 0.42,
    r = ramp('#123B33', '#1F5A46', '#3C8257', '#7DB061', '#CBD77C'),
    n = 15,
    trunk = ramp('#4A3026', '#7A5038', '#B07F55', '#DDB98A'),
    nuts = true,
  } = {},
) {
  const tx = x + lean,
    ty = y - h,
    cx = x + lean * 0.15,
    cy = y - h * 0.55,
    N = Math.round(h / 5),
    P = (t) => [
      (1 - t) ** 2 * x + 2 * t * (1 - t) * cx + t * t * tx,
      (1 - t) ** 2 * y + 2 * t * (1 - t) * cy + t * t * ty,
    ],
    w = (t) => h * lerp(0.036, 0.017, t) * (1 + 0.5 * smooth(0.12, 0, t));
  for (let i = 0; i < N; i++) {
    const a = P(i / N),
      b = P((i + 1.15) / N),
      q = w(i / N),
      nx = b[1] - a[1],
      ny = a[0] - b[0],
      d = Math.hypot(nx, ny);
    const X = (nx / d) * q,
      Y = (ny / d) * q;
    poly(g, [
      [a[0] + X * 1.08, a[1] + Y * 1.08],
      [a[0] - X * 1.08, a[1] - Y * 1.08],
      [b[0] - X * 0.94, b[1] - Y * 0.94],
      [b[0] + X * 0.94, b[1] + Y * 0.94],
    ]);
    g.fillStyle = trunk(0.42 + rnd(-0.08, 0.08));
    g.fill();
    g.lineWidth = q * 0.5;
    g.strokeStyle = trunk(0.86);
    g.beginPath();
    g.moveTo(a[0] + X * 0.62, a[1] + Y * 0.62);
    g.lineTo(b[0] + X * 0.6, b[1] + Y * 0.6);
    g.stroke();
    g.lineWidth = q * 0.6;
    g.strokeStyle = trunk(0.1);
    g.beginPath();
    g.moveTo(a[0] - X * 0.7, a[1] - Y * 0.7);
    g.lineTo(b[0] - X * 0.68, b[1] - Y * 0.68);
    g.stroke();
    g.lineWidth = Math.max(0.7, q * 0.2);
    g.globalAlpha = 0.6;
    g.beginPath();
    g.moveTo(a[0] + X, a[1] + Y);
    g.quadraticCurveTo(a[0], a[1] + q * 0.5, a[0] - X, a[1] - Y);
    g.stroke();
    g.globalAlpha = 1;
  }
  const L = h * f,
    fr = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    let a = lerp(-3.75, 0.6, u) + rnd(-0.12, 0.12);
    const c = Math.cos(a);
    if (Math.abs(c) < 0.42) a += (c < 0 ? -1 : 1) * 0.42;
    fr.push([a, rnd(0.82, 1.08), i % 2]);
  }
  fr.sort((a, b) => a[2] - b[2] || Math.sin(b[0]) - Math.sin(a[0]));
  const frond = ([a, k, front]) => {
    const l = L * k,
      ex = tx + Math.cos(a) * l,
      ey = ty + Math.sin(a) * l * 0.8 + l * 0.42 * (0.4 + Math.abs(Math.cos(a))),
      mx = tx + Math.cos(a) * l * 0.55,
      my = ty + Math.sin(a) * l * 0.95 - l * 0.12,
      Q = (t) => [
        (1 - t) ** 2 * tx + 2 * t * (1 - t) * mx + t * t * ex,
        (1 - t) ** 2 * ty + 2 * t * (1 - t) * my + t * t * ey,
      ];
    const M = 26;
    for (let i = 1; i <= M; i++) {
      const t = i / M,
        p = Q(t),
        q = Q(Math.min(1, t + 0.03)),
        an = t > 0.97 ? Math.atan2(ey - my, ex - mx) : Math.atan2(q[1] - p[1], q[0] - p[0]),
        ll = l * 0.36 * Math.sin(Math.PI * (t * 0.8 + 0.14)) * rnd(0.85, 1.1) + l * 0.03;
      for (const s of [1, -1]) {
        let d = an + s * lerp(1.15, 0.4, t);
        const down = Math.PI / 2;
        let df = ((((down - d + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
        d += df * 0.3;
        const up = -Math.sin(d - 0.0);
        const T = clamp(
          (front ? 0.52 : 0.24) +
            0.22 * (-Math.cos(a) * 0.5 + 0.5) +
            up * 0.18 +
            (s * Math.cos(a) > 0 ? -0.1 : 0.12) +
            rnd(-0.08, 0.08),
        );
        leaf(
          g,
          p[0] + Math.cos(d) * ll * 0.5,
          p[1] + Math.sin(d) * ll * 0.5,
          ll,
          Math.max(1, ll * 0.085 + l * 0.008),
          d,
          r(T),
        );
      }
    }
    g.strokeStyle = r(front ? 0.92 : 0.55);
    g.lineWidth = Math.max(0.8, l * 0.016);
    g.beginPath();
    g.moveTo(tx, ty);
    g.quadraticCurveTo(mx, my, ex, ey);
    g.stroke();
  };
  fr.filter((f) => !f[2]).forEach(frond);
  if (nuts)
    for (let i = 0; i < 4; i++) {
      const nx = tx + rnd(-1, 1) * L * 0.1,
        ny = ty + L * rnd(0.03, 0.1),
        q = L * 0.06;
      dab(g, nx, ny, q, q * 1.1, 0, '#6B4A2B');
      dab(g, nx - q * 0.3, ny - q * 0.3, q * 0.45, q * 0.45, 0, '#B98A4E');
    }
  fr.filter((f) => f[2]).forEach(frond);
}

export function flower(g, x, y, s, c = ['#B93E2B', '#E4573A', '#F58A5E', '#FFC15A']) {
  const a0 = rnd(6.283),
    sq = rnd(0.7, 1);
  for (let i = 0; i < 5; i++) {
    const a = a0 + i * 1.2566,
      px = x + Math.cos(a) * s * 0.52,
      py = y + Math.sin(a) * s * 0.52 * sq;
    const t = Math.cos(a) * LX + Math.sin(a) * LY;
    dab(g, px + s * 0.05, py + s * 0.07, s * 0.52, s * 0.4, a, c[0]);
    dab(g, px, py, s * 0.48, s * 0.36, a, t > 0 ? mix(c[1], c[2], 0.55) : c[1]);
    dab(
      g,
      px + Math.cos(a) * s * 0.12,
      py + Math.sin(a) * s * 0.12 - s * 0.04,
      s * 0.24,
      s * 0.13,
      a,
      c[2],
    );
  }
  dab(g, x, y, s * 0.16, s * 0.16, 0, c[0]);
  dab(g, x - s * 0.05, y - s * 0.07, s * 0.13, s * 0.13, 0, c[3]);
}
export function flowers(g, cx, cy, rx, ry, n, s, c) {
  const a = [];
  for (let i = 0; i < n * 6 && a.length < n; i++) {
    const t = rnd(6.283),
      k = Math.sqrt(rnd());
    const p = [cx + Math.cos(t) * k * rx, cy + Math.sin(t) * k * ry, s * rnd(0.75, 1.15)];
    if (a.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > s * 1.25)) a.push(p);
  }
  a.sort((p, q) => p[1] - q[1]).forEach((p) => flower(g, ...p, c));
}

/** Broad tropical leaf with a midrib. */
export function bigLeaf(g, x, y, l, a, r, { w = 0.3, bend = 0.35, t = 0.55 } = {}) {
  const N = 18,
    sp = [];
  let px = x,
    py = y,
    an = a;
  for (let i = 0; i <= N; i++) {
    sp.push([px, py, an]);
    an += (bend / N) * (Math.cos(a) >= 0 ? 1 : -1);
    px += (Math.cos(an) * l) / N;
    py += (Math.sin(an) * l) / N;
  }
  const W = (i) => l * w * 0.5 * Math.sin(Math.PI * Math.pow(i / N, 0.75)) ** 0.9,
    side = (s) =>
      sp.map(([x, y, a], i) => [
        x + Math.cos(a + s * 1.5708) * W(i),
        y + Math.sin(a + s * 1.5708) * W(i),
      ]),
    up = side(Math.cos(a) >= 0 ? -1 : 1),
    dn = side(Math.cos(a) >= 0 ? 1 : -1);
  g.save();
  poly(g, [...up, ...dn.slice().reverse()]);
  g.fillStyle = r(t - 0.24);
  g.fill();
  g.clip();
  poly(g, [...up, ...sp.slice().reverse()]);
  g.fillStyle = r(t + 0.14);
  g.fill();
  for (let i = 2; i < N; i++) {
    const [a0, b0] = [sp[i], up[Math.min(N, i + 2)]];
    g.strokeStyle = r(t + 0.32);
    g.globalAlpha = 0.75;
    g.lineWidth = l * 0.012;
    g.beginPath();
    g.moveTo(a0[0], a0[1]);
    g.lineTo(...b0);
    g.stroke();
    const d0 = dn[Math.min(N, i + 2)];
    g.strokeStyle = r(t - 0.06);
    g.beginPath();
    g.moveTo(a0[0], a0[1]);
    g.lineTo(...d0);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.restore();
  g.strokeStyle = r(Math.min(1, t + 0.42));
  g.lineWidth = l * 0.022;
  poly(g, sp, false);
  g.stroke();
}

export function grass(g, x, y, s, r, n = 7, t = 0.6) {
  for (let i = 0; i < n; i++) {
    const a = -1.57 + rnd(-0.75, 0.75),
      l = s * rnd(0.6, 1.1);
    g.strokeStyle = r(clamp(t + rnd(-0.25, 0.3)));
    g.lineWidth = s * 0.1;
    g.beginPath();
    g.moveTo(x + rnd(-s, s) * 0.2, y);
    g.quadraticCurveTo(
      x + Math.cos(a) * l * 0.3,
      y + Math.sin(a) * l * 0.7,
      x + Math.cos(a) * l,
      y + Math.sin(a) * l * 0.9,
    );
    g.stroke();
  }
}
/** Meadow or sand: short strokes that follow the ground. */
export function ground(
  g,
  clip,
  x0,
  x1,
  y0,
  y1,
  r,
  tone,
  { l = [8, 20], h = [2, 4], ang = () => 0, step = 4 } = {},
) {
  g.save();
  clip(g);
  g.clip();
  g.fillStyle = r(clamp(tone((x0 + x1) / 2, (y0 + y1) / 2)));
  g.fillRect(x0 - 40, y0 - 20, x1 - x0 + 80, y1 - y0 + 40);
  for (let y = y0; y < y1; y += step)
    for (let x = x0; x < x1; x += l[1] * 0.6) {
      const f = (y - y0) / (y1 - y0),
        px = x + rnd(-8, 8),
        py = y + rnd(-2, 2);
      dab(
        g,
        px,
        py,
        lerp(l[0], l[1], f) * rnd(0.6, 1.1),
        lerp(h[0], h[1], f),
        ang(px, py) + rnd(-0.12, 0.12),
        r(clamp(tone(px, py) + (fbm(px / 46, py / 16) - 0.5) * 0.42 + rnd(-0.05, 0.05))),
      );
    }
  g.restore();
}
export function grain(p, a = 0.05) {
  const c = p.c,
    g = p.g,
    n = 256,
    t = document.createElement('canvas');
  t.width = t.height = n;
  const q = t.getContext('2d'),
    d = q.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = rnd() < 0.5 ? 0 : 255;
    d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v;
    d.data[i * 4 + 3] = rnd() * 255 * a;
  }
  q.putImageData(d, 0, 0);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = g.createPattern(t, 'repeat');
  g.fillRect(0, 0, c.width, c.height);
  g.restore();
}
