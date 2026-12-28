import { useState } from "react";
import { Textarea } from "@chakra-ui/react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseQuantityStepper from "@/components/shared/atoms/BaseQuantityStepper";
import { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";
import { AppModal } from "@/components/shared/organisms/AppModal";
import type { PosOptionGroup, PosProduct } from "@/types/pos.types";
import { getDefaultChoiceIds, getUnitPrice } from "@/utils/pos.utils";

export interface ProductSelection {
  choiceIds: string[];
  note: string;
  quantity: number;
}

type ProductOptionsDialogProps = {
  product: PosProduct;
  /** Isi saat mengubah baris yang sudah ada di keranjang. */
  initial?: ProductSelection;
  /** Stok yang masih bisa dipesan. */
  maxQuantity: number;
  onSubmit: (selection: ProductSelection) => void;
  onClose: () => void;
};

/** Pilih ukuran, tambahan, catatan, dan jumlah. Pasang hanya saat dibuka, supaya isinya selalu baru. */
export const ProductOptionsDialog = ({ product, initial, maxQuantity, onSubmit, onClose }: ProductOptionsDialogProps) => {
  const [choiceIds, setChoiceIds] = useState(initial?.choiceIds ?? getDefaultChoiceIds(product));
  const [note, setNote] = useState(initial?.note ?? "");
  const [quantity, setQuantity] = useState(initial?.quantity ?? 1);

  const toggleChoice = ({ is_multiple, choices }: PosOptionGroup, id: string) =>
    setChoiceIds((current) => {
      if (is_multiple) return current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      return [...current.filter((item) => !choices.some((choice) => choice.id === item)), id];
    });

  return (
    <AppModal
      open
      onOpenChange={(open) => !open && onClose()}
      title={
        <span className="flex items-center gap-2">
          <span aria-hidden="true">{product.emoji}</span>
          {product.name}
        </span>
      }
      footer={
        <div className="flex w-full items-center justify-between gap-4">
          <BaseQuantityStepper label={product.name} value={quantity} max={maxQuantity} onChange={setQuantity} />
          <BaseButton colorPalette="primary" flex="1" onClick={() => onSubmit({ choiceIds, note, quantity })}>
            {initial ? "Simpan" : "Tambah"} · {formatRupiah(getUnitPrice(product, choiceIds) * quantity)}
          </BaseButton>
        </div>
      }
    >
      <div className="space-y-5">
        {product.options.map((group) => (
          <fieldset key={group.id} className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-2 p-0 text-sm font-semibold">
              {group.name}
              <span className="ml-2 text-xs font-normal text-gray-500 dark:text-gray-400">
                {group.is_multiple ? "Boleh lebih dari satu" : "Pilih satu"}
              </span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {group.choices.map((choice) => (
                <label key={choice.id} className="cursor-pointer">
                  <input
                    type={group.is_multiple ? "checkbox" : "radio"}
                    name={group.id}
                    checked={choiceIds.includes(choice.id)}
                    onChange={() => toggleChoice(group, choice.id)}
                    className="peer sr-only"
                  />
                  <span className="block rounded-lg border border-gray-200 px-3 py-2 text-sm transition-colors peer-checked:border-digital-blue-500 peer-checked:bg-digital-blue-50 peer-checked:font-medium peer-checked:text-digital-blue-700 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-digital-blue-500 dark:border-white/10 dark:peer-checked:bg-digital-blue-500/20 dark:peer-checked:text-digital-blue-200">
                    {choice.name}
                    {choice.price > 0 && <span className="ml-1 tabular-nums">+{formatRupiah(choice.price)}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <div>
          <label htmlFor="pos-item-note" className="mb-2 block text-sm font-semibold">
            Catatan
          </label>
          <Textarea id="pos-item-note" rows={2} maxLength={100} placeholder="Mis. tanpa es, saus dipisah" value={note} onChange={(event) => setNote(event.target.value)} />
        </div>
      </div>
    </AppModal>
  );
};
