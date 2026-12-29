import { useLayoutEffect, useMemo, useState, type RefObject } from 'react';
import type { Point, ProvinceMap, Spot } from '../../catalog/map';
import { openView, pressArea, type Size } from './camera';
import { groupPoints } from './groups';
import {
  CLOUD,
  overlap,
  PICKED,
  PIN,
  place,
  placeAsked,
  placeFree,
  sized,
  type Offset,
  type Rect,
} from './names';
import type { Place } from './places';
import { settle, spacing } from './settle';
import type { Rest } from './useMapCamera';

/** Places that share one marker, in the order of the list. */
export interface Shared {
  places: Place[];
  /** The place whose ground point carries the marker. */
  on: Place;
  /** Where the marker stands, in illustration units. It may have stepped aside. */
  at: Point;
  /** Found no room beside the picked place, so it waits until the card closes. */
  waiting: boolean;
}

/** From this zoom, points show their names wherever there is room. */
const NAMES_FROM = 1.25;
const EDGE = 6;
const OVER_MAP = '.bar-brand, .bar-saved, .search-field, .views, .filters, .controls';
const NOTE = '.scale-note, .demo';

type Sizes = Record<'usual' | 'narrow', ReadonlyMap<string, Size>>;

/** Landmarks with their names, and the picked place with its name, in pixels of the painting. */
function buildWalls(places: Place[], picked: Place | undefined, rest: Rest, sizes: Sizes) {
  const { scene, zoom } = rest;
  const { k } = rest.camera;
  const walls: Rect[] = [];
  for (const { id, landmark } of places) {
    if (!landmark) continue;
    const [x, y] = landmark.at[scene];
    for (const [left, top, width, height] of landmark.outline[scene])
      walls.push({
        left: (x + left) * k + 5,
        top: (y + top) * k + 4,
        right: (x + left + width) * k - 5,
        bottom: (y + top + height) * k,
      });
    const press = pressArea(landmark, scene, k, zoom);
    const { width, height } = sizes.usual.get(id)!;
    const start = x * k + press.left + (press.width - width) / 2;
    const foot = y * k + press.top + press.height;
    walls.push({ left: start - 3, top: foot, right: start + width + 3, bottom: foot + height + 3 });
  }
  if (picked?.point) {
    const [x, y] = picked.point.at[scene];
    const half = sizes.usual.get(picked.id)!.width / 2 + 4;
    walls.push(place({ left: -32, top: -70, right: 32, bottom: 6 }, x * k, y * k));
    walls.push(place({ left: -half, top: 0, right: half, bottom: 40 }, x * k, y * k));
  }
  return walls;
}

/** Where groups may stand: inside the painting, and in the first view below the search field. */
function buildField({ scene, view, camera, painting, home }: Rest): Rect {
  // The search field or the filters, and a cloud below them.
  const top = scene === 'tall' ? 191 : 192;
  const beyond = home && scene === 'tall' ? (painting.width - view.width) / 2 : 0;
  return {
    left: 44 + beyond,
    top: top - (home ? camera.y : 0),
    right: painting.width - 44 - beyond,
    bottom: painting.height - 12,
  };
}

/**
 * Decides which places share a marker, where it stands and where each point's name goes. `aside`
 * holds single places that stand beside their painted ground, `hushed` the landmarks whose name
 * lies under the picked place. `asked` holds the places under the pointer and the keyboard focus.
 * Nothing here runs while the visitor drags the map.
 */
export function useMapLayout(
  map: RefObject<HTMLElement | null>,
  shore: ProvinceMap['shore'],
  places: Place[],
  rest: Rest | null,
  selected: Place | undefined,
  ...asked: [string | null, string | null]
) {
  const [sizes, setSizes] = useState<Sizes>();
  const [covers, setCovers] = useState<Rect[]>([]);
  const [note, setNote] = useState<Rect[]>([]);
  const [hovered, focused] = asked;
  const { width, height } = rest?.view ?? {};
  const scene = rest?.scene;
  const side = rest?.card?.side;

  const points = useMemo(() => {
    const found: Record<string, Point> = {};
    if (scene) for (const { id, point } of places) if (point) found[id] = point.at[scene];
    return found;
  }, [places, scene]);

  // Names keep their size in pixels, so a reading lasts until the layout or the font changes.
  useLayoutEffect(() => {
    if (!width) return;
    let current = true;
    const read = () => {
      const list = map.current?.querySelector<HTMLElement>('.places');
      if (!current || !list) return;
      const items = list.querySelectorAll<HTMLElement>('[data-place]');
      const measure = (shape: 'usual' | 'narrow') => {
        list.dataset.reading = shape;
        const next = Array.from(items, (item): [string, Size] => {
          const label = item.querySelector<HTMLElement>('.label')!;
          return [item.dataset.place!, { width: label.offsetWidth, height: label.offsetHeight }];
        });
        delete list.dataset.reading;
        return new Map(next);
      };
      setSizes({ usual: measure('usual'), narrow: measure('narrow') });
    };
    read();
    void document.fonts.ready.then(read);
    return () => {
      current = false;
    };
  }, [map, width, height]);

  // An open card or list moves the controls or hides them, so read them again once it is there.
  useLayoutEffect(() => {
    const element = map.current;
    if (!element || !width) return;
    const { left, top } = element.getBoundingClientRect();
    const read = (selector: string) =>
      Array.from(element.closest('.explorer')!.querySelectorAll(selector), (item) =>
        item.getBoundingClientRect(),
      )
        .filter((box) => box.width > 0)
        .map((box) => place(box, -left, -top));
    setCovers(read(OVER_MAP));
    setNote(read(NOTE));
  }, [map, side, width, height, sizes]);

  const { shared, aside } = useMemo(() => {
    /** Single places that stand beside their painted ground, in illustration units. */
    const aside = new Map<string, Point>();
    if (!rest || !sizes) return { shared: [], aside };
    const { camera, zoom, home } = rest;
    const { k } = camera;
    // The picked place always stands alone, and the others step aside for it.
    const others = Object.fromEntries(Object.entries(points).filter(([id]) => id !== selected?.id));
    const markers = groupPoints(others, k, spacing(rest.scene, zoom));
    const walls = buildWalls(places, selected, rest, sizes);
    // In the first view groups keep off the controls too. Later the visitor moves the map freely.
    if (home) walls.push(...[...covers, ...note].map((box) => place(box, -camera.x, -camera.y)));
    const { found, moved, stuck } = settle(markers, points, {
      scale: k,
      shore: shore[rest.scene],
      walls,
      field: buildField(rest),
      half: rest.scene === 'tall' ? 36 : 40,
    });
    for (const { ids, on } of markers) {
      const [x, y] = found.get(on)!;
      if (ids.length === 1 && moved.has(on)) aside.set(on, [x / k, y / k]);
    }
    const own = selected?.point && points[selected.id];
    const shared = markers
      .filter(({ ids }) => ids.length > 1)
      .map(({ ids, on }): Shared => {
        const members = places.filter(({ id }) => ids.includes(id));
        const [x, y] = found.get(on)!;
        const close = own && Math.abs(x - own[0] * k) < 60 && Math.abs(y - own[1] * k) < 56;
        return {
          places: members,
          on: members.find(({ id }) => id === on)!,
          at: [x / k, y / k],
          waiting: Boolean(close || (selected && stuck.has(on))),
        };
      });
    return { shared, aside };
  }, [covers, note, places, points, rest, selected, shore, sizes]);

  const { names, hushed, noted } = useMemo(() => {
    const offsets = new Map<string, Offset>();
    const hushed = new Set<string>();
    if (!rest || !sizes) return { names: offsets, hushed, noted: true };
    const { camera, view, zoom, painting, card } = rest;
    const { usual, narrow } = sizes;
    const { k } = camera;
    const pixels = ([x, y]: Point): [number, number] => [x * k, y * k];
    const at = (spot: Spot) => pixels(spot.at[rest.scene]);
    const stand = ({ id, point }: Place) => pixels(aside.get(id) ?? point!.at[rest.scene]);
    const picked = selected?.point && place(PICKED, ...stand(selected));
    const grouped = new Set(shared.flatMap(({ places }) => places.map(({ id }) => id)));
    const alone = places.filter(({ id, point }) => point && !grouped.has(id));
    const around = {
      names: [] as Rect[],
      markers: [
        ...alone.map((item) => (item === selected ? picked! : place(PIN, ...stand(item)))),
        ...shared
          .filter(({ waiting }) => !waiting)
          .map((group) => place(CLOUD[rest.scene], ...pixels(group.at))),
      ],
    };
    for (const { id, landmark } of places) {
      if (!landmark) continue;
      const press = pressArea(landmark, rest.scene, k, zoom);
      const label = usual.get(id)!;
      const under = {
        left: press.left + (press.width - label.width) / 2,
        top: press.top + press.height,
      };
      around.markers.push(place(sized(press, press), ...at(landmark)));
      const name = place(sized(under, label), ...at(landmark));
      if (picked && overlap(name, picked) > 0) hushed.add(id);
      else around.names.push(name);
    }

    const seen = openView(view, card);
    // Names keep a little distance from both sides of the screen.
    const roomy = { ...seen, left: seen.left + EDGE, right: seen.right - EDGE };
    const open = place(roomy, -camera.x, -camera.y);
    const beside = note.map((box) => place(box, -camera.x, -camera.y));
    // The note gives way to a picked place in its corner, which the map cannot move out of there.
    const noted = !picked || !beside.some((box) => overlap(box, picked) > 0);
    const over = covers.map((box) => place(box, -camera.x, -camera.y));
    if (noted) over.push(...beside);
    /** Later names keep off the ones that are already there. */
    const add = (item: Place, offset: Offset) => {
      const size = (offset.narrow ? narrow : usual).get(item.id)!;
      offsets.set(item.id, offset);
      around.names.push(place(sized(offset, size), ...stand(item)));
    };
    const ask = (item: Place, pin = PIN) =>
      add(
        item,
        placeAsked(usual.get(item.id)!, stand(item), around, open, over, narrow.get(item.id)!, pin),
      );

    if (selected?.point) ask(selected, PICKED);
    if (zoom >= NAMES_FROM) {
      const waiting = alone.filter(({ id }) => id !== selected?.id);
      const free = placeFree(
        waiting.map((item) => ({ id: item.id, size: usual.get(item.id)!, at: stand(item) })),
        around,
        painting,
      );
      for (const item of waiting) if (free.has(item.id)) add(item, free.get(item.id)!);
    }
    for (const id of [focused, hovered]) {
      const item = alone.find((item) => item.id === id);
      if (item && !offsets.has(item.id)) ask(item);
    }
    return { names: offsets, hushed, noted };
  }, [aside, covers, focused, hovered, note, places, rest, selected, shared, sizes]);

  return { points, shared, aside, names, hushed, noted };
}
