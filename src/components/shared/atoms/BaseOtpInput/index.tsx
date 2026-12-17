import { Fragment, useState, type ReactNode, type Ref } from "react";
import { HStack, PinInput, Span, type PinInputRootProps } from "@chakra-ui/react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";

type OtpFieldProps = Omit<
  PinInputRootProps,
  "name" | "value" | "defaultValue" | "onChange" | "onValueChange" | "onValueComplete" | "count" | "children"
> & {
  name: string;
  /** Jumlah karakter kode. Default: `6`. */
  length?: number;
  /** Nilai terkontrol, mis. `"123456"`. */
  value?: string;
  /** Nilai awal untuk mode tidak terkontrol. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Dipanggil saat semua kotak terisi. */
  onComplete?: (value: string) => void;
  /** Jumlah kotak per kelompok, mis. `3` untuk 123-456. */
  groupSize?: number;
  /** Pemisah antar kelompok. Default: `"-"`. */
  separator?: ReactNode;
};

export type BaseOtpInputProps<T extends FieldValues = FieldValues> = Omit<OtpFieldProps, "name"> & {
  name: Path<T>;
  /** `control` dari React Hook Form. Jika diisi, nilainya disimpan di form. */
  control?: Control<T>;
};

const toCells = (value: string, length: number) => Array.from({ length }, (_, index) => value[index] ?? "");

const OtpField = ({
  length = 6,
  value,
  defaultValue = "",
  onChange,
  onComplete,
  groupSize = length,
  separator = "-",
  type = "numeric",
  firstInputRef,
  ...rootProps
}: OtpFieldProps & { firstInputRef?: Ref<HTMLInputElement> }) => {
  const [internal, setInternal] = useState(() => toCells(value ?? defaultValue, length));
  // Posisi kotak kosong di tengah kode hilang jika digabung jadi string, jadi `internal` dipakai selama isinya sama.
  const cells = value === undefined || value === internal.join("") ? internal : toCells(value, length);
  const groups = Array.from({ length: Math.ceil(length / groupSize) }, (_, index) => index * groupSize);

  return (
    <PinInput.Root
      otp
      placeholder=""
      translations={{ inputLabel: (index, total) => `Karakter ${index + 1} dari ${total}` }}
      {...rootProps}
      type={type}
      count={length}
      value={cells}
      onValueChange={(details) => {
        setInternal(details.value);
        onChange?.(details.valueAsString);
      }}
      onValueComplete={(details) => onComplete?.(details.valueAsString)}
    >
      <PinInput.HiddenInput />
      <PinInput.Control flexWrap="wrap">
        {groups.map((start) => (
          <Fragment key={start}>
            {start > 0 && (
              <Span aria-hidden color="fg.muted" px={1}>
                {separator}
              </Span>
            )}
            <HStack gap={rootProps.attached ? 0 : 2} wrap={rootProps.attached ? undefined : "wrap"}>
              {cells.slice(start, start + groupSize).map((_, offset) => (
                <PinInput.Input
                  key={start + offset}
                  ref={start + offset === 0 ? firstInputRef : undefined}
                  index={start + offset}
                  // Mode `otp` selalu memakai keyboard angka, padahal kode bisa berisi huruf.
                  inputMode={type === "numeric" ? "numeric" : "text"}
                />
              ))}
            </HStack>
          </Fragment>
        ))}
      </PinInput.Control>
    </PinInput.Root>
  );
};

/**
 * Atom input kode OTP/PIN, satu kotak per karakter. Kode bisa ditempel sekaligus.
 * Letakkan di dalam `UIFormField` untuk label dan pesan error.
 */
export function BaseOtpInput<T extends FieldValues = FieldValues>({
  name,
  control,
  onChange,
  onBlur,
  ...props
}: BaseOtpInputProps<T>) {
  if (!control) return <OtpField name={name} onChange={onChange} onBlur={onBlur} {...props} />;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <OtpField
          {...props}
          name={field.name}
          firstInputRef={field.ref}
          value={field.value ?? ""}
          onChange={(value) => {
            field.onChange(value);
            onChange?.(value);
          }}
          onBlur={(event) => {
            // Pindah antar kotak belum dihitung meninggalkan field.
            if (!event.currentTarget.contains(event.relatedTarget)) field.onBlur();
            onBlur?.(event);
          }}
        />
      )}
    />
  );
}
