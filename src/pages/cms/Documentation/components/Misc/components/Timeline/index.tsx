import { Button, Stack } from "@chakra-ui/react";
import { Check, Clock, Truck, X } from "lucide-react";

import BaseTimeline, { type BaseTimelineItem } from "@/components/shared/atoms/BaseTimeline";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const ORDER_ITEMS: BaseTimelineItem[] = [
  { id: "1", title: "Pesanan dibuat", description: "Pesanan diterima sistem", time: "10:00", status: "info", icon: <Clock className="h-3 w-3" /> },
  { id: "2", title: "Pembayaran berhasil", description: "Transfer bank terverifikasi", time: "10:12", status: "success", icon: <Check className="h-3 w-3" /> },
  { id: "3", title: "Dalam pengiriman", description: "Kurir sedang menuju alamat", time: "13:40", status: "warning", icon: <Truck className="h-3 w-3" /> },
  { id: "4", title: "Pengiriman gagal", description: "Alamat tidak ditemukan", time: "17:05", status: "error", icon: <X className="h-3 w-3" /> },
];

const VARIANTS = [
  { variant: "solid", size: "sm" },
  { variant: "subtle", size: "md" },
  { variant: "outline", size: "lg" },
  { variant: "plain", size: "xl" },
] as const;

const PROPS_ROWS: DocPropsRow[] = [
  { name: "items", type: "BaseTimelineItem[]", defaultValue: "wajib diisi", note: "Daftar kejadian, tampil sesuai urutan array." },
  { name: "variant", type: '"solid" | "subtle" | "outline" | "plain"', defaultValue: '"solid"', note: "Gaya penanda." },
  { name: "size", type: '"sm" | "md" | "lg" | "xl"', defaultValue: '"lg"', note: "Ukuran penanda dan judul." },
  { name: "contentPlacement", type: '"start" | "end" | "alternate"', defaultValue: '"end"', note: "Posisi isi terhadap garis." },
  { name: "className", type: "string", note: "Class tambahan." },
];

const ITEM_ROWS: DocPropsRow[] = [
  { name: "title", type: "ReactNode", defaultValue: "wajib diisi", note: "Judul kejadian." },
  { name: "description", type: "ReactNode", note: "Penjelasan di bawah judul." },
  { name: "time", type: "string", note: "Keterangan waktu." },
  { name: "status", type: '"default" | "info" | "success" | "warning" | "error"', defaultValue: '"default"', note: "Warna penanda." },
  { name: "icon", type: "ReactNode", note: "Ikon, angka, atau avatar di dalam penanda." },
  { name: "content", type: "ReactNode", note: "Isi tambahan di bawah deskripsi." },
  { name: "id", type: "string", defaultValue: "indeks", note: "Isi jika urutan items bisa berubah." },
];

const DocMiscTimeline = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseTimeline</code> menampilkan urutan kejadian dari atas ke bawah. Setiap item punya judul, deskripsi,
            waktu, dan status.
          </>
        }
        code={`import BaseTimeline from "@/components/shared/atoms/BaseTimeline";

<BaseTimeline
  items={[
    { id: "1", title: "Pesanan dibuat", description: "Pesanan diterima", time: "10:00", status: "info" },
    { id: "2", title: "Pembayaran berhasil", time: "10:12", status: "success" },
  ]}
/>`}
      >
        <BaseTimeline
          items={[
            { id: "a", title: "Pesanan dibuat", description: "Pesanan diterima sistem", time: "10:00", status: "info" },
            { id: "b", title: "Pembayaran berhasil", description: "Transfer bank terverifikasi", time: "10:12", status: "success" },
          ]}
        />
      </DocExample>

      <DocExample
        title="2. Status dan ikon"
        description={
          <>
            <code>status</code> menentukan warna penanda: <code>default</code> (abu-abu), <code>info</code> (biru),{" "}
            <code>success</code> (hijau), <code>warning</code> (kuning), dan <code>error</code> (merah). Isi{" "}
            <code>icon</code> untuk mengganti titik dengan ikon.
          </>
        }
        code={`<BaseTimeline items={[
  { title: "Pesanan dibuat", status: "info", icon: <Clock /> },
  { title: "Pembayaran berhasil", status: "success", icon: <Check /> },
  { title: "Dalam pengiriman", status: "warning", icon: <Truck /> },
  { title: "Pengiriman gagal", status: "error", icon: <X /> },
]} />`}
      >
        <BaseTimeline items={ORDER_ITEMS} />
      </DocExample>

      <DocExample
        title="3. Variant dan ukuran"
        description={
          <>
            <code>variant</code> mengatur gaya penanda: <code>solid</code> (default), <code>subtle</code>,{" "}
            <code>outline</code>, atau <code>plain</code>. <code>size</code> mengatur ukuran penanda dan judul.
          </>
        }
        code={`<BaseTimeline items={items} variant="subtle" />
<BaseTimeline items={items} variant="outline" size="xl" />`}
      >
        <div className="grid gap-6 sm:grid-cols-2">
          {VARIANTS.map(({ variant, size }) => (
            <div key={variant}>
              <p className="mb-3 text-sm font-medium">
                {variant}, {size}
              </p>
              <BaseTimeline items={ORDER_ITEMS.slice(0, 3)} variant={variant} size={size} />
            </div>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="4. Posisi isi"
        description={
          <>
            <code>contentPlacement</code> menaruh isi di kanan garis (<code>end</code>, default), di kiri (
            <code>start</code>), atau bergantian (<code>alternate</code>).
          </>
        }
        code={`<BaseTimeline items={items} contentPlacement="alternate" />
<BaseTimeline items={items} contentPlacement="start" />`}
      >
        <BaseTimeline items={ORDER_ITEMS} contentPlacement="alternate" />
        <BaseTimeline items={ORDER_ITEMS.slice(0, 2)} contentPlacement="start" className="max-w-xs" />
      </DocExample>

      <DocExample
        title="5. Isi tambahan"
        description={
          <>
            Isi <code>content</code> dengan elemen apa pun, mis. komentar atau tombol. <code>icon</code> juga bisa berupa
            avatar atau angka.
          </>
        }
        code={`<BaseTimeline
  items={[
    {
      title: "Rina memberi komentar",
      time: "2 jam lalu",
      icon: "1",
      content: <div className="rounded-lg border p-3">Tolong lengkapi alamat pengiriman.</div>,
    },
  ]}
/>`}
      >
        <BaseTimeline
          items={[
            {
              title: "Rina memberi komentar",
              time: "2 jam lalu",
              status: "info",
              icon: "1",
              content: <div className="rounded-lg border p-3 text-sm">Tolong lengkapi alamat pengiriman.</div>,
            },
            {
              title: "Budi meminta persetujuan",
              time: "1 jam lalu",
              status: "warning",
              icon: "2",
              content: (
                <Button size="sm" variant="outline">
                  Lihat permintaan
                </Button>
              ),
            },
          ]}
        />
      </DocExample>

      <DocExample
        title="6. Parameter"
        description="Semua props BaseTimeline dan isi satu item."
        code={`<BaseTimeline items={items} variant="solid" size="lg" contentPlacement="end" />`}
      >
        <DocPropsTable caption="Props BaseTimeline" rows={PROPS_ROWS} />
        <DocPropsTable caption="BaseTimelineItem" rows={ITEM_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Urutan tampil mengikuti urutan array <code>items</code>.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscTimeline;
