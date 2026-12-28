import { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";

export interface AppSidebarItem {
  label: string;
  /** Path tujuan, mis. `"/cms/dashboard"`. */
  to: string;
  icon?: ReactNode;
  /** Lencana di kanan label, mis. jumlah notifikasi. */
  badge?: ReactNode;
  /** Samakan path persis (tidak cocok untuk sub-path). Default: `false`. */
  end?: boolean;
}

export interface AppSidebarSection {
  title?: string;
  items: AppSidebarItem[];
}

export interface AppSidebarProps {
  sections: AppSidebarSection[];
  /** Bagian atas sidebar, mis. logo. */
  header?: ReactNode;
  /** Bagian bawah sidebar, mis. info akun. */
  footer?: ReactNode;
  /** Mode tersempit (hanya ikon). Terkontrol. */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  className?: string;
}

/**
 * Organism: sidebar navigasi admin. Menandai item aktif lewat react-router
 * dan bisa diciutkan menjadi hanya ikon. Wajib berada di dalam `Router`.
 */
const AppSidebar = ({
  sections,
  header,
  footer,
  collapsed = false,
  onCollapsedChange,
  className = "",
}: AppSidebarProps) => {
  return (
    <aside
      aria-label="Sidebar"
      className={`flex flex-col h-full bg-white dark:bg-dark-surface border-r border-gray-200 dark:border-white/10 transition-[width] duration-200 ${
        collapsed ? "w-16" : "w-64"
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2 px-3 h-16 border-b border-gray-200 dark:border-white/10">
        <div className="min-w-0 overflow-hidden">{!collapsed && header}</div>
        {onCollapsedChange && (
          <BaseIconButton
            ariaLabel={collapsed ? "Buka sidebar" : "Tutup sidebar"}
            variant="ghost"
            size="sm"
            icon={collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            onClick={() => onCollapsedChange(!collapsed)}
          />
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3 flex flex-col gap-4">
        {sections.map((section, sectionIndex) => (
          <div key={section.title ?? sectionIndex} className="flex flex-col gap-1">
            {section.title && !collapsed && (
              <p className="px-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                {section.title}
              </p>
            )}
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                aria-label={collapsed ? item.label : undefined}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-primary-50 dark:bg-primary-500/15 text-primary-700 dark:text-primary-400 font-medium"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10"
                  } ${collapsed ? "justify-center" : ""}`
                }
              >
                {item.icon && <span className="shrink-0 inline-flex">{item.icon}</span>}
                {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                {!collapsed && item.badge}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {footer && !collapsed && (
        <div className="border-t border-gray-200 dark:border-white/10 p-3">{footer}</div>
      )}
    </aside>
  );
};

export default AppSidebar;
