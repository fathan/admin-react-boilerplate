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
    type: '"url"',
    defaultValue: '"text"',
    note: 'Isi "url" untuk halaman ini.',
  },
  { name: "registration", type: "UseFormRegisterReturn", note: "Hasil register() dari react-hook-form." },
  { name: "autoComplete", type: "string", note: 'Isi "url" untuk alamat website milik pengguna.' },
];

const DocInputUrl = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          HTML tidak punya <code>type="link"</code>; untuk alamat web pakai <code>type="url"</code>. Alamatnya harus
          lengkap dengan <code>https://</code>.
        </>
      }
      code={`import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";

<UIFormField label="Website">
  <BaseTextInput
    name="website"
    type="url"
    registration={register("website")}
    placeholder="https://example.com"
    autoComplete="url"
  />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="website" label="Website" defaultValue="">
          {({ register }) => (
            <BaseTextInput
              name="website"
              registration={register()}
              type="url"
              placeholder="https://example.com"
              autoComplete="off"
            />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Validasi"
      description="Batasi protokolnya, karena alamat seperti javascript: juga dianggap URL yang valid dan berbahaya jika dijadikan link."
      code={`const schema = z.object({
  website: z.url({ protocol: /^https$/, error: "Awali dengan https://" }),
});

<UIFormField label="Website" error={errors.website?.message} isRequired>
  <BaseTextInput name="website" type="url" registration={register("website")} />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo
          name="websiteValid"
          label="Website"
          isRequired
          defaultValue="https://example.com"
          schema={z.url({ protocol: /^https$/, error: "Awali dengan https://" })}
        >
          {({ register }) => (
            <BaseTextInput name="websiteValid" registration={register()} type="url" autoComplete="off" />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Props"
      description={
        <>
          Untuk menampilkan awalan <code>https://</code> di samping input, lihat{" "}
          <DocLink to="form/input-types/input-group">Input Group</DocLink>.
        </>
      }
      code={`<BaseTextInput name="website" type="url" registration={register("website")} />`}
    >
      <DocPropsTable caption="BaseTextInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputUrl;
