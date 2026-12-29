import type { Ref } from 'react';
import type { Picture } from '../../catalog/art';
import { GENERAL } from '../../components/general';
import { Icon } from './Icon';
import type { Place } from './places';

interface Props {
  place: Place;
  /** Stands in when the place has no painting of its own. The caption says so. */
  general?: Picture;
  /** Animates only when the visitor just opened it. */
  entering: boolean;
  expanded: boolean;
  saved: boolean;
  closeRef: Ref<HTMLButtonElement>;
  onClose: () => void;
  onExpand: () => void;
  onSave: () => void;
}

export function PlaceCard({
  place,
  general,
  entering,
  expanded,
  saved,
  closeRef,
  ...actions
}: Props) {
  const picture = place.picture ?? general;
  return (
    <aside className="card" aria-label={place.name} data-entering={entering || undefined}>
      {picture && (
        <figure>
          <img
            key={picture.src}
            src={picture.src}
            srcSet={picture.srcSet}
            sizes="(min-width: 900px) 404px, (min-width: 700px) 340px, 100vw"
            width={picture.width}
            height={picture.height}
            style={{ objectPosition: `50% ${picture.aim ?? 50}%` }}
            alt=""
          />
          {!place.picture && <figcaption>{GENERAL}</figcaption>}
        </figure>
      )}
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
        <p className="card-region">{place.region}</p>
        <h2>{place.name}</h2>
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
          <Icon name="save" filled={saved} />
        </button>
      </div>
    </aside>
  );
}
