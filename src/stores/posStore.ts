import { v4 as uuid } from "uuid";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { PosDiscount, PosOrderType } from "@/types/pos.types";
import { getItemKey } from "@/utils/pos.utils";

export interface CartItem {
  key: string;
  productId: number;
  choiceIds: string[];
  note: string;
  quantity: number;
}

/** Pesanan yang sedang disusun. Nama dan harga produk selalu diambil dari katalog terbaru. */
export interface PosDraft {
  items: CartItem[];
  customerId: number | null;
  orderType: PosOrderType;
  tableNumber: string;
  discount: PosDiscount | null;
}

export interface HeldOrder extends PosDraft {
  id: string;
  label: string;
  heldAt: string;
}

type ItemInput = Pick<CartItem, "productId" | "choiceIds" | "note" | "quantity">;

interface PosState extends PosDraft {
  heldOrders: HeldOrder[];
  addItem: (item: ItemInput) => void;
  /** Ganti pilihan, catatan, atau jumlah. Digabung jika hasilnya sama dengan baris lain. */
  replaceItem: (key: string, item: ItemInput) => void;
  /** Jumlah 0 menghapus barisnya. */
  setQuantity: (key: string, quantity: number) => void;
  updateDraft: (draft: Partial<Omit<PosDraft, "items">>) => void;
  clearDraft: () => void;
  holdDraft: (label: string) => void;
  /** Pesanan yang sedang disusun ikut ditahan, jadi tidak ada yang hilang. */
  resumeOrder: (id: string) => void;
  removeHeldOrder: (id: string) => void;
}

export const EMPTY_DRAFT: PosDraft = {
  items: [],
  customerId: null,
  orderType: "dine-in",
  tableNumber: "",
  discount: null,
};

const getDraft = ({ items, customerId, orderType, tableNumber, discount }: PosDraft): PosDraft => ({
  items,
  customerId,
  orderType,
  tableNumber,
  discount,
});

const toHeld = (draft: PosDraft, label: string): HeldOrder => ({
  ...getDraft(draft),
  id: uuid(),
  label: label.trim() || (draft.tableNumber ? `Meja ${draft.tableNumber}` : "Tanpa nama"),
  heldAt: new Date().toISOString(),
});

const toItem = ({ productId, choiceIds, note, quantity }: ItemInput): CartItem => ({
  key: getItemKey(productId, choiceIds, note),
  productId,
  choiceIds,
  note: note.trim(),
  quantity,
});

const merge = (items: CartItem[], item: CartItem) =>
  items.some(({ key }) => key === item.key)
    ? items.map((current) => (current.key === item.key ? { ...current, quantity: current.quantity + item.quantity } : current))
    : [...items, item];

export const usePosStore = create<PosState>()(
  persist(
    (set) => ({
      ...EMPTY_DRAFT,
      heldOrders: [],

      addItem: (item) => set((state) => ({ items: merge(state.items, toItem(item)) })),

      replaceItem: (key, input) =>
        set(({ items }) => {
          const item = toItem(input);
          if (item.key === key || !items.some((current) => current.key === item.key)) {
            return { items: items.map((current) => (current.key === key ? item : current)) };
          }
          return { items: merge(items.filter((current) => current.key !== key), item) };
        }),

      setQuantity: (key, quantity) =>
        set(({ items }) => ({
          items: quantity > 0 ? items.map((item) => (item.key === key ? { ...item, quantity } : item)) : items.filter((item) => item.key !== key),
        })),

      updateDraft: (draft) => set(draft),
      clearDraft: () => set(EMPTY_DRAFT),

      holdDraft: (label) =>
        set((state) => (state.items.length ? { ...EMPTY_DRAFT, heldOrders: [toHeld(state, label), ...state.heldOrders] } : state)),

      resumeOrder: (id) =>
        set((state) => {
          const order = state.heldOrders.find((held) => held.id === id);
          if (!order) return state;
          const others = state.heldOrders.filter((held) => held.id !== id);
          return { ...getDraft(order), heldOrders: state.items.length ? [toHeld(state, ""), ...others] : others };
        }),

      removeHeldOrder: (id) => set((state) => ({ heldOrders: state.heldOrders.filter((held) => held.id !== id) })),
    }),
    {
      name: "pos-storage", // key on localStorage
      partialize: (state) => ({ ...getDraft(state), heldOrders: state.heldOrders }),
    }
  )
);
