import { memo, type CSSProperties, type MouseEvent } from 'react';
import type { Landmark, ProvinceMap, Spot } from '../../catalog/map';
import { MAX_ZOOM, spotOf } from './camera';
import type { Offset } from './names';
import type { Place } from './places';
import type { Shared } from './useMapLayout';

/** Hands illustration units to explorer.css, which picks the scene and converts them. */
const ground = ({ at }: Spot) =>
  ({
    '--wide-x': at.wide[0],
    '--wide-y': at.wide[1],
    '--tall-x': at.tall[0],
    '--tall-y': at.tall[1],
  }) as CSSProperties;

function units(landmark: Landmark) {
  const box = (name: string, [x, y, w, h]: readonly [number, number, number, number]) => ({
    [`--${name}-x`]: x,
    [`--${name}-y`]: y,
    [`--${name}-w`]: w,
    [`--${name}-h`]: h,
  });
  return {
    ...ground(landmark),
    ...box('art', landmark.art),
    ...box('hit', landmark.hit),
    ...box('ring', landmark.ring),
  } as CSSProperties;
}

const named = (offset?: Offset) =>
  offset && ({ '--name-x': `${offset.left}px`, '--name-y': `${offset.top}px` } as CSSProperties);

interface Props {
  map: Pick<ProvinceMap, 'scenes' | 'pins' | 'ring'>;
  /** Media query that shows the tall scene. */
  compact: string;
  /** In the order of the list, which is also the Tab order. */
  places: Place[];
  /** IDs that pass the filter. The others leave the map, except the pictures of landmarks. */
  shown: ReadonlySet<string>;
  shared: Shared[];
  names: ReadonlyMap<string, Offset>;
  selected: string | null;
  /** The visitor has zoomed in, so the miniatures need their larger file. */
  close: boolean;
  /** Keeps track of the element that stands for a place. */
  keep: (key: string, element: HTMLElement | null) => void;
  onChoose: (place: Place, event: MouseEvent, toggle: boolean) => void;
  onGroup: (group: Shared) => void;
  onHover: (id: string | null) => void;
  onFocus: (place: Place, element: HTMLElement) => void;
  onBlur: () => void;
}

/** Everything that stands on the painting. Dragging moves the world around it and skips this. */
export const MapMarkers = memo(function MapMarkers(props: Props) {
  const { map, compact, places, shown, shared, names, selected, close, keep } = props;
  const { scenes, pins, ring } = map;
  const sharing = new Set(shared.flatMap(({ places }) => places.map(({ id }) => id)));
  const groups = new Map(shared.map((group) => [group.places[0]!.id, group]));

  return (
    <>
      {places.map(({ id, landmark }) => {
        if (!landmark) return null;
        const { picture, art, ringOnTop } = landmark;
        const share = (width: number) => Math.ceil((art[2] / width) * 100 * (close ? MAX_ZOOM : 1));
        return (
          <div
            key={id}
            className="landmark"
            style={units(landmark)}
            data-selected={id === selected || undefined}
            data-out={!shown.has(id) || undefined}
          >
            {id === selected && <span className="ring" data-top={ringOnTop || undefined} />}
            <img
              src={picture.src}
              srcSet={picture.srcSet}
              sizes={`${compact} ${share(scenes.tall.width)}vw, ${share(scenes.wide.width)}vw`}
              width={picture.width}
              height={picture.height}
              alt=""
              draggable={false}
            />
          </div>
        );
      })}
      <ul className="places" role="list">
        {places.flatMap((place) => {
          const { id, landmark, point, name, href } = place;
          const spot = spotOf(place)!;
          const pin = point && pins[place.categoryId];
          const offset = names.get(id);
          const group = groups.get(id);
          const item = (
            <li
              key={id}
              className={point && 'point'}
              style={landmark ? units(landmark) : { ...ground(spot), ...named(offset) }}
              data-place={id}
              data-named={offset && true}
              data-narrow={offset?.narrow || undefined}
              data-shared={sharing.has(id) || undefined}
              data-out={!shown.has(id) || undefined}
            >
              <a
                href={href}
                draggable={false}
                aria-current={id === selected || undefined}
                ref={(element) => keep(id, element)}
                onClick={(event) => props.onChoose(place, event, true)}
                onKeyDown={(event) => {
                  if (event.key !== ' ') return;
                  event.preventDefault();
                  event.currentTarget.click();
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'touch') props.onHover(id);
                }}
                onPointerLeave={() => props.onHover(null)}
                onFocus={(event) => props.onFocus(place, event.currentTarget)}
                onBlur={props.onBlur}
              >
                {pin && (
                  <img
                    src={pin.src}
                    srcSet={pin.srcSet}
                    sizes="44px"
                    width="44"
                    height="50"
                    alt=""
                    draggable={false}
                  />
                )}
                <span className="label">
                  {landmark && (
                    <svg width="16" height="19" viewBox="0 0 20 24" aria-hidden="true">
                      <path d="M10 24C7 18 1 14.5 1 9a9 9 0 1 1 18 0c0 5.5-6 9-9 15Zm0-18.6a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2Z" />
                    </svg>
                  )}
                  {name}
                </span>
              </a>
            </li>
          );
          if (!group) return [item];
          // A group takes the turn of its first member, so Tab still follows the list.
          return [
            <li key={`group-${id}`} className="group" style={ground(spotOf(group.on)!)}>
              <button
                type="button"
                aria-label={`${group.places.length} tempat, termasuk ${name}`}
                ref={(element) => keep(`group-${id}`, element)}
                onClick={() => props.onGroup(group)}
                onFocus={(event) => props.onFocus(group.on, event.currentTarget)}
                onBlur={props.onBlur}
              >
                <img
                  src={ring.src}
                  srcSet={ring.srcSet}
                  sizes="44px"
                  width="44"
                  height="44"
                  alt=""
                  draggable={false}
                />
                <span>{group.places.length}</span>
              </button>
            </li>,
            item,
          ];
        })}
      </ul>
    </>
  );
});
