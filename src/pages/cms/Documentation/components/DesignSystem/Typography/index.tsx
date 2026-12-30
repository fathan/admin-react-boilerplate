import { useRef, type ReactNode } from "react";
import { Stack, Text } from "@chakra-ui/react";

import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

import { DocTable } from "../components/DocTable";
import { LiveNote } from "../components/LiveNote";
import { useComputedValue } from "../components/useComputedValue";
import { FONT_SIZES, FONT_WEIGHTS, LETTER_SPACINGS, LINE_HEIGHTS } from "../tokenData";

const PARAGRAPH =
  "Rapat dimajukan ke hari Sabtu. Vendor sudah dipilih, dan undangan dikirim paling lambat hari Rabu supaya semua tamu sempat mengatur jadwalnya.";

const readSize = ({ fontSize, lineHeight }: CSSStyleDeclaration) => `${fontSize} / ${lineHeight}`;
const readStyle = (style: CSSStyleDeclaration) => `${readSize(style)} / ${style.fontWeight}`;
const readFamily = ({ fontFamily }: CSSStyleDeclaration) => fontFamily;
const readWeight = ({ fontWeight }: CSSStyleDeclaration) => fontWeight;
const readLineHeight = ({ lineHeight }: CSSStyleDeclaration) => lineHeight;
const readTracking = ({ letterSpacing }: CSSStyleDeclaration) => letterSpacing;

interface SampleProps {
  className?: string;
  read: (style: CSSStyleDeclaration) => string;
  children: ReactNode;
}

/** Contoh teks beserta nilai yang benar-benar dipakai browser. */
const Sample = ({ className = "", read, children }: SampleProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const value = useComputedValue(ref, read);

  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <div ref={ref} className={`min-w-0 ${className}`}>
        {children}
      </div>
      <span className="text-xs tabular-nums text-gray-600 dark:text-gray-400">{value}</span>
    </div>
  );
};

/** Gaya judul di `UIPageHeader`, yang ukurannya diatur lewat Chakra. */
const PageTitleSample = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const value = useComputedValue(ref, readStyle);

  return (
    // Tinggi baris judul mengikuti induknya. Di halaman 1.5, sedangkan di dalam tabel ini 20px.
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 leading-normal">
      <Text ref={ref} fontSize="3xl" fontWeight="bold">
        Judul halaman
      </Text>
      <span className="text-xs tabular-nums text-gray-600 dark:text-gray-400">{value}</span>
    </div>
  );
};

const PATTERNS = [
  {
    use: "Judul halaman",
    code: '<UIPageHeader title="..." />',
    sample: <PageTitleSample />,
  },
  { use: "Judul kartu dan bagian", code: "text-lg font-semibold", sample: <Sample read={readStyle} className="text-lg font-semibold">Judul kartu</Sample> },
  { use: "Isi antarmuka", code: "text-sm", sample: <Sample read={readStyle} className="text-sm">Isi antarmuka</Sample> },
  { use: "Menu, tombol, dan label", code: "text-sm font-medium", sample: <Sample read={readStyle} className="text-sm font-medium">Label form</Sample> },
  { use: "Teks pendukung", code: "text-sm text-gray-500 dark:text-gray-400", sample: <Sample read={readStyle} className="text-sm text-gray-500 dark:text-gray-400">Teks pendukung</Sample> },
  { use: "Keterangan kecil", code: "text-xs", sample: <Sample read={readStyle} className="text-xs">Keterangan kecil</Sample> },
  { use: "Angka di tabel", code: "text-right tabular-nums", sample: <Sample read={readStyle} className="text-sm tabular-nums">1.234.567</Sample> },
];

const DocDesignSystemTypography = () => (
  <Stack gap={6}>
    <LiveNote>
      Ukuran, tebal, dan tinggi baris di halaman ini dibaca langsung dari browser. Font dan ukurannya sama di mode terang dan
      gelap.
    </LiveNote>

    <DocExample
      title="1. Font"
      description={
        <>
          Seluruh aplikasi memakai <strong>Plus Jakarta Sans</strong> dari Google Fonts, dengan cadangan <code>sans-serif</code>.
          Tebal dari 200 sampai 800 tersedia, juga untuk huruf miring. Kode memakai font monospace bawaan
          perangkat.
        </>
      }
      code={`/* src/styles/index.css */
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&display=swap');

body {
  font-family: "Plus Jakarta Sans", sans-serif;
}`}
      language="css"
      fileName="src/styles/index.css"
    >
      <Sample read={readFamily}>
        <span className="text-2xl">Aa Bb Cc 0123456789</span>
      </Sample>
      <Sample read={readFamily} className="font-mono">
        <span className="text-2xl">Aa Bb Cc 0123456789</span>
      </Sample>

      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          Teks mewarisi font dari <code>body</code>, jadi tidak perlu kelas apa pun. Mengganti font aplikasi berarti mengubah{" "}
          <code>@import</code> dan <code>font-family</code> di atas, serta font grafik di <code>AppChart</code>.
        </li>
        <li>
          Jangan pakai <code>font-sans</code>, dan jangan pakai <code>fontFamily="body"</code> atau <code>"heading"</code> di
          Chakra. Keduanya belum diarahkan ke Plus Jakarta Sans, jadi teksnya berganti font.
        </li>
        <li>
          Untuk kode, pakai tag <code>&lt;code&gt;</code> atau <code>&lt;pre&gt;</code>. Kelas <code>font-mono</code> hanya
          perlu untuk teks lain yang harus sejajar, misalnya struk.
        </li>
        <li>
          Pengecualian: kalender di <code>BaseDatePicker</code> memakai font bawaan paketnya (Helvetica Neue).
        </li>
      </ul>
    </DocExample>

    <DocExample
      title="2. Ukuran"
      description={
        <>
          Skala bawaan Tailwind. Angka di kanan adalah ukuran huruf dan tinggi barisnya. <code>text-sm</code> adalah ukuran
          utama antarmuka.
        </>
      }
      code={`<h2 className="text-lg font-semibold">Judul kartu</h2>
<p className="text-sm">Isi antarmuka</p>

// Di Chakra, 16px bernama "md", bukan "base"
<BaseText fontSize="md">Teks</BaseText>`}
    >
      <DocTable
        caption="Kelas ukuran"
        headers={["Kelas", "Chakra", "Contoh", "Dipakai untuk"]}
        rows={FONT_SIZES.map(({ className, chakra, use }) => ({
          key: className,
          cells: [
            <code>{className}</code>,
            <code>{chakra}</code>,
            <Sample read={readSize} className={className}>Aa</Sample>,
            use,
          ],
        }))}
      />
      <p className="text-sm text-gray-700 dark:text-gray-300">
        <code>text-*</code> di Tailwind mengatur ukuran sekaligus tinggi baris. <code>fontSize</code> di Chakra hanya mengatur
        ukurannya; tinggi baris tetap mengikuti induknya, bawaannya 1.5. Karena itu judul halaman (30px) punya tinggi baris
        45px, bukan 36px seperti <code>text-3xl</code>. Ukuran <code>text-7xl</code> sampai <code>text-9xl</code> juga ada.
      </p>
    </DocExample>

    <DocExample
      title="3. Tebal"
      description="Empat tebal ini sudah cukup untuk membedakan tingkat teks."
      code={`<span className="font-medium">Menu</span>
<BaseText fontWeight="semibold">Judul</BaseText>`}
    >
      <DocTable
        caption="Kelas tebal. Namanya sama di Chakra, tanpa awalan font-"
        headers={["Kelas", "Contoh", "Dipakai untuk"]}
        rows={FONT_WEIGHTS.map(({ className, use }) => ({
          key: className,
          cells: [<code>{className}</code>, <Sample read={readWeight} className={className}>Plus Jakarta Sans</Sample>, use],
        }))}
      />
    </DocExample>

    <DocExample
      title="4. Tinggi baris dan jarak huruf"
      description={
        <>
          Setiap <code>text-*</code> sudah membawa tinggi baris yang sesuai. Pakai <code>leading-*</code> dan{" "}
          <code>tracking-*</code> hanya jika perlu menggantinya.
        </>
      }
      code={`<p className="text-sm leading-relaxed">Paragraf panjang</p>
<p className="text-xs uppercase tracking-wide">Judul kecil</p>`}
    >
      <DocTable
        caption="Tinggi baris, contoh pada text-sm (14px)"
        headers={["Kelas", "Contoh"]}
        rows={LINE_HEIGHTS.map((className) => ({
          key: className,
          cells: [
            <code>{className}</code>,
            <Sample read={readLineHeight} className={`max-w-md text-sm ${className}`}>{PARAGRAPH}</Sample>,
          ],
        }))}
      />
      <DocTable
        caption="Jarak huruf, contoh pada text-sm (14px)"
        headers={["Kelas", "Contoh"]}
        rows={LETTER_SPACINGS.map((className) => ({
          key: className,
          cells: [
            <code>{className}</code>,
            <Sample read={readTracking} className={`text-sm ${className}`}>Plus Jakarta Sans</Sample>,
          ],
        }))}
      />
    </DocExample>

    <DocExample
      title="5. Pola yang dipakai"
      description="Ikuti pola ini di halaman baru supaya tingkat teksnya seragam. Angka di kanan: ukuran, tinggi baris, dan tebal."
      code={`<UIPageHeader title="Tags" description="Kelompokkan artikel dengan tag" />

<section>
  <h2 className="text-lg font-semibold">Ringkasan</h2>
  <p className="text-sm text-gray-500 dark:text-gray-400">Diperbarui setiap jam</p>
</section>`}
    >
      <DocTable
        caption="Tingkat teks"
        headers={["Untuk", "Cara menulis", "Contoh"]}
        rows={PATTERNS.map(({ use, code, sample }) => ({ key: use, cells: [use, <code>{code}</code>, sample] }))}
      />
    </DocExample>
  </Stack>
);

export default DocDesignSystemTypography;
