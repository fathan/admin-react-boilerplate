import { differenceInCalendarDays, setYear } from "date-fns";

export interface AppCalendarHoliday {
  /** Tanggal libur, atau hari pertama jika `endDate` diisi. */
  date: Date;
  /** Hari terakhir untuk libur beberapa hari. */
  endDate?: Date;
  name: string;
  /** Berulang setiap tahun di tanggal yang sama. Default: `false`. */
  isYearly?: boolean;
  /** Warna teks libur. Default: merah. */
  color?: string;
}

const isHolidayOn = ({ date, endDate = date, isYearly }: AppCalendarHoliday, day: Date): boolean => {
  const extraDays = differenceInCalendarDays(endDate, date);
  // Tahun sebelumnya ikut dicek supaya libur tahunan yang melewati tahun baru tetap terbaca.
  const years = isYearly ? [day.getFullYear(), day.getFullYear() - 1] : [date.getFullYear()];

  return years.some((year) => {
    const offset = differenceInCalendarDays(day, setYear(date, year));
    return offset >= 0 && offset <= extraDays;
  });
};

export const getHolidaysOn = (holidays: AppCalendarHoliday[], day: Date): AppCalendarHoliday[] =>
  holidays.filter((holiday) => isHolidayOn(holiday, day));
