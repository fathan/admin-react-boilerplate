import { useId, useState, type Ref } from "react";
import { HStack, List, Stack, VisuallyHidden, useFieldContext, type StackProps } from "@chakra-ui/react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { LuCheck, LuCircle } from "react-icons/lu";

import { PasswordInput, PasswordStrengthMeter, type PasswordInputProps } from "@/components/ui/password-input";
import { useFieldControlId } from "@/hooks/shared/useFieldControlId";
import { DEFAULT_PASSWORD_RULES, getPasswordStrength, type PasswordRule, type PasswordStrength } from "./utils";

export type PasswordStrengthLevel = {
  label: string;
  colorPalette: StackProps["colorPalette"];
};

export type PasswordStrengthLabels = {
  /** Nama meter untuk pembaca layar. */
  meter: string;
  /** Status aturan untuk pembaca layar. */
  passed: string;
  failed: string;
};

const DEFAULT_LEVELS: PasswordStrengthLevel[] = [
  { label: "Lemah", colorPalette: "red" },
  { label: "Sedang", colorPalette: "orange" },
  { label: "Kuat", colorPalette: "teal" },
  { label: "Sangat kuat", colorPalette: "green" },
];

const DEFAULT_LABELS: PasswordStrengthLabels = {
  meter: "Kekuatan password",
  passed: "terpenuhi",
  failed: "belum terpenuhi",
};

type StrengthFieldProps = Omit<PasswordInputProps, "name" | "value" | "defaultValue" | "onChange" | "type"> & {
  name: string;
  /** Nilai terkontrol. */
  value?: string;
  /** Nilai awal untuk mode tidak terkontrol. */
  defaultValue?: string;
  onChange?: (value: string, strength: PasswordStrength) => void;
  /** Syarat password. Default: `createPasswordRules()`. */
  rules?: PasswordRule[];
  /** Level dari terlemah ke terkuat. Jumlahnya menentukan jumlah batang meter. */
  levels?: PasswordStrengthLevel[];
  /** Tampilkan meter kekuatan. Default: `true`. */
  showMeter?: boolean;
  /** Tampilkan daftar syarat. Default: `true`. */
  showRules?: boolean;
  /** Teks untuk pembaca layar. */
  labels?: Partial<PasswordStrengthLabels>;
};

export type BasePasswordStrengthInputProps<T extends FieldValues = FieldValues> = Omit<StrengthFieldProps, "name"> & {
  name: Path<T>;
  /** `control` dari React Hook Form. Jika diisi, nilainya disimpan di form. */
  control?: Control<T>;
};

const StrengthField = ({
  name,
  value,
  defaultValue = "",
  onChange,
  rules = DEFAULT_PASSWORD_RULES,
  levels = DEFAULT_LEVELS,
  showMeter = true,
  showRules = true,
  labels,
  inputRef,
  ...inputProps
}: StrengthFieldProps & { inputRef?: Ref<HTMLInputElement> }) => {
  const [internal, setInternal] = useState(defaultValue);
  const id = useFieldControlId(name);
  const field = useFieldContext();
  const rulesId = useId();

  const current = value ?? internal;
  const getStrength = (password: string) => getPasswordStrength(password, { rules, maxLevel: levels.length });
  const strength = getStrength(current);
  const activeLevel = levels[strength.level - 1];
  const text = { ...DEFAULT_LABELS, ...labels };
  const describedBy = [field?.ariaDescribedby, showRules && rulesId].filter(Boolean).join(" ");

  return (
    <Stack gap={2} width="full">
      <PasswordInput
        id={id}
        name={name}
        autoComplete="new-password"
        autoCapitalize="none"
        spellCheck={false}
        aria-describedby={describedBy || undefined}
        {...inputProps}
        ref={inputRef}
        value={current}
        onChange={(event) => {
          const next = event.target.value;
          setInternal(next);
          onChange?.(next, getStrength(next));
        }}
      />

      {showMeter && (
        <PasswordStrengthMeter
          aria-label={text.meter}
          max={levels.length}
          value={strength.level}
          label={activeLevel?.label ?? ""}
          colorPalette={activeLevel?.colorPalette}
        />
      )}

      {showRules && (
        <List.Root id={rulesId} variant="plain" gap={1} textStyle="sm">
          {strength.rules.map((rule) => (
            <List.Item key={rule.id} color={rule.isPassed ? "green.fg" : "fg.muted"}>
              <HStack gap={2}>
                {rule.isPassed ? (
                  <LuCheck aria-hidden className="shrink-0" />
                ) : (
                  <LuCircle aria-hidden className="shrink-0" />
                )}
                <span>
                  {rule.label} <VisuallyHidden>({rule.isPassed ? text.passed : text.failed})</VisuallyHidden>
                </span>
              </HStack>
            </List.Item>
          ))}
        </List.Root>
      )}
    </Stack>
  );
};

/**
 * Atom input password baru dengan meter kekuatan dan daftar syarat.
 * Letakkan di dalam `UIFormField` untuk label dan pesan error.
 */
export function BasePasswordStrengthInput<T extends FieldValues = FieldValues>({
  name,
  control,
  onChange,
  onBlur,
  ...props
}: BasePasswordStrengthInputProps<T>) {
  if (!control) return <StrengthField name={name} onChange={onChange} onBlur={onBlur} {...props} />;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <StrengthField
          {...props}
          name={field.name}
          inputRef={field.ref}
          value={field.value ?? ""}
          onChange={(value, strength) => {
            field.onChange(value);
            onChange?.(value, strength);
          }}
          onBlur={(event) => {
            field.onBlur();
            onBlur?.(event);
          }}
        />
      )}
    />
  );
}
