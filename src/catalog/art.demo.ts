import type { DestinationArtwork } from './art';
import { artwork as published } from './art.public';
import { demoPicture } from './demo-files';

// Only the demo build resolves this module. See the alias in astro.config.mjs.
const paintings = (name: string): DestinationArtwork => ({
  card: demoPicture(name + '-card', [420, 840], 620),
  story: demoPicture(name + '-story', [480, 960], 709),
});

export const artwork: Record<string, DestinationArtwork | undefined> = {
  ...published,
  'sumbar-jam-gadang': paintings('jam-gadang'),
  'sumbar-danau-maninjau': paintings('danau-maninjau'),
  'sumbar-pantai-air-manis': paintings('pantai-air-manis'),
  'sumbar-istano-basa-pagaruyung': paintings('istano-basa-pagaruyung'),
  'sumbar-mentawai': paintings('mentawai'),
};
