import { memo, type MouseEvent, type Ref } from 'react';
import type { ProvinceMap } from '../../catalog/map';
import type { Place } from './places';

interface Props {
  title: string;
  /** Sorted by region. */
  places: Place[];
  pins: ProvinceMap['pins'];
  /** How many places there are, and which filter applies. */
  summary?: string;
  note?: string;
  open: boolean;
  listRef: Ref<HTMLElement>;
  onChoose: (place: Place, event: MouseEvent) => void;
}

/** Always in the page, so its links work through the #destinasi target before scripts arrive. */
export const PlaceList = memo(function PlaceList(props: Props) {
  const { title, places, pins, summary, note, open, listRef, onChoose } = props;
  const regions = [...new Set(places.map(({ region }) => region))];
  return (
    <section
      className="listing"
      id="destinasi"
      aria-labelledby="judul-daftar"
      data-open={open || undefined}
      ref={listRef}
    >
      <h2 id="judul-daftar">{title}</h2>
      {summary && <p>{summary}</p>}
      {regions.map((region) => (
        <div key={region}>
          <h3>{region}</h3>
          <ul role="list" aria-label={region}>
            {places
              .filter((place) => place.region === region)
              .map((place) => {
                const pin = pins[place.categoryId];
                return (
                  <li key={place.id}>
                    <a href={place.href} onClick={(event) => onChoose(place, event)}>
                      <span className="thumb">
                        {place.picture ? (
                          <img
                            src={place.picture.src}
                            width={place.picture.width}
                            height={place.picture.height}
                            alt=""
                            loading="lazy"
                          />
                        ) : (
                          pin && (
                            <img
                              className="thumb-pin"
                              src={pin.src}
                              srcSet={pin.srcSet}
                              sizes="44px"
                              width="44"
                              height="50"
                              alt=""
                              loading="lazy"
                            />
                          )
                        )}
                      </span>
                      <span>
                        <strong>{place.name}</strong>
                        <span className="where">{place.kind}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
      {note && <p>{note}</p>}
    </section>
  );
});
