import { useState } from "react";
import { Button, Card, Stack } from "@chakra-ui/react";
import { Copy, Pencil, Trash2 } from "lucide-react";

import UIMenu, { UIContextMenu, type UIMenuEntry } from "@/components/shared/molecules/UIMenu";

const actionItems: UIMenuEntry[] = [
  { value: "edit", label: "Ubah", icon: <Pencil className="w-4 h-4" />, shortcut: "Ctrl+E" },
  { value: "copy", label: "Salin", icon: <Copy className="w-4 h-4" />, shortcut: "Ctrl+C" },
  { type: "separator" },
  { value: "delete", label: "Hapus", icon: <Trash2 className="w-4 h-4" />, danger: true },
];

const rowItems: UIMenuEntry[] = [
  { value: "view", label: "Lihat detail" },
  { value: "edit", label: "Ubah" },
  { type: "separator" },
  { value: "delete", label: "Hapus", danger: true },
  { value: "archive", label: "Arsipkan", disabled: true },
];

const usageSnippet = `import UIMenu, { UIContextMenu } from "@/components/shared/molecules/UIMenu";

<UIMenu
  trigger={<Button>Aksi</Button>}
  items={[
    { value: "edit", label: "Ubah" },
    { type: "separator" },
    { value: "delete", label: "Hapus", danger: true },
  ]}
  onSelect={(value) => console.log(value)}
/>

<UIContextMenu items={rowItems} onSelect={handleRowAction}>
  <tr>...</tr>
</UIContextMenu>`;

const DocOtherMenu = () => {
  const [lastAction, setLastAction] = useState<string>("-");

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Dropdown dari tombol</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="flex items-center gap-4">
            <UIMenu
              trigger={<Button variant="outline">Aksi</Button>}
              items={actionItems}
              onSelect={setLastAction}
            />
            <span className="text-sm text-gray-500">Aksi terakhir: {lastAction}</span>
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Klik kanan (context menu)</Card.Title>
        </Card.Header>
        <Card.Body>
          <UIContextMenu items={rowItems} onSelect={setLastAction}>
            <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-600">
              Klik kanan area ini
            </div>
          </UIContextMenu>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>items</code>: item {"{ value, label, icon?, shortcut?, disabled?, danger? }"} atau pemisah {"{ type: \"separator\" }"}.</li>
            <li><code>onSelect(value)</code> dipanggil saat item dipilih.</li>
            <li><code>UIContextMenu</code> membungkus area apa pun, misalnya baris tabel.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocOtherMenu;
