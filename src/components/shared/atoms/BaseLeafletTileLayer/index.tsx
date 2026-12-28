import { tileLayer } from "leaflet";

import type { MapTile } from "@/config/mapTiles";
import { useLeafletLayer } from "@/hooks/shared/useLeaflet";

export interface BaseLeafletTileLayerProps {
  tile: MapTile;
}

/** Atom: gambar dasar peta. `AppLeafletMap` sudah memasangnya; pakai langsung hanya untuk sumber tambahan. */
const BaseLeafletTileLayer = ({ tile }: BaseLeafletTileLayerProps) => {
  const { url, attribution, maxZoom, hasDarkMode } = tile;

  useLeafletLayer(
    () => tileLayer(url, { attribution, maxZoom, className: hasDarkMode ? "app-leaflet-dark-tiles" : "" }),
    url
  );

  return null;
};

export default BaseLeafletTileLayer;
