import UISkeletonGroup, { type SkeletonLoadingProps } from "@/components/shared/molecules/UISkeletonGroup";

import { DEFAULT_COUNT, LAYOUTS, type SkeletonLayoutVariant } from "./layouts";

export type { SkeletonLayoutVariant } from "./layouts";

export interface UISkeletonLayoutProps extends SkeletonLoadingProps {
  variant: SkeletonLayoutVariant;
  /** Jumlah item, baris, batang, minggu, atau kolom. Tidak berlaku untuk `profile`, `article`, dan `dashboard`. */
  count?: number;
  /** Jumlah kolom untuk `table`. Default: `4`. */
  columns?: number;
}

/** Molecule: susunan skeleton siap pakai untuk bentuk halaman yang umum. */
const UISkeletonLayout = ({
  variant,
  count = DEFAULT_COUNT[variant],
  columns = 4,
  ...groupProps
}: UISkeletonLayoutProps) => (
  <UISkeletonGroup
    {...groupProps}
    skeleton={LAYOUTS[variant]({ items: Array.from({ length: count }, (_, index) => index), columns })}
  />
);

export default UISkeletonLayout;
