import type { ReactNode } from "react";
import { Skeleton, Stack, type SkeletonProps } from "@chakra-ui/react";

export interface BaseSkeletonProps {
  /** `text` berupa `lines` baris, `circle` untuk avatar, `rect` untuk gambar atau blok. Default: `"text"`. */
  variant?: "text" | "circle" | "rect";
  /** Jumlah baris untuk varian `text`. Baris terakhir lebih pendek. Default: `3`. */
  lines?: number;
  /** Angka memakai skala jarak Chakra (`12` = 48px). String dipakai apa adanya, mis. `"60%"`. */
  width?: string | number;
  height?: string | number;
  /** Default: `"pulse"`. */
  animation?: "pulse" | "shine" | "none";
  /** Sudut untuk `text` dan `rect`, mis. `"xl"`. */
  rounded?: SkeletonProps["rounded"];
  /** Saat `false`, `children` yang tampil. Default: `true`. */
  isLoading?: boolean;
  /** Konten aslinya. Tanpa `variant`, skeleton mengikuti ukuran konten ini. */
  children?: ReactNode;
}

/** Atom: pengganti sementara yang bentuknya menyerupai konten yang sedang dimuat. */
const BaseSkeleton = ({
  variant,
  lines = 3,
  width,
  height,
  animation = "pulse",
  rounded,
  isLoading = true,
  children,
}: BaseSkeletonProps) => {
  if (!isLoading) return <>{children}</>;

  if (children && !variant) {
    return (
      // `inert` mencegah tombol di dalam konten yang tertutup ikut mendapat fokus.
      <Skeleton variant={animation} rounded={rounded} width={width} height={height} aria-hidden="true" {...{ inert: "" }}>
        {children}
      </Skeleton>
    );
  }

  if (variant === "circle") {
    const size = width ?? height ?? 10;
    return <Skeleton variant={animation} borderRadius="full" flexShrink={0} width={size} height={size} />;
  }

  if (variant === "rect") {
    return <Skeleton variant={animation} width={width ?? "full"} height={height ?? 32} borderRadius={rounded ?? "md"} />;
  }

  return (
    <Stack gap={2} width={width ?? "full"}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          variant={animation}
          height={height ?? 4}
          width={index === lines - 1 && lines > 1 ? "60%" : "full"}
          rounded={rounded}
        />
      ))}
    </Stack>
  );
};

export default BaseSkeleton;
