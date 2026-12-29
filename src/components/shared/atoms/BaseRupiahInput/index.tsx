import { useState, type Ref } from "react";
import { Field, Input, useFieldContext } from "@chakra-ui/react";

const idFormatter = new Intl.NumberFormat("id-ID");

/** Format nominal rupiah: 1500000 -> "Rp 1.500.000". `null` menjadi string kosong. */
export const formatRupiah = (amount: number | null | undefined): string =>
  amount === null || amount === undefined || Number.isNaN(amount) ? "" : `Rp ${idFormatter.format(amount)}`;

/** Membaca teks input menjadi angka bulat. Hanya digit yang dipakai; kosong menjadi `null`. */
export const parseRupiah = (text: string): number | null => {
  const digits = text.replace(/\D/g, "");
  return digits.length > 0 ? Number(digits) : null;
};

export interface BaseRupiahInputProps {
  /** Nilai terkontrol dalam rupiah bulat. `null` = kosong. */
  value?: number | null;
  /** Nilai awal untuk mode tidak terkontrol. */
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  /** Batas minimum. Nilai di bawah ini ditandai error saat field ditinggalkan. */
  min?: number;
  /** Batas maksimum. Nilai di atas ini ditandai error saat field ditinggalkan. */
  max?: number;
  /** Default: `"Nominal"`. Kosongkan di dalam `UIFormField`, supaya label dan pesan galatnya dari sana. */
  label?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  id?: string;
  /** Isi dengan `field.ref` dari `Controller`, supaya fokus pindah ke sini saat isinya salah. */
  inputRef?: Ref<HTMLInputElement>;
  placeholder?: string;
}

/**
 * Atom input nominal uang dalam rupiah. Menampilkan format "Rp 1.500.000"
 * sambil mengetik dan mengirim angka bulat ke `onChange`.
 */
const BaseRupiahInput = ({
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  label,
  helperText,
  required = false,
  disabled = false,
  name,
  id,
  inputRef,
  placeholder = "Rp 0",
}: BaseRupiahInputProps) => {
  const [internal, setInternal] = useState<number | null>(defaultValue);
  const [touched, setTouched] = useState(false);
  const isInFormField = !!useFieldContext() && label === undefined;
  const current = value !== undefined ? value : internal;

  let errorText: string | undefined;
  if (touched && required && current === null) {
    errorText = "Nominal wajib diisi";
  } else if (touched && current !== null && min !== undefined && current < min) {
    errorText = `Minimal ${formatRupiah(min)}`;
  } else if (touched && current !== null && max !== undefined && current > max) {
    errorText = `Maksimal ${formatRupiah(max)}`;
  }

  const input = (
    <Input
      ref={inputRef}
      id={id}
      name={name}
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder}
      value={formatRupiah(current)}
      onChange={(event) => {
        const next = parseRupiah(event.target.value);
        if (value === undefined) setInternal(next);
        onChange?.(next);
      }}
      onBlur={() => setTouched(true)}
      className="tabular-nums text-right"
    />
  );

  if (isInFormField) return input;

  return (
    <Field.Root invalid={!!errorText} required={required} disabled={disabled} width="full">
      {label !== "" && <Field.Label>{label ?? "Nominal"}</Field.Label>}
      {input}
      {errorText ? (
        <Field.ErrorText>{errorText}</Field.ErrorText>
      ) : (
        helperText && <Field.HelperText>{helperText}</Field.HelperText>
      )}
    </Field.Root>
  );
};

export default BaseRupiahInput;
