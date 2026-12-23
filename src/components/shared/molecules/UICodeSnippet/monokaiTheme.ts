import type { PrismTheme } from "prism-react-renderer";

const COLORS = {
  background: "#272822",
  foreground: "#F8F8F2",
  // Lebih terang dari komentar Monokai asli (#75715E) agar catatan di kode tetap terbaca.
  comment: "#A09C87",
  // Lebih terang dari pink Monokai asli (#F92672) agar kontrasnya cukup untuk teks kecil.
  pink: "#FF6398",
  green: "#A6E22E",
  yellow: "#E6DB74",
  blue: "#66D9EF",
  orange: "#FD971F",
  purple: "#AE81FF",
};

/**
 * Tema Monokai untuk prism-react-renderer. Jika sebuah token punya beberapa tipe,
 * warna dari tipe terakhir yang dipakai, misalnya `tag > attr-name` menjadi hijau.
 */
export const monokaiTheme: PrismTheme = {
  plain: { color: COLORS.foreground, backgroundColor: COLORS.background },
  styles: [
    { types: ["comment", "prolog", "doctype", "cdata"], style: { color: COLORS.comment } },
    { types: ["keyword", "operator", "tag", "important"], style: { color: COLORS.pink } },
    { types: ["function", "attr-name", "selector"], style: { color: COLORS.green } },
    { types: ["string", "char", "attr-value", "regex", "url"], style: { color: COLORS.yellow } },
    { types: ["class-name", "maybe-class-name", "builtin"], style: { color: COLORS.blue } },
    { types: ["parameter"], style: { color: COLORS.orange } },
    { types: ["number", "boolean", "constant", "symbol"], style: { color: COLORS.purple } },
    // Isi `{...}` dan teks di dalam JSX kembali ke warna dasar, bukan warna tag.
    { types: ["punctuation", "script", "plain-text"], style: { color: COLORS.foreground } },
  ],
};
