import { Fragment, type ReactNode } from "react";
import { Box, type BoxProps } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

import { useCountdown, type CountdownState, type UseCountdownOptions } from "./useCountdown";
import {
  COUNTDOWN_SEGMENTS,
  formatCountdown,
  getCountdownParts,
  getSegmentLabel,
  toIsoDuration,
  type CountdownFormat,
  type CountdownSegment,
} from "./utils";

export interface BaseCountdownRenderProps extends CountdownState {
  /** Sisa waktu yang sudah diformat sesuai `format`. */
  text: string;
}

export interface BaseCountdownProps extends Omit<BoxProps, "children">, UseCountdownOptions {
  /** `"text"`: teks biasa, mis. "4:59". `"segments"`: kotak hari, jam, menit, dan detik. Default: `"text"`. */
  variant?: "text" | "segments";
  /** Format teks untuk varian `"text"`. Default: `"auto"`. */
  format?: CountdownFormat;
  /** Kode bahasa untuk teks dan label. Default: bahasa aplikasi, lalu `"id"`. */
  locale?: string;
  /** Kotak yang tampil pada varian `"segments"`. Default: semua; kotak hari disembunyikan jika sisa kurang dari sehari. */
  segments?: readonly CountdownSegment[];
  /** Label kotak, mis. `{ days: "Hari" }`. Default: nama unit dari Intl, mis. "hari", "jam". */
  segmentLabels?: Partial<Record<CountdownSegment, ReactNode>>;
  /** Isi pengganti setelah selesai, mis. "Promo berakhir". Default: angka nol. */
  completedText?: ReactNode;
  /** Sisa sekian detik atau kurang ditandai merah dan diberi atribut `data-urgent`. */
  urgentThreshold?: number;
  /** Isi saat `target` tidak valid dan `duration` kosong. Default: `"-"`. */
  fallback?: ReactNode;
  /** Tampilan khusus. Menerima sisa waktu, teks, status, dan kontrol `start`/`pause`/`resume`/`reset`. */
  children?: (state: BaseCountdownRenderProps) => ReactNode;
}

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Atom hitung mundur ke sebuah tanggal (`target`) atau selama sekian detik (`duration`).
 * Diperbarui tepat saat angka detik berganti, dan `onComplete` dipanggil saat mencapai nol.
 */
const BaseCountdown = ({
  target,
  duration,
  autoStart,
  onComplete,
  variant = "text",
  format = "auto",
  locale,
  segments,
  segmentLabels,
  completedText,
  urgentThreshold,
  fallback = "-",
  children,
  ...boxProps
}: BaseCountdownProps) => {
  const { i18n } = useTranslation();
  const resolvedLocale = locale ?? i18n.resolvedLanguage ?? i18n.language;
  const countdown = useCountdown({ target, duration, autoStart, onComplete });
  const { remainingMs, isComplete, isValid, status } = countdown;

  if (!isValid) {
    return (
      <Box as="span" {...boxProps}>
        {fallback}
      </Box>
    );
  }

  const text = formatCountdown(remainingMs, { format, locale: resolvedLocale });
  const { totalSeconds } = getCountdownParts(remainingMs);
  const isUrgent = urgentThreshold !== undefined && !isComplete && totalSeconds <= urgentThreshold;
  const showCompleted = isComplete && completedText !== undefined;

  const rootProps: BoxProps & { [attribute: `data-${string}`]: string | boolean | undefined } = {
    as: "span",
    role: "timer",
    // Pembaca layar mendengar "4 menit 59 detik", bukan "4:59". Tidak dipakai jika isi diatur sendiri.
    "aria-label": children || showCompleted ? undefined : formatCountdown(remainingMs, { format: "long", locale: resolvedLocale }),
    "data-status": status,
    "data-urgent": isUrgent || undefined,
    ...boxProps,
  };

  if (children) return <Box {...rootProps}>{children({ ...countdown, text })}</Box>;
  if (showCompleted) return <Box {...rootProps}>{completedText}</Box>;

  if (variant === "text") {
    return (
      <Box fontVariantNumeric="tabular-nums" color={isUrgent ? "fg.error" : undefined} {...rootProps}>
        <time dateTime={toIsoDuration(remainingMs)}>{text}</time>
      </Box>
    );
  }

  const shownSegments =
    segments ?? COUNTDOWN_SEGMENTS.filter((segment) => segment !== "days" || remainingMs >= 24 * 60 * 60 * 1000);
  const parts = getCountdownParts(remainingMs, shownSegments);

  return (
    <Box display="inline-flex" alignItems="flex-start" gap={2} {...rootProps}>
      {shownSegments.map((segment, index) => (
        <Fragment key={segment}>
          {index > 0 && (
            <Box as="span" aria-hidden pt={2} fontSize="xl" fontWeight="semibold" color="fg.subtle">
              :
            </Box>
          )}
          <Box
            as="span"
            display="flex"
            flexDirection="column"
            alignItems="center"
            minW={14}
            px={2}
            py={1.5}
            borderWidth="1px"
            borderRadius="lg"
            borderColor={isUrgent ? "border.error" : "border"}
            bg="bg.subtle"
          >
            <Box
              as="span"
              fontSize="2xl"
              fontWeight="semibold"
              lineHeight="short"
              fontVariantNumeric="tabular-nums"
              color={isUrgent ? "fg.error" : undefined}
            >
              {pad(parts[segment])}
            </Box>
            <Box as="span" fontSize="2xs" textTransform="uppercase" letterSpacing="wide" color="fg.muted">
              {segmentLabels?.[segment] ?? getSegmentLabel(segment, resolvedLocale)}
            </Box>
          </Box>
        </Fragment>
      ))}
    </Box>
  );
};

export default BaseCountdown;
