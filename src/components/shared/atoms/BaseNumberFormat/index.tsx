import type { ReactNode } from "react";
import { Text, VisuallyHidden, type TextProps } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";

import BaseTooltip, { type BaseTooltipPlacement } from "@/components/shared/atoms/BaseTooltip";

import { useCountUp } from "./useCountUp";
import { formatFullNumber, formatNumber, parseNumberInput, type NumberFormatOptions } from "./utils";

export interface BaseNumberFormatProps extends Omit<TextProps, "children" | "prefix">, NumberFormatOptions {
  /** Angka, atau string angka dari API seperti `"1500000.00"`. */
  value: number | string | null | undefined;
  /** Isi saat nilai kosong atau bukan angka. Default: `"-"`. */
  fallback?: ReactNode;
  /** Isi di depan angka, mis. ikon. */
  prefix?: ReactNode;
  /** Isi di belakang angka, mis. `"/bulan"`. */
  suffix?: ReactNode;
  /** Warna hijau untuk naik dan merah untuk turun, plus ikon panah. */
  trend?: boolean;
  /** Untuk metrik yang lebih baik saat turun (mis. biaya atau bounce rate): turun hijau, naik merah. */
  trendInverted?: boolean;
  /** Animasi angka bergerak menuju nilainya. `true` = 800 ms, atau isi lama animasi dalam milidetik. */
  animate?: boolean | number;
  /** Tooltip berisi nilai lengkap. Default: aktif untuk tampilan ringkas dan ukuran file. */
  showTooltip?: boolean;
  /** Posisi tooltip. Default: `"top"`. */
  tooltipPlacement?: BaseTooltipPlacement;
}

const TREND_ICON_SIZE = "1em";

/**
 * Atom tampilan angka: angka biasa, mata uang, ringkas ("Rp 1,5 jt"), persen, ukuran file, atau terbilang.
 * Bahasanya mengikuti bahasa aplikasi jika `locale` tidak diisi.
 */
const BaseNumberFormat = ({
  value,
  fallback = "-",
  prefix,
  suffix,
  trend = false,
  trendInverted = false,
  animate = false,
  showTooltip,
  tooltipPlacement = "top",
  type,
  locale,
  currency,
  compact,
  minimumFractionDigits,
  maximumFractionDigits,
  showSign,
  fromFraction,
  fileSizeBase,
  terbilangUnit,
  terbilangCase,
  ...textProps
}: BaseNumberFormatProps) => {
  const { i18n } = useTranslation();
  const number = parseNumberInput(value);
  const options: NumberFormatOptions = {
    type,
    locale: locale ?? i18n.resolvedLanguage ?? i18n.language,
    currency,
    compact,
    minimumFractionDigits,
    maximumFractionDigits,
    showSign,
    fromFraction,
    fileSizeBase,
    terbilangUnit,
    terbilangCase,
  };

  // Kata-kata terbilang yang berganti tiap frame tidak terbaca, jadi tidak dianimasikan.
  const canAnimate = animate !== false && type !== "terbilang";
  const shown = useCountUp(number, {
    enabled: canAnimate,
    duration: typeof animate === "number" ? animate : 800,
  });

  if (number === null) {
    return (
      <Text as="span" {...textProps}>
        {fallback}
      </Text>
    );
  }

  const finalText = formatNumber(number, options);
  const shownText = formatNumber(shown ?? number, options);
  const isAnimating = canAnimate && shownText !== finalText;
  const fullText = formatFullNumber(number, options);
  const hasTooltip = (showTooltip ?? fullText !== null) && fullText !== null;

  const direction = number > 0 ? "up" : number < 0 ? "down" : "flat";
  const isGood = trendInverted ? direction === "down" : direction === "up";
  const trendColor = direction === "flat" ? "fg.muted" : isGood ? "fg.success" : "fg.error";
  const TrendIcon = direction === "up" ? TrendingUp : direction === "down" ? TrendingDown : Minus;

  return (
    <BaseTooltip content={fullText} placement={tooltipPlacement} disabled={!hasTooltip}>
      <Text
        as="span"
        fontVariantNumeric="tabular-nums"
        // "Rp" dan angkanya tidak boleh terpisah baris; terbilang yang panjang tetap boleh turun baris.
        whiteSpace={type === "terbilang" ? undefined : "nowrap"}
        display={trend ? "inline-flex" : undefined}
        alignItems={trend ? "center" : undefined}
        gap={trend ? 1 : undefined}
        color={trend ? trendColor : undefined}
        // Supaya tooltip juga bisa dibuka dengan keyboard
        tabIndex={hasTooltip ? 0 : undefined}
        data-trend={trend ? direction : undefined}
        {...textProps}
      >
        {trend && <TrendIcon aria-hidden width={TREND_ICON_SIZE} height={TREND_ICON_SIZE} />}
        {prefix}
        {isAnimating ? (
          <>
            {/* Pembaca layar langsung mendengar nilai akhir, bukan angka yang sedang bergerak. */}
            <span aria-hidden>{shownText}</span>
            <VisuallyHidden>{finalText}</VisuallyHidden>
          </>
        ) : (
          finalText
        )}
        {suffix}
      </Text>
    </BaseTooltip>
  );
};

export default BaseNumberFormat;
