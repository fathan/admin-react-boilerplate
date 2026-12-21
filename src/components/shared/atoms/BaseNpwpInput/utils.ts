/**
 * Jenis nomor yang diterima input:
 * - `"npwp16"`: NPWP 16 digit (format resmi sejak PMK 112/2022)
 * - `"npwp15"`: NPWP 15 digit format lama, `99.999.999.9-999.999`
 * - `"auto"`: 15 atau 16 digit, untuk masa transisi atau data lama
 * - `"nitku"`: NITKU 22 digit (NPWP 16 digit pusat + 6 digit nomor urut tempat usaha)
 */
export type NpwpFormat = "npwp16" | "npwp15" | "auto" | "nitku";

/** Jenis nomor yang terbaca dari digitnya. */
export type NpwpKind = "npwp15" | "npwp16-nik" | "npwp16-legacy" | "nitku";

export const NPWP_LENGTHS: Record<NpwpFormat, readonly number[]> = {
  npwp16: [16],
  npwp15: [15],
  auto: [15, 16],
  nitku: [22],
};

export const getNpwpMaxLength = (format: NpwpFormat) => Math.max(...NPWP_LENGTHS[format]);

/** Hanya digit, mis. "01.234.567.8-901.000" → "012345678901000". */
export const normalizeNpwp = (value: string | null | undefined) => (value ?? "").replace(/\D/g, "");

/** Pemisah pola lama `99.999.999.9-999.999`, dipasang sebelum digit ke-n (dihitung dari 0). */
const LEGACY_SEPARATORS: Record<number, string> = { 2: ".", 5: ".", 8: ".", 9: "-", 12: "." };

const applySeparators = (digits: string, separators: Record<number, string>) =>
  [...digits].map((digit, index) => `${index > 0 ? (separators[index] ?? "") : ""}${digit}`).join("");

/** Kelompok 4 digit untuk 16 digit, lalu 6 digit nomor urut untuk NITKU. */
const GROUP_SEPARATORS: Record<number, string> = { 4: " ", 8: " ", 12: " ", 16: " " };

/**
 * Tampilan bertitik atau berkelompok, bisa untuk nomor yang belum lengkap (dipakai sambil mengetik).
 * 15 digit: `01.234.567.8-901.000`. 16 digit: `0012 3456 7890 1000`. NITKU: `0012 3456 7890 1000 000001`.
 * Pada `"auto"`, pola lama dipakai sampai digit ke-15, lalu berganti ke kelompok 4 digit.
 */
export const formatNpwp = (value: string, format: NpwpFormat = "auto") => {
  const digits = normalizeNpwp(value).slice(0, getNpwpMaxLength(format));
  const useLegacy = format === "npwp15" || (format === "auto" && digits.length <= 15);
  return applySeparators(digits, useLegacy ? LEGACY_SEPARATORS : GROUP_SEPARATORS);
};

/** Algoritma Luhn (modulus 10). */
export const isLuhnValid = (digits: string) => {
  let sum = 0;
  [...digits].reverse().forEach((char, index) => {
    let digit = Number(char);
    if (index % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  });
  return digits.length > 0 && sum % 10 === 0;
};

/**
 * Cek digit ke-9 NPWP lama dengan Luhn. Aturan ini dipakai pustaka pihak ketiga (python-stdnum),
 * bukan spesifikasi resmi DJP, jadi hanya dipakai jika diminta. NPWP 16 digit dari NIK tidak punya digit pemeriksa.
 */
const hasValidChecksum = (digits: string) => {
  if (digits.length === 15) return isLuhnValid(digits.slice(0, 9));
  if (digits.length >= 16 && digits.startsWith("0")) return isLuhnValid(digits.slice(0, 10));
  return true;
};

/** Baca jenis nomor dari panjang dan digit pertamanya. `null` jika panjangnya tidak dikenal. */
export const getNpwpKind = (value: string): NpwpKind | null => {
  const digits = normalizeNpwp(value);
  if (digits.length === 15) return "npwp15";
  if (digits.length === 16) return digits.startsWith("0") ? "npwp16-legacy" : "npwp16-nik";
  if (digits.length === 22) return "nitku";
  return null;
};

export const NPWP_KIND_LABELS: Record<NpwpKind, string> = {
  npwp15: "NPWP 15 digit (format lama)",
  "npwp16-nik": "NPWP 16 digit dari NIK (orang pribadi)",
  "npwp16-legacy": "NPWP 16 digit (badan, instansi, atau WP bukan penduduk)",
  nitku: "NITKU (tempat kegiatan usaha)",
};

/**
 * NPWP 15 digit menjadi 16 digit dengan menambah 0 di depan, sesuai PMK 112/2022.
 * Hanya berlaku untuk badan, instansi pemerintah, dan WP bukan penduduk; orang pribadi penduduk memakai NIK.
 * Mengembalikan `null` jika bukan 15 atau 16 digit.
 */
export const toNpwp16 = (value: string): string | null => {
  const digits = normalizeNpwp(value);
  if (digits.length === 16) return digits;
  if (digits.length === 15) return `0${digits}`;
  return null;
};

export interface NpwpValidationOptions {
  /** Default: `"npwp16"`. */
  format?: NpwpFormat;
  /** Wajib diisi. Default: `false`. */
  required?: boolean;
  /** Periksa digit ke-9 dengan Luhn (aturan tidak resmi). Default: `false`. */
  checksum?: boolean;
  /** Nama field di pesan error. Default: "NPWP", atau "NITKU" untuk format nitku. */
  label?: string;
}

/**
 * Pesan error untuk sebuah nomor, atau `undefined` jika valid. Cocok untuk validasi form,
 * mis. `z.string().refine((v) => !getNpwpError(v))` atau `rules.validate` di React Hook Form.
 */
export const getNpwpError = (value: string, options: NpwpValidationOptions = {}): string | undefined => {
  const { format = "npwp16", required = false, checksum = false } = options;
  const label = options.label ?? (format === "nitku" ? "NITKU" : "NPWP");
  const digits = normalizeNpwp(value);
  const lengths = NPWP_LENGTHS[format];

  if (digits.length === 0) return required ? `${label} wajib diisi` : undefined;

  if (format === "npwp16" && digits.length === 15) {
    return "NPWP 15 digit sudah tidak berlaku. Tambahkan 0 di depan untuk badan, atau pakai NIK untuk orang pribadi";
  }

  if (!lengths.includes(digits.length)) {
    return `${label} harus ${lengths.join(" atau ")} digit (saat ini ${digits.length} digit)`;
  }

  if (checksum && !hasValidChecksum(digits)) return `${label} tidak valid, digit pemeriksa tidak cocok`;
  return undefined;
};

/** `true` jika nomor lengkap dan sesuai format. */
export const isValidNpwp = (value: string, options: Omit<NpwpValidationOptions, "required" | "label"> = {}) =>
  normalizeNpwp(value).length > 0 && getNpwpError(value, options) === undefined;
