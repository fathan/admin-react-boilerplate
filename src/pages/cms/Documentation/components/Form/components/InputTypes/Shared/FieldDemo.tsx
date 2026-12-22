import type { ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type Control, type RegisterOptions, type UseFormRegisterReturn } from "react-hook-form";
import { z, type ZodType } from "zod";

import UIFormField from "@/components/shared/molecules/UIFormField";

type DemoForm = Record<string, any>;

interface FieldDemoContext {
  control: Control<DemoForm>;
  register: (options?: RegisterOptions<DemoForm>) => UseFormRegisterReturn;
  error?: string;
}

interface FieldDemoProps {
  /** Nama field. Harus unik di satu halaman. */
  name: string;
  label?: string;
  helperText?: ReactNode;
  isRequired?: boolean;
  defaultValue?: unknown;
  /** Aturan zod. Pesan error muncul saat nilai berubah atau input ditinggalkan. */
  schema?: ZodType;
  children: (form: FieldDemoContext) => ReactNode;
}

const formatValue = (value: unknown): string => {
  if (value instanceof File) return `File "${value.name}"`;
  if (Array.isArray(value)) return `[${value.map(formatValue).join(", ")}]`;
  if (Number.isNaN(value)) return "NaN";
  return JSON.stringify(value) ?? "undefined";
};

/** Satu input di dalam form kecilnya sendiri, beserta nilai yang tersimpan di form. */
export const FieldDemo = ({ name, label, helperText, isRequired, defaultValue, schema, children }: FieldDemoProps) => {
  const { control, register, formState } = useForm<DemoForm>({
    mode: "all",
    defaultValues: { [name]: defaultValue },
    resolver: schema && zodResolver(z.object({ [name]: schema })),
  });
  const value = useWatch({ control, name });
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <div className="min-w-0">
      <UIFormField label={label} helperText={helperText} isRequired={isRequired} error={error}>
        {children({ control, register: (options) => register(name, options), error })}
      </UIFormField>
      <p className="-mt-2 break-all text-xs text-gray-500 dark:text-gray-400">
        value: <code>{formatValue(value)}</code>
      </p>
    </div>
  );
};

export const DemoGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid max-w-3xl grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">{children}</div>
);
