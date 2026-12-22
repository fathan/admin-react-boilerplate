import { Stack } from "@chakra-ui/react";
import { z } from "zod";

import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field, juga dipakai sebagai id di luar UIFormField." },
  {
    name: "type",
    type: '"tel"',
    defaultValue: '"text"',
    note: 'Isi "tel" untuk halaman ini.',
  },
  { name: "registration", type: "UseFormRegisterReturn", note: "Hasil register() dari react-hook-form." },
  { name: "autoComplete", type: "string", note: 'Isi "tel" untuk nomor milik pengguna.' },
];

const phoneSchema = z.string().regex(/^0\d{8,12}$/, "Awali dengan 0, total 9 sampai 13 angka");

const DocInputTel = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Isi <code>type="tel"</code> untuk menampilkan keyboard angka. Jangan pakai <code>number</code>, karena angka 0
          di depan akan hilang.
        </>
      }
      code={`import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";

<UIFormField label="Telepon">
  <BaseTextInput
    name="phone"
    type="tel"
    registration={register("phone")}
    placeholder="0812 0000 0000"
    autoComplete="tel"
  />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="phone" label="Telepon" defaultValue="">
          {({ register }) => (
            <BaseTextInput
              name="phone"
              registration={register()}
              type="tel"
              placeholder="0812 0000 0000"
              autoComplete="off"
            />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Validasi"
      description="Browser tidak memeriksa format telepon, jadi aturannya harus dibuat sendiri."
      code={`const schema = z.object({
  phone: z.string().regex(/^0\\d{8,12}$/, "Awali dengan 0, total 9 sampai 13 angka"),
});

<UIFormField label="Telepon" error={errors.phone?.message} isRequired>
  <BaseTextInput name="phone" type="tel" registration={register("phone")} />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="phoneValid" label="Telepon" isRequired defaultValue="081200000000" schema={phoneSchema}>
          {({ register }) => (
            <BaseTextInput name="phoneValid" registration={register()} type="tel" autoComplete="off" />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Props"
      description={
        <>
          Untuk nomor seluler Indonesia dengan awalan +62, pakai <DocLink to="form/input-types/phone-input">Phone Input</DocLink>.
        </>
      }
      code={`<BaseTextInput name="phone" type="tel" registration={register("phone")} />`}
    >
      <DocPropsTable caption="BaseTextInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputTel;
