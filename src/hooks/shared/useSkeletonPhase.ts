import { useEffect, useRef, useState } from "react";

/** `waiting`: tempatnya disiapkan tapi belum terlihat. `visible`: skeleton tampil. `done`: tampilkan konten. */
export type SkeletonPhase = "waiting" | "visible" | "done";

interface UseSkeletonPhaseOptions {
  /** Tunggu sebelum tampil, dalam milidetik. Data yang datang lebih cepat tidak memunculkan skeleton. */
  delay?: number;
  /** Begitu tampil, bertahan minimal selama ini, dalam milidetik. */
  minDuration?: number;
}

/** Cegah skeleton yang hanya berkedip saat data datang sangat cepat. */
export const useSkeletonPhase = (
  isLoading: boolean,
  { delay = 0, minDuration = 0 }: UseSkeletonPhaseOptions = {}
): SkeletonPhase => {
  const start: SkeletonPhase = delay > 0 ? "waiting" : "visible";
  const [phase, setPhase] = useState<SkeletonPhase>(isLoading ? start : "done");
  const shownAt = useRef<number | null>(null);

  useEffect(() => {
    if (isLoading) {
      // Dimuat lagi sebelum skeleton yang lama hilang: teruskan saja
      if (shownAt.current !== null) return;

      const show = () => {
        shownAt.current = Date.now();
        setPhase("visible");
      };
      if (delay <= 0) {
        show();
        return;
      }
      setPhase("waiting");
      const timer = setTimeout(show, delay);
      return () => clearTimeout(timer);
    }

    const finish = () => {
      shownAt.current = null;
      setPhase("done");
    };
    const remaining = shownAt.current === null ? 0 : shownAt.current + minDuration - Date.now();
    if (remaining <= 0) {
      finish();
      return;
    }
    const timer = setTimeout(finish, remaining);
    return () => clearTimeout(timer);
  }, [isLoading, delay, minDuration]);

  // Jangan menunggu effect: konten tidak boleh sempat tampil tanpa data, dan tidak perlu tertahan tanpa alasan
  if (isLoading) return phase === "done" ? start : phase;
  return minDuration > 0 && phase === "visible" ? "visible" : "done";
};
