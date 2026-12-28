// Close-up scene for each destination.
import * as E from './engine.js';
import * as B from './objects.js';
import {
  BLUE,
  CORAL,
  FARH,
  GOLD,
  GRASS,
  LEAF,
  LEAF2,
  MID,
  PINK,
  SAND,
  SEA,
  island,
  person,
  sky,
} from './kit.js';
const { ramp, mix, rnd, smooth, curve, noise, fbm } = E;

/** `framed` rounds the scene and lets one element break out. Otherwise the scene fills the canvas. */
export const T0 = 46;
export function card(seed, scene, over) {
  return (framed) => {
    const W = 420,
      H = 310,
      p = E.canvas(W, H, 2.6),
      g = p.g;
    E.reseed(seed);
    const q = E.canvas(W, H, 2.6);
    scene(q, q.g);
    g.save();
    if (framed) {
      g.beginPath();
      g.roundRect(0, T0, W, H - T0, 22);
      g.clip();
    }
    g.drawImage(q.c, 0, 0, W, H);
    g.restore();
    over(p, g);
    E.grain(p, 0.05);
    return p;
  };
}
export const jamGadang = card(
  31,
  (p, g) => {
    sky(p, 215, [
      [0, '#7FC4E2'],
      [0.5, '#B9E0E8'],
      [0.85, '#F2F0DA'],
      [1, '#FFE6BC'],
    ]);
    E.cloud(p, 92, 150, 150, 60);
    E.cloud(p, 336, 128, 170, 62);
    E.cloud(p, 210, 196, 190, 44, { a: 0.8 });
    E.mountain(
      p,
      curve([
        [-10, 206],
        [50, 178],
        [98, 134],
        [140, 166],
        [190, 192],
        [262, 176],
        [322, 128],
        [372, 164],
        [430, 186],
      ]),
      226,
      -10,
      430,
      BLUE,
      { fold: 34, seed: 4, mist: '#F6F1DC', fade: 0.8, contrast: 1.1 },
    );
    E.mist(p, 210, 206, 420, 18, '#FBF6E6', 0.8);
    E.forest(
      g,
      (x) => 206 - 8 * fbm(x / 50, 2) - (6 * Math.abs(x - 210)) / 210,
      240,
      -6,
      426,
      LEAF2,
      { s0: 5, s1: 7, fold: 40, seed: 3 },
    );
    E.ground(
      g,
      (c) => {
        c.beginPath();
        c.rect(0, 230, 420, 80);
      },
      0,
      420,
      230,
      310,
      GRASS,
      (x, y) => 0.62 - 0.2 * smooth(270, 310, y),
      { l: [6, 14], h: [1.6, 3], step: 3 },
    );
    // paved plaza
    g.beginPath();
    g.moveTo(150, 250);
    g.quadraticCurveTo(210, 240, 280, 250);
    g.lineTo(350, 312);
    g.lineTo(76, 312);
    g.closePath();
    g.fillStyle = '#EBCF9F';
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 150; i++) {
      const y = rnd(246, 312),
        f = (y - 246) / 66;
      E.dab(g, rnd(76, 350), y, 4 + 9 * f, 1.4 + 2 * f, 0, mix('#D9B27C', '#FFF1D2', rnd()));
    }
    g.restore();
    B.tree(g, 60, 262, 132, 104, LEAF);
    B.tree(g, 364, 262, 122, 96, LEAF);
    B.tree(g, 128, 248, 64, 50, LEAF2);
    B.tree(g, 300, 248, 60, 48, LEAF2);
  },
  (p, g) => {
    B.jamGadang(g, 212, 281, 33, {});
    B.lamp(g, 142, 284, 60);
    B.lamp(g, 288, 284, 60);
    g.save();
    g.beginPath();
    g.roundRect(0, 40, 420, 270, 22);
    g.clip();
    person(g, 166, 290, 9.5, ['#D9502F', '#F58A5E', '#F2D7A0']);
    person(g, 178, 293, 7, ['#E9A93A', '#FFD67E']);
    person(g, 262, 296, 10, ['#2E7C8F', '#6DB5C6'], 1);
    E.canopy(g, 44, 300, 62, 28, LEAF, { flat: 0.4 });
    E.canopy(g, 376, 300, 64, 28, LEAF, { flat: 0.4 });
    E.flowers(g, 46, 292, 50, 14, 11, 8.5, CORAL);
    E.flowers(g, 374, 292, 50, 14, 11, 8.5, CORAL);
    E.canopy(g, 112, 306, 24, 12, LEAF2, { flat: 0.4 });
    E.canopy(g, 314, 306, 24, 12, LEAF2, { flat: 0.4 });
    E.flowers(g, 112, 302, 18, 6, 4, 6, GOLD);
    E.flowers(g, 314, 302, 18, 6, 4, 6, GOLD);
    g.restore();
  },
);
export const danauManinjau = card(
  12,
  (p, g) => {
    sky(p, 170, [
      [0, '#8CCBE2'],
      [0.5, '#C5E4E6'],
      [1, '#FDEBC9'],
    ]);
    E.cloud(p, 270, 122, 190, 50);
    E.cloud(p, 120, 136, 130, 34, { a: 0.8 });
    E.mountain(
      p,
      curve([
        [-10, 130],
        [60, 142],
        [130, 150],
        [210, 146],
        [290, 152],
        [360, 138],
        [430, 120],
      ]),
      182,
      -10,
      430,
      BLUE,
      { fold: 26, seed: 7, mist: '#F6F1DC', fade: 0.7, contrast: 1.2 },
    );
    E.mountain(
      p,
      curve([
        [-10, 128],
        [60, 150],
        [140, 163],
        [230, 166],
        [300, 158],
        [370, 138],
        [430, 118],
      ]),
      186,
      -10,
      430,
      FARH,
      { fold: 26, seed: 2, mist: '#EDF2DD', fade: 0.5, contrast: 1.3 },
    );
    E.mist(p, 220, 170, 340, 14, '#FBF7E8', 0.85);
    E.water(
      g,
      -6,
      426,
      178,
      312,
      SEA,
      (x, y) => {
        const f = (y - 178) / 132;
        return (
          0.78 -
          0.5 * smooth(0, 0.75, f) -
          0.2 * smooth(120, 0, Math.min(x + 30, 440 - x)) * (1 - f)
        );
      },
      { step: 2.4, len: [8, 30] },
    );
    E.forest(
      g,
      curve([
        [232, 186],
        [270, 170],
        [318, 140],
        [370, 112],
        [430, 84],
      ]),
      curve([
        [232, 186],
        [430, 216],
      ])(400),
      232,
      430,
      LEAF2,
      { s0: 4.6, s1: 7.4, fold: 36, seed: 5, contrast: 1.25 },
    );
    E.forest(
      g,
      curve([
        [-10, 92],
        [40, 122],
        [90, 156],
        [140, 178],
        [168, 186],
      ]),
      200,
      -10,
      168,
      MID,
      { s0: 4, s1: 6, fold: 34, seed: 9, contrast: 1.25 },
    );
    g.save();
    g.globalAlpha = 0.4;
    for (let i = 0; i < 60; i++) {
      const y = rnd(188, 226);
      E.dab(
        g,
        i % 2 ? rnd(270, 430) : rnd(-6, 130),
        y,
        rnd(12, 34),
        1.5,
        0,
        i % 2 ? LEAF(0.35) : MID(0.3),
      );
    }
    g.restore();
    g.save();
    g.globalAlpha = 0.6;
    for (let i = 0; i < 26; i++)
      E.dab(g, rnd(130, 290), rnd(181, 196), rnd(10, 34), 1, 0, '#FFF6DC');
    g.restore();
    E.wavelets(g, 20, 410, 205, 296, 34, '#F3FAF1', {
      s: [3, 11],
      ok: (x, y) => Math.abs(x - 222) > 74 || y < 220,
    });
  },
  (p, g) => {
    g.save();
    g.beginPath();
    g.roundRect(0, T0, 420, 264, 22);
    g.clip();
    // ripples around the canoe
    g.strokeStyle = '#E9F6EE';
    g.globalAlpha = 0.55;
    g.lineWidth = 1.3;
    for (const r of [62, 84]) {
      g.beginPath();
      g.ellipse(222, 254, r, r * 0.16, 0, 0.2, 2.6);
      g.stroke();
      g.beginPath();
      g.ellipse(222, 254, r, r * 0.16, 0, 3.5, 5.9);
      g.stroke();
    }
    g.globalAlpha = 1;
    B.canoe(g, 218, 250, 0.72);
    E.bigLeaf(g, 404, 326, 120, -2.15, LEAF, { t: 0.5 });
    E.bigLeaf(g, 426, 318, 120, -1.8, LEAF2, { t: 0.52 });
    E.canopy(g, 396, 304, 50, 30, LEAF, { flat: 0.2 });
    E.flowers(g, 392, 294, 38, 14, 7, 8.5, PINK);
    E.canopy(g, 30, 302, 56, 28, LEAF, { flat: 0.2 });
    E.flowers(g, 36, 294, 40, 12, 7, 8, GOLD);
    g.strokeStyle = '#4A3026';
    g.lineWidth = 13;
    g.beginPath();
    g.moveTo(-4, 262);
    g.quadraticCurveTo(26, 170, 60, 86);
    g.stroke();
    g.strokeStyle = '#8B5E42';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(-7, 262);
    g.quadraticCurveTo(22, 170, 56, 88);
    g.stroke();
    g.strokeStyle = '#4A3026';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(46, 128);
    g.quadraticCurveTo(92, 108, 128, 86);
    g.stroke();
    g.restore();
    E.canopy(g, 74, 54, 60, 37, LEAF, {});
    E.canopy(g, 138, 74, 38, 23, LEAF, {});
    B.bird(g, 300, 70, 9);
    B.bird(g, 322, 60, 7);
  },
);
export const pantaiAirManis = card(
  44,
  (p, g) => {
    sky(p, 160, [
      [0, '#7FC7E2'],
      [0.55, '#BEE4E8'],
      [1, '#FFE4B8'],
    ]);
    E.cloud(p, 130, 138, 180, 62);
    E.cloud(p, 286, 146, 130, 36, { a: 0.85 });
    E.cloud(p, 40, 108, 90, 24, { a: 0.7, n: 11 });
    E.water(
      g,
      -6,
      430,
      156,
      312,
      SEA,
      (x, y) => {
        const f = (y - 156) / 120;
        return 0.66 - 0.42 * smooth(0, 0.4, f) + 0.5 * smooth(0.4, 1, f + x / 900);
      },
      { step: 2.4, len: [7, 30] },
    );
    E.forest(
      g,
      curve([
        [196, 160],
        [232, 146],
        [280, 132],
        [340, 124],
        [430, 96],
      ]),
      172,
      196,
      430,
      LEAF2,
      { s0: 4, s1: 6, fold: 30, seed: 5, contrast: 1.2 },
    );
    island(p, 92, 166, 84, 24, MID, 3.6);
    E.dab(g, 352, 172, 110, 2, 0, '#FFF1CE');
    // rolling surf
    const roll = (y, h, x0, x1, b) => {
      const t = (x) =>
        y + b * Math.sin(((x - x0) / (x1 - x0)) * 2.6) + (noise(x / 16, y) - 0.5) * 4;
      g.beginPath();
      g.moveTo(x0, t(x0));
      for (let x = x0; x <= x1; x += 4)
        g.lineTo(x, t(x) - h * Math.sin(((x - x0) / (x1 - x0)) * Math.PI) ** 0.6);
      for (let x = x1; x >= x0; x -= 4) g.lineTo(x, t(x) + h * 0.3);
      g.closePath();
      const k = g.createLinearGradient(0, y - h, 0, y + h);
      k.addColorStop(0, '#8FD4D0');
      k.addColorStop(0.6, '#2F88A8');
      k.addColorStop(1, '#CBEDE4');
      g.fillStyle = k;
      g.fill();
      for (let x = x0; x < x1; x += 3.2) {
        const e = Math.sin(((x - x0) / (x1 - x0)) * Math.PI) ** 0.6;
        E.dab(
          g,
          x,
          t(x) - h * e + rnd(-1.5, 2.5),
          rnd(3, 7),
          rnd(1.4, 3.6) * (0.4 + e),
          rnd(-0.4, 0.2),
          '#FFFEF8',
        );
        E.dab(
          g,
          x,
          t(x) + h * 0.25 + rnd(-2, 3),
          rnd(4, 9),
          rnd(1, 2.6),
          0,
          rnd() < 0.5 ? '#FFFEF8' : '#D6F0E8',
        );
        if (rnd() < 0.5)
          E.dab(g, x, t(x) - h * e * rnd(0.2, 0.8), rnd(2, 4), rnd(0.6, 1.2), 1.1, '#E4F6EE');
      }
    };
    roll(186, 7, -10, 250, 2);
    roll(206, 12, 40, 330, 4);
    roll(232, 15, -20, 240, 7);
    const sh = curve([
      [172, 404],
      [186, 350],
      [204, 318],
      [226, 268],
      [250, 196],
      [272, 110],
      [292, 20],
      [312, -60],
    ]);
    const sand = (d) => (c) => {
      c.beginPath();
      let f = 1;
      for (let y = 172; y <= 314; y += 2) {
        c[f ? 'moveTo' : 'lineTo'](sh(y) + d + (noise(y / 6, d) - 0.5) * 16, y);
        f = 0;
      }
      c.lineTo(440, 314);
      c.lineTo(440, 172);
      c.closePath();
    };
    sand(-34)(g);
    g.fillStyle = '#BDE7DC';
    g.fill();
    sand(-16)(g);
    g.fillStyle = '#FFFEF8';
    g.fill();
    E.ground(
      g,
      sand(0),
      -20,
      430,
      172,
      312,
      SAND,
      (x, y) => 0.22 + 0.5 * smooth(0, 80, x - sh(y)),
      { l: [8, 18], h: [1.6, 3], step: 2.6 },
    );
    for (let i = 0; i < 14; i++) {
      const y = rnd(200, 300);
      E.dab(g, sh(y) + rnd(4, 40), y, rnd(8, 20), 1, -0.3, '#FFF9E8');
    }
  },
  (p, g) => {
    g.save();
    g.beginPath();
    g.roundRect(0, T0, 420, 264, 22);
    g.clip();
    for (const [x, y, w, h] of [
      [214, 246, 40, 20],
      [176, 262, 52, 26],
      [246, 258, 66, 38],
      [212, 272, 64, 34],
      [284, 266, 38, 18],
      [150, 272, 28, 12],
    ]) {
      E.dab(g, x - 4, y + 2, w * 0.62, h * 0.16, 0, '#FFFEF8');
      E.rock(g, x, y, w, h, ramp('#2E3B3D', '#4C5B5B', '#7F8A82', '#B5B4A0', '#E8E0C6'));
    }
    g.save();
    g.globalAlpha = 0.25;
    E.dab(g, 330, 288, 80, 8, -0.05, '#6B4A2B');
    g.restore();
    // beach umbrella and a hat-wearing visitor
    person(g, 317, 266, 9, ['#D9502F', '#F58A5E'], 1);
    person(g, 329, 269, 7, ['#2E7C8F', '#6DB5C6']);
    E.dab(g, 120, 300, 9, 3, 0.2, '#F0785A');
    E.dab(g, 117, 298.5, 5, 1.7, 0.2, '#FFB08E');
    g.restore();
    g.save();
    g.beginPath();
    g.rect(-20, -20, 460, 310);
    g.clip();
    E.palm(g, 394, 334, 252, -70, { f: 0.35, n: 15 });
    g.restore();
    g.save();
    g.beginPath();
    g.roundRect(0, T0, 420, 264, 22);
    g.clip();
    E.canopy(g, 404, 308, 40, 22, LEAF, { flat: 0.2 });
    E.flowers(g, 398, 300, 30, 10, 6, 8, CORAL);
    g.restore();
    B.bird(g, 96, 76, 9);
    B.bird(g, 116, 66, 7);
  },
);

export const istanoPagaruyung = card(
  57,
  (p, g) => {
    sky(p, 200, [
      [0, '#7FC4E2'],
      [0.5, '#B9E0E8'],
      [0.85, '#F2F0DA'],
      [1, '#FFE6BC'],
    ]);
    E.cloud(p, 70, 140, 150, 50);
    E.cloud(p, 350, 120, 170, 56);
    E.mountain(
      p,
      curve([
        [-10, 170],
        [70, 150],
        [150, 166],
        [230, 160],
        [320, 124],
        [380, 146],
        [430, 168],
      ]),
      214,
      -10,
      430,
      BLUE,
      { fold: 34, seed: 14, mist: '#F6F1DC', fade: 0.75, contrast: 1.1 },
    );
    E.mist(p, 210, 196, 420, 16, '#FBF6E6', 0.8);
    E.forest(
      g,
      (x) => 188 - 14 * fbm(x / 60, 5) - (10 * Math.abs(x - 210)) / 210,
      240,
      -6,
      426,
      LEAF2,
      { s0: 5, s1: 7.5, fold: 44, seed: 13 },
    );
    E.ground(
      g,
      (c) => {
        c.beginPath();
        c.rect(0, 232, 420, 80);
      },
      0,
      420,
      232,
      310,
      GRASS,
      (x, y) => 0.66 - 0.2 * smooth(272, 310, y),
      { l: [6, 14], h: [1.6, 3], step: 3 },
    );
    g.beginPath();
    g.moveTo(214, 262);
    g.lineTo(252, 262);
    g.quadraticCurveTo(262, 290, 300, 314);
    g.lineTo(190, 314);
    g.quadraticCurveTo(214, 288, 214, 262);
    g.fillStyle = '#EBCF9F';
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 60; i++)
      E.dab(
        g,
        rnd(190, 300),
        rnd(262, 312),
        rnd(4, 10),
        rnd(1.2, 2.6),
        0,
        mix('#D9B27C', '#FFF1D2', rnd()),
      );
    g.restore();
    B.tree(g, 30, 258, 92, 74, LEAF);
    B.tree(g, 396, 258, 96, 76, LEAF);
  },
  (p, g) => {
    B.rumahGadang(g, 206, 266, 50, { palace: true });
    g.save();
    g.beginPath();
    g.roundRect(0, 40, 420, 270, 22);
    g.clip();
    person(g, 176, 290, 9, ['#D9502F', '#F58A5E'], 1);
    person(g, 187, 292, 7, ['#E9A93A', '#FFD67E']);
    person(g, 316, 284, 8.5, ['#2E7C8F', '#6DB5C6', '#F2D7A0']);
    E.canopy(g, 40, 300, 62, 24, LEAF, { flat: 0.4 });
    E.canopy(g, 384, 300, 58, 24, LEAF, { flat: 0.4 });
    E.flowers(g, 42, 292, 50, 12, 10, 8.5, CORAL);
    E.flowers(g, 384, 292, 46, 12, 9, 8.5, PINK);
    g.restore();
  },
);
export const mentawai = card(
  71,
  (p, g) => {
    sky(p, 150, [
      [0, '#7FC7E2'],
      [0.55, '#BEE4E8'],
      [1, '#FFE4B8'],
    ]);
    E.cloud(p, 300, 130, 200, 58);
    E.cloud(p, 90, 134, 120, 34, { a: 0.8, n: 11 });
    E.water(
      g,
      -6,
      430,
      146,
      312,
      SEA,
      (x, y) => {
        const f = (y - 146) / 164;
        return 0.7 - 0.5 * smooth(0, 0.35, f) + 0.42 * smooth(0.7, 1, f);
      },
      { step: 2.4, len: [7, 32] },
    );
    island(p, 352, 156, 110, 30, MID, 3.8);
    island(p, 250, 152, 56, 14, FARH, 3);
    E.wavelets(g, 0, 420, 168, 300, 30, '#F3FAF1', {
      s: [3, 12],
      ok: (x, y) => Math.abs(x - 200) > 150 || y > 285,
    });
  },
  (p, g) => {
    g.save();
    g.beginPath();
    g.roundRect(0, T0, 420, 264, 22);
    g.clip();
    B.surf(g, 206, 252, 1.42);
    g.restore();
    g.save();
    g.beginPath();
    g.rect(-20, -20, 460, 310);
    g.clip();
    E.palm(g, 20, 330, 250, 64, { f: 0.33, n: 15 });
    g.restore();
    g.save();
    g.beginPath();
    g.roundRect(0, T0, 420, 264, 22);
    g.clip();
    E.canopy(g, 18, 308, 46, 22, LEAF, { flat: 0.2 });
    E.flowers(g, 24, 300, 30, 10, 6, 8, CORAL);
    g.restore();
    B.bird(g, 214, 72, 9);
    B.bird(g, 236, 62, 7);
  },
);
