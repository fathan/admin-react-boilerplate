import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";
import { AlertTriangle, CheckCircle2, UserPlus } from "lucide-react";

import AppNotificationCenter, { type AppNotificationItem } from "@/components/shared/organisms/AppNotificationCenter";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const INITIAL_ITEMS: AppNotificationItem[] = [
  { id: "1", title: "Pesanan baru #1024", description: "Pembayaran sudah diterima", time: "5 menit lalu", read: false, icon: <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" /> },
  { id: "2", title: "Stok menipis", description: "Produk A tersisa 3 unit", time: "1 jam lalu", read: false, icon: <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" /> },
  { id: "3", title: "Pengguna baru mendaftar", time: "Kemarin", read: true, icon: <UserPlus className="h-4 w-4 text-blue-600 dark:text-blue-400" /> },
];

const DocPanelNotificationCenter = () => {
  const [items, setItems] = useState<AppNotificationItem[]>(INITIAL_ITEMS);
  const unread = items.filter((item) => !item.read).length;

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppNotificationCenter</code> menampilkan lonceng dengan jumlah notifikasi yang belum dibaca. Klik
            lonceng untuk membuka daftarnya. Klik satu notifikasi untuk menandainya sudah dibaca.
          </>
        }
        code={`import AppNotificationCenter from "@/components/shared/organisms/AppNotificationCenter";

<AppNotificationCenter
  items={notifications}
  onItemClick={(id) => markRead(id)}
  onMarkAllRead={markAllRead}
/>`}
      >
        <Stack gap={2}>
          <AppNotificationCenter
            items={items}
            onItemClick={(id) =>
              setItems((prev) => prev.map((item) => (item.id === id ? { ...item, read: true } : item)))
            }
            onMarkAllRead={() => setItems((prev) => prev.map((item) => ({ ...item, read: true })))}
          />
          <Text fontSize="sm" color="fg.muted">
            Belum dibaca: {unread} dari {items.length}
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Keadaan kosong"
        description={
          <>
            Saat <code>items</code> kosong, <code>emptyText</code> ditampilkan di dalam daftar.
          </>
        }
        code={`<AppNotificationCenter items={[]} emptyText="Tidak ada notifikasi baru" />`}
      >
        <AppNotificationCenter items={[]} emptyText="Tidak ada notifikasi baru" />
      </DocExample>

      <DocExample
        title="3. Props"
        description="Ringkasan props AppNotificationCenter dan tipe item."
        code={`interface AppNotificationItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  time?: string;
  read?: boolean;     // false = belum dibaca
  icon?: ReactNode;
}

interface AppNotificationCenterProps {
  items: AppNotificationItem[];
  onItemClick?: (id: string) => void;
  onMarkAllRead?: () => void;
  title?: string;
  emptyText?: string;
  className?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Badge jumlah dihitung dari item dengan <code>read</code> bernilai <code>false</code>.</li>
          <li>State <code>read</code> dikelola oleh pemanggil, komponen tidak mengubahnya sendiri.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelNotificationCenter;
