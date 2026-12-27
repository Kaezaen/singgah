import { demoPicture } from './demo-files';
import type { ProvinceMap } from './map';
import { maps as published } from './map.public';

// Only the demo build resolves this module. See the alias in astro.config.mjs.
// Positions use the units of the paintings in art/atlas/map.js.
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
        art: [-221, -158, 460, 250],
        hit: [-176, -122, 352, 200],
        ring: [-148, -52, 296, 104],
        ringOnTop: true,
        at: { wide: [470, 270], tall: [250, 440] },
      },
      'sumbar-jam-gadang': {
        picture: demoPicture('jam-gadang-mark', [250, 500], 600),
        art: [-125, -268, 250, 300],
        hit: [-66, -264, 132, 292],
        ring: [-118, -39, 236, 74],
        at: { wide: [800, 400], tall: [540, 625] },
      },
      'sumbar-istano-basa-pagaruyung': {
        picture: demoPicture('istano-basa-pagaruyung-mark', [360, 720], 600),
        art: [-180, -258, 360, 300],
        hit: [-152, -236, 304, 276],
        ring: [-176, -42, 352, 92],
        at: { wide: [1062, 640], tall: [505, 960] },
      },
      'sumbar-mentawai': {
        picture: demoPicture('mentawai-mark', [300, 600], 340),
        art: [-150, -118, 300, 170],
        hit: [-120, -58, 240, 96],
        ring: [-149, -13, 306, 62],
        at: { wide: [252, 778], tall: [214, 1130] },
      },
      'sumbar-pantai-air-manis': {
        picture: demoPicture('pantai-air-manis-mark', [370, 740], 480),
        art: [-170, -200, 370, 240],
        hit: [-160, -110, 310, 144],
        ring: [-182, -46, 344, 92],
        at: { wide: [925, 850], tall: [590, 1285] },
      },
    },
  },
};
