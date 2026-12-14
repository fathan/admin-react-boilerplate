import { Field, Stack } from "@chakra-ui/react";

import BaseLabel from "@/components/shared/atoms/BaseLabel";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocMiscLabel = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseLabel</code> memberi label pada field. Isi teksnya sebagai children.
          </>
        }
        code={`import BaseLabel from "@/components/shared/atoms/BaseLabel";

<Field.Root>
  <BaseLabel>Email</BaseLabel>
  <input className="border rounded px-2 py-1" />
</Field.Root>`}
      >
        <Field.Root>
          <BaseLabel>Email</BaseLabel>
          <input className="rounded border px-2 py-1" />
        </Field.Root>
      </DocExample>

      <DocExample
        title="2. Wajib diisi"
        description={
          <>
            <code>isRequired</code> menampilkan tanda bintang merah setelah label.
          </>
        }
        code={`<BaseLabel isRequired>Nama lengkap</BaseLabel>`}
      >
        <Field.Root>
          <BaseLabel isRequired>Nama lengkap</BaseLabel>
          <input className="rounded border px-2 py-1" />
        </Field.Root>
      </DocExample>

      <DocExample
        title="3. Teks bantuan"
        description={
          <>
            <code>helper</code> menampilkan keterangan kecil di sebelah label.
          </>
        }
        code={`<BaseLabel helper="Opsional">Nama panggilan</BaseLabel>`}
      >
        <Field.Root>
          <BaseLabel helper="Opsional">Nama panggilan</BaseLabel>
          <input className="rounded border px-2 py-1" />
        </Field.Root>
      </DocExample>
    </Stack>
  );
};

export default DocMiscLabel;
