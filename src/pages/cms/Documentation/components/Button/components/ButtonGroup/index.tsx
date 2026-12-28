import { IconButton, Stack } from "@chakra-ui/react";
import { AlignCenter, AlignLeft, AlignRight, ChevronDown, Copy, Pencil, Trash2 } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseButtonGroup from "@/components/shared/atoms/BaseButtonGroup";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import UIMenu from "@/components/shared/molecules/UIMenu";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const VARIANTS = ["solid", "subtle", "surface", "outline", "ghost", "plain"] as const;
const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
const COLOR_PALETTES = ["gray", "blue", "teal", "orange", "red"] as const;

const PROPS_ROWS: DocPropsRow[] = [
  { name: "ariaLabel", type: "string", defaultValue: "wajib diisi", note: "Nama grup untuk pembaca layar." },
  { name: "children", type: "ReactNode", note: "BaseButton, BaseIconButton, atau tombol Chakra." },
  { name: "variant", type: '"solid" | "subtle" | "surface" | "outline" | "ghost" | "plain"', defaultValue: '"solid"', note: "Berlaku untuk semua tombol di dalam grup." },
  { name: "size", type: '"2xs" sampai "2xl"', defaultValue: '"md"', note: "Berlaku untuk semua tombol di dalam grup." },
  { name: "colorPalette", type: "string", defaultValue: '"gray"', note: "Warna semua tombol." },
  { name: "attached", type: "boolean", defaultValue: "false", note: "Tombol menempel menjadi satu." },
  { name: "orientation", type: '"horizontal" | "vertical"', defaultValue: '"horizontal"', note: "Arah susunan." },
  { name: "isFullWidth", type: "boolean", defaultValue: "false", note: "Selebar kontainer, lebar tombol dibagi rata." },
  { name: "lainnya", type: "ButtonGroupProps", note: "Props ButtonGroup Chakra lain, mis. gap, wrap, dan justify." },
];

const DocButtonGroup = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Semua variant"
        description={
          <>
            <code>BaseButtonGroup</code> menerapkan <code>variant</code>, <code>size</code>, dan{" "}
            <code>colorPalette</code> ke semua tombol di dalamnya.
          </>
        }
        code={`import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseButtonGroup from "@/components/shared/atoms/BaseButtonGroup";

<BaseButtonGroup ariaLabel="Aksi dokumen" variant="outline">
  <BaseButton>Simpan</BaseButton>
  <BaseButton>Salin</BaseButton>
  <BaseButton>Hapus</BaseButton>
</BaseButtonGroup>`}
      >
        {VARIANTS.map((variant) => (
          <BaseButtonGroup key={variant} ariaLabel={`Grup ${variant}`} variant={variant} wrap="wrap">
            <BaseButton>{variant}</BaseButton>
            <BaseButton>Salin</BaseButton>
            <BaseButton>Hapus</BaseButton>
          </BaseButtonGroup>
        ))}
      </DocExample>

      <DocExample
        title="2. Attached"
        description={
          <>
            <code>attached</code> menyatukan tombol tanpa jarak, tersedia untuk semua variant.
          </>
        }
        code={`<BaseButtonGroup ariaLabel="Aksi dokumen" variant="outline" attached>
  <BaseButton>Simpan</BaseButton>
  <BaseButton>Salin</BaseButton>
  <BaseButton>Hapus</BaseButton>
</BaseButtonGroup>`}
      >
        {VARIANTS.map((variant) => (
          <BaseButtonGroup key={variant} ariaLabel={`Grup menempel ${variant}`} variant={variant} attached>
            <BaseButton>{variant}</BaseButton>
            <BaseButton>Salin</BaseButton>
            <BaseButton>Hapus</BaseButton>
          </BaseButtonGroup>
        ))}
      </DocExample>

      <DocExample
        title="3. Ukuran dan warna"
        description={
          <>
            Atur <code>size</code> dan <code>colorPalette</code> sekali di grup.
          </>
        }
        code={`<BaseButtonGroup ariaLabel="Navigasi" size="sm" variant="outline" attached>...</BaseButtonGroup>
<BaseButtonGroup ariaLabel="Navigasi" colorPalette="blue">...</BaseButtonGroup>`}
      >
        {SIZES.map((size) => (
          <BaseButtonGroup key={size} ariaLabel={`Ukuran ${size}`} size={size} variant="outline" attached>
            <BaseButton>{size}</BaseButton>
            <BaseButton>Berikutnya</BaseButton>
          </BaseButtonGroup>
        ))}
        {COLOR_PALETTES.map((colorPalette) => (
          <BaseButtonGroup key={colorPalette} ariaLabel={`Warna ${colorPalette}`} colorPalette={colorPalette} size="sm">
            <BaseButton>{colorPalette}</BaseButton>
            <BaseButton variant="outline">Batal</BaseButton>
          </BaseButtonGroup>
        ))}
      </DocExample>

      <DocExample
        title="4. Ikon dan tombol split"
        description={
          <>
            Gabungkan dengan <code>BaseIconButton</code> untuk toolbar, atau dengan <code>UIMenu</code> untuk tombol
            split.
          </>
        }
        code={`<BaseButtonGroup ariaLabel="Perataan teks" variant="outline" attached>
  <BaseIconButton ariaLabel="Rata kiri" icon={<AlignLeft />} />
  <BaseIconButton ariaLabel="Rata tengah" icon={<AlignCenter />} />
  <BaseIconButton ariaLabel="Rata kanan" icon={<AlignRight />} />
</BaseButtonGroup>

<BaseButtonGroup ariaLabel="Simpan" variant="outline" attached>
  <BaseButton>Simpan</BaseButton>
  <UIMenu
    placement="bottom-end"
    trigger={<IconButton aria-label="Pilihan simpan lainnya"><ChevronDown /></IconButton>}
    items={[{ value: "draft", label: "Simpan sebagai draf" }, { value: "copy", label: "Simpan salinan" }]}
  />
</BaseButtonGroup>`}
      >
        <BaseButtonGroup ariaLabel="Perataan teks" variant="outline" attached>
          <BaseIconButton ariaLabel="Rata kiri" icon={<AlignLeft />} />
          <BaseIconButton ariaLabel="Rata tengah" icon={<AlignCenter />} />
          <BaseIconButton ariaLabel="Rata kanan" icon={<AlignRight />} />
        </BaseButtonGroup>
        <BaseButtonGroup ariaLabel="Aksi baris" variant="subtle" size="sm">
          <BaseButton leftIcon={<Pencil />}>Ubah</BaseButton>
          <BaseButton leftIcon={<Copy />}>Salin</BaseButton>
          <BaseButton leftIcon={<Trash2 />} colorPalette="red">
            Hapus
          </BaseButton>
        </BaseButtonGroup>
        <BaseButtonGroup ariaLabel="Simpan" variant="outline" attached>
          <BaseButton>Simpan</BaseButton>
          <UIMenu
            placement="bottom-end"
            trigger={
              <IconButton aria-label="Pilihan simpan lainnya">
                <ChevronDown />
              </IconButton>
            }
            items={[
              { value: "draft", label: "Simpan sebagai draf" },
              { value: "copy", label: "Simpan salinan" },
            ]}
          />
        </BaseButtonGroup>
      </DocExample>

      <DocExample
        title="5. Vertikal dan lebar penuh"
        description={
          <>
            <code>orientation="vertical"</code> menyusun ke bawah. <code>isFullWidth</code> membagi lebar kontainer sama
            rata.
          </>
        }
        code={`<BaseButtonGroup ariaLabel="Menu" orientation="vertical" variant="outline" attached>...</BaseButtonGroup>
<BaseButtonGroup ariaLabel="Keputusan" isFullWidth>...</BaseButtonGroup>`}
      >
        <BaseButtonGroup ariaLabel="Menu" orientation="vertical" variant="outline" attached>
          <BaseButton>Profil</BaseButton>
          <BaseButton>Keamanan</BaseButton>
          <BaseButton>Notifikasi</BaseButton>
        </BaseButtonGroup>
        <BaseButtonGroup ariaLabel="Keputusan" isFullWidth>
          <BaseButton variant="outline">Tolak</BaseButton>
          <BaseButton colorPalette="primary">Setujui</BaseButton>
        </BaseButtonGroup>
      </DocExample>

      <DocExample
        title="6. Parameter"
        description="Semua props BaseButtonGroup."
        code={`// Tombol yang mengatur variant, size, atau colorPalette sendiri tidak ikut grup
<BaseButtonGroup ariaLabel="Aksi" variant="outline">
  <BaseButton>Ikut grup (outline)</BaseButton>
  <BaseButton variant="solid">Solid</BaseButton>
</BaseButtonGroup>`}
      >
        <DocPropsTable caption="Props BaseButtonGroup" rows={PROPS_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>
            Grup ini untuk kumpulan aksi. Untuk memilih satu dari beberapa opsi, pakai{" "}
            <code>BaseSegmentedControl</code>.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocButtonGroup;
