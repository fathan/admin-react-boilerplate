export const COUNTDOWN_SEGMENTS = ["days", "hours", "minutes", "seconds"] as const;

export type CountdownSegment = (typeof COUNTDOWN_SEGMENTS)[number];

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** Sisa waktu dalam detik penuh (dibulatkan ke atas). */
  totalSeconds: number;
}

/**
 * Format teks sisa waktu:
 * - `"auto"`: `4:59`, `1:04:59`, atau `2 hari 03:15:20`
 * - `"hh:mm:ss"`: jam bisa lebih dari 24, mis. `51:15:20`
 * - `"mm:ss"`: menit bisa lebih dari 60, mis. `04:59`
 * - `"long"`: `2 hari 3 jam 15 menit 20 detik`
 * - `"short"`: `2 hr 3 j 15 mnt 20 dtk`
 * - fungsi: tampilan sendiri dari `CountdownParts`
 */
export type CountdownFormat = "auto" | "hh:mm:ss" | "mm:ss" | "long" | "short" | ((parts: CountdownParts) => string);

export const DEFAULT_COUNTDOWN_LOCALE = "id";

const SEGMENT_SECONDS: Record<CountdownSegment, number> = {
  days: 24 * 60 * 60,
  hours: 60 * 60,
  minutes: 60,
  seconds: 1,
};

const INTL_UNITS: Record<CountdownSegment, "day" | "hour" | "minute" | "second"> = {
  days: "day",
  hours: "hour",
  minutes: "minute",
  seconds: "second",
};

const localeCache = new Map<string, string>();

/** Kode bahasa yang tidak valid atau tidak didukung jatuh ke bahasa Indonesia. */
export const resolveCountdownLocale = (locale: string | undefined) => {
  if (!locale) return DEFAULT_COUNTDOWN_LOCALE;
  let resolved = localeCache.get(locale);
  if (resolved === undefined) {
    try {
      resolved = Intl.NumberFormat.supportedLocalesOf(locale).length > 0 ? locale : DEFAULT_COUNTDOWN_LOCALE;
    } catch {
      resolved = DEFAULT_COUNTDOWN_LOCALE;
    }
    localeCache.set(locale, resolved);
  }
  return resolved;
};

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Pecah sisa waktu menjadi hari, jam, menit, dan detik.
 * Detik dibulatkan ke atas, jadi 0,4 detik terakhir masih terbaca "0:01" dan "0:00" berarti benar-benar selesai.
 * Jika `segments` diisi, unit terbesar menampung sisanya, mis. tanpa `days` jam bisa bernilai 51.
 */
export const getCountdownParts = (
  remainingMs: number,
  segments: readonly CountdownSegment[] = COUNTDOWN_SEGMENTS,
): CountdownParts => {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const parts: CountdownParts = { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds };
  let rest = totalSeconds;
  COUNTDOWN_SEGMENTS.forEach((segment) => {
    if (!segments.includes(segment)) return;
    parts[segment] = Math.floor(rest / SEGMENT_SECONDS[segment]);
    rest -= parts[segment] * SEGMENT_SECONDS[segment];
  });
  return parts;
};

const formatUnit = (value: number, segment: CountdownSegment, locale: string, display: "long" | "narrow") =>
  new Intl.NumberFormat(locale, { style: "unit", unit: INTL_UNITS[segment], unitDisplay: display }).format(value);

/** Tulis unit yang tidak nol, mis. "1 jam 5 detik". Jika semuanya nol, "0 detik". */
const formatWords = (parts: CountdownParts, locale: string, display: "long" | "narrow") => {
  const words = COUNTDOWN_SEGMENTS.filter((segment) => parts[segment] > 0).map((segment) =>
    formatUnit(parts[segment], segment, locale, display),
  );
  return words.length > 0 ? words.join(" ") : formatUnit(0, "seconds", locale, display);
};

/** Ubah sisa waktu (milidetik) menjadi teks. */
export const formatCountdown = (
  remainingMs: number,
  { format = "auto", locale }: { format?: CountdownFormat; locale?: string } = {},
): string => {
  const resolvedLocale = resolveCountdownLocale(locale);

  if (typeof format === "function") return format(getCountdownParts(remainingMs));

  if (format === "long" || format === "short") {
    return formatWords(getCountdownParts(remainingMs), resolvedLocale, format === "long" ? "long" : "narrow");
  }

  if (format === "mm:ss") {
    const { minutes, seconds } = getCountdownParts(remainingMs, ["minutes", "seconds"]);
    return `${pad(minutes)}:${pad(seconds)}`;
  }

  if (format === "hh:mm:ss") {
    const { hours, minutes, seconds } = getCountdownParts(remainingMs, ["hours", "minutes", "seconds"]);
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  const { days, hours, minutes, seconds } = getCountdownParts(remainingMs);
  if (days > 0) return `${formatUnit(days, "days", resolvedLocale, "long")} ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  if (hours > 0) return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  return `${minutes}:${pad(seconds)}`;
};

/** Nama unit dalam bahasa yang dipilih, mis. "hari" atau "day", untuk label segmen. */
export const getSegmentLabel = (segment: CountdownSegment, locale?: string) => {
  const resolvedLocale = resolveCountdownLocale(locale);
  try {
    return new Intl.DisplayNames(resolvedLocale, { type: "dateTimeField" }).of(INTL_UNITS[segment]) ?? segment;
  } catch {
    return segment;
  }
};

/**
 * Durasi ISO 8601 untuk atribut `datetime` pada `<time>`, mis. `"PT4M59S"` atau `"P2DT3H15M20S"`.
 */
export const toIsoDuration = (remainingMs: number) => {
  const { days, hours, minutes, seconds } = getCountdownParts(remainingMs);
  const time = `${hours ? `${hours}H` : ""}${minutes ? `${minutes}M` : ""}${seconds || (!days && !hours && !minutes) ? `${seconds}S` : ""}`;
  return `P${days ? `${days}D` : ""}${time ? `T${time}` : ""}`;
};

/**
 * Berapa milidetik lagi angka detik yang tampil berganti.
 * Karena detik dibulatkan ke atas, 4,5 detik tampil "0:05" dan berganti ke "0:04" setelah 0,5 detik.
 */
export const getNextTickDelay = (remainingMs: number) => {
  if (remainingMs <= 0) return 0;
  return remainingMs - (Math.ceil(remainingMs / 1000) - 1) * 1000;
};
