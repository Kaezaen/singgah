import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import type { Picture } from '../../catalog/art';
import type { ProvinceMap } from '../../catalog/map';
import { MAX_ZOOM, spotOf } from './camera';
import './explorer.css';
import { FilterBar } from './FilterBar';
import { passes, readAddress, writeAddress, type Filter } from './filters';
import { splitScale } from './groups';
import { Icon } from './Icon';
import { MapMarkers } from './MapMarkers';
import { PlaceCard } from './PlaceCard';
import { PlaceList } from './PlaceList';
import type { Place } from './places';
import { readSaved, writeSaved } from './saved';
import { SearchBox } from './SearchBox';
import { spacing } from './settle';
import { useMapCamera } from './useMapCamera';
import { useMapLayout, type Shared } from './useMapLayout';

interface Props {
  province: string;
  /** Logo URL. */
  mark: string;
  map: Pick<ProvinceMap, 'scenes' | 'thumbs' | 'filters' | 'clouds' | 'shore'>;
  places: Place[];
  /** Card scenes for places without a painting of their own, keyed by category ID. */
  general: Record<string, Picture | undefined>;
  demo: boolean;
}

const COMPACT = '(max-width: 699.98px)';

type Panel = 'list' | 'saved' | 'near' | null;

export function Explorer({ province, mark, map, places, general, demo }: Props) {
  const { scenes, thumbs, shore } = map;
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>();
  const [entering, setEntering] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  /** Members of a group that stays together even at the closest zoom. */
  const [near, setNear] = useState<Place[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [lasting, setLasting] = useState(true);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);

  const standing = useMemo(() => places.filter(spotOf), [places]);
  const passing = useMemo(() => places.filter((place) => passes(place, filter)), [filter, places]);
  const shownOnMap = useMemo(() => passing.filter(spotOf), [passing]);
  const shown = useMemo(() => new Set(shownOnMap.map(({ id }) => id)), [shownOnMap]);
  const current = standing.find(({ id }) => id === selected);
  const spot = current && spotOf(current);
  const view = useMapCamera(scenes, spot);
  const { open: openView, close: closeView, show: showSpot, fitCard, visit, rest } = view;
  const { points, shared, aside, names, hushed, noted } = useMapLayout(
    view.map,
    shore,
    shownOnMap,
    rest,
    current,
    hovered,
    focused,
  );

  const painting = useRef<HTMLImageElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLElement>(null);
  const main = useRef<HTMLElement>(null);
  const markers = useRef(new Map<string, HTMLElement>());
  /** The place whose marker has the focus. The focus follows it into and out of a group. */
  const held = useRef<string | null>(null);
  const handing = useRef(false);
  const live = useRef<string | null>(null);
  const sieve = useRef<Filter>(undefined);
  const focusCard = useRef(false);

  /** Shows a place, or none. `active` is false for direct links and history, which never animate. */
  const show = useCallback(
    (id: string | null, active: boolean, stay = false) => {
      const place = standing.find((item) => item.id === id);
      if ((place?.id ?? null) === live.current) return;
      const spot = place && spotOf(place);
      if (spot) openView(spot, active);
      else closeView(active, stay);
      live.current = place?.id ?? null;
      focusCard.current = active && Boolean(place);
      setSelected(live.current);
      setEntering(active);
      setExpanded(false);
      if (place) setPanel(null);
    },
    [standing, openView, closeView],
  );

  const sift = useCallback((next?: Filter) => {
    sieve.current = next;
    setFilter(next);
  }, []);

  useEffect(() => {
    const fromAddress = () => {
      const { id, filter } = readAddress(location.search);
      const place = standing.find((item) => item.id === id);
      // A picked place is always on the map, so it wins over a filter that leaves it out.
      sift(!place || passes(place, filter) ? filter : undefined);
      show(id, false);
    };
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
  }, [show, sift, standing]);

  useEffect(() => {
    if (!focusCard.current) return;
    focusCard.current = false;
    closeButton.current?.focus({ preventScroll: true });
  }, [selected]);

  useLayoutEffect(() => {
    const id = held.current;
    if (!id) return;
    const group = shared.find(({ places }) => places.some((place) => place.id === id));
    const marker = markers.current.get(group ? `group-${group.places[0]!.id}` : id);
    if (!marker || marker === document.activeElement) return;
    handing.current = true;
    marker.focus({ preventScroll: true });
    handing.current = false;
  }, [panel, selected, shared]);

  // Points and names keep their size while the map scales. Each gets its own value, because one
  // that the map hands down would restyle everything on it at every step of the wheel.
  useLayoutEffect(() => {
    const keeping = '.point > a, .group > button, .places > li:not(.point) .label';
    for (const element of view.map.current!.querySelectorAll<HTMLElement>(keeping))
      element.style.scale = String(1 / view.zoom);
  }, [shared, view.map, view.zoom]);

  // Offsets ignore the opening animation, so the card counts at its full height from the start.
  const { width, height } = rest?.view ?? {};
  useLayoutEffect(() => {
    const card = main.current?.querySelector<HTMLElement>('.card');
    if (card && !expanded) fitCard(main.current!.clientHeight - card.offsetTop, entering);
  }, [entering, expanded, fitCard, height, selected, width]);

  useEffect(() => {
    if (panel === 'near') list.current?.querySelector('a')?.focus();
  }, [panel, near]);

  const select = useCallback(
    (id: string) => {
      // Saved places may lie outside the filter. Picking one lifts it, and Back brings it back.
      const place = standing.find((item) => item.id === id)!;
      if (!passes(place, sieve.current)) sift();
      const address = location.pathname + writeAddress(id, sieve.current);
      // One history step per open card, so Back closes it.
      if (live.current) history.replaceState(history.state, '', address);
      else history.pushState({ card: true }, '', address);
      show(id, true);
    },
    [show, sift, standing],
  );

  const dismiss = useCallback(() => {
    held.current = live.current;
    show(null, true);
    if (history.state?.card) history.back();
    else history.replaceState(null, '', location.pathname + writeAddress(null, sieve.current));
  }, [show]);

  /** One history step per filter, so Back undoes it. The map itself stays where it is. */
  const changeFilter = useCallback(
    (next?: Filter) => {
      if (next === sieve.current) return;
      const open = standing.find(({ id }) => id === live.current);
      const keeps = open && passes(open, next);
      sift(next);
      if (open && !keeps) show(null, true, true);
      const address = location.pathname + writeAddress(live.current, next);
      history.pushState(null, '', address);
      setPanel((panel) => (panel === 'near' ? null : panel));
    },
    [show, sift, standing],
  );
  const clearFilter = useCallback(() => changeFilter(), [changeFilter]);

  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (live.current) return dismiss();
      if (panel === 'near') held.current = near[0]!.id;
      setPanel(null);
    };
    addEventListener('keydown', escape);
    return () => removeEventListener('keydown', escape);
  }, [dismiss, near, panel]);

  const choose = useCallback(
    (place: Place, event: MouseEvent, toggle = false) => {
      // Modified clicks and places that are not on the map follow the real link.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !spotOf(place))
        return;
      event.preventDefault();
      if (toggle && live.current === place.id) dismiss();
      else select(place.id);
    },
    [dismiss, select],
  );

  /** Zooms in until the group comes apart. When it never does, the list shows its members. */
  const openGroup = useCallback(
    ({ places: members }: Shared) => {
      if (!rest) return;
      const { scene, camera, zoom } = rest;
      const low = camera.k / zoom;
      const ids = members.map(({ id }) => id);
      const scale = splitScale(points, ids, camera.k, low * MAX_ZOOM, (k) =>
        spacing(scene, k / low),
      );
      if (scale)
        visit(
          members.map((place) => spotOf(place)!),
          scale,
        );
      if (live.current) dismiss();
      if (scale) {
        held.current = ids[0]!;
        setPanel(null);
      } else {
        held.current = null;
        setNear(members);
        setPanel('near');
      }
    },
    [dismiss, points, rest, visit],
  );

  const keep = useCallback((key: string, element: HTMLElement | null) => {
    if (element) markers.current.set(key, element);
    else markers.current.delete(key);
  }, []);
  const focusMarker = useCallback(
    (place: Place, element: HTMLElement) => {
      held.current = place.id;
      if (!element.matches(':focus-visible')) return;
      setFocused(place.id);
      // A marker that takes over the focus is in view already, and the camera may still glide.
      if (!handing.current) showSpot(spotOf(place)!);
    },
    [showSpot],
  );
  const blurMarker = useCallback(() => {
    held.current = null;
    setFocused(null);
  }, []);

  const openPanel = (name: Panel) => (event: MouseEvent) => {
    event.preventDefault();
    if (name && live.current) dismiss();
    setPanel(name);
  };

  const toggleSaved = (id: string) => {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    setLasting(writeSaved(next));
  };

  const kept = useMemo(() => places.filter(({ id }) => saved.includes(id)), [places, saved]);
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
    transform: camera ? `translate(${camera.x}px, ${camera.y}px) scale(${view.zoom})` : undefined,
  } as CSSProperties;

  return (
    <div
      className="explorer"
      data-ready={ready || undefined}
      data-card={spot && rest?.card?.side}
      data-panel={panel ?? undefined}
      data-zoomed={view.zoom > 1.02 || undefined}
    >
      <header className="bar">
        <div className="bar-brand">
          <span className="brand">
            <img src={mark} width="33" height="33" alt="" />
            Singgah
          </span>
          <h1>{province}</h1>
        </div>
        <SearchBox
          places={passing}
          thumbs={thumbs}
          filter={filter}
          onClearFilter={clearFilter}
          onChoose={choose}
        />
        <button
          type="button"
          className="bar-saved needs-script"
          aria-label="Simpanan"
          aria-pressed={panel === 'saved'}
          onClick={openPanel(panel === 'saved' ? null : 'saved')}
        >
          <Icon name="save" filled={panel === 'saved'} />
          <span>Simpanan</span>
        </button>
      </header>

      <main id="utama" ref={main}>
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
                sizes="max(100vw, 46vh)"
                width={tall.picture.width}
                height={tall.picture.height}
              />
              <img
                className="scenery"
                ref={painting}
                src={wide.picture.src}
                srcSet={wide.picture.srcSet}
                sizes="max(100vw, 176vh)"
                width={wide.picture.width}
                height={wide.picture.height}
                alt=""
                draggable={false}
                fetchPriority="high"
                onError={() => setFailed(true)}
              />
            </picture>
            <MapMarkers
              map={map}
              compact={COMPACT}
              places={standing}
              shown={shown}
              shared={shared}
              aside={aside}
              names={names}
              hushed={hushed}
              selected={selected}
              hovered={hovered}
              focused={focused}
              close={view.zoom > 1.3}
              keep={keep}
              onChoose={choose}
              onGroup={openGroup}
              onHover={setHovered}
              onFocus={focusMarker}
              onBlur={blurMarker}
            />
          </div>
        </div>

        <div className="tools">
          <div className="views" role="group" aria-label="Tampilan">
            <a href="#peta" aria-current={panel ? undefined : true} onClick={openPanel(null)}>
              Peta
            </a>
            <a
              href="#destinasi"
              aria-current={panel === 'list' || undefined}
              onClick={openPanel('list')}
            >
              Daftar
            </a>
          </div>
          <FilterBar
            places={places}
            pictures={map.filters}
            active={filter}
            onChange={changeFilter}
          />
        </div>

        <PlaceList
          title={
            panel === 'saved'
              ? 'Simpanan'
              : panel === 'near'
                ? `${near.length} tempat berdekatan`
                : 'Daftar tempat'
          }
          places={panel === 'saved' ? kept : panel === 'near' ? near : passing}
          summary={
            panel === 'saved' || panel === 'near'
              ? undefined
              : filter
                ? `${filter.name}: ${passing.length} dari ${places.length} tempat`
                : `${places.length} tempat`
          }
          thumbs={thumbs}
          listRef={list}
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
          <button type="button" aria-label="Perbesar" onClick={() => view.zoomBy(1.45, null)}>
            <Icon name="plus" />
          </button>
          <button type="button" aria-label="Perkecil" onClick={() => view.zoomBy(1 / 1.45, null)}>
            <Icon name="minus" />
          </button>
          <button
            type="button"
            className="controls-fit"
            aria-label="Lihat seluruh peta"
            onClick={view.fit}
          >
            <Icon name="fit" size={20} />
          </button>
        </div>
        <p className="scale-note" data-away={!noted || undefined}>
          <span>
            Peta ilustrasi<span className="dot"> · </span>Tidak berskala
          </span>
          {demo && <span className="demo">Demo</span>}
        </p>

        {current && (
          <PlaceCard
            place={current}
            general={general[current.categoryId]}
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
