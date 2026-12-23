import type { ReactNode } from "react";

import { formatNumber } from "@/components/shared/atoms/BaseNumberFormat/utils";
import UISignatureBlock, { type SignatureItem } from "@/components/shared/molecules/UISignatureBlock";
import { getDocumentTotals, getItemTotal, type DocumentAdjustment, type DocumentItem } from "@/utils/document.utils";

export type { DocumentAdjustment, DocumentItem } from "@/utils/document.utils";
export type { SignatureItem } from "@/components/shared/molecules/UISignatureBlock";

export interface DocumentParty {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  /** NPWP perusahaan atau pelanggan. */
  taxId?: string;
}

export interface AppDocumentProps {
  /** Jenis dokumen, mis. `"Invoice"` atau `"Surat Jalan"`. */
  title: string;
  number: string;
  /** Perusahaan yang menerbitkan. */
  issuer: DocumentParty & { logoUrl?: string };
  /** Pihak lain, mis. `{ label: "Ditagihkan kepada", ... }`. */
  parties?: (DocumentParty & { label: string })[];
  /** Data di samping judul, mis. tanggal dan jatuh tempo. */
  details?: { label: string; value: ReactNode }[];
  items: DocumentItem[];
  /** Diskon, ongkir, pajak, dan lainnya. */
  adjustments?: DocumentAdjustment[];
  /** Tulis totalnya dengan kata. Default: `false`. */
  hasAmountInWords?: boolean;
  /** Tanda besar di pojok, mis. `{ label: "LUNAS", tone: "success" }`. */
  stamp?: { label: string; tone?: "success" | "danger" | "neutral" };
  /** Isi di kiri bawah, mis. rekening pembayaran atau QR. */
  paymentInfo?: ReactNode;
  notes?: ReactNode;
  signatures?: SignatureItem[];
  placeAndDate?: string;
  /** Teks kecil di akhir dokumen. */
  footer?: ReactNode;
  /** Warna kepala tabel dan judul. Default: `"#1e3a8a"`. */
  accentColor?: string;
  /** Kode mata uang. Default: `"IDR"`. */
  currency?: string;
  /** Teks di kolom dan total. */
  labels?: Partial<typeof DEFAULT_LABELS>;
}

const DEFAULT_LABELS = {
  item: "Deskripsi",
  quantity: "Jumlah",
  price: "Harga",
  discount: "Potongan",
  amount: "Total",
  subtotal: "Subtotal",
  total: "Total",
  inWords: "Terbilang",
  notes: "Catatan",
};

const STAMP_TONE = {
  success: "border-green-700 text-green-700",
  danger: "border-red-700 text-red-700",
  neutral: "border-gray-500 text-gray-600",
};

const PartyInfo = ({ party }: { party: DocumentParty }) => (
  <>
    {party.address && <p className="whitespace-pre-line text-gray-600">{party.address}</p>}
    {(party.phone || party.email) && (
      <p className="text-gray-600">{[party.phone, party.email].filter(Boolean).join(" · ")}</p>
    )}
    {party.taxId && <p className="text-gray-600">NPWP {party.taxId}</p>}
  </>
);

/**
 * Organism: dokumen bisnis siap cetak, seperti invoice, penawaran, pesanan pembelian, dan surat jalan.
 * Kolom harga dan total hilang sendiri jika tidak ada barang yang punya harga.
 *
 * Letakkan di dalam `AppPrintPreview`. Warnanya tetap terang karena untuk kertas.
 */
const AppDocument = ({
  title,
  number,
  issuer,
  parties = [],
  details = [],
  items,
  adjustments = [],
  hasAmountInWords = false,
  stamp,
  paymentInfo,
  notes,
  signatures = [],
  placeAndDate,
  footer,
  accentColor = "#1e3a8a",
  currency = "IDR",
  labels,
}: AppDocumentProps) => {
  const text = { ...DEFAULT_LABELS, ...labels };
  const money = (value: number) => formatNumber(value, { type: "currency", currency });
  const hasPrices = items.some(({ price }) => price !== undefined);
  const hasDiscounts = items.some(({ discount }) => !!discount);
  const totals = getDocumentTotals(items, adjustments);
  const cell = "border-b border-gray-200 px-2.5 py-2 align-top";
  const amountCell = `${cell} whitespace-nowrap text-right tabular-nums`;

  return (
    <article className="flex flex-col gap-6 text-[13px] leading-relaxed text-gray-900">
      <header className="flex items-start justify-between gap-6 border-b-2 pb-5" style={{ borderColor: accentColor }}>
        <div className="flex min-w-0 gap-4">
          {issuer.logoUrl && <img src={issuer.logoUrl} alt={`Logo ${issuer.name}`} className="h-14 w-14 shrink-0 object-contain" />}
          <div className="min-w-0">
            <p className="text-base font-bold">{issuer.name}</p>
            <PartyInfo party={issuer} />
          </div>
        </div>
        <div className="shrink-0 text-right">
          <h1 className="text-2xl font-bold uppercase tracking-wide" style={{ color: accentColor }}>
            {title}
          </h1>
          <p className="font-semibold tabular-nums">{number}</p>
        </div>
      </header>

      <div className="flex justify-between gap-8">
        <div className="flex flex-1 gap-8">
          {parties.map((party) => (
            <div key={party.label} className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{party.label}</p>
              <p className="mt-1 font-semibold">{party.name}</p>
              <PartyInfo party={party} />
            </div>
          ))}
        </div>
        {details.length > 0 && (
          <dl className="m-0 grid shrink-0 grid-cols-[auto_auto] gap-x-4 gap-y-1 self-start">
            {details.map((detail) => (
              <div key={detail.label} className="contents">
                <dt className="text-gray-600">{detail.label}</dt>
                <dd className="m-0 text-right font-medium tabular-nums">{detail.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="text-left text-white" style={{ backgroundColor: accentColor }}>
            <th scope="col" className="w-9 px-2.5 py-2 font-semibold">No</th>
            <th scope="col" className="px-2.5 py-2 font-semibold">{text.item}</th>
            <th scope="col" className="px-2.5 py-2 text-right font-semibold">{text.quantity}</th>
            {hasPrices && <th scope="col" className="px-2.5 py-2 text-right font-semibold">{text.price}</th>}
            {hasDiscounts && <th scope="col" className="px-2.5 py-2 text-right font-semibold">{text.discount}</th>}
            {hasPrices && <th scope="col" className="px-2.5 py-2 text-right font-semibold">{text.amount}</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={index}>
              <td className={`${cell} tabular-nums text-gray-600`}>{index + 1}</td>
              <td className={cell}>
                <span className="font-medium">{item.name}</span>
                {item.description && <span className="block text-xs text-gray-600">{item.description}</span>}
              </td>
              <td className={amountCell}>{[formatNumber(item.quantity), item.unit].filter(Boolean).join(" ")}</td>
              {hasPrices && <td className={amountCell}>{item.price === undefined ? "-" : money(item.price)}</td>}
              {hasDiscounts && <td className={amountCell}>{item.discount ? money(-item.discount) : "-"}</td>}
              {hasPrices && <td className={`${amountCell} font-medium`}>{money(getItemTotal(item))}</td>}
            </tr>
          ))}
        </tbody>
      </table>

      {(hasPrices || paymentInfo) && (
        <div data-print="keep" className="flex items-start justify-between gap-8">
          <div className="min-w-0 flex-1">{paymentInfo}</div>
          {hasPrices && (
            <dl className="m-0 w-72 shrink-0">
              {[{ label: text.subtotal, value: totals.subtotal }, ...totals.adjustments].map((line) => (
                <div key={line.label} className="flex justify-between gap-4 px-2.5 py-1">
                  <dt className="text-gray-600">{line.label}</dt>
                  <dd className="m-0 tabular-nums">{money(line.value)}</dd>
                </div>
              ))}
              <div className="mt-1 flex justify-between gap-4 border-t-2 px-2.5 py-2 text-base font-bold" style={{ borderColor: accentColor }}>
                <dt>{text.total}</dt>
                <dd className="m-0 tabular-nums">{money(totals.total)}</dd>
              </div>
            </dl>
          )}
        </div>
      )}

      {hasPrices && hasAmountInWords && (
        <p data-print="keep" className="rounded bg-gray-100 px-3 py-2">
          <span className="font-semibold">{text.inWords}:</span>{" "}
          <em>{formatNumber(totals.total, { type: "terbilang", terbilangUnit: "rupiah", terbilangCase: "sentence" })}</em>
        </p>
      )}

      {notes && (
        <div data-print="keep">
          <p className="font-semibold">{text.notes}</p>
          <div className="whitespace-pre-line text-gray-700">{notes}</div>
        </div>
      )}

      {(signatures.length > 0 || stamp) && (
        <div data-print="keep" className="relative">
          {stamp && (
            <p
              className={`inline-block -rotate-12 rounded border-4 px-4 py-1 text-xl font-black uppercase tracking-widest ${
                signatures.length > 0 ? "absolute left-4 top-6" : "mb-2 ml-4 mt-4"
              } ${STAMP_TONE[stamp.tone ?? "neutral"]}`}
            >
              {stamp.label}
            </p>
          )}
          {signatures.length > 0 && <UISignatureBlock items={signatures} placeAndDate={placeAndDate} />}
        </div>
      )}

      {footer && <footer className="border-t border-gray-200 pt-3 text-center text-xs text-gray-500">{footer}</footer>}
    </article>
  );
};

export default AppDocument;
