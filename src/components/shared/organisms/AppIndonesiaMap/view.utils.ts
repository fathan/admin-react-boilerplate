export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

/** Titik tengah yang sedang dilihat, dalam koordinat peta. */
export interface MapView extends Point {
  zoom: number;
}

export const MAX_ZOOM = 8;
export const ZOOM_STEP = 1.5;

export const parseViewBox = (viewBox: string): Box => {
  const [left = 0, top = 0, width = 1, height = 1] = viewBox.split(" ").map(Number);
  return { left, top, width, height };
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const getInitialView = (base: Box): MapView => ({
  zoom: 1,
  x: base.left + base.width / 2,
  y: base.top + base.height / 2,
});

/** Titik tengahnya selalu di dalam peta, supaya petanya tidak pernah hilang saat digeser. */
export const moveTo = (base: Box, view: MapView, { x, y }: Point): MapView => ({
  zoom: view.zoom,
  x: clamp(x, base.left, base.left + base.width),
  y: clamp(y, base.top, base.top + base.height),
});

/** Ubah zoom dengan `anchor` tetap di tempatnya di layar, mis. titik di bawah kursor. */
export const zoomTo = (base: Box, view: MapView, nextZoom: number, anchor: Point = view): MapView => {
  const zoom = clamp(nextZoom, 1, MAX_ZOOM);
  const ratio = view.zoom / zoom;
  return moveTo(base, { ...view, zoom }, {
    x: anchor.x + (view.x - anchor.x) * ratio,
    y: anchor.y + (view.y - anchor.y) * ratio,
  });
};

/** Bagian peta yang terlihat. */
export const getVisibleBox = (base: Box, { x, y, zoom }: MapView): Box => {
  const width = base.width / zoom;
  const height = base.height / zoom;
  return { left: x - width / 2, top: y - height / 2, width, height };
};

/** Piksel per satuan peta. Sama seperti SVG: isinya dipaskan ke wadah, lalu diletakkan di tengah. */
export const getScale = (base: Box, view: MapView, size: { width: number; height: number }) =>
  Math.min(size.width / base.width, size.height / base.height) * view.zoom || 1;

/** Dari koordinat peta ke piksel, dihitung dari kiri atas wadah. */
export const toPixel = (base: Box, view: MapView, size: { width: number; height: number }, point: Point): Point => {
  const scale = getScale(base, view, size);
  return { x: size.width / 2 + (point.x - view.x) * scale, y: size.height / 2 + (point.y - view.y) * scale };
};

/** Kebalikan `toPixel`. */
export const toMapPoint = (base: Box, view: MapView, size: { width: number; height: number }, pixel: Point): Point => {
  const scale = getScale(base, view, size);
  return { x: view.x + (pixel.x - size.width / 2) / scale, y: view.y + (pixel.y - size.height / 2) / scale };
};
