import type { TabKey } from "@/types/form-complex.types";

export const TAB_ITEMS: { value: TabKey; label: string }[] = [
  { value: "personal", label: "Data Diri" },
  { value: "address", label: "Alamat" },
  { value: "preferences", label: "Preferensi" },
  { value: "attachments", label: "Lampiran" },
];

export const GENDER_OPTIONS = [
  { label: "Laki-laki", value: "male" },
  { label: "Perempuan", value: "female" },
];

export const THEME_OPTIONS = [
  { label: "Terang", value: "light" },
  { label: "Gelap", value: "dark" },
  { label: "Ikuti sistem", value: "system" },
];
