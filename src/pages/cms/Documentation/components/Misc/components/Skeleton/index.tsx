import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";
import UISkeletonLayout, { type SkeletonLayoutVariant } from "@/components/shared/molecules/UISkeletonLayout";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS: DocPropsRow[] = [
  { name: "variant", type: '"text" | "circle" | "rect"', defaultValue: '"text"', note: "Bentuk skeleton." },
  { name: "lines", type: "number", defaultValue: "3", note: "Jumlah baris untuk varian text." },
  { name: "width, height", type: "string | number", note: 'Angka memakai skala Chakra (12 = 48px). String dipakai apa adanya, mis. "60%".' },
  { name: "animation", type: '"pulse" | "shine" | "none"', defaultValue: '"pulse"', note: "Animasi skeleton." },
  { name: "rounded", type: "string", note: "Sudut untuk text dan rect." },
  { name: "isLoading", type: "boolean", defaultValue: "true", note: "Saat false, children yang tampil." },
  { name: "children", type: "ReactNode", note: "Konten aslinya. Tanpa variant, skeleton mengikuti ukuran konten ini." },
];

const LAYOUT_PROPS: DocPropsRow[] = [
  { name: "variant", type: '"list" | "card" | "table" | "form" | "profile" | "stats" | "article" | "chat"', note: "Susunan yang ditampilkan. Wajib." },
  { name: "count", type: "number", defaultValue: "sesuai varian", note: "Jumlah item, kartu, baris, atau field. Tidak berlaku untuk profile dan article." },
  { name: "columns", type: "number", defaultValue: "4", note: "Jumlah kolom untuk table." },
  { name: "animation", type: '"pulse" | "shine" | "none"', defaultValue: '"pulse"', note: "Animasi skeleton." },
  { name: "isLoading", type: "boolean", defaultValue: "true", note: "Saat false, children yang tampil." },
  { name: "label", type: "string", defaultValue: '"Memuat data"', note: "Teks untuk pembaca layar." },
];

const LAYOUTS: { variant: SkeletonLayoutVariant; label: string }[] = [
  { variant: "list", label: "Daftar" },
  { variant: "card", label: "Kartu" },
  { variant: "table", label: "Tabel" },
  { variant: "form", label: "Form" },
  { variant: "profile", label: "Profil" },
  { variant: "stats", label: "Statistik" },
  { variant: "article", label: "Artikel" },
  { variant: "chat", label: "Percakapan" },
];

const LayoutDemo = () => {
  const [variant, setVariant] = useState<SkeletonLayoutVariant>("list");

  return (
    <>
      <div role="group" aria-label="Pilih susunan" className="flex flex-wrap gap-2">
        {LAYOUTS.map((layout) => (
          <BaseButton
            key={layout.variant}
            size="sm"
            variant={layout.variant === variant ? "solid" : "outline"}
            aria-pressed={layout.variant === variant}
            onClick={() => setVariant(layout.variant)}
          >
            {layout.label}
          </BaseButton>
        ))}
      </div>
      <UISkeletonLayout variant={variant} />
    </>
  );
};

const PEOPLE = ["Rani Kusuma", "Dimas Pratama", "Tika Ramadhani"];

const SwitchDemo = () => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      <BaseButton size="sm" variant="outline" onClick={() => setIsLoading((current) => !current)}>
        {isLoading ? "Tampilkan data" : "Muat ulang"}
      </BaseButton>
      <UISkeletonLayout variant="list" count={PEOPLE.length} isLoading={isLoading}>
        <ul className="divide-y divide-gray-200 dark:divide-white/10">
          {PEOPLE.map((name) => (
            <li key={name} className="flex items-center gap-4 py-4">
              <BaseAvatar name={name} />
              <span className="font-medium">{name}</span>
            </li>
          ))}
        </ul>
      </UISkeletonLayout>
    </>
  );
};

const WrapDemo = () => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      <BaseButton size="sm" variant="outline" onClick={() => setIsLoading((current) => !current)}>
        {isLoading ? "Tampilkan data" : "Muat ulang"}
      </BaseButton>
      <div className="max-w-sm">
        <BaseSkeleton isLoading={isLoading} rounded="xl">
          <div className="rounded-xl border border-gray-200 p-5 dark:border-white/10">
            <p className="font-semibold">Pesanan INV-2041</p>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Dikirim hari ini, tiba dalam 2 hari.</p>
          </div>
        </BaseSkeleton>
      </div>
    </>
  );
};

const DocMiscSkeleton = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Varian"
        description={
          <>
            Skeleton menggantikan konten saat data belum siap. Tiga bentuk tersedia: <code>text</code> (default),{" "}
            <code>circle</code>, dan <code>rect</code>.
          </>
        }
        code={`import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";

<BaseSkeleton />                          // text, 3 baris
<BaseSkeleton variant="circle" width={12} />
<BaseSkeleton variant="rect" height={24} />`}
      >
        <Stack gap={5}>
          <div>
            <Text fontSize="xs" color="gray.500" mb={2}>text (default)</Text>
            <BaseSkeleton />
          </div>
          <div>
            <Text fontSize="xs" color="gray.500" mb={2}>circle</Text>
            <BaseSkeleton variant="circle" width={12} />
          </div>
          <div>
            <Text fontSize="xs" color="gray.500" mb={2}>rect</Text>
            <BaseSkeleton variant="rect" height={24} />
          </div>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Jumlah baris"
        description={
          <>
            Untuk varian <code>text</code>, atur jumlah baris dengan <code>lines</code>.
          </>
        }
        code={`<BaseSkeleton lines={1} />
<BaseSkeleton lines={5} />`}
      >
        <Stack gap={5}>
          <BaseSkeleton lines={1} />
          <BaseSkeleton lines={5} />
        </Stack>
      </DocExample>

      <DocExample
        title="3. Contoh: kartu sebelum data siap"
        description="Susun skeleton agar menyerupai bentuk konten yang akan muncul, supaya layout tidak bergeser saat data datang."
        code={`<div className="flex gap-3">
  <BaseSkeleton variant="circle" width={12} />
  <div className="flex-1">
    <BaseSkeleton lines={2} />
  </div>
</div>`}
      >
        <div className="flex gap-3 rounded-lg border border-gray-200 p-4 dark:border-white/10">
          <BaseSkeleton variant="circle" width={12} />
          <div className="flex-1">
            <BaseSkeleton lines={2} />
          </div>
        </div>
      </DocExample>

      <DocExample
        title="4. Animasi"
        description={
          <>
            Atur dengan <code>animation</code>. Pakai <code>none</code> kalau ada banyak skeleton di satu layar.
          </>
        }
        code={`<BaseSkeleton animation="pulse" />
<BaseSkeleton animation="shine" />
<BaseSkeleton animation="none" />`}
      >
        <div className="grid gap-6 sm:grid-cols-3">
          {(["pulse", "shine", "none"] as const).map((animation) => (
            <div key={animation}>
              <Text fontSize="xs" color="fg.muted" mb={2}>{animation}</Text>
              <BaseSkeleton animation={animation} />
            </div>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="5. Membungkus konten"
        description="Bungkus kontennya, lalu skeleton mengikuti ukuran konten itu. Cocok jika ukurannya sudah pasti sebelum data datang."
        code={`<BaseSkeleton isLoading={isLoading} rounded="xl">
  <OrderCard order={order} />
</BaseSkeleton>`}
      >
        <WrapDemo />
      </DocExample>

      <DocExample
        title="6. Susunan siap pakai"
        description={
          <>
            <code>UISkeletonLayout</code> menyediakan delapan bentuk halaman yang umum, jadi tidak perlu menyusunnya
            sendiri.
          </>
        }
        code={`import UISkeletonLayout from "@/components/shared/molecules/UISkeletonLayout";

<UISkeletonLayout variant="list" />
<UISkeletonLayout variant="card" count={6} />
<UISkeletonLayout variant="table" count={8} columns={5} />
<UISkeletonLayout variant="form" />`}
      >
        <LayoutDemo />
      </DocExample>

      <DocExample
        title="7. Berganti ke data asli"
        description={
          <>
            Hubungkan <code>isLoading</code> dengan query. Jumlah item yang sama membuat tinggi halaman tidak banyak
            berubah.
          </>
        }
        code={`const { data, isLoading } = useUsers();

<UISkeletonLayout variant="list" count={10} isLoading={isLoading}>
  <UserList users={data} />
</UISkeletonLayout>`}
      >
        <SwitchDemo />
      </DocExample>

      <DocPropsTable caption="Props BaseSkeleton" rows={PROPS} />
      <DocPropsTable caption="Props UISkeletonLayout" rows={LAYOUT_PROPS} />
    </Stack>
  );
};

export default DocMiscSkeleton;
