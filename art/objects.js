import { css, ink, mix, ramp, smooth } from './brush.js';

/** A wooden Rumah Gadang seen from the front. Origin is the ground centre. */
export function house(p, g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const { stroke, between, spread, rnd } = p;
  const fill = (color, path, alpha = 1) => {
    g.fillStyle = css(color, alpha);
    g.beginPath();
    path();
    g.fill();
  };
  const box = (color, a, b, w, h, alpha) => fill(color, () => g.rect(a, b, w, h), alpha);

  // Contact shadow, stilts and the dark space below the floor.
  fill(ink.shade, () => g.ellipse(10, 1, 112, 5, 0, 0, 6.29), 0.45);
  box('#33302C', -84, -17, 168, 17);
  for (let i = 0; i < 15; i++) {
    const px = -84 + i * 11.7;
    box(mix(ink.wood, ink.sand, 0.28), px, -17, 2.3, 17.5);
    box(ink.umber, px + 1.6, -17, 1.3, 17.5);
  }

  // Walls lean outward toward the roof.
  const wall = () => {
    g.moveTo(-86, -15);
    g.lineTo(-94, -53);
    g.lineTo(94, -53);
    g.lineTo(86, -15);
    g.closePath();
  };
  fill('#94684F', wall);
  g.save();
  g.beginPath();
  wall();
  g.clip();
  for (let i = 0; i < 260; i++) {
    const px = between(-94, 94);
    const paint = mix('#AC7C5E', '#73493A', smooth(-90, 110, px) * 0.75 + spread(0.35));
    stroke(g, px, between(-52, -15), Math.PI / 2, between(8, 22), 2.6, paint, {
      alpha: 0.6,
      bristle: 1,
    });
  }
  box('#6A4032', -96, -22, 192, 7);
  box(ink.ivory, -96, -23.2, 192, 1.3, 0.75);
  box('#7A4836', -96, -53, 192, 8);
  // Carved bands, suggested with small broken dabs.
  for (const [row, r] of [
    [-49.2, 1.35],
    [-18.6, 1.1],
  ])
    for (let px = -92; px < 92; px += 4.1) {
      const paint = [ink.terracotta, '#D9B27C', ink.moss][Math.floor(rnd() * 3)];
      fill(paint, () => g.ellipse(px + spread(0.5), row, r * 1.15, r, 0, 0, 6.29), 0.95);
    }
  g.restore();
  for (const px of [-76, -57, -38, 38, 57, 76]) {
    box('#D3A878', px - 6.6, -44.4, 13.2, 19.4);
    box('#2F2B29', px - 4.7, -42.6, 9.4, 16);
    box(ink.terracotta, px - 6.2, -43.4, 2.7, 17.4);
    box('#A85F45', px + 3.6, -43.4, 2.7, 17.4);
    box('#C99B6C', px - 0.5, -42.6, 1, 16);
  }

  // Saddle roofs with rising gonjong tips.
  const saddle = (half, eave, ridgeY, tipY, flare, light) => {
    const crown = (t) => ridgeY + (tipY - ridgeY) * (0.24 * t * t + 0.76 * Math.abs(t) ** 4.6);
    const reach = half + flare;
    const roof = () => {
      g.moveTo(-reach, tipY);
      for (let i = 1; i < 60; i++) {
        const t = -1 + i / 30;
        g.lineTo(reach * t * (1 - 0.035 * (1 - t * t)), crown(t));
      }
      g.lineTo(reach, tipY);
      g.bezierCurveTo(reach - 5, tipY + 26, half - 3, eave - 20, half + 5, eave);
      g.quadraticCurveTo(0, eave + 5, -half - 5, eave);
      g.bezierCurveTo(-half + 3, eave - 20, -reach + 5, tipY + 26, -reach, tipY);
    };
    fill(ink.char, roof);
    g.save();
    g.beginPath();
    roof();
    g.clip();
    for (let i = 0; i < half * 7; i++) {
      const t = between(-1, 1);
      const v = rnd();
      const px = reach * t * (0.94 + v * 0.05);
      const top = crown(t);
      const py = top + (eave - top) * v;
      const lit = 0.62 - v * 0.35 - t * 0.32 + spread(0.42);
      const paint = ramp(
        [
          [0, '#262525'],
          [0.45, '#45413E'],
          [0.85, light],
          [1.1, '#A9ABA5'],
        ],
        lit,
      );
      stroke(g, px, py, Math.PI / 2 - t * 0.42, between(9, 22), 2.4, paint, {
        alpha: 0.7,
        bristle: 0.9,
        dry: 0.5,
      });
    }
    g.restore();
    g.strokeStyle = css('#8C8B84', 0.8);
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 3; i <= 34; i++) {
      const t = -1 + i / 30;
      g[i > 3 ? 'lineTo' : 'moveTo'](reach * t * (1 - 0.035 * (1 - t * t)), crown(t) + 0.6);
    }
    g.stroke();
    // Fine, slightly curved finials.
    for (const side of [-1, 1]) {
      g.strokeStyle = css('#2C2A29');
      g.lineWidth = 1.15;
      g.beginPath();
      g.moveTo(side * (reach - 0.7), tipY + 5);
      g.quadraticCurveTo(side * (reach + 0.6), tipY - 2, side * (reach + 0.8), tipY - 9);
      g.stroke();
      fill('#D9B27C', () => g.arc(side * (reach + 0.4), tipY - 1.5, 0.85, 0, 6.29));
    }
  };
  saddle(54, -66, -99, -146, 10, '#85888A');
  saddle(97, -50, -84, -127, 13, '#77797A');
  g.strokeStyle = css('#C99B6C', 0.9);
  g.lineWidth = 1.7;
  g.beginPath();
  g.moveTo(-101, -49.5);
  g.quadraticCurveTo(0, -44.6, 101, -49.5);
  g.stroke();

  // Entrance porch with its own gable.
  const gable = (w, tip, foot) => {
    g.moveTo(0, tip);
    g.bezierCurveTo(3, tip + 24, w * 0.42, foot - 19, w, foot);
    g.quadraticCurveTo(0, foot - 4, -w, foot);
    g.bezierCurveTo(-w * 0.42, foot - 19, -3, tip + 24, 0, tip);
  };
  box('#80563F', -19, -51, 38, 36);
  box('#5E3A2E', 9, -51, 10, 36);
  box('#2B2726', -7.5, -43, 15, 28);
  for (const px of [-19, -10, 7.8, 16.6]) box('#D3A878', px, -51, 2.2, 36);
  fill('#2D2A29', () => gable(31, -124, -47));
  fill('#B76A4B', () => gable(21, -101, -50));
  for (const [py, w] of [
    [-54, 11],
    [-60, 7],
    [-66, 4.5],
    [-72, 2.5],
  ])
    for (let px = -w; px <= w; px += 3.6)
      fill(rnd() < 0.5 ? '#E3C08C' : ink.forest, () => g.arc(px, py, 0.95, 0, 6.29), 0.95);
  g.strokeStyle = css('#8C8B84', 0.8);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-1, -116);
  g.bezierCurveTo(-4, -98, -13, -66, -30, -48);
  g.stroke();
  for (let i = 0; i < 6; i++) {
    box(
      mix(ink.ivory, ink.wood, 0.12 + i * 0.05),
      -9 - i * 1.7,
      -14.4 + i * 2.7,
      18 + i * 3.4,
      1.7,
    );
    box(ink.umber, -9 - i * 1.7, -12.8 + i * 2.7, 18 + i * 3.4, 1.1, 0.75);
  }
  g.restore();
}

/** A modest wooden fishing boat. Origin is the waterline centre. */
export function boat(p, g, x, y, s) {
  const { stroke, between, spread } = p;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  for (let i = 0; i < 46; i++)
    stroke(
      g,
      spread(48) + 3,
      between(4, 24) ** 1.02,
      spread(0.04),
      between(12, 40),
      1.7,
      mix(ink.umber, ink.abyss, between(0.35, 0.95)),
      { alpha: 0.5, dry: 0.6, bristle: 4 },
    );
  const hull = () => {
    g.moveTo(-54, -17);
    g.quadraticCurveTo(-14, -3, 22, -8);
    g.quadraticCurveTo(46, -13, 64, -27);
    g.quadraticCurveTo(57, -2, 41, 5);
    g.quadraticCurveTo(-4, 9, -40, 4);
    g.quadraticCurveTo(-51, -5, -54, -17);
  };
  g.fillStyle = css('#74492F');
  g.beginPath();
  hull();
  g.fill();
  g.save();
  g.beginPath();
  hull();
  g.clip();
  for (let i = 0; i < 90; i++) {
    const py = between(-26, 8);
    stroke(
      g,
      between(-54, 62),
      py,
      0.03 + spread(0.08),
      between(12, 30),
      2,
      mix('#A8714C', '#4B3026', smooth(-14, 7, py) + spread(0.25)),
      {
        alpha: 0.72,
        bristle: 0.9,
      },
    );
  }
  g.restore();
  const rail = (offset, color, w) => {
    g.strokeStyle = css(color);
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-53, -17 + offset);
    g.quadraticCurveTo(-14, -3 + offset, 22, -8 + offset);
    g.quadraticCurveTo(46, -13 + offset, 63.5, -27 + offset);
    g.stroke();
  };
  rail(3.6, ink.terracotta, 2.4);
  rail(0.4, '#EADFC6', 2.2);
  g.strokeStyle = css('#5B4033');
  g.lineWidth = 1.7;
  for (const [px, foot] of [
    [-27, -9],
    [-10, -6],
    [8, -6],
  ]) {
    g.beginPath();
    g.moveTo(px, foot);
    g.lineTo(px + 0.6, -27);
    g.stroke();
  }
  g.fillStyle = css('#C9B08A');
  g.beginPath();
  g.moveTo(-33, -25.5);
  g.quadraticCurveTo(-9, -35, 15, -25);
  g.quadraticCurveTo(-9, -28.5, -33, -25.5);
  g.fill();
  g.strokeStyle = css('#8A6D50', 0.9);
  g.lineWidth = 1;
  g.stroke();
  g.lineWidth = 1.8;
  g.strokeStyle = css('#5B4033');
  g.beginPath();
  g.moveTo(26, -8);
  g.lineTo(28, -62);
  g.stroke();
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(28, -60);
  g.lineTo(61, -26);
  g.moveTo(28, -60);
  g.lineTo(-50, -17);
  g.stroke();
  g.fillStyle = css(ink.terracotta);
  g.beginPath();
  g.moveTo(28, -62);
  g.quadraticCurveTo(20, -61, 14, -56.5);
  g.quadraticCurveTo(21, -56, 28, -55);
  g.fill();
  for (let i = 0; i < 7; i++)
    stroke(g, between(-52, 50), between(4.5, 8), 0, between(8, 24), 1.1, ink.mist, {
      alpha: 0.75,
      bristle: 0.8,
      dry: 0.6,
    });
  g.restore();
}

/** Dark shoreline boulder with a lit left shoulder. Origin is the base centre. */
export function rock(p, g, x, y, w, h) {
  const { stroke, between, spread, fbm } = p;
  const phase = between(0, 90);
  const top = (t) =>
    -h *
    Math.max(0, Math.sin(Math.PI * (0.03 + 0.94 * t)) ** 0.62) *
    (0.72 + 0.5 * fbm(t * 3.4 + phase, 1, 3));
  const shape = () => {
    g.moveTo(-w / 2, 2);
    for (let i = 0; i <= 36; i++) g.lineTo(-w / 2 + (w * i) / 36, top(i / 36));
    g.quadraticCurveTo(w * 0.2, h * 0.16, -w / 2, 2);
  };
  g.save();
  g.translate(x, y);
  g.fillStyle = css('#33474B');
  g.beginPath();
  shape();
  g.fill();
  g.save();
  g.beginPath();
  shape();
  g.clip();
  const marks = Math.round((w * h) / 16);
  for (let i = 0; i < marks; i++) {
    const t = between(0, 1);
    const v = between(0, 1);
    const px = -w / 2 + w * t;
    const py = top(t) * (1 - v);
    const lit = 0.8 - v * 0.75 - t * 0.55 + (fbm(px / 9 + phase, py / 9, 2) - 0.5) * 1.1;
    const paint = ramp(
      [
        [-0.2, '#22363B'],
        [0.2, '#3D5558'],
        [0.5, '#6D8583'],
        [0.85, '#B9C2B6'],
      ],
      lit + spread(0.1),
    );
    stroke(
      g,
      px,
      py,
      (t - 0.42) * 1.9 + spread(0.4),
      between(0.14, 0.34) * w,
      Math.max(1.4, w * 0.055),
      paint,
      {
        alpha: 0.72,
        dry: 0.45,
        bristle: 1,
      },
    );
  }
  g.restore();
  g.restore();
}
