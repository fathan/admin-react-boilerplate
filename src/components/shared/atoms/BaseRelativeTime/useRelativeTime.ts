import { useEffect, useReducer } from "react";
import { useTranslation } from "react-i18next";

import {
  getNextUpdateDelay,
  getRelativeTime,
  type RelativeTimeInput,
  type RelativeTimeOptions,
  type RelativeTimeResult,
} from "./utils";

export interface UseRelativeTimeOptions extends RelativeTimeOptions {
  /**
   * Perbarui teks otomatis seiring waktu. Jadwalnya mengikuti unit: tiap detik untuk "30 detik yang lalu",
   * tiap menit untuk "5 menit yang lalu", dan seterusnya. Diabaikan jika `now` diisi. Default: `true`.
   */
  live?: boolean;
}

/**
 * Waktu relatif yang selalu terbaru. Bahasanya mengikuti bahasa aplikasi (i18next) jika `locale` tidak diisi.
 * Mengembalikan `null` jika tanggal kosong atau tidak valid.
 */
export function useRelativeTime(
  value: RelativeTimeInput | null | undefined,
  { live = true, locale, ...options }: UseRelativeTimeOptions = {},
): RelativeTimeResult | null {
  const { i18n } = useTranslation();
  // Setiap tick memaksa render ulang; waktu sekarang dibaca ulang saat render agar tidak pernah basi.
  const [tick, forceUpdate] = useReducer((count: number) => count + 1, 0);

  const resolvedOptions: RelativeTimeOptions = {
    ...options,
    locale: locale ?? i18n.resolvedLanguage ?? i18n.language,
  };
  const result = getRelativeTime(value, resolvedOptions);
  const isLive = live && options.now === undefined && result !== null;
  const delay = isLive ? getNextUpdateDelay(result, resolvedOptions) : null;

  useEffect(() => {
    if (delay === null) return undefined;
    const timeout = setTimeout(forceUpdate, delay);
    return () => clearTimeout(timeout);
  }, [delay, tick]);

  // Timer di tab latar belakang diperlambat browser; segarkan begitu tab terlihat lagi.
  useEffect(() => {
    if (!isLive) return undefined;
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") forceUpdate();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [isLive]);

  return result;
}
