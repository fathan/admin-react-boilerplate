import { useState } from "react";
import { Button, Stack } from "@chakra-ui/react";
import { Check, Clock, Tag as TagIcon, X } from "lucide-react";

import BaseChip from "@/components/shared/atoms/BaseChip";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const VARIANTS = ["surface", "subtle", "solid", "outline"] as const;
const SIZES = ["sm", "md", "lg", "xl"] as const;
const INITIAL_FILTERS = ["React", "TypeScript", "Chakra UI"];
const INITIAL_MEMBERS = [
  { name: "Budi Santoso", src: "https://i.pravatar.cc/150?img=12" },
  { name: "Ani Lestari", src: "https://i.pravatar.cc/150?img=5" },
  { name: "Rina Putri" },
];

const PROPS_ROWS: DocPropsRow[] = [
  { name: "children", type: "ReactNode", defaultValue: "wajib diisi", note: "Label chip." },
  { name: "icon", type: "ReactNode", note: "Ikon di kiri label." },
  { name: "avatar", type: "{ name: string; src?: string }", note: "Avatar di kiri label. Tanpa src, atau jika gambar gagal dimuat, huruf pertama name ditampilkan." },
  { name: "onDismiss", type: "() => void", note: "Jika diisi, chip punya tombol hapus." },
  { name: "dismissLabel", type: "string", defaultValue: '"Hapus <label>"', note: "Nama tombol hapus untuk pembaca layar. Isi jika label bukan teks biasa." },
  { name: "variant", type: '"surface" | "subtle" | "solid" | "outline"', defaultValue: '"surface"', note: "Gaya chip." },
  { name: "size", type: '"sm" | "md" | "lg" | "xl"', defaultValue: '"md"', note: "Ukuran chip." },
  { name: "colorPalette", type: "string", defaultValue: '"gray"', note: "Warna chip." },
  { name: "lainnya", type: "Tag.RootProps", note: "Props Tag Chakra, mis. rounded dan maxW." },
];

const DocMiscChip = () => {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [members, setMembers] = useState(INITIAL_MEMBERS);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseChip</code> menampilkan label kecil untuk kategori, filter, atau orang terpilih.
          </>
        }
        code={`import BaseChip from "@/components/shared/atoms/BaseChip";

<BaseChip>React</BaseChip>
<BaseChip colorPalette="blue">Biru</BaseChip>`}
      >
        <div className="flex flex-wrap gap-2">
          <BaseChip>React</BaseChip>
          <BaseChip colorPalette="blue">Biru</BaseChip>
          <BaseChip colorPalette="green">Hijau</BaseChip>
          <BaseChip colorPalette="red">Merah</BaseChip>
        </div>
      </DocExample>

      <DocExample
        title="2. Dengan ikon"
        description={
          <>
            Isi <code>icon</code> untuk memperjelas arti chip.
          </>
        }
        code={`<BaseChip icon={<Check />} colorPalette="green">Disetujui</BaseChip>
<BaseChip icon={<Clock />} colorPalette="orange">Menunggu</BaseChip>`}
      >
        <div className="flex flex-wrap gap-2">
          <BaseChip icon={<Check />} colorPalette="green">
            Disetujui
          </BaseChip>
          <BaseChip icon={<Clock />} colorPalette="orange">
            Menunggu
          </BaseChip>
          <BaseChip icon={<X />} colorPalette="red">
            Ditolak
          </BaseChip>
          <BaseChip icon={<TagIcon />}>Promo</BaseChip>
        </div>
      </DocExample>

      <DocExample
        title="3. Dengan avatar"
        description={
          <>
            Isi <code>avatar</code> untuk menampilkan orang. Tanpa <code>src</code>, huruf pertama namanya dipakai.
          </>
        }
        code={`<BaseChip avatar={{ name: "Budi Santoso", src: user.avatarUrl }}>Budi Santoso</BaseChip>
<BaseChip avatar={{ name: "Rina Putri" }}>Rina Putri</BaseChip>`}
      >
        <div className="flex flex-wrap items-center gap-2">
          {SIZES.map((size) => (
            <BaseChip key={size} size={size} avatar={INITIAL_MEMBERS[0]}>
              Budi ({size})
            </BaseChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {SIZES.map((size) => (
            <BaseChip key={size} size={size} avatar={INITIAL_MEMBERS[2]}>
              Rina ({size})
            </BaseChip>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="4. Bisa dihapus"
        description={
          <>
            Isi <code>onDismiss</code> untuk menampilkan tombol hapus. Bisa digabung dengan ikon atau avatar.
          </>
        }
        code={`const [filters, setFilters] = useState(["React", "TypeScript", "Chakra UI"]);

{filters.map((filter) => (
  <BaseChip key={filter} onDismiss={() => setFilters((current) => current.filter((item) => item !== filter))}>
    {filter}
  </BaseChip>
))}`}
      >
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <BaseChip
              key={filter}
              colorPalette="blue"
              onDismiss={() => setFilters((current) => current.filter((item) => item !== filter))}
            >
              {filter}
            </BaseChip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {members.map((member) => (
            <BaseChip
              key={member.name}
              size="lg"
              avatar={member}
              onDismiss={() => setMembers((current) => current.filter((item) => item !== member))}
            >
              {member.name}
            </BaseChip>
          ))}
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setFilters(INITIAL_FILTERS);
            setMembers(INITIAL_MEMBERS);
          }}
        >
          Reset
        </Button>
      </DocExample>

      <DocExample
        title="5. Variant dan ukuran"
        description={
          <>
            Atur <code>variant</code> dan <code>size</code>. Pakai <code>rounded</code> untuk sudut yang lebih tegas.
          </>
        }
        code={`<BaseChip variant="solid" colorPalette="teal">solid</BaseChip>
<BaseChip size="lg">lg</BaseChip>
<BaseChip rounded="md">rounded md</BaseChip>`}
      >
        <div className="flex flex-wrap gap-2">
          {VARIANTS.map((variant) => (
            <BaseChip key={variant} variant={variant} colorPalette="teal">
              {variant}
            </BaseChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {SIZES.map((size) => (
            <BaseChip key={size} size={size}>
              {size}
            </BaseChip>
          ))}
          <BaseChip rounded="md">rounded md</BaseChip>
        </div>
      </DocExample>

      <DocExample
        title="6. Parameter"
        description="Semua props BaseChip."
        code={`// Label panjang dipotong otomatis jika lebarnya dibatasi
<BaseChip maxW="40" onDismiss={remove}>Nama kategori yang sangat panjang</BaseChip>`}
      >
        <BaseChip maxW="40" onDismiss={() => undefined}>
          Nama kategori yang sangat panjang
        </BaseChip>
        <DocPropsTable caption="Props BaseChip" rows={PROPS_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>
            Untuk input banyak tag yang diketik sendiri, pakai <code>BaseTag</code>.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscChip;
