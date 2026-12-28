import { useRef } from "react";

import { formatCssColor } from "../cssColor";
import { useComputedValue } from "./useComputedValue";

const readBackground = (style: CSSStyleDeclaration) => formatCssColor(style.backgroundColor);

interface SwatchProps {
  /** Kelas `bg-*`. */
  className?: string;
  /** Variabel CSS, mis. `"--row-hover"`. */
  variable?: string;
  label: string;
}

/** Satu langkah skala: kotak warna, namanya, dan nilainya. */
export const Swatch = ({ className = "", label }: SwatchProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const value = useComputedValue(ref, readBackground);

  return (
    <div className="min-w-0">
      <div ref={ref} className={`h-12 rounded-lg border border-gray-200 dark:border-white/10 ${className}`} />
      <p className="mt-1 text-xs font-medium">{label}</p>
      <p className="break-words text-xs text-gray-600 dark:text-gray-400">{value}</p>
    </div>
  );
};

/** Kotak warna kecil dengan nilainya di samping, untuk dipakai di dalam tabel. */
export const InlineSwatch = ({ className = "", variable, label }: SwatchProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const value = useComputedValue(ref, readBackground);

  return (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <span
        ref={ref}
        role="img"
        aria-label={label}
        className={`h-6 w-6 shrink-0 rounded border border-gray-300 dark:border-white/20 ${className}`}
        style={variable ? { backgroundColor: `var(${variable})` } : undefined}
      />
      <span className="text-xs tabular-nums">{value}</span>
    </span>
  );
};

/** Satu baris skala, dari yang paling terang. */
export const ColorScale = ({ name, classNames }: { name: string; classNames: readonly string[] }) => (
  <section aria-label={`Skala ${name}`}>
    <h4 className="mb-2 text-sm font-semibold">
      <code>{name}-*</code>
    </h4>
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 xl:grid-cols-11">
      {classNames.map((className) => (
        <Swatch key={className} className={className} label={className.slice(className.lastIndexOf("-") + 1)} />
      ))}
    </div>
  </section>
);
