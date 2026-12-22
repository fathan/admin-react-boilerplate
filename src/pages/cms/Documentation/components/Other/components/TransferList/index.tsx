import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import AppTransferList, { type TransferItem } from "@/components/shared/organisms/AppTransferList";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS: DocPropsRow[] = [
  { name: "items", type: "TransferItem[]", note: "Semua item dari kedua sisi: value, label, description, dan disabled." },
  { name: "value", type: "string[]", note: "value item di sisi kanan, sesuai urutan dipindahkan." },
  { name: "defaultValue", type: "string[]", defaultValue: "[]", note: "Nilai awal untuk mode tidak terkontrol." },
  { name: "onChange", type: "(value: string[]) => void", note: "Dipanggil setiap ada item yang pindah." },
  { name: "titles", type: "[string, string]", defaultValue: '["Tersedia", "Dipilih"]', note: "Judul sisi kiri dan kanan." },
  { name: "searchable", type: "boolean", defaultValue: "true", note: "Tampilkan pencarian di kedua sisi." },
  { name: "disabled", type: "boolean", defaultValue: "false", note: "Kunci seluruh komponen." },
  { name: "height", type: "number", defaultValue: "280", note: "Tinggi daftar dalam px." },
];

const PERMISSIONS: TransferItem[] = [
  { value: "dashboard.view", label: "Lihat dashboard", description: "Wajib untuk semua role", disabled: true },
  { value: "posts.view", label: "Lihat post" },
  { value: "posts.create", label: "Buat post" },
  { value: "posts.edit", label: "Edit post" },
  { value: "posts.delete", label: "Hapus post", description: "Tidak bisa dikembalikan" },
  { value: "users.view", label: "Lihat user" },
  { value: "users.edit", label: "Edit user" },
  { value: "media.upload", label: "Upload media" },
];

const DocOtherTransferList = () => {
  const [permissions, setPermissions] = useState(["dashboard.view", "posts.view"]);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppTransferList</code> memindahkan item di antara dua daftar. Item dengan <code>disabled</code>{" "}
            terkunci di sisinya, seperti "Lihat dashboard" di contoh ini.
          </>
        }
        code={`import AppTransferList, { type TransferItem } from "@/components/shared/organisms/AppTransferList";

const PERMISSIONS: TransferItem[] = [
  { value: "dashboard.view", label: "Lihat dashboard", description: "Wajib untuk semua role", disabled: true },
  { value: "posts.view", label: "Lihat post" },
  { value: "posts.create", label: "Buat post" },
];

const [permissions, setPermissions] = useState(["dashboard.view", "posts.view"]);

<AppTransferList
  items={PERMISSIONS}
  value={permissions}
  onChange={setPermissions}
  titles={["Permission tersedia", "Permission role"]}
/>`}
      >
        <AppTransferList
          items={PERMISSIONS}
          value={permissions}
          onChange={setPermissions}
          titles={["Permission tersedia", "Permission role"]}
        />
        <p className="text-sm text-gray-500 dark:text-gray-400">Nilai: {permissions.join(", ")}</p>
      </DocExample>

      <DocExample
        title="2. Tidak terkontrol, tanpa pencarian"
        description="Untuk daftar pendek, pencarian bisa dimatikan dan tingginya dikurangi."
        code={`<AppTransferList items={items} defaultValue={["users.view"]} searchable={false} height={180} />`}
      >
        <AppTransferList items={PERMISSIONS.slice(4)} defaultValue={["users.view"]} searchable={false} height={180} />
      </DocExample>

      <DocExample
        title="3. Props"
        description="Pilih semua hanya mencentang item yang sedang tampil, jadi bisa digabung dengan pencarian."
        code={`<AppTransferList items={items} value={value} onChange={setValue} disabled />`}
      >
        <DocPropsTable caption="AppTransferList" rows={PROPS} />
      </DocExample>
    </Stack>
  );
};

export default DocOtherTransferList;
