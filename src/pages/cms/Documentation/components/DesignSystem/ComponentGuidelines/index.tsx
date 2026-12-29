import { useState, type ReactNode } from "react";
import { Stack } from "@chakra-ui/react";
import { MoreVertical, Plus } from "lucide-react";

import BaseAlert from "@/components/shared/atoms/BaseAlert";
import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseChip from "@/components/shared/atoms/BaseChip";
import BaseCountBadge from "@/components/shared/atoms/BaseCountBadge";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";
import BaseTooltip from "@/components/shared/atoms/BaseTooltip";
import UIMenu from "@/components/shared/molecules/UIMenu";
import UIPopover from "@/components/shared/molecules/UIPopover";
import { AppDialog } from "@/components/shared/organisms/AppDialog";
import { AppDrawer } from "@/components/shared/organisms/AppDrawer";
import { toaster } from "@/components/ui/toaster";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

import { DocLink } from "../components/DocLink";
import { DocList, DocNote } from "../components/DocNote";
import { DocTable } from "../components/DocTable";

interface Choice {
  need: string;
  use: ReactNode;
  note: string;
}

const HEADERS = ["Kebutuhan", "Pakai", "Catatan"];
const toRows = (choices: Choice[]) => choices.map(({ need, use, note }) => ({ key: need, cells: [need, use, note] }));

const BUTTONS: Choice[] = [
  { need: "Aksi utama", use: <code>colorPalette=&quot;primary&quot;</code>, note: "Satu per halaman, kartu, atau dialog." },
  { need: "Aksi pendamping", use: <code>variant=&quot;outline&quot;</code>, note: "Mis. Edit dan Ekspor." },
  { need: "Batal, atau aksi ringan", use: <code>variant=&quot;ghost&quot;</code>, note: "Diletakkan sebelum tombol utama." },
  { need: "Menghapus", use: <code>colorPalette=&quot;red&quot;</code>, note: "Selalu diikuti konfirmasi." },
  { need: "Aksi tanpa teks", use: <DocLink to="button/icon-button">BaseIconButton</DocLink>, note: "Hanya untuk ikon yang sudah umum, ditambah tooltip." },
];

const OVERLAYS: Choice[] = [
  { need: "Menjelaskan satu tombol atau istilah", use: <DocLink to="misc/tooltip">BaseTooltip</DocLink>, note: "Teks pendek. Jangan menaruh info penting, karena tidak muncul di layar sentuh." },
  { need: "Pratinjau saat kursor di atas tautan", use: <DocLink to="other/hover-card">UIHoverCard</DocLink>, note: "Isinya harus bisa dilihat juga di tempat lain." },
  { need: "Daftar aksi", use: <DocLink to="other/menu">UIMenu</DocLink>, note: "Untuk tiga aksi atau lebih. Yang menghapus di paling bawah, dengan danger." },
  { need: "Isian kecil atau info tambahan", use: <DocLink to="other/popover">UIPopover</DocLink>, note: "Halaman di belakangnya tetap bisa dipakai." },
  { need: "Konfirmasi, atau form 1 sampai 4 isian", use: <DocLink to="other/dialog">AppDialog</DocLink>, note: "Menghentikan pekerjaan pengguna, jadi pakai seperlunya." },
  { need: "Detail atau filter, sambil melihat halaman", use: <DocLink to="other/drawer">AppDrawer</DocLink>, note: "Muat lebih banyak daripada dialog." },
  { need: "Form panjang, atau perlu dibagikan tautannya", use: "Halaman sendiri", note: "Mis. /tags/create. Jangan membuka dialog dari dalam dialog." },
];

const MESSAGES: Choice[] = [
  { need: "Satu isian salah", use: <DocLink to="form/validation">UIFormField error</DocLink>, note: "Tepat di bawah isiannya, bukan toast." },
  { need: "Hasil aksi yang baru dijalankan", use: <DocLink to="messages/toasts">toaster</DocLink>, note: "Hilang sendiri. Hook CRUD sudah menampilkannya, jadi jangan ditambah lagi." },
  { need: "Keadaan yang terus berlaku", use: <DocLink to="messages/alert">BaseAlert</DocLink>, note: "Mis. akun belum diverifikasi. Tetap tampil di halaman." },
  { need: "Harus dibaca sebelum lanjut", use: <DocLink to="other/dialog">AppDialog mode=&quot;alert&quot;</DocLink>, note: "Paling mengganggu, jadi pilihan terakhir." },
  { need: "Data gagal dimuat", use: <DocLink to="design-system/patterns">UIErrorState</DocLink>, note: "Menggantikan isi yang gagal, dengan tombol coba lagi." },
];

const LABELS: Choice[] = [
  { need: "Status satu data", use: <DocLink to="misc/badge">BaseBadge</DocLink>, note: "Tidak bisa diklik. Mis. Aktif, Draf." },
  { need: "Pilihan atau filter yang bisa dihapus", use: <DocLink to="misc/chip">BaseChip</DocLink>, note: "Bisa punya ikon, avatar, dan tombol hapus." },
  { need: "Jumlah hal baru", use: <code>BaseCountBadge</code>, note: "Mis. pesan belum dibaca. Isi label untuk pembaca layar." },
  { need: "Isian berupa banyak kata", use: <DocLink to="misc/tag">BaseTag</DocLink>, note: "Ini isian, bukan label, walaupun namanya Tag." },
];

const SELECTIONS: Choice[] = [
  { need: "Ya atau tidak", use: <DocLink to="form/input-types/switch">BaseSwitchInput</DocLink>, note: "Untuk pengaturan aktif atau nonaktif." },
  { need: "Menyetujui, atau memilih beberapa", use: <DocLink to="form/input-types/checkbox">BaseCheckbox</DocLink>, note: "Tidak langsung berlaku sampai form dikirim." },
  { need: "Satu dari 2 sampai 5 pilihan", use: <DocLink to="form/input-types/radio">BaseRadioGroup</DocLink>, note: "Semua pilihan langsung terlihat." },
  { need: "Mengganti tampilan", use: <DocLink to="form/input-types/segmented-control">BaseSegmentedControl</DocLink>, note: "Langsung berlaku. Mis. Harian, Mingguan, Bulanan." },
  { need: "Satu dari 6 pilihan atau lebih", use: <DocLink to="form/input-types/select">BaseSelectInput</DocLink>, note: "Daftar tetap yang masih mudah dibaca." },
  { need: "Perlu dicari, atau datanya dari API", use: <DocLink to="form/select2">AppSelect2</DocLink>, note: "Memuat per halaman saat digulir." },
  { need: "Memilih banyak dari daftar panjang", use: <DocLink to="other/transfer-list">AppTransferList</DocLink>, note: "Yang sudah dan belum dipilih terlihat berdampingan." },
];

const SECTIONS: Choice[] = [
  { need: "Isi setara, dilihat bergantian", use: <DocLink to="panel/tabs">AppTabs</DocLink>, note: "2 sampai 6 tab, dengan nama satu atau dua kata." },
  { need: "Isi panjang, dibaca sebagian", use: <DocLink to="panel/accordion">AppAccordion</DocLink>, note: "Mis. tanya jawab. Jangan menyembunyikan isian wajib." },
  { need: "Langkah yang harus berurutan", use: <DocLink to="other/stepper">UIStepper</DocLink>, note: "3 sampai 5 langkah." },
];

const OverlayDemo = () => {
  const [opened, setOpened] = useState<"dialog" | "drawer" | null>(null);
  const close = () => setOpened(null);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <BaseTooltip content="Teks pendek">
        <BaseButton variant="outline">Tooltip</BaseButton>
      </BaseTooltip>
      <UIMenu
        trigger={<BaseIconButton ariaLabel="Aksi lain" icon={<MoreVertical />} variant="outline" />}
        items={[
          { value: "edit", label: "Ubah" },
          { value: "copy", label: "Duplikat" },
          { type: "separator" },
          { value: "delete", label: "Hapus", danger: true },
        ]}
      />
      <UIPopover trigger={<BaseButton variant="outline">Popover</BaseButton>} title="Info tambahan">
        Halaman di belakangnya tetap bisa dipakai.
      </UIPopover>
      <BaseButton variant="outline" onClick={() => setOpened("dialog")}>Dialog</BaseButton>
      <BaseButton variant="outline" onClick={() => setOpened("drawer")}>Drawer</BaseButton>

      <AppDialog
        open={opened === "dialog"}
        onOpenChange={close}
        title="Terbitkan artikel?"
        description="Artikel langsung terlihat oleh semua pengunjung."
        confirmText="Terbitkan"
        cancelText="Batal"
        onConfirm={close}
      />
      <AppDrawer open={opened === "drawer"} onOpenChange={close} title="Detail pesanan">
        Cocok untuk melihat detail tanpa meninggalkan daftarnya.
      </AppDrawer>
    </div>
  );
};

const DocDesignSystemComponentGuidelines = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Tombol"
      description="Warna dan varian menunjukkan tingkat kepentingan. Jika semua tombol menonjol, tidak ada yang menonjol."
      code={`<BaseButton variant="ghost">Batal</BaseButton>
<BaseButton variant="outline">Simpan draf</BaseButton>
<BaseButton colorPalette="primary">Terbitkan</BaseButton>

// colorPalette harus ditulis: tanpa itu tombolnya hitam, bukan warna aksen
<BaseButton>Terbitkan</BaseButton>`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <BaseButton variant="ghost">Batal</BaseButton>
        <BaseButton variant="outline">Simpan draf</BaseButton>
        <BaseButton colorPalette="primary" leftIcon={<Plus />}>Terbitkan</BaseButton>
        <BaseButton colorPalette="red">Hapus</BaseButton>
      </div>
      <DocTable caption="Memilih tombol" headers={HEADERS} rows={toRows(BUTTONS)} />
      <DocList
        items={[
          <>Urutan di form dan dialog: Batal dulu, lalu tombol utama. <code>UIFormActions</code> dan <code>AppDialog</code> sudah mengaturnya.</>,
          <>Pakai <code>isLoading</code> saat permintaan berjalan, supaya tidak terkirim dua kali.</>,
          <>Tombol nonaktif harus jelas alasannya. Jika tidak, biarkan aktif lalu tampilkan galatnya.</>,
        ]}
      />
    </DocExample>

    <DocExample
      title="2. Kotak yang melayang"
      description="Pilih yang paling sedikit mengganggu. Daftar ini berurutan dari yang paling ringan."
      code={`<BaseTooltip content="Unduh CSV">...</BaseTooltip>
<UIPopover trigger={<BaseButton>Info</BaseButton>}>...</UIPopover>
<AppDialog open={isOpen} onOpenChange={setIsOpen} title="Terbitkan artikel?" onConfirm={publish} />
<AppDrawer open={isOpen} onOpenChange={setIsOpen} title="Detail pesanan">...</AppDrawer>`}
    >
      <OverlayDemo />
      <DocTable caption="Memilih kotak melayang" headers={HEADERS} rows={toRows(OVERLAYS)} />
    </DocExample>

    <DocExample
      title="3. Pesan"
      description="Letakkan pesan sedekat mungkin dengan penyebabnya."
      code={`toaster.create({ title: "Tag tersimpan", type: "success" });

<BaseAlert status="warning" title="Email belum diverifikasi" description="Periksa kotak masuk Anda." />`}
    >
      <BaseAlert status="warning" title="Email belum diverifikasi" description="Periksa kotak masuk Anda." />
      <BaseButton variant="outline" onClick={() => toaster.create({ title: "Tag tersimpan", type: "success" })}>
        Tampilkan toast
      </BaseButton>
      <DocTable caption="Memilih pesan" headers={HEADERS} rows={toRows(MESSAGES)} />
    </DocExample>

    <DocExample
      title="4. Label kecil"
      description="Bentuknya mirip, tetapi tugasnya berbeda."
      code={`<BaseBadge colorPalette="green">Aktif</BaseBadge>
<BaseChip onDismiss={removeFilter}>Kategori: Berita</BaseChip>
<BaseCountBadge count={3} label="3 pesan belum dibaca" />`}
    >
      <div className="flex flex-wrap items-center gap-4">
        <BaseBadge colorPalette="green">Aktif</BaseBadge>
        <BaseBadge colorPalette="gray">Draf</BaseBadge>
        <BaseChip onDismiss={() => undefined}>Kategori: Berita</BaseChip>
        <BaseCountBadge count={3} label="3 pesan belum dibaca" />
      </div>
      <DocTable caption="Memilih label" headers={HEADERS} rows={toRows(LABELS)} />
      <DocNote>
        Warna status harus sama di semua halaman: hijau untuk aktif atau berhasil, abu-abu untuk nonaktif atau draf, oranye
        untuk menunggu, merah untuk gagal atau ditolak.
      </DocNote>
    </DocExample>

    <DocExample
      title="5. Pilihan"
      description="Tentukan dari jumlah pilihannya, dan apakah pilihannya langsung berlaku."
      code={`<BaseSegmentedControl
  ariaLabel="Rentang"
  options={[{ label: "Harian", value: "day" }, { label: "Bulanan", value: "month" }]}
  defaultValue="day"
/>`}
    >
      <BaseSegmentedControl
        ariaLabel="Rentang"
        options={[
          { label: "Harian", value: "day" },
          { label: "Mingguan", value: "week" },
          { label: "Bulanan", value: "month" },
        ]}
        defaultValue="day"
      />
      <DocTable caption="Memilih isian pilihan" headers={HEADERS} rows={toRows(SELECTIONS)} />
    </DocExample>

    <DocExample
      title="6. Membagi isi halaman"
      description="Judul dan jarak sering sudah cukup. Pakai komponen ini hanya jika isinya memang terlalu panjang."
      code={`<UIContentCard>
  <h2 className="text-lg font-semibold">Ringkasan</h2>
</UIContentCard>`}
    >
      <DocTable caption="Memilih pembagi isi" headers={HEADERS} rows={toRows(SECTIONS)} />
    </DocExample>

    <DocExample
      title="7. Sebelum membuat komponen baru"
      description="Cari dulu di menu Documentations, karena kemungkinan besar sudah ada."
      code={`src/components/shared/atoms/      Base*  satu elemen, tanpa data
src/components/shared/molecules/  UI*    gabungan beberapa atom
src/components/shared/organisms/  App*   bagian besar dengan perilaku sendiri
src/components/fragments/                khusus satu modul, mis. RoleCard`}
      language="text"
    >
      <DocList
        items={[
          "Tambahkan prop ke komponen yang ada jika bedanya hanya tampilan.",
          "Buat komponen baru jika perilakunya berbeda, atau dipakai di dua modul atau lebih.",
          "Tulis keterangan singkat di atas setiap prop, tes di sampingnya, dan satu halaman di Documentations.",
        ]}
      />
    </DocExample>
  </Stack>
);

export default DocDesignSystemComponentGuidelines;
