import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";

export interface AppCalendarEvent {
  id: string;
  date: Date;
  title: string;
  /** Warna penanda event, mis. `"#3b82f6"`. */
  color?: string;
}

export interface AppCalendarProps {
  /** Tanggal terpilih, terkontrol. */
  value?: Date | null;
  /** Tanggal awal terpilih untuk mode tidak terkontrol. */
  defaultValue?: Date | null;
  onChange?: (date: Date) => void;
  events?: AppCalendarEvent[];
  /** Hari awal minggu: `0` = Minggu, `1` = Senin. Default: `1`. */
  weekStartsOn?: 0 | 1;
  /** Maksimal event yang ditampilkan per hari sebelum disingkat "+N". Default: `2`. */
  maxEventsPerDay?: number;
  className?: string;
}

const WEEKDAY_REFERENCE = new Date(2024, 0, 1); // Senin, hanya untuk label header

/**
 * Organism: kalender bulanan dengan navigasi bulan, pemilihan tanggal,
 * dan penanda event per hari. Dibangun dengan date-fns.
 */
const AppCalendar = ({
  value,
  defaultValue = null,
  onChange,
  events = [],
  weekStartsOn = 1,
  maxEventsPerDay = 2,
  className = "",
}: AppCalendarProps) => {
  const [internal, setInternal] = useState<Date | null>(defaultValue);
  const selected = value !== undefined ? value : internal;

  const [viewMonth, setViewMonth] = useState<Date>(() => startOfMonth(selected ?? new Date()));

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(viewMonth), { weekStartsOn });
    const end = endOfWeek(endOfMonth(viewMonth), { weekStartsOn });
    return eachDayOfInterval({ start, end });
  }, [viewMonth, weekStartsOn]);

  const weekdayLabels = useMemo(() => {
    const first = startOfWeek(WEEKDAY_REFERENCE, { weekStartsOn });
    return eachDayOfInterval({ start: first, end: new Date(first.getTime() + 6 * 86400000) });
  }, [weekStartsOn]);

  const handleSelect = (day: Date) => {
    if (value === undefined) setInternal(day);
    onChange?.(day);
  };

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <BaseIconButton
            ariaLabel="Bulan sebelumnya"
            variant="ghost"
            size="sm"
            icon={<ChevronLeft className="w-4 h-4" />}
            onClick={() => setViewMonth((m) => addMonths(m, -1))}
          />
          <BaseIconButton
            ariaLabel="Bulan berikutnya"
            variant="ghost"
            size="sm"
            icon={<ChevronRight className="w-4 h-4" />}
            onClick={() => setViewMonth((m) => addMonths(m, 1))}
          />
        </div>
        <h3 className="font-semibold text-gray-900">{format(viewMonth, "MMMM yyyy")}</h3>
        <button
          type="button"
          onClick={() => setViewMonth(startOfMonth(new Date()))}
          className="text-sm text-blue-600 hover:underline"
        >
          Hari ini
        </button>
      </div>

      <div role="grid" aria-label={format(viewMonth, "MMMM yyyy")} className="grid grid-cols-7 gap-1">
        {weekdayLabels.map((day) => (
          <div key={day.toISOString()} role="columnheader" className="py-1 text-center text-xs font-medium text-gray-500">
            {format(day, "EEE")}
          </div>
        ))}

        {days.map((day) => {
          const inMonth = isSameMonth(day, viewMonth);
          const isSelected = selected ? isSameDay(day, selected) : false;
          const dayEvents = events.filter((event) => isSameDay(event.date, day));
          const shown = dayEvents.slice(0, maxEventsPerDay);
          const hidden = dayEvents.length - shown.length;

          return (
            <button
              key={day.toISOString()}
              type="button"
              aria-label={format(day, "PPP")}
              aria-pressed={isSelected}
              onClick={() => handleSelect(day)}
              className={`flex flex-col items-stretch gap-0.5 min-h-[72px] rounded-md p-1 text-left text-sm transition-colors ${
                isSelected ? "bg-blue-600 text-white" : "hover:bg-gray-100"
              } ${inMonth ? "" : "opacity-40"}`}
            >
              <span
                className={`self-end inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                  isToday(day) && !isSelected ? "ring-1 ring-blue-500 font-semibold" : ""
                }`}
              >
                {format(day, "d")}
              </span>
              {shown.map((event) => (
                <span
                  key={event.id}
                  title={event.title}
                  className="truncate rounded px-1 text-[11px] text-white"
                  style={{ backgroundColor: event.color ?? "#3b82f6" }}
                >
                  {event.title}
                </span>
              ))}
              {hidden > 0 && <span className="text-[11px] opacity-70">+{hidden} lainnya</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AppCalendar;
