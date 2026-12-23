import { Stack } from "@chakra-ui/react";

import AppActivityFeed, { type ActivityItem } from "@/components/shared/organisms/AppActivityFeed";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const ITEMS: ActivityItem[] = [
  { id: 1, user: "Fathan Rohman", action: "mengedit", target: "Halaman Beranda", time: "2 jam lalu" },
  { id: 2, user: "Shinta Wulandari", action: "membuat", target: "Artikel Blog", time: "4 jam lalu" },
  { id: 3, user: "Daniel Wijaya", action: "mempublikasikan", target: "Tentang Kami", time: "6 jam lalu" },
];

const DocPanelActivityFeed = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppActivityFeed</code> menampilkan riwayat aktivitas pengguna. Setiap item menyebut siapa, melakukan
            apa, pada apa, dan kapan.
          </>
        }
        code={`import AppActivityFeed, { type ActivityItem } from "@/components/shared/organisms/AppActivityFeed";

const items: ActivityItem[] = [
  { id: 1, user: "Fathan Rohman", action: "mengedit", target: "Halaman Beranda", time: "2 jam lalu" },
];

<AppActivityFeed items={items} />`}
      >
        <AppActivityFeed items={ITEMS} />
      </DocExample>

      <DocExample
        title="2. Judul"
        description={
          <>
            <code>title</code> menampilkan judul di atas daftar.
          </>
        }
        code={`<AppActivityFeed title="Aktivitas terbaru" items={items} />`}
      >
        <AppActivityFeed title="Aktivitas terbaru" items={ITEMS} />
      </DocExample>

      <DocExample
        title="3. Keadaan kosong"
        description={
          <>
            Saat <code>items</code> kosong, <code>emptyText</code> ditampilkan. Isinya bisa teks atau elemen React.
          </>
        }
        code={`<AppActivityFeed title="Kosong" items={[]} emptyText="Belum ada aktivitas dalam 7 hari terakhir." />`}
      >
        <AppActivityFeed title="Kosong" items={[]} emptyText="Belum ada aktivitas dalam 7 hari terakhir." />
      </DocExample>

      <DocExample
        title="4. Props"
        description="Ringkasan props dan tipe data item."
        code={`interface ActivityItem {
  id: string | number;
  user: string;
  action: string;
  target: string;
  time: string;
}

interface AppActivityFeedProps {
  title?: string;
  items: ActivityItem[];
  emptyText?: ReactNode;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>id</code> dipakai sebagai key saat render. Pastikan unik dalam satu daftar.</li>
          <li><code>time</code> ditampilkan apa adanya sebagai teks, jadi format waktu diatur di sisi pemanggil.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelActivityFeed;
