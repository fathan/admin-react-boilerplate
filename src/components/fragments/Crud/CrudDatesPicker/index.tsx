import { format } from "date-fns";

import AppDatePicker from "@/components/shared/organisms/AppDatePicker";

interface CrudDatesPickerProps {
  name: string;
  label: string;
  /** `range`: tanggal mulai dan selesai. `multiple`: beberapa tanggal bebas. */
  mode: "range" | "multiple";
  /** Tanggal dalam bentuk `"2026-01-15"`. `[]` berarti kosong. */
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
  isRequired?: boolean;
}

/** `AppDatePicker` untuk lebih dari satu tanggal, dengan nilai berupa teks seperti yang dikirim ke API. */
const CrudDatesPicker = ({ mode, value, onChange, ...field }: CrudDatesPickerProps) => (
  <AppDatePicker
    {...field}
    placeholder={mode === "range" ? "Select date" : "Select dates"}
    selectionMode={mode}
    value={value}
    onChange={(dates) => onChange(Array.isArray(dates) ? dates.map((date) => format(date, "yyyy-MM-dd")).sort() : [])}
  />
);

export default CrudDatesPicker;
