import { describe, expect, it } from 'vitest';
import { maps } from '../../src/catalog/map.demo';
import type { Landmark, MapPoint, SceneName } from '../../src/catalog/map';
import {
  bound,
  cardAt,
  coverScale,
  extent,
  frame,
  home,
  MAX_ZOOM,
  sceneName,
  TAP,
  zoomAt,
  type Camera,
  type Size,
} from '../../src/features/explorer/camera';

const { scenes, landmarks, points } = maps.sumbar!;
const standing = Object.entries(landmarks) as [string, Landmark][];
const small = Object.entries(points) as [string, MapPoint][];
const views: Size[] = [
  { width: 360, height: 740 },
  { width: 390, height: 784 },
  { width: 699, height: 900 },
  { width: 700, height: 900 },
  { width: 768, height: 952 },
  { width: 1024, height: 696 },
  { width: 1440, height: 828 },
  { width: 2560, height: 1300 },
];
const sceneOf = (view: Size) => scenes[sceneName(view)];

function covers(camera: Camera, view: Size) {
  const scene = sceneOf(view);
  expect(camera.x).toBeLessThanOrEqual(0);
  expect(camera.y).toBeLessThanOrEqual(0);
  expect(camera.x + scene.width * camera.k).toBeGreaterThanOrEqual(view.width - 0.6);
  return camera.y + scene.height * camera.k;
}

describe.each(views)('camera at $width×$height', (view) => {
  const scene = sceneOf(view);
  const start = home(scene, view);

  it('fills the view without a gap at rest', () => {
    expect(covers(start, view)).toBeGreaterThanOrEqual(view.height - 0.6);
  });

  it('keeps the point under the pointer while zooming', () => {
    const point = [view.width / 2, view.height / 2] as const;
    const next = zoomAt(start, 1.5, point, scene, view);
    const unit = (c: Camera) => [(point[0] - c.x) / c.k, (point[1] - c.y) / c.k];
    expect(unit(next)[0]).toBeCloseTo(unit(start)[0]!, 6);
    expect(unit(next)[1]).toBeCloseTo(unit(start)[1]!, 6);
  });

  it('limits zoom and dragging', () => {
    const low = coverScale(scene, view);
    expect(zoomAt(start, 0.01, [0, 0], scene, view).k).toBe(low);
    expect(zoomAt(start, 99, [0, 0], scene, view).k).toBe(low * MAX_ZOOM);
    for (const far of [-1e6, 1e6]) {
      const camera = bound({ k: low * 2, x: far, y: far }, scene, view);
      expect(covers(camera, view)).toBeGreaterThanOrEqual(view.height - 0.6);
    }
  });

  it.each(standing)('shows %s clear of the card', (_id, landmark) => {
    const camera = frame(landmark, start, scene, view, cardAt(landmark, view, 254));
    covers(camera, view);
    const name = sceneName(view);
    const [left, top, width, height] = landmark.hit;
    const [x, y] = landmark.at[name];
    const box = {
      left: camera.x + (x + left) * camera.k,
      right: camera.x + (x + left + width) * camera.k,
      top: camera.y + (y + top) * camera.k,
      bottom: camera.y + (y + top + height) * camera.k,
    };
    const card = name === 'wide' ? { right: 404, bottom: 0 } : { right: 0, bottom: 260 };
    // A narrow tablet leaves less room than the widest miniature needs, so allow a small overlap.
    const spare = Math.max(0, (box.right - box.left - (view.width - card.right - 48)) / 2);
    expect(box.left).toBeGreaterThanOrEqual(-spare);
    expect(box.right).toBeLessThanOrEqual(view.width - card.right + spare);
    expect(box.bottom).toBeLessThanOrEqual(view.height - card.bottom);
    expect(box.bottom).toBeGreaterThan(box.top);
  });

  // The shortest and the tallest card on a phone, as measured in the browser.
  it.each([219, 307])('shows every point and its name clear of a card %i px tall', (tall) => {
    for (const [id, point] of small) {
      const card = cardAt(point, view, tall);
      const camera = frame(point, start, scene, view, card);
      covers(camera, view);
      const { side } = card;
      const area = extent(point, camera.k, camera.k / start.k);
      const [x, y] = point.at[sceneName(view)];
      // Near an edge the name slides over its point, so only the point needs the room.
      const left = camera.x + x * camera.k - TAP / 2;
      const top = camera.y + y * camera.k + area.top;
      expect(left, id).toBeGreaterThanOrEqual(side === 'left' ? 404 : 0);
      expect(left + TAP, id).toBeLessThanOrEqual(view.width - (side === 'right' ? 404 : 0));
      expect(top, id).toBeGreaterThanOrEqual(0);
      expect(top + area.height, id).toBeLessThanOrEqual(
        view.height - (side === 'bottom' ? tall : 0),
      );
      // Picking a place must not throw the visitor far into the map.
      expect(camera.k / start.k, id).toBeLessThan(1.35);
    }
  });
});

describe('landmark layout', () => {
  it.each(['wide', 'tall'] as SceneName[])('keeps click areas apart and inside %s', (name) => {
    const boxes = standing.map(([id, { hit, at }]) => {
      const [x, y] = [at[name][0] + hit[0], at[name][1] + hit[1]];
      return { id, x, y, right: x + hit[2], bottom: y + hit[3] };
    });
    for (const box of boxes) {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(scenes[name].width);
      expect(box.bottom).toBeLessThanOrEqual(scenes[name].height);
      for (const other of boxes) {
        if (other === box) continue;
        const apart =
          box.right <= other.x ||
          other.right <= box.x ||
          box.bottom <= other.y ||
          other.bottom <= box.y;
        expect(apart, `${box.id} meets ${other.id}`).toBe(true);
      }
    }
  });
});

describe('point layout', () => {
  const gap = (name: SceneName, [, a]: [string, MapPoint], [, b]: [string, MapPoint]) =>
    Math.hypot(a.at[name][0] - b.at[name][0], a.at[name][1] - b.at[name][1]);
  const closest = (name: SceneName) =>
    Math.min(...small.flatMap((a, i) => small.slice(i + 1).map((b) => gap(name, a, b))));

  it('needs no groups on a desktop of 1440×900', () => {
    const k = coverScale(scenes.wide, { width: 1440, height: 828 });
    expect(closest('wide') * k).toBeGreaterThanOrEqual(TAP);
  });

  it('separates every pair at the closest zoom on the smallest phone', () => {
    const k = coverScale(scenes.tall, { width: 360, height: 740 }) * MAX_ZOOM;
    expect(closest('tall') * k).toBeGreaterThanOrEqual(TAP);
  });
});
