/** Pengaturan toko untuk kasir dan struk. */
export const POS_CONFIG = {
  store: { name: "Kopi Senja", address: "Jl. Contoh No. 12, Jakarta", phone: "021-555-0100" },
  /** PPN dalam persen, dihitung setelah diskon. */
  taxPercent: 11,
  /** Belanja sebesar ini mendapat 1 poin. */
  amountPerPoint: 10_000,
  /** Stok sebanyak ini atau kurang ditandai menipis. */
  lowStock: 5,
};
