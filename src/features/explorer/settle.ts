import type { Point, SceneName, Shore } from '../../catalog/map';
import type { Marker } from './groups';
import type { Rect } from './names';

/** Room between two markers in the first view, in CSS pixels. A phone gets fewer and larger groups. */
const ROOM: Record<SceneName, number> = { wide: 78, tall: 92 };
/** Room between two markers once the visitor has zoomed in. Never less than a tap target. */
const CLOSE = 48;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Markers stand far apart at first sight and closer together as the visitor zooms in. */
export const spacing = (scene: SceneName, zoom: number) =>
  ROOM[scene] + (CLOSE - ROOM[scene]) * clamp((zoom - 1) / 1.1, 0, 1);

/** Says whether a ground point lies west of the shoreline, so in the sea or on an island. */
export function atSea([x, y]: Point, shore: Shore): boolean {
  let i = 1;
  while (i < shore.length - 1 && shore[i]![0] < y) i++;
  const [fromY, fromX] = shore[i - 1]!;
  const [toY, toX] = shore[i]!;
  return x < fromX + ((toX - fromX) * (y - fromY)) / (toY - fromY);
}

export interface Room {
  /** Screen pixels per illustration unit. */
  scale: number;
  shore: Shore;
  /** Landmarks, their names and the picked place, in screen pixels from the corner of the painting. */
  walls: readonly Rect[];
  /** Where markers may stand, in the same pixels. */
  field: Rect;
  /** Half the width of the picture of a group. */
  half: number;
}

export interface Settled {
  found: Map<string, Point>;
  /** Markers that left their painted ground. */
  moved: Set<string>;
  /** Markers that found no room and stay where they were. */
  stuck: Set<string>;
}

const STEP = 5;
const REACH = 220;
const TURNS = 24;
/** What a point covers: half its width and its height above the ground. */
const PIN = { side: 24, top: 54 };
/** The top of a cloud is soft, so a little of it may touch something. */
const CLOUD_TOP = 48;
type Reach = typeof PIN;
/** Least distance between two ground points. Clouds may stand a little closer side by side. */
const APART = 52;

/**
 * Finds a ground point for every marker. A group that touches a landmark, a name or another marker
 * takes the nearest free spot on its own side of the shoreline, so an island group never lands on
 * the beach. A single place moves only for a landmark or a name. Pure, and the order of `markers`
 * never matters. Counts in pixels from the corner of the painting.
 */
export function settle(
  markers: readonly Marker[],
  points: Readonly<Record<string, Point>>,
  { scale, shore, walls, field, half }: Room,
): Settled {
  const blocked = ([x, y]: Point, { side, top }: Reach) =>
    walls.some(
      (wall) =>
        x + side > wall.left && x - side < wall.right && y + 6 > wall.top && y - top < wall.bottom,
    );
  const placed: { at: Point; group: boolean }[] = [];
  const free = (at: Point, reach: Reach, group: boolean) =>
    !blocked(at, reach) &&
    at[0] > field.left &&
    at[0] < field.right &&
    at[1] > field.top &&
    at[1] < field.bottom &&
    placed.every(
      (other) =>
        Math.hypot(
          (other.at[0] - at[0]) * (group && other.group ? 0.7 : 0.85),
          other.at[1] - at[1],
        ) > APART,
    );
  const nearest = (from: Point, reach: Reach, group: boolean, sea: boolean) => {
    if (free(from, reach, group)) return from;
    for (let away = STEP; away < REACH; away += STEP)
      for (let turn = 0; turn < TURNS; turn++) {
        const angle = (turn * 2 * Math.PI) / TURNS;
        const at: Point = [from[0] + Math.cos(angle) * away, from[1] + Math.sin(angle) * away];
        if (free(at, reach, group) && atSea([at[0] / scale, at[1] / scale], shore) === sea)
          return at;
      }
    return undefined;
  };

  // First the places on their own ground, then the groups that stand free, then all that must move.
  const queue = markers
    .map((marker) => {
      const [x, y] = points[marker.on]!;
      const from: Point = [x * scale, y * scale];
      const group = marker.ids.length > 1;
      const reach = group ? { side: half, top: CLOUD_TOP } : PIN;
      return { marker, from, group, reach, rank: blocked(from, reach) ? 2 : Number(group) };
    })
    .sort((a, b) => a.rank - b.rank || (a.marker.ids.join() < b.marker.ids.join() ? -1 : 1));
  const found = new Map<string, Point>();
  const moved = new Set<string>();
  const stuck = new Set<string>();
  for (const { marker, from, group, reach, rank } of queue) {
    const at = rank ? nearest(from, reach, group, atSea(points[marker.on]!, shore)) : from;
    if (!at) stuck.add(marker.on);
    else if (at !== from) moved.add(marker.on);
    placed.push({ at: at ?? from, group });
    found.set(marker.on, at ?? from);
  }
  return { found, moved, stuck };
}
