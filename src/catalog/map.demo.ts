import { demoPicture } from './demo-files';
import type { Box, ProvinceMap } from './map';
import { maps as published } from './map.public';
import { points } from './points.demo';

// Only the demo build resolves this module. See the alias in astro.config.mjs.
// Positions use the units of the paintings in art/atlas/map.js.

/** The miniatures were painted for a map of five places. Smaller, they leave room for the points. */
const MINIATURE = 0.62;
const small = (...box: Box): Box => {
  const [x, y, w, h] = box.map((side) => Math.round(side * MINIATURE));
  return [x!, y!, w!, h!];
};

const pin = (category: string) => demoPicture('pin-' + category, [44, 88, 132], 150);

export const maps: Record<string, ProvinceMap | undefined> = {
  ...published,
  sumbar: {
    scenes: {
      wide: {
        width: 1760,
        height: 1000,
        centre: 640,
        picture: demoPicture('map-wide', [1760, 3080], 1750),
      },
      tall: {
        width: 780,
        height: 1560,
        centre: 390,
        picture: demoPicture('map-tall', [780, 1170, 1560], 3120),
      },
    },
    landmarks: {
      'sumbar-danau-maninjau': {
        picture: demoPicture('danau-maninjau-mark', [460, 920], 500),
        art: small(-221, -158, 460, 250),
        hit: small(-176, -122, 352, 200),
        ring: small(-148, -52, 296, 104),
        ringOnTop: true,
        at: { wide: [470, 270], tall: [250, 440] },
      },
      'sumbar-jam-gadang': {
        picture: demoPicture('jam-gadang-mark', [250, 500], 600),
        art: small(-125, -268, 250, 300),
        hit: small(-66, -264, 132, 292),
        ring: small(-118, -39, 236, 74),
        at: { wide: [800, 400], tall: [540, 625] },
      },
      'sumbar-istano-basa-pagaruyung': {
        picture: demoPicture('istano-basa-pagaruyung-mark', [360, 720], 600),
        art: small(-180, -258, 360, 300),
        hit: small(-152, -236, 304, 276),
        ring: small(-176, -42, 352, 92),
        at: { wide: [1062, 640], tall: [505, 960] },
      },
      'sumbar-mentawai': {
        picture: demoPicture('mentawai-mark', [300, 600], 340),
        art: small(-150, -118, 300, 170),
        hit: small(-120, -58, 240, 96),
        ring: small(-149, -13, 306, 62),
        at: { wide: [252, 778], tall: [214, 1130] },
      },
      'sumbar-pantai-air-manis': {
        picture: demoPicture('pantai-air-manis-mark', [370, 740], 480),
        art: small(-170, -200, 370, 240),
        hit: small(-160, -110, 310, 144),
        ring: small(-182, -46, 344, 92),
        at: { wide: [925, 850], tall: [590, 1285] },
      },
    },
    points,
    ring: demoPicture('pin-group', [44, 88, 132], 132),
    pins: {
      building: pin('building'),
      cave: pin('cave'),
      coast: pin('coast'),
      farm: pin('farm'),
      forest: pin('forest'),
      heritage: pin('heritage'),
      island: pin('island'),
      lake: pin('lake'),
      landscape: pin('landscape'),
      museum: pin('museum'),
      spring: pin('spring'),
      village: pin('village'),
      waterfall: pin('waterfall'),
      wildlife: pin('wildlife'),
      worship: pin('worship'),
    },
  },
};
