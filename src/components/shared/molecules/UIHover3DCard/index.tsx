import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export interface UIHover3DCardProps {
  children: ReactNode;
  /** Kemiringan terbesar dalam derajat, saat kursor di tepi kartu. Default: `10`. */
  maxTilt?: number;
  /** Jarak pandang dalam piksel. Makin kecil, makin dramatis. Default: `900`. */
  perspective?: number;
  /** Pembesaran saat di-hover. Default: `1.02`. */
  scale?: number;
  /** Kartu menjauh dari kursor, bukan mendekat. Default: `false`. */
  isReversed?: boolean;
  /** Pantulan cahaya yang mengikuti kursor. Default: `true`. */
  hasGlare?: boolean;
  /** Matikan efeknya, kartu tetap tampil. */
  isDisabled?: boolean;
  /** Class kartu: latar, sudut, dan jarak. Jangan pakai `overflow-hidden`, karena meratakan `Layer`. */
  className?: string;
  style?: CSSProperties;
}

export interface UIHover3DCardLayerProps {
  children: ReactNode;
  /** Jarak timbul dari kartu dalam piksel. Negatif berarti masuk ke dalam. Default: `30`. */
  depth?: number;
  className?: string;
}

/** Bagian isi yang terangkat dari permukaan kartu saat di-hover. */
const Layer = ({ children, depth = 30, className = "" }: UIHover3DCardLayerProps) => (
  <div
    className={`transition-transform duration-300 ease-out ${className}`}
    style={{ transform: `translateZ(calc(var(--card-active, 0) * ${depth}px))` }}
  >
    {children}
  </div>
);

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Molecule: kartu yang miring mengikuti kursor. Efeknya murni hiasan: tidak berjalan di layar
 * sentuh maupun saat pengguna meminta animasi dikurangi.
 *
 * Posisi kursor ditulis langsung ke CSS variable, jadi isi kartu tidak dirender ulang.
 */
const UIHover3DCard = ({
  children,
  maxTilt = 10,
  perspective = 900,
  scale = 1.02,
  isReversed = false,
  hasGlare = true,
  isDisabled = false,
  className = "",
  style,
}: UIHover3DCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const setVariables = (variables: Record<string, string>) => {
    Object.entries(variables).forEach(([name, value]) => cardRef.current?.style.setProperty(name, value));
  };

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (isDisabled || event.pointerType === "touch" || prefersReducedMotion()) return;

    // Diukur dari pembungkus yang tidak ikut miring, supaya hasilnya stabil.
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    if (!width || !height) return;

    const x = Math.min(Math.max((event.clientX - left) / width, 0), 1);
    const y = Math.min(Math.max((event.clientY - top) / height, 0), 1);
    const tilt = maxTilt * 2 * (isReversed ? -1 : 1);

    setVariables({
      "--card-rotate-x": `${((0.5 - y) * tilt).toFixed(2)}deg`,
      "--card-rotate-y": `${((x - 0.5) * tilt).toFixed(2)}deg`,
      "--card-glare-x": `${(x * 100).toFixed(1)}%`,
      "--card-glare-y": `${(y * 100).toFixed(1)}%`,
      "--card-scale": String(scale),
      "--card-active": "1",
    });
  };

  const reset = () =>
    setVariables({
      "--card-rotate-x": "0deg",
      "--card-rotate-y": "0deg",
      "--card-scale": "1",
      "--card-active": "0",
    });

  return (
    <div onPointerMove={handleMove} onPointerLeave={reset} onPointerCancel={reset} style={{ perspective }}>
      <div
        ref={cardRef}
        className={`relative transition-transform duration-200 ease-out [transform-style:preserve-3d] ${className}`}
        style={{
          ...style,
          transform:
            "rotateX(var(--card-rotate-x, 0deg)) rotateY(var(--card-rotate-y, 0deg)) scale(var(--card-scale, 1))",
        }}
      >
        {children}
        {hasGlare && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
            style={{
              opacity: "var(--card-active, 0)",
              background:
                "radial-gradient(circle at var(--card-glare-x, 50%) var(--card-glare-y, 50%), rgb(255 255 255 / 0.28), transparent 55%)",
            }}
          />
        )}
      </div>
    </div>
  );
};

UIHover3DCard.Layer = Layer;

export default UIHover3DCard;
