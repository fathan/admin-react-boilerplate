import { useState } from "react";
import { Button, Stack } from "@chakra-ui/react";
import { Cloud, Database, Globe, Rocket, Shield, Zap } from "lucide-react";

import BaseChip from "@/components/shared/atoms/BaseChip";
import UIMarquee from "@/components/shared/molecules/UIMarquee";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PARTNERS = [
  { name: "Awan", icon: <Cloud /> },
  { name: "Basis", icon: <Database /> },
  { name: "Jagat", icon: <Globe /> },
  { name: "Roket", icon: <Rocket /> },
  { name: "Perisai", icon: <Shield /> },
  { name: "Kilat", icon: <Zap /> },
];
const ANNOUNCEMENTS = ["Kantor libur 25 Desember", "Stock opname 30 Desember", "Rapat tahunan 5 Januari"];

const PROPS_ROWS: DocPropsRow[] = [
  { name: "children", type: "ReactNode", defaultValue: "wajib diisi", note: "Setiap anak menjadi satu item yang berjalan." },
  { name: "ariaLabel", type: "string", defaultValue: "wajib diisi", note: "Nama marquee untuk pembaca layar." },
  { name: "direction", type: '"left" | "right" | "up" | "down"', defaultValue: '"left"', note: "Arah gerak. up dan down butuh height." },
  { name: "speed", type: "number", defaultValue: "50", note: "Kecepatan dalam piksel per detik." },
  { name: "spacing", type: "string", defaultValue: '"2rem"', note: "Jarak antar item." },
  { name: "autoFill", type: "boolean", defaultValue: "true", note: "Ulangi item sampai memenuhi lebar kontainer." },
  { name: "pauseOnInteraction", type: "boolean", defaultValue: "true", note: "Berhenti saat kursor di atasnya atau isinya difokus." },
  { name: "isPaused", type: "boolean", note: "Kontrol berhenti/jalan dari luar komponen." },
  { name: "reverse", type: "boolean", defaultValue: "false", note: "Balik arah animasi." },
  { name: "delay", type: "number", defaultValue: "0", note: "Jeda sebelum mulai, dalam detik." },
  { name: "loopCount", type: "number", defaultValue: "0", note: "Jumlah putaran. 0 berarti terus-menerus." },
  { name: "showEdges", type: "boolean", defaultValue: "false", note: "Pudarkan kedua ujung." },
  { name: "edgeColor", type: "string", defaultValue: "token bg", note: "Warna pudar. Samakan dengan latar kontainer." },
  { name: "height", type: "token size | string", note: "Tinggi area. Wajib untuk up dan down." },
  { name: "className", type: "string", note: "Class tambahan." },
];

const partners = PARTNERS.map(({ name, icon }) => (
  <BaseChip key={name} size="xl" icon={icon}>
    {name}
  </BaseChip>
));

const DocOtherMarquee = () => {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>UIMarquee</code> menjalankan isinya terus-menerus, mis. deretan logo mitra. Gerakannya berhenti saat
            kursor di atasnya.
          </>
        }
        code={`import UIMarquee from "@/components/shared/molecules/UIMarquee";

<UIMarquee ariaLabel="Mitra kami">
  {partners.map((partner) => (
    <img key={partner.id} src={partner.logo} alt={partner.name} />
  ))}
</UIMarquee>`}
      >
        <UIMarquee ariaLabel="Mitra kami">{partners}</UIMarquee>
      </DocExample>

      <DocExample
        title="2. Arah, kecepatan, dan ujung pudar"
        description={
          <>
            Atur <code>direction</code> dan <code>speed</code>. <code>showEdges</code> memudarkan kedua ujung; samakan{" "}
            <code>edgeColor</code> dengan latar kontainernya.
          </>
        }
        code={`<UIMarquee ariaLabel="Mitra" direction="right" speed={100}>...</UIMarquee>
<UIMarquee ariaLabel="Mitra" showEdges edgeColor="var(--chakra-colors-bg-panel)">...</UIMarquee>`}
      >
        <UIMarquee ariaLabel="Mitra, bergerak ke kanan" direction="right" speed={100}>
          {partners}
        </UIMarquee>
        <UIMarquee ariaLabel="Mitra, dengan ujung pudar" showEdges edgeColor="var(--chakra-colors-bg-panel)">
          {partners}
        </UIMarquee>
      </DocExample>

      <DocExample
        title="3. Vertikal"
        description={
          <>
            <code>direction="up"</code> atau <code>"down"</code> butuh <code>height</code>.
          </>
        }
        code={`<UIMarquee ariaLabel="Pengumuman" direction="up" height="32" speed={20} spacing="0.75rem">
  {announcements.map((text) => <p key={text}>{text}</p>)}
</UIMarquee>`}
      >
        <div className="rounded-lg border p-3">
          <UIMarquee ariaLabel="Pengumuman" direction="up" height="32" speed={20} spacing="0.75rem">
            {ANNOUNCEMENTS.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </UIMarquee>
        </div>
      </DocExample>

      <DocExample
        title="4. Tombol jeda"
        description={
          <>
            Pakai <code>isPaused</code> untuk menyediakan tombol jeda sendiri.
          </>
        }
        code={`const [isPaused, setIsPaused] = useState(false);

<UIMarquee ariaLabel="Mitra kami" isPaused={isPaused}>...</UIMarquee>
<Button onClick={() => setIsPaused((current) => !current)}>{isPaused ? "Jalankan" : "Jeda"}</Button>`}
      >
        <UIMarquee ariaLabel="Mitra, dengan tombol jeda" isPaused={isPaused} pauseOnInteraction={false}>
          {partners}
        </UIMarquee>
        <Button size="sm" variant="outline" onClick={() => setIsPaused((current) => !current)}>
          {isPaused ? "Jalankan" : "Jeda"}
        </Button>
      </DocExample>

      <DocExample
        title="5. Parameter"
        description="Semua props UIMarquee."
        code={`<UIMarquee ariaLabel="Promo" loopCount={3} delay={1}>...</UIMarquee>`}
      >
        <DocPropsTable caption="Props UIMarquee" rows={PROPS_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Animasi mati otomatis jika pengguna meminta animasi dikurangi di pengaturan perangkatnya.</li>
          <li>Isi yang bergerak sulit dibaca, jadi jangan pakai untuk informasi penting atau teks panjang.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherMarquee;
