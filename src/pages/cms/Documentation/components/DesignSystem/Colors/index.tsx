import { Stack } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

import { THEME_COLORS } from "@/config/themeColors";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { useAppStore } from "@/stores/appStore";

import { DocTable } from "../components/DocTable";
import { LiveNote } from "../components/LiveNote";
import { ColorScale, InlineSwatch } from "../components/Swatch";
import {
  ACCENT_SCALES,
  CHAKRA_COLOR_TOKENS,
  EXTRA_SCALES,
  FIXED_SCALES,
  SIDEBAR_TOKENS,
  SURFACE_TOKENS,
  type ColorToken,
} from "../tokenData";

const STATUS_ROWS = [
  { name: "Bahaya, galat", palette: "red", token: "fg.error", variable: "--chakra-colors-fg-error" },
  { name: "Sukses", palette: "green", token: "fg.success", variable: "--chakra-colors-fg-success" },
  { name: "Peringatan", palette: "orange", token: "fg.warning", variable: "--chakra-colors-fg-warning" },
  { name: "Info", palette: "blue", token: "fg.info", variable: "--chakra-colors-fg-info" },
];

const NEUTRAL_PAIRS = [
  { use: "Teks utama", classes: "(tanpa kelas)", note: "Mengikuti token Chakra fg." },
  { use: "Teks isi yang lebih lembut", classes: "text-gray-700 dark:text-gray-300", note: "Mis. paragraf dan sel tabel." },
  { use: "Teks pendukung", classes: "text-gray-500 dark:text-gray-400", note: "Padanannya di Chakra: fg.muted, dengan abu-abu yang sedikit berbeda." },
  { use: "Garis", classes: "border-gray-200 dark:border-white/10", note: "Padanannya di Chakra: border." },
  { use: "Garis kolom isian", classes: "border-gray-300 dark:border-white/20", note: "Mis. BaseDatePicker dan BaseFileUpload." },
];

const toRows = (tokens: ColorToken[]) =>
  tokens.map(({ className, variable, chakra, use }) => ({
    key: className,
    cells: [
      <code>{className}</code>,
      <InlineSwatch className={className} label={className} />,
      <code>{variable}</code>,
      chakra ? <code>{chakra}</code> : "-",
      use,
    ],
  }));

const TOKEN_HEADERS = ["Kelas", "Nilai sekarang", "Variabel CSS", "Token Chakra", "Dipakai untuk"];

const DocDesignSystemColors = () => {
  const { t } = useTranslation();
  const themeColor = useAppStore((state) => state.themeColor);

  return (
    <Stack gap={6}>
      <LiveNote>
        Nilai warna di halaman ini dibaca langsung dari browser, jadi selalu sama dengan yang tampil di aplikasi. Ganti mode
        gelap, warna aksen, atau gaya sidebar dari tombol pengaturan di header untuk melihat nilai lainnya.
      </LiveNote>

      <DocExample
        title="1. Warna utama"
        description={
          <>
            Kedua skala ini mengikuti warna aksen pilihan pengguna. Pakai <code>primary-*</code> untuk warna utama secara
            umum. <code>digital-blue-*</code> adalah versi yang lebih tegas, dipakai layout dan chat. Keduanya hanya berbeda
            saat aksennya Blue; untuk aksen lain nilainya sama.
          </>
        }
        code={`<button className="bg-primary-600 text-white hover:bg-primary-700">Simpan</button>
<span className="bg-digital-blue-500/20">Opasitas tetap bisa dipakai</span>

// Di Chakra
<BaseButton colorPalette="primary">Simpan</BaseButton>`}
      >
        {Object.entries(ACCENT_SCALES).map(([name, classNames]) => (
          <ColorScale key={name} name={name} classNames={classNames} />
        ))}
      </DocExample>

      <DocExample
        title="2. Pilihan warna aksen"
        description={
          <>
            Setiap pilihan mengisi variabel <code>--primary-50</code> sampai <code>--primary-950</code> lewat{" "}
            <code>data-theme-color</code> di <code>&lt;html&gt;</code>. Hanya Blue yang mengosongkannya, sehingga Tailwind dan
            Chakra kembali ke skala birunya masing-masing. Black punya skala kedua yang lebih terang untuk mode gelap.
          </>
        }
        code={`/* src/styles/theme-colors.css: angka RGB tanpa rgb(), supaya opasitas Tailwind tetap jalan */
[data-theme-color="green"] {
  --primary-500: 5 134 68;
}`}
        language="css"
        fileName="src/styles/theme-colors.css"
      >
        <DocTable
          caption="Daftarnya di src/config/themeColors.ts"
          headers={["Nama", "data-theme-color", "300", "500", "600", "700"]}
          rows={THEME_COLORS.map((id) => {
            const name = t(`appearance.colors.${id}`);
            const swatch = (step: string, className: string) => (
              <span data-theme-color={id}>
                <InlineSwatch className={className} label={`${name} ${step}`} />
              </span>
            );
            return {
              key: id,
              cells: [
                <>
                  {name}
                  {id === themeColor && <strong> (aktif)</strong>}
                </>,
                <code>{id}</code>,
                swatch("300", "bg-digital-blue-300"),
                swatch("500", "bg-digital-blue-500"),
                swatch("600", "bg-digital-blue-600"),
                swatch("700", "bg-digital-blue-700"),
              ],
            };
          })}
        />
      </DocExample>

      <DocExample
        title="3. Netral dan warna tetap"
        description={
          <>
            Skala bawaan Tailwind. <code>gray-*</code> untuk teks, garis, dan latar. <code>blue-*</code> selalu biru, untuk
            yang memang berarti biru, misalnya info; untuk warna utama pakai <code>primary-*</code>.
          </>
        }
        code={`<p className="text-sm text-gray-500 dark:text-gray-400">Teks pendukung</p>
<div className="border border-gray-200 bg-white dark:border-white/10 dark:bg-dark-surface">Kartu</div>`}
      >
        <DocTable
          caption="Pasangan terang dan gelap yang dipakai"
          headers={["Untuk", "Kelas", "Catatan"]}
          rows={NEUTRAL_PAIRS.map(({ use, classes, note }) => ({ key: use, cells: [use, <code>{classes}</code>, note] }))}
        />
        {Object.entries(FIXED_SCALES).map(([name, classNames]) => (
          <ColorScale key={name} name={name} classNames={classNames} />
        ))}
      </DocExample>

      <DocExample
        title="4. Warna status"
        description="Setiap status punya satu palet Chakra. Selalu sertakan ikon atau teks, supaya artinya tidak hanya dari warna."
        code={`<BaseText color="fg.error">Gagal disimpan</BaseText>
<BaseButton colorPalette="red">Hapus</BaseButton>

// Tailwind, untuk teks galat
<p className="text-red-600 dark:text-red-400">Gagal disimpan</p>`}
      >
        <DocTable
          caption="Token dan palet Chakra"
          headers={["Status", "Token teks", "Nilai sekarang", "colorPalette"]}
          rows={STATUS_ROWS.map(({ name, palette, token, variable }) => ({
            key: token,
            cells: [name, <code>{token}</code>, <InlineSwatch variable={variable} label={token} />, <code>{palette}</code>],
          }))}
        />
        <p className="text-sm text-gray-700 dark:text-gray-300">
          Peringatan memakai oranye di Chakra, tetapi kuning (<code>yellow-*</code>) di komponen yang ditulis dengan Tailwind,
          misalnya <code>UITable</code> dan <code>BaseProgressBar</code>.
        </p>
      </DocExample>

      <DocExample
        title="5. Permukaan"
        description={
          <>
            Latar dari yang paling belakang. Di mode gelap, makin dekat ke pengguna makin terang. Tailwind dan Chakra memakai
            variabel yang sama, jadi mengganti satu nilai mengubah keduanya. Kelas <code>cms-*</code> sudah mencakup mode
            gelap; kelas <code>dark-*</code> harus diawali <code>dark:</code>.
          </>
        }
        code={`<div className="bg-white dark:bg-dark-surface">Kartu</div>
<div className="bg-white dark:bg-dark-raised">Menu yang melayang</div>`}
      >
        <DocTable caption="Kelas permukaan" headers={TOKEN_HEADERS} rows={toRows(SURFACE_TOKENS)} />
        <p className="text-sm text-gray-700 dark:text-gray-300">
          Dengan sidebar Brand, <code>--dark-tint</code> naik dari 0% menjadi 12%, sehingga semua permukaan gelap ikut berona
          warna aksen. Halaman mode terang juga dicampur 12% warna aksen.
        </p>
      </DocExample>

      <DocExample
        title="6. Sidebar"
        description="Semua warna sidebar punya kelas sendiri dan berganti bersama gaya Light, Dark, atau Brand. Kelasnya sudah mencakup mode gelap."
        code={`<aside className="border-r border-sidebar-border bg-sidebar">
  <a className="text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-text-hover">Menu</a>
</aside>`}
      >
        <DocTable
          caption="Contoh warnanya memakai bg-*, tetapi nama yang sama berlaku untuk text-*, border-*, dan lainnya"
          headers={TOKEN_HEADERS}
          rows={toRows(SIDEBAR_TOKENS)}
        />
      </DocExample>

      <DocExample
        title="7. Token warna Chakra"
        description={
          <>
            Token yang diganti dari bawaan Chakra. Selain <code>primary.*</code>, hanya nilai mode gelapnya yang berubah; mode
            terang tetap bawaan Chakra. Token lain seperti <code>fg</code> dan <code>fg.muted</code> tidak diganti.
          </>
        }
        code={`<Box bg="bg.panel" borderColor="border" color="fg.muted" />`}
      >
        <DocTable
          caption="Diatur di src/components/ui/theme.ts"
          headers={["Token", "Nilai sekarang", "Dipakai untuk"]}
          rows={CHAKRA_COLOR_TOKENS.map(({ token, variable, use }) => ({
            key: token,
            cells: [<code>{token}</code>, <InlineSwatch variable={variable} label={token} />, use],
          }))}
        />
        <p className="text-sm text-gray-700 dark:text-gray-300">
          Abu-abu Chakra dan Tailwind adalah dua skala yang berbeda: <code>gray.500</code> di Chakra tidak sama dengan{" "}
          <code>gray-500</code> di Tailwind. Di Chakra, pakai token seperti <code>fg.muted</code>, bukan{" "}
          <code>gray.500</code>, supaya warnanya ikut berganti di mode gelap.
        </p>
      </DocExample>

      <DocExample
        title="8. Terdaftar, tetapi jangan dipakai dulu"
        description={
          <>
            Skala ini ada di <code>tailwind.config.js</code>, tetapi tidak mengikuti warna aksen maupun mode gelap.{" "}
            <code>brand-*</code> hanya dipakai sebagai hiasan di halaman login, dan sisanya tidak dipakai sama sekali.{" "}
            <code>accent-*</code> tidak berhubungan dengan pilihan warna aksen, dan <code>brand-*</code> tidak berhubungan
            dengan sidebar Brand.
          </>
        }
        code={`// Hindari
<button className="bg-accent-500">Simpan</button>

// Pakai
<button className="bg-primary-600">Simpan</button>`}
      >
        {Object.entries(EXTRA_SCALES).map(([name, classNames]) => (
          <ColorScale key={name} name={name} classNames={classNames} />
        ))}
      </DocExample>
    </Stack>
  );
};

export default DocDesignSystemColors;
