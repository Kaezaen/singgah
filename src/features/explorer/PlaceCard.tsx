import { useRef, type Ref } from 'react';
import type { Picture } from '../../catalog/art';
import { GENERAL } from '../../components/general';
import { Facts, Notice, Route } from '../../components/Visit';
import { Icon } from './Icon';
import type { Place } from './places';

/** Time in ms in which a second click still belongs to the first one. */
const SECOND_CLICK = 500;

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
  const unfolded = useRef(-SECOND_CLICK);
  return (
    <aside
      className="card"
      aria-label={place.name}
      data-entering={entering || undefined}
      data-expanded={expanded || undefined}
      // Unfolding puts links under the pointer. The second half of a double click follows none.
      onClickCapture={(event) => {
        if (event.timeStamp - unfolded.current < SECOND_CLICK) event.preventDefault();
      }}
    >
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
            {/* A rule comes before the story, so that a visitor meets it first. */}
            {place.notice && <Notice {...place.notice} />}
            <p>{place.story}</p>
            <Facts facts={place.facts}>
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
            </Facts>
            <a className="card-page" href={place.href}>
              Buka halaman lengkap <Icon name="arrow" size={19} />
            </a>
          </>
        )}
      </div>
      <div className="card-actions">
        {expanded && place.route && <Route href={place.route} name={place.name} />}
        <button
          type="button"
          className="card-more"
          aria-expanded={expanded}
          aria-controls="isi-kartu"
          onClick={(event) => {
            unfolded.current = event.timeStamp;
            actions.onExpand();
          }}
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
