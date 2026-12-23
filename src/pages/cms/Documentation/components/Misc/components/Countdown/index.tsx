import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseCountdown from "@/components/shared/atoms/BaseCountdown";
import { useCountdown } from "@/components/shared/atoms/BaseCountdown/useCountdown";
import { formatCountdown } from "@/components/shared/atoms/BaseCountdown/utils";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const PROPS_ROWS: DocPropsRow[] = [
  { name: "target", type: "Date | string | number", note: "Waktu selesai: Date, string ISO dari API, atau timestamp milidetik. Diutamakan dibanding duration." },
  { name: "duration", type: "number", note: "Lama hitung mundur dalam detik, dihitung sejak mulai." },
  { name: "autoStart", type: "boolean", defaultValue: "true", note: "Langsung berjalan saat dipasang atau saat target/duration berubah." },
  { name: "onComplete", type: "() => void", note: "Dipanggil sekali saat hitung mundur yang berjalan mencapai nol. Tidak dipanggil jika target sudah lewat sejak awal." },
  { name: "variant", type: '"text" | "segments"', defaultValue: '"text"', note: "Teks biasa atau kotak hari, jam, menit, dan detik." },
  { name: "format", type: '"auto" | "hh:mm:ss" | "mm:ss" | "long" | "short" | (parts) => string', defaultValue: '"auto"', note: "Format teks untuk varian text." },
  { name: "locale", type: "string", defaultValue: "bahasa aplikasi", note: "Bahasa untuk satuan dan label. Jika kosong, mengikuti i18next lalu id." },
  { name: "segments", type: '("days" | "hours" | "minutes" | "seconds")[]', defaultValue: "semua", note: "Kotak yang tampil. Default menyembunyikan kotak hari jika sisa kurang dari sehari." },
  { name: "segmentLabels", type: "Partial<Record<segment, ReactNode>>", defaultValue: "nama unit Intl", note: 'Label kotak, mis. { days: "Hari" }.' },
  { name: "completedText", type: "ReactNode", defaultValue: "angka nol", note: "Isi pengganti setelah selesai." },
  { name: "urgentThreshold", type: "number", note: "Sisa sekian detik atau kurang ditandai merah dan diberi data-urgent." },
  { name: "fallback", type: "ReactNode", defaultValue: '"-"', note: "Isi saat target tidak valid dan duration kosong." },
  { name: "children", type: "(state) => ReactNode", note: "Tampilan khusus. Menerima text, remainingMs, parts, status, dan kontrol." },
  { name: "lainnya", type: "BoxProps", note: "Props Box Chakra, mis. fontSize, color, dan className." },
];

const HOOK_ROWS: DocPropsRow[] = [
  { name: "remainingMs", type: "number", note: "Sisa waktu dalam milidetik." },
  { name: "parts", type: "{ days, hours, minutes, seconds, totalSeconds }", note: "Sisa waktu yang sudah dipecah. Detik dibulatkan ke atas." },
  { name: "status", type: '"idle" | "running" | "paused" | "completed"', note: "Keadaan hitung mundur." },
  { name: "isRunning / isComplete", type: "boolean", note: "Singkatan dari status." },
  { name: "isValid", type: "boolean", note: "false jika target tidak valid dan duration kosong." },
  { name: "start()", type: "() => void", note: "Mulai dari awal: durasi penuh, atau sampai target." },
  { name: "pause() / resume()", type: "() => void", note: "Jeda dan lanjutkan. Untuk target, resume kembali mengikuti jam sebenarnya." },
  { name: "reset()", type: "() => void", note: "Kembali ke durasi penuh tanpa berjalan." },
];

/** Contoh tombol "Kirim ulang kode" yang terkunci selama hitung mundur. */
const ResendOtpExample = () => {
  const [sentCount, setSentCount] = useState(1);
  const { isComplete, remainingMs, start } = useCountdown({ duration: 30 });

  return (
    <div className="flex flex-col items-start gap-2 text-sm">
      <span className="text-gray-500 dark:text-gray-400">Kode dikirim {sentCount} kali ke 0812-xxxx-7890.</span>
      <BaseButton
        size="sm"
        variant="outline"
        disabled={!isComplete}
        onClick={() => {
          setSentCount((count) => count + 1);
          start();
        }}
      >
        {isComplete ? "Kirim ulang kode" : `Kirim ulang dalam ${formatCountdown(remainingMs, { format: "mm:ss" })}`}
      </BaseButton>
    </div>
  );
};

/** Contoh kontrol lengkap dari hook. */
const ControlsExample = () => {
  const { parts, status, start, pause, resume, reset, remainingMs } = useCountdown({ duration: 90, autoStart: false });

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-semibold tabular-nums">{formatCountdown(remainingMs, { format: "mm:ss" })}</span>
        <code className="text-xs">status: {status}</code>
        <code className="text-xs">totalSeconds: {parts.totalSeconds}</code>
      </div>
      <div className="flex flex-wrap gap-2">
        <BaseButton size="sm" onClick={start}>
          Mulai dari awal
        </BaseButton>
        <BaseButton size="sm" variant="outline" onClick={pause} disabled={status !== "running"}>
          Jeda
        </BaseButton>
        <BaseButton size="sm" variant="outline" onClick={resume} disabled={status !== "paused" && status !== "idle"}>
          Lanjutkan
        </BaseButton>
        <BaseButton size="sm" variant="ghost" onClick={reset}>
          Reset
        </BaseButton>
      </div>
    </div>
  );
};

const DocMiscCountdown = () => {
  // Acuan demo diambil sekali saat halaman dibuka.
  const [now] = useState(() => Date.now());
  const [completedCount, setCompletedCount] = useState(0);
  const [shortKey, setShortKey] = useState(0);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseCountdown</code> menghitung mundur selama <code>duration</code> detik. Angka berganti tepat setiap
            detik, dan format otomatis menyesuaikan panjang sisa waktu.
          </>
        }
        code={`import BaseCountdown from "@/components/shared/atoms/BaseCountdown";

<BaseCountdown duration={5 * 60} />          // 5:00 → 4:59 → ...
<BaseCountdown duration={2 * 60 * 60} />     // 2:00:00`}
      >
        <div className="flex flex-wrap gap-6 text-lg font-semibold">
          <BaseCountdown duration={5 * 60} />
          <BaseCountdown duration={2 * 60 * 60} />
        </div>
      </DocExample>

      <DocExample
        title="2. Menuju tanggal"
        description={
          <>
            <code>target</code> menghitung mundur ke tanggal tertentu, mis. akhir promo atau tenggat dari API. Jika
            target sudah lewat, langsung tampil selesai.
          </>
        }
        code={`<BaseCountdown target="2026-12-31T23:59:59+07:00" />   // 2 hari 03:15:20
<BaseCountdown target={promo.endsAt} completedText="Promo berakhir" />`}
      >
        <ul className="space-y-1 text-sm">
          <li>
            Promo berakhir: <BaseCountdown target={now + 2 * DAY + 3 * HOUR + 15 * MINUTE} fontWeight="semibold" />
          </li>
          <li>
            Tenggat laporan: <BaseCountdown target={now + 5 * HOUR + 30 * MINUTE} fontWeight="semibold" />
          </li>
          <li>
            Target sudah lewat:{" "}
            <BaseCountdown target={now - MINUTE} completedText="Promo berakhir" color="fg.muted" />
          </li>
        </ul>
      </DocExample>

      <DocExample
        title="3. Format"
        description={
          <>
            <code>format</code> mengatur tampilan teks. Gunakan fungsi untuk tampilan yang benar-benar khusus; fungsi
            menerima <code>days</code>, <code>hours</code>, <code>minutes</code>, <code>seconds</code>, dan{" "}
            <code>totalSeconds</code>.
          </>
        }
        code={`<BaseCountdown target={date} format="auto" />      // 2 hari 03:15:20
<BaseCountdown target={date} format="hh:mm:ss" />  // 51:15:20
<BaseCountdown duration={299} format="mm:ss" />    // 04:59
<BaseCountdown target={date} format="long" />      // 2 hari 3 jam 15 menit 20 detik
<BaseCountdown target={date} format="short" />     // 2 hr 3 j 15 mnt 20 dtk
<BaseCountdown target={date} format={({ days, hours }) => \`\${days} hari \${hours} jam lagi\`} />`}
      >
        <ul className="space-y-1 text-sm">
          {(["auto", "hh:mm:ss", "long", "short"] as const).map((format) => (
            <li key={format}>
              <code>{format}</code>: <BaseCountdown target={now + 2 * DAY + 3 * HOUR + 15 * MINUTE} format={format} />
            </li>
          ))}
          <li>
            <code>mm:ss</code>: <BaseCountdown duration={299} format="mm:ss" />
          </li>
          <li>
            fungsi:{" "}
            <BaseCountdown
              target={now + 2 * DAY + 3 * HOUR + 15 * MINUTE}
              format={({ days, hours }) => `${days} hari ${hours} jam lagi`}
            />
          </li>
        </ul>
      </DocExample>

      <DocExample
        title="4. Kotak segmen"
        description={
          <>
            <code>variant="segments"</code> menampilkan kotak per unit, cocok untuk banner promo. Kotak hari otomatis
            disembunyikan saat sisa kurang dari sehari. <code>segments</code> dan <code>segmentLabels</code> mengatur
            kotak yang tampil dan labelnya.
          </>
        }
        code={`<BaseCountdown variant="segments" target={promo.endsAt} />
<BaseCountdown variant="segments" duration={45 * 60} />
<BaseCountdown
  variant="segments"
  target={promo.endsAt}
  segments={["hours", "minutes", "seconds"]}
  segmentLabels={{ hours: "Jam", minutes: "Menit", seconds: "Detik" }}
/>`}
      >
        <div className="flex flex-col items-start gap-4">
          <BaseCountdown variant="segments" target={now + 2 * DAY + 3 * HOUR + 15 * MINUTE} />
          <BaseCountdown variant="segments" duration={45 * 60} />
          <BaseCountdown
            variant="segments"
            target={now + 2 * DAY + 3 * HOUR + 15 * MINUTE}
            segments={["hours", "minutes", "seconds"]}
            segmentLabels={{ hours: "Jam", minutes: "Menit", seconds: "Detik" }}
          />
        </div>
      </DocExample>

      <DocExample
        title="5. Kirim ulang kode OTP"
        description={
          <>
            Hook <code>useCountdown</code> memberi sisa waktu dan kontrol tanpa elemen. Di sini tombol terkunci selama
            30 detik, lalu <code>start()</code> memulai ulang hitungan setelah kode dikirim lagi.
          </>
        }
        code={`import { useCountdown } from "@/components/shared/atoms/BaseCountdown/useCountdown";
import { formatCountdown } from "@/components/shared/atoms/BaseCountdown/utils";

const { isComplete, remainingMs, start } = useCountdown({ duration: 30 });

<BaseButton disabled={!isComplete} onClick={() => { resendOtp(); start(); }}>
  {isComplete ? "Kirim ulang kode" : \`Kirim ulang dalam \${formatCountdown(remainingMs, { format: "mm:ss" })}\`}
</BaseButton>`}
      >
        <ResendOtpExample />
      </DocExample>

      <DocExample
        title="6. Mulai, jeda, lanjut, reset"
        description={
          <>
            Dengan <code>autoStart={"{false}"}</code> hitung mundur menunggu <code>start()</code>. Kontrol yang sama
            juga tersedia lewat <code>children</code> pada komponen.
          </>
        }
        code={`const { parts, status, start, pause, resume, reset } = useCountdown({ duration: 90, autoStart: false });

// atau lewat komponen:
<BaseCountdown duration={90} autoStart={false}>
  {({ text, status, start, pause }) => (
    <button onClick={status === "running" ? pause : start}>{text}</button>
  )}
</BaseCountdown>`}
      >
        <ControlsExample />
      </DocExample>

      <DocExample
        title="7. Hampir habis dan selesai"
        description={
          <>
            <code>urgentThreshold</code> memberi warna merah pada detik-detik terakhir. <code>completedText</code>{" "}
            mengganti tampilan setelah selesai, dan <code>onComplete</code> dipanggil sekali saat mencapai nol.
          </>
        }
        code={`<BaseCountdown
  duration={15}
  urgentThreshold={10}
  completedText="Waktu habis"
  onComplete={() => toaster.create({ title: "Sesi berakhir" })}
/>`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <BaseCountdown
            key={shortKey}
            duration={15}
            urgentThreshold={10}
            completedText="Waktu habis"
            onComplete={() => setCompletedCount((count) => count + 1)}
            fontSize="xl"
            fontWeight="semibold"
          />
          <BaseCountdown key={`segments-${shortKey}`} variant="segments" duration={15} urgentThreshold={10} />
          <BaseButton size="sm" variant="outline" onClick={() => setShortKey((key) => key + 1)}>
            Ulangi
          </BaseButton>
          <span className="text-sm text-gray-500 dark:text-gray-400">onComplete dipanggil {completedCount} kali</span>
        </div>
      </DocExample>

      <DocExample
        title="8. Bahasa"
        description={
          <>
            Tanpa <code>locale</code>, satuan dan label mengikuti bahasa aplikasi dan langsung berganti saat bahasa
            diubah.
          </>
        }
        code={`<BaseCountdown target={date} />                // ikut bahasa aplikasi
<BaseCountdown target={date} locale="en" format="long" />
<BaseCountdown target={date} locale="ja" variant="segments" />`}
      >
        <div className="flex flex-col items-start gap-3 text-sm">
          <BaseCountdown target={now + 2 * DAY + 3 * HOUR} />
          <BaseCountdown target={now + 2 * DAY + 3 * HOUR} locale="en" format="long" />
          <BaseCountdown target={now + 2 * DAY + 3 * HOUR} locale="ja" variant="segments" />
        </div>
      </DocExample>

      <DocExample
        title="9. Parameter"
        description="Semua props BaseCountdown, lalu nilai yang dikembalikan useCountdown."
        code={`<BaseCountdown
  target={promo.endsAt}
  variant="segments"
  urgentThreshold={60}
  completedText="Promo berakhir"
  onComplete={refetchPromo}
/>`}
      >
        <DocPropsTable caption="Props BaseCountdown" rows={PROPS_ROWS} />
        <DocPropsTable caption="Hasil useCountdown" rows={HOOK_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>
            Detik dibulatkan ke atas: "0:01" tampil sampai waktunya benar-benar habis, lalu "0:00" bersamaan dengan{" "}
            <code>onComplete</code>.
          </li>
          <li>Timer berhenti saat selesai atau saat komponen dilepas, dan menyusul jam sebenarnya saat tab aktif lagi.</li>
          <li>
            Dirender dengan <code>role="timer"</code> dan label lisan seperti "4 menit 59 detik"; teksnya berada di{" "}
            <code>{"<time datetime=\"PT4M59S\">"}</code>.
          </li>
          <li>
            Mengganti <code>target</code> atau <code>duration</code> memulai ulang hitungan. Untuk memulai ulang dengan
            nilai yang sama, ganti <code>key</code> atau panggil <code>start()</code>.
          </li>
          <li>
            <code>target</code> harus stabil, mis. dari API atau state. Menulis <code>target={"{Date.now() + 60000}"}</code>{" "}
            langsung di JSX membuat target baru di setiap render, sehingga hitungan selalu mulai ulang; pakai{" "}
            <code>duration={"{60}"}</code> untuk kasus itu.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscCountdown;
