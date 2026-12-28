import { useEffect, useRef, useState, type ReactNode } from "react";
import { divIcon, marker as createMarker } from "leaflet";
import { createPortal } from "react-dom";

import { useLeafletLayer, useLeafletMap, useLeafletPopup } from "@/hooks/shared/useLeaflet";
import { makeActivatable, type MapPosition } from "@/utils/leaflet.utils";

export interface BaseLeafletMarkerProps {
  /** `[latitude, longitude]` */
  position: MapPosition;
  /** Nama lokasi, untuk tooltip dan pembaca layar. */
  label: string;
  /** Ganti pin bawaan dengan komponen, gambar, atau emoji. */
  icon?: ReactNode;
  /** Lebar dan tinggi ikon dalam piksel. Default: `[32, 32]`. */
  iconSize?: [width: number, height: number];
  /** Bagian ikon yang menunjuk lokasinya. Default: `"bottom"`. */
  iconAnchor?: "bottom" | "center";
  /** Isi popup saat marker diklik. */
  popup?: ReactNode;
  /** Buka popup sejak awal. Default: `false`. */
  isPopupOpen?: boolean;
  /** Bisa diseret, atau digeser dengan tombol panah saat difokuskan. Default: `false`. */
  isDraggable?: boolean;
  /** Posisi baru setelah digeser. Simpan ke state yang dipakai `position`. */
  onMove?: (position: MapPosition) => void;
  onClick?: () => void;
}

/** Jarak geser per tekan tombol panah, dalam piksel. */
const KEYBOARD_STEP = 10;
const ARROWS: Record<string, [x: number, y: number]> = {
  ArrowUp: [0, -KEYBOARD_STEP],
  ArrowDown: [0, KEYBOARD_STEP],
  ArrowLeft: [-KEYBOARD_STEP, 0],
  ArrowRight: [KEYBOARD_STEP, 0],
};

const DefaultPin = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-full w-full text-digital-blue-500 drop-shadow">
    <path
      d="M12 23.5S3.5 15.2 3.5 9a8.5 8.5 0 0 1 17 0c0 6.2-8.5 14.5-8.5 14.5Z"
      fill="currentColor"
      stroke="white"
      strokeWidth="1"
    />
    <circle cx="12" cy="9" r="3.2" fill="white" />
  </svg>
);

/** Atom: penanda satu titik di peta. Pin bawaannya mengikuti warna tema. */
const BaseLeafletMarker = ({
  position: [latitude, longitude],
  label,
  icon = <DefaultPin />,
  iconSize: [width, height] = [32, 32],
  iconAnchor = "bottom",
  popup,
  isPopupOpen = false,
  isDraggable = false,
  onMove,
  onClick,
}: BaseLeafletMarkerProps) => {
  const map = useLeafletMap();
  const [iconContainer] = useState(() => {
    const element = document.createElement("div");
    element.className = "h-full w-full";
    return element;
  });
  const isInteractive = Boolean(popup || onClick || isDraggable);
  const callbacks = useRef({ onMove, onClick });
  callbacks.current = { onMove, onClick };

  const marker = useLeafletLayer(
    () => createMarker([latitude, longitude], { draggable: isDraggable, interactive: isInteractive, keyboard: false }),
    `${isDraggable}-${isInteractive}`
  );
  const popupPortal = useLeafletPopup(marker, popup);

  useEffect(() => {
    marker?.setLatLng([latitude, longitude]);
  }, [marker, latitude, longitude]);

  useEffect(() => {
    if (!marker) return;
    const handlers = {
      click: () => callbacks.current.onClick?.(),
      dragend: () => {
        const { lat, lng } = marker.getLatLng();
        callbacks.current.onMove?.([lat, lng]);
        // Leaflet menutup popup selama marker diseret, dan sekali lagi oleh klik saat mouse dilepas
        setTimeout(() => marker.openPopup());
      },
    };
    marker.on(handlers);
    return () => void marker.off(handlers);
  }, [marker]);

  useEffect(() => {
    if (!marker) return;
    const isBottom = iconAnchor === "bottom";
    marker.options.title = label;
    marker.setIcon(
      divIcon({
        html: iconContainer,
        // Mengganti kotak putih bawaan Leaflet
        className: "app-leaflet-marker",
        iconSize: [width, height],
        iconAnchor: [width / 2, isBottom ? height : height / 2],
        popupAnchor: [0, isBottom ? -height : -height / 2],
      })
    );

    const element = marker.getElement();
    if (!element) return;
    if (!isInteractive) {
      element.setAttribute("role", "img");
      element.setAttribute("aria-label", label);
      return;
    }

    const removeActivation = makeActivatable(element, label, () => marker.fire("click", { latlng: marker.getLatLng() }));
    const moveWithArrow = (event: KeyboardEvent) => {
      const step = ARROWS[event.key];
      if (!isDraggable || !step) return;
      event.preventDefault();
      // Supaya petanya tidak ikut bergeser
      event.stopPropagation();
      const target = map.containerPointToLatLng(map.latLngToContainerPoint(marker.getLatLng()).add(step));
      marker.setLatLng(target);
      callbacks.current.onMove?.([target.lat, target.lng]);
    };
    element.addEventListener("keydown", moveWithArrow);

    return () => {
      removeActivation();
      element.removeEventListener("keydown", moveWithArrow);
    };
  }, [map, marker, iconContainer, width, height, iconAnchor, label, isInteractive, isDraggable]);

  useEffect(() => {
    if (isPopupOpen) marker?.openPopup();
  }, [marker, isPopupOpen]);

  return (
    <>
      {createPortal(icon, iconContainer)}
      {popupPortal}
    </>
  );
};

export default BaseLeafletMarker;
