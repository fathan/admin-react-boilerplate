import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";

import {
  getInitialView,
  getScale,
  getVisibleBox,
  MAX_ZOOM,
  moveTo,
  parseViewBox,
  toMapPoint,
  zoomTo,
  ZOOM_STEP,
  type MapView,
  type Point,
} from "./view.utils";

interface UseMapViewOptions {
  mapRef: RefObject<HTMLElement>;
  /** Bagian peta pada zoom awal. */
  baseViewBox: string;
  isEnabled: boolean;
  /** Dipanggil setiap kali petanya bergerak, mis. untuk menutup keterangan. */
  onMove: () => void;
}

/** Geseran di bawah jarak ini masih dianggap klik. */
const DRAG_THRESHOLD = 4;

const getMiddle = (points: Point[]): Point => ({
  x: points.reduce((sum, { x }) => sum + x, 0) / points.length,
  y: points.reduce((sum, { y }) => sum + y, 0) / points.length,
});
const getDistance = ([a, b]: Point[]) => (a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0);

/** Zoom dan geser peta lewat tombol, seret, cubit, dan Ctrl + roda mouse. */
export const useMapView = ({ mapRef, baseViewBox, isEnabled, onMove }: UseMapViewOptions) => {
  const base = parseViewBox(baseViewBox);
  const [stored, setStored] = useState({ baseViewBox, view: getInitialView(base) });
  const [isDragging, setIsDragging] = useState(false);
  const pointers = useRef(new Map<number, Point>());
  const pressedAt = useRef<Point | null>(null);
  const hasDragged = useRef(false);

  // Ganti pulau berarti mulai lagi dari zoom awal
  const isStale = stored.baseViewBox !== baseViewBox;
  if (isStale) setStored({ baseViewBox, view: getInitialView(base) });
  const view = isStale ? getInitialView(base) : stored.view;

  const change = (update: (view: MapView) => MapView) => {
    setStored((current) => ({ baseViewBox, view: update(current.view) }));
  };

  const getRect = () => mapRef.current?.getBoundingClientRect() ?? { left: 0, top: 0, width: 0, height: 0 };

  /** Zoom dengan titik di layar sebagai pusatnya. */
  const zoomAtScreen = (factor: number, { x, y }: Point) => {
    const rect = getRect();
    change((current) =>
      zoomTo(base, current, current.zoom * factor, toMapPoint(base, current, rect, { x: x - rect.left, y: y - rect.top }))
    );
  };

  const zoomBy = (factor: number) => {
    onMove();
    change((current) => zoomTo(base, current, current.zoom * factor));
  };

  // React memasang `onWheel` secara pasif, sehingga zoom bawaan browser tidak bisa dicegah dari sana
  const handleWheel = useRef<(event: WheelEvent) => void>();
  handleWheel.current = (event) => {
    // Tanpa Ctrl, roda mouse tetap menggulir halaman. Cubitan di touchpad juga terkirim sebagai Ctrl + roda.
    if (!isEnabled || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    onMove();
    zoomAtScreen(Math.exp(-Math.max(-50, Math.min(50, event.deltaY)) / 100), { x: event.clientX, y: event.clientY });
  };

  useEffect(() => {
    const element = mapRef.current;
    const listener = (event: WheelEvent) => handleWheel.current?.(event);
    element?.addEventListener("wheel", listener, { passive: false });
    return () => element?.removeEventListener("wheel", listener);
  });

  const handlePointerDown = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.isPrimary !== false) {
      pointers.current.clear();
      pressedAt.current = { x: event.clientX, y: event.clientY };
      hasDragged.current = false;
    }
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (!pointers.current.has(event.pointerId) || !pressedAt.current) return;
    const point = { x: event.clientX, y: event.clientY };

    if (!hasDragged.current) {
      if (pointers.current.size === 1 && getDistance([pressedAt.current, point]) < DRAG_THRESHOLD) return;
      hasDragged.current = true;
      setIsDragging(true);
      // Baru ditangkap saat benar-benar digeser, supaya klik biasa tetap sampai ke provinsinya
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }

    const before = [...pointers.current.values()];
    pointers.current.set(event.pointerId, point);
    const after = [...pointers.current.values()];
    const from = getMiddle(before);
    const to = getMiddle(after);
    const rect = getRect();

    onMove();
    if (before.length > 1 && getDistance(before) > 0) zoomAtScreen(getDistance(after) / getDistance(before), from);
    change((current) => {
      const scale = getScale(base, current, rect);
      return moveTo(base, current, { x: current.x - (to.x - from.x) / scale, y: current.y - (to.y - from.y) / scale });
    });
  };

  const handlePointerEnd = (event: PointerEvent) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size > 0) return;
    setIsDragging(false);
    // Kliknya datang tepat setelah ini. Klik berikutnya, mis. dari pembaca layar, bukan lagi bagian dari geseran
    setTimeout(() => {
      if (pointers.current.size === 0) hasDragged.current = false;
    });
  };

  const { left, top, width, height } = getVisibleBox(base, view);
  const initial = getInitialView(base);

  return {
    base,
    view,
    viewBox: `${left} ${top} ${width} ${height}`,
    isDragging,
    /** `true` jika tekanan terakhir ternyata geseran, jadi kliknya harus diabaikan. */
    wasDragged: () => hasDragged.current,
    centerOn: (point: Point) => {
      const next = moveTo(base, view, point);
      setStored({ baseViewBox, view: next });
      return next;
    },
    controls: {
      onZoomIn: () => zoomBy(ZOOM_STEP),
      onZoomOut: () => zoomBy(1 / ZOOM_STEP),
      onReset: () => {
        onMove();
        change(() => initial);
      },
      canZoomIn: view.zoom < MAX_ZOOM,
      canZoomOut: view.zoom > 1,
      canReset: view.zoom !== 1 || view.x !== initial.x || view.y !== initial.y,
    },
    handlers: isEnabled
      ? {
          onPointerDown: handlePointerDown,
          onPointerMove: handlePointerMove,
          onPointerUp: handlePointerEnd,
          onPointerCancel: handlePointerEnd,
          onPointerLeave: (event: PointerEvent) => {
            // Mouse yang keluar sebelum menjadi geseran tidak lagi dilacak
            if (!hasDragged.current && event.pointerType === "mouse") handlePointerEnd(event);
          },
        }
      : {},
  };
};
