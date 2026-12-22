import { Stack } from "@chakra-ui/react";

import { BaseSwitchInput } from "@/components/shared/atoms/BaseSwitchInput";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field di form." },
  { name: "control", type: "Control", note: "Wajib. Dari useForm()." },
  { name: "label", type: "string", note: "Teks di samping switch." },
  { name: "disabled", type: "boolean", defaultValue: "false", note: "Matikan switch." },
];

const DocInputSwitch = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Pakai <code>BaseSwitchInput</code> untuk pengaturan yang aktif atau nonaktif. Untuk persetujuan, pakai{" "}
          <DocLink to="form/input-types/checkbox">Checkbox</DocLink>.
        </>
      }
      code={`import { BaseSwitchInput } from "@/components/shared/atoms/BaseSwitchInput";

<BaseSwitchInput name="notify" control={control} label="Kirim notifikasi email" />`}
    >
      <DemoGrid>
        <FieldDemo name="notify" defaultValue={true}>
          {({ control }) => <BaseSwitchInput name="notify" control={control} label="Kirim notifikasi email" />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Nonaktif"
      description="Jelaskan alasannya di dekat switch, supaya pengguna tahu kenapa tidak bisa diubah."
      code={`<UIFormField helperText="Diatur oleh admin">
  <BaseSwitchInput name="twoFactor" control={control} label="Verifikasi dua langkah" disabled />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="twoFactor" helperText="Diatur oleh admin" defaultValue={true}>
          {({ control }) => (
            <BaseSwitchInput name="twoFactor" control={control} label="Verifikasi dua langkah" disabled />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Props"
      description="Nilainya boolean. Nilai kosong dianggap false."
      code={`<BaseSwitchInput name="notify" control={control} label="Notifikasi" />`}
    >
      <DocPropsTable caption="BaseSwitchInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputSwitch;
