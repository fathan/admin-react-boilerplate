import type { ReactElement, ReactNode } from "react";
import { Controller, useForm, type UseFormReturn } from "react-hook-form";
import { Link } from "react-router-dom";

import { BaseCheckbox } from "@/components/shared/atoms/BaseCheckbox";
import BaseColorPicker from "@/components/shared/atoms/BaseColorPicker";
import { BaseDateInput } from "@/components/shared/atoms/BaseDateInput";
import BaseNikInput from "@/components/shared/atoms/BaseNikInput";
import BaseNpwpInput from "@/components/shared/atoms/BaseNpwpInput";
import { BaseNumberInput } from "@/components/shared/atoms/BaseNumberInput";
import { BasePasswordInput } from "@/components/shared/atoms/BasePasswordInput";
import BasePhoneInput from "@/components/shared/atoms/BasePhoneInput";
import { BaseRadioGroup } from "@/components/shared/atoms/BaseRadioGroup";
import BaseRating from "@/components/shared/atoms/BaseRating";
import BaseRupiahInput from "@/components/shared/atoms/BaseRupiahInput";
import { BaseSelectInput } from "@/components/shared/atoms/BaseSelectInput";
import BaseSlider from "@/components/shared/atoms/BaseSlider";
import { BaseSwitchInput } from "@/components/shared/atoms/BaseSwitchInput";
import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import BaseTimePicker from "@/components/shared/atoms/BaseTimePicker";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { toNumber } from "@/utils/form.utils";

const LEVELS = [
  { label: "Basic", value: "basic" },
  { label: "Pro", value: "pro" },
  { label: "Vip", value: "vip" },
];

const EMPTY_GENERATED = {
  title: "",
  description: "",
  quota: null as number | null,
  level: null as { label: string; value: string } | null,
  email: "",
  phone: "",
  price: null as number | null,
  starts_at: "",
  publish_at: "",
  is_active: true,
};

const EMPTY_SWAPPED = {
  website: "",
  office_phone: "",
  secret: "",
  opens_at: "",
  period: "",
  work_week: "",
  volume: null as number | null,
  score: null as number | null,
  nik: "",
  npwp: "",
  color: "#2563eb",
  size: "",
  is_featured: false,
};

interface Example<Values extends object> {
  title: string;
  /** Field di perintah `make:module`. */
  field: string;
  /** Halaman dokumentasinya, di bawah `/documentations/form/input-types`. */
  page: string;
  label?: string;
  render: (form: UseFormReturn<Values>) => ReactElement;
}

const GENERATED: Example<typeof EMPTY_GENERATED>[] = [
  {
    title: "Teks satu baris",
    field: "title:text:unique",
    page: "text",
    label: "Title",
    render: ({ register }) => <BaseTextInput name="title" autoComplete="off" registration={register("title")} />,
  },
  {
    title: "Teks beberapa baris",
    field: "description:textarea:optional",
    page: "textarea",
    label: "Description",
    render: ({ register }) => <BaseTextArea name="description" rows={3} registration={register("description")} />,
  },
  {
    title: "Email",
    field: "email:email:unique",
    page: "email",
    label: "Email",
    render: ({ register }) => <BaseTextInput name="email" type="email" autoComplete="off" registration={register("email")} />,
  },
  {
    title: "Nomor HP Indonesia",
    field: "phone:phone:optional",
    page: "phone-input",
    label: "Phone",
    render: ({ control }) => (
      <Controller
        name="phone"
        control={control}
        render={({ field }) => <BasePhoneInput inputRef={field.ref} value={field.value} onChange={field.onChange} />}
      />
    ),
  },
  {
    title: "Angka",
    field: "quota:number",
    page: "number",
    label: "Quota",
    render: ({ register }) => (
      <BaseNumberInput name="quota" step="any" registration={register("quota", { setValueAs: toNumber })} />
    ),
  },
  {
    title: "Rupiah",
    field: "price:rupiah",
    page: "rupiah-input",
    label: "Price",
    render: ({ control }) => (
      <Controller
        name="price"
        control={control}
        render={({ field }) => <BaseRupiahInput inputRef={field.ref} value={field.value} onChange={field.onChange} />}
      />
    ),
  },
  {
    title: "Pilihan",
    field: "level:select:basic/pro/vip",
    page: "select",
    label: "Level",
    render: ({ control }) => (
      <BaseSelectInput name="level" control={control} options={LEVELS} placeholder="Select level" />
    ),
  },
  {
    title: "Tanggal",
    field: "starts_at:date",
    page: "date",
    label: "Starts at",
    render: ({ register }) => <BaseDateInput name="starts_at" registration={register("starts_at")} />,
  },
  {
    title: "Tanggal dan jam",
    field: "publish_at:datetime",
    page: "datetime",
    label: "Publish at",
    render: ({ register }) => <BaseDateInput name="publish_at" type="datetime-local" registration={register("publish_at")} />,
  },
  {
    title: "Ya atau tidak",
    field: "is_active:switch",
    page: "switch",
    label: "Active",
    render: ({ control }) => <BaseSwitchInput name="is_active" control={control} label="Yes" />,
  },
];

const SWAPPED: (Example<typeof EMPTY_SWAPPED> & { code: string; note?: string })[] = [
  {
    title: "URL",
    field: "website:text",
    page: "url",
    label: "Website",
    render: ({ register }) => <BaseTextInput name="website" type="url" autoComplete="off" registration={register("website")} />,
    code: '<BaseTextInput name="website" type="url" registration={register("website")} />',
  },
  {
    title: "Telepon",
    field: "office_phone:text",
    page: "tel",
    label: "Office phone",
    render: ({ register }) => (
      <BaseTextInput name="office_phone" type="tel" autoComplete="off" registration={register("office_phone")} />
    ),
    code: '<BaseTextInput name="office_phone" type="tel" registration={register("office_phone")} />',
  },
  {
    title: "Password",
    field: "secret:text",
    page: "password",
    label: "Secret",
    render: ({ register }) => (
      <BasePasswordInput name="secret" autoComplete="new-password" registration={register("secret")} />
    ),
    code: '<BasePasswordInput name="secret" autoComplete="new-password" registration={register("secret")} />',
    note: "Hapus juga kolomnya dari List dan Detail, supaya tidak ikut tampil.",
  },
  {
    title: "Bulan",
    field: "period:text",
    page: "month",
    label: "Period",
    render: ({ register }) => <BaseDateInput name="period" type="month" registration={register("period")} />,
    code: '<BaseDateInput name="period" type="month" registration={register("period")} />',
  },
  {
    title: "Minggu",
    field: "work_week:text",
    page: "week",
    label: "Work week",
    render: ({ register }) => <BaseDateInput name="work_week" type="week" registration={register("work_week")} />,
    code: '<BaseDateInput name="work_week" type="week" registration={register("work_week")} />',
  },
  {
    title: "Jam",
    field: "opens_at:text",
    page: "time-picker",
    label: "Opens at",
    render: ({ control }) => (
      <Controller
        name="opens_at"
        control={control}
        render={({ field }) => <BaseTimePicker value={field.value} onChange={field.onChange} />}
      />
    ),
    code: "<BaseTimePicker value={field.value} onChange={field.onChange} />",
  },
  {
    title: "Warna",
    field: "color:text",
    page: "color-picker",
    label: "Color",
    render: ({ control }) => (
      <Controller
        name="color"
        control={control}
        render={({ field }) => <BaseColorPicker value={field.value} onChange={field.onChange} />}
      />
    ),
    code: "<BaseColorPicker value={field.value} onChange={field.onChange} />",
    note: 'Isi warna awalnya di EMPTY_VALUES, mis. color: "#2563eb".',
  },
  {
    title: "NIK",
    field: "nik:text:unique",
    page: "nik-input",
    render: ({ control }) => (
      <Controller
        name="nik"
        control={control}
        render={({ field }) => <BaseNikInput label="NIK" value={field.value} onChange={field.onChange} />}
      />
    ),
    code: '<BaseNikInput label="NIK" value={field.value} onChange={field.onChange} />',
  },
  {
    title: "NPWP",
    field: "npwp:text:unique",
    page: "npwp-input",
    render: ({ control }) => (
      <Controller
        name="npwp"
        control={control}
        render={({ field }) => <BaseNpwpInput label="NPWP" value={field.value} onChange={field.onChange} />}
      />
    ),
    code: '<BaseNpwpInput label="NPWP" value={field.value} onChange={field.onChange} />',
  },
  {
    title: "Slider",
    field: "volume:number",
    page: "slider",
    render: ({ control }) => (
      <Controller
        name="volume"
        control={control}
        render={({ field }) => <BaseSlider label="Volume" showValue value={field.value ?? 0} onChange={field.onChange} />}
      />
    ),
    code: '<BaseSlider label="Volume" showValue value={field.value ?? 0} onChange={field.onChange} />',
    note: "Isi volume: 0 di EMPTY_VALUES. Tanpa itu slider menunjukkan 0, tetapi nilainya masih kosong.",
  },
  {
    title: "Rating",
    field: "score:number",
    page: "rating",
    label: "Score",
    render: ({ control }) => <BaseRating name="score" control={control} />,
    code: '<BaseRating name="score" control={control} />',
  },
  {
    title: "Checkbox",
    field: "is_featured:switch",
    page: "checkbox",
    label: "Featured",
    render: ({ control }) => <BaseCheckbox name="is_featured" control={control} labelSecondary="Yes" />,
    code: '<BaseCheckbox name="is_featured" control={control} labelSecondary="Yes" />',
  },
  {
    title: "Radio",
    field: "size:text",
    page: "radio",
    label: "Size",
    render: ({ control }) => <BaseRadioGroup name="size" control={control} options={LEVELS} />,
    code: '<BaseRadioGroup name="size" control={control} options={SIZE_OPTIONS} />',
    note: "Mulai dari text, bukan select, karena nilai radio berupa teks biasa. Tulis sendiri SIZE_OPTIONS-nya.",
  },
];

const Code = ({ children }: { children: ReactNode }) => <code className="break-words text-xs">{children}</code>;

const ExampleCard = <Values extends object>({
  example: { title, field, page, label, render },
  form,
  children,
}: {
  example: Example<Values>;
  form: UseFormReturn<Values>;
  children?: ReactNode;
}) => (
  <li className="min-w-0 rounded-lg border border-gray-200 p-4 text-sm dark:border-white/10">
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h4 className="font-semibold">{title}</h4>
      <Link
        to={`/documentations/form/input-types/${page}`}
        aria-label={`Dokumentasi ${title}`}
        className="shrink-0 text-digital-blue-600 underline dark:text-digital-blue-300"
      >
        Dokumentasi
      </Link>
    </div>
    <UIFormField label={label}>{render(form)}</UIFormField>
    <p>
      Field: <Code>{field}</Code>
    </p>
    {children}
  </li>
);

const LIST_CLASS = "grid grid-cols-1 gap-4 xl:grid-cols-2";

/** Sepuluh tipe yang dikenal `make:module`, dengan input yang sama seperti hasilnya. */
export const GeneratedInputs = () => {
  const form = useForm({ defaultValues: EMPTY_GENERATED });

  return (
    <ul className={LIST_CLASS}>
      {GENERATED.map((example) => (
        <ExampleCard key={example.field} example={example} form={form} />
      ))}
    </ul>
  );
};

/** Input lain: dibuat dengan tipe terdekat, lalu diganti di form. */
export const SwappedInputs = () => {
  const form = useForm({ defaultValues: EMPTY_SWAPPED });

  return (
    <ul className={LIST_CLASS}>
      {SWAPPED.map((example) => (
        <ExampleCard key={example.field} example={example} form={form}>
          <p className="mt-2">
            Ganti dengan: <Code>{example.code}</Code>
          </p>
          {example.note && <p className="mt-2 text-gray-700 dark:text-gray-300">{example.note}</p>}
        </ExampleCard>
      ))}
    </ul>
  );
};
