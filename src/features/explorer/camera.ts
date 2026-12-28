import type { Landmark, MapPoint, Point, Scene, SceneName, Spot } from '../../catalog/map';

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

/** Where the card opens. */
export type Side = 'left' | 'right' | 'bottom';
/** Space the open card may take from the map. The picked place stays outside it. */
const CARD = {
  left: { left: 404, right: 0, bottom: 0 },
  right: { left: 0, right: 404, bottom: 0 },
  bottom: { left: 0, right: 0, bottom: 280 },
};
/** How far the painting may end before the screen does. Less than the shortest card hides. */
const HIDDEN = {
  left: { right: 0, bottom: 0 },
  right: { right: 404, bottom: 0 },
  bottom: { right: 0, bottom: 190 },
};
/** Past this x in the wide scene, too little painting remains to slide a place clear of the right. */
const FAR_EAST = 1100;
const MARGIN = {
  wide: { left: 24, top: 16, right: 24, bottom: 20 },
  tall: { left: 10, top: 118, right: 10, bottom: 16 },
};
/** The largest name of each kind. Names keep their size at every zoom. */
const LABEL = { landmark: { width: 212, height: 42 }, point: { width: 228, height: 56 } };
/** Smallest comfortable tap target in CSS pixels, and the width of a point. */
export const TAP = 44;
/** A point is 44×50 and stands on its tip. Keep in step with `.point a` in explorer.css. */
const POINT = { height: 50, tip: 49 };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const spotOf = (place: { landmark?: Landmark; point?: MapPoint }): Spot | undefined =>
  place.landmark ?? place.point;

export const sceneName = (view: Size): SceneName => (view.width < COMPACT_WIDTH ? 'tall' : 'wide');

/** The card takes the side away from the place. On a phone it always rises from the bottom. */
export const eastern = (spot: Spot) => spot.at.wide[0] > FAR_EAST;
export function cardSide(spot: Spot, view: Size): Side {
  if (sceneName(view) === 'tall') return 'bottom';
  return eastern(spot) ? 'left' : 'right';
}

/** The smallest scale at which the painting still fills the view. */
export const coverScale = (scene: SceneSize, view: Size) =>
  Math.max(view.width / scene.width, view.height / scene.height);

/** Holds the scene over the view. An open card lets it slide on, because the card hides the gap. */
export function bound(camera: Camera, scene: SceneSize, view: Size, side?: Side): Camera {
  const card = side ? HIDDEN[side] : { right: 0, bottom: 0 };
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
  return bound({ k, x, y: (view.height - scene.height * k) / 2 }, scene, view);
}

/** Scales around a point of the view, so whatever is under the pointer stays there. */
export function zoomAt(
  camera: Camera,
  factor: number,
  point: readonly [number, number],
  scene: SceneSize,
  view: Size,
  side?: Side,
): Camera {
  const low = coverScale(scene, view);
  const k = clamp(camera.k * factor, low, low * MAX_ZOOM);
  const ratio = k / camera.k;
  const [px, py] = point;
  const x = px - (px - camera.x) * ratio;
  return bound({ k, x, y: py - (py - camera.y) * ratio }, scene, view, side);
}

/** How far to move a span so that it fits between two limits. Centres it when it cannot fit. */
function shift(start: number, size: number, low: number, high: number) {
  if (size > high - low) return (low + high - size) / 2 - start;
  if (start < low) return low - start;
  return start + size > high ? high - size - start : 0;
}

/**
 * The part of a miniature that answers a press, in screen pixels around its ground point. It holds
 * one tap target in the first view and grows with the map from there, as explorer.css does it.
 */
export function pressArea({ hit }: Landmark, k: number, zoom: number) {
  const [left, top, width, height] = hit;
  const [wide, tall] = [Math.max(TAP * zoom, width * k), Math.max(TAP * zoom, height * k)];
  return {
    left: (left + width / 2) * k - wide / 2,
    top: (top + height) * k - tall,
    width: wide,
    height: tall,
  };
}

/** Space a place takes around its ground point in screen pixels, name included. */
export function extent(spot: Spot, k: number, zoom: number) {
  if (!('hit' in spot)) {
    // The name of a point sits above it, that of a landmark below.
    const { width, height } = LABEL.point;
    return { left: -width / 2, top: -POINT.tip - height, width, height: height + POINT.height };
  }
  const { left, top, width, height } = pressArea(spot, k, zoom);
  const span = Math.max(width, LABEL.landmark.width);
  return {
    left: left + (width - span) / 2,
    top,
    width: span,
    height: height + LABEL.landmark.height,
  };
}

/** The part of the view that an open card leaves free. */
export function openView(view: Size, side?: Side) {
  const card = side ? CARD[side] : { left: 0, right: 0, bottom: 0 };
  return {
    left: card.left,
    top: 0,
    right: view.width - card.right,
    bottom: view.height - card.bottom,
  };
}

/** Puts a few points in the middle of the free part of the view, at a scale of its own. */
export function gather(points: readonly Point[], k: number, scene: SceneSize, view: Size): Camera {
  const { left, top, right, bottom } = MARGIN[sceneName(view)];
  const middle = (axis: 0 | 1) => {
    const all = points.map((point) => point[axis] * k);
    return (Math.min(...all) + Math.max(...all)) / 2;
  };
  const x = (left + view.width - right) / 2 - middle(0);
  // Points stand on their tips, so their pictures sit higher than the ground.
  const y = (top + view.height - bottom + POINT.height) / 2 - middle(1);
  return bound({ k, x, y }, scene, view);
}

function reveal(spot: Spot, camera: Camera, scene: SceneSize, view: Size, side?: Side) {
  const name = sceneName(view);
  const { left, top, width, height } = extent(spot, camera.k, camera.k / coverScale(scene, view));
  const [x, y] = spot.at[name];
  const margin = MARGIN[name];
  const card = side ? CARD[side] : { left: 0, right: 0, bottom: 0 };
  const dx = shift(
    camera.x + x * camera.k + left,
    width,
    card.left + margin.left,
    view.width - card.right - margin.right,
  );
  const dy = shift(
    camera.y + y * camera.k + top,
    height,
    margin.top,
    view.height - card.bottom - margin.bottom,
  );
  return bound({ k: camera.k, x: camera.x + dx, y: camera.y + dy }, scene, view, side);
}

/** Moves only as far as needed to show a place clear of the controls and the open card. */
export function frame(
  spot: Spot,
  camera: Camera,
  scene: SceneSize,
  view: Size,
  open = true,
): Camera {
  const side = open ? cardSide(spot, view) : undefined;
  let next = reveal(spot, camera, scene, view, side);
  if (side !== 'right') return next;
  // The side card floats, so the map must reach the screen edge behind it. Zoom in to cover a gap.
  const [x, y] = spot.at.wide;
  for (let i = 0; i < 6; i++) {
    const gap = view.width - next.x - scene.width * next.k;
    if (gap <= 0.5) break;
    const k = next.k + gap / scene.width + 0.004;
    const closer = { k, x: next.x + x * (next.k - k), y: next.y + y * (next.k - k) };
    next = reveal(spot, closer, scene, view, side);
  }
  return next;
}
