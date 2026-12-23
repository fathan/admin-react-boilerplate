import type { AppDocumentProps } from "@/components/shared/organisms/AppDocument";
import type { AppReceiptProps } from "@/components/shared/organisms/AppReceipt";

/** Semua nama, alamat, dan nomor di sini karangan. */
const ISSUER = {
  name: "PT Contoh Niaga Sejahtera",
  address: "Jl. Contoh Raya No. 12\nJakarta Selatan 12345",
  phone: "(021) 555-0100",
  email: "halo@contoh.test",
};

const CUSTOMER = { name: "Toko Maju Contoh", address: "Jl. Percobaan No. 8, Bandung", phone: "0812-0000-0000" };

export const INVOICE: AppDocumentProps = {
  title: "Invoice",
  number: "INV/2026/12/0042",
  issuer: { ...ISSUER, taxId: "00.000.000.0-000.000" },
  parties: [{ label: "Ditagihkan kepada", ...CUSTOMER }],
  details: [
    { label: "Tanggal", value: "23 Des 2026" },
    { label: "Jatuh tempo", value: "6 Jan 2027" },
    { label: "Referensi", value: "PO-1187" },
  ],
  items: [
    { name: "Kopi Arabika Gayo", description: "Biji sangrai, kemasan 1 kg", quantity: 12, unit: "kg", price: 185_000 },
    { name: "Mesin Penggiling Kopi", description: "Garansi 1 tahun", quantity: 1, unit: "unit", price: 4_750_000, discount: 250_000 },
    { name: "Pelatihan Barista", description: "2 hari, maksimal 5 orang", quantity: 2, unit: "hari", price: 1_500_000 },
  ],
  adjustments: [
    { label: "Diskon 5%", percent: -5 },
    { label: "PPN 11%", percent: 11 },
    { label: "Ongkos kirim", amount: 150_000 },
  ],
  hasAmountInWords: true,
  notes: "Barang yang sudah dibeli dapat ditukar dalam 7 hari dengan menyertakan invoice ini.",
  signatures: [{ label: "Hormat kami,", name: "Rani Kusuma", position: "Manajer Keuangan" }],
  placeAndDate: "Jakarta, 23 Desember 2026",
  footer: "Dokumen ini dibuat oleh sistem dan sah tanpa tanda tangan basah.",
};

export const DELIVERY_NOTE: AppDocumentProps = {
  title: "Surat Jalan",
  number: "SJ/2026/12/0031",
  issuer: ISSUER,
  parties: [{ label: "Dikirim kepada", ...CUSTOMER }],
  details: [
    { label: "Tanggal", value: "23 Des 2026" },
    { label: "Kendaraan", value: "B 0000 XYZ" },
  ],
  items: [
    { name: "Kopi Arabika Gayo", quantity: 12, unit: "kg" },
    { name: "Mesin Penggiling Kopi", quantity: 1, unit: "unit" },
  ],
  signatures: [
    { label: "Pengirim", name: "Dimas Pratama" },
    { label: "Sopir" },
    { label: "Penerima" },
  ],
  accentColor: "#374151",
};

export const RECEIPT: AppReceiptProps = {
  store: { name: "Kedai Contoh", address: "Jl. Percobaan No. 8\nBandung", phone: "0812-0000-0000" },
  number: "TRX-20261223-017",
  details: [
    { label: "Waktu", value: "23/12/2026 14:05" },
    { label: "Kasir", value: "Tika" },
  ],
  items: [
    { name: "Es Kopi Susu", quantity: 2, price: 22_000 },
    { name: "Roti Bakar Cokelat", quantity: 1, price: 25_000, discount: 5_000 },
    { name: "Air Mineral", quantity: 1, price: 6_000 },
  ],
  adjustments: [{ label: "Pajak 10%", percent: 10 }],
  payment: { method: "Tunai", amount: 100_000 },
};

const CITIES = ["Jakarta", "Bandung", "Surabaya", "Medan", "Makassar"];

/** Cukup panjang untuk memenuhi beberapa halaman. */
export const REPORT_ROWS = Array.from({ length: 60 }, (_, index) => ({
  number: `TRX-${String(index + 1).padStart(4, "0")}`,
  city: CITIES[index % CITIES.length]!,
  amount: 150_000 + ((index * 37_500) % 900_000),
}));
