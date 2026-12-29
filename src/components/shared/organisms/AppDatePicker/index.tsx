import { useMemo, useState, type FocusEvent } from "react";
import { Controller } from "react-hook-form";
import {
  DatePicker,
  IconButton,
  useDatePicker,
  type DateValue,
  type DatePickerValueChangeDetails,
} from "@chakra-ui/react";
import { CalendarDays, X } from "lucide-react";

import UIFormField from "@/components/shared/molecules/UIFormField";

import { DatePickerPanel } from "./DatePickerPanel";
import type { AppDatePickerProps, AppDateValue } from "./types";
import {
  emptyValue,
  fromDateValues,
  toDateValue,
  toDateValues,
  toJsDate,
  toStartOfMonth,
} from "./utils";

export type {
  AppDateInput,
  AppDatePickerProps,
  AppDatePreset,
  AppDateSelectionMode,
  AppDateValue,
  AppDateView,
} from "./types";

/** Format "Desember 2026" untuk tipe bulan-tahun */
const formatMonthYear = (date: Date, locale: string) =>
  new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(date);

// ─── Core (tanpa react-hook-form) ────────────────────────────────────

const DatePickerCore = ({
  name,
  label,
  helperText,
  error,
  isRequired,
  placeholder = "Pilih tanggal",
  selectionMode = "single",
  maxSelectedDates,
  min,
  max,
  isDateUnavailable,
  locale = "id-ID",
  startOfWeek,
  numOfMonths = 1,
  showWeekNumbers,
  fixedWeeks,
  outsideDaySelectable,
  closeOnSelect,
  minView,
  maxView,
  pickerType = "date",
  monthYearSelect = false,
  presets,
  isDisabled = false,
  isReadOnly = false,
  isClearable = true,
  value,
  defaultValue,
  onChange,
  onBlur,
  className = "w-full",
}: AppDatePickerProps) => {
  const [internal, setInternal] = useState<AppDateValue>(
    defaultValue !== undefined ? fromDateValues(toDateValues(defaultValue), selectionMode) : emptyValue(selectionMode),
  );
  const current = value !== undefined ? value : internal;

  // Nilai yang diterima komponen dikonversi ke format Chakra
  const dateValues = useMemo(() => toDateValues(current), [current]);

  const isMonthYear = pickerType === "monthYear";

  const handleValueChange = (details: DatePickerValueChangeDetails) => {
    const picked = fromDateValues(details.value, selectionMode);
    const next = isMonthYear && picked instanceof Date ? toStartOfMonth(picked) : picked;
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const isUnavailable = isDateUnavailable
    ? (date: DateValue) => isDateUnavailable(toJsDate(date))
    : undefined;

  // Store Ark dipakai langsung agar bisa mengosongkan nilai lewat API (lihat clearValue)
  const api = useDatePicker({
    name,
    value: dateValues,
    onValueChange: handleValueChange,
    onOpenChange: (details) => {
      if (!details.open) onBlur?.();
    },
    selectionMode,
    maxSelectedDates,
    min: min !== undefined ? toDateValue(min) : undefined,
    max: max !== undefined ? toDateValue(max) : undefined,
    isDateUnavailable: isUnavailable,
    locale,
    startOfWeek,
    numOfMonths,
    showWeekNumbers,
    fixedWeeks,
    outsideDaySelectable,
    closeOnSelect: closeOnSelect ?? selectionMode === "single",
    // Tipe bulan-tahun: kalender langsung di tampilan bulan, tanpa tampilan hari
    minView: isMonthYear ? "month" : minView,
    maxView: isMonthYear ? "year" : maxView,
    defaultView: isMonthYear ? "month" : undefined,
    format: isMonthYear ? (date) => formatMonthYear(toJsDate(date), locale) : undefined,
    disabled: isDisabled,
    readOnly: isReadOnly,
    required: isRequired,
    invalid: !!error,
    positioning: { placement: "bottom-start", gutter: 4 },
  });

  // Tombol hapus hanya muncul ketika ada tanggal yang terisi
  const hasValue = dateValues.length > 0;

  /**
   * Bagian tampilan nilai, berbeda per mode:
   * - single: satu input yang bisa diketik
   * - range: dua input (mulai dan selesai)
   * - multiple: teks daftar tanggal yang dibuka lewat tombol trigger
   */
  const renderField = () => {
    if (selectionMode === "range") {
      return (
        <>
          <DatePicker.Input index={0} flex="1 1 0" aria-label="Tanggal mulai" placeholder={placeholder} />
          <span aria-hidden="true">–</span>
          {/* Lebih lebar, karena tombolnya ada di atas input ini */}
          <DatePicker.Input index={1} flex="1.5 1 0" aria-label="Tanggal selesai" placeholder={placeholder} />
        </>
      );
    }
    if (selectionMode === "multiple") {
      return (
        <DatePicker.Trigger
          aria-label="Buka kalender"
          w="full"
          minH="10"
          borderWidth="1px"
          borderColor={error ? "border.error" : "border"}
          borderRadius="l2"
          textStyle="sm"
          px={3}
          justifyContent="space-between"
          fontWeight="normal"
          textAlign="start"
        >
          <DatePicker.ValueText placeholder={placeholder} color={hasValue ? "fg" : undefined} truncate />
          {/* Tempatnya dipakai tombol hapus saat ada tanggal yang terisi */}
          {!(isClearable && hasValue) && <CalendarDays size={16} />}
        </DatePicker.Trigger>
      );
    }
    return (
      <DatePicker.Input
        aria-label={label ?? placeholder}
        placeholder={placeholder}
        // Tipe bulan-tahun hanya bisa dipilih dari kalender, tidak diketik
        readOnly={isMonthYear}
      />
    );
  };

  // Field dianggap ditinggalkan saat fokus keluar dari input dan tombolnya, selama kalender tertutup.
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!api.open && !event.currentTarget.contains(event.relatedTarget)) onBlur?.();
  };

  const clearValue = () => api.clearValue();

  return (
    <UIFormField label={label} error={error} helperText={helperText} isRequired={isRequired} className={className}>
      <DatePicker.RootProvider value={api} w="full">
        <DatePicker.Control onBlur={handleBlur}>
          {renderField()}
          <DatePicker.IndicatorGroup>
            {isClearable && hasValue && (
              <IconButton
                type="button"
                variant="ghost"
                size="xs"
                aria-label="Hapus tanggal"
                onClick={clearValue}
                disabled={isDisabled || isReadOnly}
              >
                <X size={14} />
              </IconButton>
            )}
            {selectionMode !== "multiple" && (
              <DatePicker.Trigger aria-label="Buka kalender">
                <CalendarDays size={16} />
              </DatePicker.Trigger>
            )}
          </DatePicker.IndicatorGroup>
        </DatePicker.Control>

        <DatePickerPanel
          presets={presets}
          monthYearSelect={monthYearSelect}
          showDayView={!isMonthYear}
        />
      </DatePicker.RootProvider>
    </UIFormField>
  );
};

// ─── Public component (opsional react-hook-form) ─────────────────────

/**
 * Date picker berbasis DatePicker Chakra: satu tanggal, banyak tanggal, atau rentang,
 * dengan min/max, tanggal tidak tersedia, preset, dan dropdown bulan/tahun.
 * Nilai dikembalikan sebagai `Date` (atau `Date[]` untuk multiple/range).
 * Bisa dipakai tanpa form atau dengan `control` react-hook-form.
 */
export function AppDatePicker(props: AppDatePickerProps) {
  const { control, name, selectionMode = "single", ...rest } = props;

  if (control && name) {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <DatePickerCore
            {...rest}
            name={name}
            selectionMode={selectionMode}
            value={field.value ?? emptyValue(selectionMode)}
            onChange={(next) => {
              field.onChange(next);
              rest.onChange?.(next);
            }}
            onBlur={field.onBlur}
            error={fieldState.error?.message ?? rest.error}
          />
        )}
      />
    );
  }

  return <DatePickerCore {...rest} name={name} selectionMode={selectionMode} />;
}

export default AppDatePicker;
