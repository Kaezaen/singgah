import type { SceneName } from '../../catalog/map';
import type { Size } from './camera';

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
/** Where a name starts, in pixels from the ground point of its marker. */
export interface Offset {
  left: number;
  top: number;
  /** The name breaks into short lines to fit. */
  narrow?: boolean;
}

// What markers cover around their ground point. Keep in step with `.point` and `.group` in explorer.css.
export const PIN: Rect = { left: -24, top: -54, right: 24, bottom: 2 };
/** The picked point is drawn larger. */
export const PICKED: Rect = { left: -30, top: -68, right: 30, bottom: 3 };
/** The cloud of a group. */
export const CLOUD: Record<SceneName, Rect> = {
  wide: { left: -45, top: -57, right: 45, bottom: 1 },
  tall: { left: -41, top: -54, right: 41, bottom: -1 },
};
const GAP = 3;

export const place = (box: Rect, x: number, y: number): Rect => ({
  left: box.left + x,
  top: box.top + y,
  right: box.right + x,
  bottom: box.bottom + y,
});
export const overlap = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
export const sized = ({ left, top }: Offset, { width, height }: Size): Rect => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

/** Below a point like the names of landmarks, then above, right and left of it. */
function sides({ width, height }: Size, pin: Rect = PIN): Offset[] {
  const middle = (pin.top + pin.bottom - height) / 2;
  return [
    { left: -width / 2, top: pin.bottom + GAP },
    { left: -width / 2, top: pin.top - GAP - height },
    { left: pin.right + GAP, top: middle },
    { left: pin.left - GAP - width, top: middle },
  ];
}

/**
 * The same four sides, plus steps along each side that keep the name against its own point. The
 * steps marked `far` go on around the corners, where a name may seem to belong to a neighbour.
 */
function positions(size: Size, pin: Rect): (Offset & { far: boolean })[] {
  const across = Math.max(0, size.width / 2 - 14);
  const along = Math.max(0, (pin.bottom - pin.top - size.height) / 2);
  const [below, above, right, left] = sides(size, pin) as [Offset, Offset, Offset, Offset];
  const near = Array.from({ length: 17 }, (_, i) => i / 8 - 1);
  const slide = (axis: 'left' | 'top', side: Offset, reach: number, corner: number) => [
    ...near.map((step) => ({ ...side, [axis]: side[axis] + step * reach, far: false })),
    ...[-1, -0.5, 0.5, 1].map((step) => ({
      ...side,
      [axis]: side[axis] + Math.sign(step) * reach + step * corner,
      far: true,
    })),
  ];
  return [
    ...[below, above].flatMap((side) => slide('left', side, across, 28)),
    ...[right, left].flatMap((side) => slide('top', side, along, size.height - 4)),
  ];
}

export interface Around {
  /** Names that are already shown. */
  names: readonly Rect[];
  markers: readonly Rect[];
}

/**
 * Finds room for the one name a visitor asked for. Keeps clear of other names first, then stays
 * inside `open`, the visible part of the map, and off `covers`, then covers as little as it can.
 * `narrow` is the size of the same name in short lines.
 */
export function placeAsked(
  size: Size,
  [x, y]: readonly [number, number],
  { names, markers }: Around,
  open: Rect,
  covers: readonly Rect[] = [],
  narrow: Size = size,
  pin: Rect = PIN,
): Offset {
  let best: Offset | undefined;
  let least = Infinity;
  for (const shape of new Set([size, narrow])) {
    const area = shape.width * shape.height;
    const usual = sides(shape, pin)[0]!;
    for (const { left, top, far } of positions(shape, pin)) {
      const box = place(sized({ left, top }, shape), x, y);
      const sum = (others: readonly Rect[]) =>
        others.reduce((total, other) => total + overlap(box, other), 0);
      const cost =
        sum(names) * 1e6 +
        (area - overlap(box, open) + sum(covers)) * 1e3 +
        sum(markers) +
        // Worth more than covering a neighbour, but less than leaving the screen.
        (far ? 3e3 : 0) +
        (shape === size ? 0 : 150) +
        // A far side has to spare a neighbour more than it costs in clarity.
        Math.hypot(left - usual.left, top - usual.top);
      if (cost < least) [best, least] = [{ left, top, narrow: shape !== size }, cost];
    }
  }
  return best!;
}

/** Adds names where they fit without touching anything. The first in the list goes first. */
export function placeFree(
  points: readonly { id: string; size: Size; at: readonly [number, number] }[],
  { names, markers }: Around,
  painting: Size,
): Map<string, Offset> {
  const taken = [...names];
  const placed = new Map<string, Offset>();
  for (const { id, size, at } of points) {
    const offset = sides(size).find((side) => {
      const box = place(sized(side, size), ...at);
      return (
        box.left >= 0 &&
        box.top >= 0 &&
        box.right <= painting.width &&
        box.bottom <= painting.height &&
        ![...taken, ...markers].some((other) => overlap(box, other) > 0)
      );
    });
    if (!offset) continue;
    placed.set(id, offset);
    taken.push(place(sized(offset, size), ...at));
  }
  return placed;
}
