import type { DestinationArtwork } from './art';
import { artwork as published, general as publishedGeneral } from './art.public';
import { demoPicture } from './demo-files';

// Only the demo build resolves this module. See the alias in astro.config.mjs.
const paintings = (name: string, aim = 58): DestinationArtwork => ({
  card: { ...demoPicture(name + '-card', [420, 840, 1120], 827), aim },
  story: demoPicture(name + '-story', [480, 960], 709),
});

export const artwork: Record<string, DestinationArtwork | undefined> = {
  ...published,
  'sumbar-jam-gadang': paintings('jam-gadang', 22),
  'sumbar-danau-maninjau': paintings('danau-maninjau', 52),
  'sumbar-pantai-air-manis': paintings('pantai-air-manis'),
  'sumbar-istano-basa-pagaruyung': paintings('istano-basa-pagaruyung', 44),
  'sumbar-mentawai': paintings('mentawai'),
  'sumbar-masjid-raya-sumatera-barat': paintings('masjid-raya-sumatera-barat', 44),
  'sumbar-jembatan-siti-nurbaya': paintings('jembatan-siti-nurbaya'),
  'sumbar-candi-padang-roco': paintings('candi-padang-roco', 52),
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

/** Two of these scenes need a higher crop, so their roofs stay in the picture. */
const aims: Record<string, number | undefined> = { museum: 50, worship: 44 };

/** One scene per category. The page always calls it a general illustration. */
export const general: Record<string, DestinationArtwork | undefined> = {
  ...publishedGeneral,
  ...Object.fromEntries(categories.map((id) => [id, paintings('scene-' + id, aims[id])])),
};
