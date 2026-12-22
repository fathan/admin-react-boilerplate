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
    note: 'Halaman ini memakai "week".',
  },
  { name: "min, max", type: "Date | string", note: "Batas tanggal. Teks memakai format yang sama seperti nilainya." },
  { name: "registration", type: "UseFormRegisterReturn", note: "Hasil register() dari react-hook-form." },
];

const ConvertDemo = () => (
  <p className="text-sm">
    <code>"2026-W03"</code> menjadi{" "}
    {parseDateInputValue("2026-W03", "week")?.toLocaleDateString("id-ID", { dateStyle: "full" })}
  </p>
);

const DocInputWeek = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Nomor minggu menurut ISO: dimulai hari Senin, dan minggu ke-1 memuat Kamis pertama di tahun itu. Firefox
          desktop dan Safari di Mac belum punya pemilihnya, jadi input tampil sebagai kotak teks dengan contoh format.
        </>
      }
      code={`import { BaseDateInput } from "@/components/shared/atoms/BaseDateInput";

<UIFormField label="Minggu kerja">
  <BaseDateInput name="workWeek" type="week" registration={register("workWeek")} />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="workWeek" label="Minggu kerja" defaultValue="2026-W03">
          {({ register }) => <BaseDateInput name="workWeek" registration={register()} type="week" />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Batas dan validasi"
      description="Periksa juga formatnya, karena di sebagian browser pengguna mengetiknya sendiri."
      code={`const schema = z.object({
  workWeek: z
    .string()
    .regex(/^\\d{4}-W(0[1-9]|[1-4]\\d|5[0-3])$/, "Isi dengan format YYYY-Www")
    .refine((value) => value >= "2026-W02", "Paling awal minggu ke-2 tahun 2026"),
});

<BaseDateInput name="workWeek" type="week" min="2026-W02" registration={register("workWeek")} />`}
    >
      <DemoGrid>
        <FieldDemo
          name="workWeekLimited"
          label="Minggu kerja"
          helperText="Mulai minggu ke-2 tahun 2026"
          isRequired
          defaultValue="2026-W03"
          schema={z
            .string()
            .regex(/^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/, "Isi dengan format YYYY-Www")
            .refine((value) => value >= "2026-W02", "Paling awal minggu ke-2 tahun 2026")}
        >
          {({ register }) => (
            <BaseDateInput name="workWeekLimited" registration={register()} type="week" min="2026-W02" />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Ubah ke Date"
      description="Hasilnya adalah hari Senin di minggu tersebut."
      code={`import { endOfISOWeek } from "date-fns";
import { parseDateInputValue } from "@/components/shared/atoms/BaseDateInput/utils";

const start = parseDateInputValue("2026-W03", "week");   // Senin, 12 Januari 2026
const end = start && endOfISOWeek(start);                // Minggu, 18 Januari 2026`}
    >
      <DemoGrid>
        <ConvertDemo />
      </DemoGrid>
    </DocExample>

    <DocExample
      title="4. Props"
      description="Simpan nilainya apa adanya, atau simpan tanggal Seninnya jika backend tidak mengenal format minggu."
      code={`<BaseDateInput name="workWeek" type="week" registration={register("workWeek")} />`}
    >
      <DocPropsTable caption="BaseDateInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputWeek;
