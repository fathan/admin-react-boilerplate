import type { ReactNode } from "react";

import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseCountBadge from "@/components/shared/atoms/BaseCountBadge";

export interface UIProductCardProps {
  name: string;
  /** Harga yang sudah diformat, mis. `"Rp 25.000"`. */
  price: string;
  /** Foto, emoji, atau ikon produk. */
  media: ReactNode;
  stock: number;
  /** Stok sebanyak ini atau kurang ditandai menipis. Default: `5`. */
  lowStock?: number;
  /** Jumlah yang sudah ada di keranjang. */
  quantity?: number;
  onSelect: () => void;
}

/** Molecule: kartu produk yang bisa diklik untuk dimasukkan ke keranjang. */
const UIProductCard = ({ name, price, media, stock, lowStock = 5, quantity = 0, onSelect }: UIProductCardProps) => {
  const isSoldOut = stock <= 0;

  return (
    <button
      type="button"
      disabled={isSoldOut}
      onClick={onSelect}
      className={`relative flex h-full w-full cursor-pointer flex-col rounded-xl border bg-white p-2 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-digital-blue-500 enabled:hover:border-digital-blue-500 enabled:hover:shadow-md disabled:cursor-not-allowed dark:bg-dark-surface ${
        quantity > 0 ? "border-digital-blue-500" : "border-gray-200 dark:border-white/10"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex aspect-[4/3] w-full items-center justify-center rounded-lg bg-gray-100 text-4xl dark:bg-white/5 ${isSoldOut ? "opacity-40 grayscale" : ""}`}
      >
        {media}
      </span>
      <span className="mt-2 line-clamp-2 flex-1 px-1 text-sm font-medium text-gray-900 dark:text-gray-100">{name}</span>
      <span className="mt-1 flex flex-wrap items-center justify-between gap-1 px-1 pb-1">
        <span className="text-sm font-semibold tabular-nums text-digital-blue-600 dark:text-digital-blue-300">{price}</span>
        {isSoldOut ? (
          <BaseBadge colorPalette="red">Habis</BaseBadge>
        ) : (
          stock <= lowStock && <BaseBadge colorPalette="orange">Sisa {stock}</BaseBadge>
        )}
      </span>
      {quantity > 0 && (
        <span className="absolute right-3 top-3">
          <BaseCountBadge count={quantity} label={`${quantity} di keranjang`} />
        </span>
      )}
    </button>
  );
};

export default UIProductCard;
