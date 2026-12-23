import { Stack } from "@chakra-ui/react";

import BaseTag from "@/components/shared/atoms/BaseTag";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocMiscTag = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Input tag"
        description={
          <>
            <code>BaseTag</code> adalah input untuk banyak tag. Tekan <strong>Enter</strong> untuk menambah tag, dan
            klik ikon X pada tag untuk menghapusnya.
          </>
        }
        code={`import BaseTag from "@/components/shared/atoms/BaseTag";

<BaseTag
  value={["tag1", "tag2"]}
  placeholder="Tambah tag..."
  description="Tekan Enter untuk menambah tag"
/>`}
      >
        <BaseTag
          value={["React", "TypeScript"]}
          placeholder="Tambah tag..."
          description="Tekan Enter untuk menambah tag"
        />
      </DocExample>

      <DocExample
        title="2. Nilai awal dan teks"
        description={
          <>
            <code>value</code> dipakai sebagai nilai awal. <code>placeholder</code> dan <code>description</code>{" "}
            mengatur teks input dan teks bantuan di bawahnya.
          </>
        }
        code={`<BaseTag value={[]} placeholder="Keyword..." description="Maksimal ditentukan oleh tim" />`}
      >
        <BaseTag value={[]} placeholder="Keyword..." description="Ketik lalu tekan Enter" />
      </DocExample>

      <DocExample
        title="3. Catatan penggunaan"
        description="Batasan komponen saat ini."
        code={`// BaseTag memakai defaultValue (tidak terkontrol).
// Nilai akhir belum bisa dikirim ke form. Untuk form, gunakan
// TagsInput Chakra dengan value dan onValueChange.`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>value</code> hanya menjadi nilai awal, perubahan tidak dikembalikan ke parent.</li>
          <li>Label "Tags" masih tertulis tetap di dalam komponen.</li>
          <li>Untuk integrasi react-hook-form, pakai <code>TagsInput</code> Chakra langsung dengan <code>value</code> dan <code>onValueChange</code>.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscTag;
