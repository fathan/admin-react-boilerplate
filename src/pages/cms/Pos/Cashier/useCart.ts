import { useMemo } from "react";

import { usePosProducts } from "@/hooks/api/pos";
import { usePosStore, type CartItem } from "@/stores/posStore";
import type { PosProduct } from "@/types/pos.types";
import { getOrderTotals, getSelectedChoices, getUnitPrice } from "@/utils/pos.utils";

export interface CartLine extends CartItem {
  product: PosProduct;
  choiceNames: string[];
  unitPrice: number;
}

/** Keranjang yang sudah digabung dengan katalog: nama, harga, stok, dan totalnya. */
export const useCart = () => {
  const { data: products } = usePosProducts();
  const items = usePosStore((state) => state.items);
  const discount = usePosStore((state) => state.discount);

  return useMemo(() => {
    const catalog = new Map(products?.map((product) => [product.id, product]));
    const lines = items.flatMap((item): CartLine[] => {
      const product = catalog.get(item.productId);
      if (!product) return [];
      return [
        {
          ...item,
          product,
          choiceNames: getSelectedChoices(product, item.choiceIds).map(({ name }) => name),
          unitPrice: getUnitPrice(product, item.choiceIds),
        },
      ];
    });

    /** Jumlah satu produk di semua baris, karena stoknya dipakai bersama. */
    const getProductQuantity = (productId: number, exceptKey?: string) =>
      items.reduce((sum, item) => (item.productId === productId && item.key !== exceptKey ? sum + item.quantity : sum), 0);

    return {
      lines,
      totals: getOrderTotals(lines, discount),
      getProductQuantity,
      /** Stok bisa berkurang setelah pesanannya ditahan. */
      shortages: lines.filter(({ product }) => getProductQuantity(product.id) > product.stock).map(({ product }) => product.name),
    };
  }, [products, items, discount]);
};

export type Cart = ReturnType<typeof useCart>;
