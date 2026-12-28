import { useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";
import { useForm } from "react-hook-form";

import AppDatePicker, { type AppDateValue } from "@/components/shared/organisms/AppDatePicker";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

/* ================= HELPERS ================= */

const formatDate = (date: Date) =>
  date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });

/** Ringkasan nilai untuk ditampilkan di bawah contoh */
const summarize = (value: AppDateValue) => {
  if (value === null) return "kosong";
  if (Array.isArray(value)) return value.length ? value.map(formatDate).join(", ") : "kosong";
  return formatDate(value);
};

const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

const today = new Date();
const DEMO_PRESETS = [
  { label: "Hari ini", value: [today] },
  {
    label: "7 hari terakhir",
    value: [new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6), today],
  },
];

/* ================= PAGE ================= */

type ValidationForm = { tanggalLahir: AppDateValue };

const DocFormDatePicker = () => {
  const [single, setSingle] = useState<AppDateValue>(null);
  const [range, setRange] = useState<AppDateValue>([]);
  const [multiple, setMultiple] = useState<AppDateValue>([]);
  const [bounded, setBounded] = useState<AppDateValue>(null);
  const [preset, setPreset] = useState<AppDateValue>(null);
  const [periodeBulan, setPeriodeBulan] = useState<AppDateValue>(null);

  const { control, handleSubmit, formState, reset } = useForm<ValidationForm>({
    defaultValues: { tanggalLahir: null },
  });
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <Stack gap={6}>
      {/* ───── Ringkasan ───── */}
      <DocExample
        title="DatePicker"
        description={
          <>
            <code>AppDatePicker</code> dibangun di atas DatePicker Chakra. Nilai yang dikembalikan berupa{" "}
            <code>Date</code>, atau <code>Date[]</code> untuk mode multiple dan range.
          </>
        }
        code={`import AppDatePicker from "@/components/shared/organisms/AppDatePicker";

const [tanggal, setTanggal] = useState<AppDateValue>(null);

<AppDatePicker label="Tanggal" value={tanggal} onChange={setTanggal} />`}
      >
        <Text fontSize="sm" color="fg.muted">
          Lihat contoh di bawah untuk setiap mode dan fitur.
        </Text>
      </DocExample>

      {/* ───── 1. Single ───── */}
      <DocExample
        title="1. Single"
        description="Pilih satu tanggal. Kalender menutup setelah tanggal dipilih."
        code={`const [tanggal, setTanggal] = useState<AppDateValue>(null);

<AppDatePicker
  label="Tanggal"
  placeholder="Pilih tanggal"
  value={tanggal}
  onChange={setTanggal}
  helperText="Klik ikon kalender atau ketik langsung"
/>`}
      >
        <AppDatePicker
          label="Tanggal"
          placeholder="Pilih tanggal"
          value={single}
          onChange={setSingle}
          helperText="Klik ikon kalender untuk membuka"
        />
        <Text fontSize="sm" color="fg.muted">
          Nilai: <code>{summarize(single)}</code>
        </Text>
      </DocExample>

      {/* ───── 2. Range ───── */}
      <DocExample
        title="2. Range"
        description="Pilih rentang dua tanggal. Hasilnya array berisi tanggal awal dan akhir."
        code={`const [rentang, setRentang] = useState<AppDateValue>([]);

<AppDatePicker
  label="Periode"
  selectionMode="range"
  value={rentang}
  onChange={setRentang}
/>`}
      >
        <AppDatePicker
          label="Periode"
          selectionMode="range"
          value={range}
          onChange={setRange}
        />
        <Text fontSize="sm" color="fg.muted">
          Nilai: <code>{summarize(range)}</code>
        </Text>
      </DocExample>

      {/* ───── 3. Multiple ───── */}
      <DocExample
        title="3. Multiple dengan batas"
        description="Pilih beberapa tanggal, dibatasi maksimal 3 tanggal."
        code={`<AppDatePicker
  label="Tanggal libur"
  selectionMode="multiple"
  maxSelectedDates={3}
  value={libur}
  onChange={setLibur}
/>`}
      >
        <AppDatePicker
          label="Tanggal libur"
          selectionMode="multiple"
          maxSelectedDates={3}
          value={multiple}
          onChange={setMultiple}
        />
        <Text fontSize="sm" color="fg.muted">
          Nilai: <code>{summarize(multiple)}</code>
        </Text>
      </DocExample>

      {/* ───── 4. Min, max, dan tanggal tidak tersedia ───── */}
      <DocExample
        title="4. Min, max, dan tanggal tidak tersedia"
        description="Tanggal di luar rentang min/max dinonaktifkan. Akhir pekan ditandai tidak tersedia lewat isDateUnavailable."
        code={`<AppDatePicker
  label="Jadwal"
  min={new Date()}
  max={new Date(2027, 11, 31)}
  isDateUnavailable={(date) => date.getDay() === 0 || date.getDay() === 6}
  value={jadwal}
  onChange={setJadwal}
/>`}
      >
        <AppDatePicker
          label="Jadwal (hari kerja, mulai hari ini)"
          min={today}
          max={new Date(2027, 11, 31)}
          isDateUnavailable={isWeekend}
          value={bounded}
          onChange={setBounded}
        />
        <Text fontSize="sm" color="fg.muted">
          Nilai: <code>{summarize(bounded)}</code>
        </Text>
      </DocExample>

      {/* ───── 5. Preset dan dropdown bulan/tahun ───── */}
      <DocExample
        title="5. Preset dan dropdown bulan/tahun"
        description="Preset memilih rentang tanggal dengan satu klik. monthYearSelect menampilkan dropdown bulan dan tahun."
        code={`<AppDatePicker
  label="Periode laporan"
  selectionMode="range"
  monthYearSelect
  presets={[
    { label: "Hari ini", value: [today] },
    { label: "7 hari terakhir", value: [sevenDaysAgo, today] },
  ]}
  value={periode}
  onChange={setPeriode}
/>`}
      >
        <AppDatePicker
          label="Periode laporan"
          selectionMode="range"
          monthYearSelect
          presets={DEMO_PRESETS}
          value={preset}
          onChange={setPreset}
        />
        <Text fontSize="sm" color="fg.muted">
          Nilai: <code>{summarize(preset)}</code>
        </Text>
      </DocExample>

      {/* ───── 6. React Hook Form ───── */}
      <DocExample
        title="6. Dengan React Hook Form"
        description="Pakai prop control dan name. Validasi dijalankan oleh react-hook-form, pesan error ditampilkan lewat prop error."
        code={`const { control, handleSubmit, formState } = useForm<{ tanggalLahir: AppDateValue }>({
  defaultValues: { tanggalLahir: null },
});

<AppDatePicker
  name="tanggalLahir"
  control={control}
  label="Tanggal lahir"
  error={formState.errors.tanggalLahir?.message}
  max={new Date()}
/>

// rules: { required: "Tanggal lahir wajib diisi" } pada Controller
<Button onClick={handleSubmit(onSubmit)}>Simpan</Button>`}
      >
        <form
          onSubmit={handleSubmit((data) => setSubmitted(summarize(data.tanggalLahir)))}
        >
          <Stack gap={3}>
            <AppDatePicker
              name="tanggalLahir"
              control={control}
              label="Tanggal lahir"
              max={today}
              error={formState.errors.tanggalLahir?.message}
            />
            <Stack direction="row" gap={2}>
              <Button type="submit" size="sm" colorPalette="primary">
                Simpan
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  reset({ tanggalLahir: null });
                  setSubmitted(null);
                }}
              >
                Reset
              </Button>
            </Stack>
            {submitted !== null && (
              <Text fontSize="sm" color="fg.muted">
                Tersimpan: <code>{submitted}</code>
              </Text>
            )}
          </Stack>
        </form>
      </DocExample>

      {/* ───── 7. Disabled, read only, dan error ───── */}
      <DocExample
        title="7. Disabled, read only, dan error"
        description="Field nonaktif tidak bisa dibuka. Read only hanya menampilkan nilai. Error ditandai merah."
        code={`<AppDatePicker label="Disabled" isDisabled value={new Date()} />
<AppDatePicker label="Read only" isReadOnly value={new Date()} />
<AppDatePicker label="Error" error="Tanggal wajib diisi" />`}
      >
        <AppDatePicker label="Disabled" isDisabled defaultValue={new Date()} />
        <AppDatePicker label="Read only" isReadOnly defaultValue={new Date()} />
        <AppDatePicker label="Error" error="Tanggal wajib diisi" />
      </DocExample>

      {/* ───── 8. Bulan dan tahun saja ───── */}
      <DocExample
        title="8. Pilihan bulan dan tahun"
        description="pickerType='monthYear' hanya memilih bulan dan tahun, tanpa tanggal. Nilai yang dikembalikan berupa tanggal 1 pada bulan tersebut."
        code={`const [periode, setPeriode] = useState<AppDateValue>(null);

<AppDatePicker
  label="Periode gaji"
  pickerType="monthYear"
  value={periode}
  onChange={setPeriode}
/>`}
      >
        <AppDatePicker
          label="Periode gaji"
          pickerType="monthYear"
          value={periodeBulan}
          onChange={setPeriodeBulan}
        />
        <Text fontSize="sm" color="fg.muted">
          Nilai: <code>{summarize(periodeBulan)}</code>
        </Text>
      </DocExample>
    </Stack>
  );
};

export default DocFormDatePicker;
