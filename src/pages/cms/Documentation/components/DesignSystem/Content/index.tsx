import { Stack } from "@chakra-ui/react";

import BaseNumberFormat from "@/components/shared/atoms/BaseNumberFormat";
import BaseRelativeTime from "@/components/shared/atoms/BaseRelativeTime";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { formatDate } from "@/utils/date.utils";

import { DocLink } from "../components/DocLink";
import { DocList, DocNote } from "../components/DocNote";
import { DocTable } from "../components/DocTable";

const SAMPLE_DATE = "2026-01-17T09:30:00+07:00";
const FIVE_MINUTES = 5 * 60 * 1000;

const COMPARE_HEADERS = ["Bagian", "Pakai", "Hindari"];

const WORDING = [
  ["Tombol", "Simpan perubahan", "OK"],
  ["Judul konfirmasi", "Hapus tag?", "Apakah Anda yakin?"],
  ["Isi konfirmasi", "Promo akan dihapus dan tidak bisa dikembalikan.", "Tindakan ini mungkin memiliki konsekuensi."],
  ["Toast berhasil", "Tag dihapus", "Sukses! Data Anda telah berhasil dihapus!"],
  ["Keterangan isian", "Minimal 8 karakter.", "Mohon isi kata sandi dengan benar."],
  ["Tautan", "Lihat semua transaksi", "Klik di sini"],
];

const ERRORS = [
  ["Isian wajib", "Nama wajib diisi", "Input tidak valid"],
  ["Format salah", "Tulis email seperti nama@contoh.com", "Format error"],
  ["Batas terlampaui", "Ukuran berkas maksimal 2 MB", "File terlalu besar"],
  ["Server gagal", "Data gagal dimuat. Coba lagi.", "Error 500: Internal Server Error"],
  ["Tidak punya izin", "Role Anda tidak punya akses ke halaman ini.", "Forbidden"],
];

const EMPTY = [
  ["Belum ada data", "Belum ada tag. Tambahkan tag pertama.", "No data"],
  ["Pencarian kosong", "Tidak ada tag yang cocok dengan \"promo\".", "Data kosong"],
];

const toCompareRows = (rows: string[][]) => rows.map((cells) => ({ key: cells[0]!, cells }));

const DocDesignSystemContent = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Gaya bahasa"
      description="Singkat, sopan, dan langsung ke intinya. Pengguna memindai layar, bukan membacanya."
      code={`// Benar
"Tag membantu pembaca menemukan artikel sejenis."

// Terlalu panjang
"Fitur tag ini berfungsi untuk membantu para pembaca dalam menemukan artikel-artikel yang sejenis."`}
      language="text"
    >
      <DocList
        items={[
          <>Sapa pengguna dengan &quot;Anda&quot;, dan jangan mencampurnya dengan &quot;kamu&quot;. Seperlunya saja: &quot;Simpan perubahan&quot;, bukan &quot;Simpan perubahan Anda&quot;.</>,
          "Pakai huruf besar hanya di awal kalimat dan nama: \"Tambah tag\", bukan \"Tambah Tag\".",
          "Tanpa titik di tombol, label, dan judul. Pakai titik di kalimat penjelasan.",
          "Satu istilah untuk satu hal. Jika menunya Tags, jangan menyebutnya Label di halaman lain.",
          "Hindari istilah teknis seperti payload, null, atau kode galat.",
        ]}
      />
    </DocExample>

    <DocExample
      title="2. Bahasa dan terjemahan"
      description={
        <>
          Aplikasi mendukung bahasa Inggris dan Indonesia. Cara kerjanya ada di <DocLink to="i18n">i18n</DocLink>.
        </>
      }
      code={`const { t } = useTranslation();
<h2>{t("dashboard.visitors_per_day")}</h2>`}
    >
      <DocNote>
        Teks di dashboard dan pengaturan tampilan sudah diterjemahkan. Modul CRUD seperti Tags dan Posts masih ditulis
        langsung dalam bahasa Inggris, dan beberapa halaman layout dalam bahasa Indonesia.
      </DocNote>
      <DocList
        items={[
          <>Teks baru di luar modul CRUD ditulis di <code>src/assets/locales</code>, untuk kedua bahasa sekaligus.</>,
          "Saat mengubah modul CRUD yang ada, ikuti bahasa Inggrisnya. Satu halaman tidak boleh berisi dua bahasa.",
          "Sisakan ruang: teks Indonesia sering lebih panjang daripada teks Inggris.",
        ]}
      />
    </DocExample>

    <DocExample
      title="3. Tombol, konfirmasi, dan pesan"
      description="Tombol dimulai dengan kata kerja dan menyebut hasilnya, sehingga jelas tanpa membaca judulnya."
      code={`<AppDialog
  variant="danger"
  title="Hapus tag?"
  description="Promo akan dihapus dan tidak bisa dikembalikan."
  confirmText="Hapus"
  cancelText="Batal"
/>`}
    >
      <DocTable caption="Contoh kalimat" headers={COMPARE_HEADERS} rows={toCompareRows(WORDING)} />
      <DocNote>
        Isi <code>confirmText</code> dan <code>cancelText</code>. Tanpa itu, <code>AppDialog</code> memakai Confirm dan
        Cancel.
      </DocNote>
    </DocExample>

    <DocExample
      title="4. Pesan galat dan keadaan kosong"
      description="Sebutkan apa yang terjadi, lalu apa yang bisa dilakukan. Jangan menyalahkan pengguna."
      code={`// Skema zod: pesannya ditulis di setiap aturan
z.string().trim().min(1, "Nama wajib diisi").max(255, "Nama maksimal 255 karakter")

// Galat API: pesan dari server, atau pesan cadangan
getErrorMessage(error)`}
    >
      <DocTable caption="Pesan galat" headers={COMPARE_HEADERS} rows={toCompareRows(ERRORS)} />
      <DocTable caption="Keadaan kosong" headers={COMPARE_HEADERS} rows={toCompareRows(EMPTY)} />
    </DocExample>

    <DocExample
      title="5. Angka dan Rupiah"
      description={
        <>
          Pakai <DocLink to="misc/number-format">BaseNumberFormat</DocLink>. Pemisah ribuannya mengikuti bahasa aplikasi, dan
          nilai kosong menjadi &quot;-&quot;.
        </>
      }
      code={`<BaseNumberFormat value={1500000} type="currency" />
<BaseNumberFormat value={1500000} type="currency" compact />
<BaseNumberFormat value={12.5} type="percent" />`}
    >
      <DocTable
        caption="Contoh dalam bahasa Indonesia"
        headers={["Jenis", "Tampil sebagai", "Dipakai untuk"]}
        rows={[
          { key: "number", cells: ["Angka", <BaseNumberFormat value={1234567} locale="id" />, "Jumlah data."] },
          { key: "currency", cells: ["Rupiah", <BaseNumberFormat value={1500000} type="currency" locale="id" />, "Tabel, struk, dan total."] },
          { key: "compact", cells: ["Rupiah ringkas", <BaseNumberFormat value={1500000} type="currency" compact locale="id" />, "Kartu statistik dan sumbu grafik."] },
          { key: "percent", cells: ["Persen", <BaseNumberFormat value={12.5} type="percent" locale="id" />, "Perubahan dan bagian dari total."] },
          { key: "size", cells: ["Ukuran berkas", <BaseNumberFormat value={2097152} type="fileSize" locale="id" />, "Unggahan."] },
          { key: "empty", cells: ["Kosong", <BaseNumberFormat value={null} />, "Bukan 0, karena artinya berbeda."] },
        ]}
      />
      <DocList
        items={[
          <>Di tabel, angka rata kanan dengan <code>tabular-nums</code>, supaya digitnya sejajar.</>,
          <>Untuk isian, pakai <DocLink to="form/input-types/rupiah-input">BaseRupiahInput</DocLink>.</>,
        ]}
      />
    </DocExample>

    <DocExample
      title="6. Tanggal dan waktu"
      description="Tulis nama bulannya. 01/02/2026 bisa dibaca sebagai 1 Februari atau 2 Januari."
      code={`formatDate(tag.created_at)                 // "17 Jan 2026"
<BaseRelativeTime date={comment.created_at} />  // "5 menit yang lalu"`}
    >
      <DocTable
        caption="Memilih format"
        headers={["Format", "Tampil sebagai", "Dipakai untuk"]}
        rows={[
          { key: "date", cells: [<code>formatDate</code>, formatDate(SAMPLE_DATE), "Tabel dan halaman detail."] },
          {
            key: "relative",
            cells: [
              <DocLink to="misc/relative-time">BaseRelativeTime</DocLink>,
              <BaseRelativeTime date={Date.now() - FIVE_MINUTES} locale="id" />,
              "Komentar, notifikasi, dan aktivitas. Tanggal lengkapnya ada di tooltip.",
            ],
          },
          { key: "empty", cells: ["Kosong atau rusak", formatDate(null), "Otomatis dari keduanya."] },
        ]}
      />
      <DocNote>
        <code>formatDate</code> selalu memakai singkatan bulan bahasa Inggris, mis. &quot;Aug&quot;, bukan &quot;Agu&quot;.
        Simpan dan kirim tanggal dalam format ISO, lalu ubah hanya saat ditampilkan.
      </DocNote>
    </DocExample>
  </Stack>
);

export default DocDesignSystemContent;
