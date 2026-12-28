import type { Feature, FeatureCollection } from "geojson";

import type { MapPosition } from "@/utils/leaflet.utils";

export const MONAS: MapPosition = [-6.1754, 106.8272];
export const GBK: MapPosition = [-6.2186, 106.8018];
export const KOTA_TUA: MapPosition = [-6.1352, 106.8133];

/** Zona rekaan di sekitar pusat kota. */
export const SAMPLE_ZONE: MapPosition[] = [
  [-6.19, 106.835],
  [-6.188, 106.868],
  [-6.212, 106.872],
  [-6.222, 106.848],
  [-6.208, 106.832],
];

/** Zona pengantaran rekaan. Ingat: koordinat GeoJSON memakai urutan longitude lalu latitude. */
export const DELIVERY_ZONES: FeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "Zona Utara", status: "Aktif", couriers: 12 },
      geometry: {
        type: "Polygon",
        coordinates: [[[106.79, -6.13], [106.85, -6.125], [106.86, -6.165], [106.8, -6.17], [106.79, -6.13]]],
      },
    },
    {
      type: "Feature",
      properties: { name: "Zona Selatan", status: "Padat", couriers: 5 },
      geometry: {
        type: "Polygon",
        coordinates: [[[106.785, -6.21], [106.84, -6.205], [106.85, -6.25], [106.795, -6.255], [106.785, -6.21]]],
      },
    },
    {
      type: "Feature",
      properties: { name: "Rute antarzona", status: "Aktif", couriers: 3 },
      geometry: {
        type: "LineString",
        coordinates: [[106.825, -6.15], [106.822, -6.18], [106.812, -6.23]],
      },
    },
    {
      type: "Feature",
      properties: { name: "Gudang pusat", status: "Aktif", couriers: 8 },
      geometry: { type: "Point", coordinates: [106.822, -6.188] },
    },
  ],
};

export const getZoneName = (feature: Feature) => String(feature.properties?.["name"]);
export const getZoneColor = (feature: Feature) => (feature.properties?.["status"] === "Padat" ? "#dc2626" : "#059669");
