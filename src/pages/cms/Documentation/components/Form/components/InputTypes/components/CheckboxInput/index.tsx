import { Stack } from "@chakra-ui/react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { BaseCheckbox } from "@/components/shared/atoms/BaseCheckbox";
import { CheckboxCardField } from "@/components/shared/molecules/UICheckboxCardField";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field di form." },
  { name: "control", type: "Control", note: "Wajib. Dari useForm()." },
  { name: "labelSecondary", type: "string", note: "Teks di samping kotak centang." },
];

const CHANNELS = [
  { value: "email", label: "Email", description: "Ringkasan harian" },
  { value: "sms", label: "SMS", description: "Hanya hal penting" },
];

/** Setiap kartu punya Field sendiri, jadi tidak dibungkus UIFormField seperti demo lain. */
const ChannelsDemo = () => {
  const { control } = useForm<{ channels: string[] }>({ defaultValues: { channels: ["email"] } });
  const channels = useWatch({ control, name: "channels" });

  return (
    <div role="group" aria-label="Notifikasi lewat" className="space-y-3">
      {CHANNELS.map((channel) => (
        <CheckboxCardField key={channel.value} name="channels" control={control} {...channel} />
      ))}
      <p className="text-xs text-gray-500 dark:text-gray-400">
        value: <code>{JSON.stringify(channels)}</code>
      </p>
    </div>
  );
};

const DocInputCheckbox = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Persetujuan"
      description={
        <>
          Nilai <code>BaseCheckbox</code> adalah <code>true</code> atau <code>false</code>. Centang lalu lepas untuk
          melihat pesan errornya.
        </>
      }
      code={`import { BaseCheckbox } from "@/components/shared/atoms/BaseCheckbox";

const schema = z.object({
  agree: z.boolean().refine((value) => value, "Centang untuk melanjutkan"),
});

<UIFormField error={errors.agree?.message}>
  <BaseCheckbox name="agree" control={control} labelSecondary="Saya setuju dengan syarat layanan" />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo
          name="agree"
          defaultValue={false}
          schema={z.boolean().refine((value) => value, "Centang untuk melanjutkan")}
        >
          {({ control }) => (
            <BaseCheckbox name="agree" control={control} labelSecondary="Saya setuju dengan syarat layanan" />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Beberapa pilihan"
      description={
        <>
          <code>CheckboxCardField</code> memakai atom <code>BaseCheckboxCard</code>. Jika nilai awalnya array, isinya
          adalah semua pilihan yang dicentang.
        </>
      }
      code={`import { CheckboxCardField } from "@/components/shared/molecules/UICheckboxCardField";

useForm({ defaultValues: { channels: ["email"] } });

<CheckboxCardField name="channels" control={control} value="email" label="Email" description="Ringkasan harian" />
<CheckboxCardField name="channels" control={control} value="sms" label="SMS" description="Hanya hal penting" />`}
    >
      <DemoGrid>
        <ChannelsDemo />
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Props"
      description={
        <>
          Untuk pengaturan aktif atau nonaktif, pakai <DocLink to="form/input-types/switch">Switch</DocLink>.
        </>
      }
      code={`<BaseCheckbox name="agree" control={control} labelSecondary="Saya setuju" />`}
    >
      <DocPropsTable caption="BaseCheckbox" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputCheckbox;
