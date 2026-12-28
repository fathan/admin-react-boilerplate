import { useRef } from "react";
import { Stack } from "@chakra-ui/react";

import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

import { DocTable } from "../components/DocTable";
import { LiveNote } from "../components/LiveNote";
import { InlineSwatch } from "../components/Swatch";
import { useComputedValue } from "../components/useComputedValue";
import {
  BREAKPOINTS,
  CHAKRA_LAYERS,
  DURATIONS,
  LAYERS,
  LAYOUT_SIZES,
  OTHER_VARIABLES,
  RADII,
  SHADOWS,
  SIDEBAR_TOKENS,
  SPACINGS,
  SURFACE_TOKENS,
} from "../tokenData";

const VARIABLES = [...SURFACE_TOKENS, ...SIDEBAR_TOKENS, ...OTHER_VARIABLES];

const SpacingBar = ({ className }: { className: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const value = useComputedValue(ref, ({ width }) => width);

  return (
    <div className="flex items-center gap-3">
      <div ref={ref} className={`h-4 rounded-sm bg-digital-blue-500 ${className}`} />
      <span className="text-xs tabular-nums">{value}</span>
    </div>
  );
};

const RadiusBox = ({ className, chakra }: { className: string; chakra: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const value = useComputedValue(ref, ({ borderTopLeftRadius }) => borderTopLeftRadius);

  return (
    <div>
      <div ref={ref} className={`h-16 w-16 border-2 border-digital-blue-500 bg-digital-blue-500/10 ${className}`} />
      <p className="mt-2 text-xs"><code>{className}</code></p>
      <p className="text-xs text-gray-600 dark:text-gray-400">{value}</p>
      <p className="text-xs text-gray-600 dark:text-gray-400">Chakra: {chakra}</p>
    </div>
  );
};

const DocDesignSystemTokens = () => (
  <Stack gap={6}>
    <LiveNote>
      Design token adalah nilai bernama yang dipakai bersama, supaya mengganti satu tempat mengubah seluruh aplikasi. Warna
      lengkapnya ada di halaman Colors, dan huruf di halaman Typography.
    </LiveNote>

    <DocExample
      title="1. Tiga lapis"
      description={
        <>
          Nilai yang bisa berganti (mode gelap, aksen, sidebar) ditulis sekali sebagai variabel CSS. Tailwind dan Chakra hanya
          menunjuk ke variabel itu. Nilai yang tetap, seperti jarak dan sudut, memakai skala bawaan Tailwind.
        </>
      }
      code={`/* 1. src/styles/index.css: nilainya */
:root {
  --dark-surface: color-mix(in srgb, var(--theme-tint) var(--dark-tint), #171613);
}

/* 2. tailwind.config.js: bg-dark-surface */
dark: { surface: "var(--dark-surface)" }

/* 3. src/components/ui/theme.ts: bg.panel */
panel: dark("{colors.white}", "var(--dark-surface)")`}
      language="css"
      fileName="Alur satu token"
    >
      <DocTable
        caption="Tempat mengubah"
        headers={["File", "Isinya"]}
        rows={[
          { key: "index", cells: [<code>src/styles/index.css</code>, "Permukaan gelap, latar halaman, sidebar Light, skeleton, dan font."] },
          { key: "theme", cells: [<code>src/styles/theme-colors.css</code>, "Skala setiap warna aksen, serta sidebar Dark dan Brand."] },
          { key: "tailwind", cells: [<code>tailwind.config.js</code>, "Nama kelas warna yang ditambahkan ke bawaan Tailwind."] },
          { key: "chakra", cells: [<code>src/components/ui/theme.ts</code>, "Token warna Chakra yang diganti."] },
          { key: "appearance", cells: [<code>src/config/appearance.ts</code>, "Pilihan di panel Customize dan nilai bawaannya."] },
        ]}
      />
    </DocExample>

    <DocExample
      title="2. Variabel CSS"
      description={
        <>
          Pakai kelas Tailwind atau token Chakra-nya jika ada. Panggil variabelnya langsung hanya untuk yang tidak punya kelas.
          Selain daftar ini ada <code>--primary-50</code> sampai <code>--primary-950</code>, berisi angka RGB, dan{" "}
          <code>--dark-tint</code>, berisi persentase.
        </>
      }
      code={`<tr className="hover:bg-[var(--row-hover)]" />`}
    >
      <DocTable
        caption="Nilai sekarang dibaca dari browser"
        headers={["Variabel", "Nilai sekarang", "Dipakai untuk"]}
        rows={VARIABLES.map(({ variable, use }) => ({
          key: variable,
          cells: [<code>{variable}</code>, <InlineSwatch variable={variable} label={variable} />, use],
        }))}
      />
    </DocExample>

    <DocExample
      title="3. Jarak"
      description={
        <>
          Kelipatan 4px: angka di kelas dikali 0,25rem. Berlaku untuk <code>p-*</code>, <code>m-*</code>, <code>gap-*</code>,{" "}
          <code>space-*</code>, <code>w-*</code>, dan <code>h-*</code>. Yang paling sering dipakai adalah 1 sampai 4.
        </>
      }
      code={`<div className="flex flex-col gap-4 p-6">Isi kartu</div>`}
    >
      <DocTable
        caption="Skala jarak"
        headers={["Angka", "Ukuran"]}
        rows={SPACINGS.map(({ step, width }) => ({ key: step, cells: [<code>{step}</code>, <SpacingBar className={width} />] }))}
      />
      <p className="text-sm text-gray-700 dark:text-gray-300">
        <code>left</code> dan <code>right</code> ditulis seperti biasa (<code>ml-2</code>, <code>left-0</code>). Saat build,
        keduanya diubah menjadi awal dan akhir, jadi otomatis tercermin di mode RTL.
      </p>
    </DocExample>

    <DocExample
      title="4. Sudut"
      description={
        <>
          <code>rounded-lg</code> adalah sudut utama untuk kartu, tombol buatan sendiri, dan baris menu.{" "}
          <code>rounded-full</code> untuk avatar dan titik status.
        </>
      }
      code={`<div className="rounded-lg border border-gray-200 dark:border-white/10">Kartu</div>`}
    >
      <div className="flex flex-wrap gap-6">
        {RADII.map((radius) => (
          <RadiusBox key={radius.className} {...radius} />
        ))}
      </div>
      <p className="text-sm text-gray-700 dark:text-gray-300">
        Perhatikan nama yang bergeser: <code>sm</code> di Chakra (4px) sama dengan <code>rounded</code> di Tailwind, sedangkan{" "}
        <code>rounded-sm</code> hanya 2px. Dari <code>md</code> ke atas namanya sama.
      </p>
    </DocExample>

    <DocExample
      title="5. Bayangan"
      description="Skala bawaan Tailwind. Di mode gelap bayangan nyaris tidak terlihat, jadi kotak yang melayang dibedakan dengan latar dark-raised dan garis tipis."
      code={`<div className="rounded-lg border border-gray-200 bg-white shadow-lg dark:border-white/10 dark:bg-dark-raised">Menu</div>`}
    >
      <div className="flex flex-wrap gap-8 p-2">
        {SHADOWS.map((className) => (
          <div key={className} className="text-center">
            <div className={`h-20 w-24 rounded-lg bg-white dark:bg-dark-raised ${className}`} />
            <p className="mt-4 text-xs"><code>{className}</code></p>
          </div>
        ))}
      </div>
    </DocExample>

    <DocExample
      title="6. Lebar layar"
      description={
        <>
          Batasnya dimulai dari layar kecil: <code>md:</code> berlaku dari lebar itu ke atas. <strong>sm berbeda</strong> di
          Tailwind dan Chakra, jadi jangan mencampur keduanya untuk satu tata letak. Sidebar berganti menjadi menu geser di
          bawah <code>lg</code>.
        </>
      }
      code={`<div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4" />

// Di Chakra
<Stack direction={{ base: "column", md: "row" }} />`}
    >
      <DocTable
        caption="Lebar minimum"
        headers={["Nama", "Tailwind", "Chakra"]}
        rows={BREAKPOINTS.map(({ name, tailwind, chakra }) => ({
          key: name,
          cells: [
            <code>{name}</code>,
            `${tailwind}px`,
            tailwind === chakra ? `${chakra}px` : <strong>{chakra}px</strong>,
          ],
        }))}
      />
    </DocExample>

    <DocExample
      title="7. Urutan tumpukan"
      description="Angka yang lebih besar tampil di depan. Pakai lapisan yang sudah ada sebelum menambah angka baru."
      code={`<header className="sticky top-0 z-30" />`}
    >
      <DocTable
        caption="Lapisan yang ditulis dengan Tailwind"
        headers={["Nilai", "Kelas", "Dipakai untuk"]}
        rows={LAYERS.map(({ value, source, use }) => ({ key: source, cells: [value, <code>{source}</code>, use] }))}
      />
      <DocTable
        caption="Lapisan bawaan Chakra"
        headers={["Nilai", "Token", "Dipakai untuk"]}
        rows={CHAKRA_LAYERS.map(({ value, token, use }) => ({ key: token, cells: [value, <code>{token}</code>, use] }))}
      />
    </DocExample>

    <DocExample
      title="8. Gerakan"
      description={
        <>
          Selalu sediakan versi tanpa gerakan untuk pengguna yang mengaktifkan &quot;kurangi gerakan&quot;. Tanpa{" "}
          <code>duration-*</code>, transisi Tailwind berjalan 150ms.
        </>
      }
      code={`<div className="transition-[width] duration-300 ease-in-out motion-reduce:transition-none" />`}
    >
      <DocTable
        caption="Lama gerakan"
        headers={["Lama", "Dipakai untuk", "File"]}
        rows={DURATIONS.map(({ value, use, file }) => ({ key: use, cells: [`${value}ms`, use, <code>{file}</code>] }))}
      />
    </DocExample>

    <DocExample
      title="9. Kerangka halaman"
      description={
        <>
          Ukuran tetap yang membentuk layout CMS. Isi halaman diberi jarak samping 16px, dan 32px dari <code>lg</code> ke atas.
        </>
      }
      code={`<main className="mx-auto w-full px-4 pb-8 pt-4 lg:px-8 lg:pt-6" />`}
    >
      <DocTable
        caption="Ukuran layout"
        headers={["Ukuran", "Kelas", "Dipakai untuk", "File"]}
        rows={LAYOUT_SIZES.map(({ value, source, use, file }) => ({
          key: use,
          cells: [`${value}px`, <code>{source}</code>, use, <code>{file}</code>],
        }))}
      />
    </DocExample>
  </Stack>
);

export default DocDesignSystemTokens;
