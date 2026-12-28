import type { ElementType, ReactNode } from "react";
import { Stack } from "@chakra-ui/react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseIcon from "@/components/shared/atoms/BaseIcon";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { IconGallery, type IconEntry } from "./IconGallery";

const LIBRARIES = [
  { name: "Lucide", source: "lucide-react", style: "Garis tipis. Pustaka utama template ini.", license: "ISC" },
  { name: "Font Awesome 6", source: "react-icons/fa6", style: "Isi penuh, dan logo merek paling lengkap.", license: "CC BY 4.0" },
  { name: "Phosphor", source: "react-icons/pi", style: "Enam ketebalan untuk setiap ikon.", license: "MIT" },
  { name: "Tabler Icons", source: "react-icons/tb", style: "Garis tipis, dengan pilihan yang sangat banyak.", license: "MIT" },
];

const ICON_ROWS: DocPropsRow[] = [
  { name: "icon", type: "ElementType", defaultValue: "AlertCircle", note: "Komponen ikon dari pustaka mana pun di atas." },
  { name: "size", type: "number | string", defaultValue: "20", note: "Ukuran dalam piksel. Tanpa ini, mengikuti kelas seperti text-2xl." },
  { name: "color", type: "string", defaultValue: '"currentColor"', note: "Warna ikon. Bawaannya mengikuti warna teks." },
  { name: "strokeWidth", type: "number", defaultValue: "bawaan ikon", note: "Tebal garis. Untuk ikon garis: Lucide dan Tabler." },
  { name: "className", type: "string", note: "Kelas Tailwind, mis. text-primary-600." },
];

type IconLibraryDocProps = {
  name: string;
  /** Sumber impornya, mis. `"react-icons/fa6"`. */
  packageName: string;
  /** Situs resmi untuk mencari ikon lain. */
  website: string;
  intro: ReactNode;
  icons: IconEntry[];
  /** Ikon untuk contoh 1 sampai 3. */
  sample: { bell: string; plus: string; Bell: ElementType; Plus: ElementType };
  /** Contoh khas pustaka ini. */
  variants: { title: string; description: ReactNode; code: string; items: { label: string; content: ReactNode }[] };
  notes: ReactNode;
};

/** Halaman dokumentasi satu pustaka ikon. Susunannya sama untuk semua pustaka. */
export const IconLibraryDoc = ({
  name,
  packageName,
  website,
  intro,
  icons,
  sample: { bell, plus, Bell, Plus },
  variants,
  notes,
}: IconLibraryDocProps) => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          {intro} Impor ikonnya, lalu pasang di <code>BaseIcon</code>.
        </>
      }
      code={`import { ${bell} } from "${packageName}";

import BaseIcon from "@/components/shared/atoms/BaseIcon";

<BaseIcon icon={${bell}} />
<BaseIcon icon={${bell}} size={32} />
<BaseIcon icon={${bell}} size={32} className="text-primary-600 dark:text-primary-400" />`}
    >
      <div className="flex flex-wrap items-center gap-6">
        <BaseIcon icon={Bell} />
        <BaseIcon icon={Bell} size={32} />
        <BaseIcon icon={Bell} size={32} className="text-primary-600 dark:text-primary-400" />
      </div>
    </DocExample>

    <DocExample
      title="2. Di dalam tombol"
      description={
        <>
          Tombol yang hanya berisi ikon wajib punya <code>ariaLabel</code>, supaya fungsinya terbaca pembaca layar.
        </>
      }
      code={`import { ${[bell, plus].sort().join(", ")} } from "${packageName}";

<BaseButton colorPalette="primary" leftIcon={<BaseIcon icon={${plus}} size={16} />}>
  Tambah data
</BaseButton>
<BaseIconButton ariaLabel="Notifikasi" variant="outline" icon={<BaseIcon icon={${bell}} />} />`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <BaseButton colorPalette="primary" leftIcon={<BaseIcon icon={Plus} size={16} />}>
          Tambah data
        </BaseButton>
        <BaseIconButton ariaLabel="Notifikasi" variant="outline" icon={<BaseIcon icon={Bell} />} />
      </div>
    </DocExample>

    <DocExample title={`3. ${variants.title}`} description={variants.description} code={variants.code}>
      <div className="flex flex-wrap gap-6">
        {variants.items.map(({ label, content }) => (
          <figure key={label} className="m-0 flex flex-col items-center gap-2">
            {content}
            <figcaption className="text-xs text-gray-600 dark:text-gray-400">{label}</figcaption>
          </figure>
        ))}
      </div>
    </DocExample>

    <DocExample
      title="4. Daftar ikon"
      description={
        <>
          Ikon {name} yang paling sering dipakai di halaman admin. Cari dengan nama ikon atau kata bahasa Indonesia. Daftar
          lengkapnya ada di{" "}
          <a href={website} target="_blank" rel="noreferrer" className="text-primary-600 underline dark:text-primary-400">
            situs resmi {name}
          </a>
          .
        </>
      }
      code={`// Impor satu per satu, supaya hanya ikon yang dipakai yang ikut ke hasil build
import { ${bell} } from "${packageName}";

// Jangan seperti ini: seluruh pustaka ikut terunduh
import * as Icons from "${packageName}";`}
    >
      <IconGallery icons={icons} packageName={packageName} />
    </DocExample>

    <DocExample
      title="5. Props dan panduan"
      description="Props BaseIcon, perbandingan keempat pustaka, dan hal yang perlu diperhatikan."
      code={`// Hanya hiasan: sembunyikan dari pembaca layar
<BaseIcon icon={${bell}} aria-hidden="true" />

// Punya arti sendiri: beri nama
<BaseIcon icon={${bell}} role="img" aria-label="Ada notifikasi baru" />`}
    >
      <DocPropsTable caption="Props BaseIcon" rows={ICON_ROWS} />
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="pb-2 text-left font-medium">Perbandingan pustaka</caption>
          <thead>
            <tr className="border-b text-gray-500 dark:text-gray-400">
              <th className="py-2 pr-4 font-medium">Pustaka</th>
              <th className="py-2 pr-4 font-medium">Impor dari</th>
              <th className="py-2 pr-4 font-medium">Gaya</th>
              <th className="py-2 font-medium">Lisensi</th>
            </tr>
          </thead>
          <tbody>
            {LIBRARIES.map((library) => (
              <tr key={library.name} className="border-b align-top">
                <td className={`py-2 pr-4 ${library.source === packageName ? "font-semibold" : ""}`}>{library.name}</td>
                <td className="py-2 pr-4">
                  <code className="text-xs">{library.source}</code>
                </td>
                <td className="min-w-48 py-2 pr-4 text-gray-600 dark:text-gray-400">{library.style}</td>
                <td className="whitespace-nowrap py-2">{library.license}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        {notes}
        <li>Pakai satu pustaka di satu tampilan. Tebal garis dan bentuk yang berbeda-beda membuatnya terlihat tidak rapi.</li>
        <li>Ikon di dalam teks atau tombol berlabel hanya hiasan, jadi beri aria-hidden.</li>
      </ul>
    </DocExample>
  </Stack>
);
