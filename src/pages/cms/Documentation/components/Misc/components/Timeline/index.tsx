import { Stack } from "@chakra-ui/react";
import { Check, Clock, Truck, X } from "lucide-react";

import BaseTimeline, { type BaseTimelineItem } from "@/components/shared/atoms/BaseTimeline";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const ORDER_ITEMS: BaseTimelineItem[] = [
  { id: "1", title: "Pesanan dibuat", description: "Pesanan diterima sistem", time: "10:00", status: "info", icon: <Clock className="h-3 w-3" /> },
  { id: "2", title: "Pembayaran berhasil", description: "Transfer bank terverifikasi", time: "10:12", status: "success", icon: <Check className="h-3 w-3" /> },
  { id: "3", title: "Dalam pengiriman", description: "Kurir sedang menuju alamat", time: "13:40", status: "warning", icon: <Truck className="h-3 w-3" /> },
  { id: "4", title: "Pengiriman gagal", description: "Alamat tidak ditemukan", time: "17:05", status: "error", icon: <X className="h-3 w-3" /> },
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
        title="3. Props"
        description="Ringkasan props BaseTimeline."
        code={`interface BaseTimelineItem {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  time?: string;
  status?: "default" | "info" | "success" | "warning" | "error";
  icon?: ReactNode;
}

interface BaseTimelineProps {
  items: BaseTimelineItem[];
  className?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
          <li><code>title</code> wajib, sedangkan <code>description</code>, <code>time</code>, dan <code>icon</code> opsional.</li>
          <li>Urutan tampil mengikuti urutan array <code>items</code>.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscTimeline;
