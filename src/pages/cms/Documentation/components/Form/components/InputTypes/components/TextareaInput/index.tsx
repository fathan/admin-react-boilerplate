import { Stack } from "@chakra-ui/react";
import { z } from "zod";

import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field, juga dipakai sebagai id di luar UIFormField." },
  { name: "registration", type: "UseFormRegisterReturn", note: "Hasil register() dari react-hook-form." },
  { name: "rows", type: "number", note: "Jumlah baris awal." },
  { name: "autoresize", type: "boolean", defaultValue: "false", note: "Tinggi mengikuti isi." },
  { name: "...TextareaProps", type: "TextareaProps", note: "Semua prop Textarea dari Chakra." },
];

const DocInputTextarea = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          <code>BaseTextArea</code> untuk teks beberapa baris. Atur tinggi awalnya dengan <code>rows</code>.
        </>
      }
      code={`import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";

<UIFormField label="Alamat">
  <BaseTextArea name="address" registration={register("address")} rows={3} />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="address" label="Alamat" defaultValue="">
          {({ register }) => (
            <BaseTextArea name="address" registration={register()} rows={3} placeholder="Nama jalan, nomor, RT/RW" />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Validasi panjang"
      description={
        <>
          Tanpa <code>maxLength</code>, teks yang ditempel tidak terpotong diam-diam dan pengguna melihat pesan
          errornya.
        </>
      }
      code={`const schema = z.object({
  bio: z.string().trim().min(10, "Minimal 10 karakter").max(100, "Maksimal 100 karakter"),
});`}
    >
      <DemoGrid>
        <FieldDemo
          name="bio"
          label="Bio"
          helperText="10 sampai 100 karakter"
          isRequired
          defaultValue="Suka membaca dan bersepeda."
          schema={z.string().trim().min(10, "Minimal 10 karakter").max(100, "Maksimal 100 karakter")}
        >
          {({ register }) => <BaseTextArea name="bio" registration={register()} rows={3} />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Tinggi mengikuti isi"
      description={
        <>
          Isi <code>autoresize</code> supaya kotaknya bertambah tinggi saat diketik, dan <code>maxH</code> sebagai
          batasnya.
        </>
      }
      code={`<BaseTextArea name="note" registration={register("note")} autoresize maxH="10lh" />`}
    >
      <DemoGrid>
        <FieldDemo name="note" label="Catatan" defaultValue={"Baris pertama\nBaris kedua\nBaris ketiga"}>
          {({ register }) => <BaseTextArea name="note" registration={register()} autoresize maxH="10lh" />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="4. Props"
      description={
        <>
          Untuk teks dengan format tebal, daftar, atau gambar, pakai <DocLink to="form/editor">Editor</DocLink>.
        </>
      }
      code={`<BaseTextArea name="address" registration={register("address")} rows={3} />`}
    >
      <DocPropsTable caption="BaseTextArea" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputTextarea;
