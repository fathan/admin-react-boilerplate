import { useEffect, useRef, type ReactNode } from "react";
import type { LatLng, Path } from "leaflet";

import { makePathActivatable } from "@/utils/leaflet.utils";
import { useLeafletLayer, useLeafletPopup } from "./useLeaflet";

/** Prop yang sama untuk semua bentuk di peta. */
export interface LeafletShapeProps {
  /** Nama areanya, untuk pembaca layar. Dipakai jika ada `popup` atau `onClick`. */
  label: string;
  /** Warna garis dan isi. Default: warna tema. */
  color?: string;
  /** 0 sampai 1. Default: `0.2`. */
  fillOpacity?: number;
  /** Tebal garis dalam piksel. Default: `2`. */
  weight?: number;
  /** Isi popup saat areanya diklik. */
  popup?: ReactNode;
  onClick?: () => void;
}

/** Diteruskan ke Leaflet saat bentuknya dibuat. `currentColor` mengikuti kelas warna temanya. */
export interface ShapeOptions {
  className: string;
  interactive: boolean;
  /** `false`: klik pada bentuknya tidak dihitung sebagai klik pada peta. */
  bubblingMouseEvents: boolean;
}

/** Bagian yang sama untuk lingkaran dan poligon: gaya, popup, klik, dan akses keyboard. */
export const useLeafletShape = <T extends Path>(
  create: (options: ShapeOptions) => T,
  getCenter: (shape: T) => LatLng,
  { label, color = "currentColor", fillOpacity = 0.2, weight = 2, popup, onClick }: LeafletShapeProps
) => {
  const isInteractive = Boolean(popup || onClick);
  const callbacks = useRef({ onClick, getCenter });
  callbacks.current = { onClick, getCenter };

  const shape = useLeafletLayer(
    () => create({ className: "text-digital-blue-500", interactive: isInteractive, bubblingMouseEvents: false }),
    String(isInteractive)
  );
  const popupPortal = useLeafletPopup(shape, popup);

  useEffect(() => {
    shape?.setStyle({ color, fillColor: color, fillOpacity, weight });
  }, [shape, color, fillOpacity, weight]);

  useEffect(() => {
    if (!shape || !isInteractive) return;
    const handleClick = () => callbacks.current.onClick?.();
    shape.on("click", handleClick);
    const removeActivation = makePathActivatable(shape, label, () => callbacks.current.getCenter(shape));

    return () => {
      shape.off("click", handleClick);
      removeActivation?.();
    };
  }, [shape, label, isInteractive]);

  return { shape, popupPortal };
};
