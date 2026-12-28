import { useState } from "react";
import { Button, Input, Stack, Text } from "@chakra-ui/react";
import { Download, Plus } from "lucide-react";

import AppTour, { type AppTourCloseReason, type AppTourStep } from "@/components/shared/organisms/AppTour";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const STEPS: AppTourStep[] = [
  {
    id: "welcome",
    title: "Selamat datang",
    description: "Tiga langkah singkat untuk mengenal halaman ini.",
  },
  {
    id: "search",
    target: "#tour-search",
    title: "Cari data",
    description: "Ketik nama atau email untuk menyaring daftar.",
  },
  {
    id: "create",
    target: "#tour-create",
    title: "Tambah data",
    description: "Klik tombol ini untuk membuat data baru.",
    placement: "top",
  },
  {
    id: "export",
    target: "#tour-export",
    title: "Unduh laporan",
    description: "Simpan daftar ini sebagai berkas Excel.",
    placement: "top-end",
  },
];

const ENGLISH_STEPS: AppTourStep[] = [
  { id: "start", target: "#tour-search", title: "Search", description: "Type a name or an email." },
  { id: "end", target: "#tour-create", title: "Create", description: "Add a new record here." },
];

const PROPS_ROWS: DocPropsRow[] = [
  { name: "steps", type: "AppTourStep[]", defaultValue: "wajib diisi", note: "Langkah-langkah tour." },
  { name: "isOpen", type: "boolean", defaultValue: "wajib diisi", note: "Tour selalu mulai dari langkah pertama setiap kali dibuka." },
  { name: "onClose", type: '(reason: "completed" | "dismissed" | "not-found") => void', defaultValue: "wajib diisi", note: "Dipanggil sekali saat tour berakhir. Ubah isOpen menjadi false di sini." },
  { name: "onStepChange", type: "(stepId: string, index: number) => void", note: "Dipanggil setiap langkah berganti." },
  { name: "showProgress", type: "boolean", defaultValue: "true", note: 'Tampilkan teks "1 dari 4".' },
  { name: "closeOnOverlayClick", type: "boolean", defaultValue: "false", note: "Klik di luar kotak menutup tour." },
  { name: "closeOnEscape", type: "boolean", defaultValue: "true", note: "Tombol Escape menutup tour." },
  { name: "preventInteraction", type: "boolean", defaultValue: "true", note: "Halaman, termasuk elemen yang disorot, tidak bisa diklik selama tour." },
  { name: "spotlightPadding", type: "number", defaultValue: "8", note: "Jarak sorotan dari elemen dalam piksel." },
  { name: "spotlightRadius", type: "number", defaultValue: "8", note: "Lengkung sudut sorotan dalam piksel." },
  { name: "labels", type: "{ next?, previous?, finish?, close?, progress? }", defaultValue: "Bahasa Indonesia", note: "Teks tombol. progress berupa fungsi (current, total) => string." },
];

const STEP_ROWS: DocPropsRow[] = [
  { name: "id", type: "string", defaultValue: "wajib diisi", note: "Harus unik di dalam satu tour." },
  { name: "title", type: "ReactNode", defaultValue: "wajib diisi", note: "Judul langkah." },
  { name: "description", type: "ReactNode", note: "Penjelasan di bawah judul." },
  { name: "target", type: "string | (() => HTMLElement | null)", note: "Elemen yang disorot: selector CSS atau fungsi. Kosong berarti tampil di tengah layar." },
  { name: "placement", type: '"top" | "bottom" | "left" | "right", boleh dengan -start atau -end', defaultValue: '"bottom"', note: "Posisi kotak terhadap target. Berpindah otomatis jika tidak muat." },
];

const CLOSE_TEXT: Record<AppTourCloseReason, string> = {
  completed: "selesai sampai langkah terakhir",
  dismissed: "ditutup sebelum selesai",
  "not-found": "berhenti karena elemen tidak ditemukan",
};

const DocOtherTour = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEnglishOpen, setIsEnglishOpen] = useState(false);
  const [closeReason, setCloseReason] = useState<AppTourCloseReason | null>(null);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppTour</code> memandu pengguna baru langkah demi langkah. Layar digelapkan dan hanya elemen yang
            dijelaskan yang disorot. Langkah tanpa <code>target</code> tampil di tengah layar.
          </>
        }
        code={`import AppTour, { type AppTourStep } from "@/components/shared/organisms/AppTour";

const STEPS: AppTourStep[] = [
  { id: "welcome", title: "Selamat datang", description: "Tiga langkah singkat." },
  { id: "search", target: "#search", title: "Cari data", description: "Ketik nama atau email." },
  { id: "create", target: "#create", title: "Tambah data", placement: "top" },
];

const [isOpen, setIsOpen] = useState(false);

<Button onClick={() => setIsOpen(true)}>Mulai tour</Button>
<AppTour steps={STEPS} isOpen={isOpen} onClose={() => setIsOpen(false)} />`}
      >
        <div className="flex flex-wrap items-center gap-3 rounded-lg border p-4">
          <Input id="tour-search" aria-label="Cari data" placeholder="Cari nama atau email" maxW="2xs" />
          <Button id="tour-create" colorPalette="primary">
            <Plus />
            Tambah
          </Button>
          <Button id="tour-export" variant="outline">
            <Download />
            Ekspor
          </Button>
        </div>
        <Button onClick={() => setIsOpen(true)}>Mulai tour</Button>
        {closeReason && (
          <Text fontSize="sm" color="fg.muted">
            Tour {CLOSE_TEXT[closeReason]}
          </Text>
        )}
        <AppTour
          steps={STEPS}
          isOpen={isOpen}
          onClose={(reason) => {
            setIsOpen(false);
            setCloseReason(reason);
          }}
        />
      </DocExample>

      <DocExample
        title="2. Teks dan perilaku"
        description={
          <>
            Ganti teks tombol lewat <code>labels</code>. Contoh ini juga bisa ditutup dengan klik di luar kotak, dan
            sorotannya menempel lebih rapat.
          </>
        }
        code={`<AppTour
  steps={steps}
  isOpen={isOpen}
  onClose={close}
  closeOnOverlayClick
  spotlightPadding={2}
  labels={{
    next: "Next",
    previous: "Back",
    finish: "Done",
    close: "Close tour",
    progress: (current, total) => \`Step \${current} of \${total}\`,
  }}
/>`}
      >
        <Button variant="outline" onClick={() => setIsEnglishOpen(true)}>
          Start tour
        </Button>
        <AppTour
          steps={ENGLISH_STEPS}
          isOpen={isEnglishOpen}
          onClose={() => setIsEnglishOpen(false)}
          closeOnOverlayClick
          spotlightPadding={2}
          labels={{
            next: "Next",
            previous: "Back",
            finish: "Done",
            close: "Close tour",
            progress: (current, total) => `Step ${current} of ${total}`,
          }}
        />
      </DocExample>

      <DocExample
        title="3. Tampil sekali untuk pengguna baru"
        description={
          <>
            Simpan tandanya di <code>localStorage</code> saat tour berakhir, lalu pakai sebagai nilai awal{" "}
            <code>isOpen</code>.
          </>
        }
        code={`const TOUR_KEY = "dashboard-tour-seen";

const [isOpen, setIsOpen] = useState(() => localStorage.getItem(TOUR_KEY) === null);

<AppTour
  steps={STEPS}
  isOpen={isOpen}
  onClose={(reason) => {
    setIsOpen(false);
    // "not-found" berarti tour gagal tampil, jadi boleh dicoba lagi nanti
    if (reason !== "not-found") localStorage.setItem(TOUR_KEY, "true");
  }}
/>`}
      >
        <Text fontSize="sm">Sediakan juga tombol untuk mengulang tour, mis. di menu bantuan.</Text>
      </DocExample>

      <DocExample
        title="4. Parameter"
        description="Semua props AppTour dan isi satu AppTourStep."
        code={`// target berupa fungsi, mis. untuk ref
{ id: "chart", target: () => chartRef.current, title: "Grafik penjualan" }`}
      >
        <DocPropsTable caption="Props AppTour" rows={PROPS_ROWS} />
        <DocPropsTable caption="AppTourStep" rows={STEP_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Halaman otomatis digulir ke elemen yang disorot.</li>
          <li>Panah kanan/kiri berpindah langkah, dan fokus kembali ke tempat semula setelah tour ditutup.</li>
          <li>
            Jika <code>target</code> belum ada di halaman, tour menunggu 3 detik sebelum berhenti dengan alasan{" "}
            <code>not-found</code>.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherTour;
