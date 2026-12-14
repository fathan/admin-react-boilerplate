import { Stack, Text } from "@chakra-ui/react";
import { Plus, Save, Trash2, User, Users } from "lucide-react";

import BaseIcon from "@/components/shared/atoms/BaseIcon";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import BaseTooltip from "@/components/shared/atoms/BaseTooltip";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

import IconGallery from "./IconGallery";

const VARIANTS = ["solid", "subtle", "surface", "outline", "ghost", "plain"] as const;
const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
const PALETTES = ["blue", "teal", "green", "orange", "red"] as const;

const DocButtonIconButton = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="Variant"
        description="Tombol hanya berisi ikon, jadi wajib punya ariaLabel. Enam varian tersedia."
        code={`import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import BaseIcon from "@/components/shared/atoms/BaseIcon";
import { User } from "lucide-react";

<BaseIconButton ariaLabel="Profil" variant="solid" icon={<BaseIcon icon={User} />} />
<BaseIconButton ariaLabel="Profil" variant="ghost" icon={<BaseIcon icon={User} />} />`}
      >
        <div className="flex flex-row flex-wrap items-center gap-3">
          {VARIANTS.map((variant) => (
            <BaseIconButton
              key={variant}
              ariaLabel={`Profil (${variant})`}
              variant={variant}
              icon={<BaseIcon icon={User} />}
            />
          ))}
        </div>
      </DocExample>

      <DocExample
        title="Size"
        description="Lima ukuran: xs, sm, md, lg, dan xl."
        code={`<BaseIconButton ariaLabel="Pengguna" size="xs" icon={<BaseIcon icon={Users} />} />
<BaseIconButton ariaLabel="Pengguna" size="sm" icon={<BaseIcon icon={Users} />} />
<BaseIconButton ariaLabel="Pengguna" size="md" icon={<BaseIcon icon={Users} />} />
<BaseIconButton ariaLabel="Pengguna" size="lg" icon={<BaseIcon icon={Users} />} />
<BaseIconButton ariaLabel="Pengguna" size="xl" icon={<BaseIcon icon={Users} />} />`}
      >
        <div className="flex flex-row flex-wrap items-center gap-3">
          {SIZES.map((size) => (
            <BaseIconButton
              key={size}
              ariaLabel={`Pengguna (${size})`}
              size={size}
              icon={<BaseIcon icon={Users} />}
            />
          ))}
        </div>
      </DocExample>

      <DocExample
        title="Color palette"
        description={
          <>
            Gunakan <code>colorPalette</code> untuk mengubah warna, dikombinasikan dengan varian apa pun.
          </>
        }
        code={`<BaseIconButton ariaLabel="Simpan" colorPalette="teal" icon={<BaseIcon icon={Save} />} />
<BaseIconButton ariaLabel="Hapus" colorPalette="red" variant="outline" icon={<BaseIcon icon={Trash2} />} />`}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-row flex-wrap items-center gap-3">
            {PALETTES.map((palette) => (
              <BaseIconButton
                key={palette}
                ariaLabel={`Simpan (${palette})`}
                colorPalette={palette}
                icon={<BaseIcon icon={Save} />}
              />
            ))}
          </div>
          <div className="flex flex-row flex-wrap items-center gap-3">
            {PALETTES.map((palette) => (
              <BaseIconButton
                key={palette}
                ariaLabel={`Hapus (${palette})`}
                colorPalette={palette}
                variant="outline"
                icon={<BaseIcon icon={Trash2} />}
              />
            ))}
          </div>
        </div>
      </DocExample>

      <DocExample
        title="Disabled dan loading"
        description={
          <>
            <code>isDisabled</code> menonaktifkan tombol. <code>loading</code> menampilkan spinner dan mengganti
            ikon sementara proses berjalan.
          </>
        }
        code={`<BaseIconButton ariaLabel="Tambah" isDisabled icon={<BaseIcon icon={Plus} />} />
<BaseIconButton ariaLabel="Simpan" loading icon={<BaseIcon icon={Save} />} />`}
      >
        <div className="flex flex-row flex-wrap items-center gap-3">
          <BaseIconButton ariaLabel="Tambah nonaktif" isDisabled icon={<BaseIcon icon={Plus} />} />
          <BaseIconButton ariaLabel="Simpan loading" loading icon={<BaseIcon icon={Save} />} />
        </div>
      </DocExample>

      <DocExample
        title="Bentuk membulat"
        description={
          <>
            Ubah bentuk dengan <code>borderRadius="full"</code>.
          </>
        }
        code={`<BaseIconButton ariaLabel="Tambah" borderRadius="full" colorPalette="blue" icon={<BaseIcon icon={Plus} />} />`}
      >
        <div className="flex flex-row flex-wrap items-center gap-3">
          <BaseIconButton
            ariaLabel="Tambah"
            borderRadius="full"
            colorPalette="blue"
            icon={<BaseIcon icon={Plus} />}
          />
          <BaseIconButton
            ariaLabel="Pengguna"
            borderRadius="full"
            variant="outline"
            icon={<BaseIcon icon={User} />}
          />
        </div>
      </DocExample>

      <DocExample
        title="Dengan tooltip"
        description={
          <>
            <code>BaseIconButton</code> menerima <code>ref</code>, jadi bisa dibungkus <code>BaseTooltip</code>.
          </>
        }
        code={`<BaseTooltip content="Simpan perubahan">
  <BaseIconButton ariaLabel="Simpan" icon={<BaseIcon icon={Save} />} />
</BaseTooltip>`}
      >
        <div className="flex flex-row flex-wrap items-center gap-3">
          <BaseTooltip content="Simpan perubahan">
            <BaseIconButton ariaLabel="Simpan" icon={<BaseIcon icon={Save} />} />
          </BaseTooltip>
          <BaseTooltip content="Hapus data">
            <BaseIconButton ariaLabel="Hapus" colorPalette="red" variant="ghost" icon={<BaseIcon icon={Trash2} />} />
          </BaseTooltip>
        </div>
      </DocExample>

      <DocExample
        title="Galeri ikon Lucide (hingga 500)"
        description={
          <>
            Setiap ikon menampilkan namanya. Klik nama untuk menyalin teks lewat <code>BaseClipboard</code>.
            Ikon dimuat saat tampil, dan pencarian menyaring nama ikon.
          </>
        }
        code={`import BaseIcon from "@/components/shared/atoms/BaseIcon";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import dynamicIconImports from "lucide-react/dynamicIconImports";

const names = Object.keys(dynamicIconImports).sort().slice(0, 500);

{names.map((name) => (
  <BaseIconButton
    key={name}
    ariaLabel={name}
    title={name}
    variant="outline"
    icon={<BaseIcon icon={lazy(dynamicIconImports[name])} size={18} />}
  />
))}`}
      >
        <IconGallery />
      </DocExample>
    </Stack>
  );
};

export default DocButtonIconButton;
