import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";

type LoadMoreProps = {
  onLoadMore: () => void;
  isLoading: boolean;
  /** Muat sendiri saat terlihat. Jika `false`, hanya lewat tombol. */
  isAuto: boolean;
  /** Jumlah yang sudah dimuat. */
  loadedCount: number;
  isCompact: boolean;
};

const LABEL = "Muat lebih banyak";

/** Tombol di dasar daftar, yang juga bekerja sendiri saat digulir sampai ke sini. */
export const LoadMore = ({ onLoadMore, isLoading, isAuto, loadedCount, isCompact }: LoadMoreProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const requestedCountRef = useRef(-1);
  const onLoadMoreRef = useRef(onLoadMore);
  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    if (!ref.current || !isAuto || isLoading) return;
    const observer = new IntersectionObserver(([entry]) => {
      // Sekali per jumlah data, supaya permintaan yang gagal tidak diulang terus
      if (!entry?.isIntersecting || requestedCountRef.current === loadedCount) return;
      requestedCountRef.current = loadedCount;
      onLoadMoreRef.current();
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [isAuto, isLoading, loadedCount]);

  return (
    <div ref={ref} className="flex justify-center py-3">
      {isCompact ? (
        <BaseIconButton
          ariaLabel={LABEL}
          size="xs"
          variant="ghost"
          icon={<ChevronDown />}
          loading={isLoading}
          onClick={onLoadMore}
        />
      ) : (
        <BaseButton size="xs" variant="ghost" isLoading={isLoading} onClick={onLoadMore}>
          {LABEL}
        </BaseButton>
      )}
    </div>
  );
};
