import { useState, type ReactNode, type RefObject } from "react";
import { Input } from "@chakra-ui/react";
import { ScanBarcode, X } from "lucide-react";

import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import BaseKbd from "@/components/shared/atoms/BaseKbd";
import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";
import { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";
import UIErrorState from "@/components/shared/molecules/UIErrorState";
import UIProductCard from "@/components/shared/molecules/UIProductCard";
import { toaster } from "@/components/ui/toaster";
import { POS_CONFIG } from "@/config/pos";
import { usePosProducts } from "@/hooks/api/pos";
import type { PosCategory, PosProduct } from "@/types/pos.types";
import { CATEGORY_LABELS } from "@/utils/pos.utils";

type ProductCatalogProps = {
  searchRef: RefObject<HTMLInputElement>;
  getProductQuantity: (productId: number) => number;
  onSelect: (product: PosProduct) => void;
  /** Tombol di samping pencarian. */
  action?: ReactNode;
};

const GRID = "m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5";
const CATEGORIES = Object.keys(CATEGORY_LABELS) as PosCategory[];

/** Pencarian, kategori, dan daftar produk. */
export const ProductCatalog = ({ searchRef, getProductQuantity, onSelect, action }: ProductCatalogProps) => {
  const { data: products = [], isPending, error, refetch } = usePosProducts();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PosCategory | null>(null);

  const keyword = query.trim().toLowerCase();
  const matches = products.filter(
    (product) =>
      // Pencarian berlaku di semua kategori, supaya barang tidak terlewat
      (keyword || !category || product.category === category) &&
      `${product.name} ${product.sku} ${product.barcode}`.toLowerCase().includes(keyword)
  );

  /** Pemindai barcode USB mengetik kodenya lalu menekan Enter. */
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!keyword) return;

    const exact = products.find(({ barcode, sku }) => barcode === keyword || sku.toLowerCase() === keyword);
    const product = exact ?? (matches.length === 1 ? matches[0] : undefined);
    if (!product) {
      if (!matches.length) toaster.create({ title: `"${query.trim()}" tidak ditemukan`, type: "error" });
      return;
    }
    onSelect(product);
    setQuery("");
  };

  const tabClass = (isActive: boolean) =>
    `shrink-0 cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-digital-blue-500 ${
      isActive
        ? "border-digital-blue-600 bg-digital-blue-600 text-white"
        : "border-gray-200 bg-white text-gray-600 hover:border-digital-blue-500 dark:border-white/10 dark:bg-dark-surface dark:text-gray-300"
    }`;

  return (
    <section aria-label="Produk" className="min-w-0 space-y-4">
      <div className="flex gap-2">
        <form role="search" onSubmit={handleSubmit} className="relative min-w-0 flex-1">
          <ScanBarcode aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <Input
            ref={searchRef}
            size="lg"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && setQuery("")}
            placeholder="Cari produk atau pindai barcode"
            aria-label="Cari produk atau pindai barcode"
            autoComplete="off"
            paddingInlineStart="10"
            paddingInlineEnd="12"
            className="bg-white dark:bg-dark-surface"
          />
          <span className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center">
            {query ? (
              <BaseIconButton ariaLabel="Hapus pencarian" size="xs" variant="ghost" icon={<X className="h-4 w-4" />} onClick={() => setQuery("")} />
            ) : (
              <span className="hidden lg:inline">
                <BaseKbd keys="F2" />
              </span>
            )}
          </span>
        </form>
        {action}
      </div>

      <div role="group" aria-label="Kategori" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button type="button" aria-pressed={!category} onClick={() => setCategory(null)} className={tabClass(!category)}>
          Semua
        </button>
        {CATEGORIES.map((item) => (
          <button key={item} type="button" aria-pressed={item === category} onClick={() => setCategory(item)} className={tabClass(item === category)}>
            {CATEGORY_LABELS[item]}
          </button>
        ))}
      </div>

      {error ? (
        <UIErrorState title="Produk gagal dimuat" error={error} onRetry={() => void refetch()} retryLabel="Coba lagi" />
      ) : isPending ? (
        <div className={GRID} aria-busy="true">
          {Array.from({ length: 10 }, (_, index) => (
            <BaseSkeleton key={index} variant="rect" height="188px" rounded="xl" />
          ))}
        </div>
      ) : matches.length ? (
        <ul className={GRID}>
          {matches.map((product) => (
            <li key={product.id}>
              <UIProductCard
                name={product.name}
                price={formatRupiah(product.price)}
                media={product.emoji}
                stock={product.stock}
                lowStock={POS_CONFIG.lowStock}
                quantity={getProductQuantity(product.id)}
                onSelect={() => onSelect(product)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <BaseEmptyData title="Produk tidak ditemukan" description="Coba kata lain atau periksa barcode-nya." />
      )}
    </section>
  );
};
