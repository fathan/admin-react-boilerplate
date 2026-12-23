export interface DocumentItem {
  name: string;
  description?: string;
  quantity: number;
  /** Mis. `"kg"` atau `"pcs"`. */
  unit?: string;
  /** Harga satuan. Kosongkan untuk dokumen tanpa harga, mis. surat jalan. */
  price?: number;
  /** Potongan untuk baris ini, dalam rupiah. */
  discount?: number;
}

/** Tambahan atau potongan setelah subtotal. Diterapkan berurutan. */
export interface DocumentAdjustment {
  label: string;
  /** Nominal rupiah. Negatif berarti potongan. */
  amount?: number;
  /** Persen dari jumlah sejauh ini, mis. `11` untuk PPN 11%, atau `-10` untuk diskon 10%. */
  percent?: number;
}

export const getItemTotal = ({ quantity, price = 0, discount = 0 }: DocumentItem) => Math.round(quantity * price) - discount;

/**
 * Hitung semua angka di dokumen. Setiap langkah dibulatkan ke rupiah, supaya angka yang tercetak
 * selalu pas jika dijumlahkan ulang.
 */
export const getDocumentTotals = (items: DocumentItem[], adjustments: DocumentAdjustment[] = []) => {
  const subtotal = items.reduce((sum, item) => sum + getItemTotal(item), 0);
  let total = subtotal;

  const lines = adjustments.map(({ label, amount, percent }) => {
    const value = amount ?? Math.round((total * (percent ?? 0)) / 100);
    total += value;
    return { label, value };
  });

  return { subtotal, adjustments: lines, total };
};
