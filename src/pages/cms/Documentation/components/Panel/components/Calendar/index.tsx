import { useState } from "react";
import { Button, Input, Stack, Text } from "@chakra-ui/react";
import { format, parseISO } from "date-fns";
import { id } from "date-fns/locale";

import BaseChip from "@/components/shared/atoms/BaseChip";
import UIFormField from "@/components/shared/molecules/UIFormField";
import AppCalendar, { type AppCalendarEvent, type AppCalendarHoliday } from "@/components/shared/organisms/AppCalendar";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const EVENTS: AppCalendarEvent[] = [
  { id: "1", date: new Date(2026, 11, 14), title: "Rapat tim", color: "#3b82f6" },
  { id: "2", date: new Date(2026, 11, 14), title: "Review desain", color: "#8b5cf6" },
  { id: "3", date: new Date(2026, 11, 14), title: "Demo klien", color: "#10b981" },
  { id: "4", date: new Date(2026, 11, 20), title: "Deadline laporan", color: "#ef4444" },
];

const HOLIDAYS: AppCalendarHoliday[] = [
  { date: new Date(2026, 11, 25), name: "Hari Raya Natal", isYearly: true },
  { date: new Date(2027, 0, 1), name: "Tahun Baru", isYearly: true },
  { date: new Date(2026, 11, 24), name: "Cuti bersama Natal" },
  { date: new Date(2026, 11, 30), endDate: new Date(2026, 11, 31), name: "Libur perusahaan", color: "#a855f7" },
];

const PROPS_ROWS: DocPropsRow[] = [
  { name: "value", type: "Date | null", note: "Tanggal terpilih, terkontrol." },
  { name: "defaultValue", type: "Date | null", defaultValue: "null", note: "Tanggal terpilih di awal." },
  { name: "onChange", type: "(date: Date) => void", note: "Dipanggil saat tanggal dipilih." },
  { name: "events", type: "AppCalendarEvent[]", defaultValue: "[]", note: "Penanda kegiatan per tanggal." },
  { name: "maxEventsPerDay", type: "number", defaultValue: "2", note: "Jumlah event yang tampil sebelum disingkat." },
  { name: "holidays", type: "AppCalendarHoliday[]", defaultValue: "[]", note: "Libur nasional, cuti bersama, atau libur perusahaan." },
  { name: "weekendDays", type: "number[]", defaultValue: "[]", note: "Hari libur mingguan: 0 = Minggu sampai 6 = Sabtu." },
  { name: "disableHolidays", type: "boolean", defaultValue: "false", note: "Tanggal holidays dan weekendDays tidak bisa dipilih." },
  { name: "showHolidayList", type: "boolean", defaultValue: "true", note: "Tampilkan daftar libur bulan ini di bawah kalender." },
  { name: "weekStartsOn", type: "0 | 1", defaultValue: "1 (Senin)", note: "Hari pertama dalam seminggu." },
  { name: "locale", type: "Locale (date-fns)", defaultValue: "Inggris", note: "Bahasa nama bulan dan hari." },
  { name: "className", type: "string", note: "Class tambahan." },
];

const HOLIDAY_ROWS: DocPropsRow[] = [
  { name: "date", type: "Date", defaultValue: "wajib diisi", note: "Tanggal libur, atau hari pertama jika endDate diisi." },
  { name: "name", type: "string", defaultValue: "wajib diisi", note: "Nama libur." },
  { name: "endDate", type: "Date", note: "Hari terakhir untuk libur beberapa hari." },
  { name: "isYearly", type: "boolean", defaultValue: "false", note: "Berulang setiap tahun di tanggal yang sama." },
  { name: "color", type: "string", defaultValue: "merah", note: "Warna teks libur." },
];

const EVENT_ROWS: DocPropsRow[] = [
  { name: "id", type: "string", defaultValue: "wajib diisi", note: "Harus unik." },
  { name: "date", type: "Date", defaultValue: "wajib diisi", note: "Tanggal event." },
  { name: "title", type: "string", defaultValue: "wajib diisi", note: "Judul event." },
  { name: "color", type: "string", defaultValue: "warna tema", note: "Warna penanda." },
];

const DocPanelCalendar = () => {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 11));
  const [customHolidays, setCustomHolidays] = useState<AppCalendarHoliday[]>([
    { date: new Date(2026, 11, 21), name: "Family gathering" },
  ]);
  const [holidayName, setHolidayName] = useState("");
  const [holidayDate, setHolidayDate] = useState("2026-12-28");

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar (terkontrol)"
        description={
          <>
            <code>AppCalendar</code> menampilkan satu bulan dan memilih satu tanggal. Nilai dikendalikan lewat{" "}
            <code>value</code> dan <code>onChange</code>.
          </>
        }
        code={`import AppCalendar from "@/components/shared/organisms/AppCalendar";

const [date, setDate] = useState<Date | null>(new Date());

<AppCalendar value={date} onChange={setDate} />`}
      >
        <Stack gap={2}>
          <AppCalendar value={date} onChange={setDate} />
          <Text fontSize="sm" color="fg.muted">
            Tanggal terpilih: {date ? format(date, "PPP") : "-"}
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Event"
        description={
          <>
            Isi <code>events</code> untuk menandai tanggal. Setiap event punya <code>id</code>, <code>date</code>,{" "}
            <code>title</code>, dan <code>color</code> opsional. Jika satu hari punya banyak event, sisanya disingkat
            menjadi "+N".
          </>
        }
        code={`<AppCalendar
  value={date}
  onChange={setDate}
  events={[
    { id: "1", date: new Date(2026, 11, 14), title: "Rapat tim", color: "#3b82f6" },
    { id: "2", date: new Date(2026, 11, 14), title: "Review desain", color: "#8b5cf6" },
    { id: "3", date: new Date(2026, 11, 14), title: "Demo klien", color: "#10b981" },
  ]}
/>`}
      >
        <AppCalendar value={date} onChange={setDate} events={EVENTS} />
      </DocExample>

      <DocExample
        title="3. Minggu dimulai dari"
        description={
          <>
            <code>weekStartsOn</code> bernilai <code>1</code> (Senin, default) atau <code>0</code> (Minggu).
          </>
        }
        code={`<AppCalendar weekStartsOn={0} />   // minggu dimulai hari Minggu`}
      >
        <AppCalendar defaultValue={new Date(2026, 11, 11)} weekStartsOn={0} />
      </DocExample>

      <DocExample
        title="4. Batas event per hari"
        description={
          <>
            <code>maxEventsPerDay</code> mengatur jumlah event yang tampil sebelum disingkat. Default-nya 2.
          </>
        }
        code={`<AppCalendar events={events} maxEventsPerDay={1} />`}
      >
        <AppCalendar defaultValue={new Date(2026, 11, 14)} events={EVENTS} maxEventsPerDay={1} />
      </DocExample>

      <DocExample
        title="5. Hari libur"
        description={
          <>
            Isi <code>holidays</code> dengan libur nasional, cuti bersama, atau libur perusahaan. Nama libur tampil di
            tanggalnya dan di daftar bawah kalender. <code>weekendDays</code> memerahkan hari libur mingguan, dan{" "}
            <code>locale</code> mengubah bahasa tanggal.
          </>
        }
        code={`import { id } from "date-fns/locale";

const HOLIDAYS: AppCalendarHoliday[] = [
  { date: new Date(2026, 11, 25), name: "Hari Raya Natal", isYearly: true },
  { date: new Date(2026, 11, 24), name: "Cuti bersama Natal" },
  { date: new Date(2026, 11, 30), endDate: new Date(2026, 11, 31), name: "Libur perusahaan", color: "#a855f7" },
];

<AppCalendar holidays={HOLIDAYS} weekendDays={[0]} locale={id} />`}
      >
        <AppCalendar defaultValue={new Date(2026, 11, 11)} holidays={HOLIDAYS} weekendDays={[0]} locale={id} />
      </DocExample>

      <DocExample
        title="6. Hari libur custom dari pengguna"
        description={
          <>
            Simpan daftar libur di state supaya pengguna bisa menambah dan menghapusnya. <code>disableHolidays</code>{" "}
            mencegah tanggal libur dipilih, mis. untuk pengajuan cuti.
          </>
        }
        code={`const [holidays, setHolidays] = useState<AppCalendarHoliday[]>([]);

const addHoliday = () =>
  setHolidays((current) => [...current, { name, date: parseISO(dateText) }]);

<AppCalendar holidays={holidays} weekendDays={[0, 6]} disableHolidays locale={id} />`}
      >
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setCustomHolidays((current) => [...current, { name: holidayName.trim(), date: parseISO(holidayDate) }]);
            setHolidayName("");
          }}
        >
          <UIFormField label="Nama libur" className="!mb-0 !w-56">
            <Input value={holidayName} required onChange={(event) => setHolidayName(event.target.value)} />
          </UIFormField>
          <UIFormField label="Tanggal" className="!mb-0 !w-44">
            <Input type="date" value={holidayDate} required onChange={(event) => setHolidayDate(event.target.value)} />
          </UIFormField>
          <Button type="submit" colorPalette="primary" disabled={!holidayName.trim() || !holidayDate}>
            Tambah libur
          </Button>
        </form>
        <div className="flex flex-wrap gap-2">
          {customHolidays.map((holiday) => (
            <BaseChip
              key={`${holiday.name}-${holiday.date.toISOString()}`}
              colorPalette="red"
              dismissLabel={`Hapus ${holiday.name}`}
              onDismiss={() => setCustomHolidays((current) => current.filter((item) => item !== holiday))}
            >
              {holiday.name} ({format(holiday.date, "d MMM", { locale: id })})
            </BaseChip>
          ))}
        </div>
        <AppCalendar
          defaultValue={new Date(2026, 11, 11)}
          holidays={customHolidays}
          weekendDays={[0, 6]}
          disableHolidays
          locale={id}
        />
      </DocExample>

      <DocExample
        title="7. Parameter"
        description="Semua props AppCalendar, dan isi satu event serta satu hari libur."
        code={`<AppCalendar value={date} onChange={setDate} events={events} holidays={holidays} showHolidayList={false} />`}
      >
        <DocPropsTable caption="Props AppCalendar" rows={PROPS_ROWS} />
        <DocPropsTable caption="AppCalendarHoliday" rows={HOLIDAY_ROWS} />
        <DocPropsTable caption="AppCalendarEvent" rows={EVENT_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Event dan hari libur dicocokkan per hari, jadi jam pada <code>date</code> tidak berpengaruh.</li>
          <li>
            <code>isYearly</code> hanya untuk libur bertanggal tetap. Idul Fitri, Nyepi, dan Imlek berubah setiap tahun,
            jadi isi tanggalnya per tahun.
          </li>
          <li>Daftar libur nasional tidak disertakan. Ambil dari keputusan pemerintah atau API Anda.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelCalendar;
