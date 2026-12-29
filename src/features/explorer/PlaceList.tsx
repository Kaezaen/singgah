import { memo, type MouseEvent, type Ref } from 'react';
import type { ProvinceMap } from '../../catalog/map';
import type { Place } from './places';
import { Thumb } from './Thumb';

interface Props {
  title: string;
  /** Sorted by region. */
  places: Place[];
  thumbs: ProvinceMap['thumbs'];
  /** How many places there are, and which filter applies. */
  summary?: string;
  note?: string;
  open: boolean;
  listRef: Ref<HTMLElement>;
  onChoose: (place: Place, event: MouseEvent) => void;
}

/** Always in the page, so its links work through the #destinasi target before scripts arrive. */
export const PlaceList = memo(function PlaceList(props: Props) {
  const { title, places, thumbs, summary, note, open, listRef, onChoose } = props;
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
          {/* Every row names its region too, so only listeners need the heading. */}
          <h3 className="unseen">{region}</h3>
          <ul role="list" aria-label={region}>
            {places
              .filter((place) => place.region === region)
              .map((place) => (
                <li key={place.id}>
                  <a href={place.href} onClick={(event) => onChoose(place, event)}>
                    <Thumb thumbs={thumbs} place={place} size={52} />
                    <span>
                      <strong>{place.name}</strong>
                      <span className="where">{region}</span>
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </div>
      ))}
      {note && <p>{note}</p>}
    </section>
  );
});
