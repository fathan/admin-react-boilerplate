import { useState } from "react";
import { HStack, Slider } from "@chakra-ui/react";

export type BaseSliderValue = number | [number, number];

export interface BaseSliderProps {
  /** Nilai terkontrol. Jika `number` = slider satu thumb; jika tuple = rentang (dua thumb). */
  value?: BaseSliderValue;
  /** Nilai awal untuk mode tidak terkontrol. Default: `0`. */
  defaultValue?: BaseSliderValue;
  onChange?: (value: BaseSliderValue) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Label di atas slider. */
  label?: string;
  /** Tampilkan nilai saat ini di kanan label. */
  showValue?: boolean;
  disabled?: boolean;
  width?: string | number;
}

/**
 * Atom slider untuk memilih nilai tunggal atau rentang.
 * Bisa terkontrol (`value` + `onChange`) atau tidak terkontrol (`defaultValue`).
 */
const BaseSlider = ({
  value,
  defaultValue = 0,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = false,
  disabled = false,
  width = "full",
}: BaseSliderProps) => {
  const [internal, setInternal] = useState<BaseSliderValue>(defaultValue);
  const current = value ?? internal;
  const isRange = Array.isArray(current);
  const values = isRange ? current : [current];

  return (
    <Slider.Root
      value={values}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      width={width}
      onValueChange={(details) => {
        const first = details.value[0] ?? min;
        const second = details.value[1] ?? max;
        const next: BaseSliderValue = isRange ? [first, second] : first;
        if (value === undefined) setInternal(next);
        onChange?.(next);
      }}
    >
      {(label || showValue) && (
        <HStack justify="space-between" mb={2}>
          {label && <Slider.Label>{label}</Slider.Label>}
          {showValue && <Slider.ValueText />}
        </HStack>
      )}
      <Slider.Control>
        <Slider.Track>
          <Slider.Range />
        </Slider.Track>
        {values.map((_, index) => (
          <Slider.Thumb key={index} index={index}>
            <Slider.HiddenInput />
          </Slider.Thumb>
        ))}
      </Slider.Control>
    </Slider.Root>
  );
};

export default BaseSlider;
