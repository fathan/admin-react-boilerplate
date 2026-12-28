import { useId } from "react";
import { Check, type LucideIcon } from "lucide-react";

import type { ThemeColor } from "@/config/themeColors";

export const OPTION_FOCUS =
  "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-digital-blue-500";

/** Garis 1px ditambah ring 1px: tebalnya 2px tanpa menggeser isi. */
export const OPTION_SELECTED =
  "border-digital-blue-500 font-medium ring-1 ring-digital-blue-500 dark:border-digital-blue-400 dark:ring-digital-blue-400";

export const OPTION_UNSELECTED =
  "border-gray-300 hover:bg-gray-50 dark:border-white/15 dark:hover:bg-white/5";

interface OptionGroupProps<T extends string> {
  label: string;
  value?: string;
  onChange: (value: T) => void;
  className?: string;
}

interface AppearanceOptionsProps<T extends string> extends OptionGroupProps<T> {
  options: { value: T; label: string; icon?: LucideIcon }[];
}

/** Pilihan berbentuk tombol sejajar. Isinya radio asli, jadi tombol panah dan pembaca layar langsung jalan. */
export function AppearanceOptions<T extends string>({
  label,
  value,
  onChange,
  options,
  className = "",
}: AppearanceOptionsProps<T>) {
  const id = useId();

  return (
    <div role="radiogroup" aria-labelledby={id} className={className}>
      <p id={id} className="mb-2 text-sm font-medium">
        {label}
      </p>
      <div className="grid auto-cols-fr grid-flow-col gap-2">
        {options.map(({ value: option, label: optionLabel, icon: Icon }) => (
          <label
            key={option}
            className={`relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border px-2 text-sm transition-colors duration-200 ${OPTION_FOCUS} ${
              Icon ? "py-3.5" : "py-2"
            } ${value === option ? OPTION_SELECTED : OPTION_UNSELECTED}`}
          >
            <input
              type="radio"
              name={id}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {Icon && <Icon aria-hidden="true" className="h-4 w-4" />}
            {optionLabel}
          </label>
        ))}
      </div>
    </div>
  );
}

interface AccentColorOptionsProps extends OptionGroupProps<ThemeColor> {
  options: { value: ThemeColor; label: string }[];
}

/** Lingkaran warna. `data-theme-color` membuat tiap lingkaran memakai warnanya sendiri, bukan warna aktif. */
export function AccentColorOptions({ label, value, onChange, options }: AccentColorOptionsProps) {
  const id = useId();

  return (
    <div role="radiogroup" aria-labelledby={id}>
      <p id={id} className="mb-2.5 text-sm font-medium">
        {label}
      </p>
      <div className="flex flex-wrap gap-3">
        {options.map(({ value: option, label: optionLabel }) => (
          <label
            key={option}
            title={optionLabel}
            data-theme-color={option}
            className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-digital-blue-500 text-white ring-offset-2 transition-shadow duration-200 dark:ring-offset-dark-surface ${OPTION_FOCUS} ${
              value === option
                ? "ring-2 ring-gray-900 dark:ring-white"
                : "hover:ring-2 hover:ring-gray-300 dark:hover:ring-white/30"
            }`}
          >
            <input
              type="radio"
              name={id}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              aria-label={optionLabel}
              className="sr-only"
            />
            {value === option && <Check aria-hidden="true" className="h-4 w-4" strokeWidth={2.5} />}
          </label>
        ))}
      </div>
    </div>
  );
}
