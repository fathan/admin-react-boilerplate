import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";

import AppAttendanceCard from "@/components/shared/organisms/AppAttendanceCard";

const usageSnippet = `import AppAttendanceCard from "@/components/shared/organisms/AppAttendanceCard";

<AppAttendanceCard
  checkInTime={today.checkIn}     // "HH:mm" atau null
  checkOutTime={today.checkOut}   // "HH:mm" atau null
  workStart="09:00"
  location="Kantor Pusat"
  loading={saving}
  onCheckIn={handleCheckIn}
  onCheckOut={handleCheckOut}
/>`;

const DocPanelAttendanceCard = () => {
  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const now = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  const simulateSave = (apply: () => void) => {
    setSaving(true);
    setTimeout(() => {
      apply();
      setSaving(false);
    }, 600);
  };

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Interaktif (klik Check In lalu Check Out)</Card.Title>
        </Card.Header>
        <Card.Body>
          <AppAttendanceCard
            checkInTime={checkIn}
            checkOutTime={checkOut}
            workStart="09:00"
            location="Kantor Pusat"
            loading={saving}
            onCheckIn={() => simulateSave(() => setCheckIn(now()))}
            onCheckOut={() => simulateSave(() => setCheckOut(now()))}
          />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Status tetap</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <AppAttendanceCard checkInTime="09:40" workStart="09:00" />
            <AppAttendanceCard checkInTime="08:30" checkOutTime="17:10" />
            <AppAttendanceCard onLeave />
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="overflow-x-auto rounded-lg bg-gray-100 p-4 text-sm"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>checkInTime</code> / <code>checkOutTime</code> format "HH:mm". Kosong berarti belum absen.</li>
            <li><code>workStart</code> (default "09:00") dipakai untuk menghitung keterlambatan dan ditandai badge oranye.</li>
            <li><code>onLeave</code> menonaktifkan tombol absen. <code>loading</code> menampilkan spinner pada tombol.</li>
            <li>Responsif: di layar kecil kartu, ringkasan, dan tombol tersusun vertikal. Di layar sedang ke atas, ringkasan berjajar tiga kolom.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocPanelAttendanceCard;
