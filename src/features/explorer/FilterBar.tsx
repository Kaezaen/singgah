import { memo, useEffect, useRef, useState } from 'react';
import type { ProvinceMap } from '../../catalog/map';
import { FILTERS, passes, type Filter } from './filters';
import { Icon } from './Icon';
import type { Place } from './places';

interface Props {
  places: Place[];
  /** Round pictures, keyed by filter ID. */
  pictures: ProvinceMap['filters'];
  active?: Filter;
  onChange: (filter?: Filter) => void;
}

const ALL = 'Semua';

/** One row of buttons where it fits. Elsewhere the same buttons open from a single round one. */
export const FilterBar = memo(function FilterBar(props: Props) {
  const { places, pictures, active, onChange } = props;
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const options = [undefined, ...FILTERS].map((filter) => ({
    filter,
    name: filter?.name ?? ALL,
    picture: filter && pictures[filter.id],
    count: places.filter((place) => passes(place, filter)).length,
  }));
  const current = options.find(({ filter }) => filter === active)!;

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!bar.current!.contains(event.target as Node)) setOpen(false);
    };
    addEventListener('pointerdown', outside);
    addEventListener('focusin', outside);
    return () => {
      removeEventListener('pointerdown', outside);
      removeEventListener('focusin', outside);
    };
  }, [open]);

  return (
    <div
      className="filters needs-script"
      data-open={open || undefined}
      ref={bar}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        // Escape closes one thing at a time.
        event.preventDefault();
        setOpen(false);
        opener.current?.focus();
      }}
    >
      <button
        type="button"
        className="filter-opener"
        aria-expanded={open}
        aria-controls="saringan"
        data-active={active && true}
        ref={opener}
        onClick={() => setOpen(!open)}
      >
        <Icon name="filter" />
        <span className="unseen">
          Saring tempat: {current.name}, {current.count} tempat
        </span>
      </button>
      <div className="filter-options" id="saringan" role="group" aria-label="Saring tempat">
        {options.map(({ filter, name, picture, count }) => (
          <button
            key={name}
            type="button"
            aria-pressed={filter === active}
            onClick={() => {
              onChange(filter);
              if (!open) return;
              setOpen(false);
              opener.current?.focus();
            }}
          >
            {picture && (
              <img
                src={picture.src}
                srcSet={picture.srcSet}
                sizes="32px"
                width="32"
                height="32"
                alt=""
              />
            )}
            <span>{name}</span>{' '}
            <span className="count">
              {count}
              <span className="unseen"> tempat</span>
            </span>
          </button>
        ))}
      </div>
      <p className="unseen" role="status">
        {active && `${active.name}, ${current.count} tempat ditampilkan`}
        {!active && `Semua ${current.count} tempat ditampilkan`}
      </p>
    </div>
  );
});
