import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Layer, Map as LeafletMap } from "leaflet";
import { createPortal } from "react-dom";

/** Diisi oleh `AppLeafletMap`. */
export const LeafletMapContext = createContext<LeafletMap | null>(null);

/** Objek peta Leaflet, untuk kebutuhan yang belum disediakan komponennya. */
export const useLeafletMap = () => {
  const map = useContext(LeafletMapContext);
  if (!map) throw new Error("Komponen Leaflet harus berada di dalam AppLeafletMap");
  return map;
};

/**
 * Pasang satu layer ke peta selama komponennya tampil. `null` sampai layer-nya terpasang.
 * Layer dibuat ulang hanya saat `key` berubah; perubahan lain diterapkan lewat efek di komponennya.
 */
export const useLeafletLayer = <T extends Layer>(create: () => T, key = "") => {
  const map = useLeafletMap();
  const [layer, setLayer] = useState<T | null>(null);
  const createRef = useRef(create);
  createRef.current = create;

  useEffect(() => {
    const newLayer = createRef.current();
    newLayer.addTo(map);
    setLayer(newLayer);

    return () => {
      newLayer.remove();
      setLayer(null);
    };
  }, [map, key]);

  return layer;
};

/** Popup berisi komponen React. Hasilnya harus ikut dirender. */
export const useLeafletPopup = (layer: Layer | null, content: ReactNode) => {
  const [container] = useState(() => document.createElement("div"));
  const hasPopup = Boolean(content);

  useEffect(() => {
    if (!layer || !hasPopup) return;
    layer.bindPopup(container, { minWidth: 120, maxWidth: 280 });
    return () => void layer.unbindPopup();
  }, [layer, hasPopup, container]);

  // Ukuran popup dihitung ulang saat isinya berubah. Petanya tidak ikut digeser.
  useEffect(() => {
    const popup = layer?.getPopup();
    if (!popup?.isOpen()) return;
    popup.options.autoPan = false;
    popup.update();
    popup.options.autoPan = true;
  }, [layer, content]);

  return hasPopup ? createPortal(content, container) : null;
};
