import { artwork } from 'virtual:destination-art';
import type { Picture } from '../../catalog/art';
import type { Landmark, MapPoint, ProvinceMap } from '../../catalog/map';
import type { ProvinceCatalog } from '../../catalog/validate';
import { membersOf, visit, type Visit } from '../../catalog/visit';
import { destinationPath } from '../../utils/routes';

/** What the explorer needs to know about one entry. Everything here is sent to the browser. */
export interface Place extends Visit {
  id: string;
  name: string;
  region: string;
  summary: string;
  story: string;
  href: string;
  picture?: Picture;
  categoryId: string;
  /** A place stands on the map as a landmark or as a point, never both. */
  landmark?: Landmark;
  point?: MapPoint;
  sources: { publisher: string; url: string }[];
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
    region: entry.region,
    summary: entry.summary,
    story: entry.story,
    href: destinationPath(province, entry),
    picture: artwork[entry.id]?.card,
    categoryId: entry.categoryId,
    landmark: landmarks[entry.id],
    point: landmarks[entry.id] ? undefined : points[entry.id],
    ...visit(entry, membersOf(entry, destinations)),
    sources: entry.sources.map(({ publisher, url }) => ({ publisher, url })),
  }));
}
