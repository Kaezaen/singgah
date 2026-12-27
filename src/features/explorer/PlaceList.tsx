import type { MouseEvent } from 'react';
import type { Place } from './places';

interface Props {
  title: string;
  places: Place[];
  note?: string;
  open: boolean;
  onChoose: (place: Place, event: MouseEvent) => void;
}

/** Always in the page, so its links work through the #destinasi target before scripts arrive. */
export function PlaceList({ title, places, note, open, onChoose }: Props) {
  return (
    <section
      className="listing"
      id="destinasi"
      aria-labelledby="judul-daftar"
      data-open={open || undefined}
    >
      <h2 id="judul-daftar">{title}</h2>
      {places.length > 0 && (
        <ul role="list">
          {places.map((place) => (
            <li key={place.id}>
              <a href={place.href} onClick={(event) => onChoose(place, event)}>
                <span className="thumb">
                  {place.picture && (
                    <img
                      src={place.picture.src}
                      width={place.picture.width}
                      height={place.picture.height}
                      alt=""
                      loading="lazy"
                    />
                  )}
                </span>
                <span>
                  <strong>{place.name}</strong>
                  <span className="where">
                    {place.kind} · {place.region}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {note && <p>{note}</p>}
    </section>
  );
}
