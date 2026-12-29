import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type MouseEvent,
} from 'react';
import type { ProvinceMap, SceneName, Spot } from '../../catalog/map';
import {
  bound,
  coverScale,
  frame,
  gather,
  home,
  reveal,
  sceneName,
  SHORT_CARD,
  zoomAt,
  type Camera,
  type Card,
  type Size,
} from './camera';

/** A press that travels farther than this is a drag, so it never activates a place. */
const DRAG_THRESHOLD = 6;
/** Milliseconds without another turn of the wheel before the zoom counts as finished. */
const WHEEL_PAUSE = 140;

/** The view between two gestures. Groups and names come from this, never from a moving map. */
export interface Rest {
  scene: SceneName;
  view: Size;
  camera: Camera;
  zoom: number;
  /** The painting at this scale, in screen pixels. */
  painting: Size;
  /** The open card. */
  card?: Card;
  /** The first view, before the visitor moved or zoomed the map. */
  home: boolean;
}

/**
 * Sole owner of the map camera. `camera` stays null in the first view, which CSS lays out alone.
 * `selected` is the place whose card is open.
 */
export function useMapCamera(scenes: ProvinceMap['scenes'], selected: Spot | undefined) {
  const map = useRef<HTMLDivElement>(null);
  const live = useRef<Camera | null>(null);
  const before = useRef<{ camera: Camera | null } | null>(null);
  const chosen = useRef(selected);
  /** Where the open card stands. It keeps its side until another place is picked. */
  const card = useRef<Card>(undefined);
  const pointers = useRef(new Map<number, [number, number]>());
  const travelled = useRef(0);
  const [camera, setCamera] = useState<Camera | null>(null);
  const [zoom, setZoom] = useState(1);
  const [glide, setGlide] = useState(false);
  const [rest, setRest] = useState<Rest | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    chosen.current = selected;
  }, [selected]);

  const measure = useCallback(() => {
    const view = { width: map.current!.clientWidth, height: map.current!.clientHeight };
    const scene = scenes[sceneName(view)];
    return { view, scene, now: live.current ?? home(scene, view) };
  }, [scenes]);

  /** True while `rest` lags behind a drag, a pinch or the wheel. */
  const moving = useRef(false);
  /** Tells explorer.css to stop blurring the map behind the glass. Past React, which renders less. */
  const mark = (on: boolean) =>
    map.current!.closest('.explorer')!.toggleAttribute('data-moving', on);
  const settle = useCallback(() => {
    moving.current = false;
    mark(false);
    const { view, scene, now } = measure();
    setRest({
      scene: sceneName(view),
      view,
      camera: now,
      zoom: now.k / coverScale(scene, view),
      painting: { width: scene.width * now.k, height: scene.height * now.k },
      card: card.current,
      home: !live.current,
    });
  }, [measure]);

  const apply = useCallback(
    (next: Camera | null, smooth: boolean, gesture = false) => {
      live.current = next;
      const { view, scene } = measure();
      setGlide(smooth);
      setCamera(next);
      setZoom(next ? next.k / coverScale(scene, view) : 1);
      if (!gesture) return settle();
      if (moving.current) return;
      moving.current = true;
      mark(true);
    },
    [measure, settle],
  );

  /** Remembers the view, then brings a place clear of its card. */
  const open = useCallback(
    (spot: Spot, smooth: boolean) => {
      if (!chosen.current) before.current = { camera: live.current };
      chosen.current = spot;
      const { view, scene, now } = measure();
      const next = frame(spot, now, scene, view, SHORT_CARD);
      card.current = next.card;
      apply(next.camera, smooth);
    },
    [apply, measure],
  );

  /** Takes the real height of the open card on a phone, before the browser paints it. */
  const fitCard = useCallback(
    (height: number, smooth: boolean) => {
      if (!chosen.current || card.current?.side !== 'bottom') return;
      if (height === card.current.tall) return;
      card.current = { side: 'bottom', tall: height };
      const { view, scene, now } = measure();
      apply(reveal(chosen.current, now, scene, view, card.current), smooth);
    },
    [apply, measure],
  );

  /**
   * Returns to the remembered view, unless the visitor has moved the map since. With `stay` the
   * map keeps still and only covers the space that the card leaves empty.
   */
  const close = useCallback(
    (smooth: boolean, stay = false) => {
      if (stay) before.current = null;
      chosen.current = undefined;
      card.current = undefined;
      const { view, scene, now } = measure();
      apply(before.current ? before.current.camera : bound(now, scene, view), smooth);
      before.current = null;
    },
    [apply, measure],
  );

  const zoomBy = useCallback(
    (factor: number, point: [number, number] | null, gesture = false) => {
      const { view, scene, now } = measure();
      const middle: [number, number] = [view.width / 2, view.height / 2];
      before.current = null;
      apply(zoomAt(now, factor, point ?? middle, scene, view, card.current), !gesture, gesture);
    },
    [apply, measure],
  );

  /** Brings a few places together in the middle of the view. */
  const visit = useCallback(
    (spots: readonly Spot[], k: number) => {
      const { view, scene } = measure();
      before.current = null;
      const points = spots.map(({ at }) => at[sceneName(view)]);
      apply(gather(points, k, scene, view), true);
    },
    [apply, measure],
  );

  const fit = useCallback(() => {
    const { view, scene } = measure();
    before.current = null;
    const start = home(scene, view);
    apply(chosen.current ? reveal(chosen.current, start, scene, view, card.current) : null, true);
  }, [apply, measure]);

  /** Keyboard focus may reach a place outside the view. Bring it back at once, without motion. */
  const show = useCallback(
    (spot: Spot) => {
      if (!live.current || chosen.current) return;
      const { view, scene, now } = measure();
      apply(reveal(spot, now, scene, view), false);
    },
    [apply, measure],
  );

  const point = (event: { clientX: number; clientY: number }): [number, number] => {
    const box = map.current!.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };

  useEffect(() => {
    const element = map.current!;
    let pause = 0;
    // React listens passively, which would let the page zoom or scroll along.
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const lines = event.deltaMode === 1 ? 24 : 1;
      const delta = Math.min(120, Math.max(-120, event.deltaY * lines));
      zoomBy(Math.exp(-delta * 0.0022), point(event), true);
      clearTimeout(pause);
      pause = window.setTimeout(() => {
        if (moving.current && !pointers.current.size) settle();
      }, WHEEL_PAUSE);
    };
    element.addEventListener('wheel', wheel, { passive: false });
    settle();
    let width = element.clientWidth;
    let height = element.clientHeight;
    const watch = new ResizeObserver(() => {
      if (element.clientWidth === width && element.clientHeight === height) return;
      width = element.clientWidth;
      height = element.clientHeight;
      before.current = chosen.current ? { camera: null } : null;
      live.current = null;
      const { view, scene, now } = measure();
      const next = chosen.current && frame(chosen.current, now, scene, view, card.current?.tall);
      card.current = next?.card;
      apply(next?.camera ?? null, false);
    });
    watch.observe(element);
    return () => {
      clearTimeout(pause);
      element.removeEventListener('wheel', wheel);
      watch.disconnect();
    };
  }, [apply, measure, settle, zoomBy]);

  const release = (event: PointerEvent) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size) return;
    setDragging(false);
    if (moving.current) settle();
  };

  const handlers = {
    onPointerDown: (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (!pointers.current.size) travelled.current = 0;
      pointers.current.set(event.pointerId, point(event));
    },
    onPointerMove: (event: PointerEvent) => {
      const from = pointers.current.get(event.pointerId);
      if (!from) return;
      const to = point(event);
      const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
      if (other) {
        const gap = ([x, y]: [number, number]) => Math.hypot(x - other[0], y - other[1]) || 1;
        travelled.current = Infinity;
        pointers.current.set(event.pointerId, to);
        zoomBy(gap(to) / gap(from), [(to[0] + other[0]) / 2, (to[1] + other[1]) / 2], true);
        return;
      }
      const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
      travelled.current = Math.max(travelled.current, Math.hypot(dx, dy));
      if (travelled.current < DRAG_THRESHOLD) return;
      pointers.current.set(event.pointerId, to);
      if (!dragging) {
        map.current!.setPointerCapture(event.pointerId);
        setDragging(true);
      }
      const { view, scene, now } = measure();
      before.current = null;
      const moved = { k: now.k, x: now.x + dx, y: now.y + dy };
      apply(bound(moved, scene, view, card.current), false, true);
    },
    onPointerUp: release,
    onPointerCancel: release,
    onClickCapture: (event: MouseEvent) => {
      // Keyboard clicks have no detail, so an earlier drag never blocks them.
      if (event.detail === 0 || travelled.current < DRAG_THRESHOLD) return;
      event.preventDefault();
      event.stopPropagation();
    },
  };

  return {
    map,
    camera,
    zoom,
    glide,
    dragging,
    rest,
    handlers,
    open,
    close,
    fitCard,
    zoomBy,
    visit,
    fit,
    show,
  };
}
