import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";
import { FilePlus, FolderPlus, MessageCircle, Plus, Upload } from "lucide-react";

import UIFloatingButton, { type UIFloatingButtonPlacement } from "@/components/shared/molecules/UIFloatingButton";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PLACEMENTS: UIFloatingButtonPlacement[] = ["top-start", "top-end", "bottom-start", "bottom-center", "bottom-end"];

const PROPS_ROWS: DocPropsRow[] = [
  { name: "label", type: "string", defaultValue: "wajib diisi", note: "Nama tombol. Dibaca pembaca layar, dan tampil sebagai teks saat isExtended." },
  { name: "icon", type: "ReactNode", defaultValue: "wajib diisi", note: "Ikon tombol." },
  { name: "onClick", type: "(event) => void", note: "Aksi tombol. Tidak dipakai jika actions diisi." },
  { name: "actions", type: "UIFloatingButtonAction[]", note: "Jika diisi, tombol membuka menu berisi aksi ini." },
  { name: "isExtended", type: "boolean", defaultValue: "false", note: "Tampilkan label di samping ikon." },
  { name: "placement", type: '"top-start" | "top-end" | "bottom-start" | "bottom-center" | "bottom-end"', defaultValue: '"bottom-end"', note: "Posisi tombol." },
  { name: "offset", type: "token spacing", defaultValue: "6", note: "Jarak dari tepi." },
  { name: "strategy", type: '"fixed" | "absolute"', defaultValue: '"fixed"', note: "fixed menempel di layar, absolute di induk yang position: relative." },
  { name: "lainnya", type: "ButtonProps", note: "Props Button Chakra, mis. size (xl), colorPalette (blue), variant, dan loading." },
];

const ACTION_ROWS: DocPropsRow[] = [
  { name: "value", type: "string", defaultValue: "wajib diisi", note: "Harus unik di dalam satu daftar." },
  { name: "label", type: "ReactNode", defaultValue: "wajib diisi", note: "Teks aksi." },
  { name: "icon", type: "ReactNode", note: "Ikon di kiri teks." },
  { name: "onClick", type: "() => void", note: "Dipanggil saat aksi dipilih." },
  { name: "disabled", type: "boolean", defaultValue: "false", note: "Aksi tidak bisa dipilih." },
  { name: "danger", type: "boolean", defaultValue: "false", note: "Tampilkan dengan warna merah." },
  { name: "shortcut", type: "ReactNode", note: "Teks pintasan di kanan, mis. Ctrl+N." },
];

const DEMO_AREA = "relative h-64 overflow-hidden rounded-lg border p-4";

const DocButtonFloating = () => {
  const [clickCount, setClickCount] = useState(0);
  const [lastAction, setLastAction] = useState("-");

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>UIFloatingButton</code> untuk aksi utama yang selalu terlihat. Contoh di halaman ini memakai{" "}
            <code>strategy="absolute"</code> supaya tetap berada di dalam kotak.
          </>
        }
        code={`import UIFloatingButton from "@/components/shared/molecules/UIFloatingButton";

<UIFloatingButton label="Tambah data" icon={<Plus />} onClick={openForm} />`}
      >
        <div className={DEMO_AREA}>
          <Text fontSize="sm">Diklik {clickCount} kali</Text>
          <UIFloatingButton
            strategy="absolute"
            label="Tambah data"
            icon={<Plus />}
            onClick={() => setClickCount((count) => count + 1)}
          />
        </div>
      </DocExample>

      <DocExample
        title="2. Dengan label"
        description={
          <>
            <code>isExtended</code> menampilkan teks di samping ikon.
          </>
        }
        code={`<UIFloatingButton label="Chat bantuan" icon={<MessageCircle />} isExtended colorPalette="green" />`}
      >
        <div className={DEMO_AREA}>
          <UIFloatingButton
            strategy="absolute"
            label="Chat bantuan"
            icon={<MessageCircle />}
            isExtended
            colorPalette="green"
          />
        </div>
      </DocExample>

      <DocExample
        title="3. Menu aksi"
        description={
          <>
            Isi <code>actions</code> untuk membuka beberapa aksi dari satu tombol. Menu bisa dijelajahi dengan panah dan
            ditutup dengan Escape.
          </>
        }
        code={`<UIFloatingButton
  label="Buat baru"
  icon={<Plus />}
  actions={[
    { value: "file", label: "Berkas baru", icon: <FilePlus />, onClick: createFile },
    { value: "folder", label: "Folder baru", icon: <FolderPlus />, onClick: createFolder },
    { value: "upload", label: "Unggah", icon: <Upload />, disabled: true },
  ]}
/>`}
      >
        <div className={DEMO_AREA}>
          <Text fontSize="sm">Aksi terakhir: {lastAction}</Text>
          <UIFloatingButton
            strategy="absolute"
            label="Buat baru"
            icon={<Plus />}
            actions={[
              { value: "file", label: "Berkas baru", icon: <FilePlus />, onClick: () => setLastAction("Berkas baru") },
              { value: "folder", label: "Folder baru", icon: <FolderPlus />, onClick: () => setLastAction("Folder baru") },
              { value: "upload", label: "Unggah", icon: <Upload />, disabled: true },
            ]}
          />
        </div>
      </DocExample>

      <DocExample
        title="4. Posisi dan ukuran"
        description={
          <>
            <code>placement</code> menentukan letaknya, <code>offset</code> jaraknya dari tepi, dan <code>size</code>{" "}
            ukurannya.
          </>
        }
        code={`<UIFloatingButton label="Tambah" icon={<Plus />} placement="bottom-start" offset={4} size="md" />`}
      >
        <div className={DEMO_AREA}>
          {PLACEMENTS.map((placement) => (
            <UIFloatingButton
              key={placement}
              strategy="absolute"
              label={placement}
              icon={<Plus />}
              placement={placement}
              offset={4}
              size="md"
            />
          ))}
        </div>
      </DocExample>

      <DocExample
        title="5. Parameter"
        description="Semua props UIFloatingButton dan isi satu aksi."
        code={`// Kembali ke atas halaman
<UIFloatingButton
  label="Kembali ke atas"
  icon={<ArrowUp />}
  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
/>`}
      >
        <DocPropsTable caption="Props UIFloatingButton" rows={PROPS_ROWS} />
        <DocPropsTable caption="UIFloatingButtonAction" rows={ACTION_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Pakai satu tombol mengambang per halaman, untuk aksi yang paling sering dipakai.</li>
          <li>Beri ruang kosong di bawah konten supaya baris terakhir tidak tertutup tombol.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocButtonFloating;
