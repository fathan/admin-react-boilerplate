import { useEffect } from "react";
import { polygon } from "leaflet";

import { useLeafletShape, type LeafletShapeProps } from "@/hooks/shared/useLeafletShape";
import type { MapPosition } from "@/utils/leaflet.utils";

export interface BaseLeafletPolygonProps extends LeafletShapeProps {
  /** Titik sudut secara berurutan. Titik terakhir otomatis tersambung ke titik pertama. */
  positions: MapPosition[];
}

/** Atom: area bersudut banyak di peta, mis. batas zona. */
const BaseLeafletPolygon = ({ positions, ...shapeProps }: BaseLeafletPolygonProps) => {
  const { shape, popupPortal } = useLeafletShape(
    (options) => polygon(positions, options),
    (layer) => layer.getBounds().getCenter(),
    shapeProps
  );

  useEffect(() => {
    shape?.setLatLngs(positions);
  }, [shape, positions]);

  return popupPortal;
};

export default BaseLeafletPolygon;
