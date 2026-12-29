import type { Point } from '../../catalog/map';

/** One or more places that share a marker. */
export interface Marker {
  /** Sorted, so the same places always give the same marker. */
  ids: string[];
  /** The member whose ground point carries the marker, so an island group never lands on the shore. */
  on: string;
}

type Standing = Readonly<Record<string, Point>>;

const apart = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** The member with the shortest way to all others. */
function middle(ids: string[], points: Standing): string {
  let best = ids[0]!;
  let least = Infinity;
  for (const id of ids) {
    const total = ids.reduce((sum, other) => sum + apart(points[id]!, points[other]!), 0);
    if (total < least) [best, least] = [id, total];
  }
  return best;
}

/**
 * Merges the closest pair of markers and repeats, until none stand closer than `size` pixels.
 * `scale` is screen pixels per illustration unit. The order of `points` never matters.
 */
export function groupPoints(points: Standing, scale: number, size: number): Marker[] {
  const markers: Marker[] = Object.keys(points)
    .sort()
    .map((id) => ({ ids: [id], on: id }));
  for (;;) {
    let least = Infinity;
    let pair: [number, number] = [0, 0];
    for (let i = 0; i < markers.length; i++)
      for (let j = i + 1; j < markers.length; j++) {
        const gap = apart(points[markers[i]!.on]!, points[markers[j]!.on]!);
        if (gap < least) [least, pair] = [gap, [i, j]];
      }
    if (least * scale >= size) return markers;
    const [i, j] = pair;
    const ids = [...markers[i]!.ids, ...markers[j]!.ids].sort();
    markers.splice(j, 1);
    markers[i] = { ids, on: middle(ids, points) };
  }
}

/**
 * The smallest larger scale at which these places no longer share one marker, if there is one.
 * `size` tells how far apart markers stand at a scale.
 */
export function splitScale(
  points: Standing,
  ids: readonly string[],
  scale: number,
  closest: number,
  size: (scale: number) => number,
): number | undefined {
  let next = scale;
  while (next < closest) {
    next = Math.min(next * 1.05, closest);
    const together = groupPoints(points, next, size(next)).some((marker) =>
      ids.every((id) => marker.ids.includes(id)),
    );
    if (!together) return next;
  }
  return undefined;
}
