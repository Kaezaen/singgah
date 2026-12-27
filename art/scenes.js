/* global document, btoa */
import { phoneCover, wideCover } from './cover.js';
import { danauManinjau, jamGadang, pantaiAirManis } from './places.js';

const cover = { folder: 'src/assets/cover', quality: 0.82 };
// Demo paintings stay in their own folder, which the public build never imports.
const demo = { folder: 'src/assets/demo', quality: 0.82 };

export const scenes = {
  'cover-wide': { ...cover, paint: () => wideCover(), widths: [1440, 2400] },
  'cover-mid': { ...cover, paint: () => wideCover('mid'), widths: [960, 1920] },
  'cover-phone': { ...cover, paint: phoneCover, widths: [640, 1170] },
  'jam-gadang-wide': { ...demo, paint: () => jamGadang('wide'), widths: [640, 1280] },
  'jam-gadang-tall': { ...demo, paint: () => jamGadang('tall'), widths: [480, 960] },
  'danau-maninjau-wide': { ...demo, paint: () => danauManinjau('wide'), widths: [640, 1280] },
  'danau-maninjau-tall': { ...demo, paint: () => danauManinjau('tall'), widths: [480, 960] },
  'pantai-air-manis-wide': { ...demo, paint: () => pantaiAirManis('wide'), widths: [640, 1280] },
  'pantai-air-manis-tall': { ...demo, paint: () => pantaiAirManis('tall'), widths: [480, 960] },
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
