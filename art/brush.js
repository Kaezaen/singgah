/* global document */
// A small dry-gouache engine for the static Singgah paintings. Runs in a browser canvas.
// Scenes work in design units. `scale` maps one unit to device pixels.

export const ink = {
  paper: '#FAF8F1',
  ivory: '#F4EFE0',
  mist: '#E2F0F5',
  powder: '#C3DAE4',
  haze: '#9CC0CF',
  ridge: '#739FB0',
  ocean: '#4C92B8',
  deep: '#2C6C92',
  abyss: '#1F5273',
  shallow: '#8FC1C2',
  sage: '#85AC91',
  moss: '#5C8C72',
  forest: '#28614D',
  pine: '#1C4A3D',
  shade: '#143831',
  glint: '#B4CBA4',
  sand: '#EBDCBF',
  wet: '#CDB594',
  wood: '#8C5F45',
  umber: '#54392F',
  char: '#3A3532',
  terracotta: '#C67959',
};

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const encode = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

function lab(r, g, b) {
  [r, g, b] = [r, g, b].map((v) => linear(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

const cache = new Map();
/** Accepts a palette hex or an OKLab triple. */
export function tone(color) {
  if (typeof color !== 'string') return color;
  if (!cache.has(color)) {
    const n = parseInt(color.slice(1), 16);
    cache.set(color, lab(n >> 16, (n >> 8) & 255, n & 255));
  }
  return cache.get(color);
}

export function css(color, alpha = 1) {
  const [L, a, b] = tone(color);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const out = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => Math.round(255 * encode(Math.min(1, Math.max(0, v)))));
  return `rgba(${out[0]},${out[1]},${out[2]},${alpha})`;
}

export function mix(a, b, t) {
  const p = tone(a);
  const q = tone(b);
  const k = Math.min(1, Math.max(0, t));
  return [0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * k);
}

/** Interpolates a list of [position, color] stops. */
export function ramp(stops, t) {
  if (t <= stops[0][0]) return tone(stops[0][1]);
  for (let i = 1; i < stops.length; i++) {
    const [end, color] = stops[i];
    const [start, from] = stops[i - 1];
    if (t <= end) return mix(from, color, (t - start) / (end - start));
  }
  return tone(stops.at(-1)[1]);
}

export const lift = (color, amount) => {
  const [L, a, b] = tone(color);
  return [Math.min(1, Math.max(0, L + amount)), a, b];
};

export const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Smooth interpolation through [x, y] points, without overshoot at the ends. */
export function curve(points) {
  return (x) => {
    if (x <= points[0][0]) return points[0][1];
    if (x >= points.at(-1)[0]) return points.at(-1)[1];
    let i = 1;
    while (points[i][0] < x) i++;
    const at = (k) => points[Math.min(points.length - 1, Math.max(0, k))];
    const [p0, p1, p2, p3] = [at(i - 2), at(i - 1), at(i), at(i + 1)];
    const t = (x - p1[0]) / (p2[0] - p1[0]);
    const m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0] || 1)) * (p2[0] - p1[0]);
    const m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0] || 1)) * (p2[0] - p1[0]);
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * p1[1] +
      (t3 - 2 * t2 + t) * m1 +
      (-2 * t3 + 3 * t2) * p2[1] +
      (t3 - t2) * m2
    );
  };
}

/** `left` crops the sheet, so one set of coordinates can serve a narrower composition. */
export function createPainter({ width, height, scale, seed, left = 0 }) {
  let state = seed >>> 0;
  const rnd = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const between = (a, b) => a + (b - a) * rnd();
  const spread = (v) => (rnd() + rnd() - 1) * v;

  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const noise = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = smooth(0, 1, x - xi);
    const v = smooth(0, 1, y - yi);
    const top = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u;
    const low = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u;
    return top * (1 - v) + low * v;
  };
  const fbm = (x, y, octaves = 4) => {
    let sum = 0;
    let size = 0.5;
    for (let i = 0; i < octaves; i++) {
      sum += noise(x, y) * size;
      x = x * 2.03 + 17.1;
      y = y * 2.03 + 9.7;
      size /= 2;
    }
    return sum / (1 - 2 ** -octaves);
  };

  function sheet() {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round((width - left) * scale);
    canvas.height = Math.round(height * scale);
    const g = canvas.getContext('2d', { willReadFrequently: true });
    g.scale(scale, scale);
    g.translate(-left, 0);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    return g;
  }
  const page = sheet();

  /** One loaded-brush mark made of separate bristle lines with dry gaps. */
  function stroke(g, x, y, angle, length, size, color, options = {}) {
    const { alpha = 0.85, dry = 0.3, bend = 0, vary = 0.025, bristle = 1.5 } = options;
    const count = Math.max(1, Math.round(size / bristle));
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (let i = 0; i < count; i++) {
      const o = count === 1 ? 0 : (i / (count - 1) - 0.5) * size;
      const round = 1 - Math.abs(o / (size / 2 || 1)) ** 2 * 0.35;
      let from = -0.5 * length * round * (1 - rnd() * 0.15);
      const to = 0.5 * length * round * (1 - rnd() * dry);
      g.strokeStyle = css(lift(color, spread(vary)), alpha * (0.72 + 0.28 * rnd()));
      g.lineWidth = (size / count) * between(0.95, 1.6);
      const point = (d) => {
        const c = o + bend * ((d / length) ** 2 * 4 - 1) * length * 0.25;
        return [x + cos * d - sin * c, y + sin * d + cos * c];
      };
      const breaks = rnd() < dry ? 2 : 1;
      for (let part = 0; part < breaks; part++) {
        const stop = breaks === 2 && part === 0 ? from + (to - from) * between(0.35, 0.7) : to;
        const [ax, ay] = point(from);
        const [mx, my] = point((from + stop) / 2);
        const [bx, by] = point(stop);
        g.beginPath();
        g.moveTo(ax, ay);
        g.quadraticCurveTo(2 * mx - (ax + bx) / 2, 2 * my - (ay + by) / 2, bx, by);
        g.stroke();
        from = stop + length * between(0.04, 0.12);
        if (from >= to) break;
      }
    }
  }

  /** Covers a box with jittered marks. `color` may return null to leave a gap. */
  function field(g, [x0, y0, x1, y1], options) {
    const { step, length, size, color, angle, jitter = 0.18, ordered = false } = options;
    const [sx, sy] = Array.isArray(step) ? step : [step, step];
    const spots = [];
    for (let y = y0; y <= y1; y += sy)
      for (let x = x0; x <= x1; x += sx) spots.push([x + spread(sx), y + spread(sy)]);
    if (!ordered)
      for (let i = spots.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [spots[i], spots[j]] = [spots[j], spots[i]];
      }
    for (const [x, y] of spots) {
      const paint = color(x, y);
      if (!paint) continue;
      stroke(
        g,
        x,
        y,
        (typeof angle === 'function' ? angle(x, y) : (angle ?? 0)) + spread(jitter),
        length * between(0.6, 1.3),
        size * between(0.6, 1.25),
        paint,
        options,
      );
    }
  }

  /** Paints on a separate sheet inside `outline`, then lays it over the page. */
  function layer(outline, base, paint, alpha = 1) {
    const g = sheet();
    g.fillStyle = css(base);
    g.beginPath();
    outline(g);
    g.fill();
    g.globalCompositeOperation = 'source-atop';
    paint(g);
    page.save();
    page.setTransform(1, 0, 0, 1, 0, 0);
    page.globalAlpha = alpha;
    page.drawImage(g.canvas, 0, 0);
    page.restore();
    g.canvas.width = 0;
  }

  /** A rounded mass of leaves, dark at the lower right and sunlit at the upper left. */
  function foliage(g, cx, cy, rx, ry, colors, options = {}) {
    const { leaf = 5, density = 1, sun = [-0.62, -0.78] } = options;
    const [dark, body, light, spark] = colors;
    const bumps = 9;
    const phase = rnd() * 6.28;
    const edge = (a) =>
      0.86 + 0.13 * Math.sin(a * 3 + phase) + 0.08 * Math.sin(a * bumps * 0.6 + phase * 2);
    g.fillStyle = css(dark);
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const r = edge(a) * (0.94 + 0.1 * rnd());
      g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r);
    }
    g.fill();
    const total = Math.round((density * 5.2 * rx * ry) / leaf ** 1.65);
    const marks = [];
    for (let i = 0; i < total; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * edge(a) * 1.02;
      const nx = Math.cos(a) * r;
      const ny = Math.sin(a) * r;
      const clump = fbm(cx * 0.3 + nx * 2.6, cy * 0.3 + ny * 2.6, 2) - 0.5;
      marks.push([nx, ny, nx * sun[0] + ny * sun[1] + clump * 1.5 + spread(0.24)]);
    }
    marks.sort((p, q) => p[2] - q[2]);
    for (const [nx, ny, light0] of marks) {
      const t = light0 * 0.5 + 0.45;
      const paint = ramp(
        [
          [0.06, dark],
          [0.42, body],
          [0.74, light],
          [1.12, spark],
        ],
        t,
      );
      const turn = Math.atan2(ny * 0.8 + 0.25, nx) + spread(0.9);
      const l = leaf * between(0.65, 1.35);
      g.fillStyle = css(lift(paint, spread(0.03)), 0.92);
      g.beginPath();
      g.ellipse(cx + nx * rx, cy + ny * ry, l * 0.62, l * 0.3, turn, 0, 6.29);
      g.fill();
    }
  }

  /** Overlapping crowns below a ridge line, small and hazy at the top, larger below. */
  function forest(g, top, bottom, [x0, x1], options) {
    const { from, to, near, far, leaf = [2, 4], squash = 0.72, density = 1 } = options;
    const rows = options.rows ?? 5;
    for (let row = 0; row < rows; row++) {
      const t = rows === 1 ? 1 : row / (rows - 1);
      const r = from + (to - from) * t;
      const tones = far.map((c, i) => mix(c, near[i], t));
      let x = x0 - r + rnd() * r;
      while (x < x1 + r) {
        const start = top(x);
        const y = start + (bottom(x) - start) * (t * 0.94) + r * squash * 0.55 + spread(r * 0.3);
        const s = r * between(0.72, 1.3);
        foliage(g, x, y, s, s * squash * between(0.85, 1.25), tones, {
          leaf: leaf[0] + (leaf[1] - leaf[0]) * t,
          density,
        });
        x += r * between(0.95, 1.5);
      }
    }
  }

  /** A soft ridge whose spurs catch light on the left and shade on the right. */
  function ridge(line, base, options) {
    const { light, body, dark, foot, rough = 3, spur = 60, size = 7, x0 = 0, x1 = width } = options;
    const top = (x) => line(x) + (fbm(x / (spur * 0.5), 4.2, 4) - 0.5) * rough * 2;
    layer(
      (g) => {
        g.moveTo(x0 - 4, base + 2);
        for (let x = x0 - 4; x <= x1 + 4; x += 1.5) g.lineTo(x, top(x));
        g.lineTo(x1 + 4, base + 2);
      },
      body,
      (g) => {
        const slope = (x) => (line(x + 7) - line(x - 7)) / 14;
        const shade = (x, y) => {
          const depth = y - line(x);
          const lean = depth * (0.55 * Math.sign(slope(x)) * Math.min(1, Math.abs(slope(x)) * 3));
          const u = (x - lean) / spur + fbm(x / spur, y / spur, 2) * 0.7;
          const v = depth / (spur * 2.6);
          const lit = fbm(u + 0.09, v, 3) - fbm(u - 0.09, v, 3);
          return lit * 4.6 - slope(x) * 0.5;
        };
        field(g, [x0, Math.max(0, base - 190), x1, base], {
          step: [size * 0.85, size * 0.72],
          length: size * 3.1,
          size,
          dry: 0.35,
          jitter: 0.24,
          color(x, y) {
            const depth = y - top(x);
            if (depth < -size) return null;
            const s = shade(x, y);
            const paint = s > 0 ? mix(body, light, s * 1.9) : mix(body, dark, -s * 1.9);
            return foot ? mix(paint, foot, smooth(0.35, 1.02, depth / (base - line(x)))) : paint;
          },
          angle: (x, y) => {
            const s = slope(x);
            const steep = Math.atan2(1, 0.9 * Math.sign(s || 1)) * 0.9;
            const along = Math.atan(s);
            const k = smooth(0, 26, y - line(x));
            return along + (steep - along) * k * Math.min(1, Math.abs(s) * 2.2 + 0.25);
          },
        });
      },
    );
    return top;
  }

  /** A coconut palm with arching ribs and separate hanging leaflets. */
  function palm(g, x, y, tall, lean, options = {}) {
    const { reach = tall * 0.44, trunk = tall * 0.034, tones, fronds = 12 } = options;
    const [dark, body, light, spark] = tones ?? [ink.shade, ink.forest, ink.moss, ink.glint];
    const topX = x + lean;
    const topY = y - tall;
    const at = (t) => {
      const cx = x - lean * 0.18;
      const cy = y - tall * 0.55;
      return [
        (1 - t) ** 2 * x + 2 * t * (1 - t) * cx + t * t * topX,
        (1 - t) ** 2 * y + 2 * t * (1 - t) * cy + t * t * topY,
      ];
    };
    const steps = Math.round(tall / 1.2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [px, py] = at(t);
      const w = trunk * (1.2 - 0.55 * t) * (1 + 0.5 * smooth(0.08, 0, t));
      const ring = i % 4 === 0 ? -0.07 : 0;
      for (const [o, c] of [
        [0.3, ink.umber],
        [0.02, '#86634E'],
        [-0.3, '#C3A98A'],
      ]) {
        g.fillStyle = css(lift(c, spread(0.05) + ring), 0.92);
        g.beginPath();
        g.ellipse(px + o * w, py, w * 0.34, 1.1, 0.12, 0, 6.29);
        g.fill();
      }
    }
    const arms = [];
    for (let i = 0; i < fronds; i++) {
      const a = -Math.PI * 1.2 + ((i + 0.5) / fronds) * Math.PI * 1.4 + spread(0.12);
      arms.push([a, reach * between(0.82, 1.12)]);
    }
    arms.sort((p, q) => Math.sin(p[0]) - Math.sin(q[0]) + spread(0.5));
    for (const [a, length] of arms) {
      const lit = smooth(-0.9, 0.9, -Math.cos(a) * 0.75 - Math.sin(a) * 0.55);
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const mid = [topX + cos * length * 0.52, topY + sin * length * 0.66 - length * 0.16];
      const end = [
        topX + cos * length * 1.02,
        topY + sin * length * 0.5 + length * (0.2 + 0.3 * Math.abs(cos)),
      ];
      const spine = (t) => [
        (1 - t) ** 2 * topX + 2 * t * (1 - t) * mid[0] + t * t * end[0],
        (1 - t) ** 2 * topY + 2 * t * (1 - t) * mid[1] + t * t * end[1],
      ];
      const count = Math.max(9, Math.round(length / 2.7));
      for (const side of [1, -1])
        for (let i = 1; i <= count; i++) {
          const t = i / count;
          const [px, py] = spine(t);
          const [qx, qy] = spine(t - 0.04);
          const dir = Math.atan2(py - qy, px - qx);
          const l = length * 0.3 * Math.sin(Math.PI * (0.12 + t * 0.8)) ** 0.75;
          const upper = side * Math.cos(dir) < 0;
          const turn = dir + side * (upper ? 0.62 : 0.9) * (1.05 - t * 0.6) + spread(0.12);
          const ex = px + Math.cos(turn) * l;
          const ey = py + Math.sin(turn) * l + l * (upper ? 0.12 : 0.3);
          const base = upper ? mix(body, light, 0.2 + lit) : mix(dark, body, lit * 1.15);
          const paint = rnd() < 0.2 * lit ? mix(base, spark, 0.6) : base;
          const w = Math.max(0.75, reach * 0.021);
          g.fillStyle = css(lift(paint, spread(0.045)), 0.96);
          g.beginPath();
          g.moveTo(px - w * 0.8, py);
          g.quadraticCurveTo((px + ex) / 2 + w, (py + ey) / 2 - l * 0.06, ex, ey);
          g.quadraticCurveTo((px + ex) / 2 - w, (py + ey) / 2 + l * 0.04, px + w * 0.8, py);
          g.fill();
        }
      g.strokeStyle = css(mix(body, spark, 0.2 + lit * 0.5), 0.9);
      g.lineWidth = Math.max(0.6, reach * 0.013);
      g.beginPath();
      g.moveTo(topX, topY);
      g.quadraticCurveTo(mid[0], mid[1], end[0], end[1]);
      g.stroke();
    }
    g.fillStyle = css(ink.umber);
    for (const [ox, oy] of [
      [-0.05, 0.05],
      [0.045, 0.06],
      [0, 0.03],
    ]) {
      g.beginPath();
      g.arc(topX + ox * reach, topY + oy * reach, reach * 0.042, 0, 6.29);
      g.fill();
    }
  }

  /** Repaints the finished composition with brush marks that follow its own edges. */
  function repaint({ sizes, keep = () => 0, flow = () => 0 }) {
    const w = page.canvas.width;
    const h = page.canvas.height;
    const source = document.createElement('canvas');
    source.width = w;
    source.height = h;
    source.getContext('2d').drawImage(page.canvas, 0, 0);
    for (const [index, size] of sizes.entries()) {
      const soft = document.createElement('canvas');
      soft.width = w;
      soft.height = h;
      const sg = soft.getContext('2d', { willReadFrequently: true });
      sg.filter = `blur(${size * scale * 0.32}px)`;
      sg.drawImage(source, 0, 0);
      const { data } = sg.getImageData(0, 0, w, h);
      const at = (x, y) => {
        const px = Math.min(w - 1, Math.max(0, Math.round((x - left) * scale)));
        const py = Math.min(h - 1, Math.max(0, Math.round(y * scale)));
        return (py * w + px) * 4;
      };
      const luma = (x, y) => {
        const i = at(x, y);
        return data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
      };
      const gap = size * 0.4;
      const step = size * 0.78;
      const spots = [];
      for (let y = -step; y < height + step; y += step)
        for (let x = left - step; x < width + step; x += step)
          spots.push([x + spread(step), y + spread(step)]);
      for (let i = spots.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [spots[i], spots[j]] = [spots[j], spots[i]];
      }
      for (const [x, y] of spots) {
        const hold = keep(x, y);
        if (hold > 0 && size > hold) continue;
        const dx = luma(x + gap, y) - luma(x - gap, y);
        const dy = luma(x, y + gap) - luma(x, y - gap);
        const force = Math.hypot(dx, dy);
        if (index > 0 && force < 5 && rnd() < 0.8) continue;
        const angle = force > 7 ? Math.atan2(dy, dx) + Math.PI / 2 : flow(x, y);
        const i = at(x, y);
        const here = [data[i], data[i + 1], data[i + 2]];
        let reach = size * between(2.2, 4.4);
        for (const d of [0.5, 0.35, 0.2]) {
          const far = [1, -1].map((s) =>
            at(x + Math.cos(angle) * reach * d * s, y + Math.sin(angle) * reach * d * s),
          );
          const off = Math.max(
            ...far.map((k) => here.reduce((sum, v, c) => sum + Math.abs(v - data[k + c]), 0)),
          );
          if (off > 42) reach *= 0.55;
        }
        stroke(page, x, y, angle, reach, size * between(0.7, 1.1), lab(...here), {
          alpha: 0.7,
          dry: 0.38,
          vary: 0.022,
          bristle: Math.max(0.8, size / 6),
        });
      }
    }
  }

  /** Cold-press grain: fine tooth, a few broken ivory flecks and gentle pigment pooling. */
  function grain(strength = 1) {
    const w = page.canvas.width;
    const h = page.canvas.height;
    const image = page.getImageData(0, 0, w, h);
    const { data } = image;
    const [pr, pg, pb] = [250, 246, 234];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const ux = x / scale;
        const uy = y / scale;
        // Rotated samples keep the lattice of the noise from reading as a weave.
        const tooth =
          noise(ux * 0.71 + uy * 0.47, uy * 0.71 - ux * 0.47) * 0.6 +
          noise(ux * 1.2 - uy * 1.5, uy * 1.2 + ux * 1.5) * 0.4 -
          0.5;
        const pool = fbm(ux / 46, uy / 46, 3) - 0.5;
        const gain = 1 + (tooth * 0.075 + pool * 0.075) * strength;
        const worn = smooth(0.2, 0.42, tooth) * smooth(0.02, 0.2, pool + 0.06) * 0.24 * strength;
        data[i] = data[i] * gain * (1 - worn) + pr * worn;
        data[i + 1] = data[i + 1] * gain * (1 - worn) + pg * worn;
        data[i + 2] = data[i + 2] * gain * (1 - worn) + pb * worn;
      }
    }
    page.putImageData(image, 0, 0);
  }

  /** Leaves an irregular dry-brush edge of transparent paper along the bottom. */
  function tornEdge(depth) {
    page.save();
    page.globalCompositeOperation = 'destination-out';
    page.fillStyle = '#000';
    page.beginPath();
    page.moveTo(-2, height + 2);
    for (let x = -2; x <= width + 2; x += 1)
      page.lineTo(
        x,
        height - depth * (0.25 + 0.62 * fbm(x / 190, 3, 2)) - (noise(x * 0.55, 8) - 0.5) * 1.6,
      );
    page.lineTo(width + 2, height + 2);
    page.fill();
    for (let x = -20; x < width + 20; x += 9) {
      const y = height - depth * (0.3 + 0.62 * fbm(x / 190, 3, 2));
      stroke(page, x, y, spread(0.05), between(18, 70), between(1, 3.4), '#000000', {
        alpha: 0.75,
        dry: 0.8,
        bristle: 0.8,
      });
    }
    page.restore();
  }

  return {
    width,
    height,
    scale,
    page,
    rnd,
    between,
    spread,
    noise,
    fbm,
    stroke,
    field,
    layer,
    foliage,
    forest,
    ridge,
    palm,
    repaint,
    grain,
    tornEdge,
  };
}
