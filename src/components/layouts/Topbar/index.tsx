import { useState } from "react";
import { Popover, Portal } from "@chakra-ui/react";
import { ChevronDown } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import UIGradientScroller from "@/components/shared/molecules/UIGradientScroller";
import { usePermissions } from "@/hooks/shared/usePermissions";
import AccountMenu from "../Header/AccountMenu";
import { AppearanceButton } from "../Header/AppearanceSettings";
import { AppBrand, NavRow, type NavItem } from "../Sidebar";
import { navGroups } from "../Sidebar/menu";
import { currentClass, focusClass, idleClass } from "../Sidebar/menu.styles";
import { getActiveMenuPath, getMenuPages, getVisibleItems, hasActivePage } from "../Sidebar/menu.utils";

const itemClass = `flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 ${focusClass}`;

interface TopbarDropdownProps {
  item: NavItem;
  activePath?: string;
}

/** Tombol menu beserta panelnya. Isi panel memakai baris yang sama dengan sidebar, jadi submenu bertingkat ikut jalan. */
const TopbarDropdown = ({ item: { label, icon: Icon, children = [] }, activePath }: TopbarDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const hasCurrent = hasActivePage(children, activePath);

  // Link langsung menutup panel, juga saat tujuannya halaman yang sama atau ditahan form.
  const closeOnLinkClick = (event: React.MouseEvent) => {
    if ((event.target as HTMLElement).closest("a")) setIsOpen(false);
  };

  return (
    <Popover.Root
      open={isOpen}
      onOpenChange={({ open }) => setIsOpen(open)}
      positioning={{ placement: "bottom-start", gutter: 8 }}
      lazyMount
      unmountOnExit
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          data-active={hasCurrent}
          className={`${itemClass} ${hasCurrent ? currentClass : idleClass}`}
        >
          <Icon className="h-5 w-5 shrink-0" />
          {label}
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content
            aria-label={label}
            width="72"
            onClick={closeOnLinkClick}
            className="overflow-hidden border border-sidebar-border bg-sidebar"
          >
            <ul className="min-h-0 space-y-0.5 overflow-y-auto p-2">
              {children.map((child) => (
                <NavRow key={child.path ?? child.label} item={child} activePath={activePath} isCollapsed={false} />
              ))}
            </ul>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
};

/**
 * Menu mendatar di atas halaman, isinya sama dengan `Sidebar` tanpa judul grup. Menggantikannya saat `menuLayout` bernilai `topbar`. Di bawah `lg` digantikan oleh
 * `MobileSidebar`.
 *
 * Tingginya 64px, sama dengan header yang menempel di tata letak sidebar, supaya `sticky top-16` di halaman tetap pas.
 */
const Topbar = () => {
  const access = usePermissions();
  const { pathname } = useLocation();
  const items = navGroups.flatMap((group) => getVisibleItems(group.items, access));
  const activePath = getActiveMenuPath(getMenuPages(navGroups, access), pathname);

  return (
    <div
      id="cms-topbar"
      className="sticky top-0 z-40 hidden h-16 items-center gap-6 border-b border-sidebar-border bg-sidebar px-8 lg:flex"
    >
      <AppBrand className="shrink-0" />

      <nav aria-label="Main" className="min-w-0 flex-1">
        <UIGradientScroller activeKey={activePath} className="text-sidebar-text">
          <ul className="flex h-[63px] items-center gap-1">
            {items.map((item) => (
              <li key={item.path ?? item.label} className="shrink-0">
                {item.path ? (
                  <Link
                    to={item.path}
                    aria-current={item.path === activePath ? "page" : undefined}
                    data-active={item.path === activePath}
                    className={`${itemClass} ${item.path === activePath ? currentClass : idleClass}`}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    {item.label}
                  </Link>
                ) : (
                  <TopbarDropdown item={item} activePath={activePath} />
                )}
              </li>
            ))}
          </ul>
        </UIGradientScroller>
      </nav>

      <div className="flex shrink-0 items-center gap-2">
        <AppearanceButton
          className={`text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-text-hover ${focusClass}`}
        />
        <AccountMenu isOnTopbar />
      </div>
    </div>
  );
};

export default Topbar;
