import { Stack } from "@chakra-ui/react";
import { z } from "zod";

import { BaseSelectInput } from "@/components/shared/atoms/BaseSelectInput";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field di form." },
  { name: "control", type: "Control", note: "Wajib. Dari useForm()." },
  { name: "options", type: "{ label, value }[]", note: "Wajib. Daftar pilihan." },
  { name: "placeholder", type: "string", defaultValue: '"Select option"', note: "Teks saat belum memilih." },
  { name: "multiple", type: "boolean", defaultValue: "false", note: "Boleh memilih lebih dari satu." },
];

const CITY_OPTIONS = [
  { label: "Bandung", value: "bdg" },
  { label: "Jakarta", value: "jkt" },
  { label: "Surabaya", value: "sby" },
];

const DocInputSelect = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Nilai <code>BaseSelectInput</code> adalah pilihan utuh, <code>{"{ label, value }"}</code>, bukan hanya{" "}
          <code>value</code>.
        </>
      }
      code={`import { BaseSelectInput } from "@/components/shared/atoms/BaseSelectInput";

const CITY_OPTIONS = [
  { label: "Bandung", value: "bdg" },
  { label: "Jakarta", value: "jkt" },
];

<UIFormField label="Kota">
  <BaseSelectInput name="city" control={control} options={CITY_OPTIONS} placeholder="Pilih kota" />
</UIFormField>

// Kirim value-nya saja ke API
const payload = { cityId: values.city?.value };`}
    >
      <DemoGrid>
        <FieldDemo name="city" label="Kota" defaultValue={null}>
          {({ control }) => (
            <BaseSelectInput name="city" control={control} options={CITY_OPTIONS} placeholder="Pilih kota" />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Beberapa pilihan"
      description={
        <>
          Dengan <code>multiple</code>, nilainya array. Hapus semua pilihan untuk melihat pesan errornya.
        </>
      }
      code={`const schema = z.object({
  branches: z.array(z.object({ label: z.string(), value: z.string() })).min(1, "Pilih minimal satu"),
});

<BaseSelectInput name="branches" control={control} options={CITY_OPTIONS} multiple />`}
    >
      <DemoGrid>
        <FieldDemo
          name="branches"
          label="Cabang"
          isRequired
          defaultValue={[CITY_OPTIONS[0]]}
          schema={z.array(z.object({ label: z.string(), value: z.string() })).min(1, "Pilih minimal satu")}
        >
          {({ control }) => (
            <BaseSelectInput
              name="branches"
              control={control}
              options={CITY_OPTIONS}
              placeholder="Pilih cabang"
              multiple
            />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Props"
      description={
        <>
          Untuk daftar panjang yang butuh pencarian atau data dari API, pakai{" "}
          <DocLink to="form/select2">Select2</DocLink>.
        </>
      }
      code={`<BaseSelectInput name="city" control={control} options={CITY_OPTIONS} />`}
    >
      <DocPropsTable caption="BaseSelectInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputSelect;
