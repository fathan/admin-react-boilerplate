import { forwardRef, useEffect, useRef, useState, type ReactNode } from "react";

import { getDefaultMargin, getPaperDimensions, type PaperOrientation, type PaperSize } from "@/utils/print.utils";

export interface UIPaperProps {
  children: ReactNode;
  /** Default: `"A4"`. */
  size?: PaperSize;
  /** Default: `"portrait"`. */
  orientation?: PaperOrientation;
  /** Jarak tepi dalam milimeter. Samakan dengan saat mencetak. Default: `14`, atau `3` untuk struk. */
  margin?: number;
  className?: string;
}

const PX_PER_MM = 96 / 25.4;

/**
 * Molecule: lembar kertas di layar dengan ukuran sebenarnya, diperkecil jika tempatnya sempit.
 * `ref` menunjuk ke isinya, yaitu bagian yang dicetak.
 */
const UIPaper = forwardRef<HTMLDivElement, UIPaperProps>(function UIPaper(
  { children, size = "A4", orientation = "portrait", margin = getDefaultMargin(size), className = "" },
  ref
) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const { width, height } = getPaperDimensions(size, orientation);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(([entry]) => {
      if (entry?.contentRect.width) setZoom(Math.min(1, entry.contentRect.width / (width * PX_PER_MM)));
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div ref={frameRef} className={`w-full ${className}`}>
      {/* `light` dan warna tetap: kertas selalu putih, juga di mode gelap */}
      <div
        className="light mx-auto bg-white text-gray-900 shadow-lg ring-1 ring-black/10"
        style={{
          width: `${width}mm`,
          minHeight: height === null ? undefined : `${height}mm`,
          padding: `${margin}mm`,
          colorScheme: "light",
          zoom,
        }}
      >
        <div ref={ref}>{children}</div>
      </div>
    </div>
  );
});

export default UIPaper;
