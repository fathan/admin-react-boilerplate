import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Box, Button, Text, type TextProps } from "@chakra-ui/react";

import BaseTooltip from "@/components/shared/atoms/BaseTooltip";

export interface BaseTextTruncateProps extends Omit<TextProps, "lineClamp"> {
  children: ReactNode;
  /** Jumlah baris sebelum teks dipotong. Default: `1`. */
  lines?: number;
  /** Tampilkan tombol buka/tutup jika teks terpotong. Default: `false`. */
  isExpandable?: boolean;
  /** Tampilkan teks lengkap di tooltip jika terpotong. Tidak berlaku saat `isExpandable`. Default: `true`. */
  showTooltip?: boolean;
  /** Default: `"Selengkapnya"`. */
  moreText?: string;
  /** Default: `"Lebih sedikit"`. */
  lessText?: string;
}

/** Atom teks yang dipotong dengan "…" setelah sejumlah baris. */
const BaseTextTruncate = ({
  children,
  lines = 1,
  isExpandable = false,
  showTooltip = true,
  moreText = "Selengkapnya",
  lessText = "Lebih sedikit",
  ...textProps
}: BaseTextTruncateProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useLayoutEffect(() => {
    const container = containerRef.current;
    // Saat dibuka tidak ada yang terpotong, jadi hasil ukur terakhir dipertahankan.
    if (!container || isExpanded) return undefined;

    const measure = () => {
      const text = textRef.current;
      if (text) setIsTruncated(text.scrollHeight > text.clientHeight);
    };
    measure();
    // Yang diamati kontainernya, karena elemen teks dipasang ulang saat tooltip aktif atau mati.
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [children, lines, isExpanded]);

  const hasTooltip = showTooltip && !isExpandable && isTruncated;

  return (
    <Box ref={containerRef} minW={0} maxW="full">
      <BaseTooltip content={children} disabled={!hasTooltip}>
        <Text
          ref={textRef}
          // Supaya tooltip juga bisa dibuka dengan keyboard
          tabIndex={hasTooltip ? 0 : undefined}
          overflowWrap="anywhere"
          {...textProps}
          lineClamp={isExpanded ? undefined : lines}
        >
          {children}
        </Text>
      </BaseTooltip>

      {isExpandable && isTruncated && (
        <Button
          variant="plain"
          size="sm"
          height="auto"
          px={0}
          mt={1}
          colorPalette="primary"
          color="colorPalette.fg"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((current) => !current)}
        >
          {isExpanded ? lessText : moreText}
        </Button>
      )}
    </Box>
  );
};

export default BaseTextTruncate;
