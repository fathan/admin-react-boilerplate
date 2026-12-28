import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { map as createMap, type LatLng, type Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";

import BaseLeafletTileLayer from "@/components/shared/atoms/BaseLeafletTileLayer";
import UIMapControls from "@/components/shared/molecules/UIMapControls";
import { MAP_TILES, type MapTile } from "@/config/mapTiles";
import { LeafletMapContext } from "@/hooks/shared/useLeaflet";
import type { MapBounds, MapPosition } from "@/utils/leaflet.utils";
import "./leaflet.css";

export interface AppLeafletMapProps {
  /** Nama peta untuk pembaca layar. */
  label: string;
  /** Titik tengah `[latitude, longitude]`. Default: Jakarta. */
  center?: MapPosition;
  /** 0 (seluruh dunia) sampai 19 (bangunan). Default: `12`. */
  zoom?: number;
  /** Tampilkan seluruh area ini. Menggantikan `center` dan `zoom`. */
  bounds?: MapBounds;
  /** Tinggi dalam satuan CSS. Lebarnya mengikuti wadah. Default: `"24rem"`. */
  height?: string;
  /** Sumber gambar peta. `false` jika diatur `UILeafletLayerControl`. Default: OpenStreetMap. */
  tile?: MapTile | false;
  /** Tombol perbesar, perkecil, dan kembali ke posisi awal. Default: `true`. */
  hasControls?: boolean;
  /** Zoom dengan roda mouse. Default: `false`, supaya halaman tetap bisa di-scroll. */
  hasScrollZoom?: boolean;
  onClick?: (position: MapPosition) => void;
  /** Marker, area, dan komponen Leaflet lain. */
  children?: ReactNode;
  className?: string;
}

const JAKARTA: MapPosition = [-6.2, 106.8167];

type ViewState = { canZoomIn: boolean; canZoomOut: boolean; isMoved: boolean };

/** Organism: peta interaktif Leaflet. Semua komponen `*Leaflet*` lain dipasang sebagai `children`-nya. */
const AppLeafletMap = ({
  label,
  center = JAKARTA,
  zoom = 12,
  bounds,
  height = "24rem",
  tile = MAP_TILES.street,
  hasControls = true,
  hasScrollZoom = false,
  onClick,
  children,
  className = "",
}: AppLeafletMapProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<LeafletMap | null>(null);
  const [viewState, setViewState] = useState<ViewState>({ canZoomIn: true, canZoomOut: true, isMoved: false });
  const home = useRef<{ center: LatLng; zoom: number }>();
  const onClickRef = useRef(onClick);
  onClickRef.current = onClick;

  // Dibandingkan lewat isinya, karena array baru dibuat setiap render
  const viewKey = JSON.stringify(bounds ?? [center, zoom]);
  const viewRef = useRef({ center, zoom, bounds });
  viewRef.current = { center, zoom, bounds };

  const goHome = useCallback((target: LeafletMap) => {
    const view = viewRef.current;
    if (view.bounds) target.fitBounds(view.bounds, { padding: [24, 24], animate: false });
    else target.setView(view.center, view.zoom, { animate: false });
    home.current = { center: target.getCenter(), zoom: target.getZoom() };
    target.fire("viewreset-home");
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isMotionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const instance = createMap(container, {
      zoomControl: false,
      zoomAnimation: !isMotionReduced,
      fadeAnimation: !isMotionReduced,
    });
    instance.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    goHome(instance);

    const updateViewState = () => {
      const start = home.current;
      const currentZoom = instance.getZoom();
      const offset = start ? instance.latLngToContainerPoint(start.center).distanceTo(instance.getSize().divideBy(2)) : 0;
      setViewState({
        canZoomIn: currentZoom < instance.getMaxZoom(),
        canZoomOut: currentZoom > instance.getMinZoom(),
        isMoved: currentZoom !== start?.zoom || offset > 2,
      });
    };
    instance.on("moveend zoomend zoomlevelschange viewreset-home", updateViewState);
    instance.on("click", ({ latlng }) => onClickRef.current?.([latlng.lat, latlng.lng]));

    // Mis. saat sidebar diciutkan, atau peta berada di dalam tab yang baru dibuka
    const observer = new ResizeObserver(() => instance.invalidateSize({ animate: false }));
    observer.observe(container);
    setMap(instance);

    return () => {
      observer.disconnect();
      instance.remove();
      setMap(null);
    };
  }, [goHome]);

  useEffect(() => {
    if (map) goHome(map);
  }, [map, viewKey, goHome]);

  useEffect(() => {
    if (hasScrollZoom) map?.scrollWheelZoom.enable();
    else map?.scrollWheelZoom.disable();
  }, [map, hasScrollZoom]);

  return (
    // Leaflet tidak mendukung RTL
    <div
      dir="ltr"
      className={`app-leaflet relative isolate w-full overflow-hidden rounded-lg border border-gray-200 dark:border-white/10 ${className}`}
      style={{ height }}
    >
      <div ref={containerRef} role="region" aria-label={label} className="h-full w-full" />

      {map && (
        <LeafletMapContext.Provider value={map}>
          {hasControls && (
            <UIMapControls
              onZoomIn={() => map.zoomIn()}
              onZoomOut={() => map.zoomOut()}
              onReset={() => goHome(map)}
              canZoomIn={viewState.canZoomIn}
              canZoomOut={viewState.canZoomOut}
              canReset={viewState.isMoved}
              className="!absolute left-3 top-3 z-[1000] rounded bg-white shadow dark:bg-dark-raised"
            />
          )}
          {tile && <BaseLeafletTileLayer tile={tile} />}
          {children}
        </LeafletMapContext.Provider>
      )}
    </div>
  );
};

export default AppLeafletMap;
