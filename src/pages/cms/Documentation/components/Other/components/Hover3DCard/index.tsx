import { useState } from "react";
import { Stack } from "@chakra-ui/react";
import { Nfc } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import UIHover3DCard from "@/components/shared/molecules/UIHover3DCard";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS: DocPropsRow[] = [
  { name: "children", type: "ReactNode", note: "Isi kartu." },
  { name: "maxTilt", type: "number", defaultValue: "10", note: "Kemiringan terbesar dalam derajat, saat kursor di tepi kartu." },
  { name: "perspective", type: "number", defaultValue: "900", note: "Jarak pandang dalam piksel. Makin kecil, makin dramatis." },
  { name: "scale", type: "number", defaultValue: "1.02", note: "Pembesaran saat di-hover." },
  { name: "isReversed", type: "boolean", defaultValue: "false", note: "Balik arah kemiringannya." },
  { name: "hasGlare", type: "boolean", defaultValue: "true", note: "Pantulan cahaya yang mengikuti kursor." },
  { name: "isDisabled", type: "boolean", defaultValue: "false", note: "Matikan efeknya, kartu tetap tampil." },
  { name: "className, style", type: "string, CSSProperties", note: "Tampilan kartu. Jangan pakai overflow-hidden, karena efek timbul Layer akan hilang." },
];

const LAYER_PROPS: DocPropsRow[] = [
  { name: "depth", type: "number", defaultValue: "30", note: "Jarak timbul dalam piksel. Negatif berarti masuk ke dalam." },
  { name: "className", type: "string", note: "Class tambahan." },
];

const CARD = "rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-dark-subtle";

const ToggleDemo = () => {
  const [isDisabled, setIsDisabled] = useState(false);

  return (
    <>
      <BaseButton size="sm" variant="outline" onClick={() => setIsDisabled((current) => !current)}>
        {isDisabled ? "Nyalakan efek" : "Matikan efek"}
      </BaseButton>
      <div className="max-w-xs">
        <UIHover3DCard isDisabled={isDisabled} className={CARD}>
          <p className="font-semibold">Efek {isDisabled ? "mati" : "menyala"}</p>
        </UIHover3DCard>
      </div>
    </>
  );
};

const DocOtherHover3DCard = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description="Arahkan kursor ke kartu. Efeknya hanya hiasan: tidak berjalan di layar sentuh, dan mati saat pengguna meminta animasi dikurangi."
      code={`import UIHover3DCard from "@/components/shared/molecules/UIHover3DCard";

<UIHover3DCard className="rounded-2xl border bg-white p-6">
  <p className="font-semibold">Paket Tim</p>
  <p>Untuk 5 sampai 20 orang.</p>
</UIHover3DCard>`}
    >
      <div className="max-w-xs">
        <UIHover3DCard className={CARD}>
          <p className="font-semibold">Paket Tim</p>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Untuk 5 sampai 20 orang.</p>
        </UIHover3DCard>
      </div>
    </DocExample>

    <DocExample
      title="2. Isi yang timbul"
      description={
        <>
          Bungkus bagian isi dengan <code>UIHover3DCard.Layer</code>. Makin besar <code>depth</code>, makin terangkat
          bagian itu dari kartu.
        </>
      }
      code={`<UIHover3DCard maxTilt={14} className="rounded-2xl border bg-white p-4">
  <UIHover3DCard.Layer depth={25}>
    <img src="/pantai.jpg" alt="Pantai saat senja" className="h-44 w-full rounded-xl object-cover" />
  </UIHover3DCard.Layer>
  <UIHover3DCard.Layer depth={55} className="mt-4">
    <h3>Pantai Klayar</h3>
  </UIHover3DCard.Layer>
  <UIHover3DCard.Layer depth={35}>
    <p>Pacitan, Jawa Timur</p>
  </UIHover3DCard.Layer>
</UIHover3DCard>`}
    >
      <div className="max-w-xs">
        <UIHover3DCard maxTilt={14} className={CARD.replace("p-6", "p-4")}>
          <UIHover3DCard.Layer depth={25}>
            <img
              src="https://picsum.photos/seed/pantai/640/400"
              alt="Contoh foto tempat wisata"
              className="h-44 w-full rounded-xl object-cover"
            />
          </UIHover3DCard.Layer>
          <UIHover3DCard.Layer depth={55} className="mt-4">
            <p className="text-lg font-semibold">Pantai Klayar</p>
          </UIHover3DCard.Layer>
          <UIHover3DCard.Layer depth={35}>
            <p className="text-sm text-gray-600 dark:text-gray-400">Pacitan, Jawa Timur</p>
          </UIHover3DCard.Layer>
        </UIHover3DCard>
      </div>
    </DocExample>

    <DocExample
      title="3. Kekuatan efek"
      description={
        <>
          Atur dengan <code>maxTilt</code>, <code>perspective</code>, dan <code>scale</code>.
        </>
      }
      code={`<UIHover3DCard maxTilt={4} scale={1}>Halus</UIHover3DCard>
<UIHover3DCard>Default</UIHover3DCard>
<UIHover3DCard maxTilt={20} perspective={600} scale={1.06}>Kuat</UIHover3DCard>`}
    >
      <div className="grid gap-6 sm:grid-cols-3">
        <UIHover3DCard maxTilt={4} scale={1} className={CARD}>
          <p className="font-semibold">Halus</p>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Miring sampai 4 derajat</p>
        </UIHover3DCard>
        <UIHover3DCard className={CARD}>
          <p className="font-semibold">Default</p>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Miring sampai 10 derajat</p>
        </UIHover3DCard>
        <UIHover3DCard maxTilt={20} perspective={600} scale={1.06} className={CARD}>
          <p className="font-semibold">Kuat</p>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Miring sampai 20 derajat</p>
        </UIHover3DCard>
      </div>
    </DocExample>

    <DocExample
      title="4. Arah dan pantulan cahaya"
      description={
        <>
          <code>isReversed</code> membalik arah miringnya. <code>hasGlare={"{false}"}</code> menghilangkan pantulan
          cahaya.
        </>
      }
      code={`<UIHover3DCard isReversed>Arah dibalik</UIHover3DCard>
<UIHover3DCard hasGlare={false}>Tanpa pantulan</UIHover3DCard>`}
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <UIHover3DCard isReversed className="rounded-2xl bg-digital-blue-600 p-6 text-white">
          <p className="font-semibold">Arah dibalik</p>
        </UIHover3DCard>
        <UIHover3DCard hasGlare={false} className="rounded-2xl bg-digital-blue-600 p-6 text-white">
          <p className="font-semibold">Tanpa pantulan</p>
        </UIHover3DCard>
      </div>
    </DocExample>

    <DocExample
      title="5. Contoh: kartu anggota"
      description="Latar, isi, dan kedalaman digabung menjadi satu kartu."
      code={`<UIHover3DCard
  maxTilt={16}
  className="flex aspect-[1.586] flex-col justify-between rounded-2xl p-6 text-white"
  style={{ background: "linear-gradient(135deg, #0b3b8f, #0a1f4d)" }}
>
  <UIHover3DCard.Layer depth={30} className="flex items-start justify-between">
    <span className="font-semibold">Perpustakaan Kota</span>
    <Nfc className="h-6 w-6" />
  </UIHover3DCard.Layer>
  <UIHover3DCard.Layer depth={60}>
    <p className="text-xl font-semibold">Rani Kusuma</p>
    <p>Berlaku sampai Desember 2027</p>
  </UIHover3DCard.Layer>
</UIHover3DCard>`}
    >
      <div className="max-w-sm">
        <UIHover3DCard
          maxTilt={16}
          className="flex aspect-[1.586] flex-col justify-between rounded-2xl p-6 text-white"
          style={{ background: "linear-gradient(135deg, #0b3b8f, #0a1f4d)" }}
        >
          <UIHover3DCard.Layer depth={30} className="flex items-start justify-between">
            <span className="font-semibold">Perpustakaan Kota</span>
            <Nfc className="h-6 w-6" aria-hidden="true" />
          </UIHover3DCard.Layer>
          <UIHover3DCard.Layer depth={60}>
            <p className="text-xl font-semibold">Rani Kusuma</p>
            <p className="mt-1 text-sm text-white/80">Berlaku sampai Desember 2027</p>
          </UIHover3DCard.Layer>
        </UIHover3DCard>
      </div>
    </DocExample>

    <DocExample
      title="6. Mematikan efek"
      description={
        <>
          Pakai <code>isDisabled</code>, misalnya saat kartu sedang diedit atau diseret.
        </>
      }
      code={`<UIHover3DCard isDisabled={isEditing}>...</UIHover3DCard>`}
    >
      <ToggleDemo />
    </DocExample>

    <DocPropsTable caption="Props UIHover3DCard" rows={PROPS} />
    <DocPropsTable caption="Props UIHover3DCard.Layer" rows={LAYER_PROPS} />
  </Stack>
);

export default DocOtherHover3DCard;
