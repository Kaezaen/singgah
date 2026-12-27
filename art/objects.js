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

/**
 * Jam Gadang from a low three-quarter view, 262 units tall. Origin is the base centre.
 * Dials carry ticks and hands only, so no lettering is baked into the art.
 */
export function clockTower(p, g, x, y, s) {
  const { stroke, between, spread, rnd } = p;
  g.save();
  g.translate(x, y);
  g.scale(s * 1.16, s);
  const corner = 0.18;
  // Face A looks left into the light, face B recedes to the right in shade.
  const at = (face, t, h, w) =>
    face === 'A'
      ? [-w + t * w * (1 + corner), -h + (1 - t) * h * 0.02]
      : [w * corner + t * w * (1 - corner), -h + t * h * 0.028];
  const quad = (face, h0, h1, w0, w1, a = 0, b = 1) => {
    for (const [i, [t, h, w]] of [
      [a, h0, w0],
      [a, h1, w1],
      [b, h1, w1],
      [b, h0, w0],
    ].entries())
      g[i ? 'lineTo' : 'moveTo'](...at(face, t, h, w));
    g.closePath();
  };
  const plain = (face, color, ...rest) => {
    g.fillStyle = css(color);
    g.beginPath();
    quad(face, ...rest);
    g.fill();
  };
  const wall = (h0, h1, w0, w1 = w0) => {
    for (const face of ['A', 'B']) {
      const [light, body, dark] =
        face === 'A' ? ['#FCF8EC', '#F1E9D8', '#DDD3BE'] : ['#C3CDCD', '#A9B8BC', '#8DA0A7'];
      plain(face, body, h0, h1, w0, w1);
      g.save();
      g.beginPath();
      quad(face, h0, h1, w0, w1);
      g.clip();
      for (let i = 0; i < (h1 - h0) * w0 * 0.075 + 6; i++) {
        const t = rnd();
        const h = between(h0, h1);
        const shade = (1 - (h - h0) / (h1 - h0)) * 0.55 + spread(0.6) + (face === 'A' ? 0.1 : 0.2);
        const paint =
          shade < 0.4 ? mix(light, body, shade / 0.4) : mix(body, dark, (shade - 0.4) * 1.4);
        stroke(g, ...at(face, t, h, w0), Math.PI / 2 + spread(0.1), between(7, 19), 3, paint, {
          alpha: 0.55,
          dry: 0.45,
          bristle: 1,
        });
      }
      g.restore();
    }
  };
  const ledge = (h, thick, w) => {
    wall(h, h + thick, w);
    for (const [face, c] of [
      ['A', '#A9A797'],
      ['B', '#74888F'],
    ])
      plain(face, c, h - 1.7, h, w * 0.97, w);
    plain('A', '#FFFDF5', h + thick - 0.8, h + thick, w);
  };
  const opening = (face, h0, h1, w, a, b, round = false) => {
    const pad = 0.035;
    plain(face, face === 'A' ? '#FFFBF0' : '#CFD8D7', h0 - 1.2, h1 + 1.2, w, w, a - pad, b + pad);
    plain(face, face === 'A' ? '#4A6068' : '#3A5059', h0, h1, w, w, a, b);
    if (round) {
      const [cx, cy] = at(face, (a + b) / 2, h1, w);
      g.beginPath();
      g.ellipse(
        cx,
        cy,
        ((b - a) * w * (face === 'A' ? 1 + corner : 1 - corner)) / 2,
        3.4,
        0,
        Math.PI,
        0,
      );
      g.fill();
    }
    plain(
      face,
      face === 'A' ? '#8FA3A6' : '#5F757C',
      h0,
      h1,
      w,
      w,
      (a + b) / 2 - 0.012,
      (a + b) / 2 + 0.012,
    );
  };

  g.fillStyle = css(ink.pine, 0.32);
  g.beginPath();
  g.ellipse(22, 1, 66, 7, 0.03, 0, 6.29);
  g.fill();
  wall(0, 4, 47);
  wall(4, 8, 42.5);
  wall(8, 12, 38.5);
  wall(12, 50, 32, 31.5);
  for (const t of [0.12, 0.72]) opening('A', 20, 36, 32, t, t + 0.16, true);
  opening('A', 12, 37, 32, 0.38, 0.62, true);
  opening('B', 12, 35, 32, 0.32, 0.64, true);
  ledge(50, 4, 35);
  for (const face of ['A', 'B'])
    for (let t = 0.02; t < 1; t += face === 'A' ? 0.1 : 0.15)
      plain(face, face === 'A' ? '#F5EFE0' : '#AEBCBF', 54, 60, 34, 34, t, t + 0.045);
  wall(59.5, 61.5, 34.5);
  wall(54, 99, 24, 23);
  for (const [a, b] of [
    [0.2, 0.4],
    [0.6, 0.8],
  ])
    opening('A', 64, 88, 23.5, a, b);
  opening('B', 64, 87, 23.5, 0.34, 0.68);
  ledge(99, 3, 25.5);
  wall(102, 138, 22, 21.5);
  for (const [a, b] of [
    [0.2, 0.4],
    [0.6, 0.8],
  ])
    opening('A', 108, 129, 21.7, a, b);
  opening('B', 108, 128, 21.7, 0.34, 0.68);
  ledge(138, 3, 24);
  wall(141, 181, 22);
  for (const [face, squeeze, tilt] of [
    ['A', 0.87, 0],
    ['B', 0.61, 0],
  ]) {
    const [cx, cy] = at(face, 0.5, 161, 22);
    const r = 11.6;
    g.save();
    g.translate(cx, cy);
    g.rotate(tilt);
    g.scale(squeeze, 1);
    for (const [radius, color] of [
      [r + 2.2, face === 'A' ? '#CDBD9B' : '#8A9A9D'],
      [r + 0.7, '#33403F'],
      [r - 1, face === 'A' ? '#FFFDF4' : '#D9E0DE'],
    ]) {
      g.fillStyle = css(color);
      g.beginPath();
      g.arc(0, 0, radius, 0, 6.29);
      g.fill();
    }
    g.strokeStyle = css('#2E3B3A');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.lineWidth = i % 3 ? 0.9 : 1.5;
      g.beginPath();
      g.moveTo(Math.cos(a) * 7.7, Math.sin(a) * 7.7);
      g.lineTo(Math.cos(a) * 9.7, Math.sin(a) * 9.7);
      g.stroke();
    }
    for (const [a, l, w] of [
      [-2.5, 5, 1.9],
      [-0.72, 7.4, 1.4],
    ]) {
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(-Math.cos(a), -Math.sin(a));
      g.lineTo(Math.cos(a) * l, Math.sin(a) * l);
      g.stroke();
    }
    g.restore();
  }
  ledge(181, 4, 26);
  wall(185, 189, 27.5);
  for (const [face, a, b] of [
    ['A', '#B9714F', '#9C5D43'],
    ['B', '#7F4F3E', '#66412F'],
  ]) {
    plain(face, a, 189, 201, 21.5, 22.5);
    plain(face, b, 189, 191.5, 21.5, 21.8);
    for (let t = 0.08; t < 0.98; t += 0.12) {
      const [cx, cy] = at(face, t, 194.6, 21.6);
      g.fillStyle = css(rnd() < 0.5 ? '#E3C08C' : ink.sage);
      g.beginPath();
      g.arc(cx, cy, 1.2, 0, 6.29);
      g.fill();
    }
  }

  // Three visible gonjong: two sweeping sideways and one over the front gable.
  const roof = () => {
    g.moveTo(-38, -252);
    g.bezierCurveTo(-32, -231, -20, -222, 2, -221);
    g.bezierCurveTo(22, -222, 33, -231, 39, -249);
    g.bezierCurveTo(38, -226, 31, -207, 31, -196);
    g.quadraticCurveTo(6, -190, -31, -196.5);
    g.bezierCurveTo(-31, -208, -38, -228, -38, -252);
  };
  const thatch = (path, count, range, lit0) => {
    g.fillStyle = css('#33302F');
    g.beginPath();
    path();
    g.fill();
    g.save();
    g.beginPath();
    path();
    g.clip();
    for (let i = 0; i < count; i++) {
      const px = between(range[0], range[1]);
      const py = between(range[2], range[3]);
      const paint = ramp(
        [
          [0, '#252423'],
          [0.5, '#4A4744'],
          [1, '#8E918E'],
        ],
        lit0 - px / 70 + spread(0.5),
      );
      stroke(g, px, py, Math.PI / 2 - px * 0.018, between(7, 18), 2.3, paint, {
        alpha: 0.72,
        dry: 0.5,
        bristle: 0.85,
      });
    }
    g.restore();
  };
  const horn = (hx, hy, dx) => {
    g.strokeStyle = css('#2B2928');
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(hx - dx * 0.5, hy + 7);
    g.quadraticCurveTo(hx + dx * 0.1, hy, hx + dx * 0.45, hy - 9);
    g.stroke();
  };
  thatch(roof, 230, [-38, 39, -250, -192], 0.42);
  horn(-37.7, -251, -4);
  horn(38.7, -248, 4);
  thatch(
    () => {
      g.moveTo(-4, -262);
      g.bezierCurveTo(-1, -238, 7, -212, 21, -193.5);
      g.quadraticCurveTo(-4, -189, -28, -194.5);
      g.bezierCurveTo(-15, -212, -8, -238, -4, -262);
    },
    130,
    [-28, 21, -258, -190],
    0.5,
  );
  horn(-4, -260, 0);
  g.fillStyle = css('#B4694A');
  g.beginPath();
  g.moveTo(-4.4, -233);
  g.bezierCurveTo(-1, -218, 4, -206, 12, -195.5);
  g.quadraticCurveTo(-4, -192.5, -19.5, -196);
  g.bezierCurveTo(-12, -206, -7.5, -218, -4.4, -233);
  g.fill();
  for (const [py, w] of [
    [-199, 10],
    [-204.5, 6.4],
    [-210, 3.8],
    [-215.5, 1.6],
  ])
    for (let px = -w; px <= w; px += 3.3) {
      g.fillStyle = css(rnd() < 0.6 ? '#E8CB9B' : ink.forest);
      g.beginPath();
      g.arc(px - 4.2, py, 1, 0, 6.29);
      g.fill();
    }
  g.restore();
}

/** A narrow wooden canoe with one paddler. Origin is the waterline centre. */
export function canoe(p, g, x, y, s) {
  const { stroke, between, spread } = p;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  for (let i = 0; i < 40; i++) {
    const t = between(0, 1);
    stroke(
      g,
      spread(44) * (1 - t * 0.4),
      3 + t * 21,
      spread(0.03),
      between(10, 34) * (1 - t * 0.4),
      1.7,
      mix('#5B4438', ink.deep, t * 0.8 + spread(0.2)),
      {
        alpha: 0.5,
        dry: 0.6,
        bristle: 4,
      },
    );
  }
  g.fillStyle = css('#4B352C');
  g.beginPath();
  g.ellipse(-1, -6.5, 41, 3.4, 0, 0, 6.29);
  g.fill();
  // Paddler reduced to three quiet shapes: body, arm and woven hat.
  g.fillStyle = css(ink.terracotta);
  g.beginPath();
  g.moveTo(-17, -6);
  g.quadraticCurveTo(-18, -20, -10.5, -21);
  g.quadraticCurveTo(-3.5, -20, -4, -6);
  g.fill();
  g.fillStyle = css('#A65E43');
  g.beginPath();
  g.moveTo(-8, -20.5);
  g.quadraticCurveTo(-3.5, -19, -4, -6);
  g.lineTo(-9, -6);
  g.fill();
  g.strokeStyle = css('#7A5240');
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(-9, -17);
  g.lineTo(0.5, -12.5);
  g.stroke();
  g.fillStyle = css('#7A5240');
  g.beginPath();
  g.arc(-10, -23.6, 3.3, 0, 6.29);
  g.fill();
  g.fillStyle = css('#E1C894');
  g.beginPath();
  g.moveTo(-19, -24);
  g.quadraticCurveTo(-13, -28, -10.4, -32);
  g.quadraticCurveTo(-7, -28, -1.4, -24);
  g.quadraticCurveTo(-10, -21.6, -19, -24);
  g.fill();
  g.strokeStyle = css('#6B4838');
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-3, -19);
  g.lineTo(9, 5);
  g.stroke();
  const hull = () => {
    g.moveTo(-52, -11);
    g.quadraticCurveTo(0, 0, 51, -12);
    g.quadraticCurveTo(43, 3, 28, 4);
    g.quadraticCurveTo(0, 6, -30, 4);
    g.quadraticCurveTo(-46, 2, -52, -11);
  };
  g.fillStyle = css('#7B523B');
  g.beginPath();
  hull();
  g.fill();
  g.save();
  g.beginPath();
  hull();
  g.clip();
  for (let i = 0; i < 60; i++) {
    const py = between(-11, 5);
    stroke(
      g,
      between(-50, 50),
      py,
      spread(0.09),
      between(12, 28),
      1.8,
      mix('#B27C55', '#4B3026', smooth(-9, 5, py) + spread(0.25)),
      {
        alpha: 0.7,
        bristle: 0.9,
      },
    );
  }
  g.restore();
  g.strokeStyle = css('#E4D2AC');
  g.lineWidth = 1.7;
  g.beginPath();
  g.moveTo(-51.5, -10.6);
  g.quadraticCurveTo(0, 0.2, 50.5, -11.6);
  g.stroke();
  for (let i = 0; i < 8; i++)
    stroke(g, between(-46, 46), between(3.8, 7), 0, between(8, 26), 1.1, '#E6F0F1', {
      alpha: 0.75,
      bristle: 0.8,
      dry: 0.6,
    });
  g.restore();
}
