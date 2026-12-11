import { Card, Stack } from "@chakra-ui/react";
import { Check, Clock, Truck, X } from "lucide-react";

import BaseTimeline from "@/components/shared/atoms/BaseTimeline";

const orderItems = [
  {
    id: "1",
    title: "Pesanan dibuat",
    description: "Pesanan #1024 diterima sistem",
    time: "12 Des 2026, 09:00",
    status: "info" as const,
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  {
    id: "2",
    title: "Pembayaran diterima",
    time: "12 Des 2026, 09:15",
    status: "success" as const,
    icon: <Check className="w-3.5 h-3.5" />,
  },
  {
    id: "3",
    title: "Dalam pengiriman",
    description: "Kurir sedang menuju alamat tujuan",
    time: "12 Des 2026, 13:40",
    status: "warning" as const,
    icon: <Truck className="w-3.5 h-3.5" />,
  },
  {
    id: "4",
    title: "Gagal dikirim",
    description: "Alamat tidak ditemukan",
    time: "13 Des 2026, 08:10",
    status: "error" as const,
    icon: <X className="w-3.5 h-3.5" />,
  },
];

const usageSnippet = `import BaseTimeline from "@/components/shared/atoms/BaseTimeline";

<BaseTimeline
  items={[
    { id: "1", title: "Pesanan dibuat", time: "09:00", status: "info" },
    { id: "2", title: "Pembayaran diterima", time: "09:15", status: "success" },
  ]}
/>`;

const DocMiscTimeline = () => {
  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Riwayat status pesanan</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseTimeline items={orderItems} />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>items</code>: {"{ id?, title, description?, time?, status?, icon? }"}.</li>
            <li><code>status</code>: "default" | "info" | "success" | "warning" | "error" (mewarnai penanda).</li>
            <li><code>icon</code>: ikon kustom di dalam penanda; jika kosong, titik berwarna dipakai.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscTimeline;
