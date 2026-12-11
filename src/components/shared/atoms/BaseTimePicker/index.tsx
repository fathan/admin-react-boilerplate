import { Input } from "@chakra-ui/react";

export interface BaseTimePickerProps {
  /** Nilai waktu dalam format `HH:mm`, mis. `"09:30"`. */
  value?: string;
  onChange?: (value: string) => void;
  /** Waktu paling awal yang bisa dipilih, format `HH:mm`. */
  min?: string;
  /** Waktu paling akhir yang bisa dipilih, format `HH:mm`. */
  max?: string;
  /** Selisih antar pilihan dalam menit. Default: `1`. */
  stepMinutes?: number;
  disabled?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  width?: string | number;
  name?: string;
  id?: string;
}

/**
 * Atom pemilih waktu (jam:menit). Memakai input `type="time"` bawaan browser
 * dengan styling Chakra, sehingga konsisten dengan `BaseDatePicker`.
 */
const BaseTimePicker = ({
  value,
  onChange,
  min,
  max,
  stepMinutes = 1,
  disabled = false,
  size = "md",
  width = "full",
  name,
  id,
}: BaseTimePickerProps) => {
  return (
    <Input
      type="time"
      id={id}
      name={name}
      value={value ?? ""}
      min={min}
      max={max}
      step={stepMinutes * 60}
      disabled={disabled}
      size={size}
      width={width}
      onChange={(event) => onChange?.(event.target.value)}
    />
  );
};

export default BaseTimePicker;
