import { Stack } from "@chakra-ui/react";
import { z } from "zod";

import { BaseDateInput } from "@/components/shared/atoms/BaseDateInput";
import { parseDateInputValue } from "@/components/shared/atoms/BaseDateInput/utils";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field, juga dipakai sebagai id di luar UIFormField." },
  {
    name: "type",
    type: '"date" | "datetime-local" | "month" | "week"',
    defaultValue: '"date"',
    note: 'Halaman ini memakai "datetime-local".',
  },
  { name: "min, max", type: "Date | string", note: "Batas tanggal. Teks memakai format yang sama seperti nilainya." },
  { name: "registration", type: "UseFormRegisterReturn", note: "Hasil register() dari react-hook-form." },
];

const ConvertDemo = () => (
  <p className="text-sm">
    <code>"2026-01-17T09:30"</code> menjadi{" "}
    <code>{parseDateInputValue("2026-01-17T09:30", "datetime-local")?.toISOString()}</code>
  </p>
);

const DocInputDatetime = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Tanggal dan jam dalam satu input. HTML tidak punya <code>type="datetime"</code>; yang berlaku adalah{" "}
          <code>datetime-local</code>.
        </>
      }
      code={`import { BaseDateInput } from "@/components/shared/atoms/BaseDateInput";

<UIFormField label="Jadwal terbit">
  <BaseDateInput name="publishAt" type="datetime-local" registration={register("publishAt")} />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="publishAt" label="Jadwal terbit" defaultValue="2026-01-17T09:30">
          {({ register }) => <BaseDateInput name="publishAt" registration={register()} type="datetime-local" />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Batas dan validasi"
      description={
        <>
          Nilai <code>min</code> dan <code>max</code> juga memuat jam.
        </>
      }
      code={`const schema = z.object({
  publishAt: z
    .string()
    .min(1, "Wajib diisi")
    .refine((value) => value >= "2026-01-10T08:00", "Paling awal 10 Januari 2026 pukul 08.00"),
});

<BaseDateInput name="publishAt" type="datetime-local" min="2026-01-10T08:00" registration={register("publishAt")} />`}
    >
      <DemoGrid>
        <FieldDemo
          name="publishAtLimited"
          label="Jadwal terbit"
          helperText="Mulai 10 Januari 2026 pukul 08.00"
          isRequired
          defaultValue="2026-01-17T09:30"
          schema={z
            .string()
            .min(1, "Wajib diisi")
            .refine((value) => value >= "2026-01-10T08:00", "Paling awal 10 Januari 2026 pukul 08.00")}
        >
          {({ register }) => (
            <BaseDateInput
              name="publishAtLimited"
              registration={register()}
              type="datetime-local"
              min="2026-01-10T08:00"
            />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Ubah ke Date"
      description="Nilainya tidak membawa zona waktu. Ubah ke ISO (UTC) sebelum dikirim ke API."
      code={`import { parseDateInputValue, toDateInputValue } from "@/components/shared/atoms/BaseDateInput/utils";

// Ke API
const publishedAt = parseDateInputValue(values.publishAt, "datetime-local")?.toISOString();

// Dari API ke input
const publishAt = toDateInputValue(new Date(post.publishedAt), "datetime-local");`}
    >
      <DemoGrid>
        <ConvertDemo />
      </DemoGrid>
    </DocExample>

    <DocExample
      title="4. Props"
      description="Di dalam form, nilainya tetap teks. Ubah hanya saat mengirim atau menerima data."
      code={`<BaseDateInput name="publishAt" type="datetime-local" registration={register("publishAt")} />`}
    >
      <DocPropsTable caption="BaseDateInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputDatetime;
