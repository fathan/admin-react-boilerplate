import { Stack } from "@chakra-ui/react";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Edit,
  Eye,
  Info,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Trash,
  Upload,
  X,
} from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import BaseTooltip from "@/components/shared/atoms/BaseTooltip";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

import { DocLink } from "../components/DocLink";
import { DocList, DocNote } from "../components/DocNote";
import { DocTable } from "../components/DocTable";
import { BUTTON_SIZES, ICON_SIZES, MIRRORED_ICONS } from "../guideData";

const ACTION_ICONS = [
  { action: "Tambah", name: "Plus", Icon: Plus },
  { action: "Ubah", name: "Edit", Icon: Edit },
  { action: "Hapus", name: "Trash", Icon: Trash },
  { action: "Lihat", name: "Eye", Icon: Eye },
  { action: "Cari", name: "Search", Icon: Search },
  { action: "Unduh, ekspor", name: "Download", Icon: Download },
  { action: "Unggah, impor", name: "Upload", Icon: Upload },
  { action: "Salin", name: "Copy", Icon: Copy },
  { action: "Muat ulang", name: "RefreshCw", Icon: RefreshCw },
  { action: "Pengaturan", name: "Settings", Icon: Settings },
  { action: "Aksi lain", name: "MoreVertical", Icon: MoreVertical },
  { action: "Kembali", name: "ArrowLeft", Icon: ArrowLeft },
  { action: "Tutup, hapus filter", name: "X", Icon: X },
  { action: "Terpilih, berhasil", name: "Check", Icon: Check },
];

const DocDesignSystemIconography = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Satu pustaka: Lucide"
      description={
        <>
          Pakai <DocLink to="icons/lucide">Lucide</DocLink> untuk semua ikon antarmuka. Mencampur pustaka membuat tebal garis
          dan bentuknya tidak seragam.
        </>
      }
      code={`import { Plus } from "lucide-react";

// Jangan: seluruh ikon ikut terunduh
import * as Icons from "lucide-react";`}
    >
      <DocTable
        caption="Kapan memakai pustaka lain"
        headers={["Pustaka", "Dipakai untuk"]}
        rows={[
          { key: "lucide", cells: ["Lucide", "Semua ikon antarmuka."] },
          { key: "fa", cells: [<DocLink to="icons/font-awesome">Font Awesome</DocLink>, "Logo merek, mis. WhatsApp dan Google, yang tidak ada di Lucide."] },
          { key: "other", cells: [<><DocLink to="icons/phosphor">Phosphor</DocLink>, <DocLink to="icons/tabler">Tabler</DocLink></>, "Hanya jika ikonnya tidak ada di Lucide, dan tidak bersebelahan dengan ikon Lucide."] },
        ]}
      />
      <DocNote>
        <code>react-icons/lu</code> juga berisi ikon Lucide. Untuk kode baru, impor langsung dari <code>lucide-react</code>.
      </DocNote>
    </DocExample>

    <DocExample
      title="2. Ukuran"
      description="Ikon mengikuti ukuran teks di sampingnya. Pakai kelas Tailwind, bukan prop size, supaya mudah dicari."
      code={`<p className="flex items-center gap-2 text-sm">
  <Info className="h-4 w-4 shrink-0" aria-hidden="true" /> Tersimpan otomatis
</p>`}
    >
      <DocTable
        caption="Ukuran di luar tombol"
        headers={["Kelas", "Ukuran", "Contoh", "Dipakai untuk"]}
        rows={ICON_SIZES.map(({ className, px, use }) => ({
          key: className,
          cells: [<code>{className}</code>, `${px}px`, <Info className={className} aria-hidden="true" />, use],
        }))}
      />
    </DocExample>

    <DocExample
      title="3. Di dalam tombol"
      description="Ukurannya diatur oleh tombol, jadi ikonnya tidak perlu diberi kelas ukuran."
      code={`<BaseButton leftIcon={<Plus />}>Tambah</BaseButton>

<BaseTooltip content="Muat ulang">
  <BaseIconButton ariaLabel="Muat ulang" icon={<RefreshCw />} variant="ghost" />
</BaseTooltip>`}
    >
      <DocTable
        caption="Ukuran ikon per ukuran tombol"
        headers={["size", "Ikon", "Contoh"]}
        rows={BUTTON_SIZES.map(({ size, icon }) => ({
          key: size,
          cells: [
            <code>{size}</code>,
            `${icon}px`,
            <span className="flex items-center gap-3">
              <BaseButton size={size} variant="outline" leftIcon={<Plus />}>Tambah</BaseButton>
              <BaseTooltip content="Muat ulang">
                <BaseIconButton size={size} variant="ghost" ariaLabel={`Muat ulang, ukuran ${size}`} icon={<RefreshCw />} />
              </BaseTooltip>
            </span>,
          ],
        }))}
      />
      <DocNote>
        Ikon di kiri menjelaskan aksinya. Ikon di kanan menunjukkan arah atau menu yang terbuka, mis. panah ke bawah.
      </DocNote>
    </DocExample>

    <DocExample
      title="4. Satu arti, satu ikon"
      description="Aksi yang sama memakai ikon yang sama di semua halaman."
      code={`import { Edit, Trash } from "lucide-react";

const rowActions = [
  { label: "Edit", icon: <Edit className="h-3.5 w-3.5" /> },
  { label: "Delete", icon: <Trash className="h-3.5 w-3.5" /> },
];`}
    >
      <ul className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 xl:grid-cols-5">
        {ACTION_ICONS.map(({ action, name, Icon }) => (
          <li key={name} className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 dark:border-white/10">
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              {action}
              <code className="block text-xs text-gray-600 dark:text-gray-400">{name}</code>
            </span>
          </li>
        ))}
      </ul>
      <DocNote>
        Untuk hapus, kode sekarang masih memakai <code>Trash</code> dan <code>Trash2</code> bergantian. Pakai{" "}
        <code>Trash</code> di kode baru, sama seperti hasil Module Generator.
      </DocNote>
    </DocExample>

    <DocExample
      title="5. Warna dan arah"
      description="Ikon mewarisi warna teks, jadi biasanya tidak perlu diwarnai sendiri."
      code={`<span className="text-red-600 dark:text-red-400">
  <Trash className="h-4 w-4" aria-hidden="true" /> Hapus
</span>`}
    >
      <DocList
        items={[
          <>Ikon yang menghias diberi <code>aria-hidden=&quot;true&quot;</code>. Ikon tanpa teks butuh nama, lewat <code>ariaLabel</code> di <code>BaseIconButton</code>.</>,
          "Ikon tanpa teks hanya untuk arti yang sudah umum: cari, tutup, aksi lain. Selain itu, tulis teksnya.",
          <>
            Di mode RTL, ikon Lucide ini otomatis tercermin:{" "}
            {MIRRORED_ICONS.map((name, index) => (
              <span key={name}>
                {index > 0 && ", "}
                <code>{name}</code>
              </span>
            ))}
            . Ikon arah lain ditambahkan di <code>src/styles/index.css</code>.
          </>,
          "Jangan memakai emoji sebagai ikon, karena bentuknya berbeda di setiap perangkat.",
        ]}
      />
    </DocExample>
  </Stack>
);

export default DocDesignSystemIconography;
