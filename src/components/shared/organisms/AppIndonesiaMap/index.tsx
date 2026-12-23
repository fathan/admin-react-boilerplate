import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { Map as MapIcon, Table2 } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseMapRegion from "@/components/shared/atoms/BaseMapRegion";
import { formatNumber } from "@/components/shared/atoms/BaseNumberFormat/utils";
import UIFilterChips from "@/components/shared/molecules/UIFilterChips";
import UIMapControls from "@/components/shared/molecules/UIMapControls";
import UIMapLegend, { type MapLegendItem } from "@/components/shared/molecules/UIMapLegend";
import UIMapTooltip from "@/components/shared/molecules/UIMapTooltip";
import UITable, { type UITableColumn } from "@/components/shared/molecules/UITable";

import { useIsPrinting } from "@/hooks/shared/usePrint";

import { ISLANDS, MAP_HEIGHT, MAP_WIDTH, PROVINCES } from "./provinces";
import type { Province, ProvinceDatum } from "./types";
import { useMapView } from "./useMapView";
import {
  DEFAULT_HOVER_COLOR,
  EMPTY_COLORS,
  getBreaks,
  getClassIndex,
  getLegendItems,
  MAP_COLORS,
  pickColors,
} from "./utils";
import { toPixel } from "./view.utils";

export type { Island, Province, ProvinceDatum } from "./types";

export interface AppIndonesiaMapProps {
  data: ProvinceDatum[];
  /** Nama peta untuk pembaca layar dan judul tabel, mis. `"Penjualan per provinsi"`. */
  label: string;
  /** Arti `value`, mis. `"pesanan"`. Tampil di keterangan, legenda, dan tabel. */
  valueLabel?: string;
  /** Default: angka format Indonesia. */
  formatValue?: (value: number) => string;
  /** Warna provinsi saat di-hover, satu warna atau berbeda per provinsi. Default: `"#F59E0B"`. */
  hoverColor?: string | ((province: Province, datum?: ProvinceDatum) => string);
  /** Warna dari nilai rendah ke tinggi. Jumlahnya menentukan jumlah kelas. Default: lima tingkat biru. */
  colors?: string[];
  /** Batas antarkelas dari yang terkecil, mis. `[100, 500]` untuk tiga kelas. Default: dihitung dari data. */
  breaks?: number[];
  /** Warna provinsi tanpa data. */
  emptyColor?: string;
  /** Ganti isi keterangan. */
  renderTooltip?: (province: Province, datum?: ProvinceDatum) => ReactNode;
  /** Jika diisi, provinsi bisa diklik. */
  onSelect?: (province: Province, datum?: ProvinceDatum) => void;
  /** Kode provinsi yang sedang dipilih. */
  selectedCode?: string;
  /** Legenda sendiri, mis. untuk warna kategori. `false` menyembunyikannya. */
  legend?: MapLegendItem[] | false;
  /** Klik legenda untuk menyorot provinsinya. Bisa lebih dari satu. Default: `true`. */
  isLegendClickable?: boolean;
  /** Tombol zoom, geser dengan menyeret, cubit, dan Ctrl + roda mouse. Default: `true`. */
  hasZoom?: boolean;
  /** Pilihan pulau untuk memperbesar peta. Default: `true`. */
  hasIslandFilter?: boolean;
  /** Tombol untuk melihat datanya sebagai tabel. Default: `true`. */
  hasTable?: boolean;
  className?: string;
}

type ActiveRegion = { code: string; x: number; y: number };

const ALL = "all";
const ISLAND_OPTIONS = [{ value: ALL, label: "Semua" }, ...ISLANDS.map(({ value, label }) => ({ value, label }))];
// Yang kecil digambar terakhir, supaya area sentuhnya tidak tertutup tetangganya
const DRAW_ORDER = [...PROVINCES].sort((a, b) => Number(!!a.isSmall) - Number(!!b.isSmall));

/**
 * Organism: peta Indonesia per provinsi dalam SVG. Keterangan tampil saat provinsi di-hover,
 * disentuh, atau di-focus dengan keyboard.
 */
const AppIndonesiaMap = ({
  data,
  label,
  valueLabel,
  formatValue = formatNumber,
  hoverColor = DEFAULT_HOVER_COLOR,
  colors,
  breaks: customBreaks,
  emptyColor,
  renderTooltip,
  onSelect,
  selectedCode,
  legend,
  isLegendClickable = true,
  hasZoom = true,
  hasIslandFilter = true,
  hasTable = true,
  className = "",
}: AppIndonesiaMapProps) => {
  const isPrinting = useIsPrinting();
  const theme = useTheme().resolvedTheme === "dark" && !isPrinting ? "dark" : "light";
  const mapRef = useRef<HTMLDivElement>(null);
  const regionRefs = useRef(new Map<string, SVGGElement>());
  const [active, setActive] = useState<ActiveRegion | null>(null);
  const [island, setIsland] = useState(ALL);
  const [highlightedLabels, setHighlightedLabels] = useState<string[]>([]);
  const [isTableOpen, setIsTableOpen] = useState(false);
  // Hanya satu provinsi yang masuk urutan Tab, sisanya dicapai dengan panah
  const [tabCode, setTabCode] = useState(PROVINCES[0]?.code);

  const dataByCode = useMemo(() => new Map(data.map((datum) => [datum.code, datum])), [data]);
  const provinces = island === ALL ? PROVINCES : PROVINCES.filter((province) => province.island === island);
  const { base, view, viewBox, isDragging, wasDragged, centerOn, controls, handlers } = useMapView({
    mapRef,
    baseViewBox: ISLANDS.find(({ value }) => value === island)?.viewBox ?? `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`,
    isEnabled: hasZoom,
    onMove: () => setActive(null),
  });
  const tabStop = provinces.some(({ code }) => code === tabCode) ? tabCode : provinces[0]?.code;

  const palette = colors ?? MAP_COLORS[theme];
  const noDataColor = emptyColor ?? EMPTY_COLORS[theme];
  const breaks = useMemo(() => {
    if (customBreaks) return customBreaks;
    const values = data.flatMap(({ value }) => (typeof value === "number" && Number.isFinite(value) ? [value] : []));
    return getBreaks(values, palette.length);
  }, [customBreaks, data, palette.length]);
  const classColors = pickColors(palette, breaks.length + 1);

  const hasValue = (datum?: ProvinceDatum): datum is ProvinceDatum & { value: number } =>
    typeof datum?.value === "number" && Number.isFinite(datum.value);
  const getValueText = (datum?: ProvinceDatum) => (hasValue(datum) ? formatValue(datum.value) : undefined);
  const getColor = (datum?: ProvinceDatum) =>
    datum?.color ?? (hasValue(datum) ? classColors[getClassIndex(datum.value, breaks)] : undefined) ?? noDataColor;
  const getHoverColor = (province: Province, datum?: ProvinceDatum) =>
    datum?.hoverColor ?? (typeof hoverColor === "function" ? hoverColor(province, datum) : hoverColor);

  const getLabel = (province: Province, datum?: ProvinceDatum) => {
    const value = getValueText(datum);
    const details = datum?.details?.map((detail) => `${detail.label} ${detail.value}`) ?? [];
    const parts = [value && [value, valueLabel].filter(Boolean).join(" "), ...details].filter(Boolean);
    return [province.name, ...(parts.length ? parts : ["Tidak ada data"])].join(", ");
  };

  const legendItems =
    legend ??
    [
      ...(data.some(hasValue) ? getLegendItems(breaks, classColors, formatValue) : []),
      ...(PROVINCES.some(({ code }) => getColor(dataByCode.get(code)) === noDataColor) ? [{ label: "Tidak ada data", color: noDataColor }] : []),
    ];

  // Dicocokkan lewat label, karena warnanya bisa berganti bersama tema
  const highlighted = (isLegendClickable && legendItems ? legendItems : []).filter((item) =>
    highlightedLabels.includes(item.label)
  );
  const isDimmed = (datum?: ProvinceDatum) =>
    highlighted.length > 0 && !highlighted.some(({ color }) => color === getColor(datum));

  const toggleHighlight = (item: string) => {
    const current = highlighted.map((legendItem) => legendItem.label);
    setHighlightedLabels(current.includes(item) ? current.filter((name) => name !== item) : [...current, item]);
  };

  const showAtPointer = (code: string, event: PointerEvent) => {
    const box = mapRef.current?.getBoundingClientRect();
    if (box) setActive({ code, x: event.clientX - box.left, y: event.clientY - box.top });
  };

  /** Untuk keyboard: keterangan tampil di tengah provinsinya. */
  const showAtCenter = (province: Province) => {
    const box = mapRef.current?.getBoundingClientRect();
    if (!box) return;
    const [x, y] = province.center;
    const position = toPixel(base, view, box, { x, y });
    const isVisible = position.x >= 0 && position.x <= box.width && position.y >= 0 && position.y <= box.height;
    setActive({
      code: province.code,
      // Provinsi di luar bagian yang terlihat digeser dulu ke tengah
      ...(isVisible ? position : toPixel(base, centerOn({ x, y }), box, { x, y })),
    });
  };

  const handleKeyDown = (event: KeyboardEvent, province: Province) => {
    if (event.key === "Escape") {
      setActive(null);
      return;
    }
    if (onSelect && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onSelect(province, dataByCode.get(province.code));
      return;
    }
    if (hasZoom && ["+", "=", "-", "0"].includes(event.key) && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      if (event.key === "0") controls.onReset();
      else if (event.key === "-") controls.onZoomOut();
      else controls.onZoomIn();
      return;
    }
    const index = provinces.indexOf(province);
    const last = provinces.length - 1;
    const target = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    const next = target === undefined ? undefined : provinces[target];
    if (!next) return;
    event.preventDefault();
    regionRefs.current.get(next.code)?.focus();
  };

  const renderRegion = (province: Province) => {
    const { code } = province;
    const datum = dataByCode.get(code);

    return (
      <BaseMapRegion
        key={code}
        ref={(element) => {
          if (element) regionRefs.current.set(code, element);
          else regionRefs.current.delete(code);
        }}
        data-province={code}
        path={province.path}
        isSmall={province.isSmall}
        fill={getColor(datum)}
        hoverFill={getHoverColor(province, datum)}
        isActive={active?.code === code}
        isDimmed={isDimmed(datum)}
        role={onSelect ? "button" : "img"}
        aria-label={getLabel(province, datum)}
        aria-pressed={onSelect ? selectedCode === code : undefined}
        tabIndex={code === tabStop ? 0 : -1}
        className={onSelect && !isDragging ? "cursor-pointer" : ""}
        onPointerMove={(event) => {
          if (!isDragging) showAtPointer(code, event);
        }}
        onPointerDown={(event) => showAtPointer(code, event)}
        onPointerLeave={(event) => {
          // Di layar sentuh keterangannya tetap tampil sampai bagian lain disentuh
          if (event.pointerType !== "touch") setActive(null);
        }}
        onClick={
          onSelect &&
          (() => {
            if (!wasDragged()) onSelect(province, datum);
          })
        }
        onFocus={(event) => {
          setTabCode(code);
          // Fokus dari klik sudah ditangani pointer
          if (event.currentTarget.matches(":focus-visible")) showAtCenter(province);
        }}
        onBlur={() => setActive(null)}
        onKeyDown={(event) => handleKeyDown(event, province)}
      />
    );
  };

  const renderOutline = (code: string | undefined, className: string) => {
    const province = provinces.find((item) => item.code === code);
    return (
      province && (
        // Digambar paling atas, supaya garisnya tidak tertutup provinsi tetangga
        <path
          d={province.path}
          fill="none"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          pointerEvents="none"
          className={className}
        />
      )
    );
  };

  const renderTooltipBox = () => {
    const province = PROVINCES.find(({ code }) => code === active?.code);
    if (!active || !province) return null;
    const datum = dataByCode.get(province.code);
    const isEmpty = !hasValue(datum) && !datum?.details?.length;

    return (
      <UIMapTooltip
        x={active.x}
        y={active.y}
        mapWidth={mapRef.current?.clientWidth ?? 0}
        mapHeight={mapRef.current?.clientHeight ?? 0}
        title={province.name}
        color={getColor(datum)}
        value={getValueText(datum)}
        valueLabel={isEmpty ? undefined : valueLabel}
        details={datum?.details}
      >
        {renderTooltip?.(province, datum) ??
          (isEmpty ? (
            <>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{province.name}</p>
              <p className="mt-1">Tidak ada data</p>
            </>
          ) : undefined)}
      </UIMapTooltip>
    );
  };

  const renderTable = () => {
    const detailLabels = [...new Set(data.flatMap(({ details = [] }) => details.map((detail) => detail.label)))];
    const columns: UITableColumn<Province>[] = [
      { key: "name", header: "Provinsi" },
      ...(data.some(hasValue)
        ? [
            {
              key: "value",
              header: valueLabel ?? "Nilai",
              align: "right" as const,
              cell: ({ code }: Province) => getValueText(dataByCode.get(code)) ?? "-",
            },
          ]
        : []),
      ...detailLabels.map((detailLabel) => ({
        key: `detail-${detailLabel}`,
        header: detailLabel,
        align: "right" as const,
        cell: ({ code }: Province) =>
          dataByCode.get(code)?.details?.find((detail) => detail.label === detailLabel)?.value ?? "-",
      })),
    ];
    const rows = [...provinces].sort(
      (a, b) => (dataByCode.get(b.code)?.value ?? -Infinity) - (dataByCode.get(a.code)?.value ?? -Infinity) || 0
    );
    return <UITable caption={label} isCaptionHidden size="sm" maxHeight={420} columns={columns} data={rows} rowKey="code" />;
  };

  return (
    <div className={`flex w-full flex-col gap-4 ${className}`}>
      {(hasIslandFilter || hasTable) && (
        <div className="flex items-center gap-3">
          {hasIslandFilter && (
            <UIFilterChips
              className="min-w-0 flex-1"
              label="Pilih pulau"
              options={ISLAND_OPTIONS}
              value={island}
              onChange={(value) => {
                setIsland(value);
                setActive(null);
              }}
            />
          )}
          {hasTable && (
            <BaseButton
              size="xs"
              variant="outline"
              className="ml-auto shrink-0"
              onClick={() => {
                setIsTableOpen(!isTableOpen);
                setActive(null);
              }}
            >
              {isTableOpen ? <MapIcon className="h-4 w-4" /> : <Table2 className="h-4 w-4" />}
              {isTableOpen ? "Lihat peta" : "Lihat tabel"}
            </BaseButton>
          )}
        </div>
      )}

      {isTableOpen ? (
        renderTable()
      ) : (
        <>
          <div ref={mapRef} className="relative">
            <svg
              role="group"
              aria-label={label}
              viewBox={viewBox}
              className={`block h-auto max-h-[30rem] w-full select-none ${
                hasZoom ? (isDragging ? "cursor-grabbing" : "cursor-grab") : ""
              }`}
              // Pada ukuran awal, geser atas-bawah di layar sentuh tetap menggulir halaman
              style={hasZoom ? { touchAction: view.zoom > 1 ? "none" : "pan-y" } : undefined}
              {...handlers}
              onPointerDown={(event) => {
                if (event.target === event.currentTarget) setActive(null);
                handlers.onPointerDown?.(event);
              }}
            >
              {DRAW_ORDER.filter((province) => provinces.includes(province)).map(renderRegion)}
              {renderOutline(selectedCode, "stroke-gray-900 stroke-[2.5px] dark:stroke-white")}
              {renderOutline(active?.code, "stroke-gray-900 stroke-[1.5px] dark:stroke-white")}
            </svg>
            {renderTooltipBox()}
          </div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            {legendItems && legendItems.length > 0 && (
              <UIMapLegend
                className="min-w-0 flex-1 basis-64"
                title={valueLabel}
                items={legendItems}
                activeLabels={highlighted.map((item) => item.label)}
                onToggle={isLegendClickable ? toggleHighlight : undefined}
              />
            )}
            {hasZoom && <UIMapControls className="ml-auto shrink-0" {...controls} />}
          </div>
        </>
      )}
    </div>
  );
};

export default AppIndonesiaMap;
