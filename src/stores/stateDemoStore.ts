import { create } from "zustand";

/**
 * Store contoh untuk halaman dokumentasi State Management.
 * Sengaja tidak dipersist, supaya demo tidak menyimpan data ke localStorage.
 */

export type DemoItem = {
  id: string;
  name: string;
};

export type StateDemoState = {
  // state sederhana
  count: number;
  status: boolean;

  // list dengan aksi
  items: DemoItem[];

  // aksi untuk counter
  increment: () => void;
  decrement: () => void;
  setCount: (value: number) => void;

  // aksi untuk status
  toggleStatus: () => void;

  // aksi untuk list
  addItem: (name: string) => void;
  removeItem: (id: string) => void;

  // reset semua state ke nilai awal
  reset: () => void;
};

const INITIAL_STATE = {
  count: 0,
  status: false,
  items: [] as DemoItem[],
};

export const useStateDemoStore = create<StateDemoState>()((set) => ({
  ...INITIAL_STATE,

  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  setCount: (value) => set({ count: value }),

  toggleStatus: () => set((state) => ({ status: !state.status })),

  addItem: (name) =>
    set((state) => ({
      items: [...state.items, { id: `${Date.now()}-${state.items.length}`, name }],
    })),
  removeItem: (id) =>
    set((state) => ({ items: state.items.filter((item) => item.id !== id) })),

  reset: () => set(INITIAL_STATE),
}));
