import { Stack } from "@chakra-ui/react";
import { Pencil } from "lucide-react";
import { useTranslation } from "react-i18next";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { THEME_COLORS } from "@/config/themeColors";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

import { ContrastSample } from "../components/ContrastSample";
import { DocLink } from "../components/DocLink";
import { DocList, DocNote } from "../components/DocNote";
import { DocTable } from "../components/DocTable";
import { LiveNote } from "../components/LiveNote";
import { BUTTON_SIZES } from "../guideData";

const CARD = "bg-white dark:bg-dark-surface";

const TEXT_PAIRS = [
  { use: "Teks isi di kartu", text: "text-gray-700 dark:text-gray-300", background: CARD },
  { use: "Teks pendukung di kartu", text: "text-gray-500 dark:text-gray-400", background: CARD },
  { use: "Teks pendukung di latar halaman", text: "text-gray-600 dark:text-gray-400", background: "bg-cms-page" },
  { use: "Tautan", text: "text-primary-600 dark:text-primary-400", background: CARD },
  { use: "Pesan galat", text: "text-red-600 dark:text-red-400", background: CARD },
  { use: "Tombol utama", text: "text-white", background: "bg-primary-600" },
  { use: "Tombol hapus", text: "text-white", background: "bg-red-600" },
];

const KEYBOARD_ROWS = [
  { name: "AppDialog, AppDrawer", keys: "Tab, Esc", behavior: "Tab berputar di dalam kotaknya. Esc menutup, lalu fokus kembali ke tombol pembuka." },
  { name: "UIMenu, UIDropdownMenu", keys: "Panah, Enter, Esc", behavior: "Panah berpindah pilihan, Enter memilih." },
  { name: "AppTabs", keys: "Panah kiri dan kanan", behavior: "Berpindah tab. Tab keyboard langsung masuk ke isinya." },
  { name: "BaseSegmentedControl, BaseRadioGroup", keys: "Panah", behavior: "Satu kali Tab untuk seluruh grup, lalu panah untuk memilih." },
  { name: "BaseTooltip", keys: "Tab", behavior: "Muncul juga saat pemicunya difokus, jadi pemicunya harus bisa difokus." },
];

const DocDesignSystemAccessibility = () => {
  const { t } = useTranslation();

  return (
    <Stack gap={6}>
      <LiveNote>
        Acuannya WCAG 2.2 tingkat AA. Rasio kontras di halaman ini diukur langsung dari browser: ganti mode gelap, warna
        aksen, atau gaya sidebar untuk mengukur kombinasi lain.
      </LiveNote>

      <DocExample
        title="1. Kontras teks"
        description="Teks butuh rasio minimal 4,5:1 terhadap latarnya. Pasangan berikut aman dipakai di mode terang maupun gelap."
        code={`<p className="text-gray-700 dark:text-gray-300">Teks isi</p>
<p className="text-gray-500 dark:text-gray-400">Teks pendukung di kartu</p>

// Hindari: gray-400 terlalu pucat di latar putih
<p className="text-gray-400">Teks pendukung</p>`}
      >
        <DocTable
          caption="Pasangan yang disarankan, diukur dengan tampilan sekarang"
          headers={["Untuk", "Rasio (min. 4,5)", "Kelas teks", "Kelas latar"]}
          rows={TEXT_PAIRS.map(({ use, text, background }) => ({
            key: use,
            cells: [
              use,
              <ContrastSample className={`${text} ${background}`} min={4.5} />,
              <code>{text}</code>,
              <code>{background}</code>,
            ],
          }))}
        />
        <DocNote>
          Di latar halaman pakai <code>text-gray-600</code>, bukan <code>text-gray-500</code>, karena sidebar Brand memberi
          rona pada halaman dan menurunkan kontrasnya.
        </DocNote>
      </DocExample>

      <DocExample
        title="2. Kontras setiap warna aksen"
        description={
          <>
            Pengguna bisa memilih warna aksen sendiri, jadi semua pilihan harus lolos. Garis fokus termasuk bagian antarmuka,
            dengan batas 3:1.
          </>
        }
        code={`# Dijalankan bersama tes lain; gagal jika skala baru kurang kontras
npx vitest run src/styles/theme-colors.test.ts`}
        language="bash"
      >
        <DocTable
          caption="Diukur dengan mode terang atau gelap yang sedang aktif"
          headers={["Warna", "Putih di primary-600 (4,5)", "Tautan di kartu (4,5)", "Garis fokus di kartu (3)"]}
          rows={THEME_COLORS.map((id) => ({
            key: id,
            cells: [
              t(`appearance.colors.${id}`),
              ...([
                ["bg-primary-600 text-white", 4.5],
                [`${CARD} text-primary-600 dark:text-primary-400`, 4.5],
                [`${CARD} text-primary-500`, 3],
              ] as const).map(([className, min]) => (
                <span key={className} data-theme-color={id}>
                  <ContrastSample className={className} min={min} />
                </span>
              )),
            ],
          }))}
        />
        <DocNote>
          Sidebar Brand mewarnai kartu mode gelap dengan aksen yang sedang aktif. Dengan gaya itu, hanya baris warna yang
          aktif yang sesuai dengan tampilan sebenarnya.
        </DocNote>
      </DocExample>

      <DocExample
        title="3. Fokus keyboard"
        description="Klik di area kosong kartu ini, lalu tekan Tab. Setiap elemen yang bisa dipakai harus terlihat jelas saat difokus."
        code={`// Komponen Base*, UI*, dan App* sudah punya garis fokus. Untuk elemen buatan sendiri:
<button className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary-500">
  Buka detail
</button>

// Di dalam sidebar
<a className="outline-none focus-visible:ring-2 focus-visible:ring-sidebar-focus">Menu</a>`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <BaseButton colorPalette="primary">BaseButton</BaseButton>
          <BaseIconButton ariaLabel="Ubah contoh" icon={<Pencil />} variant="outline" />
          <button
            type="button"
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-white/10"
          >
            Tombol buatan sendiri
          </button>
        </div>
        <DocList
          items={[
            <>Jangan menghapus <code>outline</code> tanpa memberi gantinya.</>,
            <>Pakai <code>focus-visible:</code>, bukan <code>focus:</code>, untuk tombol dan tautan, supaya garisnya tidak muncul saat diklik dengan mouse.</>,
            <>Urutan Tab mengikuti urutan elemen di kode. Jangan memakai <code>tabIndex</code> lebih dari 0.</>,
            <>Pakai <code>&lt;button&gt;</code> untuk aksi dan <code>&lt;Link&gt;</code> untuk pindah halaman, bukan <code>&lt;div onClick&gt;</code>.</>,
          ]}
        />
      </DocExample>

      <DocExample
        title="4. Navigasi keyboard"
        description="Perilaku ini sudah ada di komponennya. Periksa lagi hanya jika membuat komponen sendiri."
        code={`<AppDialog open={isOpen} onOpenChange={setIsOpen} title="Hapus tag?" />`}
      >
        <DocTable
          caption="Tombol keyboard per komponen"
          headers={["Komponen", "Tombol", "Perilaku"]}
          rows={KEYBOARD_ROWS.map(({ name, keys, behavior }) => ({ key: name, cells: [<code>{name}</code>, keys, behavior] }))}
        />
        <DocNote>
          Tautan &quot;Skip to content&quot; di <code>CmsLayout</code> melompati sidebar dan header. Tautan itu muncul saat Tab
          pertama ditekan.
        </DocNote>
      </DocExample>

      <DocExample
        title="5. Nama untuk pembaca layar"
        description="Setiap tombol, isian, dan gambar yang bermakna harus punya nama. Ikon yang hanya menghias disembunyikan."
        code={`// Tombol tanpa teks
<BaseIconButton ariaLabel="Ubah tag Promo" icon={<Pencil />} />

// Ikon di samping teks
<Info className="h-4 w-4" aria-hidden="true" /> Tersimpan otomatis

// Isian: UIFormField menghubungkan label dengan input
<UIFormField label="Nama" isRequired>
  <BaseTextInput name="name" />
</UIFormField>

// Hasil yang berubah tanpa pindah halaman
<p role="status">{count} data ditemukan</p>
<p role="alert">Berkas gagal diunggah</p>`}
      >
        <UIFormField label="Nama" isRequired helperText="Klik labelnya: kursor pindah ke isian.">
          <BaseTextInput name="a11y-name" autoComplete="off" />
        </UIFormField>
        <DocList
          items={[
            <>Placeholder bukan pengganti label, karena hilang begitu diketik.</>,
            <>Di tabel, sebut barisnya: &quot;Ubah tag Promo&quot; lebih jelas daripada &quot;Ubah&quot; yang berulang.</>,
            <><code>role=&quot;status&quot;</code> dibacakan setelah pembaca layar selesai. <code>role=&quot;alert&quot;</code> memotong, jadi hanya untuk galat.</>,
            <>Satu halaman punya satu <code>h1</code>, dan tingkat judul tidak dilompati.</>,
          ]}
        />
      </DocExample>

      <DocExample
        title="6. Area sentuh"
        description="Batas WCAG AA adalah 24 x 24px. Untuk aksi utama di ponsel, usahakan 40px atau lebih."
        code={`<BaseButton size="lg" colorPalette="primary">Bayar</BaseButton>
<BaseIconButton size="md" ariaLabel="Tutup" icon={<X />} />`}
      >
        <DocTable
          caption="Tinggi tombol"
          headers={["size", "Tinggi", "Contoh", "Dipakai untuk"]}
          rows={BUTTON_SIZES.map(({ size, height, use }) => ({
            key: size,
            cells: [<code>{size}</code>, `${height}px`, <BaseButton size={size} variant="outline">Simpan</BaseButton>, use],
          }))}
        />
      </DocExample>

      <DocExample
        title="7. Gerakan dan warna"
        description="Jangan menyampaikan arti hanya lewat gerakan atau warna."
        code={`<div className="transition-transform duration-300 motion-reduce:transition-none" />

// Warna, ditambah teks
<BaseBadge colorPalette="green">Aktif</BaseBadge>`}
      >
        <DocList
          items={[
            <>Animasi yang memindahkan elemen wajib punya <code>motion-reduce:</code> atau <code>prefers-reduced-motion</code>.</>,
            <>Status selalu disertai teks atau ikon. Lihat <DocLink to="design-system/colors">Colors</DocLink>, bagian Warna status.</>,
            <>Halaman tetap harus bisa dipakai saat browser diperbesar 200%.</>,
          ]}
        />
      </DocExample>

      <DocExample
        title="8. Yang belum terpenuhi"
        description="Batasan yang sudah diketahui di komponen sekarang. Perhatikan saat memakainya, dan perbarui daftar ini setelah diperbaiki."
        code={`// Sementara: hubungkan sendiri pesan galat dengan isiannya
<UIFormField label="Nama" error={errors.name?.message}>
  <BaseTextInput name="name" aria-description={errors.name?.message} />
</UIFormField>`}
      >
        <DocTable
          caption="Garis dan teks yang kontrasnya di bawah batas"
          headers={["Bagian", "Rasio sekarang"]}
          rows={[
            { key: "border", cells: ["Garis kolom isian (min. 3)", <ContrastSample className={`${CARD} text-gray-300 dark:text-white/20`} min={3} />] },
            { key: "gray-400", cells: ["text-gray-400 di kartu (min. 4,5)", <ContrastSample className={`${CARD} text-gray-400`} min={4.5} />] },
          ]}
        />
        <DocList
          items={[
            <>Pesan galat di <code>UIFormField</code> tampil di layar dan isiannya ditandai <code>aria-invalid</code>, tetapi pesannya belum terhubung lewat <code>aria-describedby</code>.</>,
            <>Garis fokus aksen Purple di atas kartu hanya 2,98:1 saat mode gelap dipakai bersama sidebar Brand. Batasnya 3:1.</>,
            <>Beberapa warna grafik kurang kontras di latar putih. Lihat <DocLink to="design-system/data-visualization">Data Visualization</DocLink>.</>,
          ]}
        />
      </DocExample>

      <DocExample
        title="9. Daftar periksa halaman baru"
        description="Periksa sebelum halaman dianggap selesai."
        code={`npm run lint   # eslint-plugin-jsx-a11y ikut memeriksa`}
        language="bash"
      >
        <DocList
          items={[
            "Semua aksi bisa dijalankan hanya dengan keyboard, dan fokusnya selalu terlihat.",
            "Setiap isian punya label, dan setiap tombol ikon punya ariaLabel.",
            "Teks terbaca di mode terang dan gelap, dengan aksen Black dan sidebar Brand.",
            "Keadaan memuat, kosong, dan gagal punya teks, bukan hanya gambar.",
            "Tidak ada yang terpotong di lebar 320px dan saat diperbesar 200%.",
            "Tampilan tetap benar di mode RTL.",
          ]}
        />
      </DocExample>
    </Stack>
  );
};

export default DocDesignSystemAccessibility;
