import { Fragment, useId, useState, type ReactNode } from "react";
import { Layers } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import BaseLeafletTileLayer from "@/components/shared/atoms/BaseLeafletTileLayer";
import type { MapTile } from "@/config/mapTiles";

export interface LeafletBaseLayer {
  id: string;
  label: string;
  tile: MapTile;
}

export interface LeafletOverlay {
  id: string;
  label: string;
  /** Marker, area, atau komponen peta lain. */
  content: ReactNode;
  /** Tampil sejak awal. Default: `true`. */
  isVisible?: boolean;
}

export interface UILeafletLayerControlProps {
  /** Pilihan peta dasar. Yang pertama aktif sejak awal. */
  baseLayers: LeafletBaseLayer[];
  /** Isi peta yang bisa ditampilkan dan disembunyikan. */
  overlays?: LeafletOverlay[];
  /** Panel terbuka sejak awal. Default: `false`. */
  isOpen?: boolean;
}

const OPTION = "flex cursor-pointer items-center gap-2 py-1 text-sm";
const INPUT = "m-0 h-4 w-4 accent-digital-blue-500";
const LEGEND = "mb-1 p-0 text-xs font-semibold text-gray-500 dark:text-gray-400";

/** Molecule: pilih peta dasar dan isi peta yang tampil. Pakai bersama `tile={false}` di `AppLeafletMap`. */
const UILeafletLayerControl = ({ baseLayers, overlays = [], isOpen: isInitiallyOpen = false }: UILeafletLayerControlProps) => {
  const id = useId();
  const [isOpen, setIsOpen] = useState(isInitiallyOpen);
  const [baseId, setBaseId] = useState(baseLayers[0]?.id);
  const [visibleIds, setVisibleIds] = useState(() =>
    overlays.filter(({ isVisible = true }) => isVisible).map((overlay) => overlay.id)
  );
  const activeBase = baseLayers.find((layer) => layer.id === baseId) ?? baseLayers[0];

  const toggleOverlay = (overlayId: string) =>
    setVisibleIds((ids) => (ids.includes(overlayId) ? ids.filter((item) => item !== overlayId) : [...ids, overlayId]));

  return (
    <>
      {activeBase && <BaseLeafletTileLayer key={activeBase.id} tile={activeBase.tile} />}
      {overlays.map(({ id: overlayId, content }) =>
        visibleIds.includes(overlayId) ? <Fragment key={overlayId}>{content}</Fragment> : null
      )}

      <div className="absolute right-3 top-3 z-[1000] flex max-h-[calc(100%_-_3rem)] flex-col items-end gap-2">
        <BaseIconButton
          ariaLabel="Pilih layer peta"
          title="Layer peta"
          size="sm"
          variant="outline"
          aria-expanded={isOpen}
          aria-controls={`${id}-panel`}
          icon={<Layers className="h-4 w-4" />}
          onClick={() => setIsOpen((value) => !value)}
          className="shrink-0 bg-white shadow dark:bg-dark-raised"
        />

        <div
          id={`${id}-panel`}
          hidden={!isOpen}
          className="min-w-44 space-y-3 overflow-y-auto rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-white/10 dark:bg-dark-raised"
        >
          <fieldset className="m-0 border-0 p-0">
            <legend className={LEGEND}>Peta dasar</legend>
            {baseLayers.map((layer) => (
              <label key={layer.id} className={OPTION}>
                <input
                  type="radio"
                  name={`${id}-base`}
                  checked={layer.id === activeBase?.id}
                  onChange={() => setBaseId(layer.id)}
                  className={INPUT}
                />
                {layer.label}
              </label>
            ))}
          </fieldset>

          {overlays.length > 0 && (
            <fieldset className="m-0 border-0 p-0">
              <legend className={LEGEND}>Tampilkan</legend>
              {overlays.map((overlay) => (
                <label key={overlay.id} className={OPTION}>
                  <input
                    type="checkbox"
                    checked={visibleIds.includes(overlay.id)}
                    onChange={() => toggleOverlay(overlay.id)}
                    className={INPUT}
                  />
                  {overlay.label}
                </label>
              ))}
            </fieldset>
          )}
        </div>
      </div>
    </>
  );
};

export default UILeafletLayerControl;
