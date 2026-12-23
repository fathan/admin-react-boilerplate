import { Menu, Portal } from "@chakra-ui/react";
import { ReactNode } from "react";

export interface UIMenuItem {
  type?: "item";
  /** Nilai unik item; dikirim ke `onSelect`. */
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  /** Teks pintasan di kanan, mis. `"Ctrl+C"`. */
  shortcut?: ReactNode;
  disabled?: boolean;
  /** Tampilkan item dengan warna merah, mis. untuk "Hapus". */
  danger?: boolean;
}

export interface UIMenuSeparator {
  type: "separator";
}

export type UIMenuEntry = UIMenuItem | UIMenuSeparator;

export interface UIMenuProps {
  /** Elemen pemicu menu. Harus menerima ref/props (button, BaseIconButton, dll.). */
  trigger: ReactNode;
  items: UIMenuEntry[];
  onSelect?: (value: string) => void;
  placement?: "bottom-start" | "bottom-end" | "top-start" | "top-end";
}

const MenuList = ({ items }: { items: UIMenuEntry[] }) => (
  <Portal>
    <Menu.Positioner>
      <Menu.Content minW="48">
        {items.map((entry, index) => {
          if (entry.type === "separator") {
            return <Menu.Separator key={`sep-${index}`} />;
          }
          return (
            <Menu.Item
              key={entry.value}
              value={entry.value}
              disabled={entry.disabled}
              color={entry.danger ? "fg.error" : undefined}
            >
              {entry.icon}
              <Menu.ItemText>{entry.label}</Menu.ItemText>
              {entry.shortcut && <Menu.ItemCommand>{entry.shortcut}</Menu.ItemCommand>}
            </Menu.Item>
          );
        })}
      </Menu.Content>
    </Menu.Positioner>
  </Portal>
);

/**
 * Molecule: menu dropdown yang dibuka dari sebuah trigger.
 * Item bisa berupa aksi biasa, item berbahaya (merah), atau pemisah.
 */
const UIMenu = ({ trigger, items, onSelect, placement = "bottom-start" }: UIMenuProps) => {
  return (
    <Menu.Root positioning={{ placement }} onSelect={(details) => onSelect?.(details.value)}>
      <Menu.Trigger asChild>{trigger}</Menu.Trigger>
      <MenuList items={items} />
    </Menu.Root>
  );
};

export interface UIContextMenuProps {
  /** Area yang membuka menu saat klik kanan, mis. baris tabel. */
  children: ReactNode;
  items: UIMenuEntry[];
  onSelect?: (value: string) => void;
}

/**
 * Molecule: menu klik kanan (context menu) untuk area apa pun, mis. baris tabel.
 */
export const UIContextMenu = ({ children, items, onSelect }: UIContextMenuProps) => {
  return (
    <Menu.Root onSelect={(details) => onSelect?.(details.value)}>
      <Menu.ContextTrigger>{children}</Menu.ContextTrigger>
      <MenuList items={items} />
    </Menu.Root>
  );
};

export default UIMenu;
