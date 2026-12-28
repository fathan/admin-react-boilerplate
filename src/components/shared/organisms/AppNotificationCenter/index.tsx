import { ReactNode } from "react";
import { Bell } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import UIPopover from "@/components/shared/molecules/UIPopover";

export interface AppNotificationItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** Keterangan waktu, mis. `"5 menit lalu"`. */
  time?: string;
  read?: boolean;
  icon?: ReactNode;
}

export interface AppNotificationCenterProps {
  items: AppNotificationItem[];
  /** Dipanggil saat sebuah notifikasi diklik. */
  onItemClick?: (id: string) => void;
  /** Jika diisi, tombol "Tandai semua dibaca" ditampilkan. */
  onMarkAllRead?: () => void;
  title?: string;
  emptyText?: string;
  className?: string;
}

/**
 * Organism: lonceng notifikasi dengan badge jumlah belum dibaca dan daftar
 * notifikasi di dalam popover.
 */
const AppNotificationCenter = ({
  items,
  onItemClick,
  onMarkAllRead,
  title = "Notifikasi",
  emptyText = "Tidak ada notifikasi",
  className = "",
}: AppNotificationCenterProps) => {
  const unread = items.filter((item) => !item.read).length;

  return (
    <div className={`relative inline-flex w-fit ${className}`}>
      <UIPopover
        title={title}
        width="80"
        placement="bottom"
        trigger={
          <BaseIconButton
            ariaLabel={unread > 0 ? `${title} (${unread} belum dibaca)` : title}
            variant="ghost"
            icon={<Bell className="w-5 h-5" />}
          />
        }
      >
        <div className="flex flex-col gap-2">
          {onMarkAllRead && unread > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="self-end text-sm text-primary-600 dark:text-primary-400 hover:underline"
            >
              Tandai semua dibaca
            </button>
          )}

          {items.length === 0 && (
            <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">{emptyText}</p>
          )}

          <ul className="flex max-h-80 flex-col overflow-y-auto">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onItemClick?.(item.id)}
                  className={`flex w-full gap-3 rounded-lg p-2 text-left hover:bg-gray-100 dark:hover:bg-white/10 ${
                    item.read ? "" : "bg-primary-50/60 dark:bg-primary-500/10"
                  }`}
                >
                  {item.icon && <span className="mt-0.5 inline-flex shrink-0">{item.icon}</span>}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className={`truncate text-sm ${item.read ? "text-gray-600 dark:text-gray-400" : "font-medium text-gray-900 dark:text-gray-100"}`}>
                      {item.title}
                    </span>
                    {item.description && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">{item.description}</span>
                    )}
                    {item.time && <span className="text-xs text-gray-400">{item.time}</span>}
                  </span>
                  {!item.read && (
                    <span aria-label="Belum dibaca" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-500" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </UIPopover>

      {unread > 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-1 -top-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white"
        >
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </div>
  );
};

export default AppNotificationCenter;
