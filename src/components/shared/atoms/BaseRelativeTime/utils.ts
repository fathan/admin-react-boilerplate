import { format, isValid, parseISO, type Locale } from "date-fns";
import { enUS, id as idLocale } from "date-fns/locale";

/** Unit waktu yang dipahami `Intl.RelativeTimeFormat`, dari terkecil ke terbesar. */
export const RELATIVE_TIME_UNITS = ["second", "minute", "hour", "day", "week", "month", "year"] as const;

export type RelativeTimeUnit = (typeof RELATIVE_TIME_UNITS)[number];

/** Tanggal yang diterima: objek `Date`, string ISO dari API, atau timestamp dalam milidetik. */
export type RelativeTimeInput = Date | string | number;

/** Pola date-fns, mis. `"d MMM yyyy, HH:mm"`, atau fungsi yang mengubah tanggal menjadi teks. */
export type DateFormat = string | ((date: Date) => string);

export interface RelativeTimeOptions {
  /** Waktu acuan. Default: saat ini. */
  now?: RelativeTimeInput;
  /** Kode bahasa BCP 47, mis. `"id"`, `"en"`, `"en-US"`. Default: `"id"`. */
  locale?: string;
  /** `"auto"` memakai kata seperti "kemarin" dan "besok"; `"always"` selalu memakai angka. Default: `"auto"`. */
  numeric?: "auto" | "always";
  /** Panjang teks: `"long"` (5 menit yang lalu), `"short"`/`"narrow"` (5 mnt lalu). Default: `"long"`. */
  formatStyle?: "long" | "short" | "narrow";
  /** Unit yang boleh dipakai. Unit terbesar yang muat akan dipilih. Default: semua unit. */
  units?: readonly RelativeTimeUnit[];
  /** Cara membulatkan nilai. `"floor"`: 1 jam 50 menit = "1 jam". `"round"`: = "2 jam". Default: `"floor"`. */
  rounding?: "floor" | "round";
  /** Selisih di bawah sekian detik ditampilkan sebagai `justNowText`. Default: `10`. */
  nowThreshold?: number;
  /** Teks untuk selisih yang sangat kecil. Default: "baru saja" (id), "just now" (en), atau kata "now" dari Intl. */
  justNowText?: string;
  /** Jika `false`, tanggal di masa depan (mis. jam server lebih cepat) dianggap "baru saja". Default: `true`. */
  allowFuture?: boolean;
  /** Setelah selisih mencapai sekian detik, tampilkan tanggal absolut. Default: tidak pernah. */
  absoluteAfter?: number;
  /** Format tanggal absolut untuk `absoluteAfter`. Default: `"d MMM yyyy, HH:mm"`. */
  absoluteFormat?: DateFormat;
}

export interface RelativeTimeResult {
  /** Teks siap tampil, mis. "5 menit yang lalu". */
  text: string;
  /** Tanggal hasil parsing. */
  date: Date;
  /** Selisih `date - now` dalam milidetik. Negatif berarti lampau. */
  diffMs: number;
  /** Unit yang dipakai untuk teks. */
  unit: RelativeTimeUnit;
  /** Nilai bertanda yang diberikan ke Intl, mis. `-5` untuk "5 menit yang lalu". */
  value: number;
  /** Bahasa yang dipakai. */
  locale: string;
  isFuture: boolean;
  /** `true` jika teks berisi `justNowText`. */
  isJustNow: boolean;
  /** `true` jika teks berisi tanggal absolut karena `absoluteAfter`. */
  isAbsolute: boolean;
}

export const DEFAULT_LOCALE = "id";
export const DEFAULT_ABSOLUTE_FORMAT = "d MMM yyyy, HH:mm";
export const DEFAULT_TOOLTIP_FORMAT = "EEEE, d MMMM yyyy, HH:mm:ss";

/** Panjang tiap unit dalam detik. Bulan dan tahun memakai rata-rata kalender Gregorian. */
export const UNIT_SECONDS: Record<RelativeTimeUnit, number> = {
  second: 1,
  minute: 60,
  hour: 60 * 60,
  day: 24 * 60 * 60,
  week: 7 * 24 * 60 * 60,
  month: 2_629_746,
  year: 31_556_952,
};

const JUST_NOW_TEXT: Record<string, string> = {
  id: "baru saja",
  en: "just now",
};

/** Batas jeda pembaruan live: tidak terlalu rapat, dan tetap bangun tiap jam untuk mengoreksi diri. */
const MIN_UPDATE_DELAY = 50;
const MAX_UPDATE_DELAY = 60 * 60 * 1000;

const baseLanguage = (locale: string) => locale.toLowerCase().split("-")[0] ?? "";

const formatterCache = new Map<string, Intl.RelativeTimeFormat>();

/** Formatter Intl disimpan agar tabel dengan ratusan baris tidak membuat ulang objek yang sama. */
const getFormatter = (locale: string, numeric: "auto" | "always", style: "long" | "short" | "narrow") => {
  const key = `${locale}|${numeric}|${style}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.RelativeTimeFormat(locale, { numeric, style });
    formatterCache.set(key, formatter);
  }
  return formatter;
};

const localeCache = new Map<string, string>();

/** Kode bahasa yang tidak valid atau tidak didukung jatuh ke `DEFAULT_LOCALE`, bukan melempar error. */
const resolveLocale = (locale: string | undefined) => {
  if (!locale) return DEFAULT_LOCALE;
  let resolved = localeCache.get(locale);
  if (resolved === undefined) {
    try {
      resolved = Intl.RelativeTimeFormat.supportedLocalesOf(locale).length > 0 ? locale : DEFAULT_LOCALE;
    } catch {
      resolved = DEFAULT_LOCALE;
    }
    localeCache.set(locale, resolved);
  }
  return resolved;
};

const getDateFnsLocale = (locale: string): Locale => (baseLanguage(locale) === "id" ? idLocale : enUS);

/** Ubah input menjadi `Date`. Nilai kosong atau rusak menjadi `null`. */
export const parseDateInput = (value: RelativeTimeInput | null | undefined): Date | null => {
  if (value === null || value === undefined || value === "") return null;
  let date: Date;
  if (value instanceof Date) date = value;
  else if (typeof value === "number") date = new Date(value);
  else {
    const iso = parseISO(value);
    // Selain ISO, coba format lain yang dikenali browser, mis. "Mon, 21 Dec 2026 10:00:00 GMT".
    date = isValid(iso) ? iso : new Date(value);
  }
  return isValid(date) ? date : null;
};

/** Tanggal dalam format absolut. Pola string memakai date-fns dengan bahasa Indonesia atau Inggris. */
export const formatAbsoluteDate = (
  value: RelativeTimeInput,
  pattern: DateFormat = DEFAULT_ABSOLUTE_FORMAT,
  locale: string = DEFAULT_LOCALE,
) => {
  const date = parseDateInput(value);
  if (!date) return "";
  return typeof pattern === "function" ? pattern(date) : format(date, pattern, { locale: getDateFnsLocale(locale) });
};

const resolveOptions = (options: RelativeTimeOptions) => {
  const units = RELATIVE_TIME_UNITS.filter((unit) => options.units?.includes(unit) ?? true);
  return {
    locale: resolveLocale(options.locale),
    numeric: options.numeric ?? "auto",
    formatStyle: options.formatStyle ?? "long",
    units: units.length > 0 ? units : [...RELATIVE_TIME_UNITS],
    rounding: options.rounding ?? "floor",
    nowThreshold: Math.max(0, options.nowThreshold ?? 10),
    justNowText: options.justNowText,
    allowFuture: options.allowFuture ?? true,
    absoluteAfter: options.absoluteAfter,
    absoluteFormat: options.absoluteFormat ?? DEFAULT_ABSOLUTE_FORMAT,
  };
};

/** Pilih unit terbesar yang muat, lalu naikkan unit jika pembulatan mencapai unit berikutnya (60 menit → 1 jam). */
const pickUnit = (absSeconds: number, units: RelativeTimeUnit[], round: (n: number) => number) => {
  let index = 0;
  units.forEach((unit, i) => {
    if (absSeconds >= UNIT_SECONDS[unit]) index = i;
  });

  let unit = units[index] ?? "second";
  let value = round(absSeconds / UNIT_SECONDS[unit]);
  let next = units[index + 1];
  while (next && value * UNIT_SECONDS[unit] >= UNIT_SECONDS[next]) {
    index += 1;
    unit = next;
    value = round(absSeconds / UNIT_SECONDS[unit]);
    next = units[index + 1];
  }
  return { unit, value };
};

/** Unit yang nilai nolnya tidak punya kata yang enak dibaca ("menit ini"), jadi diganti teks "baru saja". */
const isClockUnit = (unit: RelativeTimeUnit) => UNIT_SECONDS[unit] < UNIT_SECONDS.day;

/**
 * Hitung waktu relatif lengkap dengan informasinya.
 * Mengembalikan `null` jika tanggal kosong atau tidak valid.
 */
export const getRelativeTime = (
  value: RelativeTimeInput | null | undefined,
  options: RelativeTimeOptions = {},
): RelativeTimeResult | null => {
  const date = parseDateInput(value);
  if (!date) return null;

  const opts = resolveOptions(options);
  const now = parseDateInput(options.now ?? Date.now()) ?? new Date();
  const diffMs = date.getTime() - now.getTime();
  const isFuture = diffMs > 0;
  const effectiveDiff = isFuture && !opts.allowFuture ? 0 : diffMs;
  const absSeconds = Math.abs(effectiveDiff) / 1000;
  const base = { date, diffMs, locale: opts.locale, isFuture };

  if (opts.absoluteAfter !== undefined && absSeconds >= opts.absoluteAfter) {
    return {
      ...base,
      text: formatAbsoluteDate(date, opts.absoluteFormat, opts.locale),
      unit: opts.units[opts.units.length - 1] ?? "year",
      value: 0,
      isJustNow: false,
      isAbsolute: true,
    };
  }

  const round = (n: number) => (opts.rounding === "round" ? Math.round(n) : Math.floor(n));
  const { unit, value: amount } = pickUnit(absSeconds, opts.units, round);
  const hasClockUnit = opts.units.some(isClockUnit);
  const isJustNow = (hasClockUnit && absSeconds < opts.nowThreshold) || (amount === 0 && isClockUnit(unit));
  const formatter = getFormatter(opts.locale, opts.numeric, opts.formatStyle);

  if (isJustNow) {
    const text = opts.justNowText ?? JUST_NOW_TEXT[baseLanguage(opts.locale)] ?? formatter.format(0, "second");
    return { ...base, text, unit, value: 0, isJustNow: true, isAbsolute: false };
  }

  // `0` agar tidak menjadi `-0` yang dibaca Intl sebagai lampau.
  const signed = amount === 0 ? 0 : effectiveDiff < 0 ? -amount : amount;
  return {
    ...base,
    text: formatter.format(signed, unit),
    unit,
    value: signed,
    isJustNow: false,
    isAbsolute: false,
  };
};

/** Versi singkat `getRelativeTime` yang langsung memberi teks. Tanggal kosong atau rusak menjadi `fallback`. */
export const formatRelativeTime = (
  value: RelativeTimeInput | null | undefined,
  options: RelativeTimeOptions & { fallback?: string } = {},
) => getRelativeTime(value, options)?.text ?? options.fallback ?? "-";

/**
 * Berapa milidetik lagi teks bisa berubah, untuk menjadwalkan pembaruan live.
 * Mengembalikan `null` jika teks tidak akan berubah lagi (tanggal absolut di masa lalu).
 */
export const getNextUpdateDelay = (result: RelativeTimeResult, options: RelativeTimeOptions = {}): number | null => {
  const opts = resolveOptions(options);
  const clamp = (ms: number) => Math.min(Math.max(Math.ceil(ms), MIN_UPDATE_DELAY), MAX_UPDATE_DELAY);

  // Tanggal masa depan yang ditahan sebagai "baru saja": tunggu sampai tanggalnya lewat.
  if (result.isFuture && !opts.allowFuture) return clamp(result.diffMs);

  const absMs = Math.abs(result.diffMs);
  // Untuk tanggal lampau selisihnya membesar; untuk masa depan selisihnya mengecil.
  const growing = result.diffMs <= 0;

  if (result.isAbsolute && growing) return null;

  const candidates: number[] = [];

  if (!result.isAbsolute) {
    // Nilai tampil = floor(selisih / unit + offset), jadi teks berubah di kelipatan unit berikutnya.
    const unitMs = UNIT_SECONDS[result.unit] * 1000;
    const offset = opts.rounding === "round" ? 0.5 : 0;
    const step = Math.floor(absMs / unitMs + offset);
    candidates.push(growing ? (step + 1 - offset) * unitMs - absMs : absMs - (step - offset) * unitMs + 1);
  }

  // Batas "baru saja" dan batas tanggal absolut juga mengubah teks.
  [opts.nowThreshold, opts.absoluteAfter].forEach((seconds) => {
    if (seconds === undefined) return;
    const boundary = seconds * 1000;
    if (growing && absMs < boundary) candidates.push(boundary - absMs);
    if (!growing && absMs >= boundary) candidates.push(absMs - boundary + 1);
  });

  return candidates.length > 0 ? clamp(Math.min(...candidates)) : null;
};
