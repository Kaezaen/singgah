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

/** Keep in step with the media queries in explorer.css. */
export const COMPACT_WIDTH = 700;
const NARROW_WIDTH = 900;
export const MAX_ZOOM = 3;

/** An open card. On a phone it rises from the bottom and `tall` is how much of the view it takes. */
export interface Card {
  side: 'left' | 'right' | 'bottom';
  tall: number;
}
/** Stands in for `tall` until the page has measured the card. No card is shorter. */
export const SHORT_CARD = 300;
/** Width of a card at the side. */
const panel = (view: Size) => (view.width < NARROW_WIDTH ? 340 : 404);
/** The painting may end behind the card, but not as high as its round corners. */
const CORNER = 30;

/** On a phone the lake, 456 units down, starts right below the search field. */
const LAKE = { y: 456, below: 126 };
/** Height of a landmark name with its gap, and the widest name. */
const NAME = { width: 204, height: 40 };
/** Smallest comfortable tap target in CSS pixels. */
export const TAP = 44;
/** Room for a picked point and its name, in CSS pixels around the ground point. */
const POINT = { left: -90, top: -66, width: 180, height: 110 };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const spotOf = (place: { landmark?: Landmark; point?: MapPoint }): Spot | undefined =>
  place.landmark ?? place.point;

export const sceneName = (view: Size): SceneName => (view.width < COMPACT_WIDTH ? 'tall' : 'wide');

/** The smallest scale at which the painting still fills the view. */
export const coverScale = (scene: SceneSize, view: Size) =>
  Math.max(view.width / scene.width, view.height / scene.height);

/** Holds the scene over the view. A card on a phone lets it end behind the card. */
export function bound(camera: Camera, scene: SceneSize, view: Size, card?: Card): Camera {
  const hidden = card?.side === 'bottom' ? card.tall - CORNER : 0;
  return {
    k: camera.k,
    x: clamp(camera.x, Math.min(0, view.width - scene.width * camera.k), 0),
    y: clamp(camera.y, Math.min(0, view.height - hidden - scene.height * camera.k), 0),
  };
}

/** The first view. explorer.css computes the same one, so nothing shifts when scripts arrive. */
export function home(scene: SceneSize, view: Size): Camera {
  const k = coverScale(scene, view);
  const x = view.width / 2 - scene.centre * k;
  const y =
    sceneName(view) === 'tall' ? LAKE.below - LAKE.y * k : (view.height - scene.height * k) / 2;
  return bound({ k, x, y }, scene, view);
}

/** Scales around a point of the view, so whatever is under the pointer stays there. */
export function zoomAt(
  camera: Camera,
  factor: number,
  point: readonly [number, number],
  scene: SceneSize,
  view: Size,
  card?: Card,
): Camera {
  const low = coverScale(scene, view);
  const k = clamp(camera.k * factor, low, low * MAX_ZOOM);
  const ratio = k / camera.k;
  const [px, py] = point;
  const x = px - (px - camera.x) * ratio;
  return bound({ k, x, y: py - (py - camera.y) * ratio }, scene, view, card);
}

/** How far to move a span so that it fits between two limits. Centres it when it cannot fit. */
function shift(start: number, size: number, low: number, high: number) {
  if (size > high - low) return (low + high - size) / 2 - start;
  if (start < low) return low - start;
  return start + size > high ? high - size - start : 0;
}

/**
 * The part of a landmark that answers a press, in screen pixels around its ground point. It holds
 * one tap target in the first view and grows with the map from there, as explorer.css does it.
 */
export function pressArea({ hit }: Landmark, name: SceneName, k: number, zoom: number) {
  const [left, top, width, height] = hit[name];
  const [wide, tall] = [Math.max(TAP * zoom, width * k), Math.max(TAP * zoom, height * k)];
  return {
    left: (left + width / 2) * k - wide / 2,
    top: (top + height) * k - tall,
    width: wide,
    height: tall,
  };
}

/** Space a place takes around its ground point in screen pixels, name included. */
export function extent(spot: Spot, name: SceneName, k: number, zoom: number) {
  if (!('hit' in spot)) return POINT;
  const { left, top, width, height } = pressArea(spot, name, k, zoom);
  const span = Math.max(width, NAME.width);
  return { left: left + (width - span) / 2, top, width: span, height: height + NAME.height };
}

/** The part of the view that an open card leaves free. */
export function openView(view: Size, card?: Card) {
  return {
    left: card?.side === 'left' ? panel(view) + 24 : 0,
    top: 0,
    right: view.width - (card?.side === 'right' ? panel(view) + 28 : 0),
    bottom: view.height - (card?.side === 'bottom' ? card.tall : 0),
  };
}

/** The part of the view that neither a card nor a control covers. */
export function clearView(view: Size, card?: Card) {
  const { width, height } = view;
  if (sceneName(view) === 'tall')
    return { left: 10, top: 134, right: width - 10, bottom: height - (card ? card.tall + 8 : 84) };
  // Beside an open card the zoom buttons stand at the free side, or hide when there is no room.
  const edge = card && width < NARROW_WIDTH ? 24 : 84;
  return {
    left: card?.side === 'left' ? panel(view) + 44 : edge,
    top: 150,
    right: width - (card?.side === 'right' ? panel(view) + 58 : card ? edge : 24),
    bottom: height - 20,
  };
}

/** Puts a few points in the middle of the clear part of the view, at a scale of its own. */
export function gather(points: readonly Point[], k: number, scene: SceneSize, view: Size): Camera {
  const { left, top, right, bottom } = clearView(view);
  const middle = (axis: 0 | 1) => {
    const all = points.map((point) => point[axis] * k);
    return (Math.min(...all) + Math.max(...all)) / 2;
  };
  const x = (left + right) / 2 - middle(0);
  // Points stand on their tips, so their pictures sit higher than the ground.
  const y = (top + bottom + 54) / 2 - middle(1);
  return bound({ k, x, y }, scene, view);
}

/** Moves only as far as needed to show a place clear of the controls and the open card. */
export function reveal(
  spot: Spot,
  camera: Camera,
  scene: SceneSize,
  view: Size,
  card?: Card,
): Camera {
  const name = sceneName(view);
  const { k } = camera;
  const { left, top, width, height } = extent(spot, name, k, k / coverScale(scene, view));
  const [x, y] = spot.at[name];
  const clear = clearView(view, card);
  const dx = shift(camera.x + x * k + left, width, clear.left, clear.right);
  const dy = shift(camera.y + y * k + top, height, clear.top, clear.bottom);
  return bound({ k, x: camera.x + dx, y: camera.y + dy }, scene, view, card);
}

/**
 * Opens a card and brings its place clear of it. The card stands on the right, unless too little
 * map remains there to slide the place out from under it. Then it stands on the left.
 */
export function frame(
  spot: Spot,
  camera: Camera,
  scene: SceneSize,
  view: Size,
  tall = SHORT_CARD,
): { camera: Camera; card: Card } {
  const name = sceneName(view);
  const open = (side: Card['side']) => {
    const card = { side, tall };
    const next = reveal(spot, camera, scene, view, card);
    const { left, width } = extent(spot, name, next.k, next.k / coverScale(scene, view));
    const start = next.x + spot.at[name][0] * next.k + left;
    const clear = clearView(view, card);
    // How much of the place stays outside the clear part, on both sides together.
    const outside = Math.max(0, clear.left - start) + Math.max(0, start + width - clear.right);
    return { camera: next, card, outside };
  };
  if (name === 'tall') return open('bottom');
  const [right, left] = [open('right'), open('left')];
  return right.outside <= left.outside + 1 ? right : left;
}
