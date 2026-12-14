import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";
import { format } from "date-fns";

import AppCalendar, { type AppCalendarEvent } from "@/components/shared/organisms/AppCalendar";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const EVENTS: AppCalendarEvent[] = [
  { id: "1", date: new Date(2026, 11, 14), title: "Rapat tim", color: "#3b82f6" },
  { id: "2", date: new Date(2026, 11, 14), title: "Review desain", color: "#8b5cf6" },
  { id: "3", date: new Date(2026, 11, 14), title: "Demo klien", color: "#10b981" },
  { id: "4", date: new Date(2026, 11, 20), title: "Deadline laporan", color: "#ef4444" },
];

const DocPanelCalendar = () => {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 11));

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
          <Text fontSize="sm" color="gray.500">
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
        title="5. Props"
        description="Ringkasan props AppCalendar."
        code={`interface AppCalendarProps {
  value?: Date | null;           // terkontrol
  defaultValue?: Date | null;    // tidak terkontrol
  onChange?: (date: Date) => void;
  events?: { id: string; date: Date; title: string; color?: string }[];
  weekStartsOn?: 0 | 1;          // default 1 (Senin)
  maxEventsPerDay?: number;      // default 2
  className?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
          <li><code>onChange</code> menerima tanggal yang dipilih sebagai <code>Date</code>.</li>
          <li>Event dicocokkan per hari, jadi jam pada <code>date</code> tidak memengaruhi tampilan.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelCalendar;
