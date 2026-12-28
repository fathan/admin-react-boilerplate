import { Button, Stack } from "@chakra-ui/react";
import { Pencil, Trash } from "lucide-react";

import UIDropdownMenu from "@/components/shared/molecules/UIDropdownMenu";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocOtherDropdownMenu = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>UIDropdownMenu</code> menampilkan daftar aksi saat tombol pemicu diklik. Setiap item punya{" "}
            <code>onSelect</code>.
          </>
        }
        code={`import UIDropdownMenu from "@/components/shared/molecules/UIDropdownMenu";

<UIDropdownMenu
  trigger={<Button variant="outline">Aksi</Button>}
  items={[
    { value: "edit", label: "Ubah", onSelect: () => edit() },
    { value: "delete", label: "Hapus", color: "fg.error", onSelect: () => remove() },
  ]}
/>`}
      >
        <UIDropdownMenu
          trigger={<Button variant="outline">Aksi</Button>}
          items={[
            { value: "edit", label: "Ubah", icon: <Pencil size={14} />, onSelect: () => window.alert("Ubah") },
            { value: "delete", label: "Hapus", color: "fg.error", icon: <Trash size={14} />, onSelect: () => window.alert("Hapus") },
          ]}
        />
      </DocExample>

      <DocExample
        title="2. Judul grup dan item nonaktif"
        description={
          <>
            <code>groupLabel</code> menampilkan judul di atas daftar. Item dengan <code>disabled</code> tampil tetapi tidak
            bisa dipilih.
          </>
        }
        code={`<UIDropdownMenu
  trigger={<Button variant="outline">Aksi baris</Button>}
  groupLabel="Aksi baris"
  items={[
    { value: "edit", label: "Ubah" },
    { value: "duplicate", label: "Duplikat", disabled: true },
  ]}
/>`}
      >
        <UIDropdownMenu
          trigger={<Button variant="outline">Aksi baris</Button>}
          groupLabel="Aksi baris"
          items={[
            { value: "edit", label: "Ubah", onSelect: () => undefined },
            { value: "duplicate", label: "Duplikat", disabled: true },
          ]}
        />
      </DocExample>

      <DocExample
        title="3. Item tersembunyi"
        description={
          <>
            <code>hidden: true</code> menyembunyikan item sepenuhnya, misalnya untuk aksi yang hanya boleh dilihat admin.
          </>
        }
        code={`items={[
  { value: "admin", label: "Khusus admin", hidden: true },
  { value: "public", label: "Terlihat semua orang" },
]}`}
      >
        <UIDropdownMenu
          trigger={<Button variant="subtle" colorPalette="primary">Item tersembunyi</Button>}
          items={[
            { value: "admin", label: "Khusus admin", hidden: true },
            { value: "public", label: "Terlihat semua orang", onSelect: () => undefined },
          ]}
        />
      </DocExample>

      <DocExample
        title="4. Props"
        description="Ringkasan props UIDropdownMenu."
        code={`interface UIDropdownMenuItem {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  color?: string;
  disabled?: boolean;
  hidden?: boolean;
  onSelect?: () => void;
}

interface UIDropdownMenuProps {
  trigger: ReactNode;
  items: UIDropdownMenuItem[];
  groupLabel?: ReactNode;
  width?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Untuk menu yang butuh satu handler terpusat, pakai <code>UIMenu</code> dengan <code>onSelect(value)</code>.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherDropdownMenu;
