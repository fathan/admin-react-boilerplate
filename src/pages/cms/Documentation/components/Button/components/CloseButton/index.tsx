import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";

import BaseCloseButton from "@/components/shared/atoms/BaseCloseButton";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const VARIANTS = ["outline", "solid", "ghost", "subtle"] as const;
const SIZES = ["2xs", "xs", "sm", "md", "lg", "xl"] as const;

const DocButtonCloseButton = () => {
  const [tags, setTags] = useState(["React", "TypeScript", "Chakra UI"]);

  return (
    <Stack gap={6}>
      <DocExample
        title="Variant"
        description="Empat varian visual: outline (default), solid, ghost, dan subtle."
        code={`import BaseCloseButton from "@/components/shared/atoms/BaseCloseButton";

<BaseCloseButton variant="outline" />
<BaseCloseButton variant="solid" />
<BaseCloseButton variant="ghost" />
<BaseCloseButton variant="subtle" />`}
      >
        <div className="flex flex-row flex-wrap items-center gap-4">
          {VARIANTS.map((variant) => (
            <div key={variant} className="flex flex-col items-center gap-1">
              <BaseCloseButton variant={variant} aria-label={`Tutup (${variant})`} />
              <Text fontSize="xs" color="fg.muted">
                {variant}
              </Text>
            </div>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="Size"
        description="Enam ukuran dari 2xs sampai xl. Ukuran ikon ikut menyesuaikan."
        code={`<BaseCloseButton size="2xs" />
<BaseCloseButton size="xs" />
<BaseCloseButton size="sm" />
<BaseCloseButton size="md" />
<BaseCloseButton size="lg" />
<BaseCloseButton size="xl" />`}
      >
        <div className="flex flex-row flex-wrap items-center gap-4">
          {SIZES.map((size) => (
            <div key={size} className="flex flex-col items-center gap-1">
              <BaseCloseButton size={size} variant="solid" aria-label={`Tutup (${size})`} />
              <Text fontSize="xs" color="fg.muted">
                {size}
              </Text>
            </div>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="Disabled"
        description="Tombol nonaktif tidak bisa diklik."
        code={`<BaseCloseButton disabled />
<BaseCloseButton variant="solid" disabled />`}
      >
        <div className="flex flex-row flex-wrap items-center gap-4">
          <BaseCloseButton disabled aria-label="Tutup nonaktif" />
          <BaseCloseButton variant="solid" disabled aria-label="Tutup nonaktif solid" />
        </div>
      </DocExample>

      <DocExample
        title="Contoh: menghapus item"
        description="onClick diteruskan ke tombol. Klik X pada salah satu tag untuk menghapusnya."
        code={`const [tags, setTags] = useState(["React", "TypeScript", "Chakra UI"]);

{tags.map((tag) => (
  <div key={tag}>
    {tag}
    <BaseCloseButton
      size="2xs"
      aria-label={\`Hapus \${tag}\`}
      onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
    />
  </div>
))}`}
      >
        <div className="flex flex-row flex-wrap gap-2">
          {tags.map((tag) => (
            <div
              key={tag}
              className="flex items-center gap-1 rounded-md border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 py-1 pl-3 pr-1 text-sm"
            >
              {tag}
              <BaseCloseButton
                size="2xs"
                variant="ghost"
                aria-label={`Hapus ${tag}`}
                onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
              />
            </div>
          ))}
          {tags.length === 0 && (
            <Text fontSize="sm" color="fg.muted">
              Semua tag sudah dihapus.{" "}
              <button
                type="button"
                className="cursor-pointer text-primary-600 dark:text-primary-400 underline"
                onClick={() => setTags(["React", "TypeScript", "Chakra UI"])}
              >
                Reset
              </button>
            </Text>
          )}
        </div>
      </DocExample>
    </Stack>
  );
};

export default DocButtonCloseButton;
