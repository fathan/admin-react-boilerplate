import { createContext, useContext } from "react";

export type SkeletonAnimation = "pulse" | "shine" | "none";

/** Tampilan yang berlaku untuk semua skeleton di dalamnya. */
export interface SkeletonStyle {
  /** Default: `"pulse"`. */
  animation?: SkeletonAnimation;
  /** Warna dasar: token Chakra seperti `"blue.subtle"`, atau warna CSS seperti `"#dbeafe"`. */
  color?: string;
  /** Warna kilau untuk `shine`. Default: turunan dari `color`. */
  highlightColor?: string;
  /** Lama satu putaran animasi, dalam detik. Default: `1.2` untuk `pulse`, `2.5` untuk `shine`. */
  duration?: number;
}

export const SkeletonContext = createContext<SkeletonStyle>({});

/** Prop yang diisi langsung lebih diutamakan daripada milik grupnya. */
export const useSkeletonStyle = ({ animation, color, highlightColor, duration }: SkeletonStyle) => {
  const group = useContext(SkeletonContext);
  const kind = animation ?? group.animation ?? "pulse";

  return {
    animation: kind,
    color: color ?? group.color,
    // Kilau milik grup tidak cocok dipasangkan dengan warna lain
    highlightColor: highlightColor ?? (color ? undefined : group.highlightColor),
    duration: duration ?? group.duration ?? (kind === "shine" ? 2.5 : 1.2),
  };
};
