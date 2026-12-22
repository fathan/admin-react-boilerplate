import { useId } from "react";
import { useQueryClient } from "@tanstack/react-query";

import AppSelect2, { type Select2Fetcher, type Select2Value } from "@/components/shared/organisms/AppSelect2";

export type RegionLevel = "province" | "regency" | "district" | "village";

export interface Region {
  id: string;
  name: string;
}

export type RegionValue = Record<RegionLevel, Region | null>;

/** Mengambil daftar wilayah satu tingkat. `parentId` kosong hanya untuk provinsi. */
export type RegionLoader = (level: RegionLevel, parentId?: string) => Promise<Region[]>;

export interface AppRegionSelectProps {
  value: RegionValue;
  /** Tingkat di bawah pilihan yang berubah sudah dikosongkan. */
  onChange: (value: RegionValue) => void;
  /** Sumber data, mis. pemanggilan API. Hasilnya di-cache per induk. */
  loadRegions: RegionLoader;
  /** Tingkat terdalam yang ditampilkan. Default: `"village"`. */
  depth?: RegionLevel;
  /** Pesan error per tingkat, mis. dari validasi form. */
  errors?: Partial<Record<RegionLevel, string>>;
  labels?: Partial<Record<RegionLevel, string>>;
  required?: boolean;
  disabled?: boolean;
  /** Key cache react-query. Bedakan jika memakai lebih dari satu sumber data. Default: `["regions"]`. */
  queryKey?: readonly unknown[];
  className?: string;
}

const LEVELS: RegionLevel[] = ["province", "regency", "district", "village"];

const DEFAULT_LABELS: Record<RegionLevel, string> = {
  province: "Provinsi",
  regency: "Kabupaten/Kota",
  district: "Kecamatan",
  village: "Kelurahan/Desa",
};

export const EMPTY_REGION: RegionValue = { province: null, regency: null, district: null, village: null };

/** Isi satu tingkat dan kosongkan semua tingkat di bawahnya. */
export const setRegionLevel = (value: RegionValue, level: RegionLevel, region: Region | null): RegionValue => {
  const next = { ...value, [level]: region };
  LEVELS.slice(LEVELS.indexOf(level) + 1).forEach((lower) => {
    next[lower] = null;
  });
  return next;
};

/**
 * Organism: pilihan wilayah bertingkat dari provinsi sampai kelurahan.
 * Setiap tingkat aktif setelah induknya dipilih, dan dikosongkan saat induknya berubah.
 */
const AppRegionSelect = ({
  value,
  onChange,
  loadRegions,
  depth = "village",
  errors,
  labels,
  required = false,
  disabled = false,
  queryKey = ["regions"],
  className = "",
}: AppRegionSelectProps) => {
  const id = useId();
  const queryClient = useQueryClient();
  const levels = LEVELS.slice(0, LEVELS.indexOf(depth) + 1);

  const createFetcher =
    (level: RegionLevel, parentId?: string): Select2Fetcher =>
    async () => {
      // Pencarian berjalan di browser, jadi daftar yang sama tidak perlu diambil ulang
      const regions = await queryClient.fetchQuery({
        queryKey: [...queryKey, level, parentId ?? null],
        queryFn: () => loadRegions(level, parentId),
        staleTime: Infinity,
      });

      return { options: regions.map((region) => ({ label: region.name, value: region.id })), hasMore: false };
    };

  const handleChange = (level: RegionLevel, option: Select2Value) => {
    const region = option && !Array.isArray(option) ? { id: String(option.value), name: option.label } : null;
    onChange(setRegionLevel(value, level, region));
  };

  return (
    <div className={`grid grid-cols-1 gap-x-4 sm:grid-cols-2 ${className}`}>
      {levels.map((level, index) => {
        const parentLevel = LEVELS[index - 1];
        const parent = parentLevel ? value[parentLevel] : undefined;
        const label = labels?.[level] ?? DEFAULT_LABELS[level];
        const parentLabel = parentLevel ? (labels?.[parentLevel] ?? DEFAULT_LABELS[parentLevel]) : "";
        const isWaiting = !!parentLevel && !parent;
        const region = value[level];

        return (
          <AppSelect2
            key={level}
            name={`${id}-${level}`}
            label={label}
            placeholder={isWaiting ? `Pilih ${parentLabel.toLowerCase()} dulu` : `Pilih ${label.toLowerCase()}`}
            value={region ? { label: region.name, value: region.id } : null}
            onChange={(option) => handleChange(level, option)}
            fetcher={createFetcher(level, parent?.id)}
            queryKey={[...queryKey, "options", level, parent?.id ?? null]}
            filterLocally
            enabled={!isWaiting}
            isDisabled={disabled}
            isRequired={required}
            error={errors?.[level]}
          />
        );
      })}
    </div>
  );
};

export default AppRegionSelect;
