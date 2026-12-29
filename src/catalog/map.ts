import type { Picture } from './art';

/** `wide` serves tablets and desktops, `tall` serves phones. Each has its own painting. */
export type SceneName = 'wide' | 'tall';

/** Scene size in illustration units. `centre` is the x shown in the middle when space is tight. */
export interface Scene {
  width: number;
  height: number;
  centre: number;
  picture: Picture;
}

/** Offset and size around the ground point, in illustration units: [left, top, width, height]. */
export type Box = readonly [number, number, number, number];
export type Point = readonly [number, number];
/** The shoreline as [y, x] from north to south, in illustration units. The sea lies to the west. */
export type Shore = readonly (readonly [number, number])[];

/** A painted landmark on the map. These positions never supply geographic coordinates. */
export interface Landmark {
  picture: Picture;
  /** Ground point in each scene. */
  at: Record<SceneName, Point>;
  /** The whole picture, with its shadow. */
  art: Record<SceneName, Box>;
  /** The solid part, which answers a press. The name hangs below it. */
  hit: Record<SceneName, Box>;
  /** Six bands that follow the shape, so markers may stand close beside it. */
  outline: Record<SceneName, readonly Box[]>;
}

/** A small round picture for a place without its own landmark. It keeps its size at every zoom. */
export interface MapPoint {
  /** Ground point in each scene, in illustration units. Never a geographic coordinate. */
  at: Record<SceneName, Point>;
}

/** Anything a visitor can pick on the map. */
export type Spot = Landmark | MapPoint;

export interface ProvinceMap {
  scenes: Record<SceneName, Scene>;
  /** Keyed by entry ID, from the farthest to the nearest. */
  landmarks: Record<string, Landmark | undefined>;
  /** Keyed by entry ID. */
  points: Record<string, MapPoint | undefined>;
  /** Small square pictures, keyed by entry ID for places with their own and by category ID. */
  thumbs: Record<string, Picture | undefined>;
  /** Keyed by filter ID. */
  filters: Record<string, Picture | undefined>;
  /** Clouds for places that share one marker. The page writes their number on it. */
  clouds: readonly Picture[];
  shore: Record<SceneName, Shore>;
}
