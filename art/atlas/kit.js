// Shared palettes and set pieces.
import * as E from './engine.js';
const { ramp, mix, rnd, clamp, fbm } = E;
export const LEAF = ramp('#0F3A33', '#1B5644', '#36805A', '#79B162', '#CFDC82');
export const LEAF2 = ramp('#123F3B', '#236251', '#4C9168', '#93BF72', '#E2E596');
export const MID = ramp('#1F5A55', '#35786A', '#5E9F80', '#97C391', '#D6E3A9');
export const FARH = ramp('#4C8A95', '#6DA6A6', '#93C0B1', '#BCD9BD', '#DDEBC8');
export const BLUE = ramp('#4F86A6', '#6B9FBA', '#8CB9CB', '#B2D2D8', '#D8E7E0');
export const SEA = ramp('#17506F', '#1F6A8E', '#3A8DB0', '#6DB5C6', '#A9D8D2', '#DDEFDF');
export const SAND = ramp('#C79A66', '#E0BC85', '#F2D9A6', '#FBEBC6', '#FFF7E2');
export const GRASS = ramp('#2B6B4B', '#4E8F58', '#86B660', '#BBD277', '#E6E79B');
export const CORAL = ['#B4382A', '#E4523A', '#F7845C', '#FFC75F'];
export const PINK = ['#B23A5B', '#E8668A', '#F9A3B0', '#FFE08A'];
export const GOLD = ['#D07A1E', '#F2A32E', '#FFC95C', '#FFF0B0'];

export function sky(p, h, stops) {
  const g = p.g,
    k = g.createLinearGradient(0, 0, 0, h);
  stops.forEach(([t, c]) => k.addColorStop(t, c));
  g.fillStyle = k;
  g.fillRect(0, 0, p.w, h + 4);
  const r = ramp(...stops.map((s) => s[1]));
  g.save();
  g.globalAlpha = 0.32;
  for (let y = 0; y < h; y += 7)
    for (let x = -30; x < p.w + 30; x += 34) {
      const t = y / h + (fbm(x / 210, y / 42) - 0.5) * 0.42;
      E.dab(
        g,
        x + rnd(-14, 14),
        y + rnd(-4, 4),
        rnd(22, 46),
        rnd(3, 6.5),
        -0.06 + rnd(-0.06, 0.06),
        r(clamp(t + rnd(-0.05, 0.05))),
      );
    }
  g.restore();
}

export function island(p, x, y, w, h, r, s = 5) {
  const g = p.g,
    t = (u) =>
      y -
      h *
        Math.pow(Math.max(0, 1 - ((u - x) / (w / 2)) ** 2), 0.62) *
        (0.72 + 0.42 * fbm(((u + x) / w) * 5, x));
  g.save();
  g.globalAlpha = 0.5;
  for (let i = 0; i < 9; i++)
    E.dab(
      g,
      x + rnd(-4, 4),
      y + 3 + i * h * 0.07,
      w * 0.47 * (1 - i * 0.075),
      h * 0.035,
      0,
      r(0.2),
    );
  g.restore();
  for (let i = 0; i < w / 9; i++) {
    const u = x - w * 0.5 + (w * (i + 0.5)) / (w / 9);
    E.dab(g, u, y + rnd(-1, 1.5), 6, 2.6, 0, mix('#8C7F6C', '#E9D3A4', rnd()));
  }
  E.forest(g, t, y - 1, x - w * 0.49, x + w * 0.49, r, {
    s0: s,
    s1: s * 1.25,
    fold: w * 0.2,
    seed: x,
    depth: 0.2,
  });
}

export function person(g, x, y, s, c, hat) {
  E.dab(g, x + s * 0.5, y + s * 0.06, s * 0.6, s * 0.12, 0, '#0003');
  g.strokeStyle = '#3A2C28';
  g.lineWidth = s * 0.2;
  g.beginPath();
  g.moveTo(x - s * 0.13, y);
  g.lineTo(x - s * 0.1, y - s * 0.7);
  g.moveTo(x + s * 0.15, y);
  g.lineTo(x + s * 0.1, y - s * 0.7);
  g.stroke();
  E.dab(g, x, y - s * 1.05, s * 0.32, s * 0.52, 0, c[0]);
  E.dab(g, x - s * 0.1, y - s * 1.12, s * 0.16, s * 0.4, 0, c[1]);
  E.dab(g, x, y - s * 1.78, s * 0.24, s * 0.27, 0, '#B97A4E');
  if (hat) {
    E.dab(g, x, y - s * 1.92, s * 0.46, s * 0.11, 0, '#E3B261');
    E.dab(g, x, y - s * 2.02, s * 0.24, s * 0.17, 0, '#FFE3A1');
  } else {
    E.dab(g, x, y - s * 1.86, s * 0.27, s * 0.22, 0, c[2] || '#2A1F1C');
    E.dab(g, x + s * 0.05, y - s * 1.76, s * 0.14, s * 0.17, 0, '#C98C60');
  }
}
