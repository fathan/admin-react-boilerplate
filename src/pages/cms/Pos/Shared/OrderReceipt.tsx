import AppReceipt from "@/components/shared/organisms/AppReceipt";
import { POS_CONFIG } from "@/config/pos";
import type { PosOrder } from "@/types/pos.types";
import { formatDateTime, ORDER_TYPE_LABELS, PAYMENT_LABELS } from "@/utils/pos.utils";

/** Struk satu transaksi. Angkanya diambil dari transaksi yang tersimpan, bukan dihitung ulang. */
export const OrderReceipt = ({ order }: { order: PosOrder }) => (
  <AppReceipt
    store={POS_CONFIG.store}
    number={order.number}
    details={[
      { label: "Waktu", value: formatDateTime(order.created_at) },
      { label: "Kasir", value: order.cashier },
      {
        label: "Jenis",
        value: [ORDER_TYPE_LABELS[order.order_type], order.table_number && `Meja ${order.table_number}`].filter(Boolean).join(", "),
      },
      ...(order.customer_name ? [{ label: "Pelanggan", value: order.customer_name }] : []),
    ]}
    items={order.items.map(({ name, choices, note, quantity, unit_price }) => ({
      name: [name, choices.length && `(${choices.join(", ")})`, note && `- ${note}`].filter(Boolean).join(" "),
      quantity,
      price: unit_price,
    }))}
    adjustments={[
      ...(order.discount_amount ? [{ label: order.discount_label, amount: -order.discount_amount }] : []),
      { label: `PPN ${POS_CONFIG.taxPercent}%`, amount: order.tax },
    ]}
    payment={order.payments.map(({ method, amount }) => ({ method: PAYMENT_LABELS[method], amount }))}
    footer={
      <>
        {order.status === "refunded" && <p className="font-bold">*** DIKEMBALIKAN ***</p>}
        {order.points_earned > 0 && <p>Poin didapat: {order.points_earned}</p>}
        <p>Terima kasih atas kunjungan Anda</p>
      </>
    }
  />
);
