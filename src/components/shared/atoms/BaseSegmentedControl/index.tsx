import { SegmentGroup } from "@chakra-ui/react";

export interface BaseSegmentOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface BaseSegmentedControlProps {
  options: BaseSegmentOption[];
  /** Nilai terkontrol. */
  value?: string;
  /** Nilai awal untuk mode tidak terkontrol. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  /** Nama grup untuk form native (hidden input). */
  name?: string;
  /** Nama grup untuk pembaca layar. */
  ariaLabel?: string;
}

/**
 * Atom pilihan tampilan berbentuk segmen, mis. Harian / Mingguan / Bulanan.
 * Hanya satu opsi yang aktif dalam satu waktu.
 */
const BaseSegmentedControl = ({
  options,
  value,
  defaultValue,
  onChange,
  size = "md",
  disabled = false,
  name,
  ariaLabel,
}: BaseSegmentedControlProps) => {
  return (
    <SegmentGroup.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={(details) => {
        if (details.value !== null) onChange?.(details.value);
      }}
      size={size}
      disabled={disabled}
      name={name}
      // Ark memasang `aria-labelledby` ke label yang tidak dirender di sini
      {...(ariaLabel && { "aria-label": ariaLabel, "aria-labelledby": undefined })}
    >
      <SegmentGroup.Indicator className="dark:bg-white/20" />
      <SegmentGroup.Items items={options} />
    </SegmentGroup.Root>
  );
};

export default BaseSegmentedControl;
