import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface UIGradientScrollerProps {
  children: ReactNode;
  /** Saat nilainya berganti, elemen bertanda `data-active="true"` digeser sampai terlihat. */
  activeKey?: string;
  className?: string;
}

/** Ruang untuk panah di tiap ujung, supaya elemen yang digeser tidak berhenti di baliknya. */
const ARROW_SPACE = 56;

/** Lebar bagian isi yang memudar di tiap ujung. */
const FADE_WIDTH = 96;

// Isi memudar mengikuti kurva, bukan garis lurus, supaya awal dan akhirnya tidak terlihat.
const FADE_CURVE = [
  [0, 0],
  [0.25, 0.05],
  [0.45, 0.25],
  [0.65, 0.65],
  [0.85, 0.93],
  [1, 1],
];
const FADE_MASK = `linear-gradient(to var(--fade-to), ${[
  ...FADE_CURVE.map(([at, alpha]) => `rgb(0 0 0 / ${alpha}) calc(var(--fade-start, 0px) * ${at})`),
  ...[...FADE_CURVE].reverse().map(([at, alpha]) => `rgb(0 0 0 / ${alpha}) calc(100% - var(--fade-end, 0px) * ${at})`),
].join(", ")})`;

// Bayangannya memudar ke segala arah dari panah, jadi tidak ada tepi yang terlihat.
const arrowClass =
  "absolute inset-y-0 z-[1] flex w-16 items-center justify-center bg-[radial-gradient(closest-side,rgb(0_0_0/0.1),rgb(0_0_0/0.07)_30%,rgb(0_0_0/0.025)_65%,transparent)] transition-opacity duration-300 motion-reduce:transition-none";

/**
 * Molecule: isi satu baris yang bisa digeser ke samping. Di ujung yang masih punya isi, isinya memudar dan muncul panah
 * di atas bayangan hitam tipis. Warna panah mengikuti warna teks induknya. Panah hanya untuk mouse: dengan keyboard, isi bergeser sendiri mengikuti fokus.
 */
const UIGradientScroller = ({ children, activeKey, className = "" }: UIGradientScrollerProps) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ start: false, end: false });

  const update = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    // `scrollLeft` bernilai negatif di RTL
    const offset = Math.abs(viewport.scrollLeft);
    const start = offset > 1;
    const remaining = viewport.scrollWidth - viewport.clientWidth - offset;
    const end = remaining > 1;
    // Mengikuti jarak geser, jadi pudarnya muncul dan hilang sedikit demi sedikit
    viewport.style.setProperty("--fade-start", `${Math.min(offset, FADE_WIDTH)}px`);
    viewport.style.setProperty("--fade-end", `${Math.min(Math.max(remaining, 0), FADE_WIDTH)}px`);
    setCanScroll((current) => (current.start === start && current.end === end ? current : { start, end }));
  }, []);

  useEffect(() => {
    const observer = new ResizeObserver(update);
    observer.observe(viewportRef.current!);
    observer.observe(contentRef.current!);
    return () => observer.disconnect();
  }, [update]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const active = viewport?.querySelector('[data-active="true"]');
    if (!viewport || !active) return;

    const box = viewport.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    const before = item.left - box.left - ARROW_SPACE;
    const after = item.right - box.right + ARROW_SPACE;
    if (before < 0) viewport.scrollTo({ left: viewport.scrollLeft + before });
    else if (after > 0) viewport.scrollTo({ left: viewport.scrollLeft + after });
  }, [activeKey]);

  const scroll = (direction: 1 | -1) => {
    const viewport = viewportRef.current!;
    const sign = getComputedStyle(viewport).direction === "rtl" ? -direction : direction;
    const step = Math.max(viewport.clientWidth - 2 * ARROW_SPACE, ARROW_SPACE);
    const offset = Math.abs(viewport.scrollLeft);
    const remaining = direction === 1 ? viewport.scrollWidth - viewport.clientWidth - offset : offset;
    // Sisa yang tanggung langsung dihabiskan, supaya tidak perlu satu klik lagi
    const distance = remaining - step < FADE_WIDTH ? remaining : step;
    viewport.scrollTo({ left: viewport.scrollLeft + sign * distance });
  };

  const getArrowProps = (direction: 1 | -1, isVisible: boolean) => ({
    type: "button" as const,
    tabIndex: -1,
    "aria-hidden": true,
    // Fokus tetap di tempatnya, karena panah menghilang begitu sampai di ujung
    onMouseDown: (event: React.MouseEvent) => event.preventDefault(),
    onClick: () => scroll(direction),
    "data-scroll": direction === 1 ? "end" : "start",
    "data-visible": isVisible,
  });

  const visibility = (isVisible: boolean) => (isVisible ? "opacity-100" : "pointer-events-none opacity-0");

  return (
    <div className={`relative min-w-0 ${className}`}>
      <div
        ref={viewportRef}
        onScroll={update}
        style={{ maskImage: FADE_MASK, WebkitMaskImage: FADE_MASK }}
        className="[--fade-to:right] rtl:[--fade-to:left] scroll-px-14 overflow-x-auto scroll-smooth [scrollbar-width:none] motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden"
      >
        <div ref={contentRef} className="w-max">
          {children}
        </div>
      </div>

      <button
        {...getArrowProps(-1, canScroll.start)}
        className={`${arrowClass} -left-4 ${visibility(canScroll.start)}`}
      >
        <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
      </button>
      <button
        {...getArrowProps(1, canScroll.end)}
        className={`${arrowClass} -right-4 ${visibility(canScroll.end)}`}
      >
        <ChevronRight className="h-5 w-5 rtl:rotate-180" />
      </button>
    </div>
  );
};

export default UIGradientScroller;
