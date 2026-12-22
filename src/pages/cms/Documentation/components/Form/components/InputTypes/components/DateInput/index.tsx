import { Stack } from "@chakra-ui/react";
import { z } from "zod";

import { BaseDateInput } from "@/components/shared/atoms/BaseDateInput";
import { parseDateInputValue } from "@/components/shared/atoms/BaseDateInput/utils";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field, juga dipakai sebagai id di luar UIFormField." },
  {
    name: "type",
    type: '"date" | "datetime-local" | "month" | "week"',
    defaultValue: '"date"',
    note: 'Halaman ini memakai "date".',
  },
  { name: "min, max", type: "Date | string", note: "Batas tanggal. Teks memakai format yang sama seperti nilainya." },
  { name: "registration", type: "UseFormRegisterReturn", note: "Hasil register() dari react-hook-form." },
];

const ConvertDemo = () => (
  <p className="text-sm">
    <code>"2026-01-17"</code> menjadi{" "}
    {parseDateInputValue("2026-01-17")?.toLocaleDateString("id-ID", { dateStyle: "full" })}
  </p>
);

const DocInputDate = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Nilainya selalu <code>YYYY-MM-DD</code>, walaupun tampilannya mengikuti bahasa browser.
        </>
      }
      code={`import { BaseDateInput } from "@/components/shared/atoms/BaseDateInput";

<UIFormField label="Tanggal mulai">
  <BaseDateInput name="startDate" registration={register("startDate")} />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="startDate" label="Tanggal mulai" defaultValue="2026-01-17">
          {({ register }) => <BaseDateInput name="startDate" registration={register()} />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Batas dan validasi"
      description="Tanggal di luar batas tidak bisa dipilih dari kalender, tetapi masih bisa diketik. Karena formatnya urut, teksnya bisa langsung dibandingkan."
      code={`const schema = z.object({
  startDate: z
    .string()
    .min(1, "Wajib diisi")
    .refine((value) => value >= "2026-01-05" && value <= "2026-01-31", "Pilih 5 sampai 31 Januari 2026"),
});

<BaseDateInput name="startDate" min="2026-01-05" max="2026-01-31" registration={register("startDate")} />`}
    >
      <DemoGrid>
        <FieldDemo
          name="startDateLimited"
          label="Tanggal mulai"
          helperText="5 sampai 31 Januari 2026"
          isRequired
          defaultValue="2026-01-17"
          schema={z
            .string()
            .min(1, "Wajib diisi")
            .refine((value) => value >= "2026-01-05" && value <= "2026-01-31", "Pilih 5 sampai 31 Januari 2026")}
        >
          {({ register }) => (
            <BaseDateInput name="startDateLimited" registration={register()} min="2026-01-05" max="2026-01-31" />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Ubah ke Date"
      description={
        <>
          Jangan pakai <code>new Date("2026-01-17")</code>: teks itu dibaca sebagai UTC, sehingga tanggalnya bisa mundur
          sehari di sebagian zona waktu.
        </>
      }
      code={`import { parseDateInputValue, toDateInputValue } from "@/components/shared/atoms/BaseDateInput/utils";

parseDateInputValue("2026-01-17");          // Date, 17 Januari 2026 pukul 00.00 waktu lokal
toDateInputValue(new Date(2026, 0, 17));    // "2026-01-17"`}
    >
      <DemoGrid>
        <ConvertDemo />
      </DemoGrid>
    </DocExample>

    <DocExample
      title="4. Props"
      description={
        <>
          Untuk kalender yang tampilannya sama di semua browser atau rentang tanggal, pakai{" "}
          <DocLink to="form/datepicker">DatePicker</DocLink>.
        </>
      }
      code={`<BaseDateInput name="startDate" registration={register("startDate")} />`}
    >
      <DocPropsTable caption="BaseDateInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputDate;
