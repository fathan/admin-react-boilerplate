import type { ReactNode } from "react";

import BaseSkeleton, { type BaseSkeletonProps } from "@/components/shared/atoms/BaseSkeleton";

export type SkeletonLayoutVariant = "list" | "card" | "table" | "form" | "profile" | "stats" | "article" | "chat";

export interface UISkeletonLayoutProps {
  variant: SkeletonLayoutVariant;
  /** Jumlah item, kartu, baris, atau field. Tidak berlaku untuk `profile` dan `article`. */
  count?: number;
  /** Jumlah kolom untuk `table`. Default: `4`. */
  columns?: number;
  animation?: BaseSkeletonProps["animation"];
  /** Saat `false`, `children` yang tampil. Default: `true`. */
  isLoading?: boolean;
  children?: ReactNode;
  /** Teks untuk pembaca layar. Default: `"Memuat data"`. */
  label?: string;
  className?: string;
}

type LayoutProps = { items: number[]; columns: number; animation: BaseSkeletonProps["animation"] };

const DEFAULT_COUNT: Record<SkeletonLayoutVariant, number> = {
  list: 4,
  card: 3,
  table: 5,
  form: 4,
  profile: 1,
  stats: 4,
  article: 1,
  chat: 4,
};

const PANEL = "rounded-xl border border-gray-200 dark:border-white/10";
const DIVIDED = "divide-y divide-gray-200 dark:divide-white/10";
const CHAT_WIDTHS = ["55%", "40%", "65%", "30%"];

const LAYOUTS: Record<SkeletonLayoutVariant, (props: LayoutProps) => ReactNode> = {
  list: ({ items, animation }) => (
    <div className={DIVIDED}>
      {items.map((item) => (
        <div key={item} className="flex items-center gap-4 py-4">
          <BaseSkeleton variant="circle" width={10} animation={animation} />
          <div className="flex-1">
            <BaseSkeleton lines={2} height={3} animation={animation} />
          </div>
          <BaseSkeleton variant="rect" width={16} height={6} animation={animation} />
        </div>
      ))}
    </div>
  ),

  card: ({ items, animation }) => (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div key={item} className={`${PANEL} p-4`}>
          <BaseSkeleton variant="rect" height={36} rounded="lg" animation={animation} />
          <div className="mb-5 mt-4">
            <BaseSkeleton lines={3} height={3} animation={animation} />
          </div>
          <BaseSkeleton variant="rect" width={24} height={8} animation={animation} />
        </div>
      ))}
    </div>
  ),

  table: ({ items, columns, animation }) => {
    const row = (height: number) => (
      <div className="grid gap-6 px-4 py-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }, (_, column) => (
          <BaseSkeleton
            key={column}
            variant="rect"
            height={height}
            width={column % 2 ? "60%" : "85%"}
            animation={animation}
          />
        ))}
      </div>
    );
    return (
      <div className={`${PANEL} ${DIVIDED}`}>
        {row(3)}
        {items.map((item) => (
          <div key={item}>{row(4)}</div>
        ))}
      </div>
    );
  },

  form: ({ items, animation }) => (
    <div className="flex flex-col gap-5">
      {items.map((item) => (
        <div key={item} className="flex flex-col gap-2">
          <BaseSkeleton variant="rect" width={24} height={3} animation={animation} />
          <BaseSkeleton variant="rect" height={10} animation={animation} />
        </div>
      ))}
      <BaseSkeleton variant="rect" width={28} height={10} animation={animation} />
    </div>
  ),

  profile: ({ animation }) => (
    <div className={`${PANEL} p-6`}>
      <div className="flex items-center gap-5">
        <BaseSkeleton variant="circle" width={20} animation={animation} />
        <div className="max-w-xs flex-1">
          <BaseSkeleton lines={2} animation={animation} />
        </div>
      </div>
      <div className="mt-6">
        <BaseSkeleton lines={3} height={3} animation={animation} />
      </div>
    </div>
  ),

  stats: ({ items, animation }) => (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item} className={`${PANEL} flex flex-col gap-4 p-5`}>
          <BaseSkeleton variant="rect" width={10} height={10} rounded="lg" animation={animation} />
          <BaseSkeleton variant="rect" width="50%" height={7} animation={animation} />
          <BaseSkeleton variant="rect" width="75%" height={3} animation={animation} />
        </div>
      ))}
    </div>
  ),

  article: ({ animation }) => (
    <div className="flex max-w-2xl flex-col gap-6">
      <BaseSkeleton variant="rect" width="80%" height={9} animation={animation} />
      <div className="flex items-center gap-3">
        <BaseSkeleton variant="circle" width={8} animation={animation} />
        <BaseSkeleton variant="rect" width={36} height={3} animation={animation} />
      </div>
      <BaseSkeleton variant="rect" height={56} rounded="lg" animation={animation} />
      <BaseSkeleton lines={5} height={3} animation={animation} />
    </div>
  ),

  chat: ({ items, animation }) => (
    <div className="flex flex-col gap-4">
      {items.map((item) => {
        const isOutgoing = item % 2 === 1;
        return (
          <div key={item} className={`flex gap-3 ${isOutgoing ? "flex-row-reverse" : ""}`}>
            {!isOutgoing && <BaseSkeleton variant="circle" width={8} animation={animation} />}
            <BaseSkeleton
              variant="rect"
              width={CHAT_WIDTHS[item % CHAT_WIDTHS.length]}
              height={item % 3 ? 10 : 16}
              rounded="2xl"
              animation={animation}
            />
          </div>
        );
      })}
    </div>
  ),
};

/** Molecule: susunan skeleton siap pakai untuk bentuk halaman yang umum. */
const UISkeletonLayout = ({
  variant,
  count = DEFAULT_COUNT[variant],
  columns = 4,
  animation,
  isLoading = true,
  children,
  label = "Memuat data",
  className = "",
}: UISkeletonLayoutProps) => {
  if (!isLoading) return <>{children}</>;

  return (
    <div role="status" className={`w-full ${className}`}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">
        {LAYOUTS[variant]({ items: Array.from({ length: count }, (_, index) => index), columns, animation })}
      </div>
    </div>
  );
};

export default UISkeletonLayout;
