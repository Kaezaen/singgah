import type { Crop, DestinationArtwork } from './art';
import { artwork as published } from './art.public';

// Only the demo build resolves this module. See the alias in astro.config.mjs.
const files = import.meta.glob<string>('../assets/demo/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

function crop(name: string, small: number, width: number, height: number): Crop {
  const [low, high] = [small, width].map((size) => {
    const url = files[`../assets/demo/${name}-${size}.webp`];
    if (!url) throw new Error(`Missing demo artwork: ${name}-${size}`);
    return url;
  });
  return { src: low!, srcSet: `${low} ${small}w, ${high} ${width}w`, width, height };
}

const painting = (name: string): DestinationArtwork => ({
  wide: crop(name + '-wide', 640, 1280, 582),
  tall: crop(name + '-tall', 480, 960, 728),
});

export const artwork: Record<string, DestinationArtwork | undefined> = {
  ...published,
  'sumbar-jam-gadang': painting('jam-gadang'),
  'sumbar-danau-maninjau': painting('danau-maninjau'),
  'sumbar-pantai-air-manis': painting('pantai-air-manis'),
};
