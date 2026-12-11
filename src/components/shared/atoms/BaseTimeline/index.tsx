import { ReactNode } from "react";

export type BaseTimelineStatus = "default" | "info" | "success" | "warning" | "error";

export interface BaseTimelineItem {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Keterangan waktu, mis. `"12 Jan 2026, 10:30"`. */
  time?: string;
  status?: BaseTimelineStatus;
  /** Ikon kustom di dalam penanda. Jika kosong, titik berwarna dipakai. */
  icon?: ReactNode;
}

export interface BaseTimelineProps {
  items: BaseTimelineItem[];
  className?: string;
}

const markerClass: Record<BaseTimelineStatus, string> = {
  default: "bg-gray-400",
  info: "bg-blue-500",
  success: "bg-green-500",
  warning: "bg-yellow-500",
  error: "bg-red-500",
};

/**
 * Atom riwayat/aktivitas vertikal, mis. status pesanan atau log perubahan.
 */
const BaseTimeline = ({ items, className = "" }: BaseTimelineProps) => {
  return (
    <ol className={`flex flex-col ${className}`}>
      {items.map((item, index) => {
        const status = item.status ?? "default";
        const isLast = index === items.length - 1;

        return (
          <li key={item.id ?? index} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast && (
              <span
                aria-hidden="true"
                className="absolute left-[11px] top-6 bottom-0 w-px bg-gray-200"
              />
            )}
            <span
              className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white text-xs ${markerClass[status]}`}
            >
              {item.icon ?? null}
            </span>
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="font-medium text-gray-900">{item.title}</div>
              {item.description && (
                <div className="text-sm text-gray-600">{item.description}</div>
              )}
              {item.time && <div className="text-xs text-gray-400">{item.time}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default BaseTimeline;
