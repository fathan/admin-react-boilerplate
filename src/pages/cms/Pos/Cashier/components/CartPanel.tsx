import { useState } from "react";
import { Input, NativeSelect } from "@chakra-ui/react";
import { Clock, NotebookPen, Percent, ShoppingBag, Trash2, X } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import BaseQuantityStepper from "@/components/shared/atoms/BaseQuantityStepper";
import { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";
import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";
import { AppDialog } from "@/components/shared/organisms/AppDialog";
import { POS_CONFIG } from "@/config/pos";
import { usePosCustomers } from "@/hooks/api/pos";
import { usePosStore } from "@/stores/posStore";
import type { PosOrderType } from "@/types/pos.types";
import { getDiscountLabel, getEarnedPoints, ORDER_TYPE_LABELS } from "@/utils/pos.utils";
import type { Cart, CartLine } from "../useCart";
import { DiscountDialog } from "./DiscountDialog";

type CartPanelProps = {
  cart: Cart;
  onEditLine: (line: CartLine) => void;
  onHold: () => void;
  onPay: () => void;
};

const ORDER_TYPES = (Object.keys(ORDER_TYPE_LABELS) as PosOrderType[]).map((value) => ({
  value,
  label: { "dine-in": "Di sini", takeaway: "Bungkus", delivery: "Antar" }[value],
}));

const TotalRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-2 text-sm text-gray-600 dark:text-gray-400">
    <dt>{label}</dt>
    <dd className="m-0 tabular-nums">{value}</dd>
  </div>
);

/** Isi pesanan, dipakai di samping katalog dan di dalam drawer untuk layar kecil. */
export const CartPanel = ({ cart, onEditLine, onHold, onPay }: CartPanelProps) => {
  const { lines, totals, getProductQuantity, shortages } = cart;
  const { data: customers = [] } = usePosCustomers();
  const customerId = usePosStore((state) => state.customerId);
  const orderType = usePosStore((state) => state.orderType);
  const tableNumber = usePosStore((state) => state.tableNumber);
  const discount = usePosStore((state) => state.discount);
  const setQuantity = usePosStore((state) => state.setQuantity);
  const updateDraft = usePosStore((state) => state.updateDraft);
  const clearDraft = usePosStore((state) => state.clearDraft);
  const [isDiscountOpen, setIsDiscountOpen] = useState(false);
  const [isClearOpen, setIsClearOpen] = useState(false);

  const customer = customers.find(({ id }) => id === customerId);
  const isEmpty = lines.length === 0;
  const minSubtotal = discount?.min_subtotal ?? 0;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-3 border-b border-gray-200 p-4 dark:border-white/10">
        <div className="flex h-8 items-center justify-between">
          <h2 className="font-semibold">Pesanan</h2>
          {!isEmpty && (
            <BaseButton size="xs" variant="ghost" colorPalette="red" leftIcon={<Trash2 />} onClick={() => setIsClearOpen(true)}>
              Kosongkan
            </BaseButton>
          )}
        </div>
        <BaseSegmentedControl size="sm" options={ORDER_TYPES} value={orderType} onChange={(value) => updateDraft({ orderType: value as PosOrderType })} />
        <div className="flex gap-2">
          <NativeSelect.Root size="sm" flex="1">
            <NativeSelect.Field
              aria-label="Pelanggan"
              value={customerId ?? ""}
              onChange={(event) => updateDraft({ customerId: event.target.value ? Number(event.target.value) : null })}
            >
              <option value="">Pelanggan umum</option>
              {customers.map(({ id, name, points }) => (
                <option key={id} value={id}>
                  {name} · {points} poin
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
          {orderType === "dine-in" && (
            <Input
              size="sm"
              width="24"
              inputMode="numeric"
              maxLength={4}
              placeholder="No. meja"
              aria-label="Nomor meja"
              value={tableNumber}
              onChange={(event) => updateDraft({ tableNumber: event.target.value })}
            />
          )}
        </div>
      </div>

      <div className="min-h-32 flex-1 overflow-y-auto px-4">
        {isEmpty ? (
          <div className="flex h-full items-center justify-center py-6">
            <BaseEmptyData icon={ShoppingBag} title="Belum ada pesanan" description="Pilih produk atau pindai barcode." />
          </div>
        ) : (
          <ul aria-label="Isi pesanan" className="m-0 list-none divide-y divide-gray-100 p-0 dark:divide-white/10">
            {lines.map((line) => {
              const { key, product, choiceNames, note, quantity, unitPrice } = line;
              return (
                <li key={key} className="space-y-2 py-3">
                  <div className="flex items-start gap-3">
                    <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xl dark:bg-white/5">
                      {product.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{product.name}</p>
                      {choiceNames.length > 0 && <p className="text-xs text-gray-500 dark:text-gray-400">{choiceNames.join(", ")}</p>}
                      {note && <p className="break-words text-xs italic text-gray-500 dark:text-gray-400">“{note}”</p>}
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums">{formatRupiah(unitPrice * quantity)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <BaseButton size="xs" variant="ghost" leftIcon={<NotebookPen />} aria-label={`Ubah ${product.name}`} onClick={() => onEditLine(line)}>
                      Ubah
                    </BaseButton>
                    <BaseQuantityStepper
                      label={product.name}
                      min={0}
                      value={quantity}
                      max={product.stock - getProductQuantity(product.id, key)}
                      onChange={(value) => setQuantity(key, value)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="space-y-3 border-t border-gray-200 p-4 dark:border-white/10">
        <div className="flex items-center gap-2">
          <BaseButton flex="1" size="sm" variant="outline" justifyContent="flex-start" leftIcon={<Percent />} disabled={isEmpty} onClick={() => setIsDiscountOpen(true)}>
            <span className="truncate">{discount ? getDiscountLabel(discount) : "Tambah diskon atau voucher"}</span>
          </BaseButton>
          {discount && (
            <BaseIconButton ariaLabel="Hapus diskon" size="sm" variant="ghost" icon={<X className="h-4 w-4" />} onClick={() => updateDraft({ discount: null })} />
          )}
        </div>
        {discount && !isEmpty && totals.subtotal < minSubtotal && (
          <p className="text-xs text-orange-700 dark:text-orange-300">Tambah {formatRupiah(minSubtotal - totals.subtotal)} lagi untuk memakai voucher.</p>
        )}

        <dl className="m-0 space-y-1">
          <TotalRow label={`Subtotal (${totals.itemCount} item)`} value={formatRupiah(totals.subtotal)} />
          {totals.discountAmount > 0 && <TotalRow label="Diskon" value={`-${formatRupiah(totals.discountAmount)}`} />}
          <TotalRow label={`PPN ${POS_CONFIG.taxPercent}%`} value={formatRupiah(totals.tax)} />
          {customer && <TotalRow label="Poin didapat" value={`+${getEarnedPoints(totals.total)}`} />}
          <div className="flex items-baseline justify-between pt-1 font-semibold">
            <dt>Total</dt>
            <dd className="m-0 text-xl tabular-nums">{formatRupiah(totals.total)}</dd>
          </div>
        </dl>

        {shortages.length > 0 && (
          <p role="alert" className="text-sm text-red-700 dark:text-red-300">
            Stok tidak cukup: {[...new Set(shortages)].join(", ")}. Kurangi jumlahnya.
          </p>
        )}

        <div className="flex gap-2">
          <BaseButton size="lg" variant="outline" leftIcon={<Clock />} disabled={isEmpty} title="F8" onClick={onHold}>
            Tahan
          </BaseButton>
          <BaseButton size="lg" flex="1" colorPalette="primary" disabled={isEmpty || shortages.length > 0} title="F9" onClick={onPay}>
            Bayar
          </BaseButton>
        </div>
      </div>

      {isDiscountOpen && <DiscountDialog subtotal={totals.subtotal} onClose={() => setIsDiscountOpen(false)} />}
      <AppDialog
        variant="danger"
        open={isClearOpen}
        onOpenChange={setIsClearOpen}
        title="Kosongkan pesanan?"
        description="Semua produk di pesanan ini akan dihapus."
        confirmText="Kosongkan"
        cancelText="Batal"
        onConfirm={() => {
          clearDraft();
          setIsClearOpen(false);
        }}
        onCancel={() => setIsClearOpen(false)}
      />
    </div>
  );
};
