import { describe, expect, it } from "vitest";

import { getInitialView, getVisibleBox, MAX_ZOOM, moveTo, parseViewBox, toMapPoint, toPixel, zoomTo } from "./view.utils";

const base = parseViewBox("0 0 1000 400");
const size = { width: 500, height: 300 };
const start = getInitialView(base);

describe("map view", () => {
  it("shows the whole map at first", () => {
    expect(getVisibleBox(base, start)).toEqual(base);
  });

  it("keeps the anchor at the same place on screen while zooming", () => {
    const anchor = { x: 800, y: 100 };
    const zoomed = zoomTo(base, start, 3, anchor);

    expect(zoomed.zoom).toBe(3);
    const before = toPixel(base, start, size, anchor);
    const after = toPixel(base, zoomed, size, anchor);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
  });

  it("stays between the whole map and the largest zoom", () => {
    expect(zoomTo(base, start, 0.2).zoom).toBe(1);
    expect(zoomTo(base, start, 99).zoom).toBe(MAX_ZOOM);
  });

  it("cannot be moved out of sight", () => {
    expect(moveTo(base, start, { x: -5000, y: 5000 })).toEqual({ zoom: 1, x: 0, y: 400 });
  });

  it("converts between pixels and map positions", () => {
    const view = zoomTo(base, start, 2.5, { x: 300, y: 300 });
    const point = toMapPoint(base, view, size, { x: 120, y: 80 });
    const pixel = toPixel(base, view, size, point);
    expect(pixel.x).toBeCloseTo(120);
    expect(pixel.y).toBeCloseTo(80);
  });
});
