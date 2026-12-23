import { Stack } from "@chakra-ui/react";

import BaseAvatarGroup, { type BaseAvatarGroupUser } from "@/components/shared/atoms/BaseAvatarGroup";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const TEAM: BaseAvatarGroupUser[] = [
  { name: "Andi Pratama" },
  { name: "Budi Santoso" },
  { name: "Citra Dewi" },
  { name: "Dimas Saputra" },
  { name: "Eka Putri" },
  { name: "Fajar Nugroho" },
];

const DocMiscAvatarGroup = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseAvatarGroup</code> menumpuk avatar dari daftar <code>users</code>. Secara default hanya tiga
            avatar yang tampil, sisanya disingkat menjadi <code>+N</code>.
          </>
        }
        code={`import BaseAvatarGroup from "@/components/shared/atoms/BaseAvatarGroup";

<BaseAvatarGroup users={team} />   // maksimal 3, sisanya +N`}
      >
        <BaseAvatarGroup users={TEAM} />
      </DocExample>

      <DocExample
        title="2. Batas tampil (max)"
        description={
          <>
            Atur jumlah avatar yang tampil dengan <code>max</code>.
          </>
        }
        code={`<BaseAvatarGroup users={team} max={2} />
<BaseAvatarGroup users={team} max={5} />`}
      >
        <Stack gap={3}>
          <BaseAvatarGroup users={TEAM} max={2} />
          <BaseAvatarGroup users={TEAM} max={5} />
        </Stack>
      </DocExample>

      <DocExample
        title="3. Ukuran"
        description={
          <>
            <code>size</code> bisa <code>sm</code>, <code>md</code> (default), <code>lg</code>, atau <code>xl</code>.
            Ukuran lencana "+N" ikut menyesuaikan.
          </>
        }
        code={`<BaseAvatarGroup users={team} max={5} size="sm" />
<BaseAvatarGroup users={team} max={5} size="md" />
<BaseAvatarGroup users={team} max={5} size="lg" />
<BaseAvatarGroup users={team} max={5} size="xl" />`}
      >
        <Stack gap={3}>
          {(["sm", "md", "lg", "xl"] as const).map((size) => (
            <BaseAvatarGroup key={size} users={TEAM} max={5} size={size} />
          ))}
        </Stack>
      </DocExample>

      <DocExample
        title="4. Dengan foto"
        description={
          <>
            Isi <code>src</code> pada setiap user untuk menampilkan foto. User tanpa <code>src</code> tetap
            menampilkan inisial.
          </>
        }
        code={`const users = [
  { name: "Budi Santoso", src: "https://i.pravatar.cc/150?img=12" },
  { name: "Ani Lestari", src: "https://i.pravatar.cc/150?img=5" },
  { name: "Citra Dewi" },
];

<BaseAvatarGroup users={users} />`}
      >
        <BaseAvatarGroup
          users={[
            { name: "Budi Santoso", src: "https://i.pravatar.cc/150?img=12" },
            { name: "Ani Lestari", src: "https://i.pravatar.cc/150?img=5" },
            { name: "Citra Dewi" },
          ]}
          size="lg"
        />
      </DocExample>

      <DocExample
        title="5. Props"
        description="Ringkasan props BaseAvatarGroup."
        code={`interface BaseAvatarGroupProps {
  users: { name: string; src?: string }[];
  max?: number;                               // default 3
  size?: "sm" | "md" | "lg" | "xl";           // default "md"
  className?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>users</code> wajib diisi. Setiap item berisi <code>name</code> dan opsional <code>src</code>.</li>
          <li><code>max</code> menentukan jumlah avatar yang tampil sebelum disingkat.</li>
          <li>Grup diberi <code>role="group"</code> dengan daftar nama sebagai label untuk pembaca layar.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscAvatarGroup;
