import type { ReactNode } from "react";

import { formatNumber } from "@/components/shared/atoms/BaseNumberFormat/utils";
import { getDocumentTotals, getItemTotal, type DocumentAdjustment, type DocumentItem } from "@/utils/document.utils";

interface ReceiptPayment {
  method: string;
  amount: number;
}

export interface AppReceiptProps {
  store: { name: string; address?: string; phone?: string };
  number: string;
  /** Baris di bawah nomor, mis. tanggal dan nama kasir. */
  details?: { label: string; value: string }[];
  items: DocumentItem[];
  adjustments?: DocumentAdjustment[];
  /** Uang yang diterima. Kembaliannya dihitung sendiri. Isi array jika dibayar dengan beberapa cara. */
  payment?: ReceiptPayment | ReceiptPayment[];
  /** Isi di akhir, mis. QR atau ucapan terima kasih. */
  footer?: ReactNode;
}

const Row = ({ label, value, isStrong = false }: { label: string; value: string; isStrong?: boolean }) => (
  <div className={`flex justify-between gap-2 ${isStrong ? "text-[13px] font-bold" : ""}`}>
    <span>{label}</span>
    <span className="whitespace-nowrap tabular-nums">{value}</span>
  </div>
);

const Line = () => <div className="my-1.5 border-t border-dashed border-black" />;

/** Organism: struk kasir untuk printer thermal. Pakai kertas `receipt80` atau `receipt58`. */
const AppReceipt = ({ store, number, details = [], items, adjustments = [], payment, footer }: AppReceiptProps) => {
  const totals = getDocumentTotals(items, adjustments);
  const payments = payment ? [payment].flat() : [];
  const change = payments.reduce((sum, { amount }) => sum + amount, 0) - totals.total;

  return (
    // Hitam pekat, karena printer thermal tidak bisa mencetak abu-abu
    <article className="font-mono text-[11px] leading-snug text-black">
      <header className="text-center">
        <h1 className="text-sm font-bold uppercase">{store.name}</h1>
        {store.address && <p className="whitespace-pre-line">{store.address}</p>}
        {store.phone && <p>{store.phone}</p>}
      </header>
      <Line />
      <Row label="No" value={number} />
      {details.map((detail) => (
        <Row key={detail.label} {...detail} />
      ))}
      <Line />
      {items.map((item, index) => (
        <div key={index} data-print="keep" className="mb-1">
          <p>{item.name}</p>
          <Row
            label={`  ${formatNumber(item.quantity)}${item.unit ? ` ${item.unit}` : ""} x ${formatNumber(item.price ?? 0)}`}
            value={formatNumber(getItemTotal(item) + (item.discount ?? 0))}
          />
          {!!item.discount && <Row label="  Potongan" value={formatNumber(-item.discount)} />}
        </div>
      ))}
      <Line />
      {totals.adjustments.length > 0 && <Row label="Subtotal" value={formatNumber(totals.subtotal)} />}
      {totals.adjustments.map((line) => (
        <Row key={line.label} label={line.label} value={formatNumber(line.value)} />
      ))}
      <Row isStrong label="TOTAL" value={formatNumber(totals.total, { type: "currency" })} />
      {payments.length > 0 && (
        <>
          {payments.map(({ method, amount }, index) => (
            <Row key={index} label={method} value={formatNumber(amount)} />
          ))}
          {change > 0 && <Row label="Kembali" value={formatNumber(change)} />}
        </>
      )}
      {footer && (
        <>
          <Line />
          <footer className="flex flex-col items-center gap-2 text-center">{footer}</footer>
        </>
      )}
    </article>
  );
};

export default AppReceipt;
