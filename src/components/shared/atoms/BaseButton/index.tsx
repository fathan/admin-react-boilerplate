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
 * Atom tombol utama. Wrapper tipis di atas Chakra `Button`, plus dukungan ikon
 * kiri/kanan dan loading. Default-nya `variant="solid"` dan `size="md"`, atau
 * mengikuti `BaseButtonGroup` jika berada di dalamnya.
 * Semua prop Chakra `Button` tetap diteruskan, dan `ref` sudah diteruskan.
 */
const BaseButton = forwardRef<HTMLButtonElement, BaseButtonProps>(function BaseButton(
  {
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
