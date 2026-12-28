import { geoJSON, type LatLng, type Path } from "leaflet";
import type { GeoJsonObject } from "geojson";

/** Urutannya latitude lalu longitude. GeoJSON memakai urutan sebaliknya. */
export type MapPosition = [latitude: number, longitude: number];

/** Pojok barat daya dan timur laut. */
export type MapBounds = [southWest: MapPosition, northEast: MapPosition];

/** Area yang memuat seluruh isi GeoJSON, untuk prop `bounds` di `AppLeafletMap`. */
export const getGeoJsonBounds = (data: GeoJsonObject): MapBounds | undefined => {
  const bounds = geoJSON(data).getBounds();
  if (!bounds.isValid()) return undefined;
  return [
    [bounds.getSouth(), bounds.getWest()],
    [bounds.getNorth(), bounds.getEast()],
  ];
};

/** Membuat elemen di peta bisa difokuskan, lalu dijalankan dengan Enter atau Spasi. */
export const makeActivatable = (element: Element, label: string, onActivate: () => void) => {
  element.setAttribute("tabindex", "0");
  element.setAttribute("role", "button");
  element.setAttribute("aria-label", label);

  const handleKeyDown = (event: Event) => {
    const { key } = event as KeyboardEvent;
    if (key !== "Enter" && key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    onActivate();
  };
  element.addEventListener("keydown", handleKeyDown);

  return () => {
    element.removeEventListener("keydown", handleKeyDown);
    for (const name of ["tabindex", "role", "aria-label"]) element.removeAttribute(name);
  };
};

/** Sama, untuk area di peta. Popup dan klik ikut jalan, seolah titik tengahnya diklik. */
export const makePathActivatable = (path: Path, label: string, getCenter: () => LatLng) => {
  const element = path.getElement();
  return element && makeActivatable(element, label, () => path.fire("click", { latlng: getCenter() }, true));
};
