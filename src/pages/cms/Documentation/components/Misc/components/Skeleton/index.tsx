import { useEffect, useRef, useState, type ReactNode } from "react";
import { Card, Stack } from "@chakra-ui/react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";
import UISkeletonAuto from "@/components/shared/molecules/UISkeletonAuto";
import UISkeletonGroup from "@/components/shared/molecules/UISkeletonGroup";
import UITable from "@/components/shared/molecules/UITable";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { MEMBERS, SAMPLE_MEMBER } from "./demoData";
import { LayoutPlayground } from "./LayoutPlayground";
import { MemberCard } from "./MemberCard";

/* ================= DATA ================= */

const CHOICES = [
  { need: "Bentuk umum: tabel, daftar, form, dashboard", component: "UISkeletonLayout", reason: "Satu baris, langsung jadi. Mulai dari sini." },
  { need: "Komponen sendiri yang sering berubah", component: "UISkeletonAuto", reason: "Bentuknya diambil dari komponen aslinya, jadi tidak perlu dirawat." },
  { need: "Susunan khusus", component: "UISkeletonGroup", reason: "Susun sendiri dari BaseSkeleton." },
  { need: "Satu bagian kecil", component: "BaseSkeleton", reason: "Satu avatar, gambar, atau beberapa baris teks." },
];

const STYLE_ROWS: DocPropsRow[] = [
  { name: "animation", type: '"pulse" | "shine" | "none"', defaultValue: '"pulse"', note: "Berdenyut, berkilau, atau diam." },
  { name: "color", type: "string", defaultValue: "abu-abu", note: 'Token Chakra seperti "blue.subtle", atau warna CSS seperti "#dbeafe".' },
  { name: "highlightColor", type: "string", defaultValue: "dari color", note: "Warna kilau untuk shine." },
  { name: "duration", type: "number", defaultValue: "1.2, atau 2.5 untuk shine", note: "Lama satu putaran animasi, dalam detik." },
];

const LOADING_ROWS: DocPropsRow[] = [
  { name: "isLoading", type: "boolean", defaultValue: "true", note: "Saat false, children yang tampil." },
  { name: "children", type: "ReactNode | () => ReactNode", note: "Konten aslinya. Pakai fungsi jika butuh data yang belum ada saat memuat." },
  { name: "delay", type: "number", defaultValue: "0", note: "Tunggu sebelum tampil, dalam milidetik." },
  { name: "minDuration", type: "number", defaultValue: "0", note: "Begitu tampil, bertahan minimal selama ini, dalam milidetik." },
  { name: "label", type: "string", defaultValue: '"Memuat data"', note: "Teks untuk pembaca layar." },
  { name: "className", type: "string", note: "Class untuk pembungkusnya selama memuat." },
];

const LAYOUT_ROWS: DocPropsRow[] = [
  { name: "variant", type: "SkeletonLayoutVariant", note: "Salah satu dari 17 susunan di bagian 1. Wajib." },
  { name: "count", type: "number", defaultValue: "sesuai susunan", note: "Jumlah item, baris, batang, atau kolom. Tidak berlaku untuk dashboard, profile, dan article." },
  { name: "columns", type: "number", defaultValue: "4", note: "Jumlah kolom untuk table." },
];

const AUTO_ROWS: DocPropsRow[] = [
  { name: "sample", type: "ReactNode", note: "Komponen aslinya dengan data contoh. Wajib." },
  { name: "count", type: "number", defaultValue: "1", note: "Ulangi sample sebanyak ini." },
  { name: "sampleClassName", type: "string", note: "Class wadah sample. Samakan dengan wadah aslinya." },
];

const GROUP_ROWS: DocPropsRow[] = [
  { name: "skeleton", type: "ReactNode", note: "Susunan BaseSkeleton yang tampil selama memuat. Wajib." },
];

const BASE_ROWS: DocPropsRow[] = [
  { name: "variant", type: '"text" | "circle" | "rect"', defaultValue: '"text"', note: "Bentuknya." },
  { name: "lines", type: "number", defaultValue: "3", note: "Jumlah baris untuk text." },
  { name: "lastLineWidth", type: "string | number", defaultValue: '"60%"', note: "Lebar baris terakhir." },
  { name: "width, height", type: "string | number", note: 'Angka memakai skala Chakra (12 = 48px). String dipakai apa adanya, mis. "60%".' },
  { name: "aspectRatio", type: "number", note: "Perbandingan sisi untuk rect, mis. 16 / 9. Menggantikan height." },
  { name: "rounded", type: "string", note: "Sudut untuk text dan rect." },
  { name: "isLoading, children", type: "boolean, ReactNode", defaultValue: "true", note: "Bungkus konten, lalu skeleton mengikuti ukurannya sebagai satu blok." },
];

const ATTRIBUTE_ROWS: DocPropsRow[] = [
  { name: 'data-skeleton="block"', type: "atribut", note: "Elemen dan isinya menjadi satu blok. Cocok untuk ikon atau label bentuk khusus." },
  { name: 'data-skeleton="keep"', type: "atribut", note: "Tetap tampil apa adanya, mis. judul yang selalu sama." },
  { name: 'data-skeleton="hide"', type: "atribut", note: "Disembunyikan, tapi tempatnya tetap ada." },
];

/* ================= DEMO ================= */

const CARD_GRID = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

/** Pura-pura memuat data selama `ms`. */
const useFakeLoading = (isInitiallyLoading = true) => {
  const [isLoading, setIsLoading] = useState(isInitiallyLoading);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const load = (ms: number) => {
    clearTimeout(timer.current);
    setIsLoading(true);
    timer.current = setTimeout(() => setIsLoading(false), ms);
  };
  return { isLoading, setIsLoading, load };
};

const AutoDemo = () => {
  const { isLoading, setIsLoading } = useFakeLoading();

  return (
    <>
      <BaseButton size="sm" variant="outline" onClick={() => setIsLoading(!isLoading)}>
        {isLoading ? "Tampilkan data" : "Tampilkan skeleton"}
      </BaseButton>
      <UISkeletonAuto
        isLoading={isLoading}
        count={3}
        sample={<MemberCard member={SAMPLE_MEMBER} />}
        sampleClassName={CARD_GRID}
      >
        <div className={CARD_GRID}>
          {MEMBERS.map((member) => (
            <MemberCard key={member.name} member={member} />
          ))}
        </div>
      </UISkeletonAuto>
    </>
  );
};

const TicketSkeleton = () => (
  <div className="flex overflow-hidden rounded-xl border border-gray-200 dark:border-white/10">
    <BaseSkeleton variant="rect" width={28} height="auto" rounded="0" />
    <div className="flex flex-1 flex-col gap-4 p-5">
      <BaseSkeleton lines={2} lastLineWidth="40%" />
      <div className="flex gap-2">
        <BaseSkeleton variant="rect" width={16} height={6} rounded="full" />
        <BaseSkeleton variant="rect" width={20} height={6} rounded="full" />
      </div>
    </div>
  </div>
);

const FlickerDemo = () => {
  const plain = useFakeLoading(false);
  const guarded = useFakeLoading(false);
  const loadBoth = (ms: number) => {
    plain.load(ms);
    guarded.load(ms);
  };
  const content = <p className="flex h-12 items-center font-medium">Pesanan INV-2041 siap dikirim</p>;
  const skeleton = (
    <div className="flex h-12 items-center">
      <BaseSkeleton lines={1} width="70%" />
    </div>
  );

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <BaseButton size="sm" variant="outline" onClick={() => loadBoth(120)}>
          Server cepat (0,12 detik)
        </BaseButton>
        <BaseButton size="sm" variant="outline" onClick={() => loadBoth(280)}>
          Sedang (0,28 detik)
        </BaseButton>
        <BaseButton size="sm" variant="outline" onClick={() => loadBoth(2000)}>
          Lambat (2 detik)
        </BaseButton>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
          <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Tanpa pengaturan</p>
          <UISkeletonGroup isLoading={plain.isLoading} skeleton={skeleton}>
            {content}
          </UISkeletonGroup>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
          <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">delay 200, minDuration 500</p>
          <UISkeletonGroup isLoading={guarded.isLoading} delay={200} minDuration={500} skeleton={skeleton}>
            {content}
          </UISkeletonGroup>
        </div>
      </div>
    </>
  );
};

const Labeled = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">{label}</p>
    {children}
  </div>
);

/* ================= HALAMAN ================= */

const DocMiscSkeleton = () => (
  <Stack gap={6}>
    <Card.Root>
      <Card.Header>
        <Card.Title>Pilih yang mana?</Card.Title>
        <Card.Description>
          Skeleton menggambarkan bentuk konten yang sedang dimuat, supaya halaman terasa cepat dan tidak bergeser saat
          datanya datang. Ada empat cara, dari yang paling praktis.
        </Card.Description>
      </Card.Header>
      <Card.Body>
        <UITable
          caption="Pilihan skeleton"
          isCaptionHidden
          rowKey="component"
          data={CHOICES}
          columns={[
            { key: "need", header: "Kebutuhan", isWrapped: true },
            { key: "component", header: "Pakai", cell: ({ component }) => <code className="text-xs">{component}</code> },
            { key: "reason", header: "Alasannya", isWrapped: true },
          ]}
        />
      </Card.Body>
    </Card.Root>

    <DocExample
      title="1. Susunan siap pakai"
      description="Tersedia 17 bentuk. Pilih bentuk, animasi, dan warnanya, lalu salin kodenya."
      code={`import UISkeletonLayout from "@/components/shared/molecules/UISkeletonLayout";

const { data, isLoading } = useUsers(params);

<UISkeletonLayout variant="table" count={10} columns={5} isLoading={isLoading}>
  <UserTable users={data?.data.data ?? []} />
</UISkeletonLayout>`}
    >
      <LayoutPlayground />
    </DocExample>

    <DocExample
      title="2. Otomatis dari komponen asli"
      description="Beri komponenmu data contoh, dan bentuknya langsung menjadi skeleton. Saat komponennya berubah, skeletonnya ikut berubah."
      code={`import UISkeletonAuto from "@/components/shared/molecules/UISkeletonAuto";

// Hanya untuk membentuk skeleton, tidak pernah terbaca pengguna
const SAMPLE = { name: "Nama anggota", role: "Jabatan panjang", bio: "Penjelasan singkat, kira-kira dua baris.", projects: 10 };

<UISkeletonAuto
  isLoading={isLoading}
  count={3}
  sample={<MemberCard member={SAMPLE} />}
  sampleClassName="grid gap-4 lg:grid-cols-3"
>
  <div className="grid gap-4 lg:grid-cols-3">
    {members.map((member) => <MemberCard key={member.id} member={member} />)}
  </div>
</UISkeletonAuto>`}
    >
      <AutoDemo />
      <DocPropsTable caption="Atur bagian tertentu di dalam komponennya" rows={ATTRIBUTE_ROWS} />
    </DocExample>

    <DocExample
      title="3. Susun sendiri"
      description="Gabungkan BaseSkeleton sesuai kebutuhan. Animasi dan warna cukup diatur sekali di UISkeletonGroup."
      code={`import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";
import UISkeletonGroup from "@/components/shared/molecules/UISkeletonGroup";

const TicketSkeleton = () => (
  <div className="flex overflow-hidden rounded-xl border">
    <BaseSkeleton variant="rect" width={28} height="auto" rounded="0" />
    <div className="flex flex-1 flex-col gap-4 p-5">
      <BaseSkeleton lines={2} lastLineWidth="40%" />
      <div className="flex gap-2">
        <BaseSkeleton variant="rect" width={16} height={6} rounded="full" />
        <BaseSkeleton variant="rect" width={20} height={6} rounded="full" />
      </div>
    </div>
  </div>
);

<UISkeletonGroup animation="shine" isLoading={isLoading} skeleton={<TicketSkeleton />}>
  {() => <Ticket ticket={data} />}
</UISkeletonGroup>`}
    >
      <div className="max-w-md">
        <UISkeletonGroup animation="shine" skeleton={<TicketSkeleton />} />
      </div>
    </DocExample>

    <DocExample
      title="4. Bentuk dasar"
      description="Tiga bentuk yang menjadi bahan semua susunan di atas."
      code={`<BaseSkeleton />                                       // 3 baris teks
<BaseSkeleton lines={2} lastLineWidth="35%" />
<BaseSkeleton variant="circle" width={14} />           // 56px
<BaseSkeleton variant="rect" aspectRatio={16 / 9} />   // gambar

// Bungkus konten yang ukurannya sudah pasti
<BaseSkeleton isLoading={isLoading}>
  <Price value={price} />
</BaseSkeleton>`}
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Labeled label="text">
          <BaseSkeleton />
        </Labeled>
        <Labeled label='lines={2} lastLineWidth="35%"'>
          <BaseSkeleton lines={2} lastLineWidth="35%" />
        </Labeled>
        <Labeled label="circle">
          <BaseSkeleton variant="circle" width={14} />
        </Labeled>
        <Labeled label="rect, aspectRatio={16 / 9}">
          <BaseSkeleton variant="rect" aspectRatio={16 / 9} width="60%" />
        </Labeled>
      </div>
    </DocExample>

    <DocExample
      title="5. Animasi, warna, dan kecepatan"
      description="Berlaku untuk keempat komponen. Animasinya berhenti sendiri untuk pengguna yang mengurangi gerakan di perangkatnya."
      code={`<BaseSkeleton animation="shine" />
<BaseSkeleton color="blue.subtle" />                    // token Chakra, ikut mode gelap
<BaseSkeleton animation="shine" color="#c4b5fd" highlightColor="#ede9fe" />
<BaseSkeleton duration={0.6} />                         // lebih cepat`}
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Labeled label='animation="shine"'>
          <BaseSkeleton animation="shine" />
        </Labeled>
        <Labeled label='color="blue.subtle"'>
          <BaseSkeleton color="blue.subtle" />
        </Labeled>
        <Labeled label="shine dengan dua warna">
          <BaseSkeleton animation="shine" color="#c4b5fd" highlightColor="#ede9fe" />
        </Labeled>
        <Labeled label="duration={0.6}">
          <BaseSkeleton duration={0.6} />
        </Labeled>
      </div>
    </DocExample>

    <DocExample
      title="6. Cegah kedipan"
      description="Jika server cepat, skeleton hanya berkedip sekejap dan justru mengganggu. Coba ketiga tombol dan bandingkan."
      code={`// Data yang datang di bawah 0,2 detik tidak memunculkan skeleton.
// Begitu muncul, skeleton bertahan minimal 0,5 detik.
<UISkeletonLayout variant="list" isLoading={isLoading} delay={200} minDuration={500}>
  <UserList users={users} />
</UISkeletonLayout>`}
    >
      <FlickerDemo />
    </DocExample>

    <DocExample
      title="7. Dengan React Query"
      description="Pakai isLoading, bukan isFetching. isLoading hanya aktif saat belum ada data sama sekali, jadi data lama tidak tertutup skeleton setiap kali disegarkan."
      code={`const { data, error, isLoading, refetch } = useTagDetail(id);

if (error) return <UIErrorState error={error} onRetry={() => void refetch()} />;

return (
  <UISkeletonLayout variant="detail" isLoading={isLoading}>
    {/* Fungsi: baru dijalankan setelah datanya ada */}
    {() => data && <TagDetail tag={data.data} />}
  </UISkeletonLayout>
);`}
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Samakan jumlah item dengan data yang biasanya muncul, supaya tinggi halaman tidak berubah.</li>
        <li>Untuk proses setelah tombol ditekan, seperti menyimpan, pakai isLoading di BaseButton.</li>
        <li>UITable dan AppDataTable sudah punya skeleton sendiri. Cukup isi prop loading-nya.</li>
        <li>Pakai animation=&quot;none&quot; jika ada ratusan skeleton di satu layar.</li>
      </ul>
    </DocExample>

    <DocPropsTable caption="Tampilan (semua komponen)" rows={STYLE_ROWS} />
    <DocPropsTable caption="Memuat (UISkeletonLayout, UISkeletonAuto, UISkeletonGroup)" rows={LOADING_ROWS} />
    <DocPropsTable caption="Khusus UISkeletonLayout" rows={LAYOUT_ROWS} />
    <DocPropsTable caption="Khusus UISkeletonAuto" rows={AUTO_ROWS} />
    <DocPropsTable caption="Khusus UISkeletonGroup" rows={GROUP_ROWS} />
    <DocPropsTable caption="Khusus BaseSkeleton" rows={BASE_ROWS} />
  </Stack>
);

export default DocMiscSkeleton;
