export interface SignatureItem {
  /** Peran, mis. `"Hormat kami"`. */
  label: string;
  name?: string;
  position?: string;
  /** Gambar tanda tangan, mis. hasil `BaseSignaturePad`. */
  imageUrl?: string;
}

export interface UISignatureBlockProps {
  items: SignatureItem[];
  /** Tempat dan tanggal di atas tanda tangan terakhir, mis. `"Jakarta, 23 Desember 2026"`. */
  placeAndDate?: string;
}

/** Molecule: kolom tanda tangan di akhir dokumen. */
const UISignatureBlock = ({ items, placeAndDate }: UISignatureBlockProps) => (
  <div data-print="keep" className="grid gap-6 text-center text-sm" style={{ gridTemplateColumns: `repeat(${Math.max(items.length, 2)}, 1fr)` }}>
    {/* Satu tanda tangan tetap di sisi kanan */}
    {items.length === 1 && <div />}
    {items.map((item, index) => (
      <div key={item.label} className="flex flex-col">
        <p className="min-h-5">{index === items.length - 1 ? placeAndDate : ""}</p>
        <p>{item.label}</p>
        <div className="flex h-20 items-center justify-center">
          {item.imageUrl && <img src={item.imageUrl} alt={`Tanda tangan ${item.name ?? item.label}`} className="max-h-20" />}
        </div>
        <p className="border-t border-gray-400 pt-1 font-semibold">{item.name ?? "\u00a0"}</p>
        {item.position && <p className="text-xs text-gray-600">{item.position}</p>}
      </div>
    ))}
  </div>
);

export default UISignatureBlock;
