import { useState } from "react";
import { Stack, Tag } from "@chakra-ui/react";

import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const INITIAL_TAGS = ["React", "TypeScript", "Chakra UI"];

const DocMiscChip = () => {
  const [tags, setTags] = useState(INITIAL_TAGS);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            Belum ada atom <code>BaseChip</code>. Contoh ini memakai <code>Tag</code> dari Chakra, yang fungsinya
            sama untuk menampilkan label kecil.
          </>
        }
        code={`import { Tag } from "@chakra-ui/react";

<Tag.Root>
  <Tag.Label>React</Tag.Label>
</Tag.Root>`}
      >
        <div className="flex flex-wrap gap-2">
          <Tag.Root>
            <Tag.Label>React</Tag.Label>
          </Tag.Root>
          <Tag.Root colorPalette="blue">
            <Tag.Label>Blue</Tag.Label>
          </Tag.Root>
        </div>
      </DocExample>

      <DocExample
        title="2. Variant"
        description={
          <>
            Atur <code>variant</code>: <code>subtle</code> (default), <code>solid</code>, <code>outline</code>.
          </>
        }
        code={`<Tag.Root variant="subtle">Subtle</Tag.Root>
<Tag.Root variant="solid">Solid</Tag.Root>
<Tag.Root variant="outline">Outline</Tag.Root>`}
      >
        <div className="flex flex-wrap gap-2">
          {(["subtle", "solid", "outline"] as const).map((variant) => (
            <Tag.Root key={variant} variant={variant} colorPalette="teal">
              <Tag.Label>{variant}</Tag.Label>
            </Tag.Root>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="3. Ukuran"
        description={
          <>
            Atur <code>size</code>: <code>sm</code>, <code>md</code> (default), atau <code>lg</code>.
          </>
        }
        code={`<Tag.Root size="sm">Kecil</Tag.Root>
<Tag.Root size="md">Sedang</Tag.Root>
<Tag.Root size="lg">Besar</Tag.Root>`}
      >
        <div className="flex flex-wrap items-center gap-2">
          {(["sm", "md", "lg"] as const).map((size) => (
            <Tag.Root key={size} size={size}>
              <Tag.Label>{size}</Tag.Label>
            </Tag.Root>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="4. Bisa dihapus"
        description={
          <>
            Tambahkan <code>Tag.CloseTrigger</code> agar pengguna bisa menghapus chip. Tombol <strong>Reset</strong>{" "}
            mengembalikan daftar awal.
          </>
        }
        code={`const [tags, setTags] = useState(["React", "TypeScript", "Chakra UI"]);

{tags.map((tag) => (
  <Tag.Root key={tag}>
    <Tag.Label>{tag}</Tag.Label>
    <Tag.CloseTrigger onClick={() => setTags((prev) => prev.filter((t) => t !== tag))} />
  </Tag.Root>
))}`}
      >
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Tag.Root key={tag} colorPalette="blue">
              <Tag.Label>{tag}</Tag.Label>
              <Tag.CloseTrigger
                aria-label={`Hapus ${tag}`}
                onClick={() => setTags((prev) => prev.filter((item) => item !== tag))}
              />
            </Tag.Root>
          ))}
          <button
            type="button"
            className="cursor-pointer text-sm text-blue-600 underline"
            onClick={() => setTags(INITIAL_TAGS)}
          >
            Reset
          </button>
        </div>
      </DocExample>
    </Stack>
  );
};

export default DocMiscChip;
