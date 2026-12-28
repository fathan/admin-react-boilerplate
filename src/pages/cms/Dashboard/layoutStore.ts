import { create } from "zustand";
import { persist } from "zustand/middleware";

import { METRIC_KEYS, type MetricKey } from "./data";

export const SECTION_KEYS = ["visitors_per_day", "traffic_sources", "recent_activity", "quick_actions"] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];
export type WidgetKey = MetricKey | SectionKey;

interface DashboardLayout {
  /** Urutan kartu angka dan bagian di bawahnya, termasuk yang disembunyikan. */
  metrics: MetricKey[];
  sections: SectionKey[];
  hidden: WidgetKey[];
}

interface DashboardLayoutState extends DashboardLayout {
  setOrder: (order: Partial<Pick<DashboardLayout, "metrics" | "sections">>) => void;
  setHidden: (key: WidgetKey, isHidden: boolean) => void;
  reset: () => void;
}

const DEFAULT_LAYOUT: DashboardLayout = { metrics: [...METRIC_KEYS], sections: [...SECTION_KEYS], hidden: [] };

/** Buang widget yang sudah tidak ada, dan tambahkan widget baru di akhir. */
const mergeOrder = <T extends string>(saved: unknown, keys: readonly T[]): T[] => {
  const known = Array.isArray(saved) ? keys.filter((key) => saved.includes(key)) : [];
  known.sort((a, b) => (saved as T[]).indexOf(a) - (saved as T[]).indexOf(b));
  return [...known, ...keys.filter((key) => !known.includes(key))];
};

/** Susunan dashboard pilihan user, disimpan di browser. */
export const useDashboardLayout = create<DashboardLayoutState>()(
  persist(
    (set) => ({
      ...DEFAULT_LAYOUT,
      setOrder: (order) => set(order),
      setHidden: (key, isHidden) =>
        set(({ hidden }) => {
          const others = hidden.filter((item) => item !== key);
          return { hidden: isHidden ? [...others, key] : others };
        }),
      reset: () => set(DEFAULT_LAYOUT),
    }),
    {
      name: "dashboard-layout",
      partialize: ({ metrics, sections, hidden }) => ({ metrics, sections, hidden }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<Record<keyof DashboardLayout, unknown>>;
        const hidden = Array.isArray(saved.hidden) ? saved.hidden : [];
        return {
          ...current,
          metrics: mergeOrder(saved.metrics, METRIC_KEYS),
          sections: mergeOrder(saved.sections, SECTION_KEYS),
          hidden: [...METRIC_KEYS, ...SECTION_KEYS].filter((key) => hidden.includes(key)),
        };
      },
    }
  )
);
