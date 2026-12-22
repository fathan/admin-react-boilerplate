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

export interface UIDropdownMenuQuickItem {
  value: string;
  /** Accessible name, since the content is usually an icon or emoji. */
  ariaLabel: string;
  content: ReactNode;
  onSelect?: () => void;
}

export interface UIDropdownMenuProps {
  /** The element that opens the menu. Rendered with asChild. */
  trigger: ReactNode;
  items: UIDropdownMenuItem[];
  /** Compact choices shown in one row above the items, e.g. quick reactions. */
  quickItems?: UIDropdownMenuQuickItem[];
  groupLabel?: ReactNode;
  width?: string;
}

/**
 * Molecule: dropdown menu with optional group label and per-item actions.
 * Built on Chakra Menu inside a Portal.
 */
const UIDropdownMenu = ({ trigger, items, quickItems = [], groupLabel, width = "52" }: UIDropdownMenuProps) => {
  const visible = items.filter((item) => !item.hidden);

  return (
    <Menu.Root>
      <Menu.Trigger asChild>{trigger}</Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content width={width}>
            {quickItems.length > 0 && (
              <div className="mb-1 flex justify-between border-b border-gray-200 pb-1 dark:border-white/10">
                {quickItems.map((item) => (
                  <Menu.Item
                    key={item.value}
                    value={item.value}
                    aria-label={item.ariaLabel}
                    flex="0 0 auto"
                    width="auto"
                    px={1}
                    fontSize="lg"
                    onClick={item.onSelect}
                  >
                    {item.content}
                  </Menu.Item>
                ))}
              </div>
            )}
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
