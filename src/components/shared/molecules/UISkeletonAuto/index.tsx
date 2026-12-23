import { Fragment, type CSSProperties, type ReactNode } from "react";

import { useSkeletonStyle } from "@/components/shared/atoms/BaseSkeleton/SkeletonContext";
import { useSkeletonColors } from "@/components/shared/atoms/BaseSkeleton/useSkeletonColors";
import UISkeletonGroup, { type SkeletonLoadingProps } from "@/components/shared/molecules/UISkeletonGroup";

import "./skeleton-auto.css";

export interface UISkeletonAutoProps extends SkeletonLoadingProps {
  /** Komponen aslinya dengan data contoh. Panjang teksnya menentukan panjang skeleton. */
  sample: ReactNode;
  /** Ulangi `sample` sebanyak ini, mis. untuk daftar. Default: `1`. */
  count?: number;
  /** Class untuk wadah `sample`, mis. `"grid grid-cols-3 gap-4"`. Samakan dengan wadah aslinya. */
  sampleClassName?: string;
}

/**
 * Molecule: skeleton yang bentuknya diambil dari komponen aslinya, jadi tidak perlu menyusun apa pun
 * dan selalu ikut berubah saat komponennya diubah.
 *
 * Atur bagian tertentu lewat atribut `data-skeleton` di komponennya: `"block"` menjadi satu blok,
 * `"keep"` dibiarkan apa adanya, dan `"hide"` disembunyikan.
 */
const UISkeletonAuto = ({
  sample,
  count = 1,
  sampleClassName = "",
  animation,
  color,
  highlightColor,
  duration,
  ...groupProps
}: UISkeletonAutoProps) => {
  const style = useSkeletonStyle({ animation, color, highlightColor, duration });
  const { base, highlight } = useSkeletonColors(style.color, style.highlightColor);

  return (
    <UISkeletonGroup
      {...groupProps}
      skeleton={
        <div
          className={`skeleton-auto ${sampleClassName}`}
          data-animation={style.animation}
          style={
            {
              "--skeleton-duration": `${style.duration}s`,
              "--skeleton-base": base,
              ...(style.highlightColor && { "--skeleton-highlight": highlight, "--skeleton-shine": highlight }),
            } as CSSProperties
          }
          // Tombol dan link di dalam contoh tidak boleh bisa dipakai
          {...{ inert: "" }}
        >
          {Array.from({ length: count }, (_, index) => (
            <Fragment key={index}>{sample}</Fragment>
          ))}
        </div>
      }
    />
  );
};

export default UISkeletonAuto;
