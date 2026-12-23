import { useId, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { Stack } from "@chakra-ui/react";
import { format } from "date-fns";
import { Link as LinkIcon, Mail } from "lucide-react";

import UICodeSnippet from "@/components/shared/molecules/UICodeSnippet";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

/* ================= STYLE ================= */

const labelClass = "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

// `[&:user-invalid]` baru aktif setelah user mengisi, jadi form kosong tidak langsung merah.
// Tanda `!` membuat warna merahnya tetap menang atas warna hover, focus, dan dark mode.
// `text-base` di HP mencegah iOS memperbesar layar saat input difokus.
const inputClass =
  "block h-10 w-full rounded-lg border border-gray-300 dark:border-white/20 bg-white dark:bg-dark-surface px-3 text-base text-gray-900 dark:text-gray-100 transition-colors sm:text-sm " +
  "placeholder:text-gray-400 hover:border-gray-400 " +
  "focus:border-digital-blue-500 focus:outline-none focus:ring-2 focus:ring-digital-blue-500/20 " +
  "disabled:cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-white/10 disabled:text-gray-400 " +
  "[&:user-invalid]:!border-red-500 [&:user-invalid]:!ring-red-500/20 " +
  "dark:border-white/10 dark:bg-white/5 dark:text-gray-100 dark:[color-scheme:dark] dark:hover:border-white/20 dark:disabled:bg-white/10 dark:disabled:text-gray-500";

const hintClass = "mt-1.5 text-xs text-gray-500 dark:text-gray-400";

const rangeClass = "block h-6 w-full cursor-pointer accent-digital-blue-500 dark:[color-scheme:dark]";

// Dua input ditumpuk: hanya tombol gesernya yang menerima klik, supaya keduanya bisa digeser.
const dualRangeClass =
  "pointer-events-none absolute inset-0 m-0 h-6 w-full appearance-none bg-transparent focus:outline-none " +
  "[&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent " +
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 " +
  "[&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full " +
  "[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-white " +
  "[&::-webkit-slider-thumb]:bg-digital-blue-500 [&::-webkit-slider-thumb]:shadow " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 " +
  "[&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 " +
  "[&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-digital-blue-500 " +
  "focus-visible:[&::-webkit-slider-thumb]:ring-4 focus-visible:[&::-webkit-slider-thumb]:ring-digital-blue-500/30 " +
  "focus-visible:[&::-moz-range-thumb]:ring-4 focus-visible:[&::-moz-range-thumb]:ring-digital-blue-500/30";

/* ================= DATA ================= */

const TYPE_ROWS = [
  { type: "text", value: '"Budi Santoso"', attributes: "minLength, maxLength, pattern", note: "Teks bebas satu baris." },
  { type: "email", value: '"budi@example.com"', attributes: "multiple, pattern", note: "Keyboard HP menampilkan @." },
  { type: "url", value: '"https://example.com"', attributes: "pattern", note: "Wajib diawali protokol, mis. https://." },
  { type: "number", value: '"12"', attributes: "min, max, step", note: "Untuk jumlah, bukan NIK atau nomor telepon." },
  { type: "range", value: '"50"', attributes: "min, max, step", note: "Selalu punya nilai, jadi tidak bisa kosong." },
  { type: "date", value: '"2026-01-17"', attributes: "min, max, step", note: "Tanggal tanpa jam." },
  { type: "datetime-local", value: '"2026-01-17T09:30"', attributes: "min, max, step", note: "Tanggal dan jam, tanpa zona waktu." },
  { type: "month", value: '"2026-01"', attributes: "min, max", note: "Belum didukung semua browser." },
  { type: "time", value: '"09:30"', attributes: "min, max, step", note: "Selalu format 24 jam, apa pun tampilannya." },
  { type: "week", value: '"2026-W03"', attributes: "min, max", note: "Minggu ISO, dimulai hari Senin. Belum didukung semua browser." },
];

const PRICE_MIN = 0;
const PRICE_MAX = 1000;
const PRICE_STEP = 50;

const STYLE_CODE = `const labelClass = "${labelClass}";

const inputClass =
${(inputClass.match(/.{1,95}(\s|$)/g) ?? []).map((line) => `  "${line}"`).join(" +\n")};

const hintClass = "${hintClass}";

<label htmlFor="name" className={labelClass}>Nama lengkap</label>
<input
  id="name"
  name="name"
  type="text"
  className={inputClass}
  placeholder="Budi Santoso"
  autoComplete="name"
  minLength={3}
  maxLength={50}
  required
/>
<p className={hintClass}>3 sampai 50 karakter.</p>`;

/* ================= BAGIAN DEMO ================= */

interface DemoInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  label: string;
  hint?: string;
  icon?: ReactNode;
  initialValue?: string;
}

/** Input beserta label, dan nilai mentah yang diterima dari browser. */
const DemoInput = ({ label, hint, icon, initialValue = "", className = "", ...inputProps }: DemoInputProps) => {
  const id = useId();
  const [value, setValue] = useState(initialValue);

  return (
    <div className="w-full max-w-sm">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">{icon}</span>
        )}
        <input
          {...inputProps}
          id={id}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`${inputClass} ${icon ? "pl-10" : ""} ${className}`}
        />
      </div>
      {hint && (
        <p id={`${id}-hint`} className={hintClass}>
          {hint}
        </p>
      )}
      <p className={hintClass}>
        value: <code>{JSON.stringify(value)}</code>
      </p>
    </div>
  );
};

const RangeDemo = () => {
  const id = useId();
  const [volume, setVolume] = useState(50);

  return (
    <div className="w-full max-w-sm">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className={labelClass}>
          Volume
        </label>
        <output htmlFor={id} className="text-sm font-medium tabular-nums">
          {volume}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={5}
        value={volume}
        onChange={(event) => setVolume(event.target.valueAsNumber)}
        className={rangeClass}
      />
      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>0</span>
        <span>100</span>
      </div>
    </div>
  );
};

const DualRangeDemo = () => {
  const [min, setMin] = useState(200);
  const [max, setMax] = useState(700);
  const toPercent = (value: number) => ((value - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;

  return (
    <div role="group" aria-label="Rentang harga" className="w-full max-w-sm">
      <div className="mb-1.5 flex items-center justify-between text-sm font-medium">
        <span className="text-gray-700 dark:text-gray-300">Rentang harga</span>
        <span className="tabular-nums">
          {min} – {max}
        </span>
      </div>
      <div className="relative h-6">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-gray-200 dark:bg-white/10" />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-digital-blue-500"
          style={{ left: `${toPercent(min)}%`, right: `${100 - toPercent(max)}%` }}
        />
        <input
          type="range"
          aria-label="Harga minimum"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={PRICE_STEP}
          value={min}
          onChange={(event) => setMin(Math.min(event.target.valueAsNumber, max - PRICE_STEP))}
          // Di ujung kanan, tombol minimum harus di atas supaya tetap bisa digeser kembali.
          className={`${dualRangeClass} ${min > PRICE_MAX / 2 ? "z-10" : ""}`}
        />
        <input
          type="range"
          aria-label="Harga maksimum"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={PRICE_STEP}
          value={max}
          onChange={(event) => setMax(Math.max(event.target.valueAsNumber, min + PRICE_STEP))}
          className={dualRangeClass}
        />
      </div>
    </div>
  );
};

const FormDemo = () => {
  const id = useId();
  const [result, setResult] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResult(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)), null, 2));
  };

  return (
    <>
      <form onSubmit={handleSubmit} onReset={() => setResult(null)} className="w-full max-w-sm space-y-4">
        <div>
          <label htmlFor={`${id}-email`} className={labelClass}>
            Email <span className="text-red-500">*</span>
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            required
            placeholder="budi@example.com"
            className={`peer ${inputClass}`}
          />
          <p className="mt-1.5 hidden text-xs text-red-600 peer-[:user-invalid]:block dark:text-red-400">
            Isi dengan alamat email yang valid.
          </p>
        </div>
        <div>
          <label htmlFor={`${id}-guests`} className={labelClass}>
            Jumlah tamu <span className="text-red-500">*</span>
          </label>
          <input
            id={`${id}-guests`}
            name="guests"
            type="number"
            required
            min={1}
            max={10}
            className={`peer ${inputClass}`}
          />
          <p className="mt-1.5 hidden text-xs text-red-600 peer-[:user-invalid]:block dark:text-red-400">
            Isi 1 sampai 10.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="h-10 rounded-lg bg-digital-blue-500 px-4 text-sm font-medium text-white transition-colors hover:bg-digital-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-digital-blue-500"
          >
            Kirim
          </button>
          <button
            type="reset"
            className="h-10 rounded-lg border border-gray-300 px-4 text-sm font-medium transition-colors hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-digital-blue-500 dark:border-white/10 dark:hover:bg-white/5"
          >
            Reset
          </button>
        </div>
      </form>
      {result && <UICodeSnippet code={result} language="json" />}
    </>
  );
};

/* ================= HALAMAN ================= */

const DocFormHtml5Input = () => {
  // Batas demo diambil sekali saat halaman dibuka.
  const [now] = useState(() => new Date());

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Text dan style dasar"
        description={
          <>
            Semua contoh memakai <code>{"<input>"}</code> bawaan HTML dengan class Tailwind yang sama:{" "}
            <code>labelClass</code>, <code>inputClass</code>, dan <code>hintClass</code>. Hubungkan label lewat{" "}
            <code>htmlFor</code> dan <code>id</code>.
          </>
        }
        code={STYLE_CODE}
      >
        <DemoInput
          label="Nama lengkap"
          hint="3 sampai 50 karakter."
          type="text"
          placeholder="Budi Santoso"
          autoComplete="off"
          minLength={3}
          maxLength={50}
          required
        />
        <DemoInput label="Nonaktif" type="text" initialValue="Tidak bisa diubah" disabled />
      </DocExample>

      <DocExample
        title="2. Email"
        description={
          <>
            Browser memeriksa format email, dan keyboard HP menampilkan tombol <code>@</code>. Alamat tanpa domain
            lengkap seperti <code>budi@kantor</code> tetap dianggap valid, jadi validasi di backend tetap perlu.
          </>
        }
        code={`import { Mail } from "lucide-react";

<div className="relative">
  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
    <Mail className="h-4 w-4" />
  </span>
  <input
    type="email"
    className={\`\${inputClass} pl-10\`}
    placeholder="budi@example.com"
    autoComplete="email"
  />
</div>`}
      >
        <DemoInput
          label="Email"
          type="email"
          icon={<Mail className="h-4 w-4" />}
          placeholder="budi@example.com"
          autoComplete="off"
        />
      </DocExample>

      <DocExample
        title="3. Link (URL)"
        description={
          <>
            HTML tidak punya <code>type="link"</code>; untuk link pakai <code>type="url"</code>. Alamat harus lengkap
            dengan protokolnya: <code>example.com</code> ditolak. Tambahkan <code>pattern</code> untuk membatasi ke
            https saja.
          </>
        }
        code={`import { Link as LinkIcon } from "lucide-react";

<div className="relative">
  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
    <LinkIcon className="h-4 w-4" />
  </span>
  <input
    type="url"
    className={\`\${inputClass} pl-10\`}
    placeholder="https://example.com"
    pattern="https://.*"
    title="Awali dengan https://"
  />
</div>`}
      >
        <DemoInput
          label="Website"
          hint="Awali dengan https://"
          type="url"
          icon={<LinkIcon className="h-4 w-4" />}
          placeholder="https://example.com"
          pattern="https://.*"
          title="Awali dengan https://"
          autoComplete="off"
        />
      </DocExample>

      <DocExample
        title="4. Number"
        description={
          <>
            <code>min</code> dan <code>max</code> hanya membatasi tombol panah dan validasi; user tetap bisa mengetik
            angka di luar batas. Nilainya string, jadi ambil angkanya dari <code>valueAsNumber</code> (<code>NaN</code>{" "}
            jika kosong).
          </>
        }
        code={`<input
  type="number"
  className={inputClass}
  min={1}
  max={100}
  step={1}
  inputMode="numeric"
  onChange={(event) => setQty(event.target.valueAsNumber)}
/>

// Tanpa tombol panah
const noSpinnerClass =
  "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

<input type="number" step="0.01" className={\`\${inputClass} \${noSpinnerClass}\`} />`}
      >
        <DemoInput
          label="Jumlah"
          hint="1 sampai 100."
          type="number"
          min={1}
          max={100}
          step={1}
          inputMode="numeric"
          initialValue="12"
        />
        <DemoInput
          label="Berat (kg), tanpa tombol panah"
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          initialValue="2.5"
          className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
      </DocExample>

      <DocExample
        title="5. Range dengan min dan max"
        description={
          <>
            Isi <code>min</code>, <code>max</code>, dan <code>step</code>, lalu tampilkan nilainya karena browser tidak
            menampilkannya. Warnanya cukup diatur dengan <code>accent-*</code>. Nilai awal tanpa <code>value</code> ada
            di tengah.
          </>
        }
        code={`const [volume, setVolume] = useState(50);

<label htmlFor="volume" className={labelClass}>Volume</label>
<output htmlFor="volume">{volume}</output>
<input
  id="volume"
  type="range"
  min={0}
  max={100}
  step={5}
  value={volume}
  onChange={(event) => setVolume(event.target.valueAsNumber)}
  className="${rangeClass}"
/>`}
      >
        <RangeDemo />
      </DocExample>

      <DocExample
        title="6. Range minimum dan maksimum"
        description={
          <>
            HTML tidak punya range dengan dua tombol, jadi dua input ditumpuk di atas satu garis. Tiap input dibatasi
            oleh nilai pasangannya supaya minimum tidak melewati maksimum.
          </>
        }
        code={`const MIN = ${PRICE_MIN}, MAX = ${PRICE_MAX}, STEP = ${PRICE_STEP};
const [min, setMin] = useState(200);
const [max, setMax] = useState(700);
const toPercent = (value: number) => ((value - MIN) / (MAX - MIN)) * 100;

const dualRangeClass =
${(dualRangeClass.match(/.{1,95}(\s|$)/g) ?? []).map((line) => `  "${line}"`).join(" +\n")};

<div role="group" aria-label="Rentang harga" className="relative h-6">
  <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-gray-200 dark:bg-white/10" />
  <div
    className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-digital-blue-500"
    style={{ left: \`\${toPercent(min)}%\`, right: \`\${100 - toPercent(max)}%\` }}
  />
  <input
    type="range" aria-label="Harga minimum"
    min={MIN} max={MAX} step={STEP} value={min}
    onChange={(event) => setMin(Math.min(event.target.valueAsNumber, max - STEP))}
    // Di ujung kanan, tombol minimum harus di atas supaya tetap bisa digeser kembali
    className={\`\${dualRangeClass} \${min > MAX / 2 ? "z-10" : ""}\`}
  />
  <input
    type="range" aria-label="Harga maksimum"
    min={MIN} max={MAX} step={STEP} value={max}
    onChange={(event) => setMax(Math.max(event.target.valueAsNumber, min + STEP))}
    className={dualRangeClass}
  />
</div>`}
      >
        <DualRangeDemo />
      </DocExample>

      <DocExample
        title="7. Date"
        description={
          <>
            Nilainya selalu <code>YYYY-MM-DD</code>, walaupun tampilannya mengikuti bahasa browser. Format yang sama
            dipakai untuk <code>min</code> dan <code>max</code>. Class <code>dark:[color-scheme:dark]</code> membuat
            ikon dan kalendernya ikut gelap.
          </>
        }
        code={`import { format, parseISO } from "date-fns";

<input
  type="date"
  className={inputClass}
  min={format(new Date(), "yyyy-MM-dd")}   // mulai hari ini
  value={date}
  onChange={(event) => setDate(event.target.value)}
/>

// String ke Date: pakai parseISO, bukan new Date(). new Date("2026-01-17") dibaca
// sebagai UTC, sehingga tanggalnya bisa mundur sehari di zona waktu tertentu.
const selected = date ? parseISO(date) : null;`}
      >
        <DemoInput
          label="Tanggal mulai"
          hint="Mulai hari ini."
          type="date"
          min={format(now, "yyyy-MM-dd")}
          initialValue={format(now, "yyyy-MM-dd")}
        />
      </DocExample>

      <DocExample
        title="8. Datetime-local"
        description={
          <>
            Tanggal dan jam dalam satu input. Nilainya tidak membawa zona waktu, jadi ubah ke ISO (UTC) sebelum dikirim
            ke API.
          </>
        }
        code={`import { format } from "date-fns";

<input
  type="datetime-local"
  className={inputClass}
  value={schedule}
  onChange={(event) => setSchedule(event.target.value)}
/>

// Ke API: "2026-01-17T09:30" menjadi "2026-01-17T02:30:00.000Z" (untuk user di WIB)
const publishedAt = new Date(schedule).toISOString();

// Dari API ke input
const schedule = format(new Date(post.publishedAt), "yyyy-MM-dd'T'HH:mm");`}
      >
        <DemoInput label="Jadwal terbit" type="datetime-local" initialValue={format(now, "yyyy-MM-dd'T'HH:mm")} />
      </DocExample>

      <DocExample
        title="9. Month"
        description={
          <>
            Untuk periode bulanan, mis. laporan atau gaji. Browser yang belum mendukungnya, mis. Firefox desktop dan
            Safari di Mac, menampilkan kotak teks biasa. Karena itu isi juga <code>placeholder</code> dan{" "}
            <code>pattern</code>.
          </>
        }
        code={`<input
  type="month"
  className={inputClass}
  min="2025-01"
  max="2027-12"
  placeholder="YYYY-MM"
  pattern="[0-9]{4}-(0[1-9]|1[0-2])"
/>

const [year, month] = value.split("-").map(Number);   // [2026, 1]`}
      >
        <DemoInput
          label="Periode"
          hint="Januari 2025 sampai Desember 2027."
          type="month"
          min="2025-01"
          max="2027-12"
          placeholder="YYYY-MM"
          pattern="[0-9]{4}-(0[1-9]|1[0-2])"
          initialValue="2026-01"
        />
      </DocExample>

      <DocExample
        title="10. Time"
        description={
          <>
            Nilainya selalu 24 jam, walaupun browser bisa menampilkan AM/PM. <code>step</code> dihitung dalam detik:{" "}
            <code>900</code> berarti kelipatan 15 menit. Jam di luar <code>min</code> dan <code>max</code> masih bisa
            diketik, tetapi ditandai tidak valid.
          </>
        }
        code={`<input
  type="time"
  className={inputClass}
  min="08:00"
  max="17:00"
  step={900}
/>`}
      >
        <DemoInput
          label="Jam rapat"
          hint="08.00 sampai 17.00, kelipatan 15 menit."
          type="time"
          min="08:00"
          max="17:00"
          step={900}
          initialValue="09:30"
        />
      </DocExample>

      <DocExample
        title="11. Week"
        description={
          <>
            Nomor minggu menurut ISO: minggu dimulai hari Senin, dan minggu ke-1 adalah minggu yang memuat Kamis pertama
            di tahun itu. Dukungan browsernya sama terbatasnya dengan <code>month</code>.
          </>
        }
        code={`import { endOfISOWeek, parse } from "date-fns";

<input
  type="week"
  className={inputClass}
  placeholder="YYYY-Www"
  pattern="[0-9]{4}-W(0[1-9]|[1-4][0-9]|5[0-3])"
/>

// "2026-W03" ke rentang tanggal
const start = parse(value, "RRRR-'W'II", new Date());   // Senin, 12 Januari 2026
const end = endOfISOWeek(start);                        // Minggu, 18 Januari 2026`}
      >
        <DemoInput
          label="Minggu kerja"
          type="week"
          placeholder="YYYY-Www"
          pattern="[0-9]{4}-W(0[1-9]|[1-4][0-9]|5[0-3])"
          initialValue="2026-W03"
        />
      </DocExample>

      <DocExample
        title="12. Validasi dan submit"
        description={
          <>
            Atribut seperti <code>required</code>, <code>min</code>, dan <code>type</code> sudah cukup untuk validasi
            sederhana. <code>:user-invalid</code> menandai input setelah diisi, dan <code>peer</code> menampilkan pesan
            di bawahnya. Untuk form yang lebih rumit, pakai React Hook Form dan zod seperti di halaman Validation.
          </>
        }
        code={`<form
  onSubmit={(event) => {
    event.preventDefault();
    // Hanya terpanggil jika semua input valid. Semua nilainya string.
    const data = Object.fromEntries(new FormData(event.currentTarget));
  }}
>
  <label htmlFor="email" className={labelClass}>Email</label>
  <input id="email" name="email" type="email" required className={\`peer \${inputClass}\`} />
  <p className="mt-1.5 hidden text-xs text-red-600 peer-[:user-invalid]:block dark:text-red-400">
    Isi dengan alamat email yang valid.
  </p>

  <button type="submit">Kirim</button>
</form>`}
      >
        <FormDemo />
      </DocExample>

      <DocExample
        title="13. Ringkasan"
        description="Nilai dari event.target.value selalu string, dan string kosong jika belum diisi atau belum lengkap."
        code={`// Komponen siap pakai di proyek ini, jika butuh tampilan yang sama di semua browser
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import AppDatePicker from "@/components/shared/organisms/AppDatePicker";   // tanggal, bulan, rentang
import BaseTimePicker from "@/components/shared/atoms/BaseTimePicker";
import BaseSlider from "@/components/shared/atoms/BaseSlider";
import BaseRupiahInput from "@/components/shared/atoms/BaseRupiahInput";`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="pb-2 text-left font-medium">Tipe input</caption>
            <thead>
              <tr className="border-b text-gray-500 dark:text-gray-400">
                <th className="py-2 pr-4 font-medium">type</th>
                <th className="py-2 pr-4 font-medium">Contoh value</th>
                <th className="py-2 pr-4 font-medium">Atribut</th>
                <th className="py-2 font-medium">Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {TYPE_ROWS.map(({ type, value, attributes, note }) => (
                <tr key={type} className="border-b align-top">
                  <td className="whitespace-nowrap py-2 pr-4">
                    <code>{type}</code>
                  </td>
                  <td className="whitespace-nowrap py-2 pr-4">
                    <code className="text-xs">{value}</code>
                  </td>
                  <td className="py-2 pr-4">
                    <code className="text-xs">{attributes}</code>
                  </td>
                  <td className="min-w-48 py-2 text-gray-600 dark:text-gray-400">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DocExample>
    </Stack>
  );
};

export default DocFormHtml5Input;
