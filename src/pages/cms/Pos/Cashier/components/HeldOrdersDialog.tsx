import { Trash2 } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import { AppModal } from "@/components/shared/organisms/AppModal";
import { usePosStore } from "@/stores/posStore";
import { formatDateTime, ORDER_TYPE_LABELS } from "@/utils/pos.utils";

/** Daftar pesanan yang ditahan. Pesanan yang sedang disusun ikut ditahan saat yang lain dilanjutkan. */
export const HeldOrdersDialog = ({ onClose }: { onClose: () => void }) => {
  const heldOrders = usePosStore((state) => state.heldOrders);
  const resumeOrder = usePosStore((state) => state.resumeOrder);
  const removeHeldOrder = usePosStore((state) => state.removeHeldOrder);

  return (
    <AppModal open onOpenChange={(open) => !open && onClose()} title="Pesanan ditahan">
      {heldOrders.length === 0 ? (
        <BaseEmptyData title="Tidak ada pesanan ditahan" description="Pesanan yang ditahan akan muncul di sini." />
      ) : (
        <ul className="m-0 list-none divide-y divide-gray-100 p-0 dark:divide-white/10">
          {heldOrders.map(({ id, label, heldAt, orderType, items }) => (
            <li key={id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{label}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {items.reduce((sum, { quantity }) => sum + quantity, 0)} item · {ORDER_TYPE_LABELS[orderType]} · {formatDateTime(heldAt)}
                </p>
              </div>
              <BaseIconButton ariaLabel={`Hapus pesanan ${label}`} size="sm" variant="ghost" colorPalette="red" icon={<Trash2 className="h-4 w-4" />} onClick={() => removeHeldOrder(id)} />
              <BaseButton
                size="sm"
                colorPalette="primary"
                aria-label={`Lanjutkan pesanan ${label}`}
                onClick={() => {
                  resumeOrder(id);
                  onClose();
                }}
              >
                Lanjutkan
              </BaseButton>
            </li>
          ))}
        </ul>
      )}
    </AppModal>
  );
};
