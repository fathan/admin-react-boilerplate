import {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { Button, Field, Input, useFieldContext } from "@chakra-ui/react";

import {
  NPWP_KIND_LABELS,
  formatNpwp,
  getNpwpError,
  getNpwpKind,
  getNpwpMaxLength,
  isValidNpwp,
  normalizeNpwp,
  type NpwpFormat,
  type NpwpKind,
} from "./utils";

export interface NpwpChangeDetails {
  /** Nomor dengan pemisah, mis. "3201 1234 5678 0001". */
  formatted: string;
  /** Jenis nomor yang terbaca, atau `null` jika belum lengkap. */
  kind: NpwpKind | null;
  isValid: boolean;
}

export interface BaseNpwpInputProps {
  /** Nilai terkontrol, hanya digit. */
  value?: string;
  /** Nilai awal untuk mode tidak terkontrol. */
  defaultValue?: string;
  /** Menerima digit saja, plus rincian format dan validitas. */
  onChange?: (value: string, details: NpwpChangeDetails) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  /** Nomor yang diterima: `"npwp16"`, `"npwp15"`, `"auto"` (15 atau 16), atau `"nitku"` (22). Default: `"npwp16"`. */
  format?: NpwpFormat;
  /** Tampilkan pemisah, mis. `01.234.567.8-901.000` atau `3201 1234 5678 0001`. Default: `true`. */
  mask?: boolean;
  /** Periksa digit ke-9 NPWP lama dengan Luhn. Bukan aturan resmi DJP. Default: `false`. */
  validateChecksum?: boolean;
  /** Tampilkan jenis nomor di bawah field saat valid, mis. "NPWP 16 digit dari NIK". Default: `false`. */
  showKind?: boolean;
  /** Pesan error dari luar, mis. validasi server atau React Hook Form. Selalu tampil jika diisi. */
  errorText?: string;
  /** Default: "NPWP", atau "NITKU" untuk format nitku. Kosongkan di dalam `UIFormField`. */
  label?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  name?: string;
  id?: string;
  placeholder?: string;
}

const PLACEHOLDERS: Record<NpwpFormat, string> = {
  npwp16: "16 digit NPWP",
  npwp15: "99.999.999.9-999.999",
  auto: "15 atau 16 digit NPWP",
  nitku: "22 digit NITKU",
};

const isDigit = (char: string | undefined) => char !== undefined && char >= "0" && char <= "9";

/** Posisi kursor pada teks terformat, tepat setelah digit ke-n. */
const caretAfterDigits = (text: string, count: number) => {
  let position = 0;
  let seen = 0;
  while (position < text.length && seen < count) {
    if (isDigit(text[position])) seen += 1;
    position += 1;
  }
  return position;
};

/**
 * Atom input NPWP. Hanya menerima angka, menampilkan pemisah sambil mengetik, dan memvalidasi
 * panjangnya setelah field ditinggalkan. Mendukung NPWP 16 digit, 15 digit lama, dan NITKU 22 digit.
 */
const BaseNpwpInput = forwardRef<HTMLInputElement, BaseNpwpInputProps>(function BaseNpwpInput(
  {
    value,
    defaultValue = "",
    onChange,
    onBlur,
    format = "npwp16",
    mask = true,
    validateChecksum = false,
    showKind = false,
    errorText: externalError,
    label,
    helperText,
    required = false,
    disabled = false,
    readOnly = false,
    name,
    id,
    placeholder,
  },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  const [internal, setInternal] = useState(() => normalizeNpwp(defaultValue));
  const [touched, setTouched] = useState(false);
  // Jumlah digit di kiri kursor, untuk memulihkan posisi kursor setelah pemisah ditambah atau dihapus.
  const pendingCaretRef = useRef<number | null>(null);

  const maxLength = getNpwpMaxLength(format);
  const current = normalizeNpwp(value ?? internal).slice(0, maxLength);
  const display = mask ? formatNpwp(current, format) : current;
  const isInFormField = !!useFieldContext() && label === undefined;
  const fieldLabel = label ?? (format === "nitku" ? "NITKU" : "NPWP");

  const update = (digits: string, caretDigits: number | null) => {
    pendingCaretRef.current = caretDigits;
    if (value === undefined) setInternal(digits);
    onChange?.(digits, {
      formatted: formatNpwp(digits, format),
      kind: getNpwpKind(digits),
      isValid: isValidNpwp(digits, { format, checksum: validateChecksum }),
    });
  };

  useLayoutEffect(() => {
    const input = inputRef.current;
    const caretDigits = pendingCaretRef.current;
    // Selalu dikosongkan, supaya posisi lama tidak terpakai di render berikutnya.
    pendingCaretRef.current = null;
    if (!input || caretDigits === null || document.activeElement !== input) return;
    const position = caretAfterDigits(display, caretDigits);
    input.setSelectionRange(position, position);
  });

  /** Backspace atau Delete tepat di pemisah menghapus digit di sebelahnya, bukan hanya pemisahnya. */
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!mask || (event.key !== "Backspace" && event.key !== "Delete")) return;
    const { selectionStart, selectionEnd } = event.currentTarget;
    if (selectionStart === null || selectionStart !== selectionEnd) return;

    const isBackspace = event.key === "Backspace";
    const neighbour = display[isBackspace ? selectionStart - 1 : selectionStart];
    if (neighbour === undefined || isDigit(neighbour)) return;

    event.preventDefault();
    const digitsBefore = normalizeNpwp(display.slice(0, selectionStart)).length;
    const removeAt = isBackspace ? digitsBefore - 1 : digitsBefore;
    if (removeAt < 0 || removeAt >= current.length) return;
    update(current.slice(0, removeAt) + current.slice(removeAt + 1), isBackspace ? removeAt : digitsBefore);
  };

  const validationError = touched
    ? getNpwpError(current, { format, required, checksum: validateChecksum, label: fieldLabel })
    : undefined;
  const errorText = externalError ?? validationError;
  // NPWP 15 digit di field 16 digit bisa dikonversi untuk badan, instansi, dan WP bukan penduduk.
  const canAddLeadingZero = !externalError && format === "npwp16" && current.length === 15 && !disabled && !readOnly;

  const kind = getNpwpKind(current);
  const kindHint =
    showKind && kind && isValidNpwp(current, { format, checksum: validateChecksum }) ? NPWP_KIND_LABELS[kind] : undefined;
  const hint = helperText ?? kindHint;

  const input = (
    <Input
      ref={inputRef}
      id={id}
      name={name}
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder ?? PLACEHOLDERS[format]}
      value={display}
      onChange={(event) => {
        const raw = event.target.value;
        const caret = event.target.selectionStart ?? raw.length;
        const digits = normalizeNpwp(raw).slice(0, maxLength);
        update(digits, Math.min(normalizeNpwp(raw.slice(0, caret)).length, digits.length));
      }}
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        setTouched(true);
        onBlur?.(event);
      }}
      className="tabular-nums tracking-wide"
    />
  );

  // Label dan pesan galatnya dari UIFormField
  if (isInFormField) return input;

  return (
    <Field.Root invalid={!!errorText} required={required} disabled={disabled} readOnly={readOnly} width="full">
      {fieldLabel && (
        <Field.Label>
          {fieldLabel}
          <Field.RequiredIndicator />
        </Field.Label>
      )}
      {input}
      {errorText ? (
        <Field.ErrorText>
          <span>
            {errorText}
            {canAddLeadingZero && (
              <>
                {" "}
                <Button
                  size="2xs"
                  variant="outline"
                  colorPalette="red"
                  ms={1}
                  onClick={() => update(`0${current}`, 16)}
                >
                  Tambahkan 0 di depan
                </Button>
              </>
            )}
          </span>
        </Field.ErrorText>
      ) : (
        hint && <Field.HelperText>{hint}</Field.HelperText>
      )}
    </Field.Root>
  );
});

export default BaseNpwpInput;
