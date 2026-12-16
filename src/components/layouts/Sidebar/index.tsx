import { useEffect, useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Atom, ChevronDown, LogOut } from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import { useConfirmLogout } from '@/hooks/shared/useConfirmLogout';
import { useUserRole } from '@/hooks/shared/useUserRole';
import type { Role } from '@/types/auth.types';
import { hasAccess } from '@/utils/access.utils';
import { Tooltip } from '@/components/ui/tooltip';
import { navGroups } from './menu';
import { getActiveMenuPath, getMenuPages } from './menu.utils';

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

// ─── Styles ───────────────────────────────────────────────────────────────────

// Teks dipudarkan (bukan di-unmount) agar transisinya halus dan tetap terbaca screen reader.
const labelClass = (isCollapsed: boolean) =>
  `min-w-0 overflow-hidden whitespace-nowrap transition-opacity duration-200 motion-reduce:transition-none ${
    isCollapsed ? 'opacity-0' : 'opacity-100'
  }`;

const focusClass =
  'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-digital-blue-500';

const rowClass = `w-full flex items-center gap-3 rounded-lg overflow-hidden text-sm text-left transition-colors duration-200 ${focusClass}`;

const idleClass =
  'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-100';

const currentClass =
  'bg-digital-blue-50 text-digital-blue-600 dark:bg-digital-blue-500/20 dark:text-digital-blue-300';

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
  id: string;
  items: NavChild[];
  activePath?: string;
  isOpen: boolean;
  isCollapsed: boolean;
}

// Tinggi dianimasikan lewat `grid-template-rows`, jadi mengikuti isi tanpa batas angka.
// `invisible` mengeluarkan link dari urutan Tab saat submenu tertutup.
const ChildMenu = ({ id, items, activePath, isOpen, isCollapsed }: ChildMenuProps) => (
  <div
    id={id}
    className={`grid transition-[grid-template-rows,visibility] duration-300 ease-in-out motion-reduce:transition-none ${
      isOpen ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'
    }`}
  >
    <div className="min-h-0 overflow-hidden">
      {/* Garis pandu sejajar dengan tengah ikon induknya. Saat diciutkan diganti latar tipis. */}
      <ul
        className={`my-1 space-y-0.5 border-l transition-[margin,padding] duration-300 ease-in-out motion-reduce:transition-none ${
          isCollapsed
            ? 'ml-0 pl-0 rounded-lg border-transparent bg-gray-50 dark:bg-white/5'
            : 'ml-[21px] pl-2.5 border-gray-200 dark:border-white/10'
        }`}
      >
        {items.map((child) => {
          const isCurrent = child.path === activePath;

          return (
            <NavTooltip key={child.path} label={child.label} isCollapsed={isCollapsed}>
              <li>
                <Link
                  to={child.path}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`${rowClass} py-2 ${isCollapsed ? 'px-[13px]' : 'px-2.5'} ${
                    isCurrent ? `${currentClass} font-medium` : idleClass
                  }`}
                >
                  {child.icon && <child.icon className="w-4 h-4 shrink-0" />}
                  <span className={labelClass(isCollapsed)}>{child.label}</span>
                </Link>
              </li>
            </NavTooltip>
          );
        })}
      </ul>
    </div>
  </div>
);

interface NavItemRowProps {
  item: NavItem;
  userRole: Role;
  activePath?: string;
  isCollapsed: boolean;
}

const NavItemRow = ({ item, userRole, activePath, isCollapsed }: NavItemRowProps) => {
  const { icon: Icon, label, path } = item;
  const childMenuId = useId();
  const items = (item.children ?? []).filter((child) => hasAccess(child.roles, userRole));
  const hasCurrentChild = items.some((child) => child.path === activePath);
  const [isOpen, setIsOpen] = useState(hasCurrentChild);

  // Halaman di dalam grup bisa dibuka dari tempat lain, misalnya dari pencarian menu.
  useEffect(() => {
    if (hasCurrentChild) setIsOpen(true);
  }, [hasCurrentChild]);

  if (path) {
    const isCurrent = path === activePath;

    return (
      <NavTooltip label={label} isCollapsed={isCollapsed}>
        <li>
          <Link
            to={path}
            aria-current={isCurrent ? 'page' : undefined}
            className={`${rowClass} px-3 py-2.5 font-medium ${isCurrent ? currentClass : idleClass}`}
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className={labelClass(isCollapsed)}>{label}</span>
          </Link>
        </li>
      </NavTooltip>
    );
  }

  if (!items.length) return null;

  // Latar biru hanya di satu tempat: di halaman aktif, atau di induknya saat submenu tertutup.
  const parentClass = !hasCurrentChild
    ? idleClass
    : isOpen
      ? 'text-digital-blue-600 hover:bg-gray-100 dark:text-digital-blue-300 dark:hover:bg-white/5'
      : currentClass;

  return (
    <li>
      <NavTooltip label={label} isCollapsed={isCollapsed}>
        <button
          type="button"
          onClick={() => setIsOpen((value) => !value)}
          aria-expanded={isOpen}
          aria-controls={childMenuId}
          className={`${rowClass} px-3 py-2.5 font-medium ${parentClass}`}
        >
          <Icon className="w-5 h-5 shrink-0" />
          <span className={`flex-1 ${labelClass(isCollapsed)}`}>{label}</span>
          <ChevronDown
            className={`w-4 h-4 shrink-0 transition duration-300 motion-reduce:transition-none ${
              isOpen ? 'rotate-180' : ''
            } ${isCollapsed ? 'opacity-0' : 'opacity-100'}`}
          />
        </button>
      </NavTooltip>

      <ChildMenu
        id={childMenuId}
        items={items}
        activePath={activePath}
        isOpen={isOpen}
        isCollapsed={isCollapsed}
      />
    </li>
  );
};

// ─── Sidebar ──────────────────────────────────────────────────────────────────

interface SidebarContentProps {
  isCollapsed: boolean;
  /** Tombol di samping nama aplikasi, misalnya tombol tutup di HP. */
  headerAction?: React.ReactNode;
  /** Isi tambahan di atas tombol Logout. */
  children?: React.ReactNode;
}

/**
 * Isi menu, dipakai oleh sidebar desktop dan menu geser di HP. Logo dan Logout diam di
 * tempat; hanya daftar menu yang di-scroll.
 */
export const SidebarContent = ({ isCollapsed, headerAction, children }: SidebarContentProps) => {
  const confirmLogout = useConfirmLogout();
  const userRole = useUserRole();
  const { pathname } = useLocation();
  const activePath = getActiveMenuPath(getMenuPages(navGroups, userRole), pathname);

  return (
    <>
      {/* Tingginya sama dengan header */}
      <div className="flex h-16 shrink-0 items-center gap-2 px-5">
        <Link to="/" className={`flex min-w-0 flex-1 items-center gap-3 rounded-lg ${focusClass}`}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-digital-blue-500 text-white">
            <Atom className="h-5 w-5" />
          </span>
          <span className={`text-lg font-bold text-gray-900 dark:text-white ${labelClass(isCollapsed)}`}>
            React.js CMS
          </span>
        </Link>
        {headerAction}
      </div>

      <nav
        aria-label="Main"
        className={`min-h-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden px-4 py-3 ${
          isCollapsed
            ? '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
            : '[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-transparent [&:hover::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&:hover::-webkit-scrollbar-thumb]:bg-white/20'
        }`}
      >
        {navGroups.map((group, index) => {
          const visibleItems = group.items.filter((item) => hasAccess(item.roles, userRole));
          if (!visibleItems.length) return null;

          return (
            <div key={group.title ?? index}>
              {/* Saat diciutkan, judul grup diganti garis pemisah */}
              {group.title && (
                <div className="relative mb-1 flex h-6 items-center px-3">
                  <p className={`select-none text-xs font-medium text-gray-500 ${labelClass(isCollapsed)}`}>
                    {group.title}
                  </p>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3 h-px bg-gray-200 transition-opacity duration-200 motion-reduce:transition-none dark:bg-white/10 ${
                      isCollapsed ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </div>
              )}
              <ul className="space-y-0.5">
                {visibleItems.map((item) => (
                  <NavItemRow
                    key={item.label}
                    item={item}
                    userRole={userRole}
                    activePath={activePath}
                    isCollapsed={isCollapsed}
                  />
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      {children}

      <div className="shrink-0 border-t border-gray-200 px-4 py-3 dark:border-white/10">
        <NavTooltip label="Logout" isCollapsed={isCollapsed}>
          <button
            type="button"
            onClick={confirmLogout}
            className={`${rowClass} px-3 py-2.5 font-medium ${idleClass}`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className={labelClass(isCollapsed)}>Logout</span>
          </button>
        </NavTooltip>
      </div>
    </>
  );
};

/**
 * Sidebar desktop, diciutkan dari tombol di header. Di bawah `lg` digantikan oleh
 * `MobileSidebar`.
 */
const Sidebar = () => {
  const isCollapsed = useAppStore((state) => state.isSidebarCollapsed);

  return (
    <aside
      id="cms-sidebar"
      className={`fixed left-0 top-0 z-40 hidden h-screen flex-col overflow-hidden border-r border-gray-200 bg-white transition-[width] duration-300 ease-in-out motion-reduce:transition-none dark:border-white/10 dark:bg-[#0a0a09] lg:flex ${
        isCollapsed ? 'w-[77px]' : 'w-72'
      }`}
    >
      <SidebarContent isCollapsed={isCollapsed} />
    </aside>
  );
};

export default Sidebar;
