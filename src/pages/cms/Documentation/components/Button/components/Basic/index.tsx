import { Button, Stack, Text } from "@chakra-ui/react";
import { ArrowRightFromLine, Mail } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const COLOR_PALETTES = ["teal", "blue", "orange", "red", "green"] as const;
const VARIANTS = ["solid", "subtle", "surface", "outline", "ghost", "plain"] as const;
const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;

const DocButtonBasic = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="Default"
        description={
          <>
            Button Chakra dengan <code>variant="solid"</code> dan <code>size="md"</code> sebagai default.
          </>
        }
        code={`import { Button } from "@chakra-ui/react";

<Button>Button</Button>`}
      >
        <div>
          <Button>Button</Button>
        </div>
      </DocExample>

      <DocExample
        title="Size"
        description="Lima ukuran: xs, sm, md, lg, dan xl."
        code={`<Button size="xs">Button (xs)</Button>
<Button size="sm">Button (sm)</Button>
<Button size="md">Button (md)</Button>
<Button size="lg">Button (lg)</Button>
<Button size="xl">Button (xl)</Button>`}
      >
        <div className="flex flex-row flex-wrap items-center gap-4">
          {SIZES.map((size) => (
            <Button key={size} size={size}>
              Button ({size})
            </Button>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="Variant"
        description="Enam variant untuk tingkat penekanan yang berbeda."
        code={`<Button variant="solid">Solid</Button>
<Button variant="subtle">Subtle</Button>
<Button variant="surface">Surface</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="plain">Plain</Button>`}
      >
        <div className="flex flex-row flex-wrap items-center gap-4">
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant}>
              {variant.charAt(0).toUpperCase() + variant.slice(1)}
            </Button>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="Color palette"
        description={
          <>
            Ubah warna dengan <code>colorPalette</code>. Berlaku untuk semua variant.
          </>
        }
        code={`<Button colorPalette="teal">Teal</Button>
<Button colorPalette="blue">Blue</Button>
<Button colorPalette="orange">Orange</Button>
<Button colorPalette="red">Red</Button>
<Button colorPalette="green">Green</Button>

<Button colorPalette="blue" variant="outline">Blue outline</Button>`}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-row flex-wrap items-center gap-3">
            {COLOR_PALETTES.map((palette) => (
              <Button key={palette} colorPalette={palette}>
                {palette.charAt(0).toUpperCase() + palette.slice(1)}
              </Button>
            ))}
          </div>
          <div className="flex flex-row flex-wrap items-center gap-3">
            {COLOR_PALETTES.map((palette) => (
              <Button key={palette} colorPalette={palette} variant="outline">
                {palette.charAt(0).toUpperCase() + palette.slice(1)}
              </Button>
            ))}
          </div>
        </div>
      </DocExample>

      <DocExample
        title="Ikon"
        description="Tambahkan ikon di kiri atau kanan label. Ukuran ikon mengikuti ukuran tombol."
        code={`import { Mail, ArrowRightFromLine } from "lucide-react";

<Button colorPalette="teal">
  <Mail /> Email
</Button>

<Button colorPalette="teal" variant="outline">
  Call us <ArrowRightFromLine />
</Button>`}
      >
        <div className="flex flex-row flex-wrap items-center gap-4">
          <Button colorPalette="teal">
            <Mail /> Email
          </Button>
          <Button colorPalette="teal" variant="outline">
            Call us <ArrowRightFromLine />
          </Button>
        </div>
      </DocExample>

      <DocExample
        title="Disabled"
        description="Tombol nonaktif tidak bisa diklik dan tampil redup. Berlaku untuk semua variant."
        code={`<Button disabled>Disabled</Button>
<Button disabled variant="outline">Disabled outline</Button>`}
      >
        <div className="flex flex-row flex-wrap items-center gap-4">
          <Button disabled>Disabled</Button>
          <Button disabled variant="outline">
            Disabled outline
          </Button>
        </div>
      </DocExample>

      <DocExample
        title="Lebar penuh"
        description={
          <>
            Gunakan <code>width="full"</code> agar tombol mengisi lebar parent, misalnya untuk tombol submit form.
          </>
        }
        code={`<Button width="full">Simpan</Button>`}
      >
        <Button width="full">Simpan</Button>
      </DocExample>

      <DocExample
        title="BaseButton (atom)"
        description={
          <>
            <code>BaseButton</code> adalah wrapper tipis di atas Button Chakra dengan default{" "}
            <code>variant="solid"</code> dan <code>size="md"</code>. Mendukung <code>leftIcon</code>,{" "}
            <code>rightIcon</code>, dan <code>isLoading</code> dengan <code>loadingText</code>.
          </>
        }
        code={`import BaseButton from "@/components/shared/atoms/BaseButton";

<BaseButton leftIcon={<Mail className="w-4 h-4" />}>Kirim email</BaseButton>
<BaseButton rightIcon={<ArrowRightFromLine className="w-4 h-4" />} variant="outline">
  Lanjut
</BaseButton>
<BaseButton isLoading loadingText="Menyimpan...">Simpan</BaseButton>
<BaseButton isLoading loadingText="Menyimpan..." variant="outline">Simpan</BaseButton>`}
      >
        <div className="flex flex-row flex-wrap items-center gap-4">
          <BaseButton leftIcon={<Mail className="h-4 w-4" />}>Kirim email</BaseButton>
          <BaseButton rightIcon={<ArrowRightFromLine className="h-4 w-4" />} variant="outline">
            Lanjut
          </BaseButton>
          <BaseButton isLoading loadingText="Menyimpan...">
            Simpan
          </BaseButton>
          <BaseButton isLoading loadingText="Menyimpan..." variant="outline">
            Simpan
          </BaseButton>
        </div>
        <Text fontSize="sm" color="gray.500">
          Tombol loading otomatis nonaktif selama proses berjalan.
        </Text>
      </DocExample>
    </Stack>
  );
};

export default DocButtonBasic;
