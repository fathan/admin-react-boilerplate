import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { v4 as uuid } from "uuid";

/**
 * Store contoh untuk halaman dokumentasi State Management (Persist).
 * Hanya sebagian state yang disimpan ke localStorage lewat `partialize`.
 */

export const PERSIST_DEMO_KEY = "doc-persist-demo";
export const PERSIST_DEMO_VERSION = 2;

export type DemoCar = {
  id: string;
  name: string;
  color: string;
};

export type DemoTheme = "light" | "dark";

export type PersistDemoState = {
  // ── disimpan ke localStorage ──
  cars: DemoCar[];
  theme: DemoTheme;
  notes: string;

  // ── tidak disimpan (lihat partialize) ──
  draftTitle: string;
  hasHydrated: boolean;

  addCar: (name: string, color: string) => void;
  removeCar: (id: string) => void;
  setTheme: (theme: DemoTheme) => void;
  setNotes: (notes: string) => void;
  setDraftTitle: (title: string) => void;
  setHasHydrated: (value: boolean) => void;
  resetData: () => void;
};

const INITIAL_DATA = {
  cars: [] as DemoCar[],
  theme: "light" as DemoTheme,
  notes: "",
};

export const usePersistDemoStore = create<PersistDemoState>()(
  persist(
    (set) => ({
      ...INITIAL_DATA,
      draftTitle: "",
      hasHydrated: false,

      addCar: (name, color) =>
        set((state) => ({ cars: [...state.cars, { id: uuid(), name, color }] })),

      removeCar: (id) =>
        set((state) => ({ cars: state.cars.filter((car) => car.id !== id) })),

      setTheme: (theme) => set({ theme }),
      setNotes: (notes) => set({ notes }),
      setDraftTitle: (draftTitle) => set({ draftTitle }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),

      resetData: () => set(INITIAL_DATA),
    }),
    {
      name: PERSIST_DEMO_KEY,
      version: PERSIST_DEMO_VERSION,
      storage: createJSONStorage(() => localStorage),

      // Hanya field ini yang masuk ke localStorage
      partialize: (state) => ({
        cars: state.cars,
        theme: state.theme,
        notes: state.notes,
      }),

      // Dipanggil saat versi di storage berbeda dengan `version` di atas
      migrate: (persisted, fromVersion) => {
        const data = (persisted ?? {}) as Partial<PersistDemoState>;
        if (fromVersion < 2) {
          // v1 belum punya `theme`, beri nilai default
          return { ...INITIAL_DATA, ...data, theme: data.theme ?? "light" };
        }
        return data as PersistDemoState;
      },

      // Dipanggil setelah data dari storage selesai dimuat
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
