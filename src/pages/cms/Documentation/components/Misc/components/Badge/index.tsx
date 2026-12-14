import { Stack } from "@chakra-ui/react";

import BaseBadge from "@/components/shared/atoms/BaseBadge";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const COLORS = ["gray", "red", "orange", "yellow", "green", "teal", "blue", "cyan", "purple", "pink"] as const;
const VARIANTS = ["solid", "subtle", "outline", "surface", "plain"] as const;
const SIZES = ["xs", "sm", "md", "lg"] as const;

const StarIcon = () => (
  <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M10 0L12 7H20L14 11L16 18L10 14L4 18L6 11L0 7H8L10 0Z" />
  </svg>
);

const DocMiscBadge = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseBadge</code> menampilkan label kecil, misalnya status atau kategori.
          </>
        }
        code={`import BaseBadge from "@/components/shared/atoms/BaseBadge";

<BaseBadge colorPalette="blue">Baru</BaseBadge>`}
      >
        <div className="flex flex-wrap gap-2">
          <BaseBadge colorPalette="blue">Baru</BaseBadge>
          <BaseBadge colorPalette="green">Aktif</BaseBadge>
          <BaseBadge colorPalette="red">Ditolak</BaseBadge>
        </div>
      </DocExample>

      <DocExample
        title="2. Warna"
        description={
          <>
            <code>colorPalette</code> menerima sepuluh warna. Default-nya <code>gray</code>.
          </>
        }
        code={`<BaseBadge colorPalette="red">red</BaseBadge>
<BaseBadge colorPalette="green">green</BaseBadge>
// dan seterusnya untuk gray, orange, yellow, teal, blue, cyan, purple, pink`}
      >
        <div className="flex flex-wrap gap-2">
          {COLORS.map((color) => (
            <BaseBadge key={color} colorPalette={color}>
              {color}
            </BaseBadge>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="3. Variant"
        description={
          <>
            Lima variant: <code>subtle</code> (default), <code>solid</code>, <code>outline</code>,{" "}
            <code>surface</code>, dan <code>plain</code>.
          </>
        }
        code={`<BaseBadge variant="solid" colorPalette="teal">Solid</BaseBadge>
<BaseBadge variant="outline" colorPalette="teal">Outline</BaseBadge>`}
      >
        <div className="flex flex-wrap gap-2">
          {VARIANTS.map((variant) => (
            <BaseBadge key={variant} variant={variant} colorPalette="teal">
              {variant}
            </BaseBadge>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="4. Ukuran"
        description={
          <>
            Empat ukuran: <code>xs</code>, <code>sm</code> (default), <code>md</code>, dan <code>lg</code>.
          </>
        }
        code={`<BaseBadge size="xs">xs</BaseBadge>
<BaseBadge size="sm">sm</BaseBadge>
<BaseBadge size="md">md</BaseBadge>
<BaseBadge size="lg">lg</BaseBadge>`}
      >
        <div className="flex flex-wrap items-center gap-2">
          {SIZES.map((size) => (
            <BaseBadge key={size} size={size} colorPalette="purple" variant="solid">
              {size}
            </BaseBadge>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="5. Dengan ikon"
        description={
          <>
            Letakkan ikon di dalam <code>BaseBadge.Icon</code> agar jaraknya dengan teks ikut diatur otomatis.
          </>
        }
        code={`<BaseBadge colorPalette="orange" variant="solid">
  <BaseBadge.Icon>
    <StarIcon />
  </BaseBadge.Icon>
  Unggulan
</BaseBadge>`}
      >
        <div className="flex flex-wrap gap-2">
          <BaseBadge colorPalette="orange" variant="solid">
            <BaseBadge.Icon>
              <StarIcon />
            </BaseBadge.Icon>
            Unggulan
          </BaseBadge>
          <BaseBadge colorPalette="yellow" variant="outline">
            <BaseBadge.Icon>
              <StarIcon />
            </BaseBadge.Icon>
            Favorit
          </BaseBadge>
        </div>
      </DocExample>
    </Stack>
  );
};

export default DocMiscBadge;
