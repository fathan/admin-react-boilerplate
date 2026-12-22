import { Stack } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { BasePasswordInput } from "@/components/shared/atoms/BasePasswordInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field, juga dipakai sebagai id di luar UIFormField." },
  { name: "registration", type: "UseFormRegisterReturn", note: "Hasil register() dari react-hook-form." },
  { name: "defaultVisible", type: "boolean", defaultValue: "false", note: "Tampilkan isinya sejak awal." },
  { name: "autoComplete", type: "string", note: '"current-password" untuk login, "new-password" untuk password baru.' },
];

/** Nilainya sengaja tidak ditampilkan, tidak seperti demo lain. */
const PasswordDemo = () => {
  const { register, formState } = useForm({
    mode: "all",
    defaultValues: { newPassword: "" },
    resolver: zodResolver(z.object({ newPassword: z.string().min(8, "Minimal 8 karakter") })),
  });

  return (
    <UIFormField label="Password baru" error={formState.errors.newPassword?.message} isRequired>
      <BasePasswordInput name="newPassword" registration={register("newPassword")} autoComplete="new-password" />
    </UIFormField>
  );
};

const DocInputPassword = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          <code>BasePasswordInput</code> punya tombol mata untuk melihat isinya. Isi <code>autoComplete</code> supaya
          password manager bekerja dengan benar.
        </>
      }
      code={`import { BasePasswordInput } from "@/components/shared/atoms/BasePasswordInput";

// Login
<BasePasswordInput name="password" registration={register("password")} autoComplete="current-password" />

// Daftar atau ganti password
<BasePasswordInput name="password" registration={register("password")} autoComplete="new-password" />`}
    >
      <DemoGrid>
        <UIFormField label="Password">
          <BasePasswordInput name="password" autoComplete="new-password" />
        </UIFormField>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Validasi"
      description="Panjang password lebih penting daripada campuran simbol. Ketik kurang dari 8 karakter untuk melihat pesannya."
      code={`const schema = z.object({
  password: z.string().min(8, "Minimal 8 karakter"),
});`}
    >
      <DemoGrid>
        <PasswordDemo />
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Props"
      description={
        <>
          Untuk indikator kekuatan password, lihat{" "}
          <DocLink to="form/input-types/password-strength-input">Password Strength</DocLink>.
        </>
      }
      code={`<BasePasswordInput name="password" registration={register("password")} />`}
    >
      <DocPropsTable caption="BasePasswordInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputPassword;
