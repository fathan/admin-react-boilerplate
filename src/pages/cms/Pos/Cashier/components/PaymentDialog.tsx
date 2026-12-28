import { useState } from "react";
import { Banknote, CreditCard, Delete, Landmark, QrCode, X } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import BaseQrCode from "@/components/shared/atoms/BaseQrCode";
import BaseRupiahInput, { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";
import { AppModal } from "@/components/shared/organisms/AppModal";
import type { PosPayment, PosPaymentMethod } from "@/types/pos.types";
import { getCashSuggestions, getPaidAmount, PAYMENT_LABELS } from "@/utils/pos.utils";

type PaymentDialogProps = {
  total: number;
  isSubmitting: boolean;
  onSubmit: (payments: PosPayment[]) => void;
  onClose: () => void;
};

const METHODS: { value: PosPaymentMethod; Icon: typeof Banknote }[] = [
  { value: "cash", Icon: Banknote },
  { value: "qris", Icon: QrCode },
  { value: "card", Icon: CreditCard },
  { value: "transfer", Icon: Landmark },
];
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0"];
const MAX_DIGITS = 10;

/** Pembayaran dengan satu atau beberapa cara. Hanya tunai yang boleh lebih dari tagihan. */
export const PaymentDialog = ({ total, isSubmitting, onSubmit, onClose }: PaymentDialogProps) => {
  const [payments, setPayments] = useState<PosPayment[]>([]);
  const [method, setMethod] = useState<PosPaymentMethod>("cash");
  const [entered, setEntered] = useState<number | null>(null);

  const due = Math.max(0, total - getPaidAmount(payments));
  const isCash = method === "cash";
  const amount = isCash ? (entered ?? 0) : Math.min(entered ?? 0, due);
  const isEnough = amount >= due;
  const change = amount - due;

  /** Non-tunai langsung terisi sebesar sisa tagihan. Tunai diisi sesuai uang yang diterima. */
  const startEntry = (nextMethod: PosPaymentMethod, nextPayments: PosPayment[]) => {
    setMethod(nextMethod);
    setPayments(nextPayments);
    setEntered(nextMethod === "cash" ? null : Math.max(0, total - getPaidAmount(nextPayments)));
  };

  const pressKey = (key: string) =>
    setEntered((current) => Number(`${current ?? ""}${key}`.slice(0, MAX_DIGITS)));
  const pressDelete = () => setEntered((current) => Number(String(current ?? "").slice(0, -1)) || null);

  const handleSubmit = () => {
    const next = amount > 0 ? [...payments, { method, amount }] : payments;
    if (isEnough) {
      onSubmit(next);
      return;
    }
    startEntry(method, next);
  };

  return (
    <AppModal
      open
      size="lg"
      closeOnInteractOutside={false}
      onOpenChange={(open) => !open && !isSubmitting && onClose()}
      title="Pembayaran"
      footer={
        <BaseButton size="lg" width="full" colorPalette="primary" isLoading={isSubmitting} disabled={due > 0 && amount <= 0} onClick={handleSubmit}>
          {isEnough ? "Selesaikan pembayaran" : amount > 0 ? `Tambah pembayaran · sisa ${formatRupiah(due - amount)}` : "Isi jumlah pembayaran"}
        </BaseButton>
      }
    >
      <div className="space-y-5">
        <div className="rounded-xl bg-gray-50 p-4 text-center dark:bg-white/5">
          <p className="text-sm text-gray-600 dark:text-gray-400">{payments.length ? "Sisa tagihan" : "Total tagihan"}</p>
          <p className="text-3xl font-bold tabular-nums">{formatRupiah(due)}</p>
        </div>

        {payments.length > 0 && (
          <ul aria-label="Pembayaran diterima" className="m-0 list-none space-y-2 p-0">
            {payments.map((payment, index) => (
              <li key={index} className="flex items-center justify-between rounded-lg border border-gray-200 py-1 pl-3 pr-1 text-sm dark:border-white/10">
                <span>{PAYMENT_LABELS[payment.method]}</span>
                <span className="flex items-center gap-1 tabular-nums">
                  {formatRupiah(payment.amount)}
                  <BaseIconButton
                    ariaLabel={`Hapus pembayaran ${PAYMENT_LABELS[payment.method]}`}
                    size="xs"
                    variant="ghost"
                    icon={<X className="h-4 w-4" />}
                    onClick={() => startEntry(method, payments.filter((_, position) => position !== index))}
                  />
                </span>
              </li>
            ))}
          </ul>
        )}

        <div role="group" aria-label="Cara bayar" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {METHODS.map(({ value, Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === method}
              onClick={() => startEntry(value, payments)}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-digital-blue-500 ${
                value === method
                  ? "border-digital-blue-500 bg-digital-blue-50 text-digital-blue-700 dark:bg-digital-blue-500/20 dark:text-digital-blue-200"
                  : "border-gray-200 hover:border-digital-blue-500 dark:border-white/10"
              }`}
            >
              <Icon aria-hidden="true" className="h-5 w-5" />
              {PAYMENT_LABELS[value]}
            </button>
          ))}
        </div>

        <div className={isCash || method === "qris" ? "grid gap-5 sm:grid-cols-2" : ""}>
          <div className="space-y-3">
            <BaseRupiahInput
              key={method}
              label={isCash ? "Uang diterima" : "Jumlah dibayar"}
              value={isCash || entered === null ? entered : amount}
              max={isCash ? undefined : due}
              onChange={setEntered}
            />
            {isCash && (
              <div className="flex flex-wrap gap-2">
                {getCashSuggestions(due).map((suggestion) => (
                  <BaseButton key={suggestion} size="sm" variant="outline" onClick={() => setEntered(suggestion)}>
                    {suggestion === due ? "Uang pas" : formatRupiah(suggestion)}
                  </BaseButton>
                ))}
              </div>
            )}
            <p role="status" className="text-sm">
              {isCash && change > 0 && (
                <>
                  Kembalian: <strong className="tabular-nums">{formatRupiah(change)}</strong>
                </>
              )}
              {!isCash && "Isi lebih kecil untuk membayar sebagian dengan cara lain."}
            </p>
          </div>

          {isCash && (
            <div role="group" aria-label="Tombol angka" className="grid grid-cols-3 gap-2">
              {KEYS.map((key) => (
                <BaseButton key={key} size="lg" variant="subtle" onClick={() => pressKey(key)}>
                  {key}
                </BaseButton>
              ))}
              <BaseIconButton ariaLabel="Hapus angka terakhir" size="lg" width="full" variant="subtle" icon={<Delete className="h-5 w-5" />} onClick={pressDelete} />
            </div>
          )}

          {method === "qris" && amount > 0 && (
            <div className="flex flex-col items-center gap-2 text-center">
              <BaseQrCode value={`CONTOH-QRIS-${amount}`} size="lg" ariaLabel="Contoh kode QRIS" />
              <p className="text-xs text-gray-500 dark:text-gray-400">Contoh, tidak bisa dibayar. Selesaikan setelah pembayaran masuk.</p>
            </div>
          )}
        </div>
      </div>
    </AppModal>
  );
};
