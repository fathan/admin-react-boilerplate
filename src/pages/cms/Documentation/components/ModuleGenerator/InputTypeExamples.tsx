import type { ReactElement, ReactNode } from "react";
import { Controller, useForm, type UseFormReturn } from "react-hook-form";
import { Link } from "react-router-dom";

import CrudDatePicker from "@/components/fragments/Crud/CrudDatePicker";
import CrudDatesPicker from "@/components/fragments/Crud/CrudDatesPicker";
import CrudRelationSelect from "@/components/fragments/Crud/CrudRelationSelect";
import CrudSignatureInput from "@/components/fragments/Crud/CrudSignatureInput";
import CrudTagsInput from "@/components/fragments/Crud/CrudTagsInput";
import CrudUploadInput from "@/components/fragments/Crud/CrudUploadInput";
import BaseBadge, { type BaseBadgeProps } from "@/components/shared/atoms/BaseBadge";
import { BaseCheckbox } from "@/components/shared/atoms/BaseCheckbox";
import BaseColorPicker from "@/components/shared/atoms/BaseColorPicker";
import { BaseDateInput } from "@/components/shared/atoms/BaseDateInput";
import BaseNikInput from "@/components/shared/atoms/BaseNikInput";
import BaseNpwpInput from "@/components/shared/atoms/BaseNpwpInput";
import { BaseNumberInput } from "@/components/shared/atoms/BaseNumberInput";
import BasePhoneInput from "@/components/shared/atoms/BasePhoneInput";
import { BaseRadioGroup } from "@/components/shared/atoms/BaseRadioGroup";
import BaseRating from "@/components/shared/atoms/BaseRating";
import BaseRupiahInput from "@/components/shared/atoms/BaseRupiahInput";
import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";
import { BaseSelectInput } from "@/components/shared/atoms/BaseSelectInput";
import BaseSlider from "@/components/shared/atoms/BaseSlider";
import { BaseSwitchInput } from "@/components/shared/atoms/BaseSwitchInput";
import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import BaseTimePicker from "@/components/shared/atoms/BaseTimePicker";
import UIFormField from "@/components/shared/molecules/UIFormField";
import UITable from "@/components/shared/molecules/UITable";
import AppEditor from "@/components/shared/organisms/AppEditor";
import AppSelect2 from "@/components/shared/organisms/AppSelect2";
import { DOC_SECTION_CLASS } from "@/pages/cms/Documentation/components/Shared/DocToc";
import { toNumber } from "@/utils/form.utils";

type Option = { label: string; value: string };

const LEVELS: Option[] = [
  { label: "Basic", value: "basic" },
  { label: "Pro", value: "pro" },
];
const SIZES: Option[] = [
  { label: "Small", value: "small" },
  { label: "Large", value: "large" },
];

const CITIES: Option[] = ["Bandung", "Jakarta", "Medan", "Surabaya"].map((city) => ({
  label: city,
  value: city.toLowerCase(),
}));

const EMPTY_VALUES = {
  title: "",
  notes: "",
  body: "",
  email: "",
  website: "",
  phone: "",
  office_phone: "",
  nik: "",
  npwp: "",
  color: "#3b82f6",
  keywords: [] as string[],
  quota: null as number | null,
  price: null as number | null,
  volume: 0,
  score: null as number | null,
  starts_at: "",
  due_on: "",
  leave_dates: [] as string[],
  holidays: [] as string[],
  publish_at: "",
  opens_at: "",
  period: "",
  work_week: "",
  is_active: true,
  is_featured: false,
  level: null as Option | null,
  city: null as Option | null,
  branches: [] as Option[],
  size: "",
  mode: "",
  channels: [] as Option[],
  tag_id: null as number | null,
  photo: "",
  attachment: "",
  approval: "",
};

interface Example {
  title: string;
  /** Field di perintah `make:module`. Tipenya dicocokkan dengan generator oleh `scripts/make-module.test.mjs`. */
  field: string;
  /** Komponen yang dipasang di form, dan foldernya di bawah `src`. Ikut dicocokkan. */
  component: string;
  path: string;
  /** Yang dikirim ke dan diterima dari backend. */
  stored: string;
  /** Yang tampil di tabel. */
  list: string;
  /** Halaman dokumentasi inputnya, di bawah `/documentations`. */
  page: string;
  /** Kosong jika inputnya sudah punya label. */
  label?: string;
  render: (form: UseFormReturn<typeof EMPTY_VALUES>) => ReactElement;
}

/** Warnanya hanya membantu memindai; nama kelompoknya selalu ditulis. */
const GROUPS: { name: string; color: BaseBadgeProps["colorPalette"]; examples: Example[] }[] = [
  {
    name: "Teks",
    color: "blue",
    examples: [
      {
        title: "Teks satu baris",
        field: "title:text:unique",
        component: "BaseTextInput",
        path: "components/shared/atoms/BaseTextInput",
        stored: '"Kopi Gayo"',
        list: "Teks, ikut dicari",
        page: "form/input-types/text",
        label: "Title",
        render: ({ register }) => <BaseTextInput name="title" autoComplete="off" registration={register("title")} />,
      },
      {
        title: "Teks beberapa baris",
        field: "notes:textarea:optional",
        component: "BaseTextArea",
        path: "components/shared/atoms/BaseTextarea",
        stored: '"Baris satu\\nBaris dua"',
        list: "Tidak tampil, hanya di detail",
        page: "form/input-types/textarea",
        label: "Notes",
        render: ({ register }) => <BaseTextArea name="notes" rows={3} registration={register("notes")} />,
      },
      {
        title: "Editor",
        field: "body:richtext",
        component: "AppEditor",
        path: "components/shared/organisms/AppEditor",
        stored: '"[{\\"type\\":\\"paragraph\\",...}]" (JSON)',
        list: "Tidak tampil, hanya di detail",
        page: "form/editor",
        label: "Body",
        render: ({ control }) => (
          <Controller
            name="body"
            control={control}
            render={({ field }) => <AppEditor ariaLabel="Body" value={field.value} onChange={field.onChange} />}
          />
        ),
      },
      {
        title: "Email",
        field: "email:email:unique",
        component: "BaseTextInput",
        path: "components/shared/atoms/BaseTextInput",
        stored: '"budi@example.com"',
        list: "Teks, ikut dicari",
        page: "form/input-types/email",
        label: "Email",
        render: ({ register }) => (
          <BaseTextInput name="email" type="email" autoComplete="off" registration={register("email")} />
        ),
      },
      {
        title: "URL",
        field: "website:url:optional",
        component: "BaseTextInput",
        path: "components/shared/atoms/BaseTextInput",
        stored: '"https://example.com"',
        list: "Tautan",
        page: "form/input-types/url",
        label: "Website",
        render: ({ register }) => (
          <BaseTextInput name="website" type="url" autoComplete="off" registration={register("website")} />
        ),
      },
      {
        title: "Nomor HP Indonesia",
        field: "phone:phone",
        component: "BasePhoneInput",
        path: "components/shared/atoms/BasePhoneInput",
        stored: '"+6281234567890"',
        list: "Teks, ikut dicari",
        page: "form/input-types/phone-input",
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
        title: "Telepon lain",
        field: "office_phone:tel",
        component: "BaseTextInput",
        path: "components/shared/atoms/BaseTextInput",
        stored: '"021-5550123"',
        list: "Teks, ikut dicari",
        page: "form/input-types/tel",
        label: "Office phone",
        render: ({ register }) => (
          <BaseTextInput name="office_phone" type="tel" autoComplete="off" registration={register("office_phone")} />
        ),
      },
      {
        title: "NIK",
        field: "nik:nik:unique",
        component: "BaseNikInput",
        path: "components/shared/atoms/BaseNikInput",
        stored: '"3201123456780001"',
        list: "Teks, ikut dicari",
        page: "form/input-types/nik-input",
        label: "Nik",
        render: ({ control }) => (
          <Controller
            name="nik"
            control={control}
            render={({ field }) => <BaseNikInput inputRef={field.ref} value={field.value} onChange={field.onChange} />}
          />
        ),
      },
      {
        title: "NPWP",
        field: "npwp:npwp:optional",
        component: "BaseNpwpInput",
        path: "components/shared/atoms/BaseNpwpInput",
        stored: '"0123456789010001"',
        list: "Teks, ikut dicari",
        page: "form/input-types/npwp-input",
        label: "Npwp",
        render: ({ control }) => (
          <Controller
            name="npwp"
            control={control}
            render={({ field }) => <BaseNpwpInput ref={field.ref} value={field.value} onChange={field.onChange} />}
          />
        ),
      },
      {
        title: "Warna",
        field: "color:color",
        component: "BaseColorPicker",
        path: "components/shared/atoms/BaseColorPicker",
        stored: '"#3b82f6"',
        list: "Kotak warna dan kodenya",
        page: "form/input-types/color-picker",
        label: "Color",
        render: ({ control }) => (
          <Controller
            name="color"
            control={control}
            render={({ field }) => <BaseColorPicker value={field.value} onChange={field.onChange} />}
          />
        ),
      },
      {
        title: "Beberapa kata",
        field: "keywords:tags:optional",
        component: "CrudTagsInput",
        path: "components/fragments/Crud/CrudTagsInput",
        stored: '["promo", "baru"]',
        list: "promo, baru",
        page: "form/select2",
        render: ({ control }) => (
          <Controller
            name="keywords"
            control={control}
            render={({ field }) => (
              <CrudTagsInput name="keywords" label="Keywords" value={field.value} onChange={field.onChange} />
            )}
          />
        ),
      },
    ],
  },
  {
    name: "Angka",
    color: "green",
    examples: [
      {
        title: "Angka",
        field: "quota:number",
        component: "BaseNumberInput",
        path: "components/shared/atoms/BaseNumberInput",
        stored: "1500",
        list: "1.500",
        page: "form/input-types/number",
        label: "Quota",
        render: ({ register }) => (
          <BaseNumberInput name="quota" step="any" registration={register("quota", { setValueAs: toNumber })} />
        ),
      },
      {
        title: "Rupiah",
        field: "price:rupiah",
        component: "BaseRupiahInput",
        path: "components/shared/atoms/BaseRupiahInput",
        stored: "1500000",
        list: "Rp 1.500.000",
        page: "form/input-types/rupiah-input",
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
        title: "Slider",
        field: "volume:slider",
        component: "BaseSlider",
        path: "components/shared/atoms/BaseSlider",
        stored: "40",
        list: "40",
        page: "form/input-types/slider",
        label: "Volume",
        render: ({ control }) => (
          <Controller
            name="volume"
            control={control}
            render={({ field }) => <BaseSlider showValue value={field.value} onChange={field.onChange} />}
          />
        ),
      },
      {
        title: "Rating",
        field: "score:rating",
        component: "BaseRating",
        path: "components/shared/atoms/BaseRating",
        stored: "4",
        list: "4 / 5",
        page: "form/input-types/rating",
        label: "Score",
        render: ({ control }) => <BaseRating name="score" control={control} />,
      },
    ],
  },
  {
    name: "Waktu",
    color: "purple",
    examples: [
      {
        title: "Tanggal",
        field: "starts_at:date",
        component: "BaseDateInput",
        path: "components/shared/atoms/BaseDateInput",
        stored: '"2026-01-15"',
        list: "15 Jan 2026, ada filter",
        page: "form/input-types/date",
        label: "Starts at",
        render: ({ register }) => <BaseDateInput name="starts_at" registration={register("starts_at")} />,
      },
      {
        title: "Tanggal dengan AppDatePicker",
        field: "due_on:datepicker",
        component: "CrudDatePicker",
        path: "components/fragments/Crud/CrudDatePicker",
        stored: '"2026-01-15"',
        list: "15 Jan 2026, ada filter",
        page: "form/datepicker",
        render: ({ control }) => (
          <Controller
            name="due_on"
            control={control}
            render={({ field }) => (
              <CrudDatePicker name="due_on" label="Due on" value={field.value} onChange={field.onChange} />
            )}
          />
        ),
      },
      {
        title: "Rentang tanggal",
        field: "leave_dates:daterange",
        component: "CrudDatesPicker",
        path: "components/fragments/Crud/CrudDatesPicker",
        stored: '["2026-01-10", "2026-01-15"]',
        list: "10 Jan 2026 – 15 Jan 2026",
        page: "form/datepicker",
        render: ({ control }) => (
          <Controller
            name="leave_dates"
            control={control}
            render={({ field }) => (
              <CrudDatesPicker
                name="leave_dates"
                label="Leave dates"
                mode="range"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        ),
      },
      {
        title: "Beberapa tanggal",
        field: "holidays:dates:optional",
        component: "CrudDatesPicker",
        path: "components/fragments/Crud/CrudDatesPicker",
        stored: '["2026-01-01", "2026-03-20"]',
        list: "1 Jan 2026, 20 Mar 2026",
        page: "form/datepicker",
        render: ({ control }) => (
          <Controller
            name="holidays"
            control={control}
            render={({ field }) => (
              <CrudDatesPicker
                name="holidays"
                label="Holidays"
                mode="multiple"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        ),
      },
      {
        title: "Tanggal dan jam",
        field: "publish_at:datetime",
        component: "BaseDateInput",
        path: "components/shared/atoms/BaseDateInput",
        stored: '"2026-01-15T03:00:00.000Z" (UTC)',
        list: "15 Jan 2026, 10:00, ada filter",
        page: "form/input-types/datetime",
        label: "Publish at",
        render: ({ register }) => (
          <BaseDateInput name="publish_at" type="datetime-local" registration={register("publish_at")} />
        ),
      },
      {
        title: "Jam",
        field: "opens_at:time",
        component: "BaseTimePicker",
        path: "components/shared/atoms/BaseTimePicker",
        stored: '"09:30"',
        list: "09:30",
        page: "form/input-types/time-picker",
        label: "Opens at",
        render: ({ control }) => (
          <Controller
            name="opens_at"
            control={control}
            render={({ field }) => <BaseTimePicker value={field.value} onChange={field.onChange} />}
          />
        ),
      },
      {
        title: "Bulan",
        field: "period:month",
        component: "BaseDateInput",
        path: "components/shared/atoms/BaseDateInput",
        stored: '"2026-01"',
        list: "2026-01",
        page: "form/input-types/month",
        label: "Period",
        render: ({ register }) => <BaseDateInput name="period" type="month" registration={register("period")} />,
      },
      {
        title: "Minggu",
        field: "work_week:week",
        component: "BaseDateInput",
        path: "components/shared/atoms/BaseDateInput",
        stored: '"2026-W03"',
        list: "2026-W03",
        page: "form/input-types/week",
        label: "Work week",
        render: ({ register }) => <BaseDateInput name="work_week" type="week" registration={register("work_week")} />,
      },
    ],
  },
  {
    name: "Pilihan",
    color: "orange",
    examples: [
      {
        title: "Tombol geser",
        field: "is_active:switch",
        component: "BaseSwitchInput",
        path: "components/shared/atoms/BaseSwitchInput",
        stored: "true",
        list: "Badge Yes/No, ada filter",
        page: "form/input-types/switch",
        label: "Active",
        render: ({ control }) => <BaseSwitchInput name="is_active" control={control} label="Yes" />,
      },
      {
        title: "Checkbox",
        field: "is_featured:checkbox",
        component: "BaseCheckbox",
        path: "components/shared/atoms/BaseCheckbox",
        stored: "false",
        list: "Badge Yes/No, ada filter",
        page: "form/input-types/checkbox",
        label: "Featured",
        render: ({ control }) => <BaseCheckbox name="is_featured" control={control} labelSecondary="Yes" />,
      },
      {
        title: "Select",
        field: "level:select:basic/pro",
        component: "BaseSelectInput",
        path: "components/shared/atoms/BaseSelectInput",
        stored: '"basic"',
        list: "Basic, ada filter",
        page: "form/input-types/select",
        label: "Level",
        render: ({ control }) => (
          <BaseSelectInput name="level" control={control} options={LEVELS} placeholder="Select level" />
        ),
      },
      {
        title: "Select2",
        field: "city:select2:bandung/jakarta/medan/surabaya",
        component: "AppSelect2",
        path: "components/shared/organisms/AppSelect2",
        stored: '"bandung"',
        list: "Bandung, ada filter",
        page: "form/select2",
        render: ({ control }) => (
          <AppSelect2 name="city" label="City" control={control} options={CITIES} placeholder="Select city" />
        ),
      },
      {
        title: "Select2, beberapa pilihan",
        field: "branches:multiselect2:bandung/jakarta/medan/surabaya",
        component: "AppSelect2",
        path: "components/shared/organisms/AppSelect2",
        stored: '["bandung", "medan"]',
        list: "Bandung, Medan",
        page: "form/select2",
        render: ({ control }) => (
          <AppSelect2
            name="branches"
            label="Branches"
            control={control}
            options={CITIES}
            multiple
            placeholder="Select branches"
          />
        ),
      },
      {
        title: "Radio",
        field: "size:radio:small/large",
        component: "BaseRadioGroup",
        path: "components/shared/atoms/BaseRadioGroup",
        stored: '"small"',
        list: "Small, ada filter",
        page: "form/input-types/radio",
        label: "Size",
        render: ({ control }) => <BaseRadioGroup name="size" control={control} options={SIZES} />,
      },
      {
        title: "Tombol berjajar",
        field: "mode:segmented:small/large",
        component: "BaseSegmentedControl",
        path: "components/shared/atoms/BaseSegmentedControl",
        stored: '"small"',
        list: "Small, ada filter",
        page: "form/input-types/segmented-control",
        label: "Mode",
        render: ({ control }) => (
          <Controller
            name="mode"
            control={control}
            render={({ field }) => (
              <BaseSegmentedControl ariaLabel="Mode" options={SIZES} value={field.value} onChange={field.onChange} />
            )}
          />
        ),
      },
      {
        title: "Beberapa pilihan",
        field: "channels:multiselect:basic/pro",
        component: "BaseSelectInput",
        path: "components/shared/atoms/BaseSelectInput",
        stored: '["basic", "pro"]',
        list: "Basic, Pro",
        page: "form/input-types/select",
        label: "Channels",
        render: ({ control }) => (
          <BaseSelectInput name="channels" control={control} options={LEVELS} multiple placeholder="Select channels" />
        ),
      },
      {
        title: "Data dari modul lain",
        field: "tag_id:relation:tags",
        component: "CrudRelationSelect",
        path: "components/fragments/Crud/CrudRelationSelect",
        stored: "7",
        list: "Nama datanya",
        page: "form/select2",
        render: ({ control }) => (
          <Controller
            name="tag_id"
            control={control}
            render={({ field }) => (
              <CrudRelationSelect
                name="tag_id"
                label="Tag"
                endpoint="/cms/tags"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        ),
      },
    ],
  },
  {
    name: "File",
    color: "pink",
    examples: [
      {
        title: "Gambar",
        field: "photo:image",
        component: "CrudUploadInput",
        path: "components/fragments/Crud/CrudUploadInput",
        stored: '"https://.../foto.png"',
        list: "Gambar kecil",
        page: "form/input-types/file",
        label: "Photo",
        render: ({ control }) => (
          <Controller
            name="photo"
            control={control}
            render={({ field }) => (
              <CrudUploadInput name="photo" label="Photo" isImage value={field.value} onChange={field.onChange} />
            )}
          />
        ),
      },
      {
        title: "File",
        field: "attachment:file:optional",
        component: "CrudUploadInput",
        path: "components/fragments/Crud/CrudUploadInput",
        stored: '"https://.../kontrak.pdf"',
        list: "Tautan Open",
        page: "form/input-types/file",
        label: "Attachment",
        render: ({ control }) => (
          <Controller
            name="attachment"
            control={control}
            render={({ field }) => (
              <CrudUploadInput name="attachment" label="Attachment" value={field.value} onChange={field.onChange} />
            )}
          />
        ),
      },
      {
        title: "Tanda tangan",
        field: "approval:signature",
        component: "CrudSignatureInput",
        path: "components/fragments/Crud/CrudSignatureInput",
        stored: '"data:image/png;base64,..."',
        list: "Tidak tampil, hanya di detail",
        page: "form/input-types/signature-pad",
        render: ({ control }) => (
          <Controller
            name="approval"
            control={control}
            render={({ field }) => <CrudSignatureInput label="Approval" value={field.value} onChange={field.onChange} />}
          />
        ),
      },
    ],
  },
];

const Code = ({ children }: { children: ReactNode }) => <code className="break-words text-xs">{children}</code>;

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex gap-2">
    <dt className="w-20 shrink-0 text-gray-600 dark:text-gray-400">{label}</dt>
    <dd className="min-w-0 break-words">{children}</dd>
  </div>
);

const getType = (field: string) => field.split(":")[1]!;
/** `id` kartu contohnya, supaya bisa dilompati dari tabel. */
const getCardId = (field: string) => `tipe-${getType(field)}`;

const ROWS = GROUPS.flatMap(({ name, color, examples }) =>
  examples.map((example) => ({ ...example, type: getType(example.field), group: name, color }))
);

/** Tipe field, komponen yang dipasang di form, dan letak filenya. */
export const InputTypeTable = () => (
  <UITable
    caption="Tipe dan komponennya"
    size="sm"
    rowKey="type"
    data={ROWS}
    columns={[
      {
        key: "type",
        header: "Tipe",
        isWrapped: true,
        cell: ({ type, field, title }) => (
          <>
            <Link
              to={{ hash: getCardId(field) }}
              aria-label={`Lihat contoh ${type}`}
              className="text-digital-blue-600 underline dark:text-digital-blue-300"
            >
              <Code>{type}</Code>
            </Link>
            <span className="block text-gray-600 dark:text-gray-400">{title}</span>
          </>
        ),
      },
      { key: "group", header: "Fungsi", cell: ({ group, color }) => <BaseBadge colorPalette={color}>{group}</BaseBadge> },
      {
        key: "component",
        header: "Komponen dan lokasinya",
        isWrapped: true,
        cell: ({ component, path }) => (
          <>
            <Code>{component}</Code>
            <span className="block text-gray-600 dark:text-gray-400">
              <Code>src/{path}</Code>
            </span>
          </>
        ),
      },
    ]}
  />
);

/** Semua tipe yang dikenal `make:module`, dengan input yang sama seperti hasilnya. */
export const InputTypeExamples = () => {
  const form = useForm({ defaultValues: EMPTY_VALUES });

  return (
    <>
      {GROUPS.map(({ name, color, examples }) => (
        <section key={name} aria-label={`Tipe ${name}`}>
          <h3 className="mb-3">
            <BaseBadge colorPalette={color} size="lg">{name}</BaseBadge>
          </h3>
          <ul className="grid grid-cols-1 gap-4 xl:grid-cols-1">
            {examples.map(({ title, field, component, stored, list, page, label, render }) => (
              <li key={field} id={getCardId(field)} className={`${DOC_SECTION_CLASS} min-w-0 rounded-lg border border-gray-200 p-4 text-sm dark:border-white/10`}>
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <h4 className="font-semibold">{title}</h4>
                  <Link
                    to={`/documentations/${page}`}
                    aria-label={`Dokumentasi ${title}`}
                    className="shrink-0 text-digital-blue-600 underline dark:text-digital-blue-300"
                  >
                    Dokumentasi
                  </Link>
                </div>
                {label ? <UIFormField label={label}>{render(form)}</UIFormField> : render(form)}
                <dl className="space-y-1">
                  <Row label="Field">
                    <Code>{field}</Code>
                  </Row>
                  <Row label="Komponen">
                    <Code>{component}</Code>
                  </Row>
                  <Row label="Disimpan">
                    <Code>{stored}</Code>
                  </Row>
                  <Row label="Di tabel">{list}</Row>
                </dl>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
};
