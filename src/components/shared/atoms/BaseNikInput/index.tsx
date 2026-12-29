import { useState, type Ref } from "react";
import { Field, Input, useFieldContext } from "@chakra-ui/react";

export const NIK_LENGTH = 16;

/** NIK (Nomor Induk Kependudukan) valid bila tepat 16 digit. */
export const isValidNik = (value: string): boolean => new RegExp(`^\\d{${NIK_LENGTH}}$`).test(value);

export interface BaseNikInputProps {
  /** Nilai terkontrol (hanya digit). */
  value?: string;
  /** Nilai awal untuk mode tidak terkontrol. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Default: `"NIK"`. Kosongkan di dalam `UIFormField`, supaya label dan pesan galatnya dari sana. */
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
 * Atom input NIK 16 digit. Hanya menerima angka, dibatasi 16 karakter,
 * dan menampilkan pesan error setelah pengguna meninggalkan field.
 */
const BaseNikInput = ({
  value,
  defaultValue = "",
  onChange,
  label,
  helperText,
  required = false,
  disabled = false,
  name,
  id,
  inputRef,
  placeholder = "16 digit NIK",
}: BaseNikInputProps) => {
  const [internal, setInternal] = useState(defaultValue);
  const [touched, setTouched] = useState(false);
  const isInFormField = !!useFieldContext() && label === undefined;
  const current = value ?? internal;

  let errorText: string | undefined;
  if (touched && required && current.length === 0) {
    errorText = "NIK wajib diisi";
  } else if (touched && current.length > 0 && !isValidNik(current)) {
    errorText = `NIK harus ${NIK_LENGTH} digit (saat ini ${current.length} digit)`;
  }

  const input = (
    <Input
      ref={inputRef}
      id={id}
      name={name}
      inputMode="numeric"
      autoComplete="off"
      maxLength={NIK_LENGTH}
      placeholder={placeholder}
      value={current}
      onChange={(event) => {
        const digits = event.target.value.replace(/\D/g, "").slice(0, NIK_LENGTH);
        if (value === undefined) setInternal(digits);
        onChange?.(digits);
      }}
      onBlur={() => setTouched(true)}
      className="tabular-nums tracking-wider"
    />
  );

  if (isInFormField) return input;

  return (
    <Field.Root invalid={!!errorText} required={required} disabled={disabled} width="full">
      {label !== "" && <Field.Label>{label ?? "NIK"}</Field.Label>}
      {input}
      {errorText ? (
        <Field.ErrorText>{errorText}</Field.ErrorText>
      ) : (
        helperText && <Field.HelperText>{helperText}</Field.HelperText>
      )}
    </Field.Root>
  );
};

export default BaseNikInput;
