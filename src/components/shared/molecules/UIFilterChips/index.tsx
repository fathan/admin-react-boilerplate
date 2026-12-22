import BaseCountBadge from "@/components/shared/atoms/BaseCountBadge";

export interface UIFilterChipOption {
  value: string;
  label: string;
  /** Jumlah di samping label. `0` tidak ditampilkan. */
  count?: number;
}

export interface UIFilterChipsProps {
  options: UIFilterChipOption[];
  value: string;
  onChange: (value: string) => void;
  /** Nama kelompoknya untuk pembaca layar, mis. `"Saring percakapan"`. */
  label: string;
  className?: string;
}

/** Molecule: pilihan saringan satu baris. Bisa digulir ke samping jika tidak muat. */
const UIFilterChips = ({ options, value, onChange, label, className = "" }: UIFilterChipsProps) => (
  <div role="group" aria-label={label} className={`flex gap-2 overflow-x-auto p-0.5 [scrollbar-width:none] ${className}`}>
    {options.map((option) => {
      const isActive = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          aria-pressed={isActive}
          onClick={() => onChange(option.value)}
          className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
            isActive
              ? "border-digital-blue-500 bg-digital-blue-50 text-digital-blue-700 dark:bg-digital-blue-500/20 dark:text-digital-blue-200"
              : "border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-white/15 dark:text-gray-300 dark:hover:bg-white/5"
          }`}
        >
          {option.label}
          {!!option.count && <BaseCountBadge count={option.count} label={`${option.count} percakapan`} />}
        </button>
      );
    })}
  </div>
);

export default UIFilterChips;
