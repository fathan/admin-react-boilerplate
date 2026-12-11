import { forwardRef, ReactElement } from "react";
import { IconButton, IconButtonProps } from "@chakra-ui/react";

export interface BaseIconButtonProps extends Omit<IconButtonProps, "aria-label" | "children"> {
  /** Label aksesibilitas (wajib, karena tombol ini hanya berisi ikon). */
  ariaLabel: string;
  /** Elemen ikon yang dirender di dalam tombol. */
  icon: ReactElement;
  onClick?: () => void;
  /** Alias `disabled`. */
  isDisabled?: boolean;
}

/**
 * Atom tombol berisi ikon saja. Menggunakan `forwardRef`, sehingga bisa dipakai
 * sebagai trigger `BaseTooltip` maupun komponen Chakra lain yang membutuhkan ref.
 * Prop Chakra `IconButton` lain (variant, size, colorPalette, dll.) tetap diteruskan.
 */
const BaseIconButton = forwardRef<HTMLButtonElement, BaseIconButtonProps>(function BaseIconButton(
  { ariaLabel, icon, onClick, isDisabled, disabled, ...rest },
  ref
) {
  return (
    <IconButton
      ref={ref}
      aria-label={ariaLabel}
      disabled={disabled ?? isDisabled}
      onClick={onClick}
      {...rest}
    >
      {icon}
    </IconButton>
  );
});

export default BaseIconButton;
