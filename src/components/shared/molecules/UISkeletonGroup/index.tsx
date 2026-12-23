import { useMemo, type ReactNode } from "react";

import { SkeletonContext, type SkeletonStyle } from "@/components/shared/atoms/BaseSkeleton/SkeletonContext";
import { useSkeletonPhase } from "@/hooks/shared/useSkeletonPhase";

export interface SkeletonLoadingProps extends SkeletonStyle {
  /** Saat `false`, `children` yang tampil. Default: `true`. */
  isLoading?: boolean;
  /** Konten aslinya. Pakai fungsi jika isinya butuh data yang belum ada saat memuat. */
  children?: ReactNode | (() => ReactNode);
  /** Tunggu sebelum tampil, dalam milidetik. Data yang datang lebih cepat tidak memunculkan skeleton. Default: `0`. */
  delay?: number;
  /** Begitu tampil, bertahan minimal selama ini, dalam milidetik, supaya tidak berkedip. Default: `0`. */
  minDuration?: number;
  /** Teks untuk pembaca layar. Default: `"Memuat data"`. */
  label?: string;
  className?: string;
}

export interface UISkeletonGroupProps extends SkeletonLoadingProps {
  /** Susunan `BaseSkeleton` yang tampil selama memuat. */
  skeleton: ReactNode;
}

/**
 * Molecule: pembungkus untuk susunan skeleton buatan sendiri. Mengatur animasi dan warna semua
 * `BaseSkeleton` di dalamnya, bergantian dengan konten, dan pengumuman untuk pembaca layar.
 */
const UISkeletonGroup = ({
  skeleton,
  isLoading = true,
  children,
  delay,
  minDuration,
  label = "Memuat data",
  className = "",
  animation,
  color,
  highlightColor,
  duration,
}: UISkeletonGroupProps) => {
  const phase = useSkeletonPhase(isLoading, { delay, minDuration });
  const style = useMemo(
    () => ({ animation, color, highlightColor, duration }),
    [animation, color, highlightColor, duration]
  );

  if (phase === "done") return <>{typeof children === "function" ? children() : children}</>;

  return (
    <div role="status" className={`w-full ${className}`}>
      {phase === "visible" && <span className="sr-only">{label}</span>}
      {/* Selama menunggu, tempatnya tetap dipakai supaya halaman tidak bergeser */}
      <div aria-hidden="true" className={phase === "waiting" ? "invisible" : undefined}>
        <SkeletonContext.Provider value={style}>{skeleton}</SkeletonContext.Provider>
      </div>
    </div>
  );
};

export default UISkeletonGroup;
