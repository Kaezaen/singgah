import { useLayoutEffect, useMemo, useState, type RefObject } from 'react';
import type { Point, Spot } from '../../catalog/map';
import { cardSide, openView, pressArea, spotOf, TAP, type Size } from './camera';
import { groupPoints } from './groups';
import { PIN, place, placeAsked, placeFree, sized, type Offset, type Rect } from './names';
import type { Place } from './places';
import type { Rest } from './useMapCamera';

/** Places that share one marker, in the order of the list. */
export interface Shared {
  places: Place[];
  /** The place whose ground point carries the marker. */
  on: Place;
}

/** From this zoom, points show their names wherever there is room. */
const NAMES_FROM = 1.25;
const OVER_MAP = '.views, .controls, .scale-note, .search-field';

/**
 * Decides which places share a marker and where each point's name goes. `asked` holds the places
 * under the pointer and the keyboard focus. Nothing here runs while the visitor drags the map.
 */
export function useMapLayout(
  map: RefObject<HTMLElement | null>,
  places: Place[],
  rest: Rest | null,
  selected: Place | undefined,
  ...asked: [string | null, string | null]
) {
  const [sizes, setSizes] = useState<ReadonlyMap<string, Size>>();
  const [covers, setCovers] = useState<Rect[]>([]);
  const [hovered, focused] = asked;
  const { width, height } = rest?.view ?? {};
  const scene = rest?.scene;
  const scale = rest?.camera.k;
  const side = rest && selected && cardSide(spotOf(selected)!, rest.view);

  const points = useMemo(() => {
    const found: Record<string, Point> = {};
    if (scene) for (const { id, point } of places) if (point) found[id] = point.at[scene];
    return found;
  }, [places, scene]);

  const shared = useMemo(() => {
    if (!scale) return [];
    // The picked place always stands alone, on top of its neighbours.
    const others = Object.fromEntries(Object.entries(points).filter(([id]) => id !== selected?.id));
    return groupPoints(others, scale, TAP)
      .filter(({ ids }) => ids.length > 1)
      .map(({ ids, on }): Shared => {
        const members = places.filter(({ id }) => ids.includes(id));
        return { places: members, on: members.find(({ id }) => id === on)! };
      });
  }, [places, points, scale, selected]);

  // Names keep their size in pixels, so a reading lasts until the layout or the font changes.
  useLayoutEffect(() => {
    if (!width) return;
    let current = true;
    const read = () => {
      const list = map.current?.querySelector<HTMLElement>('.places');
      if (!current || !list) return;
      const items = list.querySelectorAll<HTMLElement>('[data-place]');
      list.dataset.reading = '';
      const next = Array.from(items, (item): [string, Size] => {
        const label = item.querySelector<HTMLElement>('.label')!;
        return [item.dataset.place!, { width: label.offsetWidth, height: label.offsetHeight }];
      });
      delete list.dataset.reading;
      setSizes(new Map(next));
    };
    read();
    void document.fonts.ready.then(read);
    return () => {
      current = false;
    };
  }, [map, width, height]);

  // An open card moves the controls or hides them, so read them again once it is there.
  useLayoutEffect(() => {
    const element = map.current;
    if (!element || !width) return;
    const { left, top } = element.getBoundingClientRect();
    const over = element.closest('.explorer')!.querySelectorAll(OVER_MAP);
    setCovers(Array.from(over, (item) => place(item.getBoundingClientRect(), -left, -top)));
  }, [map, side, width, height]);

  const names = useMemo(() => {
    const offsets = new Map<string, Offset>();
    if (!rest || !sizes) return offsets;
    const { camera, view, zoom, painting } = rest;
    const { k } = camera;
    const at = (spot: Spot): [number, number] => {
      const [x, y] = spot.at[rest.scene];
      return [x * k, y * k];
    };
    const grouped = new Set(shared.flatMap(({ places }) => places.map(({ id }) => id)));
    const alone = places.filter(({ id, point }) => point && !grouped.has(id));
    const around = {
      names: [] as Rect[],
      markers: [...alone, ...shared.map(({ on }) => on)].map(({ point }) =>
        place(PIN, ...at(point!)),
      ),
    };
    for (const { id, landmark } of places) {
      if (!landmark) continue;
      const press = pressArea(landmark, k, zoom);
      const label = sizes.get(id)!;
      const under = {
        left: press.left + (press.width - label.width) / 2,
        top: press.top + press.height,
      };
      around.markers.push(place(sized(press, press), ...at(landmark)));
      around.names.push(place(sized(under, label), ...at(landmark)));
    }

    const open = place(openView(view, side || undefined), -camera.x, -camera.y);
    const over = covers.map((box) => place(box, -camera.x, -camera.y));
    /** Later names keep off the ones that are already there. */
    const add = ({ id, point }: Place, offset: Offset) => {
      offsets.set(id, offset);
      around.names.push(place(sized(offset, sizes.get(id)!), ...at(point!)));
    };
    const ask = (item: Place) =>
      add(item, placeAsked(sizes.get(item.id)!, at(item.point!), around, open, over));

    if (selected?.point) ask(selected);
    if (zoom >= NAMES_FROM) {
      const waiting = alone.filter(({ id }) => id !== selected?.id);
      const free = placeFree(
        waiting.map(({ id, point }) => ({ id, size: sizes.get(id)!, at: at(point!) })),
        around,
        painting,
      );
      for (const item of waiting) if (free.has(item.id)) add(item, free.get(item.id)!);
    }
    for (const id of [focused, hovered]) {
      const item = alone.find((item) => item.id === id);
      if (item && !offsets.has(item.id)) ask(item);
    }
    return offsets;
  }, [covers, focused, hovered, places, rest, selected, shared, side, sizes]);

  return { points, shared, names };
}
