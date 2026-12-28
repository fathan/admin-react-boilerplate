import { useEffect } from "react";
import { circle } from "leaflet";

import { useLeafletShape, type LeafletShapeProps } from "@/hooks/shared/useLeafletShape";
import type { MapPosition } from "@/utils/leaflet.utils";

export interface BaseLeafletCircleProps extends LeafletShapeProps {
  /** `[latitude, longitude]` */
  center: MapPosition;
  /** Jari-jari dalam meter. */
  radius: number;
}

/** Atom: lingkaran di peta, mis. jangkauan pengantaran. */
const BaseLeafletCircle = ({ center: [latitude, longitude], radius, ...shapeProps }: BaseLeafletCircleProps) => {
  const { shape, popupPortal } = useLeafletShape(
    (options) => circle([latitude, longitude], { radius, ...options }),
    (layer) => layer.getLatLng(),
    shapeProps
  );

  useEffect(() => {
    shape?.setLatLng([latitude, longitude]);
    shape?.setRadius(radius);
  }, [shape, latitude, longitude, radius]);

  return popupPortal;
};

export default BaseLeafletCircle;
