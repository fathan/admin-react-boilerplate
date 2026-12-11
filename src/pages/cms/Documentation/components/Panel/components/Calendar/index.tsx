import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";
import { format } from "date-fns";

import AppCalendar, { type AppCalendarEvent } from "@/components/shared/organisms/AppCalendar";

const events: AppCalendarEvent[] = [
  { id: "1", date: new Date(2026, 11, 14), title: "Rapat tim", color: "#3b82f6" },
  { id: "2", date: new Date(2026, 11, 14), title: "Review desain", color: "#8b5cf6" },
  { id: "3", date: new Date(2026, 11, 14), title: "Demo klien", color: "#10b981" },
  { id: "4", date: new Date(2026, 11, 20), title: "Deadline laporan", color: "#ef4444" },
];

const usageSnippet = `import AppCalendar from "@/components/shared/organisms/AppCalendar";

const [date, setDate] = useState<Date | null>(new Date());

<AppCalendar
  value={date}
  onChange={setDate}
  events={[{ id: "1", date: new Date(2026, 11, 14), title: "Rapat tim", color: "#3b82f6" }]}
  weekStartsOn={1}
/>`;

const DocPanelCalendar = () => {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 11));

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Kalender dengan event</Card.Title>
        </Card.Header>
        <Card.Body>
          <AppCalendar value={date} onChange={setDate} events={events} />
          <p className="mt-3 text-sm text-gray-500">
            Tanggal terpilih: {date ? format(date, "PPP") : "-"}
          </p>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>value</code> / <code>defaultValue</code> dan <code>onChange(date)</code> untuk tanggal terpilih.</li>
            <li><code>events</code>: {"{ id, date, title, color? }"}; hari dengan banyak event dipotong dengan "+N lainnya".</li>
            <li><code>weekStartsOn</code> (0 = Minggu, 1 = Senin, default 1), <code>maxEventsPerDay</code> (default 2).</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocPanelCalendar;
