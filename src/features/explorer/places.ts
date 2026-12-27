import { artwork } from 'virtual:destination-art';
import type { Picture } from '../../catalog/art';
import type { Landmark } from '../../catalog/map';
import type { ProvinceCatalog } from '../../catalog/validate';
import { destinationPath } from '../../utils/routes';

/** What the explorer needs to know about one entry. Everything here is sent to the browser. */
export interface Place {
  id: string;
  name: string;
  kind: 'Tempat' | 'Kawasan';
  region: string;
  summary: string;
  story: string;
  href: string;
  picture?: Picture;
  landmark?: Landmark;
  facts: { label: string; value: string }[];
  sources: { publisher: string; url: string }[];
}

const UNKNOWN = 'Belum diverifikasi';

/** Runs at build time only, on records already filtered for the edition. */
export function explorerPlaces(
  { province, destinations }: ProvinceCatalog,
  landmarks: Record<string, Landmark | undefined>,
): Place[] {
  return destinations.map((entry) => ({
    id: entry.id,
    name: entry.name,
    kind: entry.kind === 'place' ? 'Tempat' : 'Kawasan',
    region: entry.region,
    summary: entry.summary,
    story: entry.story,
    href: destinationPath(province, entry),
    picture: artwork[entry.id]?.card,
    landmark: landmarks[entry.id],
    facts: [
      { label: 'Jam buka', value: entry.practical?.hours?.value ?? UNKNOWN },
      { label: 'Tiket masuk', value: entry.practical?.fees?.value ?? UNKNOWN },
      {
        label: 'Petunjuk arah',
        value:
          entry.kind === 'place' ? 'Menunggu titik masuk dicek' : 'Pilih tempat di kawasan ini',
      },
    ],
    sources: entry.sources.map(({ publisher, url }) => ({ publisher, url })),
  }));
}
