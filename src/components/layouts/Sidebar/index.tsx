import { useEffect, useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Atom, ChevronDown, FileText, Folder, LogOut } from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import { useConfirmLogout } from '@/hooks/shared/useConfirmLogout';
import { usePermissions } from '@/hooks/shared/usePermissions';
import type { Permission } from '@/config/permissions';
import type { Role } from '@/types/auth.types';
import { Tooltip } from '@/components/ui/tooltip';
import { navGroups } from './menu';
import { getActiveMenuPath, getMenuPages, getVisibleItems, hasActivePage } from './menu.utils';

// ─── Types ───────────────────────────────────────────────────────────────────

/** Isi `path` untuk halaman, atau `children` untuk submenu. Submenu boleh bertingkat. */
export interface NavChild {
  label: string;
  path?: string;
  icon?: React.ElementType;
  /** Izin untuk melihat menu dan membuka halamannya. */
  permission?: Permission;
  /** Batasi menurut role. Untuk halaman yang tidak punya izin sendiri. */
  roles?: Role[];
  children?: NavChild[];
  /**
   * Tidak tampil di sidebar dan pencarian, tetapi izinnya tetap berlaku untuk halamannya. Untuk halaman yang dibuka
   * dari tempat lain, mis. dari tab. `path`-nya boleh berisi parameter: `/projects/detail/:id/tasks`.
   */
  isHidden?: boolean;
}

/** Menu utama, selalu punya ikon. */
export interface NavItem extends NavChild {
  icon: React.ElementType;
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
  'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sidebar-focus';

const rowClass = `w-full flex items-center rounded-lg overflow-hidden text-left transition-colors duration-200 ${focusClass}`;

const idleClass =
  'text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-text-hover';

const currentClass =
  'bg-sidebar-current text-sidebar-current-text';

// ─── Sub-components ───────────────────────────────────────────────────────────

interface NavTooltipProps {
  label: string;
  isCollapsed: boolean;
  children: React.ReactNode;
}

// Memakai `open={false}`, bukan `disabled`: `disabled` melepas wrapper-nya sehingga
// children di-mount ulang dan transisi teks terputus.
const NavTooltip = ({ label, isCollapsed, children }: NavTooltipProps) => {
  const isRtl = useAppStore((state) => state.direction === 'rtl');

  return (
    <Tooltip
      content={label}
      open={isCollapsed ? undefined : false}
      openDelay={150}
      closeDelay={0}
      positioning={{ placement: isRtl ? 'left' : 'right' }}
    >
      {children}
    </Tooltip>
  );
};

interface NavRowProps {
  item: NavChild;
  activePath?: string;
  isCollapsed: boolean;
  /** 0 untuk menu utama, bertambah satu di setiap submenu. */
  depth?: number;
}

// Garis pandu tingkat pertama dan kedua sejajar dengan tengah ikon induknya. Tingkat
// berikutnya lebih rapat supaya label tetap muat.
const guideClass = ['ml-[21px] pl-2.5', 'ml-[17px] pl-1.5', 'ml-2.5 pl-1.5'];

/** Satu baris menu: link ke halaman, atau tombol pembuka submenu beserta isinya. */
const NavRow = ({ item, activePath, isCollapsed, depth = 0 }: NavRowProps) => {
  const { label, path, children = [] } = item;
  const childMenuId = useId();
  const hasCurrentChild = hasActivePage(children, activePath);
  const [isOpen, setIsOpen] = useState(hasCurrentChild);
  // Isi submenu baru dirender saat pertama kali dibuka, lalu dipertahankan untuk animasi tutup.
  const [isMounted, setIsMounted] = useState(hasCurrentChild);

  if (isOpen && !isMounted) setIsMounted(true);

  // Halaman di dalam grup bisa dibuka dari tempat lain, misalnya dari pencarian menu.
  useEffect(() => {
    if (hasCurrentChild) setIsOpen(true);
  }, [hasCurrentChild]);

  // Menu tanpa ikon tetap butuh penanda saat sidebar diciutkan, karena teksnya hilang.
  const Icon = item.icon ?? (isCollapsed ? (path ? FileText : Folder) : undefined);
  const icon = Icon && <Icon className={`shrink-0 ${depth ? 'w-4 h-4' : 'w-5 h-5'}`} />;
  const sizeClass = depth ? `gap-2 py-1.5 text-[13px] leading-5 ${isCollapsed ? 'px-[13px]' : 'px-2.5'}` : 'gap-3 px-3 py-2 text-sm font-medium';

  if (path) {
    const isCurrent = path === activePath;

    return (
      <NavTooltip label={label} isCollapsed={isCollapsed}>
        <li>
          <Link
            to={path}
            aria-current={isCurrent ? 'page' : undefined}
            className={`${rowClass} ${sizeClass} ${isCurrent ? `${currentClass} font-medium` : idleClass}`}
          >
            {icon}
            <span className={labelClass(isCollapsed)}>{label}</span>
          </Link>
        </li>
      </NavTooltip>
    );
  }

  // Latar berwarna hanya di satu tempat: di halaman aktif, atau di induknya saat submenu tertutup.
  const parentClass = !hasCurrentChild
    ? idleClass
    : isOpen
      ? 'text-sidebar-current-text hover:bg-sidebar-hover'
      : currentClass;

  return (
    <li>
      <NavTooltip label={label} isCollapsed={isCollapsed}>
        <button
          type="button"
          onClick={() => setIsOpen((value) => !value)}
          aria-expanded={isOpen}
          aria-controls={childMenuId}
          className={`${rowClass} ${sizeClass} ${parentClass}`}
        >
          {icon}
          <span className={`flex-1 ${labelClass(isCollapsed)}`}>{label}</span>
          <ChevronDown
            className={`w-4 h-4 shrink-0 transition duration-300 motion-reduce:transition-none ${
              isOpen ? 'rotate-180' : ''
            } ${isCollapsed ? 'opacity-0' : 'opacity-100'}`}
          />
        </button>
      </NavTooltip>

      {/* Tinggi dianimasikan lewat `grid-template-rows`, jadi mengikuti isi tanpa batas angka.
          `invisible` mengeluarkan link dari urutan Tab saat submenu tertutup. Saat terbuka
          nilainya `inherit`, bukan `visible`, supaya submenu di dalam induk yang tertutup
          ikut tersembunyi. */}
      <div
        id={childMenuId}
        className={`grid transition-[grid-template-rows,visibility] duration-300 ease-in-out motion-reduce:transition-none ${
          isOpen ? '[visibility:inherit] grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          {/* Saat diciutkan, garis pandu diganti latar tipis. */}
          <ul
            className={`my-1 space-y-0.5 border-l transition-[margin,padding] duration-300 ease-in-out motion-reduce:transition-none ${
              isCollapsed
                ? 'ml-0 pl-0 rounded-lg border-transparent bg-sidebar-hover'
                : `${guideClass[Math.min(depth, guideClass.length - 1)]} border-sidebar-border`
            }`}
          >
            {isMounted &&
              children.map((child) => (
                <NavRow
                  key={child.path ?? child.label}
                  item={child}
                  activePath={activePath}
                  isCollapsed={isCollapsed}
                  depth={depth + 1}
                />
              ))}
          </ul>
        </div>
      </div>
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
  const access = usePermissions();
  const { pathname } = useLocation();
  const activePath = getActiveMenuPath(getMenuPages(navGroups, access), pathname);

  return (
    <>
      {/* Tingginya sama dengan header */}
      <div className="flex h-16 shrink-0 items-center gap-2 px-4">
        <Link to="/" className={`flex min-w-0 flex-1 items-center gap-3 rounded-lg ${focusClass}`}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-logo text-white">
            <Atom className="h-5 w-5" />
          </span>
          <span className={`text-base font-bold text-sidebar-title ${labelClass(isCollapsed)}`}>
            React.js CMS
          </span>
        </Link>
        {headerAction}
      </div>

      <nav
        aria-label="Main"
        className={`min-h-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden px-3 py-3 ${
          isCollapsed
            ? '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
            : '[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-transparent [&:hover::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&:hover::-webkit-scrollbar-thumb]:bg-white/20'
        }`}
      >
        {navGroups.map((group, index) => {
          const visibleItems = getVisibleItems(group.items, access);
          if (!visibleItems.length) return null;

          return (
            <div key={group.title ?? index}>
              {/* Saat diciutkan, judul grup diganti garis pemisah */}
              {group.title && (
                <div className="relative mb-1 flex h-6 items-center px-3">
                  <p className={`select-none text-xs font-medium text-sidebar-muted ${labelClass(isCollapsed)}`}>
                    {group.title}
                  </p>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3 h-px bg-sidebar-border transition-opacity duration-200 motion-reduce:transition-none ${
                      isCollapsed ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </div>
              )}
              <ul className="space-y-0.5">
                {visibleItems.map((item) => (
                  <NavRow
                    key={item.label}
                    item={item}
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

      <div className="shrink-0 border-t border-sidebar-border px-3 py-2">
        <NavTooltip label="Logout" isCollapsed={isCollapsed}>
          <button
            type="button"
            onClick={confirmLogout}
            className={`${rowClass} gap-3 px-3 py-2 text-sm font-medium ${idleClass}`}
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
      className={`fixed left-0 top-0 z-40 hidden h-screen flex-col overflow-hidden border-r border-sidebar-border bg-sidebar transition-[width] duration-300 ease-in-out motion-reduce:transition-none lg:flex ${
        isCollapsed ? 'w-[69px]' : 'w-64'
      }`}
    >
      <SidebarContent isCollapsed={isCollapsed} />
    </aside>
  );
};

export default Sidebar;
