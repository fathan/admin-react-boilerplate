import { ReactNode } from "react";
import { Menu } from "lucide-react";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import UIMenu, { UIMenuEntry } from "@/components/shared/molecules/UIMenu";

export interface AppNavbarUser {
  name: string;
  email?: string;
  src?: string;
}

export interface AppNavbarProps {
  /** Judul halaman di sisi kiri. */
  title?: ReactNode;
  /** Jika diisi, tombol hamburger ditampilkan (mis. untuk membuka/menciutkan sidebar). */
  onMenuClick?: () => void;
  /** Slot pencarian, mis. `UISearchField`. */
  search?: ReactNode;
  /** Aksi tambahan di sisi kanan, mis. tombol notifikasi. */
  actions?: ReactNode;
  /** User yang login. Jika diisi, avatar dan menu akun ditampilkan. */
  user?: AppNavbarUser;
  /** Item menu akun, mis. Profil dan Keluar. */
  userMenuItems?: UIMenuEntry[];
  onUserMenuSelect?: (value: string) => void;
  className?: string;
}

/**
 * Organism: header atas layout admin. Berisi judul, pencarian, aksi,
 * dan menu akun user.
 */
const AppNavbar = ({
  title,
  onMenuClick,
  search,
  actions,
  user,
  userMenuItems = [],
  onUserMenuSelect,
  className = "",
}: AppNavbarProps) => {
  return (
    <header
      className={`flex items-center gap-4 h-16 px-4 bg-white dark:bg-dark-surface border-b border-gray-200 dark:border-white/10 ${className}`}
    >
      {onMenuClick && (
        <BaseIconButton
          ariaLabel="Buka menu"
          variant="ghost"
          icon={<Menu className="w-5 h-5" />}
          onClick={onMenuClick}
        />
      )}

      {title && <div className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">{title}</div>}

      {search && <div className="flex-1 max-w-md mx-auto w-full">{search}</div>}
      {!search && <div className="flex-1" />}

      <div className="flex items-center gap-2">
        {actions}

        {user && (
          <UIMenu
            placement="bottom-end"
            onSelect={onUserMenuSelect}
            items={userMenuItems}
            trigger={
              <button
                type="button"
                aria-label={`Menu akun ${user.name}`}
                className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                <BaseAvatar name={user.name} src={user.src} size="sm" />
                <span className="hidden sm:flex flex-col items-start leading-tight">
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{user.name}</span>
                  {user.email && <span className="text-xs text-gray-500 dark:text-gray-400">{user.email}</span>}
                </span>
              </button>
            }
          />
        )}
      </div>
    </header>
  );
};

export default AppNavbar;
