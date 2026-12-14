import { forwardRef } from "react";
import { CloseButton, CloseButtonProps } from "@chakra-ui/react";

export interface BaseCloseButtonProps extends CloseButtonProps {
  /** Varian visual. Default: `"outline"`. */
  variant?: "outline" | "solid" | "ghost" | "subtle";
  /** Ukuran tombol. Default: `"md"`. */
  size?: "2xs" | "xs" | "sm" | "md" | "lg" | "xl";
}

/**
 * Atom tombol tutup (ikon X). Wrapper tipis di atas `CloseButton` Chakra.
 * Semua prop Chakra (`onClick`, `disabled`, `aria-label`, dll.) diteruskan dan `ref` sudah diteruskan.
 */
const BaseCloseButton = forwardRef<HTMLButtonElement, BaseCloseButtonProps>(function BaseCloseButton(
  { variant = "outline", size = "md", ...rest },
  ref,
) {
  return <CloseButton ref={ref} variant={variant} size={size} {...rest} />;
});

export default BaseCloseButton;
