import { useEffect, useRef, useState } from "react";

export interface UseCountUpOptions {
  /** Jalankan animasi. Default: `true`. */
  enabled?: boolean;
  /** Lama animasi dalam milidetik. Default: `800`. */
  duration?: number;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

/** Jumlah desimal sebuah angka, mis. 12.5 → 1. Angka sementara dibulatkan ke sini agar 1000 tidak lewat "488,28". */
const countDecimals = (value: number) => (String(value).split(".")[1] ?? "").length;

/** Cepat di awal, melambat di akhir. */
const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3;

/**
 * Angka yang bergerak naik atau turun menuju `target`: dari 0 saat pertama tampil, lalu dari nilai
 * terakhir setiap kali `target` berubah. Langsung ke nilai akhir jika pengguna memilih "kurangi gerakan".
 */
export function useCountUp(target: number | null, { enabled = true, duration = 800 }: UseCountUpOptions = {}) {
  const shouldAnimate = enabled && duration > 0 && !prefersReducedMotion();
  const [display, setDisplay] = useState<number | null>(() => (shouldAnimate && target !== null ? 0 : target));
  // Nilai yang terakhir tampil, supaya animasi baru menyambung dari posisi sekarang.
  const lastShownRef = useRef(display ?? 0);

  useEffect(() => {
    if (target === null || !shouldAnimate || lastShownRef.current === target) {
      lastShownRef.current = target ?? 0;
      setDisplay(target);
      return undefined;
    }

    const from = lastShownRef.current;
    const decimals = countDecimals(target);
    let frame = 0;
    let start: number | null = null;

    const step = (time: number) => {
      start ??= time;
      const progress = Math.min(1, (time - start) / duration);
      const current =
        progress >= 1 ? target : Number((from + (target - from) * easeOutCubic(progress)).toFixed(decimals));
      lastShownRef.current = current;
      setDisplay(current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, shouldAnimate, duration]);

  return display;
}
