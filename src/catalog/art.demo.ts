import type { DestinationArtwork } from './art';
import { artwork as published, general as publishedGeneral } from './art.public';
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
  'sumbar-masjid-raya-sumatera-barat': paintings('masjid-raya-sumatera-barat'),
  'sumbar-jembatan-siti-nurbaya': paintings('jembatan-siti-nurbaya'),
  'sumbar-candi-padang-roco': paintings('candi-padang-roco'),
  'sumbar-kelok-sembilan': paintings('kelok-sembilan'),
};

const categories = [
  'building',
  'cave',
  'coast',
  'farm',
  'forest',
  'heritage',
  'island',
  'lake',
  'landscape',
  'museum',
  'spring',
  'village',
  'waterfall',
  'wildlife',
  'worship',
];

/** One scene per category. The page always calls it a general illustration. */
export const general: Record<string, DestinationArtwork | undefined> = {
  ...publishedGeneral,
  ...Object.fromEntries(categories.map((id) => [id, paintings('scene-' + id)])),
};
