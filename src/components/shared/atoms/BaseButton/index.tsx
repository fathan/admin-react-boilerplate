import { forwardRef, ReactNode } from "react";
import { Button, ButtonProps } from "@chakra-ui/react";

export interface BaseButtonProps extends Omit<ButtonProps, "loading"> {
  /** Ikon yang ditampilkan di kiri label. */
  leftIcon?: ReactNode;
  /** Ikon yang ditampilkan di kanan label. */
  rightIcon?: ReactNode;
  /** Menampilkan spinner dan menonaktifkan tombol. Default: `false`. */
  isLoading?: boolean;
  /** Teks yang tampil saat `isLoading` aktif. Jika kosong, label asli tetap tampil. */
  loadingText?: ReactNode;
}

/**
 * Atom tombol utama. Wrapper tipis di atas Chakra `Button` dengan default
 * `variant="solid"` dan `size="md"`, plus dukungan ikon kiri/kanan dan loading.
 * Semua prop Chakra `Button` tetap diteruskan, dan `ref` sudah diteruskan.
 */
const BaseButton = forwardRef<HTMLButtonElement, BaseButtonProps>(function BaseButton(
  {
    variant = "solid",
    size = "md",
    leftIcon,
    rightIcon,
    isLoading = false,
    loadingText,
    children,
    ...rest
  },
  ref
) {
  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      loading={isLoading}
      loadingText={loadingText}
      {...rest}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </Button>
  );
});

export default BaseButton;
