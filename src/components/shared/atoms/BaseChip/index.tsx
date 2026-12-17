import { forwardRef, type ReactNode } from "react";
import { Avatar, Tag, type TagRootProps } from "@chakra-ui/react";

export interface BaseChipProps extends TagRootProps {
  children: ReactNode;
  /** Ikon di kiri label. */
  icon?: ReactNode;
  /** Avatar di kiri label. Tanpa `src`, atau jika gambar gagal dimuat, huruf pertama `name` ditampilkan. */
  avatar?: { name: string; src?: string };
  /** Jika diisi, chip punya tombol hapus. */
  onDismiss?: () => void;
  /** Nama tombol hapus untuk pembaca layar. Default: `"Hapus <label>"`. */
  dismissLabel?: string;
}

/**
 * Atom chip: label kecil untuk filter, kategori, atau orang terpilih.
 * `variant`, `size`, dan `colorPalette` mengikuti Chakra `Tag`.
 */
const BaseChip = forwardRef<HTMLDivElement, BaseChipProps>(function BaseChip(
  {
    children,
    icon,
    avatar,
    onDismiss,
    dismissLabel = typeof children === "string" ? `Hapus ${children}` : "Hapus",
    ...rest
  },
  ref
) {
  return (
    <Tag.Root ref={ref} rounded="full" {...rest}>
      {avatar && (
        <Tag.StartElement>
          <Avatar.Root size="full">
            <Avatar.Fallback name={avatar.name.trim().charAt(0)} fontSize="0.75em" />
            {/* Namanya sudah ada di label chip */}
            <Avatar.Image src={avatar.src} alt="" />
          </Avatar.Root>
        </Tag.StartElement>
      )}
      {icon && <Tag.StartElement>{icon}</Tag.StartElement>}
      <Tag.Label>{children}</Tag.Label>
      {onDismiss && (
        <Tag.EndElement>
          <Tag.CloseTrigger aria-label={dismissLabel} cursor="pointer" onClick={onDismiss} />
        </Tag.EndElement>
      )}
    </Tag.Root>
  );
});

export default BaseChip;
