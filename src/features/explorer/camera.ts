import type { Landmark, Scene, SceneName } from '../../catalog/map';

/** `k` is screen pixels per illustration unit. `x` and `y` place the scene's top-left corner. */
export interface Camera {
  k: number;
  x: number;
  y: number;
}
export interface Size {
  width: number;
  height: number;
}
type SceneSize = Pick<Scene, 'width' | 'height' | 'centre'>;

/** Keep in step with the media query in explorer.css. */
export const COMPACT_WIDTH = 700;
export const MAX_ZOOM = 3;

/** Space the open card may take from the map. A landmark stays outside it. */
const CARD = {
  wide: { right: 404, bottom: 0 },
  tall: { right: 0, bottom: 280 },
};
/** How far the painting may end before the screen does. Less than the shortest card hides. */
const HIDDEN = {
  wide: { right: 404, bottom: 0 },
  tall: { right: 0, bottom: 190 },
};
const MARGIN = {
  wide: { left: 24, top: 16, right: 24, bottom: 20 },
  tall: { left: 10, top: 118, right: 10, bottom: 16 },
};
/** The widest label, centred under its landmark. It keeps its size at every zoom. */
const LABEL = { width: 212, height: 42 };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const sceneName = (view: Size): SceneName => (view.width < COMPACT_WIDTH ? 'tall' : 'wide');

/** The smallest scale at which the painting still fills the view. */
export const coverScale = (scene: SceneSize, view: Size) =>
  Math.max(view.width / scene.width, view.height / scene.height);

/** Holds the scene over the view. An open card lets it slide on, because the card hides the gap. */
export function bound(camera: Camera, scene: SceneSize, view: Size, open: boolean): Camera {
  const card = open ? HIDDEN[sceneName(view)] : { right: 0, bottom: 0 };
  return {
    k: camera.k,
    x: clamp(camera.x, Math.min(0, view.width - card.right - scene.width * camera.k), 0),
    y: clamp(camera.y, Math.min(0, view.height - card.bottom - scene.height * camera.k), 0),
  };
}

/** The first view. explorer.css computes the same one, so nothing shifts when scripts arrive. */
export function home(scene: SceneSize, view: Size): Camera {
  const k = coverScale(scene, view);
  const x = view.width / 2 - scene.centre * k;
  return bound({ k, x, y: (view.height - scene.height * k) / 2 }, scene, view, false);
}

/** Scales around a point of the view, so whatever is under the pointer stays there. */
export function zoomAt(
  camera: Camera,
  factor: number,
  point: readonly [number, number],
  scene: SceneSize,
  view: Size,
  open: boolean,
): Camera {
  const low = coverScale(scene, view);
  const k = clamp(camera.k * factor, low, low * MAX_ZOOM);
  const ratio = k / camera.k;
  const [px, py] = point;
  const x = px - (px - camera.x) * ratio;
  return bound({ k, x, y: py - (py - camera.y) * ratio }, scene, view, open);
}

/** How far to move a span so that it fits between two limits. Centres it when it cannot fit. */
function shift(start: number, size: number, low: number, high: number) {
  if (size > high - low) return (low + high - size) / 2 - start;
  if (start < low) return low - start;
  return start + size > high ? high - size - start : 0;
}

function reveal(landmark: Landmark, camera: Camera, scene: SceneSize, view: Size, open: boolean) {
  const name = sceneName(view);
  const [left, top, width, height] = landmark.hit;
  const [x, y] = landmark.at[name];
  const margin = MARGIN[name];
  const card = open ? CARD[name] : { right: 0, bottom: 0 };
  const span = Math.max(width * camera.k, LABEL.width);
  const dx = shift(
    camera.x + (x + left + width / 2) * camera.k - span / 2,
    span,
    margin.left,
    view.width - card.right - margin.right,
  );
  const dy = shift(
    camera.y + (y + top) * camera.k,
    height * camera.k + LABEL.height,
    margin.top,
    view.height - card.bottom - margin.bottom,
  );
  return bound({ k: camera.k, x: camera.x + dx, y: camera.y + dy }, scene, view, open);
}

/** Moves only as far as needed to show a landmark clear of the controls and the open card. */
export function frame(
  landmark: Landmark,
  camera: Camera,
  scene: SceneSize,
  view: Size,
  open = true,
): Camera {
  let next = reveal(landmark, camera, scene, view, open);
  if (sceneName(view) === 'tall') return next;
  // The side card floats, so the map must reach the screen edge behind it. Zoom in to cover a gap.
  const [x, y] = landmark.at.wide;
  for (let i = 0; i < 6; i++) {
    const gap = view.width - next.x - scene.width * next.k;
    if (gap <= 0.5) break;
    const k = next.k + gap / scene.width + 0.004;
    const closer = { k, x: next.x + x * (next.k - k), y: next.y + y * (next.k - k) };
    next = reveal(landmark, closer, scene, view, open);
  }
  return next;
}
