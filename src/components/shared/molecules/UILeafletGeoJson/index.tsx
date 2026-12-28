import { useEffect, useRef, useState, type ReactNode } from "react";
import { circleMarker, geoJSON, CircleMarker, Path, Polyline, type PathOptions } from "leaflet";
import type { Feature, FeatureCollection } from "geojson";
import { flushSync } from "react-dom";

import { useLeafletLayer, useLeafletPopup } from "@/hooks/shared/useLeaflet";
import { makePathActivatable } from "@/utils/leaflet.utils";

export interface UILeafletGeoJsonProps {
  /** Simpan di luar komponen atau di `useMemo`: layer dibuat ulang setiap objeknya berganti. */
  data: FeatureCollection;
  /** Nama setiap feature, untuk pembaca layar. */
  getLabel: (feature: Feature) => string;
  /** Warna setiap feature. Default: warna tema. */
  getColor?: (feature: Feature) => string;
  /** Isi popup saat feature diklik. */
  renderPopup?: (feature: Feature) => ReactNode;
  onSelect?: (feature: Feature) => void;
}

const HOVER_STYLE: PathOptions = { weight: 4, fillOpacity: 0.45 };

/** Molecule: titik, garis, dan area dari data GeoJSON, lengkap dengan popup dan sorotan saat di-hover. */
const UILeafletGeoJson = ({ data, getLabel, getColor, renderPopup, onSelect }: UILeafletGeoJsonProps) => {
  const [active, setActive] = useState<Feature | null>(null);
  const callbacks = useRef({ getLabel, getColor, onSelect });
  callbacks.current = { getLabel, getColor, onSelect };
  const isInteractive = Boolean(renderPopup || onSelect);

  const getStyle = (feature?: Feature): PathOptions => {
    const color = (feature && callbacks.current.getColor?.(feature)) ?? "currentColor";
    return { color, fillColor: color, weight: 2, fillOpacity: 0.2, className: "text-digital-blue-500" };
  };

  const [version, setVersion] = useState({ data, id: 0 });
  if (version.data !== data) {
    setVersion({ data, id: version.id + 1 });
    setActive(null);
  }

  const layer = useLeafletLayer(
    () =>
      geoJSON(data, {
        interactive: isInteractive,
        bubblingMouseEvents: false,
        style: getStyle,
        pointToLayer: (feature, position) => circleMarker(position, { radius: 8, interactive: isInteractive, bubblingMouseEvents: false, ...getStyle(feature) }),
      }),
    `${version.id}-${isInteractive}`
  );
  const popupPortal = useLeafletPopup(layer, renderPopup && (active ? renderPopup(active) : " "));

  useEffect(() => {
    if (!layer || !isInteractive) return;
    const cleanups: (() => void)[] = [];

    layer.eachLayer((item) => {
      const feature = (item as { feature?: Feature }).feature;
      if (!(item instanceof Path) || !feature) return;

      const handlers = {
        // Isi popup harus sudah ada sebelum Leaflet menghitung ukurannya
        click: () => {
          flushSync(() => setActive(feature));
          callbacks.current.onSelect?.(feature);
        },
        mouseover: () => item.setStyle(HOVER_STYLE),
        mouseout: () => item.setStyle(getStyle(feature)),
      };
      item.on(handlers);

      const removeActivation = makePathActivatable(item, callbacks.current.getLabel(feature), () =>
        item instanceof CircleMarker ? item.getLatLng() : (item as Polyline).getBounds().getCenter()
      );
      cleanups.push(() => {
        item.off(handlers);
        removeActivation?.();
      });
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [layer, isInteractive]);

  return popupPortal;
};

export default UILeafletGeoJson;
