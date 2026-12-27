import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import type { Landmark, ProvinceMap } from '../../catalog/map';
import './explorer.css';
import { Icon } from './Icon';
import { PlaceCard } from './PlaceCard';
import { PlaceList } from './PlaceList';
import type { Place } from './places';
import { readSaved, writeSaved } from './saved';
import { SearchBox } from './SearchBox';
import { useMapCamera } from './useMapCamera';

interface Props {
  province: string;
  /** Logo URL. */
  mark: string;
  scenes: ProvinceMap['scenes'];
  places: Place[];
  demo: boolean;
}

const PARAM = 'pilih';
const COMPACT = '(max-width: 699.98px)';

type Standing = Place & { landmark: Landmark };

/** Hands illustration units to explorer.css, which picks the scene and converts them. */
function units({ at, art, hit, ring }: Landmark, depth: number) {
  const box = (name: string, [x, y, w, h]: readonly [number, number, number, number]) => ({
    [`--${name}-x`]: x,
    [`--${name}-y`]: y,
    [`--${name}-w`]: w,
    [`--${name}-h`]: h,
  });
  return {
    '--wide-x': at.wide[0],
    '--wide-y': at.wide[1],
    '--tall-x': at.tall[0],
    '--tall-y': at.tall[1],
    ...box('art', art),
    ...box('hit', hit),
    ...box('ring', ring),
    zIndex: depth,
  } as CSSProperties;
}

export function Explorer({ province, mark, scenes, places, demo }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [entering, setEntering] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [panel, setPanel] = useState<'list' | 'saved' | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [lasting, setLasting] = useState(true);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  // Nearest last, so miniatures overlap like the painting.
  const standing = useMemo(
    () =>
      places
        .filter((place): place is Standing => Boolean(place.landmark))
        .sort((a, b) => a.landmark.at.wide[1] - b.landmark.at.wide[1]),
    [places],
  );
  const current = standing.find(({ id }) => id === selected);
  const view = useMapCamera(scenes, current?.landmark);
  const { open: openView, close: closeView } = view;

  const painting = useRef<HTMLImageElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const links = useRef(new Map<string, HTMLAnchorElement>());
  const live = useRef<string | null>(null);
  const focusCard = useRef(false);

  /** Shows a place, or none. `active` is false for direct links and history, which never animate. */
  const show = useCallback(
    (id: string | null, active: boolean) => {
      const place = standing.find((item) => item.id === id);
      if ((place?.id ?? null) === live.current) return;
      if (place) openView(place.landmark, active);
      else closeView(active);
      live.current = place?.id ?? null;
      focusCard.current = active && Boolean(place);
      setSelected(live.current);
      setEntering(active);
      setExpanded(false);
      if (place) setPanel(null);
    },
    [standing, openView, closeView],
  );

  useEffect(() => {
    const fromAddress = () => show(new URLSearchParams(location.search).get(PARAM), false);
    fromAddress();
    if (location.hash === '#destinasi') {
      setPanel('list');
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    setSaved(readSaved());
    const image = painting.current;
    if (image?.complete && !image.naturalWidth) setFailed(true);
    setReady(true);
    addEventListener('popstate', fromAddress);
    return () => removeEventListener('popstate', fromAddress);
  }, [show]);

  useEffect(() => {
    if (!focusCard.current) return;
    focusCard.current = false;
    closeButton.current?.focus({ preventScroll: true });
  }, [selected]);

  const select = (id: string) => {
    const address = `${location.pathname}?${PARAM}=${id}`;
    // One history step per open card, so Back closes it.
    if (live.current) history.replaceState(history.state, '', address);
    else history.pushState({ card: true }, '', address);
    show(id, true);
  };

  const dismiss = useCallback(() => {
    const link = live.current ? links.current.get(live.current) : undefined;
    show(null, true);
    link?.focus({ preventScroll: true });
    if (history.state?.card) history.back();
    else history.replaceState(null, '', location.pathname);
  }, [show]);

  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (live.current) dismiss();
      else setPanel(null);
    };
    addEventListener('keydown', escape);
    return () => removeEventListener('keydown', escape);
  }, [dismiss]);

  const choose = (place: Place, event: MouseEvent, toggle = false) => {
    // Modified clicks and places without a miniature follow the real link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !place.landmark) return;
    event.preventDefault();
    if (toggle && live.current === place.id) dismiss();
    else select(place.id);
  };

  const openPanel = (name: 'list' | 'saved' | null) => (event: MouseEvent) => {
    event.preventDefault();
    if (name && live.current) dismiss();
    setPanel(name);
  };

  const toggleSaved = (id: string) => {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    setLasting(writeSaved(next));
  };

  const kept = places.filter(({ id }) => saved.includes(id));
  const savedNote = !kept.length
    ? 'Belum ada yang disimpan. Buka satu tempat di peta, lalu tekan ikon simpan.'
    : lasting
      ? 'Tersimpan di perangkat ini saja.'
      : 'Browser ini menolak penyimpanan. Daftar hilang saat halaman ditutup.';

  const { wide, tall } = scenes;
  const { camera } = view;
  const world = {
    '--wide-w': wide.width,
    '--wide-h': wide.height,
    '--wide-c': wide.centre,
    '--tall-w': tall.width,
    '--tall-h': tall.height,
    '--tall-c': tall.centre,
    '--zoom': view.zoom,
    transform: camera ? `translate(${camera.x}px, ${camera.y}px) scale(${view.zoom})` : undefined,
  } as CSSProperties;

  return (
    <div
      className="explorer"
      data-ready={ready || undefined}
      data-card={current ? '' : undefined}
      data-panel={panel ?? undefined}
    >
      <header className="bar">
        <span className="brand">
          <img src={mark} width="52" height="42" alt="" />
          Singgah
        </span>
        <h1>{province}</h1>
        <SearchBox places={places} onChoose={choose} />
        <button
          type="button"
          className="bar-saved needs-script"
          aria-label="Simpanan"
          aria-pressed={panel === 'saved'}
          onClick={openPanel(panel === 'saved' ? null : 'saved')}
        >
          <Icon name="save" size={24} filled={panel === 'saved'} />
          <span>Simpanan</span>
        </button>
      </header>

      <main id="utama">
        <div
          className="map"
          id="peta"
          ref={view.map}
          data-dragging={view.dragging || undefined}
          {...view.handlers}
        >
          <div className="world" style={world} data-glide={view.glide || undefined}>
            <picture>
              <source
                media={COMPACT}
                srcSet={tall.picture.srcSet}
                sizes="max(100vw, 47vh)"
                width={tall.picture.width}
                height={tall.picture.height}
              />
              <img
                className="scenery"
                ref={painting}
                src={wide.picture.src}
                srcSet={wide.picture.srcSet}
                sizes="max(100vw, 164vh)"
                width={wide.picture.width}
                height={wide.picture.height}
                alt=""
                draggable={false}
                fetchPriority="high"
                onError={() => setFailed(true)}
              />
            </picture>
            {standing.map(({ id, landmark }, depth) => {
              const { picture, art, ringOnTop } = landmark;
              const share = (scene: number) => Math.ceil((art[2] / scene) * 100);
              return (
                <div
                  key={id}
                  className="landmark"
                  style={units(landmark, depth)}
                  data-selected={id === selected || undefined}
                >
                  {id === selected && <span className="ring" data-top={ringOnTop || undefined} />}
                  <img
                    src={picture.src}
                    srcSet={picture.srcSet}
                    sizes={`${COMPACT} ${share(tall.width)}vw, ${share(wide.width)}vw`}
                    width={picture.width}
                    height={picture.height}
                    alt=""
                    draggable={false}
                  />
                </div>
              );
            })}
            <ul className="places" role="list">
              {places.map((place) => {
                const { id, landmark, name, href } = place;
                if (!landmark) return null;
                const depth = standing.findIndex((item) => item.id === id);
                return (
                  <li key={id} style={units(landmark, depth)}>
                    <a
                      href={href}
                      draggable={false}
                      aria-current={id === selected || undefined}
                      ref={(element) => {
                        if (element) links.current.set(id, element);
                        else links.current.delete(id);
                      }}
                      onClick={(event) => choose(place, event, true)}
                      onKeyDown={(event) => {
                        if (event.key !== ' ') return;
                        event.preventDefault();
                        event.currentTarget.click();
                      }}
                      onFocus={(event) => {
                        if (event.currentTarget.matches(':focus-visible')) view.show(landmark);
                      }}
                    >
                      <span className="label">
                        <svg width="16" height="19" viewBox="0 0 20 24" aria-hidden="true">
                          <path d="M10 24C7 18 1 14.5 1 9a9 9 0 1 1 18 0c0 5.5-6 9-9 15Zm0-18.6a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2Z" />
                        </svg>
                        {name}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="views" role="group" aria-label="Tampilan">
          <a href="#peta" aria-current={panel ? undefined : true} onClick={openPanel(null)}>
            Peta
          </a>
          <a
            href="#destinasi"
            aria-current={panel === 'list' || undefined}
            onClick={openPanel('list')}
          >
            <Icon name="list" size={19} />
            Daftar
          </a>
        </div>

        <PlaceList
          title={panel === 'saved' ? 'Simpanan' : 'Daftar tempat'}
          places={panel === 'saved' ? kept : places}
          note={panel === 'saved' ? savedNote : undefined}
          open={panel !== null}
          onChoose={choose}
        />

        {failed && (
          <p className="map-failed" role="status">
            Peta belum bisa dimuat.
            <button type="button" onClick={() => location.reload()}>
              Muat ulang peta
            </button>
          </p>
        )}

        <div className="controls needs-script" role="group" aria-label="Kontrol peta">
          <button type="button" aria-label="Perbesar" onClick={() => view.zoomBy(1.45, null, true)}>
            <Icon name="plus" />
          </button>
          <button
            type="button"
            aria-label="Perkecil"
            onClick={() => view.zoomBy(1 / 1.45, null, true)}
          >
            <Icon name="minus" />
          </button>
          <button type="button" aria-label="Lihat seluruh peta" onClick={view.fit}>
            <Icon name="fit" />
          </button>
        </div>
        <p className="scale-note">
          Peta ilustrasi · Tidak berskala
          {demo && <span className="demo">Demo</span>}
        </p>

        {current && (
          <PlaceCard
            place={current}
            entering={entering}
            expanded={expanded}
            saved={saved.includes(current.id)}
            closeRef={closeButton}
            onClose={dismiss}
            onExpand={() => setExpanded(!expanded)}
            onSave={() => toggleSaved(current.id)}
          />
        )}
      </main>
    </div>
  );
}
