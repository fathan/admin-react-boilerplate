import { DatePicker, Portal, Stack } from "@chakra-ui/react";

import type { AppDatePreset } from "./types";
import { toDateValues } from "./utils";

type DatePickerPanelProps = {
  presets?: AppDatePreset[];
  monthYearSelect?: boolean;
  /** Pada tipe bulan-tahun, tampilan hari tidak dipakai */
  showDayView?: boolean;
};

/** Header dengan dropdown bulan dan tahun, selain tombol sebelumnya/berikutnya */
const SelectHeader = () => (
  <DatePicker.ViewControl>
    <DatePicker.PrevTrigger aria-label="Bulan sebelumnya" />
    <DatePicker.MonthSelect aria-label="Pilih bulan" />
    <DatePicker.YearSelect aria-label="Pilih tahun" />
    <DatePicker.NextTrigger aria-label="Bulan berikutnya" />
  </DatePicker.ViewControl>
);

/**
 * Isi kalender yang muncul di bawah input: preset, tampilan hari, bulan, dan tahun.
 * Dirender lewat Portal agar tidak terpotong `overflow` dari parent.
 */
export const DatePickerPanel = ({
  presets,
  monthYearSelect = false,
  showDayView = true,
}: DatePickerPanelProps) => {
  const renderHeader = () => (monthYearSelect ? <SelectHeader /> : <DatePicker.Header />);

  return (
    <Portal>
      <DatePicker.Positioner>
        <DatePicker.Content>
          {presets && presets.length > 0 && (
            <Stack gap={1} mb={2}>
              {presets.map((preset) => (
                <DatePicker.PresetTrigger key={preset.label} value={toDateValues(preset.value)}>
                  {preset.label}
                </DatePicker.PresetTrigger>
              ))}
            </Stack>
          )}

          {showDayView && (
            <DatePicker.View view="day">
              {renderHeader()}
              <DatePicker.DayTable />
            </DatePicker.View>
          )}

          <DatePicker.View view="month">
            <DatePicker.Header />
            <DatePicker.MonthTable />
          </DatePicker.View>

          <DatePicker.View view="year">
            <DatePicker.Header />
            <DatePicker.YearTable />
          </DatePicker.View>
        </DatePicker.Content>
      </DatePicker.Positioner>
    </Portal>
  );
};
