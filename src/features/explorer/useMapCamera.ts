import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type MouseEvent,
} from 'react';
import type { Landmark, ProvinceMap } from '../../catalog/map';
import { bound, coverScale, frame, home, sceneName, zoomAt, type Camera } from './camera';

/** A press that travels farther than this is a drag, so it never activates a landmark. */
const DRAG_THRESHOLD = 6;

/**
 * Sole owner of the map camera. `camera` stays null in the first view, which CSS lays out alone.
 * `selected` is the landmark whose card is open.
 */
export function useMapCamera(scenes: ProvinceMap['scenes'], selected: Landmark | undefined) {
  const map = useRef<HTMLDivElement>(null);
  const live = useRef<Camera | null>(null);
  const before = useRef<{ camera: Camera | null } | null>(null);
  const chosen = useRef(selected);
  const pointers = useRef(new Map<number, [number, number]>());
  const travelled = useRef(0);
  const [camera, setCamera] = useState<Camera | null>(null);
  const [zoom, setZoom] = useState(1);
  const [glide, setGlide] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    chosen.current = selected;
  }, [selected]);

  const measure = useCallback(() => {
    const view = { width: map.current!.clientWidth, height: map.current!.clientHeight };
    const scene = scenes[sceneName(view)];
    return { view, scene, now: live.current ?? home(scene, view) };
  }, [scenes]);

  const apply = useCallback(
    (next: Camera | null, smooth: boolean) => {
      live.current = next;
      const { view, scene } = measure();
      setGlide(smooth);
      setCamera(next);
      setZoom(next ? next.k / coverScale(scene, view) : 1);
    },
    [measure],
  );

  /** Remembers the view, then brings a landmark clear of its card. */
  const open = useCallback(
    (landmark: Landmark, smooth: boolean) => {
      if (!chosen.current) before.current = { camera: live.current };
      chosen.current = landmark;
      const { view, scene, now } = measure();
      apply(frame(landmark, now, scene, view), smooth);
    },
    [apply, measure],
  );

  /** Returns to the remembered view, unless the visitor has moved the map since. */
  const close = useCallback(
    (smooth: boolean) => {
      chosen.current = undefined;
      const { view, scene, now } = measure();
      apply(before.current ? before.current.camera : bound(now, scene, view, false), smooth);
      before.current = null;
    },
    [apply, measure],
  );

  const zoomBy = useCallback(
    (factor: number, point: [number, number] | null, smooth: boolean) => {
      const { view, scene, now } = measure();
      const middle: [number, number] = [view.width / 2, view.height / 2];
      before.current = null;
      apply(zoomAt(now, factor, point ?? middle, scene, view, Boolean(chosen.current)), smooth);
    },
    [apply, measure],
  );

  const fit = useCallback(() => {
    const { view, scene } = measure();
    before.current = null;
    apply(chosen.current ? frame(chosen.current, home(scene, view), scene, view) : null, true);
  }, [apply, measure]);

  /** Keyboard focus may reach a landmark outside the view. Bring it back at once, without motion. */
  const show = useCallback(
    (landmark: Landmark) => {
      if (!live.current || chosen.current) return;
      const { view, scene, now } = measure();
      apply(frame(landmark, now, scene, view, false), false);
    },
    [apply, measure],
  );

  const point = (event: { clientX: number; clientY: number }): [number, number] => {
    const box = map.current!.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };

  useEffect(() => {
    const element = map.current!;
    // React listens passively, which would let the page zoom or scroll along.
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const lines = event.deltaMode === 1 ? 24 : 1;
      const delta = Math.min(120, Math.max(-120, event.deltaY * lines));
      zoomBy(Math.exp(-delta * 0.0022), point(event), false);
    };
    element.addEventListener('wheel', wheel, { passive: false });
    let width = element.clientWidth;
    let height = element.clientHeight;
    const watch = new ResizeObserver(() => {
      if (element.clientWidth === width && element.clientHeight === height) return;
      width = element.clientWidth;
      height = element.clientHeight;
      before.current = chosen.current ? { camera: null } : null;
      live.current = null;
      const { view, scene, now } = measure();
      apply(chosen.current ? frame(chosen.current, now, scene, view) : null, false);
    });
    watch.observe(element);
    return () => {
      element.removeEventListener('wheel', wheel);
      watch.disconnect();
    };
  }, [apply, measure, zoomBy]);

  const release = (event: PointerEvent) => {
    pointers.current.delete(event.pointerId);
    if (!pointers.current.size) setDragging(false);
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
        zoomBy(gap(to) / gap(from), [(to[0] + other[0]) / 2, (to[1] + other[1]) / 2], false);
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
      apply(bound(moved, scene, view, Boolean(chosen.current)), false);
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

  return { map, camera, zoom, glide, dragging, handlers, open, close, zoomBy, fit, show };
}
