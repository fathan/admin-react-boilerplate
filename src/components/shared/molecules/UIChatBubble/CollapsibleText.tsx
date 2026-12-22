import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Potong teks panjang, dengan tombol untuk membuka sisanya. */
export const CollapsibleText = ({ maxLines, children }: { maxLines?: number; children: ReactNode }) => {
  const textRef = useRef<HTMLDivElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const isClamped = maxLines !== undefined && !isExpanded;

  useLayoutEffect(() => {
    const element = textRef.current;
    if (!element || !isClamped) return;

    const measure = () => setIsOverflowing(element.scrollHeight > element.clientHeight + 1);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [isClamped, children]);

  return (
    <>
      <div
        ref={textRef}
        className="whitespace-pre-wrap [overflow-wrap:anywhere]"
        style={
          isClamped
            ? { display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: maxLines, overflow: "hidden" }
            : undefined
        }
      >
        {children}
      </div>
      {maxLines !== undefined && isOverflowing && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((current) => !current)}
          className="mt-1 cursor-pointer text-xs font-semibold underline"
        >
          {isExpanded ? "Lebih sedikit" : "Selengkapnya"}
        </button>
      )}
    </>
  );
};
