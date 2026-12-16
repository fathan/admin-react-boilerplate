import { Menu, Portal } from "@chakra-ui/react";
import { ReactNode } from "react";

export interface UIDropdownMenuItem {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  color?: string;
  disabled?: boolean;
  onSelect?: () => void;
  /** Items with hidden: true are not rendered (useful for permission checks). */
  hidden?: boolean;
}

export interface UIDropdownMenuProps {
  /** The element that opens the menu. Rendered with asChild. */
  trigger: ReactNode;
  items: UIDropdownMenuItem[];
  groupLabel?: ReactNode;
  width?: string;
}

/**
 * Molecule: dropdown menu with optional group label and per-item actions.
 * Built on Chakra Menu inside a Portal.
 */
const UIDropdownMenu = ({ trigger, items, groupLabel, width = "52" }: UIDropdownMenuProps) => {
  const visible = items.filter((item) => !item.hidden);

  return (
    <Menu.Root>
      <Menu.Trigger asChild>{trigger}</Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content width={width}>
            <Menu.ItemGroup>
              {groupLabel && <Menu.ItemGroupLabel>{groupLabel}</Menu.ItemGroupLabel>}
              {visible.map((item) => (
                <Menu.Item
                  key={item.value}
                  value={item.value}
                  color={item.color}
                  disabled={item.disabled}
                  onClick={item.onSelect}
                >
                  {item.icon}
                  {item.label}
                </Menu.Item>
              ))}
            </Menu.ItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
};

export default UIDropdownMenu;
