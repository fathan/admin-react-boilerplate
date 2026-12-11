import { useMemo, useState } from "react";
import { Button, Card, Stack } from "@chakra-ui/react";
import { FileText, Moon, Plus, Settings } from "lucide-react";

import AppCommandPalette, { type AppCommand } from "@/components/shared/organisms/AppCommandPalette";

const usageSnippet = `import AppCommandPalette from "@/components/shared/organisms/AppCommandPalette";

const [open, setOpen] = useState(false);

<AppCommandPalette
  open={open}
  onOpenChange={setOpen}
  commands={[
    { id: "new", label: "Buat dokumen", group: "Aksi", shortcut: "Ctrl+N", onSelect: createDoc },
    { id: "settings", label: "Pengaturan", group: "Navigasi", keywords: ["config"], onSelect: goSettings },
  ]}
/>`;

const DocPanelCommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [lastRun, setLastRun] = useState("-");

  const commands: AppCommand[] = useMemo(
    () => [
      {
        id: "new-doc",
        label: "Buat dokumen baru",
        group: "Aksi",
        icon: <Plus className="w-4 h-4" />,
        shortcut: "Ctrl+N",
        keywords: ["tambah", "create"],
        onSelect: () => setLastRun("Buat dokumen baru"),
      },
      {
        id: "open-doc",
        label: "Buka dokumen terakhir",
        group: "Aksi",
        icon: <FileText className="w-4 h-4" />,
        onSelect: () => setLastRun("Buka dokumen terakhir"),
      },
      {
        id: "settings",
        label: "Pengaturan",
        group: "Navigasi",
        icon: <Settings className="w-4 h-4" />,
        keywords: ["config", "konfigurasi"],
        onSelect: () => setLastRun("Pengaturan"),
      },
      {
        id: "theme",
        label: "Ganti tema gelap",
        group: "Navigasi",
        icon: <Moon className="w-4 h-4" />,
        shortcut: "Ctrl+Shift+L",
        disabled: true,
        onSelect: () => setLastRun("Ganti tema"),
      },
    ],
    []
  );

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Command palette</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="flex items-center gap-4">
            <Button onClick={() => setOpen(true)}>Buka palette</Button>
            <span className="text-sm text-gray-500">Atau tekan Ctrl+K (Cmd+K di macOS)</span>
          </div>
          <p className="mt-3 text-sm text-gray-500">
            Perintah terakhir yang dijalankan: <code>{lastRun}</code>
          </p>
          <AppCommandPalette open={open} onOpenChange={setOpen} commands={commands} />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>commands</code>: {"{ id, label, group?, icon?, shortcut?, keywords?, disabled?, onSelect }"}.</li>
            <li>Ketik untuk mencari, panah atas/bawah untuk memilih, Enter untuk menjalankan, Escape untuk menutup.</li>
            <li><code>enableShortcut</code> (default true) mengaktifkan Ctrl+K secara global; matikan jika bentrok.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocPanelCommandPalette;
