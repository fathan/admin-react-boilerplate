import { forwardRef, type SVGProps } from "react";

export interface BaseMapRegionProps extends Omit<SVGProps<SVGGElement>, "path" | "fill" | "ref"> {
  /** Bentuk wilayah, isi atribut `d`. */
  path: string;
  fill: string;
  /** Warna saat `isActive`. */
  hoverFill: string;
  isActive?: boolean;
  /** Samarkan, mis. karena wilayah lain sedang disorot. */
  isDimmed?: boolean;
  /** Perluas area sentuh wilayah yang sangat kecil. */
  isSmall?: boolean;
}

/** Atom: satu wilayah di dalam peta SVG. */
const BaseMapRegion = forwardRef<SVGGElement, BaseMapRegionProps>(function BaseMapRegion(
  { path, fill, hoverFill, isActive = false, isDimmed = false, isSmall = false, className = "", ...rest },
  ref
) {
  return (
    <g ref={ref} className={`outline-none ${className}`} {...rest}>
      <path
        d={path}
        fill={isActive ? hoverFill : fill}
        fillOpacity={isDimmed && !isActive ? 0.15 : 1}
        strokeWidth={0.75}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="stroke-white transition-[fill,fill-opacity] duration-150 motion-reduce:transition-none dark:stroke-dark-surface"
      />
      {isSmall && (
        <path
          d={path}
          fill="none"
          stroke="transparent"
          strokeWidth={10}
          vectorEffect="non-scaling-stroke"
          pointerEvents="stroke"
        />
      )}
    </g>
  );
});

export default BaseMapRegion;
