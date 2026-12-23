import type { ReactNode } from "react";
import { Skeleton, Stack, type SkeletonProps } from "@chakra-ui/react";

import { useSkeletonStyle, type SkeletonStyle } from "./SkeletonContext";
import { useSkeletonColors } from "./useSkeletonColors";

export type { SkeletonAnimation, SkeletonStyle } from "./SkeletonContext";

export interface BaseSkeletonProps extends SkeletonStyle {
  /** `text` berupa `lines` baris, `circle` untuk avatar, `rect` untuk gambar atau blok. Default: `"text"`. */
  variant?: "text" | "circle" | "rect";
  /** Jumlah baris untuk varian `text`. Baris terakhir lebih pendek. Default: `3`. */
  lines?: number;
  /** Lebar baris terakhir jika barisnya lebih dari satu. Default: `"60%"`. */
  lastLineWidth?: string | number;
  /** Angka memakai skala jarak Chakra (`12` = 48px). String dipakai apa adanya, mis. `"60%"`. */
  width?: string | number;
  height?: string | number;
  /** Perbandingan sisi untuk `rect`, mis. `16 / 9`. Menggantikan `height`. */
  aspectRatio?: number;
  /** Sudut untuk `text` dan `rect`, mis. `"xl"`. */
  rounded?: SkeletonProps["rounded"];
  /** Saat `false`, `children` yang tampil. Default: `true`. */
  isLoading?: boolean;
  /** Konten aslinya. Tanpa `variant`, skeleton mengikuti ukuran konten ini. */
  children?: ReactNode;
  className?: string;
}

const REDUCED_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none" } };

/**
 * Atom: pengganti sementara yang bentuknya menyerupai konten yang sedang dimuat. Animasi dan warnanya
 * mengikuti `UISkeletonGroup` di atasnya, kecuali diisi langsung.
 */
const BaseSkeleton = ({
  variant,
  lines = 3,
  lastLineWidth = "60%",
  width,
  height,
  aspectRatio,
  rounded,
  isLoading = true,
  children,
  className,
  ...styleProps
}: BaseSkeletonProps) => {
  const { animation, color, highlightColor, duration } = useSkeletonStyle(styleProps);
  const { base, highlight } = useSkeletonColors(color, highlightColor);

  if (!isLoading) return <>{children}</>;

  const style: Record<string, string> = {
    "--duration": `${duration}s`,
    ...(animation === "shine" ? { "--start-color": base, "--end-color": highlight } : { backgroundColor: base }),
  };
  const look = { variant: animation, css: REDUCED_MOTION, style };

  if (children && !variant) {
    return (
      // `inert` mencegah tombol di dalam konten yang tertutup ikut mendapat fokus.
      <Skeleton {...look} className={className} rounded={rounded} width={width} height={height} aria-hidden="true" {...{ inert: "" }}>
        {children}
      </Skeleton>
    );
  }

  if (variant === "circle") {
    const size = width ?? height ?? 10;
    return <Skeleton {...look} className={className} borderRadius="full" flexShrink={0} width={size} height={size} />;
  }

  if (variant === "rect") {
    return (
      <Skeleton
        {...look}
        className={className}
        width={width ?? "full"}
        height={aspectRatio ? "auto" : height ?? 32}
        aspectRatio={aspectRatio}
        borderRadius={rounded ?? "md"}
      />
    );
  }

  return (
    <Stack gap={2} width={width ?? "full"} className={className}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          {...look}
          height={height ?? 4}
          width={index === lines - 1 && lines > 1 ? lastLineWidth : "full"}
          rounded={rounded}
        />
      ))}
    </Stack>
  );
};

export default BaseSkeleton;
