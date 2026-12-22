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
    note: 'Halaman ini memakai "month".',
  },
  { name: "min, max", type: "Date | string", note: "Batas tanggal. Teks memakai format yang sama seperti nilainya." },
  { name: "registration", type: "UseFormRegisterReturn", note: "Hasil register() dari react-hook-form." },
];

const ConvertDemo = () => (
  <p className="text-sm">
    <code>"2026-01"</code> menjadi{" "}
    {parseDateInputValue("2026-01", "month")?.toLocaleDateString("id-ID", { dateStyle: "long" })}
  </p>
);

const DocInputMonth = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Untuk periode bulanan, mis. laporan atau gaji. Firefox desktop dan Safari di Mac belum punya pemilihnya, jadi
          input tampil sebagai kotak teks dengan contoh format.
        </>
      }
      code={`import { BaseDateInput } from "@/components/shared/atoms/BaseDateInput";

<UIFormField label="Periode">
  <BaseDateInput name="period" type="month" registration={register("period")} />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="period" label="Periode" defaultValue="2026-01">
          {({ register }) => <BaseDateInput name="period" registration={register()} type="month" />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Batas dan validasi"
      description="Periksa juga formatnya, karena di sebagian browser pengguna mengetiknya sendiri."
      code={`const schema = z.object({
  period: z
    .string()
    .regex(/^\\d{4}-(0[1-9]|1[0-2])$/, "Isi dengan format YYYY-MM")
    .refine((value) => value <= "2026-12", "Paling akhir Desember 2026"),
});

<BaseDateInput name="period" type="month" max="2026-12" registration={register("period")} />`}
    >
      <DemoGrid>
        <FieldDemo
          name="periodLimited"
          label="Periode"
          helperText="Sampai Desember 2026"
          isRequired
          defaultValue="2026-01"
          schema={z
            .string()
            .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Isi dengan format YYYY-MM")
            .refine((value) => value <= "2026-12", "Paling akhir Desember 2026")}
        >
          {({ register }) => (
            <BaseDateInput name="periodLimited" registration={register()} type="month" max="2026-12" />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Ubah ke Date"
      description="Hasilnya adalah tanggal 1 di bulan tersebut."
      code={`import { parseDateInputValue } from "@/components/shared/atoms/BaseDateInput/utils";

parseDateInputValue("2026-01", "month");               // 1 Januari 2026

const [year, month] = "2026-01".split("-").map(Number);  // [2026, 1]`}
    >
      <DemoGrid>
        <ConvertDemo />
      </DemoGrid>
    </DocExample>

    <DocExample
      title="4. Props"
      description={
        <>
          Pemilih bulan yang sama di semua browser ada di <DocLink to="form/datepicker">DatePicker</DocLink>.
        </>
      }
      code={`<BaseDateInput name="period" type="month" registration={register("period")} />`}
    >
      <DocPropsTable caption="BaseDateInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputMonth;
