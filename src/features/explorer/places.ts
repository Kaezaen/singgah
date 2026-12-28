import { artwork } from 'virtual:destination-art';
import type { Picture } from '../../catalog/art';
import type { Landmark, MapPoint, ProvinceMap } from '../../catalog/map';
import type { Fact } from '../../catalog/schema';
import { OVERDUE, type ProvinceCatalog } from '../../catalog/validate';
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
  categoryId: string;
  /** A place stands on the map as a miniature or as a point, never both. */
  landmark?: Landmark;
  point?: MapPoint;
  facts: { label: string; value: string }[];
  sources: { publisher: string; url: string }[];
}

function advice(fact?: Fact | typeof OVERDUE) {
  if (!fact) return 'Belum diverifikasi';
  return fact === OVERDUE ? 'Tanyakan ke pengelola' : fact.value;
}

/** Keeps a region together. Regions follow their first place, so the famous ones stay on top. */
function byRegion<T extends { region: string }>(entries: readonly T[]): T[] {
  const regions = [...new Set(entries.map(({ region }) => region))];
  return regions.flatMap((name) => entries.filter(({ region }) => region === name));
}

/**
 * Runs at build time only, on records already filtered for the edition. The list, the search and
 * the Tab order on the map all follow the order given here.
 */
export function explorerPlaces(
  { province, destinations }: ProvinceCatalog,
  { landmarks, points }: Pick<ProvinceMap, 'landmarks' | 'points'>,
): Place[] {
  return byRegion(destinations).map((entry) => ({
    id: entry.id,
    name: entry.name,
    kind: entry.kind === 'place' ? 'Tempat' : 'Kawasan',
    region: entry.region,
    summary: entry.summary,
    story: entry.story,
    href: destinationPath(province, entry),
    picture: artwork[entry.id]?.card,
    categoryId: entry.categoryId,
    landmark: landmarks[entry.id],
    point: landmarks[entry.id] ? undefined : points[entry.id],
    facts: [
      { label: 'Jam buka', value: advice(entry.practical?.hours) },
      { label: 'Tiket masuk', value: advice(entry.practical?.fees) },
      {
        label: 'Petunjuk arah',
        value:
          entry.kind === 'place' ? 'Menunggu titik masuk dicek' : 'Pilih tempat di kawasan ini',
      },
    ],
    sources: entry.sources.map(({ publisher, url }) => ({ publisher, url })),
  }));
}
