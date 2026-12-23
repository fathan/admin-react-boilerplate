import type { ReactNode } from "react";

import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";

export type SkeletonLayoutVariant =
  | "list"
  | "card"
  | "table"
  | "form"
  | "profile"
  | "stats"
  | "article"
  | "chat"
  | "chart"
  | "gallery"
  | "product"
  | "timeline"
  | "comment"
  | "calendar"
  | "kanban"
  | "detail"
  | "dashboard";

interface LayoutProps {
  items: number[];
  columns: number;
}

/** `0` berarti `count` tidak berlaku. */
export const DEFAULT_COUNT: Record<SkeletonLayoutVariant, number> = {
  list: 4,
  card: 3,
  table: 5,
  form: 4,
  profile: 0,
  stats: 4,
  article: 0,
  chat: 4,
  chart: 8,
  gallery: 6,
  product: 4,
  timeline: 4,
  comment: 3,
  calendar: 5,
  kanban: 3,
  detail: 6,
  dashboard: 0,
};

const PANEL = "rounded-xl border border-gray-200 dark:border-white/10";
const DIVIDED = "divide-y divide-gray-200 dark:divide-white/10";

// Ukurannya tetap, bukan acak, supaya tidak melompat saat dirender ulang
const CHAT_WIDTHS = ["55%", "40%", "65%", "30%"];
const BAR_HEIGHTS = ["45%", "70%", "55%", "90%", "65%", "80%", "40%", "75%"];
const range = (length: number) => Array.from({ length }, (_, index) => index);
const pick = <T,>(values: T[], index: number) => values[index % values.length] as T;

const Rect = (props: { width?: string | number; height?: string | number; rounded?: string; aspectRatio?: number }) => (
  <BaseSkeleton variant="rect" {...props} />
);

export const LAYOUTS: Record<SkeletonLayoutVariant, (props: LayoutProps) => ReactNode> = {
  list: ({ items }) => (
    <div className={DIVIDED}>
      {items.map((item) => (
        <div key={item} className="flex items-center gap-4 py-4">
          <BaseSkeleton variant="circle" width={10} />
          <div className="flex-1">
            <BaseSkeleton lines={2} height={3} />
          </div>
          <Rect width={16} height={6} />
        </div>
      ))}
    </div>
  ),

  card: ({ items }) => (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div key={item} className={`${PANEL} p-4`}>
          <Rect height={36} rounded="lg" />
          <div className="mb-5 mt-4">
            <BaseSkeleton lines={3} height={3} />
          </div>
          <Rect width={24} height={8} />
        </div>
      ))}
    </div>
  ),

  table: ({ items, columns }) => {
    const row = (height: number) => (
      <div className="grid gap-6 px-4 py-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {range(columns).map((column) => (
          <Rect key={column} height={height} width={column % 2 ? "60%" : "85%"} />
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

  form: ({ items }) => (
    <div className="flex flex-col gap-5">
      {items.map((item) => (
        <div key={item} className="flex flex-col gap-2">
          <Rect width={24} height={3} />
          <Rect height={10} />
        </div>
      ))}
      <Rect width={28} height={10} />
    </div>
  ),

  profile: () => (
    <div className={`${PANEL} p-6`}>
      <div className="flex items-center gap-5">
        <BaseSkeleton variant="circle" width={20} />
        <div className="max-w-xs flex-1">
          <BaseSkeleton lines={2} />
        </div>
      </div>
      <div className="mt-6">
        <BaseSkeleton lines={3} height={3} />
      </div>
    </div>
  ),

  stats: ({ items }) => (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item} className={`${PANEL} flex flex-col gap-4 p-5`}>
          <Rect width={10} height={10} rounded="lg" />
          <Rect width="50%" height={7} />
          <Rect width="75%" height={3} />
        </div>
      ))}
    </div>
  ),

  article: () => (
    <div className="flex max-w-2xl flex-col gap-6">
      <Rect width="80%" height={9} />
      <div className="flex items-center gap-3">
        <BaseSkeleton variant="circle" width={8} />
        <Rect width={36} height={3} />
      </div>
      <Rect aspectRatio={2.4} rounded="lg" />
      <BaseSkeleton lines={5} height={3} />
    </div>
  ),

  chat: ({ items }) => (
    <div className="flex flex-col gap-4">
      {items.map((item) => {
        const isOutgoing = item % 2 === 1;
        return (
          <div key={item} className={`flex gap-3 ${isOutgoing ? "flex-row-reverse" : ""}`}>
            {!isOutgoing && <BaseSkeleton variant="circle" width={8} />}
            <Rect width={pick(CHAT_WIDTHS, item)} height={item % 3 ? 10 : 16} rounded="2xl" />
          </div>
        );
      })}
    </div>
  ),

  chart: ({ items }) => (
    <div className={`${PANEL} p-5`}>
      <div className="flex items-center justify-between gap-4">
        <Rect width={36} height={4} />
        <Rect width={20} height={7} />
      </div>
      <div className="mt-6 flex h-48 items-end gap-3 border-b border-gray-200 dark:border-white/10">
        {items.map((item) => (
          <div key={item} className="flex h-full min-w-0 flex-1 items-end">
            <Rect height={pick(BAR_HEIGHTS, item)} rounded="4px 4px 0 0" />
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-3">
        {items.map((item) => (
          <div key={item} className="flex flex-1 justify-center">
            <Rect width="60%" height={2.5} />
          </div>
        ))}
      </div>
    </div>
  ),

  gallery: ({ items }) => (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <Rect key={item} aspectRatio={4 / 3} rounded="lg" />
      ))}
    </div>
  ),

  product: ({ items }) => (
    <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item} className="flex flex-col gap-3">
          <Rect aspectRatio={1} rounded="xl" />
          <BaseSkeleton lines={2} height={3} />
          <div className="flex items-center justify-between">
            <Rect width={20} height={5} />
            <BaseSkeleton variant="circle" width={8} />
          </div>
        </div>
      ))}
    </div>
  ),

  timeline: ({ items }) => (
    <div>
      {items.map((item) => (
        <div key={item} className="flex gap-4">
          <div className="flex flex-col items-center">
            <BaseSkeleton variant="circle" width={8} />
            {item < items.length - 1 && <div className="w-px flex-1 bg-gray-200 dark:bg-white/10" />}
          </div>
          <div className="flex-1 pb-7 pt-1.5">
            <Rect width="35%" height={4} />
            <div className="mt-3">
              <BaseSkeleton lines={2} height={3} />
            </div>
          </div>
        </div>
      ))}
    </div>
  ),

  comment: ({ items }) => (
    <div className="flex flex-col gap-6">
      {items.map((item) => (
        <div key={item} className={`flex gap-3 ${item % 3 === 1 ? "ml-12" : ""}`}>
          <BaseSkeleton variant="circle" width={9} />
          <div className="flex flex-1 flex-col gap-3">
            <div className="flex items-center gap-3">
              <Rect width={28} height={3.5} />
              <Rect width={14} height={2.5} />
            </div>
            <BaseSkeleton lines={2} height={3} lastLineWidth="75%" />
          </div>
        </div>
      ))}
    </div>
  ),

  calendar: ({ items }) => (
    <div className={`${PANEL} p-4`}>
      <div className="mb-4 flex items-center justify-between">
        <Rect width={36} height={6} />
        <Rect width={24} height={8} />
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {range(7).map((day) => (
          <div key={day} className="flex justify-center pb-1">
            <Rect width="55%" height={3} />
          </div>
        ))}
        {items.flatMap((week) =>
          range(7).map((day) => <Rect key={`${week}-${day}`} height={12} rounded="md" />)
        )}
      </div>
    </div>
  ),

  kanban: ({ items }) => (
    <div className="flex gap-4 overflow-hidden">
      {items.map((item) => (
        <div key={item} className={`${PANEL} flex min-w-56 flex-1 flex-col gap-3 self-start p-3`}>
          <div className="flex items-center justify-between">
            <Rect width="45%" height={4} />
            <Rect width={7} height={5} rounded="full" />
          </div>
          {range(pick([3, 2, 1], item)).map((card) => (
            <div key={card} className={`${PANEL} flex flex-col gap-3 p-3`}>
              <BaseSkeleton lines={2} height={3} />
              <div className="flex items-center justify-between">
                <Rect width={14} height={5} />
                <BaseSkeleton variant="circle" width={6} />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),

  detail: ({ items }) => (
    <div className={`${PANEL} p-6`}>
      <div className="flex items-center justify-between gap-4">
        <Rect width="40%" height={7} />
        <div className="flex gap-2">
          <Rect width={16} height={9} />
          <Rect width={16} height={9} />
        </div>
      </div>
      <div className="mt-6 grid gap-6 border-t border-gray-200 pt-6 dark:border-white/10 sm:grid-cols-3">
        {items.map((item) => (
          <div key={item} className="flex flex-col gap-2.5">
            <Rect width="35%" height={3} />
            <Rect width="70%" height={4} />
          </div>
        ))}
      </div>
    </div>
  ),

  dashboard: ({ columns }) => (
    <div className="flex flex-col gap-5">
      {LAYOUTS.stats({ items: range(4), columns })}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">{LAYOUTS.chart({ items: range(10), columns })}</div>
        <div className={`${PANEL} px-5 py-2`}>{LAYOUTS.list({ items: range(4), columns })}</div>
      </div>
    </div>
  ),
};
