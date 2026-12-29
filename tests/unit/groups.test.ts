import { describe, expect, it } from 'vitest';
import { maps } from '../../src/catalog/map.demo';
import type { Point } from '../../src/catalog/map';
import { coverScale, gather, MAX_ZOOM, sceneName, TAP } from '../../src/features/explorer/camera';
import { groupPoints, splitScale } from '../../src/features/explorer/groups';
import { PIN, place, placeAsked, placeFree, sized } from '../../src/features/explorer/names';
import { spacing } from '../../src/features/explorer/settle';

const { scenes, points } = maps.sumbar!;
const sizes = (points: Record<string, Point>, scale: number) =>
  groupPoints(points, scale, TAP).map(({ ids }) => ids.length);
const shuffled = <T>(items: T[], seed: number) =>
  items
    .map(
      (item, i) =>
        [
          Math.sin((i + 1) * seed) * 1e4 - Math.floor(Math.sin((i + 1) * seed) * 1e4),
          item,
        ] as const,
    )
    .sort(([a], [b]) => a - b)
    .map(([, item]) => item);

const views = [
  { width: 360, height: 740, markers: 10 },
  { width: 390, height: 844, markers: 12 },
  { width: 768, height: 1024, markers: 38 },
  { width: 1024, height: 768, markers: 28 },
  { width: 1440, height: 900, markers: 31 },
];

describe('groups', () => {
  it('merges below one tap target and never at exactly one', () => {
    expect(sizes({ a: [0, 0], b: [TAP, 0] }, 1)).toEqual([1, 1]);
    expect(sizes({ a: [0, 0], b: [TAP - 0.001, 0] }, 1)).toEqual([2]);
    // The same two places part once the zoom brings them to the boundary.
    expect(sizes({ a: [0, 0], b: [TAP / 2, 0] }, 1.999)).toEqual([2]);
    expect(sizes({ a: [0, 0], b: [TAP / 2, 0] }, 2)).toEqual([1, 1]);
  });

  it('takes the closest pair first and measures again from the merged marker', () => {
    // b and c merge on b, which leaves a and d a full tap target away.
    const row: Record<string, Point> = { a: [0, 0], b: [44, 0], c: [60, 0], d: [100, 0] };
    expect(groupPoints(row, 1, TAP)).toEqual([
      { ids: ['a'], on: 'a' },
      { ids: ['b', 'c'], on: 'b' },
      { ids: ['d'], on: 'd' },
    ]);
  });

  it('keeps one marker for places on the same spot, and none for no places', () => {
    expect(sizes({ a: [5, 5], b: [5, 5], c: [5, 5] }, 9)).toEqual([3]);
    expect(groupPoints({}, 1, TAP)).toEqual([]);
  });

  describe.each(views)('at $width×$height', (view) => {
    const name = sceneName(view);
    const scale = coverScale(scenes[name], view);
    const standing = Object.fromEntries(
      Object.entries(points).map(([id, point]) => [id, point!.at[name]]),
    );
    const room = spacing(name, 1);
    const size = (k: number) => spacing(name, k / scale);
    const markers = groupPoints(standing, scale, room);

    it('holds every place once, on the ground of a member, with room between markers', () => {
      expect(markers).toHaveLength(view.markers);
      expect(markers.flatMap(({ ids }) => ids).sort()).toEqual(Object.keys(points).sort());
      for (const { ids, on } of markers) expect(ids).toContain(on);
      markers.forEach((a, i) =>
        markers.slice(i + 1).forEach((b) => {
          const [from, to] = [standing[a.on]!, standing[b.on]!];
          const gap = Math.hypot(from[0] - to[0], from[1] - to[1]) * scale;
          expect(gap, `${a.on} and ${b.on}`).toBeGreaterThanOrEqual(room);
        }),
      );
    });

    it('does not depend on the order of the places', () => {
      for (const seed of [3, 7, 11])
        expect(
          groupPoints(Object.fromEntries(shuffled(Object.entries(standing), seed)), scale, room),
        ).toEqual(markers);
    });

    it('splits every group within the zoom limit and keeps its members in view', () => {
      for (const { ids } of markers.filter(({ ids }) => ids.length > 1)) {
        const next = splitScale(standing, ids, scale, scale * MAX_ZOOM, size)!;
        expect(next, ids.join()).toBeGreaterThan(scale);
        const parts = groupPoints(standing, next, size(next));
        expect(parts.some((part) => ids.every((id) => part.ids.includes(id)))).toBe(false);
        const camera = gather(
          ids.map((id) => standing[id]!),
          next,
          scenes[name],
          view,
        );
        for (const id of ids) {
          const [x, y] = standing[id]!;
          expect(camera.x + x * next, id).toBeGreaterThanOrEqual(0);
          expect(camera.x + x * next, id).toBeLessThanOrEqual(view.width);
          expect(camera.y + y * next, id).toBeGreaterThanOrEqual(0);
          expect(camera.y + y * next, id).toBeLessThanOrEqual(view.height);
        }
      }
    });

    it('leaves no group at the closest zoom', () => {
      const closest = scale * MAX_ZOOM;
      expect(groupPoints(standing, closest, size(closest))).toHaveLength(72);
    });
  });

  it('says so when a group stays together at the closest zoom', () => {
    const pair: Record<string, Point> = { a: [0, 0], b: [10, 0] };
    const size = () => TAP;
    expect(splitScale(pair, ['a', 'b'], 1, 4.39, size)).toBeUndefined();
    expect(splitScale(pair, ['a', 'b'], 1, 4.4, size)).toBe(4.4);
    expect(splitScale(pair, ['a', 'b'], 4, 4, size)).toBeUndefined();
  });
});

describe('names', () => {
  const size = { width: 120, height: 28 };
  const open = { left: 0, top: 0, right: 1000, bottom: 1000 };
  const touches = (a: ReturnType<typeof place>, b: typeof a) =>
    a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const asked = (names: (typeof open)[], markers: (typeof open)[] = [], x = 500, y = 500) =>
    place(sized(placeAsked(size, [x, y], { names, markers }, open), size), x, y);

  it('stands below its point when nothing is in the way', () => {
    expect(asked([])).toEqual({ left: 440, top: 505, right: 560, bottom: 533 });
  });

  it('gives way to a landmark name on any side', () => {
    for (const [left, top] of [
      [400, 400],
      [400, 505],
      [300, 440],
      [530, 440],
      [460, 420],
    ] as const) {
      const landmark = { left, top, right: left + 200, bottom: top + 42 };
      expect(touches(asked([landmark]), landmark), `${left},${top}`).toBe(false);
    }
  });

  it('would rather cover a neighbour than a name', () => {
    const point = place(PIN, 500, 440);
    const name = { left: 300, top: 500, right: 700, bottom: 600 };
    const box = asked([name], [point]);
    expect(touches(box, name)).toBe(false);
  });

  it('stays inside the open part of the map', () => {
    const box = asked([], [], 10, 990);
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.bottom).toBeLessThanOrEqual(1000);
  });

  it('breaks into short lines when one line would leave the screen', () => {
    const long = { width: 220, height: 28 };
    const short = { width: 110, height: 47 };
    const phone = { left: 0, top: 0, right: 360, bottom: 700 };
    // Names above and below leave only the narrow space on the left.
    const names = [
      { left: 0, top: 380, right: 360, bottom: 448 },
      { left: 0, top: 502, right: 360, bottom: 560 },
    ];
    const at = [150, 500] as const;
    const offset = placeAsked(long, at, { names, markers: [] }, phone, [], short);
    expect(offset.narrow).toBe(true);
    const box = place(sized(offset, short), ...at);
    expect(box.left).toBeGreaterThanOrEqual(0);
    for (const name of names) expect(touches(box, name)).toBe(false);
    // With room to spare it stays in one line.
    expect(placeAsked(long, [180, 300], { names: [], markers: [] }, phone, [], short).narrow).toBe(
      false,
    );
  });

  it('adds a free name only where it touches nothing', () => {
    const at = (x: number, y: number) => ({ id: `${x}`, size, at: [x, y] as const });
    const painting = { width: 1000, height: 1000 };
    const alone = placeFree([at(500, 500)], { names: [], markers: [] }, painting);
    expect(alone.get('500')).toEqual({ left: -60, top: 5 });
    // Walled in on all sides.
    const wall = { left: 380, top: 380, right: 620, bottom: 620 };
    expect(placeFree([at(500, 500)], { names: [wall], markers: [] }, painting).size).toBe(0);
    // Two neighbours never share the same room.
    const both = placeFree([at(500, 500), at(560, 500)], { names: [], markers: [] }, painting);
    const [a, b] = [500, 560].map((x) => place(sized(both.get(`${x}`)!, size), x, 500));
    expect(touches(a!, b!)).toBe(false);
  });
});
