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

/** A point covers 44×50 pixels and stands on its tip. Keep in step with `.point a` in explorer.css. */
export const PIN: Rect = { left: -22, top: -49, right: 22, bottom: 1 };
const GAP = 3;

export const place = (box: Rect, x: number, y: number): Rect => ({
  left: box.left + x,
  top: box.top + y,
  right: box.right + x,
  bottom: box.bottom + y,
});
const overlap = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
export const sized = ({ left, top }: Offset, { width, height }: Size): Rect => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

/** Above, below, right and left of a point. */
function sides({ width, height }: Size): Offset[] {
  const middle = (PIN.top + PIN.bottom - height) / 2;
  return [
    { left: -width / 2, top: PIN.top - GAP - height },
    { left: -width / 2, top: PIN.bottom + GAP },
    { left: PIN.right + GAP, top: middle },
    { left: PIN.left - GAP - width, top: middle },
  ];
}

/**
 * The same four sides, plus steps along each side that keep the name against its own point. The
 * steps marked `far` go on around the corners, where a name may seem to belong to a neighbour.
 */
function positions(size: Size): (Offset & { far: boolean })[] {
  const across = Math.max(0, size.width / 2 - 14);
  const along = Math.max(0, (PIN.bottom - PIN.top - size.height) / 2);
  const [above, below, right, left] = sides(size) as [Offset, Offset, Offset, Offset];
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
    ...[above, below].flatMap((side) => slide('left', side, across, 28)),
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
): Offset {
  let best: Offset | undefined;
  let least = Infinity;
  for (const shape of new Set([size, narrow])) {
    const area = shape.width * shape.height;
    const usual = sides(shape)[0]!;
    for (const { left, top, far } of positions(shape)) {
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
