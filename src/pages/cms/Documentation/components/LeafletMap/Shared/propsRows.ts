import type { DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

export const MAP_ROWS: DocPropsRow[] = [
  { name: "label", type: "string", note: "Nama peta untuk pembaca layar. Wajib." },
  { name: "center", type: "[latitude, longitude]", defaultValue: "Jakarta", note: "Titik tengah peta. Peta berpindah saat nilainya berubah." },
  { name: "zoom", type: "number", defaultValue: "12", note: "0 untuk seluruh dunia, 19 untuk satu bangunan." },
  { name: "bounds", type: "[barat daya, timur laut]", note: "Tampilkan seluruh area ini. Menggantikan center dan zoom." },
  { name: "height", type: "string", defaultValue: '"24rem"', note: "Tinggi dalam satuan CSS. Lebarnya mengikuti wadah." },
  { name: "tile", type: "MapTile | false", defaultValue: "MAP_TILES.street", note: "Sumber gambar peta. false jika diatur UILeafletLayerControl." },
  { name: "hasControls", type: "boolean", defaultValue: "true", note: "Tombol perbesar, perkecil, dan kembali ke posisi awal." },
  { name: "hasScrollZoom", type: "boolean", defaultValue: "false", note: "Zoom dengan roda mouse. Mati supaya halaman tetap bisa di-scroll." },
  { name: "onClick", type: "(position) => void", note: "Koordinat yang diklik di peta." },
  { name: "children", type: "ReactNode", note: "Marker, area, dan komponen Leaflet lain." },
  { name: "className", type: "string", note: "Class tambahan untuk bingkainya." },
];

export const MARKER_ROWS: DocPropsRow[] = [
  { name: "position", type: "[latitude, longitude]", note: "Lokasi marker. Wajib." },
  { name: "label", type: "string", note: "Nama lokasi, untuk tooltip dan pembaca layar. Wajib." },
  { name: "popup", type: "ReactNode", note: "Isi popup saat marker diklik. Boleh komponen dengan tombol atau state." },
  { name: "isPopupOpen", type: "boolean", defaultValue: "false", note: "Buka popup sejak awal." },
  { name: "icon", type: "ReactNode", defaultValue: "pin warna tema", note: "Ganti pin bawaan." },
  { name: "iconSize", type: "[lebar, tinggi]", defaultValue: "[32, 32]", note: "Ukuran ikon dalam piksel." },
  { name: "iconAnchor", type: '"bottom" | "center"', defaultValue: '"bottom"', note: "Bagian ikon yang menunjuk lokasinya." },
  { name: "isDraggable", type: "boolean", defaultValue: "false", note: "Bisa diseret, atau digeser dengan tombol panah." },
  { name: "onMove", type: "(position) => void", note: "Posisi baru setelah digeser." },
  { name: "onClick", type: "() => void", note: "Dipanggil saat marker diklik." },
];

export const SHAPE_ROWS: DocPropsRow[] = [
  { name: "center, radius", type: "[latitude, longitude], number", note: "Khusus BaseLeafletCircle. Radius dalam meter. Wajib." },
  { name: "positions", type: "[latitude, longitude][]", note: "Khusus BaseLeafletPolygon. Titik sudut secara berurutan. Wajib." },
  { name: "label", type: "string", note: "Nama area untuk pembaca layar. Wajib." },
  { name: "color", type: "string", defaultValue: "warna tema", note: "Warna garis dan isi." },
  { name: "fillOpacity", type: "number", defaultValue: "0.2", note: "Kepekatan isi, 0 sampai 1." },
  { name: "weight", type: "number", defaultValue: "2", note: "Tebal garis dalam piksel." },
  { name: "popup", type: "ReactNode", note: "Isi popup saat area diklik." },
  { name: "onClick", type: "() => void", note: "Dipanggil saat area diklik." },
];
