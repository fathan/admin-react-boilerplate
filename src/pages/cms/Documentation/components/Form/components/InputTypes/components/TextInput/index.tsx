import { Stack } from "@chakra-ui/react";
import { z } from "zod";

import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field, juga dipakai sebagai id di luar UIFormField." },
  { name: "type", type: "string", defaultValue: '"text"', note: "Tipe input HTML, mis. email, url, tel, atau search." },
  { name: "registration", type: "UseFormRegisterReturn", note: "Hasil register() dari react-hook-form." },
  { name: "maxLength", type: "number", note: "Batas jumlah karakter saat mengetik." },
  { name: "...InputProps", type: "InputProps", note: "Semua prop Input dari Chakra, mis. placeholder dan size." },
];

const usernameSchema = z
  .string()
  .trim()
  .min(3, "Minimal 3 karakter")
  .max(20, "Maksimal 20 karakter")
  .regex(/^[a-z0-9_]*$/, "Hanya huruf kecil, angka, dan garis bawah");

const DocInputText = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          <code>BaseTextInput</code> untuk teks satu baris. Bungkus dengan <code>UIFormField</code> supaya label,
          keterangan, dan pesan error terhubung ke input.
        </>
      }
      code={`import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";

const { register } = useForm({ defaultValues: { fullName: "" } });

<UIFormField label="Nama lengkap" helperText="Sesuai KTP">
  <BaseTextInput name="fullName" registration={register("fullName")} autoComplete="name" />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="fullName" label="Nama lengkap" helperText="Sesuai KTP" defaultValue="">
          {({ register }) => (
            <BaseTextInput name="fullName" registration={register()} placeholder="Budi Santoso" autoComplete="off" />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Validasi"
      description="Kosongkan atau isi satu huruf untuk melihat pesan errornya."
      code={`const schema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Minimal 3 karakter")
    .max(20, "Maksimal 20 karakter")
    .regex(/^[a-z0-9_]*$/, "Hanya huruf kecil, angka, dan garis bawah"),
});

<UIFormField label="Username" error={errors.username?.message} isRequired>
  <BaseTextInput name="username" registration={register("username")} />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo
          name="username"
          label="Username"
          helperText="Huruf kecil, angka, dan garis bawah"
          isRequired
          defaultValue="budi_s"
          schema={usernameSchema}
        >
          {({ register }) => <BaseTextInput name="username" registration={register()} autoComplete="off" />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Nonaktif dan hanya baca"
      description={
        <>
          Nilai <code>disabled</code> tidak ikut dikirim oleh form HTML dan tidak bisa difokus. Pakai{" "}
          <code>readOnly</code> jika isinya masih perlu disalin.
        </>
      }
      code={`<BaseTextInput name="code" defaultValue="INV-001" disabled />
<BaseTextInput name="code" defaultValue="INV-001" readOnly />`}
    >
      <DemoGrid>
        <UIFormField label="Nonaktif">
          <BaseTextInput name="codeDisabled" defaultValue="INV-001" disabled />
        </UIFormField>
        <UIFormField label="Hanya baca">
          <BaseTextInput name="codeReadOnly" defaultValue="INV-001" readOnly />
        </UIFormField>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="4. Props"
      description="Label dan pesan error bukan bagian dari atom ini, tetapi dari UIFormField."
      code={`<BaseTextInput name="city" registration={register("city")} maxLength={50} size="sm" />`}
    >
      <DocPropsTable caption="BaseTextInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputText;
