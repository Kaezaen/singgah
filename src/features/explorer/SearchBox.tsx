import { memo, useRef, useState, type MouseEvent } from 'react';
import type { ProvinceMap } from '../../catalog/map';
import type { Filter } from './filters';
import { Icon } from './Icon';
import type { Place } from './places';
import { Thumb } from './Thumb';

interface Props {
  /** Places that pass the filter. */
  places: Place[];
  thumbs: ProvinceMap['thumbs'];
  filter?: Filter;
  onClearFilter: () => void;
  /** Opens a place on the map. Leaves the event alone when the link should be followed. */
  onChoose: (place: Place, event: MouseEvent) => void;
}

export const SearchBox = memo(function SearchBox(props: Props) {
  const { places, thumbs, filter, onClearFilter, onChoose } = props;
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const word = query.trim().toLocaleLowerCase('id');
  const found = places.filter(({ name, region }) =>
    `${name} ${region}`.toLocaleLowerCase('id').includes(word),
  );
  const finish = () => {
    setQuery('');
    setOpen(false);
  };

  return (
    <form
      className="search needs-script"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        event.currentTarget.querySelector('a')?.click();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.stopPropagation();
        finish();
      }}
    >
      <label className="search-field">
        <Icon name="search" />
        <input
          type="search"
          ref={input}
          name="cari"
          autoComplete="off"
          aria-label="Cari tempat wisata"
          placeholder="Mau singgah ke mana?"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
        />
      </label>
      {open && (
        // Safari never focuses a pressed link. Without this the field lets go of the focus, and the
        // list closes before the click arrives.
        <div className="results" onMouseDown={(event) => event.preventDefault()}>
          <p role="status">
            {found.length ? `${found.length} tempat` : 'Tidak ada tempat yang cocok'}
            {filter && ` di ${filter.name}`}
            {!found.length && '.'}
          </p>
          {found.length > 0 && (
            <ul role="list">
              {found.map((place) => (
                <li key={place.id}>
                  <a
                    href={place.href}
                    onClick={(event) => {
                      finish();
                      // Or the next click on the field, which opens the list by its focus, does nothing.
                      input.current?.blur();
                      onChoose(place, event);
                    }}
                  >
                    <Thumb thumbs={thumbs} place={place} size={42} />
                    <span>
                      <strong>{place.name}</strong>
                      <span className="where">{place.region}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {!found.length && filter && (
            <button
              type="button"
              className="clear-filter"
              onClick={() => {
                onClearFilter();
                input.current?.focus();
              }}
            >
              Hapus filter
            </button>
          )}
        </div>
      )}
    </form>
  );
});
