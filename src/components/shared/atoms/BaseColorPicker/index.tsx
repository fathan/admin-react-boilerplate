import { useEffect, useState } from "react";
import { HStack, Input } from "@chakra-ui/react";

export interface BaseColorPickerProps {
  /** Warna terkontrol dalam format hex 6 digit, mis. `"#3b82f6"`. */
  value?: string;
  /** Warna awal untuk mode tidak terkontrol. Default: `"#3b82f6"`. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Daftar swatch warna cepat. */
  presets?: string[];
  disabled?: boolean;
  id?: string;
}

const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;

export const DEFAULT_COLOR_PRESETS = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#10b981",
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#64748b",
  "#111827",
];

/**
 * Atom pemilih warna: input warna native, kolom hex, dan swatch preset.
 * Nilai hanya dikirim ke `onChange` jika formatnya valid (`#rrggbb`).
 */
const BaseColorPicker = ({
  value,
  defaultValue = "#3b82f6",
  onChange,
  presets = DEFAULT_COLOR_PRESETS,
  disabled = false,
  id,
}: BaseColorPickerProps) => {
  const [internal, setInternal] = useState(defaultValue);
  const color = value ?? internal;
  const [draft, setDraft] = useState(color);

  useEffect(() => {
    setDraft(color);
  }, [color]);

  const commit = (next: string) => {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  return (
    <div className="flex flex-col gap-3">
      <HStack gap={3}>
        <input
          id={id}
          type="color"
          aria-label="Pilih warna"
          value={color}
          disabled={disabled}
          onChange={(event) => commit(event.target.value)}
          className="w-10 h-10 p-0 border border-gray-200 dark:border-white/10 rounded-md cursor-pointer disabled:cursor-not-allowed"
        />
        <Input
          aria-label="Kode hex warna"
          value={draft}
          disabled={disabled}
          maxLength={7}
          width="32"
          onChange={(event) => {
            const next = event.target.value;
            setDraft(next);
            if (HEX_PATTERN.test(next)) commit(next);
          }}
          onBlur={() => setDraft(color)}
        />
      </HStack>

      {presets.length > 0 && (
        <HStack gap={2} flexWrap="wrap">
          {presets.map((preset) => {
            const selected = preset.toLowerCase() === color.toLowerCase();
            return (
              <button
                key={preset}
                type="button"
                aria-label={`Warna ${preset}`}
                aria-pressed={selected}
                disabled={disabled}
                onClick={() => commit(preset)}
                style={{ backgroundColor: preset }}
                className={`w-6 h-6 rounded-full border disabled:opacity-50 ${
                  selected ? "ring-2 ring-offset-2 ring-gray-700 dark:ring-white dark:ring-offset-dark-surface" : "border-gray-200 dark:border-white/10"
                }`}
              />
            );
          })}
        </HStack>
      )}
    </div>
  );
};

export default BaseColorPicker;
