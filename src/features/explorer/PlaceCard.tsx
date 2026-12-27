import type { Ref } from 'react';
import { Region } from '../../components/Region';
import { Icon } from './Icon';
import type { Place } from './places';

interface Props {
  place: Place;
  /** Animates only when the visitor just opened it. */
  entering: boolean;
  expanded: boolean;
  saved: boolean;
  closeRef: Ref<HTMLButtonElement>;
  onClose: () => void;
  onExpand: () => void;
  onSave: () => void;
}

export function PlaceCard({ place, entering, expanded, saved, closeRef, ...actions }: Props) {
  const { picture } = place;
  return (
    <aside className="card" aria-label={place.name} data-entering={entering || undefined}>
      <div className="card-top">
        {picture && (
          <img
            key={place.id}
            src={picture.src}
            srcSet={picture.srcSet}
            sizes="(min-width: 700px) 356px, 140px"
            width={picture.width}
            height={picture.height}
            alt=""
          />
        )}
        <div className="card-title">
          <div className="card-meta">
            <Region name={place.region} />
            <span className="tag">{place.kind}</span>
          </div>
          <h2>{place.name}</h2>
        </div>
      </div>
      <button
        type="button"
        className="card-close"
        ref={closeRef}
        aria-label={`Tutup kartu ${place.name}`}
        onClick={actions.onClose}
      >
        <Icon name="close" size={20} />
      </button>
      {/* Focusable, because a long story scrolls inside the card. */}
      <div className="card-body" id="isi-kartu" tabIndex={expanded ? 0 : undefined}>
        <p className="card-lead">{place.summary}</p>
        {expanded && (
          <>
            <p>{place.story}</p>
            <dl>
              {place.facts.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              {place.sources.length > 0 && (
                <div>
                  <dt>Sumber cerita</dt>
                  <dd>
                    {place.sources.map(({ publisher, url }) => (
                      <a key={url} href={url}>
                        {publisher}
                      </a>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
            <a className="card-page" href={place.href}>
              Buka halaman lengkap <Icon name="arrow" size={19} />
            </a>
          </>
        )}
      </div>
      <div className="card-actions">
        <button
          type="button"
          className="card-more"
          aria-expanded={expanded}
          aria-controls="isi-kartu"
          onClick={actions.onExpand}
        >
          {expanded ? 'Ringkas' : 'Lihat detail'}
        </button>
        <button
          type="button"
          className="card-save"
          aria-label={`Simpan ${place.name}`}
          aria-pressed={saved}
          onClick={actions.onSave}
        >
          <Icon name="save" size={24} filled={saved} />
        </button>
      </div>
    </aside>
  );
}
