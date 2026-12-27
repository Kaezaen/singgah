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

/** A miniature that stands on the map. These positions never supply geographic coordinates. */
export interface Landmark {
  picture: Picture;
  /** Miniature bounds. */
  art: Box;
  /** Clickable bounds. The label hangs below them. */
  hit: Box;
  /** Selection ring around the base. */
  ring: Box;
  /** Draws the ring over the miniature, for landmarks that lie flat such as a lake. */
  ringOnTop?: boolean;
  /** Ground point in each scene. */
  at: Record<SceneName, Point>;
}

export interface ProvinceMap {
  scenes: Record<SceneName, Scene>;
  /** Keyed by entry ID, from the farthest to the nearest. */
  landmarks: Record<string, Landmark | undefined>;
}
