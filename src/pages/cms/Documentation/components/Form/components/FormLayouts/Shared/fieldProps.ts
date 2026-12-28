import type { DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

/** Props `UIFormField`, sama untuk semua tata letak. */
export const FIELD_ROWS: DocPropsRow[] = [
  { name: "label", type: "string", note: "Label field. Otomatis terhubung ke input di dalamnya." },
  { name: "error", type: "string", note: "Pesan error. Saat terisi, menggantikan helperText." },
  { name: "helperText", type: "ReactNode", note: "Petunjuk singkat di bawah input." },
  { name: "isRequired", type: "boolean", defaultValue: "false", note: "Menampilkan tanda * di label. Validasinya tetap di zod." },
  { name: "orientation", type: '"vertical" | "horizontal"', defaultValue: '"vertical"', note: "Posisi label: di atas atau di kiri input." },
  { name: "labelWidth", type: "string", defaultValue: '"10rem"', note: "Lebar kolom label saat horizontal." },
  { name: "className", type: "string", note: "Kelas untuk pembungkus field, mis. md:col-span-2 di dalam grid." },
];
