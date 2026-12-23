import { Stack, Text } from "@chakra-ui/react";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseAvatarGroup, { type BaseAvatarGroupUser } from "@/components/shared/atoms/BaseAvatarGroup";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const SIZES = ["sm", "md", "lg", "xl"] as const;
const PIXEL_SIZES = [24, 32, 48, 64] as const;
const STATUSES = ["online", "away", "offline"] as const;

const GROUP_USERS: BaseAvatarGroupUser[] = [
  { name: "Budi Santoso", src: "https://i.pravatar.cc/150?img=12" },
  { name: "Ani Lestari", src: "https://i.pravatar.cc/150?img=5" },
  { name: "Citra Dewi" },
  { name: "Doni Pratama" },
  { name: "Eka Putri" },
  { name: "Fajar Nugroho" },
];

const DocMiscAvatar = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Ukuran"
        description={
          <>
            Empat ukuran bawaan: <code>sm</code>, <code>md</code> (default), <code>lg</code>, dan <code>xl</code>.
          </>
        }
        code={`<BaseAvatar name="John Doe" size="sm" />
<BaseAvatar name="John Doe" size="md" />
<BaseAvatar name="John Doe" size="lg" />
<BaseAvatar name="John Doe" size="xl" />`}
      >
        <div className="flex flex-row flex-wrap items-end gap-4">
          {SIZES.map((size) => (
            <div key={size} className="flex flex-col items-center gap-1">
              <BaseAvatar name="John Doe" size={size} />
              <Text fontSize="xs" color="fg.muted">{size}</Text>
            </div>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="2. Ukuran dalam piksel"
        description={
          <>
            Isi <code>size</code> dengan angka untuk ukuran bebas dalam piksel.
          </>
        }
        code={`<BaseAvatar name="Jane Smith" size={24} />
<BaseAvatar name="Jane Smith" size={48} />
<BaseAvatar name="Jane Smith" size={64} />`}
      >
        <div className="flex flex-row flex-wrap items-end gap-4">
          {PIXEL_SIZES.map((size) => (
            <div key={size} className="flex flex-col items-center gap-1">
              <BaseAvatar name="Jane Smith" size={size} />
              <Text fontSize="xs" color="fg.muted">{size}px</Text>
            </div>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="3. Gambar dan cadangan"
        description={
          <>
            Isi <code>src</code> untuk menampilkan foto. Jika gambar gagal dimuat, avatar otomatis kembali menampilkan
            inisial, jadi tidak ada gambar rusak di layar.
          </>
        }
        code={`<BaseAvatar src="https://i.pravatar.cc/150?img=1" name="John Doe" size="lg" />

// URL yang gagal dimuat, tampil sebagai inisial
<BaseAvatar src="https://contoh.invalid/foto.jpg" name="Rina Putri" size="lg" />`}
      >
        <div className="flex flex-row flex-wrap items-center gap-4">
          <BaseAvatar src="https://i.pravatar.cc/150?img=1" name="John Doe" size="lg" />
          <div className="flex flex-col items-center gap-1">
            <BaseAvatar src="https://contoh.invalid/foto.jpg" name="Rina Putri" size="lg" />
            <Text fontSize="xs" color="fg.muted">URL gagal</Text>
          </div>
        </div>
      </DocExample>

      <DocExample
        title="4. Inisial"
        description={
          <>
            Tanpa <code>src</code>, avatar menampilkan dua huruf pertama dari dua kata pertama. Jika <code>name</code>{" "}
            kosong, tampil <code>?</code>.
          </>
        }
        code={`<BaseAvatar name="Budi" />              // B
<BaseAvatar name="Budi Santoso" />     // BS
<BaseAvatar name="John Ronald Doe" />  // JR
<BaseAvatar />                         // ?`}
      >
        <div className="flex flex-row flex-wrap items-center gap-4">
          <BaseAvatar name="Budi" size="lg" />
          <BaseAvatar name="Budi Santoso" size="lg" />
          <BaseAvatar name="John Ronald Doe" size="lg" />
          <BaseAvatar size="lg" />
        </div>
      </DocExample>

      <DocExample
        title="5. Status"
        description={
          <>
            <code>status</code> menampilkan titik di pojok kanan bawah: <code>online</code> (hijau), <code>away</code>{" "}
            (kuning), dan <code>offline</code> (merah). Teks status tersedia untuk pembaca layar.
          </>
        }
        code={`<BaseAvatar name="Jane Smith" status="online" />
<BaseAvatar name="Jane Smith" status="away" />
<BaseAvatar name="Jane Smith" status="offline" />`}
      >
        <div className="flex flex-row flex-wrap items-center gap-4">
          {STATUSES.map((status) => (
            <div key={status} className="flex flex-col items-center gap-1">
              <BaseAvatar name="Jane Smith" size="lg" status={status} />
              <Text fontSize="xs" color="fg.muted">{status}</Text>
            </div>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="6. Contoh: kartu profil"
        description="Kombinasi avatar, nama, dan status dalam satu kartu sederhana."
        code={`<div className="flex items-center gap-3">
  <BaseAvatar src={user.photo} name={user.name} size="lg" status="online" />
  <div>
    <p className="font-medium">{user.name}</p>
    <p className="text-sm text-gray-500">{user.role}</p>
  </div>
</div>`}
      >
        <div className="flex items-center gap-3 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-dark-surface p-4">
          <BaseAvatar src="https://i.pravatar.cc/150?img=3" name="Rina Putri" size="lg" status="online" />
          <div>
            <p className="font-medium text-gray-800 dark:text-gray-100">Rina Putri</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Admin · Online</p>
          </div>
        </div>
      </DocExample>

      <DocExample
        title="7. Grup avatar"
        description={
          <>
            <code>BaseAvatarGroup</code> menumpuk beberapa avatar. Sisa user di luar <code>max</code> disingkat menjadi{" "}
            <code>+N</code>. Default <code>max</code> adalah 3.
          </>
        }
        code={`import BaseAvatarGroup from "@/components/shared/atoms/BaseAvatarGroup";

<BaseAvatarGroup users={users} />              // maksimal 3, sisanya +N
<BaseAvatarGroup users={users} max={5} size="lg" />`}
      >
        <Stack gap={4}>
          <BaseAvatarGroup users={GROUP_USERS} />
          <BaseAvatarGroup users={GROUP_USERS} max={5} size="lg" />
        </Stack>
      </DocExample>

      <DocExample
        title="8. Props"
        description="Ringkasan props yang tersedia."
        code={`// BaseAvatar
interface BaseAvatarProps {
  src?: string;                              // URL foto, cadangan ke inisial jika gagal
  name?: string;                             // dipakai untuk inisial dan alt
  size?: "sm" | "md" | "lg" | "xl" | number; // default "md"
  status?: "online" | "offline" | "away";
  className?: string;
}

// BaseAvatarGroup
interface BaseAvatarGroupProps {
  users: { name: string; src?: string }[];
  max?: number;                              // default 3
  size?: "sm" | "md" | "lg" | "xl";          // default "md"
  className?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>name</code> dipakai untuk inisial dan teks alternatif gambar.</li>
          <li><code>size</code> menerima string bawaan atau angka dalam piksel.</li>
          <li><code>BaseAvatarGroup</code> menyusun avatar dengan jarak negatif agar saling menumpuk.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscAvatar;
