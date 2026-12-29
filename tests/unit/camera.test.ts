import { describe, expect, it } from 'vitest';
import { maps } from '../../src/catalog/map.demo';
import type { Landmark, MapPoint, SceneName } from '../../src/catalog/map';
import {
  bound,
  coverScale,
  extent,
  frame,
  home,
  MAX_ZOOM,
  openView,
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
  { width: 390, height: 844 },
  { width: 402, height: 714 },
  { width: 402, height: 874 },
  { width: 699, height: 900 },
  { width: 700, height: 900 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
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

  it('starts a phone with the lake right below the search field', () => {
    if (sceneName(view) === 'wide') return;
    const lake = start.y + 456 * start.k;
    // A tall phone would show a bare edge at the bottom, so there the map ends first.
    const end = start.y + scene.height * start.k - view.height;
    expect(Math.min(Math.abs(lake - 126), Math.abs(end))).toBeLessThan(0.01);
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
    const { camera, card } = frame(landmark, start, scene, view, 373);
    covers(camera, view);
    const name = sceneName(view);
    const [left, top, width, height] = landmark.hit[name];
    const [x, y] = landmark.at[name];
    const box = {
      left: camera.x + (x + left) * camera.k,
      right: camera.x + (x + left + width) * camera.k,
      top: camera.y + (y + top) * camera.k,
      bottom: camera.y + (y + top + height) * camera.k,
    };
    const open = openView(view, card);
    expect(box.left).toBeGreaterThanOrEqual(open.left);
    expect(box.right).toBeLessThanOrEqual(open.right);
    expect(box.bottom).toBeLessThanOrEqual(open.bottom);
    expect(box.bottom).toBeGreaterThan(box.top);
  });

  // The shortest and the tallest card on a phone, as measured in the browser.
  it.each([321, 403])('shows every point and its name clear of a card %i px tall', (tall) => {
    for (const [id, point] of small) {
      const { camera, card } = frame(point, start, scene, view, tall);
      covers(camera, view);
      const open = openView(view, card);
      const name = sceneName(view);
      const area = extent(point, name, camera.k, camera.k / start.k);
      const [x, y] = point.at[name];
      // Near an edge the name slides over to one side, so only the point needs the room.
      const left = camera.x + x * camera.k - TAP / 2;
      const top = camera.y + y * camera.k + area.top;
      expect(left, id).toBeGreaterThanOrEqual(open.left);
      expect(left + TAP, id).toBeLessThanOrEqual(open.right);
      // Nothing above the search field and the filters, or behind them.
      expect(top, id).toBeGreaterThanOrEqual(name === 'tall' ? 120 : 82);
      expect(camera.y + y * camera.k, id).toBeLessThanOrEqual(open.bottom);
      // Picking a place never zooms.
      expect(camera.k, id).toBe(start.k);
    }
  });
});

describe('the card', () => {
  const view = { width: 1440, height: 900 };
  const side = (id: string) => {
    const spot = landmarks[id] ?? points[id]!;
    return frame(spot, home(scenes.wide, view), scenes.wide, view).card.side;
  };
  it('stands on the right, and on the left for a place that cannot leave the right', () => {
    expect(side('sumbar-jam-gadang')).toBe('right');
    expect(side('sumbar-candi-padang-roco')).toBe('left');
    // A phone has one place for it.
    const phone = { width: 390, height: 844 };
    const { card } = frame(
      points['sumbar-menhir-maek']!,
      home(scenes.tall, phone),
      scenes.tall,
      phone,
    );
    expect(card.side).toBe('bottom');
  });
});

describe('landmark layout', () => {
  it.each(['wide', 'tall'] as SceneName[])('keeps click areas apart and inside %s', (name) => {
    const boxes = standing.map(([id, { hit, at }]) => {
      const [left, top, width, height] = hit[name];
      const [x, y] = [at[name][0] + left, at[name][1] + top];
      return { id, x, y, right: x + width, bottom: y + height };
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
