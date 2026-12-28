import type { Picture } from './art';

// Imported by the demo registries only, so the public build never loads or emits these files.
const files = import.meta.glob<string>('../assets/demo/*.webp', {
  eager: true,
  // Points are small enough for Vite to inline, which would repeat each one 72 times over.
  query: '?url&no-inline',
  import: 'default',
});

/** Collects the exports of one scene. `widths` run from small to large. */
export function demoPicture(name: string, widths: number[], height: number): Picture {
  const urls = widths.map((width) => {
    const url = files[`../assets/demo/${name}-${width}.webp`];
    if (!url) throw new Error(`Missing demo artwork: ${name}-${width}`);
    return url;
  });
  return {
    src: urls[0]!,
    srcSet: urls.map((url, i) => `${url} ${widths[i]}w`).join(', '),
    width: widths.at(-1)!,
    height,
  };
}
