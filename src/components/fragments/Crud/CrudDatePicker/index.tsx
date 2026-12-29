import { format } from "date-fns";

import AppDatePicker from "@/components/shared/organisms/AppDatePicker";

interface CrudDatePickerProps {
  name: string;
  label: string;
  /** Tanggal dalam bentuk `"2026-01-15"`. `""` berarti kosong. */
  value: string;
  onChange: (value: string) => void;
  error?: string;
  isRequired?: boolean;
}

/** `AppDatePicker` dengan nilai berupa teks, sama seperti yang dikirim ke API. */
const CrudDatePicker = ({ value, onChange, ...field }: CrudDatePickerProps) => (
  <AppDatePicker
    {...field}
    placeholder="Select date"
    monthYearSelect
    value={value || null}
    onChange={(date) => onChange(date instanceof Date ? format(date, "yyyy-MM-dd") : "")}
  />
);

export default CrudDatePicker;
