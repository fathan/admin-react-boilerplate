import { Stack } from "@chakra-ui/react";
import { z } from "zod";

import { BaseNumberInput } from "@/components/shared/atoms/BaseNumberInput";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field, juga dipakai sebagai id di luar UIFormField." },
  { name: "registration", type: "UseFormRegisterReturn", note: "Hasil register() dari react-hook-form." },
  { name: "min, max", type: "number", note: "Batas untuk tombol panah." },
  { name: "step", type: "number | string", defaultValue: "1", note: "Selisih tiap langkah." },
  { name: "inputMode", type: "string", note: '"numeric" atau "decimal" untuk memilih keyboard HP.' },
];

const guestsSchema = z
  .number("Wajib diisi angka")
  .int("Harus bilangan bulat")
  .min(1, "Minimal 1")
  .max(10, "Maksimal 10");

const DocInputNumber = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Tambahkan <code>valueAsNumber</code> supaya nilainya angka, bukan teks. Input yang dikosongkan bernilai{" "}
          <code>NaN</code>.
        </>
      }
      code={`import { BaseNumberInput } from "@/components/shared/atoms/BaseNumberInput";

<BaseNumberInput name="qty" registration={register("qty", { valueAsNumber: true })} />`}
    >
      <DemoGrid>
        <FieldDemo name="qty" label="Jumlah" defaultValue={12}>
          {({ register }) => <BaseNumberInput name="qty" registration={register({ valueAsNumber: true })} />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Validasi batas"
      description={
        <>
          <code>min</code> dan <code>max</code> hanya membatasi tombol panah, jadi angka di luar batas tetap bisa
          diketik. Ulangi batasnya di zod.
        </>
      }
      code={`const schema = z.object({
  guests: z.number("Wajib diisi angka").int("Harus bilangan bulat").min(1, "Minimal 1").max(10, "Maksimal 10"),
});

<UIFormField label="Jumlah tamu" error={errors.guests?.message} isRequired>
  <BaseNumberInput name="guests" min={1} max={10} registration={register("guests", { valueAsNumber: true })} />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo
          name="guests"
          label="Jumlah tamu"
          helperText="1 sampai 10"
          isRequired
          defaultValue={2}
          schema={guestsSchema}
        >
          {({ register }) => (
            <BaseNumberInput name="guests" registration={register({ valueAsNumber: true })} min={1} max={10} />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Desimal"
      description={
        <>
          Isi <code>step</code> sesuai ketelitiannya. Tanpa itu, browser menganggap angka desimal tidak valid.
        </>
      }
      code={`<BaseNumberInput
  name="weight"
  min={0}
  step="0.01"
  inputMode="decimal"
  registration={register("weight", { valueAsNumber: true })}
/>`}
    >
      <DemoGrid>
        <FieldDemo name="weight" label="Berat (kg)" defaultValue={2.5}>
          {({ register }) => (
            <BaseNumberInput
              name="weight"
              registration={register({ valueAsNumber: true })}
              min={0}
              step="0.01"
              inputMode="decimal"
            />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="4. Props"
      description={
        <>
          Pakai hanya untuk jumlah. Untuk uang pakai <DocLink to="form/input-types/rupiah-input">Rupiah Input</DocLink>, dan untuk
          NIK pakai <DocLink to="form/input-types/nik-input">NIK Input</DocLink>.
        </>
      }
      code={`<BaseNumberInput name="qty" registration={register("qty", { valueAsNumber: true })} min={1} />`}
    >
      <DocPropsTable caption="BaseNumberInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputNumber;
