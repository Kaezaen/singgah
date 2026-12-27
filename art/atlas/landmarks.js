// Transparent landmark miniatures that stand on the map.
import * as E from './engine.js';
import * as B from './objects.js';
import { CORAL, GRASS, LEAF, LEAF2, PINK, SEA, person } from './kit.js';
const { ramp, mix, rnd, lerp, clamp, smooth, curve } = E;

/* landmark sprites: transparent, anchored at (ax, ay) */
const sprite = (w, h, seed, f, s = 2.2) => {
  const p = E.canvas(w, h, s);
  E.reseed(seed);
  f(p, p.g);
  E.grain(p, 0.05);
  return p;
};
export const jamGadang = () =>
  sprite(250, 300, 3, (p, g) => {
    E.blob(g, [
      [30, 262],
      [70, 244],
      [125, 238],
      [180, 244],
      [222, 262],
      [190, 284],
      [125, 292],
      [62, 284],
    ]);
    g.fillStyle = '#8FA45C';
    g.fill();
    E.blob(g, [
      [34, 259],
      [72, 242],
      [125, 236],
      [178, 242],
      [218, 259],
      [188, 280],
      [125, 288],
      [64, 280],
    ]);
    g.fillStyle = '#F2DBA9';
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 120; i++)
      E.dab(
        g,
        rnd(30, 220),
        rnd(238, 288),
        rnd(4, 10),
        rnd(1.2, 2.4),
        0,
        mix('#DDB87F', '#FFF3D8', rnd()),
      );
    g.restore();
    B.tree(g, 56, 256, 58, 46, LEAF);
    B.tree(g, 196, 256, 58, 46, LEAF);
    B.jamGadang(g, 125, 268, 31);
    B.tree(g, 40, 272, 44, 36, LEAF2);
    B.tree(g, 214, 272, 44, 36, LEAF2);
    person(g, 94, 280, 7, ['#D9502F', '#F58A5E']);
    person(g, 102, 282, 5.6, ['#E9A93A', '#FFD67E']);
    person(g, 160, 281, 7, ['#2E7C8F', '#6DB5C6'], 1);
    for (const x of [70, 82, 168, 180]) E.flower(g, x, 281 + rnd(-2, 2), 4.6, CORAL);
  });
export const istanoPagaruyung = () =>
  sprite(360, 300, 4, (p, g) => {
    g.translate(0, 22);
    E.blob(g, [
      [20, 238],
      [90, 216],
      [190, 212],
      [300, 218],
      [342, 238],
      [300, 264],
      [180, 272],
      [70, 264],
    ]);
    g.fillStyle = GRASS(0.3);
    g.fill();
    E.blob(g, [
      [24, 235],
      [92, 214],
      [190, 210],
      [298, 216],
      [338, 235],
      [298, 260],
      [180, 268],
      [72, 260],
    ]);
    g.fillStyle = GRASS(0.74);
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 160; i++)
      E.dab(g, rnd(20, 340), rnd(212, 266), rnd(5, 12), rnd(1, 2), 0, GRASS(rnd(0.6, 0.95)));
    g.restore();
    B.rumahGadang(g, 176, 236, 49, { palace: true });
    E.canopy(g, 36, 240, 24, 15, LEAF, { flat: 0.4 });
    E.flowers(g, 36, 236, 18, 7, 5, 6, CORAL);
    E.canopy(g, 322, 242, 26, 16, LEAF, { flat: 0.4 });
    E.flowers(g, 322, 238, 19, 7, 5, 6, PINK);
    person(g, 252, 260, 7, ['#D9502F', '#F58A5E'], 1);
    person(g, 261, 262, 5.6, ['#2E7C8F', '#6DB5C6']);
  });
const MIDL = ramp('#17493F', '#2F7259', '#559A6C', '#92C278', '#DDE8A0');
export const danauManinjau = () =>
  sprite(460, 250, 6, (p, g) => {
    const rim = curve([
      [14, 176],
      [60, 112],
      [110, 70],
      [170, 44],
      [230, 52],
      [290, 38],
      [340, 64],
      [388, 112],
      [428, 178],
    ]);
    E.mountain(p, rim, 184, 14, 428, GRASS, { fold: 36, seed: 9, contrast: 1.15, fade: 0 });
    for (let u = 18; u < 426; u += 9) {
      const y = rim(u);
      E.canopy(g, u, y + 4, rnd(9, 15), rnd(8, 12), MIDL, { detail: 0.8 });
    }
    for (let i = 0; i < 26; i++) {
      const u = rnd(70, 370),
        y = rim(u) + rnd(12, 34);
      E.canopy(g, u, y, rnd(7, 11), rnd(6, 8), MIDL, { detail: 0.6 });
    }
    // inner wall, shore, water
    E.dab(g, 221, 150, 158, 60, 0, '#2F6B4B');
    g.globalAlpha = 0.55;
    for (let i = 0; i < 420; i++) {
      const a = rnd(3.2, 6.2),
        r = rnd(0.86, 1.02);
      const x = 221 + Math.cos(a) * 158 * r,
        y = 150 + Math.sin(a) * 62 * r;
      g.strokeStyle = GRASS(clamp(0.35 + 0.4 * (-Math.cos(a) * 0.5 + 0.5) + rnd(-0.2, 0.2)));
      g.lineWidth = rnd(1.4, 3);
      g.beginPath();
      g.moveTo(x, y - rnd(2, 8));
      g.lineTo(x + (221 - x) * 0.05, y + rnd(3, 8));
      g.stroke();
    }
    g.globalAlpha = 1;
    for (const [x, y] of [
      [24, 184],
      [44, 190],
      [62, 198],
      [400, 196],
      [416, 186],
      [426, 184],
      [21, 180],
    ])
      E.canopy(g, x, y, 18, 13, LEAF2, { detail: 0.8 });
    E.dab(g, 221, 156, 147, 51, 0, '#E9D3A4');
    E.dab(g, 221, 157, 142, 48, 0, '#A9DDD6');
    g.save();
    g.beginPath();
    g.ellipse(221, 158, 137, 45, 0, 0, 7);
    g.clip();
    E.water(
      g,
      80,
      362,
      110,
      206,
      SEA,
      (x, y) =>
        0.5 -
        0.42 * smooth(112, 150, y) +
        0.3 * smooth(0.78, 1, Math.hypot((x - 221) / 137, (y - 158) / 45)),
      { step: 2.4, len: [9, 22] },
    );
    E.wavelets(g, 110, 330, 134, 196, 16, '#EAF7F0', {
      s: [5, 9],
      ok: (x) => Math.abs(x - 225) > 44,
    });
    g.restore();
    B.canoe(g, 226, 166, 0.4);
    for (let i = 0; i < 30; i++) {
      const a = lerp(0.02, 3.12, i / 29),
        x = 221 + Math.cos(a) * 172,
        y = 158 + Math.sin(a) * 56;
      E.canopy(g, x, y + rnd(-2, 4), rnd(13, 20), rnd(10, 14), i % 3 ? LEAF2 : LEAF, {
        detail: 0.8,
      });
    }
    for (const [x, y, l] of [
      [66, 206, -6],
      [92, 216, 5],
      [360, 212, 8],
      [386, 202, -5],
    ])
      E.palm(g, x, y, 56, l, { f: 0.45, n: 11, nuts: false });
    B.hut(g, 330, 222, 1.05);
    B.hut(g, 122, 226, 1);
    E.canopy(g, 300, 226, 16, 10, LEAF, { flat: 0.4 });
    E.canopy(g, 150, 230, 15, 9, LEAF, { flat: 0.4 });
  });
export const pantaiAirManis = () =>
  sprite(370, 240, 8, (p, g) => {
    g.translate(0, 20);
    E.palm(g, 236, 150, 118, -14, { f: 0.42, n: 14 });
    E.palm(g, 284, 168, 132, 12, { f: 0.42, n: 14 });
    E.palm(g, 196, 140, 92, -12, { f: 0.44, n: 13 });
    E.canopy(g, 262, 160, 34, 16, LEAF, { flat: 0.4 });
    E.canopy(g, 212, 146, 22, 11, LEAF2, { flat: 0.4 });
    E.flowers(g, 262, 154, 26, 8, 5, 6.5, CORAL);
    for (const [x, y, w, h] of [
      [70, 160, 42, 24],
      [40, 178, 48, 28],
      [92, 184, 66, 40],
      [56, 198, 46, 26],
      [132, 196, 34, 18],
      [24, 196, 24, 12],
    ]) {
      E.dab(g, x - 3, y + 2, w * 0.64, h * 0.2, 0, '#FFFEF8');
      E.rock(g, x, y, w, h, ramp('#2E3B3D', '#4C5B5B', '#7F8A82', '#B5B4A0', '#E8E0C6'));
    }
    B.umbrella(g, 190, 186, 1.05);
    B.umbrella(g, 238, 200, 0.9);
    person(g, 160, 190, 8.5, ['#D9502F', '#F58A5E'], 1);
    person(g, 170, 193, 6.6, ['#E9A93A', '#FFD67E']);
    person(g, 214, 206, 8, ['#2E7C8F', '#6DB5C6', '#F2D7A0']);
    E.dab(g, 206, 196, 9, 2.4, -0.1, '#5AAEBB');
    E.dab(g, 206, 195.4, 9, 1.1, -0.1, '#FFF6DF');
  });
export const mentawai = () =>
  sprite(300, 170, 10, (p, g) => {
    B.surf(g, 150, 118, 1.02);
  });
