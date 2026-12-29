import { describe, expect, it } from 'vitest';
import { maps } from '../../src/catalog/map.demo';
import type { Landmark, Point } from '../../src/catalog/map';
import { coverScale, sceneName } from '../../src/features/explorer/camera';
import { groupPoints } from '../../src/features/explorer/groups';
import type { Rect } from '../../src/features/explorer/names';
import { atSea, settle, spacing } from '../../src/features/explorer/settle';

const { scenes, landmarks, points: registry, shore } = maps.sumbar!;
const VIEWS: [number, number][] = [
  [360, 740],
  [375, 667],
  [390, 844],
  [402, 714],
  [402, 874],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
];
/** Letters in each name, which stand in for its measured width. */
const NAMES: Record<string, number> = {
  'sumbar-danau-maninjau': 14,
  'sumbar-jam-gadang': 10,
  'sumbar-istano-basa-pagaruyung': 22,
  'sumbar-mentawai': 18,
  'sumbar-pantai-air-manis': 16,
};
const box = (left: number, top: number, right: number, bottom: number): Rect => ({
  left,
  top,
  right,
  bottom,
});

function setting(width: number, height: number) {
  const name = sceneName({ width, height });
  const scene = scenes[name];
  const scale = coverScale(scene, { width, height });
  const walls = (Object.entries(landmarks) as [string, Landmark][]).flatMap(([id, mark]) => {
    const [x, y] = mark.at[name];
    const [left, top, wide, tall] = mark.hit[name];
    const half = NAMES[id]! * (name === 'tall' ? 3.9 : 4.3) + 15;
    const middle = (x + left + wide / 2) * scale;
    const foot = (y + top + tall) * scale;
    return [
      ...mark.outline[name].map(([l, t, w, h]) =>
        box((x + l) * scale + 5, (y + t) * scale + 4, (x + l + w) * scale - 5, (y + t + h) * scale),
      ),
      box(middle - half, foot, middle + half, foot + 32),
    ];
  });
  const points = Object.fromEntries(
    Object.entries(registry).map(([id, point]) => [id, point!.at[name]]),
  );
  return {
    points,
    markers: groupPoints(points, scale, spacing(name, 1)),
    room: {
      scale,
      shore: shore[name],
      walls,
      field: box(
        44,
        name === 'tall' ? 400 * scale : 192,
        scene.width * scale - 44,
        scene.height * scale - 12,
      ),
      half: name === 'tall' ? 36 : 40,
    },
  };
}

describe('room between markers', () => {
  it('shrinks from the first view to a tap target', () => {
    expect(spacing('tall', 1)).toBe(92);
    expect(spacing('wide', 1)).toBe(78);
    expect(spacing('tall', 3)).toBe(48);
    expect(spacing('wide', 1.5)).toBeLessThan(78);
  });
});

describe.each(VIEWS)('markers at %i×%i', (width, height) => {
  const { points, markers, room } = setting(width, height);
  const { found, moved, stuck } = settle(markers, points, room);

  it('stand clear of landmarks, names and each other', () => {
    expect(stuck.size).toBe(0);
    for (const marker of markers) {
      const [x, y] = found.get(marker.on)!;
      const [side, above] = marker.ids.length > 1 ? [room.half, 48] : [24, 54];
      for (const wall of room.walls)
        expect(
          x + side > wall.left &&
            x - side < wall.right &&
            y + 6 > wall.top &&
            y - above < wall.bottom,
        ).toBe(false);
      for (const [other, [ox, oy]] of found)
        if (other !== marker.on) expect(Math.hypot(ox - x, oy - y)).toBeGreaterThan(52);
    }
  });

  it('keep islands at sea and towns on land', () => {
    for (const { on } of markers) {
      const [x, y] = found.get(on)!;
      expect(atSea([x / room.scale, y / room.scale], room.shore)).toBe(
        atSea(points[on]!, room.shore),
      );
    }
  });

  it('do not depend on the order of the markers', () => {
    expect(settle([...markers].reverse(), points, room)).toEqual({ found, moved, stuck });
  });
});

describe('stepping aside', () => {
  const room = {
    scale: 1,
    // The sea ends at x 500, all the way down.
    shore: [
      [0, 500],
      [1000, 500],
    ] as [number, number][],
    walls: [] as Rect[],
    field: box(0, 0, 1000, 1000),
    half: 40,
  };
  const points: Record<string, Point> = { a: [520, 500], b: [530, 500], c: [700, 500] };
  const group = { ids: ['a', 'b'], on: 'a' };
  const single = { ids: ['c'], on: 'c' };

  it('leaves everything on its ground while nothing is in the way', () => {
    const { found, moved } = settle([group, single], points, room);
    expect(moved.size).toBe(0);
    expect(found.get('a')).toEqual([520, 500]);
    expect(found.get('c')).toEqual([700, 500]);
  });

  it('moves a single place for a name, but not for a group', () => {
    const near = { ...points, c: [560, 500] as Point };
    expect(settle([group, single], near, room).found.get('c')).toEqual([560, 500]);
    const walls = [box(690, 440, 800, 480)];
    const [x, y] = settle([single], points, { ...room, walls }).found.get('c')!;
    expect(x + 24 <= 690 || x - 24 >= 800 || y - 54 >= 480 || y + 6 <= 440).toBe(true);
  });

  it('says that a place moved, even straight down', () => {
    // A wall above and one on each side leave only the way down.
    const walls = [box(600, 400, 800, 450), box(600, 450, 676, 600), box(724, 450, 800, 600)];
    const { found, moved } = settle([single], points, { ...room, walls });
    expect(found.get('c')![0]).toBeCloseTo(700, 6);
    expect(found.get('c')![1]).toBeGreaterThan(500);
    expect([...moved]).toEqual(['c']);
  });

  it('says so when a group finds no room on its side of the shore', () => {
    const walls = [box(500, 0, 1000, 1000)];
    const { found, stuck } = settle([group], points, { ...room, walls });
    expect([...stuck]).toEqual(['a']);
    expect(found.get('a')).toEqual([520, 500]);
  });
});
