export interface BaseLoadingDotsProps {
  /** Default: `"md"`. */
  size?: "sm" | "md" | "lg";
  /** Warna mengikuti `currentColor`, jadi bisa diatur lewat class teks. */
  className?: string;
}

const DOT_SIZE = { sm: "h-1.5 w-1.5", md: "h-2 w-2", lg: "h-3 w-3" };
const DELAYS_MS = [0, 150, 300];

/**
 * Atom: tiga titik yang bergerak bergantian. Hanya hiasan, jadi sertakan teks untuk pembaca
 * layar di komponen yang memakainya.
 */
const BaseLoadingDots = ({ size = "md", className = "" }: BaseLoadingDotsProps) => (
  <span aria-hidden="true" className={`inline-flex items-center gap-1 ${className}`}>
    {DELAYS_MS.map((delay) => (
      <span
        key={delay}
        className={`${DOT_SIZE[size]} animate-bounce rounded-full bg-current motion-reduce:animate-none`}
        style={{ animationDelay: `${delay}ms` }}
      />
    ))}
  </span>
);

export default BaseLoadingDots;
