import { useState, type FormEvent } from "react";
import { Printer, Undo2 } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppModal } from "@/components/shared/organisms/AppModal";
import { toaster } from "@/components/ui/toaster";
import { useRefundPosOrder } from "@/hooks/api/pos";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { usePrint } from "@/hooks/shared/usePrint";
import type { PosOrder } from "@/types/pos.types";
import { OrderReceipt } from "../../Shared/OrderReceipt";

/** Struk satu transaksi, dengan cetak ulang dan pengembalian dana penuh. */
export const OrderDetailDialog = ({ order, onClose }: { order: PosOrder; onClose: () => void }) => {
  const { can } = usePermissions();
  const { ref, print, isPrinting } = usePrint<HTMLDivElement>({ title: order.number, size: "receipt80" });
  const refund = useRefundPosOrder();
  const [isRefunding, setIsRefunding] = useState(false);
  const [reason, setReason] = useState("");

  const handleRefund = (event: FormEvent) => {
    event.preventDefault();
    if (!reason.trim()) return;
    refund.mutate(
      { id: order.id, reason: reason.trim() },
      {
        onSuccess: () => {
          toaster.create({ title: `${order.number} dikembalikan`, type: "success" });
          onClose();
        },
      }
    );
  };

  return (
    <AppModal
      open
      size="sm"
      onOpenChange={(open) => !open && onClose()}
      title={order.number}
      footer={
        isRefunding ? (
          <>
            <BaseButton flex="1" variant="outline" disabled={refund.isPending} onClick={() => setIsRefunding(false)}>
              Batal
            </BaseButton>
            <BaseButton flex="1" type="submit" form="pos-refund" colorPalette="red" disabled={!reason.trim()} isLoading={refund.isPending}>
              Kembalikan dana
            </BaseButton>
          </>
        ) : (
          <>
            {order.status === "paid" && can("pos.update") && (
              <BaseButton flex="1" variant="outline" colorPalette="red" leftIcon={<Undo2 />} onClick={() => setIsRefunding(true)}>
                Refund
              </BaseButton>
            )}
            <BaseButton flex="1" colorPalette="primary" leftIcon={<Printer />} isLoading={isPrinting} onClick={() => void print()}>
              Cetak ulang
            </BaseButton>
          </>
        )
      }
    >
      {isRefunding ? (
        <form id="pos-refund" onSubmit={handleRefund} className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Dana {formatRupiah(order.total)} dikembalikan penuh, dan stok produknya ditambahkan lagi. Tindakan ini tidak bisa dibatalkan.
          </p>
          <UIFormField label="Alasan" isRequired>
            <BaseTextInput name="reason" autoComplete="off" maxLength={100} value={reason} onChange={(event) => setReason(event.target.value)} />
          </UIFormField>
        </form>
      ) : (
        <div className="space-y-4">
          {order.refund_reason && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">Alasan refund: {order.refund_reason}</p>
          )}
          <div className="max-h-96 overflow-y-auto rounded-lg border border-gray-200 bg-white p-4 dark:border-white/10">
            <div ref={ref}>
              <OrderReceipt order={order} />
            </div>
          </div>
        </div>
      )}
    </AppModal>
  );
};
