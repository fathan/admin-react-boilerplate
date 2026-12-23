import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseRelativeTime from "@/components/shared/atoms/BaseRelativeTime";
import { useRelativeTime } from "@/components/shared/atoms/BaseRelativeTime/useRelativeTime";
import { formatRelativeTime } from "@/components/shared/atoms/BaseRelativeTime/utils";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const PROPS_ROWS: DocPropsRow[] = [
  { name: "date", type: "Date | string | number | null", defaultValue: "wajib diisi", note: "Tanggal: objek Date, string ISO dari API, atau timestamp milidetik." },
  { name: "fallback", type: "ReactNode", defaultValue: '"-"', note: "Isi saat tanggal kosong atau tidak valid." },
  { name: "live", type: "boolean", defaultValue: "true", note: "Perbarui teks otomatis. Jadwalnya mengikuti unit yang tampil." },
  { name: "now", type: "Date | string | number", defaultValue: "saat ini", note: "Waktu acuan tetap. Jika diisi, teks tidak diperbarui otomatis." },
  { name: "locale", type: "string", defaultValue: "bahasa aplikasi", note: "Kode bahasa BCP 47, mis. id, en, ja. Jika kosong, mengikuti i18next lalu id." },
  { name: "numeric", type: '"auto" | "always"', defaultValue: '"auto"', note: 'auto memakai kata seperti "kemarin" dan "besok"; always selalu angka.' },
  { name: "formatStyle", type: '"long" | "short" | "narrow"', defaultValue: '"long"', note: 'Panjang teks, mis. "5 menit yang lalu" atau "5 mnt lalu".' },
  { name: "units", type: "RelativeTimeUnit[]", defaultValue: "semua unit", note: "Unit yang boleh dipakai: second, minute, hour, day, week, month, year." },
  { name: "rounding", type: '"floor" | "round"', defaultValue: '"floor"', note: '1 jam 50 menit menjadi "1 jam" (floor) atau "2 jam" (round).' },
  { name: "nowThreshold", type: "number", defaultValue: "10", note: "Selisih di bawah sekian detik ditampilkan sebagai justNowText." },
  { name: "justNowText", type: "string", defaultValue: '"baru saja"', note: 'Teks untuk selisih yang sangat kecil. Bahasa Inggris: "just now".' },
  { name: "allowFuture", type: "boolean", defaultValue: "true", note: 'Jika false, tanggal masa depan (jam server lebih cepat) menjadi "baru saja".' },
  { name: "absoluteAfter", type: "number", defaultValue: "-", note: "Setelah selisih mencapai sekian detik, tampilkan tanggal absolut." },
  { name: "absoluteFormat", type: "string | (date) => string", defaultValue: '"d MMM yyyy, HH:mm"', note: "Format tanggal absolut. String memakai pola date-fns." },
  { name: "showTooltip", type: "boolean", defaultValue: "true", note: "Tampilkan tanggal lengkap di tooltip saat di-hover atau di-focus." },
  { name: "tooltipFormat", type: "string | (date) => string", defaultValue: '"EEEE, d MMMM yyyy, HH:mm:ss"', note: "Format tanggal di tooltip." },
  { name: "tooltipPlacement", type: "BaseTooltipPlacement", defaultValue: '"top"', note: "Posisi tooltip." },
  { name: "children", type: "(result) => ReactNode", note: "Tampilan khusus. Menerima text, date, unit, value, isFuture, isJustNow, dan isAbsolute." },
  { name: "lainnya", type: "TextProps", note: "Props Text Chakra, mis. fontSize, color, dan className." },
];

const ACTIVITIES = [
  { id: 1, user: "Fathan Rohman", action: "mengedit Halaman Beranda", offset: -2 * MINUTE },
  { id: 2, user: "Shinta Wulandari", action: "membuat Artikel Blog", offset: -3 * HOUR },
  { id: 3, user: "Daniel Wijaya", action: "mempublikasikan Tentang Kami", offset: -26 * HOUR },
  { id: 4, user: "Rina Kusuma", action: "menghapus Kategori Lama", offset: -12 * DAY },
];

/** Contoh hook: status "online" dari waktu aktif terakhir. */
const LastSeen = ({ date }: { date: Date }) => {
  const result = useRelativeTime(date);
  if (!result) return null;
  const isOnline = Math.abs(result.diffMs) < 5 * MINUTE;
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span className={`h-2 w-2 rounded-full ${isOnline ? "bg-green-500" : "bg-gray-400"}`} />
      {isOnline ? "Online" : `Terakhir aktif ${result.text}`}
    </span>
  );
};

const DocMiscRelativeTime = () => {
  // Acuan demo diambil sekali saat halaman dibuka.
  const [now] = useState(() => Date.now());
  const at = (offset: number) => new Date(now + offset);
  const [createdAt, setCreatedAt] = useState(() => new Date());

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseRelativeTime</code> menampilkan jarak waktu dari sekarang. Unit dipilih otomatis, dan tanggal
            lengkap muncul saat teks di-hover atau di-focus.
          </>
        }
        code={`import BaseRelativeTime from "@/components/shared/atoms/BaseRelativeTime";

<BaseRelativeTime date={post.createdAt} />   // "2026-12-21T03:00:00Z", Date, atau timestamp`}
      >
        <ul className="space-y-1 text-sm">
          <li>
            <BaseRelativeTime date={at(-3 * SECOND)} />
          </li>
          <li>
            <BaseRelativeTime date={at(-25 * SECOND)} />
          </li>
          <li>
            <BaseRelativeTime date={at(-5 * MINUTE)} />
          </li>
          <li>
            <BaseRelativeTime date={at(-3 * HOUR)} />
          </li>
          <li>
            <BaseRelativeTime date={at(-DAY)} />
          </li>
          <li>
            <BaseRelativeTime date={at(-3 * DAY)} />
          </li>
          <li>
            <BaseRelativeTime date={at(-14 * DAY)} />
          </li>
          <li>
            <BaseRelativeTime date={at(-90 * DAY)} />
          </li>
          <li>
            <BaseRelativeTime date={at(-800 * DAY)} />
          </li>
        </ul>
      </DocExample>

      <DocExample
        title="2. Diperbarui otomatis"
        description={
          <>
            Teks berganti sendiri: tiap detik saat masih dalam hitungan detik, tiap menit saat dalam hitungan menit, dan
            seterusnya. Matikan dengan <code>live={"{false}"}</code>.
          </>
        }
        code={`<BaseRelativeTime date={createdAt} />
<BaseRelativeTime date={createdAt} live={false} />`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <BaseButton size="sm" variant="outline" onClick={() => setCreatedAt(new Date())}>
            Buat aktivitas baru
          </BaseButton>
          <span className="text-sm">
            Live: <BaseRelativeTime date={createdAt} fontWeight="semibold" />
          </span>
          <span className="text-sm">
            Tidak live: <BaseRelativeTime date={createdAt} live={false} fontWeight="semibold" />
          </span>
        </div>
      </DocExample>

      <DocExample
        title="3. Masa depan"
        description={
          <>
            Tanggal yang belum terjadi ditulis sebagai hitung mundur, cocok untuk tenggat atau jadwal. Untuk data yang
            seharusnya selalu lampau, <code>allowFuture={"{false}"}</code> mengubah selisih jam server menjadi "baru saja".
          </>
        }
        code={`<BaseRelativeTime date={deadline} />                    // "dalam 5 menit", "besok", "lusa"
<BaseRelativeTime date={serverTime} allowFuture={false} /> // "baru saja"`}
      >
        <ul className="space-y-1 text-sm">
          <li>
            Rapat dimulai <BaseRelativeTime date={at(5 * MINUTE)} />
          </li>
          <li>
            Tenggat laporan <BaseRelativeTime date={at(DAY + HOUR)} />
          </li>
          <li>
            Rilis versi baru <BaseRelativeTime date={at(2 * DAY + HOUR)} />
          </li>
          <li>
            Kontrak berakhir <BaseRelativeTime date={at(120 * DAY)} />
          </li>
          <li>
            Jam server lebih cepat 30 detik: <BaseRelativeTime date={at(30 * SECOND)} allowFuture={false} />
          </li>
        </ul>
      </DocExample>

      <DocExample
        title="4. Bahasa"
        description={
          <>
            Tanpa <code>locale</code>, bahasa mengikuti pilihan bahasa aplikasi dan langsung berganti saat bahasa diubah.
            Isi <code>locale</code> untuk bahasa tertentu; semua bahasa yang didukung browser bisa dipakai.
          </>
        }
        code={`<BaseRelativeTime date={date} />              // ikut bahasa aplikasi
<BaseRelativeTime date={date} locale="id" />
<BaseRelativeTime date={date} locale="en" />
<BaseRelativeTime date={date} locale="ja" />`}
      >
        <div className="grid grid-cols-[auto_1fr_1fr] gap-x-6 gap-y-1 text-sm">
          <span className="text-gray-500 dark:text-gray-400">locale</span>
          <span className="text-gray-500 dark:text-gray-400">5 menit lalu</span>
          <span className="text-gray-500 dark:text-gray-400">kemarin</span>
          {["aplikasi", "id", "en", "ja"].map((locale) => {
            const value = locale === "aplikasi" ? undefined : locale;
            return [
              <code key={`${locale}-label`}>{locale}</code>,
              <BaseRelativeTime key={`${locale}-min`} date={at(-5 * MINUTE)} locale={value} />,
              <BaseRelativeTime key={`${locale}-day`} date={at(-DAY)} locale={value} />,
            ];
          })}
        </div>
      </DocExample>

      <DocExample
        title="5. Gaya teks dan angka"
        description={
          <>
            <code>formatStyle</code> mengatur panjang teks; <code>short</code> dan <code>narrow</code> cocok untuk
            tabel atau kartu sempit. <code>numeric="always"</code> menulis "1 hari yang lalu" alih-alih "kemarin".
          </>
        }
        code={`<BaseRelativeTime date={date} formatStyle="long" />   // 5 menit yang lalu
<BaseRelativeTime date={date} formatStyle="short" />  // 5 mnt lalu
<BaseRelativeTime date={date} locale="en" formatStyle="narrow" /> // 5m ago
<BaseRelativeTime date={yesterday} numeric="always" /> // 1 hari yang lalu`}
      >
        <ul className="space-y-1 text-sm">
          <li>
            long: <BaseRelativeTime date={at(-5 * MINUTE)} formatStyle="long" />
          </li>
          <li>
            short: <BaseRelativeTime date={at(-5 * MINUTE)} formatStyle="short" />
          </li>
          <li>
            narrow (en): <BaseRelativeTime date={at(-5 * MINUTE)} locale="en" formatStyle="narrow" />
          </li>
          <li>
            numeric auto: <BaseRelativeTime date={at(-DAY)} />
          </li>
          <li>
            numeric always: <BaseRelativeTime date={at(-DAY)} numeric="always" />
          </li>
        </ul>
      </DocExample>

      <DocExample
        title="6. Unit dan pembulatan"
        description={
          <>
            <code>units</code> membatasi unit yang dipakai, mis. hanya hari untuk tanggal tanpa jam.{" "}
            <code>rounding="round"</code> membulatkan ke unit terdekat; default-nya dibulatkan ke bawah.{" "}
            <code>nowThreshold</code> dan <code>justNowText</code> mengatur teks "baru saja".
          </>
        }
        code={`<BaseRelativeTime date={dueDate} units={["day"]} />               // hari ini, kemarin, 3 hari yang lalu
<BaseRelativeTime date={date} units={["second", "minute", "hour", "day", "month", "year"]} /> // tanpa minggu
<BaseRelativeTime date={date} rounding="round" />                 // 1 jam 50 menit → 2 jam
<BaseRelativeTime date={date} nowThreshold={60} justNowText="Barusan" />`}
      >
        <ul className="space-y-1 text-sm">
          <li>
            Hanya hari (3 jam lalu): <BaseRelativeTime date={at(-3 * HOUR)} units={["day"]} />
          </li>
          <li>
            Tanpa minggu (14 hari lalu):{" "}
            <BaseRelativeTime date={at(-14 * DAY)} units={["second", "minute", "hour", "day", "month", "year"]} />
          </li>
          <li>
            1 jam 50 menit, floor: <BaseRelativeTime date={at(-(HOUR + 50 * MINUTE))} />
          </li>
          <li>
            1 jam 50 menit, round: <BaseRelativeTime date={at(-(HOUR + 50 * MINUTE))} rounding="round" />
          </li>
          <li>
            40 detik lalu, nowThreshold 60:{" "}
            <BaseRelativeTime date={at(-40 * SECOND)} nowThreshold={60} justNowText="Barusan" />
          </li>
        </ul>
      </DocExample>

      <DocExample
        title="7. Tanggal absolut untuk data lama"
        description={
          <>
            <code>absoluteAfter</code> (detik) mengganti teks relatif dengan tanggal setelah batas tertentu. Format
            diatur dengan <code>absoluteFormat</code> berupa pola date-fns atau fungsi.
          </>
        }
        code={`const SEMINGGU = 7 * 24 * 60 * 60;

<BaseRelativeTime date={date} absoluteAfter={SEMINGGU} />
<BaseRelativeTime date={date} absoluteAfter={SEMINGGU} absoluteFormat="dd/MM/yyyy" />
<BaseRelativeTime date={date} tooltipFormat="d MMMM yyyy 'pukul' HH:mm" />`}
      >
        <ul className="space-y-1 text-sm">
          <li>
            3 hari lalu: <BaseRelativeTime date={at(-3 * DAY)} absoluteAfter={7 * 24 * 60 * 60} />
          </li>
          <li>
            12 hari lalu: <BaseRelativeTime date={at(-12 * DAY)} absoluteAfter={7 * 24 * 60 * 60} />
          </li>
          <li>
            12 hari lalu, dd/MM/yyyy:{" "}
            <BaseRelativeTime date={at(-12 * DAY)} absoluteAfter={7 * 24 * 60 * 60} absoluteFormat="dd/MM/yyyy" />
          </li>
          <li>
            Tooltip khusus: <BaseRelativeTime date={at(-2 * HOUR)} tooltipFormat="d MMMM yyyy 'pukul' HH:mm" />
          </li>
        </ul>
      </DocExample>

      <DocExample
        title="8. Tampilan khusus"
        description={
          <>
            <code>children</code> berupa fungsi yang menerima hasil lengkap: <code>text</code>, <code>unit</code>,{" "}
            <code>value</code>, <code>isFuture</code>, <code>isJustNow</code>, dan lainnya. Props Text Chakra seperti{" "}
            <code>color</code> dan <code>fontSize</code> juga bisa dipakai.
          </>
        }
        code={`<BaseRelativeTime date={deadline}>
  {({ text, isFuture }) => (
    <BaseBadge colorPalette={isFuture ? "green" : "red"}>Berakhir {text}</BaseBadge>
  )}
</BaseRelativeTime>

<BaseRelativeTime date={date} color="fg.muted" fontSize="xs" />`}
      >
        <div className="flex flex-wrap items-center gap-3">
          {[at(3 * DAY), at(-2 * HOUR)].map((deadline) => (
            <BaseRelativeTime key={deadline.getTime()} date={deadline}>
              {({ text, isFuture }) => (
                <BaseBadge colorPalette={isFuture ? "green" : "red"}>Berakhir {text}</BaseBadge>
              )}
            </BaseRelativeTime>
          ))}
          <BaseRelativeTime date={at(-5 * MINUTE)} color="fg.muted" fontSize="xs" />
        </div>
      </DocExample>

      <DocExample
        title="9. Daftar aktivitas"
        description="Contoh pemakaian di daftar aktivitas. Setiap baris memperbarui dirinya sendiri."
        code={`{activities.map((item) => (
  <li key={item.id}>
    <b>{item.user}</b> {item.action}
    <BaseRelativeTime date={item.createdAt} formatStyle="short" color="fg.muted" fontSize="xs" />
  </li>
))}`}
      >
        <ul className="divide-y rounded-lg border text-sm">
          {ACTIVITIES.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 px-3 py-2">
              <span>
                <b>{item.user}</b> {item.action}
              </span>
              <BaseRelativeTime
                date={at(item.offset)}
                formatStyle="short"
                absoluteAfter={7 * 24 * 60 * 60}
                color="fg.muted"
                fontSize="xs"
                whiteSpace="nowrap"
              />
            </li>
          ))}
        </ul>
      </DocExample>

      <DocExample
        title="10. Hook dan fungsi"
        description={
          <>
            <code>useRelativeTime</code> memberi hasil yang sama tanpa elemen, untuk logika sendiri.{" "}
            <code>formatRelativeTime</code> adalah fungsi biasa untuk di luar komponen, mis. ekspor CSV atau pesan
            toast; hasilnya tidak diperbarui otomatis.
          </>
        }
        code={`import { useRelativeTime } from "@/components/shared/atoms/BaseRelativeTime/useRelativeTime";
import { formatRelativeTime, getRelativeTime } from "@/components/shared/atoms/BaseRelativeTime/utils";

const result = useRelativeTime(user.lastSeenAt);       // { text, unit, value, isJustNow, ... } | null
const isOnline = result !== null && Math.abs(result.diffMs) < 5 * 60 * 1000;

formatRelativeTime("2026-12-21T03:00:00Z");             // "5 menit yang lalu"
formatRelativeTime(null, { fallback: "Belum pernah" }); // "Belum pernah"
formatRelativeTime(date, { locale: "en", formatStyle: "short" });`}
      >
        <div className="flex flex-col gap-2">
          <LastSeen date={at(-2 * MINUTE)} />
          <LastSeen date={at(-45 * MINUTE)} />
          <span className="text-sm">
            <code>formatRelativeTime</code>: {formatRelativeTime(at(-3 * HOUR), { now })} ·{" "}
            {formatRelativeTime(null, { fallback: "Belum pernah" })}
          </span>
        </div>
      </DocExample>

      <DocExample
        title="11. Parameter"
        description="Semua props BaseRelativeTime. Opsi format yang sama berlaku untuk useRelativeTime dan formatRelativeTime."
        code={`<BaseRelativeTime
  date={post.updatedAt}
  locale="id"
  formatStyle="short"
  absoluteAfter={7 * 24 * 60 * 60}
  fallback="Belum pernah"
/>`}
      >
        <DocPropsTable caption="Props BaseRelativeTime" rows={PROPS_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>
            Dirender sebagai <code>{"<time datetime>"}</code>, jadi mesin pencari dan pembaca layar tahu tanggal aslinya.
          </li>
          <li>Timer menyesuaikan unit, berhenti saat komponen dilepas, dan disegarkan saat tab kembali aktif.</li>
          <li>Teks dibuat oleh Intl.RelativeTimeFormat bawaan browser, tanpa library tambahan.</li>
          <li>Bulan dan tahun dihitung dari rata-rata panjang kalender, bukan tanggal kalender.</li>
          <li>
            Pola date-fns untuk tanggal absolut dan tooltip memakai bahasa Indonesia atau Inggris. Untuk bahasa lain,
            berikan fungsi.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscRelativeTime;
