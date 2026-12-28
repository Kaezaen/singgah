/* global document, btoa */
import { phoneCover, wideCover } from './cover.js';
import * as cards from './atlas/cards.js';
import * as general from './atlas/general.js';
import * as landmarks from './atlas/landmarks.js';
import { mapTall, mapWide } from './atlas/map.js';
import { pins } from './atlas/pins.js';
import { places } from './atlas/places.js';

const cover = { folder: 'src/assets/cover', quality: 0.82 };
// Demo paintings stay in their own folder, which the public build never imports.
const demo = { folder: 'src/assets/demo', quality: 0.82 };

// The map covers the whole screen, so it trades a little fidelity for transfer size.
const map = { ...demo, quality: 0.74 };
const atlas = (paint) => () => ({ page: { canvas: paint().c } });

/** Each destination has a map miniature, a framed card and a full picture for its story. */
function destination(name, key, width) {
  return {
    [`${name}-mark`]: { ...demo, paint: atlas(landmarks[key]), widths: [width, width * 2] },
    ...views(name, cards[key]),
  };
}

/** The framed scene of a card and the full scene of a story page. */
function views(name, paint) {
  return {
    [`${name}-card`]: { ...demo, paint: atlas(() => paint(true)), widths: [420, 840] },
    [`${name}-story`]: { ...demo, paint: atlas(() => paint(false)), widths: [480, 960] },
  };
}

/** One scene per category, for places without a painting of their own. */
const categories = Object.assign(
  {},
  ...Object.entries(general).map(([category, paint]) => views(`scene-${category}`, paint)),
);

/** Own scenes for places that keep their small point on the map. */
const pointed = Object.assign(
  {},
  ...Object.entries(places).map(([slug, paint]) => views(slug, paint)),
);

// Location points stay 44 CSS pixels wide at every zoom, on screens of up to three pixels each.
const points = Object.fromEntries(
  Object.entries(pins).map(([category, paint]) => [
    `pin-${category}`,
    { ...demo, quality: 0.9, paint: atlas(paint), widths: [44, 88, 132] },
  ]),
);

export const scenes = {
  'cover-wide': { ...cover, paint: () => wideCover(), widths: [1440, 2400] },
  'cover-mid': { ...cover, paint: () => wideCover('mid'), widths: [960, 1920] },
  'cover-phone': { ...cover, paint: phoneCover, widths: [640, 1170] },
  'map-wide': { ...map, paint: atlas(mapWide), widths: [1760, 3080] },
  'map-tall': { ...map, paint: atlas(mapTall), widths: [780, 1170, 1560] },
  ...destination('jam-gadang', 'jamGadang', 250),
  ...destination('danau-maninjau', 'danauManinjau', 460),
  ...destination('pantai-air-manis', 'pantaiAirManis', 370),
  ...destination('istano-basa-pagaruyung', 'istanoPagaruyung', 360),
  ...destination('mentawai', 'mentawai', 300),
  ...points,
  ...categories,
  ...pointed,
};

/** Paints a scene once, then halves it down to each delivery width as WebP. */
export async function exportScene({ paint, quality, widths }) {
  const { canvas } = paint().page;
  const files = [];
  for (const width of widths) {
    let source = canvas;
    while (source.width / 2 >= width) source = resize(source, source.width / 2);
    if (source.width !== width) source = resize(source, width);
    const blob = await new Promise((done) => source.toBlob(done, 'image/webp', quality));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let text = '';
    for (let i = 0; i < bytes.length; i += 8192)
      text += String.fromCharCode(...bytes.subarray(i, i + 8192));
    files.push({ width: source.width, height: source.height, base64: btoa(text) });
  }
  return files;
}

function resize(source, width) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round((source.height * width) / source.width);
  const g = canvas.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}
