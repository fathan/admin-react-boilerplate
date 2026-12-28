import { CheckCircle2, Printer } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";
import { AppModal } from "@/components/shared/organisms/AppModal";
import { usePrint } from "@/hooks/shared/usePrint";
import type { PosOrder } from "@/types/pos.types";
import { OrderReceipt } from "../../Shared/OrderReceipt";

export const SuccessDialog = ({ order, onClose }: { order: PosOrder; onClose: () => void }) => {
  const { ref, print, isPrinting } = usePrint<HTMLDivElement>({ title: order.number, size: "receipt80" });

  return (
    <AppModal
      open
      size="sm"
      onOpenChange={(open) => !open && onClose()}
      title="Transaksi berhasil"
      footer={
        <>
          <BaseButton flex="1" variant="outline" leftIcon={<Printer />} isLoading={isPrinting} onClick={() => void print()}>
            Cetak struk
          </BaseButton>
          <BaseButton flex="1" colorPalette="primary" onClick={onClose}>
            Transaksi baru
          </BaseButton>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-col items-center gap-1 text-center">
          <CheckCircle2 aria-hidden="true" className="h-10 w-10 text-green-600 dark:text-green-400" />
          <p className="text-sm text-gray-600 dark:text-gray-400">{order.change > 0 ? "Kembalian" : "Total dibayar"}</p>
          <p className="text-3xl font-bold tabular-nums">{formatRupiah(order.change > 0 ? order.change : order.total)}</p>
        </div>
        <div className="max-h-72 overflow-y-auto rounded-lg border border-gray-200 bg-white p-4 dark:border-white/10">
          <div ref={ref}>
            <OrderReceipt order={order} />
          </div>
        </div>
      </div>
    </AppModal>
  );
};
