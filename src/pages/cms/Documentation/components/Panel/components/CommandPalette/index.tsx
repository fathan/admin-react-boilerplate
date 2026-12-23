import { useMemo, useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";
import { FileText, Moon, Plus, Settings } from "lucide-react";

import AppCommandPalette, { type AppCommand } from "@/components/shared/organisms/AppCommandPalette";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocPanelCommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [lastRun, setLastRun] = useState("-");

  const commands: AppCommand[] = useMemo(
    () => [
      {
        id: "new-doc",
        label: "Buat dokumen baru",
        group: "Aksi",
        icon: <Plus className="h-4 w-4" />,
        shortcut: "Ctrl+N",
        keywords: ["tambah", "create"],
        onSelect: () => setLastRun("Buat dokumen baru"),
      },
      {
        id: "open-doc",
        label: "Buka dokumen terakhir",
        group: "Aksi",
        icon: <FileText className="h-4 w-4" />,
        onSelect: () => setLastRun("Buka dokumen terakhir"),
      },
      {
        id: "settings",
        label: "Pengaturan",
        group: "Navigasi",
        icon: <Settings className="h-4 w-4" />,
        keywords: ["config", "konfigurasi"],
        onSelect: () => setLastRun("Pengaturan"),
      },
      {
        id: "theme",
        label: "Ganti tema gelap",
        group: "Navigasi",
        icon: <Moon className="h-4 w-4" />,
        shortcut: "Ctrl+Shift+L",
        disabled: true,
        onSelect: () => setLastRun("Ganti tema"),
      },
    ],
    [],
  );

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppCommandPalette</code> adalah kotak pencarian perintah. Buka dengan tombol di bawah atau tekan{" "}
            <strong>Ctrl+K</strong> (Cmd+K di macOS). Ketik untuk mencari, lalu tekan Enter untuk menjalankan.
          </>
        }
        code={`import AppCommandPalette, { type AppCommand } from "@/components/shared/organisms/AppCommandPalette";

const [open, setOpen] = useState(false);

const commands: AppCommand[] = [
  { id: "new", label: "Buat dokumen", group: "Aksi", onSelect: () => createDoc() },
  { id: "settings", label: "Pengaturan", group: "Navigasi", onSelect: () => goSettings() },
];

<AppCommandPalette open={open} onOpenChange={setOpen} commands={commands} />`}
      >
        <Stack gap={3}>
          <div className="flex items-center gap-3">
            <Button size="sm" onClick={() => setOpen(true)}>
              Buka palette
            </Button>
            <Text fontSize="sm" color="fg.muted">Di halaman ini Ctrl+K membuka pencarian menu di header.</Text>
          </div>
          <Text fontSize="sm" color="fg.muted">
            Perintah terakhir yang dijalankan: <code>{lastRun}</code>
          </Text>
          {/* Ctrl+K sudah dipakai pencarian menu di header; tanpa ini keduanya terbuka bersamaan */}
          <AppCommandPalette open={open} onOpenChange={setOpen} commands={commands} enableShortcut={false} />
        </Stack>
      </DocExample>

      <DocExample
        title="2. Grup, ikon, dan pintasan"
        description={
          <>
            <code>group</code> mengelompokkan perintah. <code>icon</code> tampil di sebelah label, dan{" "}
            <code>shortcut</code> hanya ditampilkan sebagai petunjuk. Perintah dengan <code>disabled</code> tampil tetapi
            tidak bisa dijalankan.
          </>
        }
        code={`{ id: "new-doc", label: "Buat dokumen baru", group: "Aksi", icon: <Plus />, shortcut: "Ctrl+N" }
{ id: "theme", label: "Ganti tema gelap", group: "Navigasi", disabled: true }`}
      >
        <Text fontSize="sm" color="fg.muted">
          Buka palette untuk melihat grup Aksi dan Navigasi. Perintah "Ganti tema gelap" tampil tetapi nonaktif.
        </Text>
      </DocExample>

      <DocExample
        title="3. Kata kunci"
        description={
          <>
            <code>keywords</code> menambah kata pencarian yang tidak terlihat. Misalnya mengetik "config" akan
            menemukan "Pengaturan".
          </>
        }
        code={`{ id: "settings", label: "Pengaturan", keywords: ["config", "konfigurasi"], onSelect: goSettings }`}
      >
        <Text fontSize="sm" color="fg.muted">
          Coba ketik <code>config</code> di palette, perintah Pengaturan akan muncul.
        </Text>
      </DocExample>

      <DocExample
        title="4. Props"
        description="Ringkasan props AppCommandPalette dan AppCommand."
        code={`interface AppCommand {
  id: string;
  label: string;
  group?: string;
  icon?: ReactNode;
  shortcut?: string;
  keywords?: string[];
  disabled?: boolean;
  onSelect: () => void;
}

interface AppCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: AppCommand[];
  placeholder?: string;
  emptyText?: string;
  enableShortcut?: boolean;   // default true, Ctrl+K global
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Ketik untuk mencari, panah atas dan bawah untuk memilih, Enter untuk menjalankan, dan Escape untuk menutup.</li>
          <li><code>enableShortcut={"{false}"}</code> mematikan Ctrl+K jika bentrok dengan pintasan lain.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelCommandPalette;
