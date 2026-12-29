import { useState, type Ref } from "react";
import { Field, Input, InputGroup, useFieldContext } from "@chakra-ui/react";

export const PHONE_COUNTRY_CODE = "+62";

/**
 * Mengubah input bebas menjadi nomor nasional tanpa kode negara dan tanpa 0 di depan.
 * "+62 812-3456" -> "81234 56" -> "8123456"; "0812..." -> "812...".
 */
export const toNationalPhone = (input: string): string => {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("62")) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits;
};

/** Nomor seluler Indonesia nasional: diawali 8, total 9–12 digit (tanpa 0 dan +62). */
export const isValidIdPhone = (national: string): boolean => /^8\d{8,11}$/.test(national);

/** Nilai E.164 dari nomor nasional, mis. "812..." -> "+62812...". Kosong tetap kosong. */
export const toE164 = (national: string): string => (national ? `${PHONE_COUNTRY_CODE}${national}` : "");

export interface BasePhoneInputProps {
  /** Nilai terkontrol dalam format E.164, mis. "+6281234567890". */
  value?: string;
  /** Nilai awal untuk mode tidak terkontrol (format E.164). */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Default: `"Nomor telepon"`. Kosongkan di dalam `UIFormField`, supaya label dan pesan galatnya dari sana. */
  label?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  id?: string;
  /** Isi dengan `field.ref` dari `Controller`, supaya fokus pindah ke sini saat isinya salah. */
  inputRef?: Ref<HTMLInputElement>;
}

/**
 * Atom input nomor telepon seluler Indonesia dengan awalan +62 yang tetap.
 * Menerima 0 di depan atau +62 yang diketik, lalu menyimpannya dalam format E.164.
 */
const BasePhoneInput = ({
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
}: BasePhoneInputProps) => {
  const [internal, setInternal] = useState(defaultValue);
  const [touched, setTouched] = useState(false);
  const isInFormField = !!useFieldContext() && label === undefined;
  const current = value !== undefined ? value : internal;
  const national = current.startsWith(PHONE_COUNTRY_CODE) ? current.slice(PHONE_COUNTRY_CODE.length) : "";

  let errorText: string | undefined;
  if (touched && required && national.length === 0) {
    errorText = "Nomor telepon wajib diisi";
  } else if (touched && national.length > 0 && !isValidIdPhone(national)) {
    errorText = "Nomor harus diawali 8 dan terdiri dari 9–12 digit";
  }

  const input = (
    <InputGroup startElement={<span className="text-sm font-medium text-gray-500 dark:text-gray-400">{PHONE_COUNTRY_CODE}</span>}>
      <Input
        ref={inputRef}
        id={id}
        name={name}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="812 3456 7890"
        value={national}
        onChange={(event) => {
          const next = toE164(toNationalPhone(event.target.value));
          if (value === undefined) setInternal(next);
          onChange?.(next);
        }}
        onBlur={() => setTouched(true)}
        className="tabular-nums"
      />
    </InputGroup>
  );

  if (isInFormField) return input;

  return (
    <Field.Root invalid={!!errorText} required={required} disabled={disabled} width="full">
      {label !== "" && <Field.Label>{label ?? "Nomor telepon"}</Field.Label>}
      {input}
      {errorText ? (
        <Field.ErrorText>{errorText}</Field.ErrorText>
      ) : (
        helperText && <Field.HelperText>{helperText}</Field.HelperText>
      )}
    </Field.Root>
  );
};

export default BasePhoneInput;
