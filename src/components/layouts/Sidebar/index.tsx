import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LogOut,
  ChevronDown,
  Menu,
} from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import { Button } from '@chakra-ui/react';
import { useConfirmLogout } from '@/hooks/shared/useConfirmLogout';
import { useUserRole } from '@/hooks/shared/useUserRole';
import type { Role } from '@/types/auth.types';
import { hasAccess } from '@/utils/access.utils';
import { Tooltip } from '@/components/ui/tooltip';
import { navGroups } from './menu';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface NavChild {
  label: string;
  path: string;
  icon?: React.ElementType;
  roles?: Role[];
}

export interface NavItem {
  icon: React.ElementType;
  label: string;
  path?: string;
  roles?: Role[];
  children?: NavChild[];
}

export interface NavGroup {
  title?: string;
  items: NavItem[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Teks dipudarkan (bukan di-unmount) agar transisinya halus dan tetap terbaca screen reader.
const labelClass = (isCollapsed: boolean) =>
  `min-w-0 overflow-hidden whitespace-nowrap transition-opacity duration-200 motion-reduce:transition-none ${
    isCollapsed ? 'opacity-0' : 'opacity-100'
  }`;

// ─── Sub-components ───────────────────────────────────────────────────────────

interface NavTooltipProps {
  label: string;
  isCollapsed: boolean;
  children: React.ReactNode;
}

// Memakai `open={false}`, bukan `disabled`: `disabled` melepas wrapper-nya sehingga
// children di-mount ulang dan transisi teks terputus.
const NavTooltip = ({ label, isCollapsed, children }: NavTooltipProps) => (
  <Tooltip
    content={label}
    open={isCollapsed ? undefined : false}
    openDelay={150}
    closeDelay={0}
    positioning={{ placement: 'right' }}
  >
    {children}
  </Tooltip>
);

interface ChildMenuProps {
  children: NavChild[];
  userRole: Role;
  isOpen: boolean;
  isCollapsed: boolean;
}

const ChildMenu = ({ children, userRole, isOpen, isCollapsed }: ChildMenuProps) => {
  const accessible = children.filter((c) => hasAccess(c.roles, userRole));
  if (!accessible.length) return null;

  return (
    <div
      className={`overflow-hidden transition-all duration-300 ease-in-out ${
        isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
      }`}
    >
      {/* smooth bg block untuk children */}
      <div className="ml-0 mt-1 mb-1 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 overflow-hidden">
        <ul className="py-1 px-1 space-y-0.5">
          {accessible.map((child) => (
            <NavTooltip key={child.path} label={child.label} isCollapsed={isCollapsed}>
              <li>
                <NavLink
                  to={child.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 py-2 rounded-lg text-sm overflow-hidden transition-all duration-200 ${
                      isCollapsed ? 'px-[9px]' : 'px-3'
                    } ${
                      isActive
                        ? 'text-digital-blue-600 bg-digital-blue-50 dark:bg-digital-blue-500/15 dark:text-digital-blue-300 font-medium'
                        : 'text-gray-500 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5'
                    }`
                  }
                >
                  {child.icon && <child.icon className="w-4 h-4 shrink-0" />}
                  <span className={labelClass(isCollapsed)}>{child.label}</span>
                </NavLink>
              </li>
            </NavTooltip>
          ))}
        </ul>
      </div>
    </div>
  );
};

interface NavItemRowProps {
  item: NavItem;
  userRole: Role;
  isCollapsed: boolean;
}

const NavItemRow = ({ item, userRole, isCollapsed }: NavItemRowProps) => {
  const { icon: Icon, label, path, children, roles } = item;
  const location = useLocation();
  const [open, setOpen] = useState<boolean>(() => {
    if (!children) return false;
    return children.some((c) => location.pathname.startsWith(c.path));
  });

  if (!hasAccess(roles, userRole)) return null;

  const hasChildren = !!children?.length;

  if (hasChildren) {
    const anyChildActive = children!.some((c) =>
      location.pathname.startsWith(c.path)
    );

    return (
      <li>
        <NavTooltip label={label} isCollapsed={isCollapsed}>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg overflow-hidden transition-colors duration-200 ${
              anyChildActive
                ? 'text-digital-blue-500 bg-digital-blue-50 dark:bg-digital-blue-500/10'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 dark:text-gray-500'
            }`}
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className={`flex-1 text-left text-sm font-medium ${labelClass(isCollapsed)}`}>
              {label}
            </span>
            <ChevronDown
              className={`w-4 h-4 shrink-0 transition duration-300 ${
                open ? 'rotate-180' : ''
              } ${isCollapsed ? 'opacity-0' : 'opacity-100'}`}
            />
          </button>
        </NavTooltip>

        <ChildMenu
          children={children!}
          userRole={userRole}
          isOpen={open}
          isCollapsed={isCollapsed}
        />
      </li>
    );
  }

  return (
    <NavTooltip label={label} isCollapsed={isCollapsed}>
      <li>
        <NavLink
          to={path!}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg overflow-hidden transition-colors duration-200 text-sm font-medium ${
              isActive
                ? 'text-digital-blue-500 bg-digital-blue-100 dark:bg-digital-blue-500/15'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 dark:text-gray-500'
            }`
          }
        >
          <Icon className="w-5 h-5 shrink-0" />
          <span className={labelClass(isCollapsed)}>{label}</span>
        </NavLink>
      </li>
    </NavTooltip>
  );
};

// ─── Sidebar ──────────────────────────────────────────────────────────────────

interface SidebarContentProps {
  isCollapsed: boolean;
  /** Tombol di samping tulisan CMS: ciutkan (desktop) atau tutup (HP). */
  headerAction: React.ReactNode;
  /** Isi tambahan di atas tombol Logout. */
  children?: React.ReactNode;
}

/** Isi menu, dipakai oleh sidebar desktop dan menu geser di HP. */
export const SidebarContent = ({ isCollapsed, headerAction, children }: SidebarContentProps) => {
  const confirmLogout = useConfirmLogout();
  const userRole = useUserRole();

  return (
    <>
      {/* Logo + toggle */}
      <div className="px-4 pt-6 pb-3 shrink-0 flex items-center">
        <h1 className={`flex-1 text-2xl font-bold text-gray-500 dark:text-white ${labelClass(isCollapsed)}`}>
          <span className="pl-2">CMS</span>
        </h1>
        {headerAction}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 pb-4 space-y-3">
        {navGroups.map((group, gi) => {
          const visibleItems = group.items.filter((item) =>
            hasAccess(item.roles, userRole)
          );
          if (!visibleItems.length) return null;

          return (
            <div key={gi} className="space-y-1.5">
              {group.title && (
                <p className={`px-3 mb-1.5 text-[12px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-600 select-none ${labelClass(isCollapsed)}`}>
                  {group.title}
                </p>
              )}
              <ul className="space-y-0.5">
                {group.items.map((item, ii) => (
                  <NavItemRow
                    key={ii}
                    item={item}
                    userRole={userRole}
                    isCollapsed={isCollapsed}
                  />
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      {children}

      {/* Logout */}
      <div className="shrink-0 px-4 py-5 border-t border-gray-100 dark:border-white/5">
        <NavTooltip label="Logout" isCollapsed={isCollapsed}>
          <Button
            variant="plain"
            width="full"
            justifyContent="flex-start"
            gap={3}
            px={3}
            borderWidth={0}
            overflow="hidden"
            onClick={confirmLogout}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className={labelClass(isCollapsed)}>Logout</span>
          </Button>
        </NavTooltip>
      </div>
    </>
  );
};

export const sidebarButtonClass =
  'w-11 h-10 -my-1 shrink-0 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors duration-200';

/** Sidebar desktop. Di bawah `lg` digantikan oleh `MobileSidebar`. */
const Sidebar = () => {
  const isCollapsed = useAppStore((state) => state.isSidebarCollapsed);
  const toggleSidebar = useAppStore((state) => state.toggleSidebar);

  return (
    <div
      id="cms-sidebar"
      className={`border-r border-gray-200 h-screen fixed left-0 top-0 z-40 hidden lg:flex flex-col bg-white dark:bg-[#0a0a09] dark:border-[#1a1a18] overflow-y-auto overflow-x-hidden transition-[width] duration-300 ease-in-out motion-reduce:transition-none ${
        isCollapsed
          ? 'w-[77px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          : 'w-72 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-transparent [&:hover::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&:hover::-webkit-scrollbar-thumb]:bg-white/20'
      }`}
    >
      <SidebarContent
        isCollapsed={isCollapsed}
        headerAction={
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            aria-expanded={!isCollapsed}
            aria-controls="cms-sidebar"
            className={sidebarButtonClass}
          >
            <Menu className="w-5 h-5" />
          </button>
        }
      />
    </div>
  );
};

export default Sidebar;