// Shared pieces for the card and story scenes: frame, sky, ground, planting and simple shapes.
import { T0 } from './cards.js';
import * as E from './engine.js';
import { BLUE, GRASS, LEAF, LEAF2, sky } from './kit.js';
import * as B from './objects.js';
const { ramp, smooth, curve, fbm } = E;

export const W = 420,
  H = 310;
export const STONE = ramp('#3C4A4A', '#66716C', '#98998C', '#C8C2AC', '#ECE4CC'),
  LIME = ramp('#4A5450', '#7C8278', '#ABA996', '#D3CBB0', '#F2EBD3'),
  CLIFF = ramp('#7B4E3C', '#A9714F', '#D19C6E', '#EBC798', '#FBE8C6'),
  WOOD = ramp('#4B2A1E', '#7B4228', '#AE6438', '#D58C50', '#F0BD7C'),
  PAVE = ramp('#C79A66', '#D9B27C', '#EBCF9F', '#F8E5C0', '#FFF1D2'),
  TILE = ramp('#8E3B28', '#B9502F', '#D96F45', '#F0976A', '#FBC09A');

export const fill = (g, colour) => {
  g.fillStyle = colour;
  g.fill();
};
export const poly = (g, points, colour) => {
  E.poly(g, points);
  fill(g, colour);
};
export const rect = (g, x, y, w, h, colour) => {
  g.fillStyle = colour;
  g.fillRect(x, y, w, h);
};
export const line = (g, points, width, colour) => {
  E.poly(g, points, false);
  g.strokeStyle = colour;
  g.lineWidth = width;
  g.stroke();
};
export const arch = (g, x, half, top, bottom, colour) => {
  g.beginPath();
  g.moveTo(x - half, bottom);
  g.lineTo(x - half, top + half);
  g.arc(x, top + half, half, Math.PI, 0);
  g.lineTo(x + half, bottom);
  g.closePath();
  fill(g, colour);
};
export const outline = (points) => (g) => E.poly(g, points);
export const soft = (points) => (g) => E.blob(g, points);
/** Keeps a drawing inside the rounded frame. */
export const inside = (g, draw) => {
  g.save();
  g.beginPath();
  g.roundRect(0, T0, W, H - T0, 22);
  g.clip();
  draw();
  g.restore();
};
/** Lets a drawing rise above the frame, but never hang below it. */
export const rising = (g, draw) => {
  g.save();
  g.beginPath();
  g.rect(-20, -20, W + 40, H + 20);
  g.clip();
  draw();
  g.restore();
};
export const day = (p, h = 200) =>
  sky(p, h, [
    [0, '#7FC4E2'],
    [0.5, '#B9E0E8'],
    [0.85, '#F2F0DA'],
    [1, '#FFE6BC'],
  ]);
export const hills = (p, top, bottom, seed, r = BLUE) =>
  E.mountain(p, curve(top), bottom, -10, 430, r, {
    fold: 34,
    seed,
    mist: '#F6F1DC',
    fade: 0.75,
    contrast: 1.1,
  });
export const woods = (g, y, seed, { r = LEAF2, rise = 14, depth = 46 } = {}) =>
  E.forest(g, (x) => y - rise * fbm(x / 55, seed), y + depth, -6, 426, r, {
    s0: 5,
    s1: 7.5,
    fold: 42,
    seed,
  });
export const meadow = (g, y, tone = 0.64) =>
  E.ground(
    g,
    outline([
      [0, y],
      [W, y],
      [W, H],
      [0, H],
    ]),
    0,
    W,
    y,
    H,
    GRASS,
    (_, at) => tone - 0.2 * smooth(y + 40, H, at),
    { l: [6, 14], h: [1.6, 3], step: 3 },
  );
export const trail = (g, points) => {
  const ys = points.map(([, y]) => y);
  E.ground(g, soft(points), 0, W, Math.min(...ys), Math.max(...ys), PAVE, () => 0.55, {
    l: [5, 11],
    h: [1.4, 2.8],
    step: 3,
  });
};
export const bed = (g, x, y, rx, colours, r = LEAF) => {
  E.canopy(g, x, y, rx, rx * 0.44, r, { flat: 0.4 });
  E.flowers(g, x, y - rx * 0.12, rx * 0.8, rx * 0.2, Math.round(rx / 6), 8.5, colours);
};
/** Rough rock with strokes that follow its height. */
export const face = (g, shape, x0, x1, y0, y1, r, tone, angle = 1.35) =>
  E.ground(g, shape, x0, x1, y0, y1, r, tone, {
    l: [6, 12],
    h: [2.2, 3.6],
    ang: () => angle,
    step: 5,
  });
export const birds = (g, x, y) => {
  B.bird(g, x, y, 9);
  B.bird(g, x + 21, y - 10, 7);
};
