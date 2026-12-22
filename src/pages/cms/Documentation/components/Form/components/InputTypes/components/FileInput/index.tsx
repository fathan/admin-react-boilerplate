import { Stack } from "@chakra-ui/react";
import { z } from "zod";

import { BaseFileUpload } from "@/components/shared/atoms/BaseFileUpload";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field di form." },
  { name: "control", type: "Control", note: "Wajib. Dari useForm()." },
  { name: "accept", type: "string", note: 'Format yang diterima, mis. "image/*,.pdf".' },
  { name: "multiple", type: "boolean", defaultValue: "false", note: "Terima lebih dari satu file." },
  { name: "showPreview", type: "boolean", defaultValue: "false", note: "Tampilkan gambar kecil." },
  { name: "error", type: "string", note: "Beri garis merah. Pesannya ditampilkan UIFormField." },
];

const MAX_SIZE = 2 * 1024 * 1024;

const avatarSchema = z
  .instanceof(File, { error: "Pilih satu file" })
  .refine((file) => file.size <= MAX_SIZE, "Maksimal 2 MB");

const DocInputFile = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Satu file"
      description={
        <>
          <code>BaseFileUpload</code> menerima klik dan seret. Nilainya satu <code>File</code>, atau{" "}
          <code>undefined</code> jika kosong.
        </>
      }
      code={`import { BaseFileUpload } from "@/components/shared/atoms/BaseFileUpload";

<UIFormField label="Dokumen" helperText="PDF">
  <BaseFileUpload name="document" control={control} accept=".pdf" />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="document" label="Dokumen" helperText="PDF" defaultValue={undefined}>
          {({ control }) => <BaseFileUpload name="document" control={control} accept=".pdf" />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Beberapa gambar"
      description={
        <>
          Dengan <code>multiple</code>, nilainya <code>File[]</code> dan file baru ditambahkan ke daftar.
        </>
      }
      code={`<BaseFileUpload name="photos" control={control} accept="image/*" multiple showPreview />`}
    >
      <DemoGrid>
        <FieldDemo name="photos" label="Foto produk" defaultValue={[]}>
          {({ control }) => <BaseFileUpload name="photos" control={control} accept="image/*" multiple showPreview />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Validasi ukuran"
      description={
        <>Atom ini hanya menyaring format, jadi ukuran file diperiksa di zod. Backend tetap harus memeriksa keduanya.</>
      }
      code={`const MAX_SIZE = 2 * 1024 * 1024;

const schema = z.object({
  avatar: z.instanceof(File, { error: "Pilih satu file" }).refine((file) => file.size <= MAX_SIZE, "Maksimal 2 MB"),
});

<BaseFileUpload name="avatar" control={control} accept="image/*" error={errors.avatar?.message} />`}
    >
      <DemoGrid>
        <FieldDemo
          name="avatar"
          label="Foto profil"
          helperText="Gambar, maksimal 2 MB"
          isRequired
          defaultValue={undefined}
          schema={avatarSchema}
        >
          {({ control, error }) => (
            <BaseFileUpload name="avatar" control={control} accept="image/*" showPreview error={error} />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="4. Props"
      description={
        <>
          Cara mengirim file ke API ada di <DocLink to="integration-api/send-form-data">Send Form Data</DocLink>.
        </>
      }
      code={`<BaseFileUpload name="document" control={control} />`}
    >
      <DocPropsTable caption="BaseFileUpload" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputFile;
