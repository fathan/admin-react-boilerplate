import { useState } from "react";
import { Stack } from "@chakra-ui/react";
import { Printer } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { formatNumber } from "@/components/shared/atoms/BaseNumberFormat/utils";
import BaseQrCode from "@/components/shared/atoms/BaseQrCode";
import AppChart from "@/components/shared/organisms/AppChart";
import AppDocument from "@/components/shared/organisms/AppDocument";
import AppPrintPreview from "@/components/shared/organisms/AppPrintPreview";
import AppReceipt from "@/components/shared/organisms/AppReceipt";
import UIFilterChips from "@/components/shared/molecules/UIFilterChips";
import { usePrint } from "@/hooks/shared/usePrint";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DELIVERY_NOTE, INVOICE, RECEIPT, REPORT_ROWS } from "./demoData";

/* ================= DATA ================= */

const PREVIEW_ROWS: DocPropsRow[] = [
  { name: "title", type: "string", note: "Judul, sekaligus nama file PDF-nya. Wajib." },
  { name: "size", type: '"A4" | "A5" | "F4" | "letter" | "receipt80" | "receipt58"', defaultValue: '"A4"', note: "Ukuran kertas. Tinggi kertas struk mengikuti isinya." },
  { name: "orientation", type: '"portrait" | "landscape"', defaultValue: '"portrait"', note: "Pakai landscape untuk tabel yang lebar." },
  { name: "margin", type: "number", defaultValue: "14, atau 3 untuk struk", note: "Jarak tepi dalam milimeter." },
  { name: "hasPageNumbers", type: "boolean", defaultValue: "false", note: "Nomor halaman di kanan bawah. Butuh Chrome atau Edge versi baru." },
  { name: "actions", type: "ReactNode", note: "Tombol lain di samping tombol cetak." },
  { name: "printLabel", type: "string", defaultValue: '"Cetak / Simpan PDF"', note: "Teks tombol cetak." },
];

const DOCUMENT_ROWS: DocPropsRow[] = [
  { name: "title, number", type: "string", note: "Jenis dokumen dan nomornya. Wajib." },
  { name: "issuer", type: "{ name, address?, phone?, email?, taxId?, logoUrl? }", note: "Perusahaan yang menerbitkan. Wajib." },
  { name: "items", type: "DocumentItem[]", note: "name, description, quantity, unit, price, discount. Tanpa price, kolom harga dan total hilang sendiri. Wajib." },
  { name: "parties", type: "{ label, name, address?, ... }[]", note: "Pihak lain, mis. pelanggan dan alamat kirim." },
  { name: "details", type: "{ label, value }[]", note: "Tanggal, jatuh tempo, referensi, dan lainnya." },
  { name: "adjustments", type: "{ label, percent? | amount? }[]", note: "Diskon, pajak, dan ongkir. Dihitung berurutan. Negatif berarti potongan." },
  { name: "hasAmountInWords", type: "boolean", defaultValue: "false", note: "Tulis totalnya dengan kata. Untuk rupiah." },
  { name: "stamp", type: "{ label, tone? }", note: 'Cap di bawah, mis. "LUNAS". Tone: success, danger, atau neutral.' },
  { name: "paymentInfo, notes, footer", type: "ReactNode", note: "Rekening atau QR, catatan, dan teks kecil di akhir." },
  { name: "signatures, placeAndDate", type: "SignatureItem[], string", note: "Kolom tanda tangan. imageUrl bisa diisi hasil BaseSignaturePad." },
  { name: "accentColor", type: "string", defaultValue: '"#1e3a8a"', note: "Warna judul dan kepala tabel." },
  { name: "currency, labels", type: "string, object", defaultValue: '"IDR"', note: "Mata uang, dan teks kolomnya jika memakai bahasa lain." },
];

const RECEIPT_ROWS: DocPropsRow[] = [
  { name: "store", type: "{ name, address?, phone? }", note: "Wajib." },
  { name: "number, items", type: "string, DocumentItem[]", note: "Wajib." },
  { name: "details, adjustments", type: "array", note: "Waktu dan kasir, lalu pajak dan diskon." },
  { name: "payment", type: "{ method, amount }", note: "Uang yang diterima. Kembaliannya dihitung sendiri." },
  { name: "footer", type: "ReactNode", note: "QR atau ucapan terima kasih." },
];

const ATTRIBUTE_ROWS: DocPropsRow[] = [
  { name: 'data-print="hide"', type: "atribut", note: "Tidak ikut dicetak, mis. tombol." },
  { name: 'data-print="only"', type: "atribut", note: "Hanya muncul di kertas, mis. tanggal cetak." },
  { name: 'data-print="keep"', type: "atribut", note: "Tidak terpotong ke halaman berikutnya." },
  { name: 'data-print="new-page"', type: "atribut", note: "Dimulai di halaman baru." },
];

const KINDS = [
  { value: "invoice", label: "Invoice" },
  { value: "paid", label: "Invoice lunas" },
  { value: "delivery", label: "Surat jalan" },
];

/* ================= DEMO ================= */

const PaymentInfo = () => (
  <div className="flex items-center gap-3">
    <BaseQrCode value="https://contoh.test/bayar/INV-0042" size="sm" ariaLabel="QR pembayaran" />
    <div>
      <p className="font-semibold">Pembayaran</p>
      <p className="text-gray-600">Bank Contoh 000-000-0000</p>
      <p className="text-gray-600">a.n. PT Contoh Niaga Sejahtera</p>
    </div>
  </div>
);

const DocumentDemo = () => {
  const [kind, setKind] = useState("invoice");
  const props =
    kind === "delivery"
      ? DELIVERY_NOTE
      : {
          ...INVOICE,
          paymentInfo: <PaymentInfo />,
          stamp: kind === "paid" ? { label: "Lunas", tone: "success" as const } : undefined,
        };

  return (
    <>
      <UIFilterChips label="Pilih dokumen" options={KINDS} value={kind} onChange={setKind} />
      <AppPrintPreview title={`${props.title} ${props.number.replace(/\//g, "-")}`}>
        <AppDocument {...props} />
      </AppPrintPreview>
    </>
  );
};

const ReportDemo = () => {
  const { ref, print, isPrinting } = usePrint<HTMLDivElement>({ title: "Laporan Penjualan Desember 2026", hasPageNumbers: true });
  const total = REPORT_ROWS.reduce((sum, row) => sum + row.amount, 0);

  return (
    <>
      <BaseButton size="sm" variant="outline" leftIcon={<Printer />} isLoading={isPrinting} onClick={() => void print()}>
        Cetak laporan
      </BaseButton>
      <div ref={ref} className="flex flex-col gap-5">
        <div>
          <h3 className="text-lg font-semibold">Laporan Penjualan Desember 2026</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Total {formatNumber(total, { type: "currency" })}</p>
          <p data-print="only" className="text-sm">Dicetak dari sistem, hanya muncul di kertas.</p>
        </div>
        <div data-print="keep">
          <AppChart
            type="bar"
            height={200}
            showLegend={false}
            labels={["Minggu 1", "Minggu 2", "Minggu 3", "Minggu 4"]}
            series={[{ name: "Penjualan", values: [8.2, 9.6, 7.4, 10.1] }]}
            ariaLabel="Penjualan per minggu"
          />
        </div>
        <div className="max-h-64 overflow-auto rounded-lg border border-gray-200 dark:border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 text-left dark:bg-dark-raised">
                <th className="px-3 py-2 font-semibold">Transaksi</th>
                <th className="px-3 py-2 font-semibold">Kota</th>
                <th className="px-3 py-2 text-right font-semibold">Nilai</th>
              </tr>
            </thead>
            <tbody>
              {REPORT_ROWS.map((row) => (
                <tr key={row.number} className="border-t border-gray-200 dark:border-white/10">
                  <td className="px-3 py-1.5">{row.number}</td>
                  <td className="px-3 py-1.5">{row.city}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{formatNumber(row.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

/* ================= HALAMAN ================= */

const PrintDocumentDocumentation = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dokumen bisnis"
      description="Satu komponen untuk invoice, penawaran, pesanan pembelian, kuitansi, dan surat jalan. Subtotal, pajak, dan terbilangnya dihitung sendiri. Semua datanya karangan."
      code={`import AppDocument from "@/components/shared/organisms/AppDocument";
import AppPrintPreview from "@/components/shared/organisms/AppPrintPreview";

<AppPrintPreview title="Invoice INV-0042">
  <AppDocument
    title="Invoice"
    number="INV/2026/12/0042"
    issuer={{ name: "PT Contoh", address: "Jakarta", logoUrl: "/logo.png" }}
    parties={[{ label: "Ditagihkan kepada", name: "Toko Maju" }]}
    details={[{ label: "Jatuh tempo", value: "6 Jan 2027" }]}
    items={[{ name: "Kopi Gayo", quantity: 12, unit: "kg", price: 185000 }]}
    adjustments={[
      { label: "Diskon 5%", percent: -5 },
      { label: "PPN 11%", percent: 11 },
      { label: "Ongkos kirim", amount: 150000 },
    ]}
    hasAmountInWords
    signatures={[{ label: "Hormat kami,", name: "Rani Kusuma" }]}
  />
</AppPrintPreview>`}
    >
      <DocumentDemo />
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Untuk menyimpan sebagai PDF, pilih &quot;Simpan sebagai PDF&quot; di dialog cetak browser.</li>
        <li>Hilangkan tanggal dan alamat web di tepi kertas lewat pilihan Header dan footer di dialog yang sama.</li>
        <li>Hitungan di sini hanya untuk tampilan. Total yang resmi tetap dari backend.</li>
      </ul>
    </DocExample>

    <DocExample
      title="2. Struk kasir"
      description="Untuk printer thermal 80 mm atau 58 mm. Panjang kertasnya mengikuti isi."
      code={`import AppReceipt from "@/components/shared/organisms/AppReceipt";

<AppPrintPreview title="Struk TRX-017" size="receipt80">
  <AppReceipt
    store={{ name: "Kedai Contoh", address: "Bandung" }}
    number="TRX-017"
    items={[{ name: "Es Kopi Susu", quantity: 2, price: 22000 }]}
    adjustments={[{ label: "Pajak 10%", percent: 10 }]}
    payment={{ method: "Tunai", amount: 100000 }}
    footer="Terima kasih"
  />
</AppPrintPreview>`}
    >
      <AppPrintPreview title="Struk TRX-017" size="receipt80">
        <AppReceipt {...RECEIPT} footer="Terima kasih, sampai jumpa lagi" />
      </AppPrintPreview>
    </DocExample>

    <DocExample
      title="3. Cetak bagian mana saja"
      description="usePrint mencetak isi satu elemen, tanpa sidebar dan header. Tabel yang digulir di layar dicetak seluruhnya, dan judul kolomnya diulang di setiap halaman."
      code={`import { usePrint } from "@/hooks/shared/usePrint";

const { ref, print, isPrinting } = usePrint<HTMLDivElement>({
  title: "Laporan Penjualan Desember 2026",
  hasPageNumbers: true,
});

<BaseButton onClick={() => void print()} isLoading={isPrinting}>Cetak laporan</BaseButton>

<div ref={ref}>
  <h3>Laporan Penjualan</h3>
  <p data-print="only">Hanya muncul di kertas</p>
  <div data-print="keep"><AppChart ... /></div>
  <table>...</table>
</div>`}
    >
      <ReportDemo />
      <DocPropsTable caption="Atribut di dalam elemen yang dicetak" rows={ATTRIBUTE_ROWS} />
    </DocExample>

    <DocPropsTable caption="Props AppPrintPreview" rows={PREVIEW_ROWS} />
    <DocPropsTable caption="Props AppDocument" rows={DOCUMENT_ROWS} />
    <DocPropsTable caption="Props AppReceipt" rows={RECEIPT_ROWS} />
  </Stack>
);

export default PrintDocumentDocumentation;
