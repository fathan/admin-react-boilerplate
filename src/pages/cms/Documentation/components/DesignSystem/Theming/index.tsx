import { Stack } from "@chakra-ui/react";
import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";

import BaseButton from "@/components/shared/atoms/BaseButton";
import {
  COLOR_MODES,
  CONTENT_WIDTHS,
  DEFAULT_APPEARANCE,
  DEFAULT_COLOR_MODE,
  DIRECTIONS,
  MENU_LAYOUTS,
  SIDEBAR_STYLES,
  THEME_PRESETS,
} from "@/config/appearance";
import { THEME_COLORS } from "@/config/themeColors";
import { useThemePreset } from "@/hooks/shared/useThemePreset";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { useAppStore } from "@/stores/appStore";

import { DocLink } from "../components/DocLink";
import { DocList, DocNote } from "../components/DocNote";
import { DocTable } from "../components/DocTable";
import { LiveNote } from "../components/LiveNote";

const DocDesignSystemTheming = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { activeId, applyPreset } = useThemePreset();
  const { themeColor, menuLayout, sidebarStyle, isSidebarCollapsed, contentWidth, direction, setAppearanceOpen } = useAppStore();

  const settings = [
    { name: "Mode warna", options: COLOR_MODES, fallback: DEFAULT_COLOR_MODE, current: theme, applied: 'class="dark"' },
    { name: "Warna aksen", options: THEME_COLORS, fallback: DEFAULT_APPEARANCE.themeColor, current: themeColor, applied: "data-theme-color" },
    { name: "Posisi menu", options: MENU_LAYOUTS, fallback: DEFAULT_APPEARANCE.menuLayout, current: menuLayout, applied: "CmsLayout" },
    { name: "Gaya sidebar", options: SIDEBAR_STYLES, fallback: DEFAULT_APPEARANCE.sidebarStyle, current: sidebarStyle, applied: "data-sidebar" },
    { name: "Arah tulisan", options: DIRECTIONS, fallback: DEFAULT_APPEARANCE.direction, current: direction, applied: "dir" },
    { name: "Lebar konten", options: CONTENT_WIDTHS, fallback: DEFAULT_APPEARANCE.contentWidth, current: contentWidth, applied: "CmsLayout" },
    { name: "Sidebar diciutkan", options: ["true", "false"], fallback: String(DEFAULT_APPEARANCE.isSidebarCollapsed), current: String(isSidebarCollapsed), applied: "Sidebar" },
  ];

  return (
    <Stack gap={6}>
      <LiveNote>
        Halaman ini menjelaskan cara tema bekerja dan cara menulis kode yang mengikutinya. Daftar warnanya ada di{" "}
        <DocLink to="design-system/colors">Colors</DocLink>.
      </LiveNote>

      <DocExample
        title="1. Yang bisa diatur pengguna"
        description={
          <>
            Pilihannya ada di <code>src/config/appearance.ts</code> dan tersimpan di <code>localStorage</code>.
          </>
        }
        code={`// Membaca
const themeColor = useAppStore((state) => state.themeColor);
const { resolvedTheme } = useTheme(); // "light" atau "dark"

// Mengubah
useAppStore.getState().setAppearance({ sidebarStyle: "brand" });`}
      >
        <BaseButton variant="outline" onClick={() => setAppearanceOpen(true)}>
          Buka pengaturan tampilan
        </BaseButton>
        <DocTable
          caption="Atribut dipasang di <html>, kecuali dua yang terakhir"
          headers={["Pengaturan", "Pilihan", "Bawaan", "Sekarang", "Dipasang di"]}
          rows={settings.map(({ name, options, fallback, current, applied }) => ({
            key: name,
            cells: [name, options.join(", "), <code>{fallback}</code>, <code>{current}</code>, <code>{applied}</code>],
          }))}
        />
      </DocExample>

      <DocExample
        title="2. Preset"
        description="Kombinasi mode, warna aksen, dan sidebar yang sudah serasi. Klik untuk mencobanya di seluruh aplikasi."
        code={`// src/config/appearance.ts, dengan nama di appearance.presets (src/assets/locales)
{ id: "forest", colorMode: "light", themeColor: "green", sidebarStyle: "brand" }`}
      >
        <DocTable
          caption="Lebar konten dan arah tulisan tidak ikut berubah"
          headers={["Preset", "Mode", "Warna aksen", "Sidebar", ""]}
          rows={THEME_PRESETS.map((preset) => ({
            key: preset.id,
            cells: [
              t(`appearance.presets.${preset.id}`),
              t(`appearance.modes.${preset.colorMode}`),
              t(`appearance.colors.${preset.themeColor}`),
              t(`appearance.sidebars.${preset.sidebarStyle}`),
              <BaseButton
                size="xs"
                variant="outline"
                disabled={preset.id === activeId}
                aria-label={`Pakai preset ${t(`appearance.presets.${preset.id}`)}`}
                onClick={() => applyPreset(preset)}
              >
                {preset.id === activeId ? "Aktif" : "Pakai"}
              </BaseButton>,
            ],
          }))}
        />
      </DocExample>

      <DocExample
        title="3. Mode gelap"
        description="Setiap warna terang harus punya pasangan gelap, kecuali kelas yang sudah mencakup keduanya."
        code={`// Tailwind: tulis pasangannya
<div className="bg-white text-gray-700 dark:bg-dark-surface dark:text-gray-300" />

// Sudah mencakup mode gelap
<div className="bg-cms-page" />
<Box bg="bg.panel" color="fg.muted" borderColor="border" />

// Hindari: tidak ikut berganti
<Text color="gray.500" />
<div style={{ background: "#fff" }} />`}
      >
        <DocList
          items={[
            "Makin dekat ke pengguna, makin terang: halaman, kartu, lalu menu yang melayang.",
            "Jangan mengandalkan bayangan. Di mode gelap, pakai garis tipis dan latar yang lebih terang.",
            "Gambar dan logo berlatar transparan harus tetap terlihat di kedua mode.",
          ]}
        />
      </DocExample>

      <DocExample
        title="4. Warna aksen"
        description="Warna utama aplikasi bukan selalu biru. Tulis perannya, bukan warnanya."
        code={`<button className="bg-primary-600 text-white">Simpan</button>
<BaseButton colorPalette="primary">Simpan</BaseButton>

// Yang tidak bisa memakai kelas, mis. grafik di canvas
const accentColor = useAccentColor();`}
      >
        <DocList
          items={[
            <><code>blue-*</code> dan <code>colorPalette=&quot;blue&quot;</code> hanya untuk yang memang berarti biru, mis. info.</>,
            "Warna status tidak ikut berganti: galat tetap merah walaupun aksennya merah muda.",
            <>Kontras setiap pilihan bisa dilihat di <DocLink to="design-system/accessibility">Accessibility</DocLink>.</>,
          ]}
        />
      </DocExample>

      <DocExample
        title="5. Menambah warna aksen"
        description="Empat langkah. Pilihannya langsung muncul di pengaturan tampilan."
        code={`/* 1. src/styles/theme-colors.css: 11 langkah, 50 sampai 950 */
[data-theme-color="indigo"] {
  --primary-50: 238 242 255;
  /* ... */
  --primary-950: 30 27 75;
}

/* 2. src/config/themeColors.ts         tambahkan "indigo" */
/* 3. src/assets/locales/{en,id}        tambahkan appearance.colors.indigo */
/* 4. npx vitest run src/styles         periksa kontrasnya */`}
        language="css"
        fileName="src/styles/theme-colors.css"
      >
        <DocNote>
          Jika warnanya terlalu gelap untuk mode gelap, tambahkan skala kedua seperti pada <code>black</code>.
        </DocNote>
      </DocExample>

      <DocExample
        title="6. Arah tulisan (RTL)"
        description={
          <>
            Kelas kiri dan kanan Tailwind diubah menjadi awal dan akhir saat build oleh{" "}
            <code>scripts/postcss-logical.mjs</code>. Chakra dan <code>style</code> tidak melewatinya.
          </>
        }
        code={`// Otomatis tercermin
<div className="ml-2 pl-4 text-left" />

// Chakra dan style: tulis properti logis
<Box ms="2" ps="4" />
<div style={{ insetInlineStart: 0 }} />`}
      >
        <DocList
          items={[
            <>Nilai <code>50%</code> seperti <code>left-1/2</code> tidak diubah, karena dipasangkan dengan <code>-translate-x-1/2</code>.</>,
            <><code>translate-x-*</code> tidak tercermin. Tambahkan <code>rtl:</code> jika arahnya penting.</>,
            <>Ikon panah yang tercermin ada di <DocLink to="design-system/iconography">Iconography</DocLink>.</>,
            <>Isi <code>pre</code> dan <code>code</code> selalu ditulis dari kiri.</>,
          ]}
        />
      </DocExample>

      <DocExample
        title="7. Kombinasi yang wajib dicek"
        description="Tidak perlu memeriksa semuanya. Empat ini sudah mencakup kasus yang paling sering bermasalah."
        code={`npx vitest run src/styles src/config`}
        language="bash"
      >
        <DocTable
          caption="Periksa halaman baru dengan"
          headers={["Kombinasi", "Yang sering salah"]}
          rows={[
            { key: "dark", cells: ["Gelap, Biru, sidebar Terang", "Latar putih atau teks hitam yang tertinggal."] },
            { key: "black", cells: ["Gelap, Hitam", "Warna aksen yang nyaris tidak terlihat."] },
            { key: "brand", cells: ["Terang, Oranye, sidebar Aksen", "Teks pendukung di halaman yang berona."] },
            { key: "rtl", cells: ["RTL", "Jarak, posisi, dan arah panah yang tidak ikut tercermin."] },
          ]}
        />
      </DocExample>
    </Stack>
  );
};

export default DocDesignSystemTheming;
