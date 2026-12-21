export type NumberFormatType = "number" | "currency" | "percent" | "fileSize" | "terbilang";

export type TerbilangCase = "lower" | "sentence" | "title" | "upper";

export interface NumberFormatOptions {
  /** Jenis tampilan. Default: `"number"`. */
  type?: NumberFormatType;
  /** Kode bahasa BCP 47. Default: `"id"`. */
  locale?: string;
  /** Kode mata uang ISO 4217 untuk `type="currency"`. Default: `"IDR"`. */
  currency?: string;
  /** Tulis ringkas, mis. "1,5 jt" atau "12,5 rb". Berlaku untuk `number` dan `currency`. */
  compact?: boolean;
  minimumFractionDigits?: number;
  /** Default: 2 untuk angka, 1 untuk persen, ringkas, dan ukuran file; mata uang mengikuti Intl. */
  maximumFractionDigits?: number;
  /** Tampilkan tanda "+" untuk nilai positif. */
  showSign?: boolean;
  /** Untuk `percent`: nilai berupa pecahan (0,125 = 12,5%). Default: `false`, nilai sudah dalam persen (12,5). */
  fromFraction?: boolean;
  /** Untuk `fileSize`: 1024 (KB = 1024 byte) atau 1000. Default: `1024`. */
  fileSizeBase?: 1000 | 1024;
  /** Untuk `terbilang`: satuan di belakang, mis. `"rupiah"`. */
  terbilangUnit?: string;
  /** Untuk `terbilang`: huruf kecil, awal kalimat, Tiap Kata, atau KAPITAL. Default: `"lower"`. */
  terbilangCase?: TerbilangCase;
}

export const DEFAULT_NUMBER_LOCALE = "id";

const localeCache = new Map<string, string>();

/** Kode bahasa yang tidak valid atau tidak didukung jatuh ke bahasa Indonesia. */
const resolveLocale = (locale: string | undefined) => {
  if (!locale) return DEFAULT_NUMBER_LOCALE;
  let resolved = localeCache.get(locale);
  if (resolved === undefined) {
    try {
      resolved = Intl.NumberFormat.supportedLocalesOf(locale).length > 0 ? locale : DEFAULT_NUMBER_LOCALE;
    } catch {
      resolved = DEFAULT_NUMBER_LOCALE;
    }
    localeCache.set(locale, resolved);
  }
  return resolved;
};

/** Ubah input menjadi angka. String harus angka biasa, mis. `"1500000.50"` dari API. Kosong atau rusak menjadi `null`. */
export const parseNumberInput = (value: number | string | null | undefined): number | null => {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" && value.trim() === "") return null;
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : null;
};

/* ----------------------------------------------------------------------------
 * Terbilang
 * ------------------------------------------------------------------------- */

const ONES = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
const SCALES = ["", "ribu", "juta", "miliar", "triliun", "kuadriliun"];
const DIGITS = ["nol", ...ONES.slice(1, 10)];

const below1000 = (n: number): string => {
  if (n < 12) return ONES[n] ?? "";
  if (n < 20) return `${ONES[n - 10]} belas`;
  if (n < 100) {
    const rest = n % 10;
    return `${ONES[Math.floor(n / 10)]} puluh${rest ? ` ${ONES[rest]}` : ""}`;
  }
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  return `${hundreds === 1 ? "seratus" : `${ONES[hundreds]} ratus`}${rest ? ` ${below1000(rest)}` : ""}`;
};

const integerToWords = (n: number): string => {
  if (n === 0) return "nol";
  const words: string[] = [];
  let rest = n;
  for (let scale = 0; rest > 0; scale += 1) {
    const group = rest % 1000;
    rest = Math.floor(rest / 1000);
    if (group === 0) continue;
    // 1.000 dibaca "seribu", bukan "satu ribu"; juta dan seterusnya tetap "satu juta".
    words.unshift(scale === 1 && group === 1 ? "seribu" : `${below1000(group)} ${SCALES[scale]}`.trim());
  }
  return words.join(" ");
};

const applyCase = (text: string, textCase: TerbilangCase) => {
  switch (textCase) {
    case "sentence":
      return text.charAt(0).toUpperCase() + text.slice(1);
    case "title":
      return text.replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());
    case "upper":
      return text.toUpperCase();
    default:
      return text;
  }
};

/** Bilangan terbesar yang masih tepat; di atasnya angka JavaScript kehilangan presisi. */
const MAX_TERBILANG = Number.MAX_SAFE_INTEGER;

/**
 * Angka dalam kata bahasa Indonesia, mis. 1500000 → "satu juta lima ratus ribu".
 * Desimal dibaca per digit ("koma nol lima"). Di atas 9 kuadriliun mengembalikan string kosong.
 */
export const toTerbilang = (
  value: number,
  { unit, textCase = "lower" }: { unit?: string; textCase?: TerbilangCase } = {},
): string => {
  if (!Number.isFinite(value) || Math.abs(value) > MAX_TERBILANG) return "";

  const absolute = Math.abs(value);
  const plain = String(absolute).includes("e") ? absolute.toFixed(12).replace(/\.?0+$/, "") : String(absolute);
  const [integerPart = "0", fractionPart] = plain.split(".");

  let words = integerToWords(Number(integerPart));
  if (fractionPart) words += ` koma ${[...fractionPart].map((digit) => DIGITS[Number(digit)]).join(" ")}`;
  if (value < 0) words = `minus ${words}`;
  if (unit) words += ` ${unit}`;
  return applyCase(words, textCase);
};

/* ----------------------------------------------------------------------------
 * Ukuran file
 * ------------------------------------------------------------------------- */

const FILE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB"];

/** Ukuran file dari byte, mis. 2516582 → "2,4 MB". */
export const formatFileSize = (
  bytes: number,
  {
    locale,
    base = 1024,
    maximumFractionDigits = 1,
  }: { locale?: string; base?: 1000 | 1024; maximumFractionDigits?: number } = {},
): string => {
  const absolute = Math.abs(bytes);
  const index = absolute < base ? 0 : Math.min(Math.floor(Math.log(absolute) / Math.log(base)), FILE_UNITS.length - 1);
  const amount = bytes / base ** index;
  const formatted = new Intl.NumberFormat(resolveLocale(locale), {
    maximumFractionDigits: index === 0 ? 0 : maximumFractionDigits,
  }).format(amount);
  return `${formatted} ${FILE_UNITS[index]}`;
};

/* ----------------------------------------------------------------------------
 * Format utama
 * ------------------------------------------------------------------------- */

const formatterCache = new Map<string, Intl.NumberFormat>();

const getFormatter = (locale: string, options: Intl.NumberFormatOptions) => {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options);
    formatterCache.set(key, formatter);
  }
  return formatter;
};

/** Opsi Intl untuk tiap jenis tampilan. */
const getIntlOptions = (options: NumberFormatOptions): Intl.NumberFormatOptions => {
  const { type = "number", currency = "IDR", compact = false, minimumFractionDigits, maximumFractionDigits, showSign } =
    options;
  const intl: Intl.NumberFormatOptions = {
    signDisplay: showSign ? "exceptZero" : "auto",
    minimumFractionDigits,
  };

  if (compact) intl.notation = "compact";

  if (type === "currency") {
    intl.style = "currency";
    intl.currency = currency;
    // Rupiah tidak memakai sen; mata uang lain mengikuti aturan Intl kecuali diatur sendiri.
    intl.maximumFractionDigits = maximumFractionDigits ?? (compact ? 1 : currency === "IDR" ? 0 : undefined);
  } else if (type === "percent") {
    intl.style = "percent";
    intl.maximumFractionDigits = maximumFractionDigits ?? 1;
  } else {
    intl.maximumFractionDigits = maximumFractionDigits ?? (compact ? 1 : 2);
  }

  // minimum tidak boleh melebihi maksimum.
  if (intl.minimumFractionDigits !== undefined && intl.maximumFractionDigits !== undefined) {
    intl.maximumFractionDigits = Math.max(intl.minimumFractionDigits, intl.maximumFractionDigits);
  }
  return intl;
};

/**
 * Ubah angka menjadi teks siap tampil.
 * `formatNumber(1500000, { type: "currency" })` → "Rp 1.500.000".
 * Nilai kosong atau bukan angka menjadi `fallback` (default `"-"`).
 */
export const formatNumber = (
  value: number | string | null | undefined,
  options: NumberFormatOptions & { fallback?: string } = {},
): string => {
  const number = parseNumberInput(value);
  if (number === null) return options.fallback ?? "-";

  const locale = resolveLocale(options.locale);
  const type = options.type ?? "number";

  if (type === "terbilang") {
    return toTerbilang(number, { unit: options.terbilangUnit, textCase: options.terbilangCase }) || (options.fallback ?? "-");
  }

  if (type === "fileSize") {
    const text = formatFileSize(number, {
      locale,
      base: options.fileSizeBase,
      maximumFractionDigits: options.maximumFractionDigits,
    });
    return options.showSign && number > 0 ? `+${text}` : text;
  }

  const amount = type === "percent" && !options.fromFraction ? number / 100 : number;
  // Intl memakai spasi tak terputus; diganti spasi biasa agar mudah disalin dan dibandingkan.
  return getFormatter(locale, getIntlOptions(options)).format(amount).replace(/\u00a0|\u202f/g, " ");
};

/**
 * Teks lengkap untuk tooltip saat tampilan diringkas, mis. "Rp 1.500.000" untuk "Rp 1,5 jt"
 * atau "2.516.582 byte" untuk "2,4 MB". `null` jika tampilan sudah lengkap.
 */
export const formatFullNumber = (
  value: number | string | null | undefined,
  options: NumberFormatOptions = {},
): string | null => {
  const number = parseNumberInput(value);
  if (number === null) return null;
  if (options.type === "fileSize") {
    return `${formatNumber(number, { locale: options.locale, maximumFractionDigits: 0 })} byte`;
  }
  if (options.compact) return formatNumber(number, { ...options, compact: false });
  return null;
};
