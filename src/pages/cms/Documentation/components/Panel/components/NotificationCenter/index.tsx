import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";
import { AlertTriangle, CheckCircle2, UserPlus } from "lucide-react";

import AppNotificationCenter, { type AppNotificationItem } from "@/components/shared/organisms/AppNotificationCenter";

const initialItems: AppNotificationItem[] = [
  { id: "1", title: "Pesanan baru #1024", time: "5 menit lalu", read: false, icon: <CheckCircle2 className="w-4 h-4 text-green-600" /> },
  { id: "2", title: "Stok menipis", description: "Produk A tersisa 3 unit", time: "1 jam lalu", read: false, icon: <AlertTriangle className="w-4 h-4 text-yellow-600" /> },
  { id: "3", title: "Pengguna baru mendaftar", time: "Kemarin", read: true, icon: <UserPlus className="w-4 h-4 text-blue-600" /> },
];

const usageSnippet = `import AppNotificationCenter from "@/components/shared/organisms/AppNotificationCenter";

<AppNotificationCenter
  items={notifications}
  onItemClick={(id) => markRead(id)}
  onMarkAllRead={markAllRead}
/>`;

const DocPanelNotificationCenter = () => {
  const [items, setItems] = useState<AppNotificationItem[]>(initialItems);

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Lonceng notifikasi</Card.Title>
        </Card.Header>
        <Card.Body>
          <AppNotificationCenter
            items={items}
            onItemClick={(id) =>
              setItems((prev) => prev.map((item) => (item.id === id ? { ...item, read: true } : item)))
            }
            onMarkAllRead={() => setItems((prev) => prev.map((item) => ({ ...item, read: true })))}
          />
          <p className="mt-3 text-sm text-gray-500">
            Belum dibaca: {items.filter((item) => !item.read).length} dari {items.length}
          </p>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>items</code>: {"{ id, title, description?, time?, read?, icon? }"}.</li>
            <li>Badge menampilkan jumlah notifikasi yang belum dibaca.</li>
            <li><code>onItemClick(id)</code> dan <code>onMarkAllRead()</code>, plus <code>title</code> dan <code>emptyText</code>.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocPanelNotificationCenter;
