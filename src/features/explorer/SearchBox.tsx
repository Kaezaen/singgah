import { memo, useState, type MouseEvent } from 'react';
import { Icon } from './Icon';
import type { Place } from './places';

interface Props {
  places: Place[];
  /** Opens a place on the map. Leaves the event alone when the link should be followed. */
  onChoose: (place: Place, event: MouseEvent) => void;
}

export const SearchBox = memo(function SearchBox({ places, onChoose }: Props) {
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
        <div className="results">
          {found.length ? (
            <ul role="list">
              {found.map((place) => (
                <li key={place.id}>
                  <a
                    href={place.href}
                    onClick={(event) => {
                      finish();
                      onChoose(place, event);
                    }}
                  >
                    <strong>{place.name}</strong>
                    <span>{place.region}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p>Tidak ada tempat yang cocok.</p>
          )}
        </div>
      )}
    </form>
  );
});
