import { Stack } from "@chakra-ui/react";
import { z } from "zod";

import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field, juga dipakai sebagai id di luar UIFormField." },
  {
    name: "type",
    type: '"email"',
    defaultValue: '"text"',
    note: 'Isi "email" untuk halaman ini.',
  },
  { name: "registration", type: "UseFormRegisterReturn", note: "Hasil register() dari react-hook-form." },
  { name: "autoComplete", type: "string", note: 'Isi "email", atau "username" di halaman login.' },
];

const DocInputEmail = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Isi <code>type="email"</code> supaya keyboard HP menampilkan tombol <code>@</code> dan browser bisa mengisi
          otomatis.
        </>
      }
      code={`import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";

<UIFormField label="Email">
  <BaseTextInput
    name="email"
    type="email"
    registration={register("email")}
    placeholder="budi@example.com"
    autoComplete="email"
  />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="email" label="Email" defaultValue="">
          {({ register }) => (
            <BaseTextInput
              name="email"
              registration={register()}
              type="email"
              placeholder="budi@example.com"
              autoComplete="off"
            />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Validasi"
      description={
        <>
          Browser menerima alamat seperti <code>budi@kantor</code>, sedangkan zod menolaknya. Hapus <code>.com</code>{" "}
          untuk mencobanya.
        </>
      }
      code={`const schema = z.object({
  email: z.email("Email tidak valid"),
});

<UIFormField label="Email" error={errors.email?.message} isRequired>
  <BaseTextInput name="email" type="email" registration={register("email")} />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo
          name="emailValid"
          label="Email"
          isRequired
          defaultValue="budi@example.com"
          schema={z.email("Email tidak valid")}
        >
          {({ register }) => (
            <BaseTextInput name="emailValid" registration={register()} type="email" autoComplete="off" />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Props"
      description="Kepemilikan alamat hanya bisa dipastikan dengan mengirim email verifikasi."
      code={`<BaseTextInput name="email" type="email" registration={register("email")} />`}
    >
      <DocPropsTable caption="BaseTextInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputEmail;
