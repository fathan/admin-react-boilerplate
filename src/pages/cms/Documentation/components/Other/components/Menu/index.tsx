import { useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";
import { Copy, Pencil, Trash2 } from "lucide-react";

import UIMenu, { UIContextMenu, type UIMenuEntry } from "@/components/shared/molecules/UIMenu";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const ACTION_ITEMS: UIMenuEntry[] = [
  { value: "edit", label: "Ubah", icon: <Pencil className="h-4 w-4" />, shortcut: "Ctrl+E" },
  { value: "copy", label: "Salin", icon: <Copy className="h-4 w-4" />, shortcut: "Ctrl+C" },
  { type: "separator" },
  { value: "delete", label: "Hapus", icon: <Trash2 className="h-4 w-4" />, danger: true },
];

const ROW_ITEMS: UIMenuEntry[] = [
  { value: "view", label: "Lihat detail" },
  { value: "edit", label: "Ubah" },
  { type: "separator" },
  { value: "delete", label: "Hapus", danger: true },
  { value: "archive", label: "Arsipkan", disabled: true },
];

const DocOtherMenu = () => {
  const [lastAction, setLastAction] = useState("-");

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Menu dari tombol"
        description={
          <>
            <code>UIMenu</code> membuka menu dari tombol. <code>onSelect(value)</code> menerima nilai item yang dipilih.
            Item bisa diberi <code>shortcut</code> sebagai petunjuk.
          </>
        }
        code={`import UIMenu from "@/components/shared/molecules/UIMenu";

<UIMenu
  trigger={<Button variant="outline">Aksi</Button>}
  items={[
    { value: "edit", label: "Ubah", shortcut: "Ctrl+E" },
    { type: "separator" },
    { value: "delete", label: "Hapus", danger: true },
  ]}
  onSelect={(value) => handleAction(value)}
/>`}
      >
        <Stack gap={2} align="flex-start">
          <UIMenu trigger={<Button variant="outline">Aksi</Button>} items={ACTION_ITEMS} onSelect={setLastAction} />
          <Text fontSize="sm" color="fg.muted">
            Aksi terakhir: <code>{lastAction}</code>
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Menu klik kanan"
        description={
          <>
            <code>UIContextMenu</code> membungkus area apa pun, misalnya baris tabel. Klik kanan area di bawah untuk
            membukanya.
          </>
        }
        code={`import { UIContextMenu } from "@/components/shared/molecules/UIMenu";

<UIContextMenu items={rowItems} onSelect={handleRowAction}>
  <tr>...</tr>
</UIContextMenu>`}
      >
        <UIContextMenu items={ROW_ITEMS} onSelect={setLastAction}>
          <div className="rounded-lg border border-dashed border-gray-300 dark:border-white/20 p-6 text-center text-sm text-gray-600 dark:text-gray-400">
            Klik kanan area ini
          </div>
        </UIContextMenu>
      </DocExample>

      <DocExample
        title="3. Props"
        description="Ringkasan props UIMenu dan UIContextMenu."
        code={`interface UIMenuItem {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  shortcut?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
}
type UIMenuEntry = UIMenuItem | { type: "separator" };

interface UIMenuProps {
  trigger: ReactNode;
  items: UIMenuEntry[];
  onSelect?: (value: string) => void;
  placement?: "bottom-start" | "bottom-end" | "top-start" | "top-end";
}

interface UIContextMenuProps {
  children: ReactNode;
  items: UIMenuEntry[];
  onSelect?: (value: string) => void;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>danger</code> memberi warna merah pada aksi berisiko, seperti hapus.</li>
          <li>Gunakan <code>type: "separator"</code> untuk memisahkan kelompok aksi.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherMenu;
