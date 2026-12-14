import type { ReactNode } from "react";
import type { Control } from "react-hook-form";

/** Mode pemilihan: satu tanggal, banyak tanggal, atau rentang */
export type AppDateSelectionMode = "single" | "multiple" | "range";

/** Tanggal yang diterima dan dikembalikan komponen. Bisa juga string "yyyy-MM-dd". */
export type AppDateInput = Date | string;

/**
 * Nilai yang dikembalikan komponen:
 * - `single`: `Date | null`
 * - `multiple` dan `range`: `Date[]` (range berisi 0-2 tanggal)
 */
export type AppDateValue = Date | Date[] | null;

export type AppDateView = "day" | "month" | "year";

/** `date`: pilih tanggal. `monthYear`: pilih bulan dan tahun saja */
export type AppDatePickerType = "date" | "monthYear";

export type AppDatePreset = {
  label: string;
  /** Tanggal yang dipilih saat preset ditekan */
  value: AppDateInput[];
};

export type AppDatePickerProps = {
  name?: string;
  label?: string;
  helperText?: ReactNode;
  error?: string;
  isRequired?: boolean;
  placeholder?: string;

  /** Mode pemilihan. Default: "single" */
  selectionMode?: AppDateSelectionMode;
  /** Batas jumlah tanggal untuk mode `multiple` */
  maxSelectedDates?: number;

  /** Tanggal paling awal yang bisa dipilih */
  min?: AppDateInput;
  /** Tanggal paling akhir yang bisa dipilih */
  max?: AppDateInput;
  /** Menandai tanggal yang tidak bisa dipilih (mis. hari libur) */
  isDateUnavailable?: (date: Date) => boolean;

  /** Locale untuk format dan nama bulan/hari. Default: "id-ID" */
  locale?: string;
  /** Hari pertama minggu, 0 = Minggu. Default mengikuti locale */
  startOfWeek?: number;
  /** Jumlah bulan yang ditampilkan sekaligus. Default: 1 */
  numOfMonths?: number;
  showWeekNumbers?: boolean;
  fixedWeeks?: boolean;
  outsideDaySelectable?: boolean;
  /** Tutup kalender setelah memilih. Default: true untuk `single` */
  closeOnSelect?: boolean;
  /** Tingkat tampilan terendah/tertinggi (hari, bulan, tahun) */
  minView?: AppDateView;
  maxView?: AppDateView;
  /**
   * `date` (default): pilih tanggal.
   * `monthYear`: pilih bulan dan tahun saja. Nilai yang dikembalikan berupa tanggal 1 pada bulan tersebut.
   * Hanya untuk mode `single`.
   */
  pickerType?: AppDatePickerType;
  /** Tampilkan dropdown bulan dan tahun di header */
  monthYearSelect?: boolean;
  /** Tombol preset di dalam kalender, mis. "Hari ini", "7 hari terakhir" */
  presets?: AppDatePreset[];

  isDisabled?: boolean;
  isReadOnly?: boolean;
  /** Tampilkan tombol hapus tanggal. Default: true */
  isClearable?: boolean;

  /** Mode terkontrol */
  value?: AppDateValue | AppDateInput | AppDateInput[];
  /** Nilai awal untuk mode tidak terkontrol */
  defaultValue?: AppDateValue | AppDateInput | AppDateInput[];
  onChange?: (value: AppDateValue) => void;
  onBlur?: () => void;

  /** Hubungkan dengan react-hook-form */
  control?: Control<any>;

  /** Class wrapper field. Default `w-full`. */
  className?: string;
};
