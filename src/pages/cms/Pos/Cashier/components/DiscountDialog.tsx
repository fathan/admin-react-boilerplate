import { useState, type FormEvent } from "react";
import { Input } from "@chakra-ui/react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseRupiahInput, { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";
import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import { AppModal } from "@/components/shared/organisms/AppModal";
import { useCheckVoucher } from "@/hooks/api/pos";
import { usePosStore } from "@/stores/posStore";
import { getErrorMessage } from "@/utils/error.utils";
import { getDiscountAmount } from "@/utils/pos.utils";

type Mode = "voucher" | "percent" | "amount";

const MODES = [
  { value: "voucher", label: "Voucher" },
  { value: "percent", label: "Persen" },
  { value: "amount", label: "Nominal" },
];
const QUICK_PERCENTS = [5, 10, 15, 20];

/** Satu pesanan hanya memakai satu diskon. Yang baru menggantikan yang lama. */
export const DiscountDialog = ({ subtotal, onClose }: { subtotal: number; onClose: () => void }) => {
  const current = usePosStore((state) => state.discount);
  const updateDraft = usePosStore((state) => state.updateDraft);
  const [mode, setMode] = useState<Mode>(current ? (current.voucher_code ? "voucher" : current.type) : "voucher");
  const [code, setCode] = useState(current?.voucher_code ?? "");
  const [percent, setPercent] = useState(!current?.voucher_code && current?.type === "percent" ? String(current.value) : "");
  const [amount, setAmount] = useState<number | null>(!current?.voucher_code && current?.type === "amount" ? current.value : null);
  const checkVoucher = useCheckVoucher();

  const value = mode === "percent" ? Math.min(100, Number(percent)) : (amount ?? 0);
  const canSubmit = mode === "voucher" ? code.trim() !== "" : value > 0;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    if (mode !== "voucher") {
      updateDraft({ discount: { type: mode, value } });
      onClose();
      return;
    }
    checkVoucher.mutate(code.trim(), {
      onSuccess: (voucher) => {
        updateDraft({ discount: voucher });
        onClose();
      },
    });
  };

  return (
    <AppModal
      open
      size="sm"
      onOpenChange={(open) => !open && onClose()}
      title="Diskon"
      footer={
        <BaseButton type="submit" form="pos-discount" width="full" colorPalette="primary" disabled={!canSubmit} isLoading={checkVoucher.isPending}>
          Pakai diskon
        </BaseButton>
      }
    >
      <form id="pos-discount" onSubmit={handleSubmit} noValidate className="space-y-4">
        <BaseSegmentedControl options={MODES} value={mode} onChange={(next) => setMode(next as Mode)} />

        {mode === "voucher" && (
          <UIFormField
            label="Kode voucher"
            error={checkVoucher.error ? getErrorMessage(checkVoucher.error) : undefined}
            helperText="Contoh: SENJA10, HEMAT20, atau MAKANSIANG"
          >
            <BaseTextInput
              name="voucher"
              autoComplete="off"
              value={code}
              onChange={(event) => {
                setCode(event.target.value.toUpperCase());
                checkVoucher.reset();
              }}
            />
          </UIFormField>
        )}

        {mode === "percent" && (
          <div className="space-y-3">
            <label htmlFor="pos-discount-percent" className="block text-sm font-medium">
              Diskon (%)
            </label>
            <Input
              id="pos-discount-percent"
              inputMode="numeric"
              autoComplete="off"
              placeholder="0"
              value={percent}
              onChange={(event) => setPercent(event.target.value.replace(/\D/g, "").slice(0, 3))}
            />
            <div className="flex flex-wrap gap-2">
              {QUICK_PERCENTS.map((item) => (
                <BaseButton key={item} size="sm" variant="outline" onClick={() => setPercent(String(item))}>
                  {item}%
                </BaseButton>
              ))}
            </div>
          </div>
        )}

        {mode === "amount" && <BaseRupiahInput label="Potongan" value={amount} max={subtotal} onChange={setAmount} />}

        {mode !== "voucher" && value > 0 && (
          <p className="text-sm text-gray-600 dark:text-gray-400">Potongan: {formatRupiah(getDiscountAmount(subtotal, { type: mode, value }))}</p>
        )}
      </form>
    </AppModal>
  );
};
