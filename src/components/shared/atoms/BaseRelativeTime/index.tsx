import type { ReactNode } from "react";
import { Text, type TextProps } from "@chakra-ui/react";

import BaseTooltip, { type BaseTooltipPlacement } from "@/components/shared/atoms/BaseTooltip";

import { useRelativeTime, type UseRelativeTimeOptions } from "./useRelativeTime";
import {
  DEFAULT_TOOLTIP_FORMAT,
  formatAbsoluteDate,
  type DateFormat,
  type RelativeTimeInput,
  type RelativeTimeResult,
} from "./utils";

export interface BaseRelativeTimeProps extends Omit<TextProps, "children">, UseRelativeTimeOptions {
  /** Tanggal: `Date`, string ISO dari API, atau timestamp milidetik. */
  date: RelativeTimeInput | null | undefined;
  /** Isi saat tanggal kosong atau tidak valid. Default: `"-"`. */
  fallback?: ReactNode;
  /** Tampilkan tanggal lengkap di tooltip saat di-hover atau di-focus. Default: `true`. */
  showTooltip?: boolean;
  /** Format tanggal di tooltip. Default: `"EEEE, d MMMM yyyy, HH:mm:ss"`. */
  tooltipFormat?: DateFormat;
  /** Posisi tooltip. Default: `"top"`. */
  tooltipPlacement?: BaseTooltipPlacement;
  /** Tampilan khusus, mis. menambah awalan atau warna. Menerima hasil lengkap waktu relatif. */
  children?: (result: RelativeTimeResult) => ReactNode;
}

/**
 * Atom waktu relatif, mis. "5 menit yang lalu", "kemarin", atau "dalam 2 jam".
 * Teks diperbarui otomatis, dirender sebagai `<time datetime>`, dan tanggal lengkap tampil di tooltip.
 */
const BaseRelativeTime = ({
  date,
  fallback = "-",
  showTooltip = true,
  tooltipFormat = DEFAULT_TOOLTIP_FORMAT,
  tooltipPlacement = "top",
  children,
  live,
  now,
  locale,
  numeric,
  formatStyle,
  units,
  rounding,
  nowThreshold,
  justNowText,
  allowFuture,
  absoluteAfter,
  absoluteFormat,
  ...textProps
}: BaseRelativeTimeProps) => {
  const result = useRelativeTime(date, {
    live,
    now,
    locale,
    numeric,
    formatStyle,
    units,
    rounding,
    nowThreshold,
    justNowText,
    allowFuture,
    absoluteAfter,
    absoluteFormat,
  });

  if (!result) {
    return (
      <Text as="span" {...textProps}>
        {fallback}
      </Text>
    );
  }

  const fullDate = formatAbsoluteDate(result.date, tooltipFormat, result.locale);

  return (
    <BaseTooltip content={fullDate} placement={tooltipPlacement} disabled={!showTooltip}>
      <Text asChild {...textProps}>
        <time
          dateTime={result.date.toISOString()}
          // Supaya tooltip juga bisa dibuka dengan keyboard
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={showTooltip ? 0 : undefined}
        >
          {children ? children(result) : result.text}
        </time>
      </Text>
    </BaseTooltip>
  );
};

export default BaseRelativeTime;
