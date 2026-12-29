import { useRef } from "react";
import { Check, X } from "lucide-react";

import { measureContrast } from "../contrast";
import { useComputedValue } from "./useComputedValue";

// Dibulatkan ke bawah, supaya 4,49 tidak tertulis sebagai 4,5
const readContrast = (_: CSSStyleDeclaration, element: HTMLElement) => {
  const ratio = measureContrast(element);
  return ratio === null ? "" : (Math.floor(ratio * 100) / 100).toFixed(2);
};

interface ContrastSampleProps {
  /** Kelas warna teks dan latarnya, mis. `"bg-primary-600 text-white"`. */
  className: string;
  /** Batas minimum WCAG: 4.5 untuk teks, 3 untuk garis, ikon, dan grafik. */
  min: 3 | 4.5;
  /** Warna yang tidak punya kelas, mis. dari palet grafik. */
  color?: string;
}

/** Contoh pasangan warna dengan rasio kontras yang diukur langsung dari browser. */
export const ContrastSample = ({ className, min, color }: ContrastSampleProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const ratio = useComputedValue(ref, readContrast);
  const isEnough = Number(ratio) >= min;
  const Icon = isEnough ? Check : X;

  return (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <span
        ref={ref}
        aria-hidden="true"
        className={`rounded border border-gray-200 px-2 py-0.5 font-medium dark:border-white/10 ${className}`}
        style={color ? { color } : undefined}
      >
        {min === 3 ? "■" : "Aa"}
      </span>
      {ratio && (
        <span className="flex items-center gap-1 text-xs tabular-nums">
          {ratio.replace(".", ",")}:1
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {isEnough ? "cukup" : "kurang"}
        </span>
      )}
    </span>
  );
};
