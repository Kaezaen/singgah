import { memo, type CSSProperties, type MouseEvent } from 'react';
import type { Box, Landmark, Point, ProvinceMap, SceneName } from '../../catalog/map';
import { MAX_ZOOM, spotOf } from './camera';
import type { Offset } from './names';
import type { Place } from './places';
import { Thumb } from './Thumb';
import type { Shared } from './useMapLayout';

const SCENES = ['wide', 'tall'] as const satisfies SceneName[];

/** Hands illustration units to explorer.css, which picks the scene and converts them. */
const ground = (at: Record<SceneName, Point>) =>
  Object.fromEntries(
    SCENES.flatMap((scene) => [
      [`--${scene}-x`, at[scene][0]],
      [`--${scene}-y`, at[scene][1]],
    ]),
  ) as CSSProperties;

const box = (name: string, boxes: Record<SceneName, Box>) =>
  Object.fromEntries(
    SCENES.flatMap((scene) =>
      ['x', 'y', 'w', 'h'].map((side, i) => [`--${scene}-${name}-${side}`, boxes[scene][i]]),
    ),
  );

const units = ({ at, art, hit }: Landmark) =>
  ({ ...ground(at), ...box('art', art), ...box('hit', hit) }) as CSSProperties;

const named = (offset?: Offset) =>
  offset && ({ '--name-x': `${offset.left}px`, '--name-y': `${offset.top}px` } as CSSProperties);

interface Props {
  map: Pick<ProvinceMap, 'scenes' | 'thumbs' | 'clouds'>;
  /** Media query that shows the tall scene. */
  compact: string;
  /** In the order of the list, which is also the Tab order. */
  places: Place[];
  /** IDs that pass the filter. The others leave the map, except the pictures of landmarks. */
  shown: ReadonlySet<string>;
  shared: Shared[];
  /** Points that stand beside their painted ground, in illustration units. */
  aside: ReadonlyMap<string, Point>;
  names: ReadonlyMap<string, Offset>;
  /** Landmarks that keep their name back while a picked place covers it. */
  hushed: ReadonlySet<string>;
  selected: string | null;
  hovered: string | null;
  focused: string | null;
  /** The visitor has zoomed in, so the landmarks need their larger file. */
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
  const { map, compact, places, shown, shared, names, selected, hovered, focused } = props;
  const { aside, hushed, close, keep } = props;
  const { scenes, thumbs, clouds } = map;
  const sharing = new Set(shared.flatMap(({ places }) => places.map(({ id }) => id)));
  const groups = new Map(shared.map((group) => [group.places[0]!.id, group]));

  return (
    <>
      {places.map(({ id, landmark }) => {
        if (!landmark) return null;
        const { picture, art } = landmark;
        const share = (scene: SceneName) =>
          Math.ceil((art[scene][2] / scenes[scene].width) * 100 * (close ? MAX_ZOOM : 1));
        return (
          <div
            key={id}
            className="landmark"
            style={units(landmark)}
            data-lit={[selected, hovered, focused].includes(id) || undefined}
            data-out={!shown.has(id) || undefined}
          >
            <img
              src={picture.src}
              srcSet={picture.srcSet}
              sizes={`${compact} ${share('tall')}vw, ${share('wide')}vw`}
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
          const at = aside.get(id);
          const spot = at ? { wide: at, tall: at } : spotOf(place)!.at;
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
              data-hushed={hushed.has(id) || undefined}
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
                {point && (
                  <span className="pin">
                    <Thumb thumbs={thumbs} place={place} size={38} />
                  </span>
                )}
                <span className="label">{name}</span>
              </a>
            </li>
          );
          if (!group) return [item];
          const cloud = clouds[Math.round(spotOf(group.on)!.at.wide[0]) % clouds.length]!;
          // A group takes the turn of its first member, so Tab still follows the list.
          return [
            <li
              key={`group-${id}`}
              className="group"
              style={ground({ wide: group.at, tall: group.at })}
              data-waiting={group.waiting || undefined}
            >
              <button
                type="button"
                aria-label={`${group.places.length} tempat, termasuk ${name}`}
                ref={(element) => keep(`group-${id}`, element)}
                onClick={() => props.onGroup(group)}
                onFocus={(event) => props.onFocus(group.on, event.currentTarget)}
                onBlur={props.onBlur}
              >
                <img
                  src={cloud.src}
                  srcSet={cloud.srcSet}
                  sizes={`${compact} 82px, 90px`}
                  width="90"
                  height="58"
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
