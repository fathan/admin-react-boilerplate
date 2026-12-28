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
  type Locale,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import { getHolidaysOn, type AppCalendarHoliday } from "./utils";

export type { AppCalendarHoliday } from "./utils";

export interface AppCalendarEvent {
  id: string;
  date: Date;
  title: string;
  /** Warna penanda event, mis. `"#3b82f6"`. Default: warna tema. */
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
  /** Hari libur nasional, cuti bersama, atau libur perusahaan. */
  holidays?: AppCalendarHoliday[];
  /** Hari libur mingguan: `0` = Minggu sampai `6` = Sabtu. Tanggalnya berwarna merah. Default: `[]`. */
  weekendDays?: number[];
  /** Tanggal `holidays` dan `weekendDays` tidak bisa dipilih. Default: `false`. */
  disableHolidays?: boolean;
  /** Tampilkan daftar libur bulan ini di bawah kalender. Default: `true`. */
  showHolidayList?: boolean;
  /** Bahasa tanggal dari `date-fns/locale`, mis. `id`. Default: Inggris. */
  locale?: Locale;
  className?: string;
}

const HOLIDAY_CLASS = "text-red-600 dark:text-red-400";
const WEEKDAY_REFERENCE = new Date(2024, 0, 1); // Senin, hanya untuk label header

/**
 * Organism: kalender bulanan dengan navigasi bulan, pemilihan tanggal,
 * penanda event per hari, dan hari libur. Dibangun dengan date-fns.
 */
const AppCalendar = ({
  value,
  defaultValue = null,
  onChange,
  events = [],
  weekStartsOn = 1,
  maxEventsPerDay = 2,
  holidays = [],
  weekendDays = [],
  disableHolidays = false,
  showHolidayList = true,
  locale,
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

  const monthLabel = format(viewMonth, "MMMM yyyy", { locale });

  const monthHolidays = holidays.flatMap((holiday) => {
    const holidayDays = days.filter((day) => isSameMonth(day, viewMonth) && getHolidaysOn([holiday], day).length > 0);
    const [first] = holidayDays;
    const last = holidayDays[holidayDays.length - 1];
    if (!first || !last) return [];

    const range = `${isSameDay(first, last) ? "" : `${format(first, "d")}–`}${format(last, "d MMMM", { locale })}`;
    return [{ ...holiday, first, range }];
  });
  monthHolidays.sort((a, b) => a.first.getTime() - b.first.getTime());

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
        <h3 className="font-semibold text-gray-900 dark:text-gray-100">{monthLabel}</h3>
        <button
          type="button"
          onClick={() => setViewMonth(startOfMonth(new Date()))}
          className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
        >
          Hari ini
        </button>
      </div>

      <div role="grid" aria-label={monthLabel} className="grid grid-cols-7 gap-1">
        {weekdayLabels.map((day) => (
          <div key={day.toISOString()} role="columnheader" className="py-1 text-center text-xs font-medium text-gray-500 dark:text-gray-400">
            {format(day, "EEE", { locale })}
          </div>
        ))}

        {days.map((day) => {
          const inMonth = isSameMonth(day, viewMonth);
          const isSelected = selected ? isSameDay(day, selected) : false;
          const dayEvents = events.filter((event) => isSameDay(event.date, day));
          const shown = dayEvents.slice(0, maxEventsPerDay);
          const hidden = dayEvents.length - shown.length;
          const dayHolidays = getHolidaysOn(holidays, day);
          const isDayOff = dayHolidays.length > 0 || weekendDays.includes(day.getDay());
          const isDisabled = disableHolidays && isDayOff;
          const dayLabel = [
            format(day, "PPP", { locale }),
            ...(dayHolidays.length > 0 ? [`libur: ${dayHolidays.map((holiday) => holiday.name).join(", ")}`] : []),
          ].join(", ");

          return (
            <button
              key={day.toISOString()}
              type="button"
              aria-label={dayLabel}
              aria-pressed={isSelected}
              disabled={isDisabled}
              onClick={() => handleSelect(day)}
              className={`flex flex-col items-stretch gap-0.5 min-h-[72px] rounded-md p-1 text-left text-sm transition-colors ${
                isSelected ? "bg-primary-600 text-white" : isDisabled ? "bg-gray-50 dark:bg-white/5" : "hover:bg-gray-100 dark:hover:bg-white/10"
              } ${isDisabled ? "cursor-not-allowed" : ""} ${inMonth ? "" : "opacity-40"}`}
            >
              <span
                className={`self-end inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                  isToday(day) && !isSelected ? "ring-1 ring-primary-500 font-semibold" : ""
                } ${isDayOff && !isSelected ? HOLIDAY_CLASS : ""}`}
                style={isSelected ? undefined : { color: dayHolidays[0]?.color }}
              >
                {format(day, "d")}
              </span>
              {dayHolidays.map((holiday) => (
                <span
                  key={holiday.name}
                  title={holiday.name}
                  className={`truncate px-1 text-[11px] ${isSelected ? "" : HOLIDAY_CLASS}`}
                  style={isSelected ? undefined : { color: holiday.color }}
                >
                  {holiday.name}
                </span>
              ))}
              {shown.map((event) => (
                <span
                  key={event.id}
                  title={event.title}
                  className="truncate rounded px-1 text-[11px] text-white"
                  style={{ backgroundColor: event.color ?? "var(--chakra-colors-primary-500)" }}
                >
                  {event.title}
                </span>
              ))}
              {hidden > 0 && <span className="text-[11px] opacity-70">+{hidden} lainnya</span>}
            </button>
          );
        })}
      </div>

      {showHolidayList && monthHolidays.length > 0 && (
        <ul aria-label="Hari libur" className="flex flex-col gap-1 text-sm">
          {monthHolidays.map(({ name, range, color }) => (
            <li key={`${range}-${name}`} className="flex gap-3">
              <span className={`w-32 shrink-0 ${HOLIDAY_CLASS}`} style={{ color }}>
                {range}
              </span>
              <span>{name}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AppCalendar;
