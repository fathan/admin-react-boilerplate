import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import AppAttendanceCard from "@/components/shared/organisms/AppAttendanceCard";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const nowHHmm = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

const DocPanelAttendanceCard = () => {
  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  /** Simulasi request ke server sebelum status diperbarui */
  const simulateSave = (apply: () => void) => {
    setSaving(true);
    window.setTimeout(() => {
      apply();
      setSaving(false);
    }, 600);
  };

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Interaktif"
        description={
          <>
            Tekan <strong>Check In</strong> lalu <strong>Check Out</strong>. Status dan durasi kerja berubah mengikuti
            waktu yang dicatat. Tombol menampilkan loading selama request berjalan.
          </>
        }
        code={`import AppAttendanceCard from "@/components/shared/organisms/AppAttendanceCard";

<AppAttendanceCard
  checkInTime={today.checkIn}     // "HH:mm" atau null
  checkOutTime={today.checkOut}   // "HH:mm" atau null
  workStart="09:00"
  location="Kantor Pusat"
  loading={saving}
  onCheckIn={handleCheckIn}
  onCheckOut={handleCheckOut}
/>`}
      >
        <AppAttendanceCard
          checkInTime={checkIn}
          checkOutTime={checkOut}
          workStart="09:00"
          location="Kantor Pusat"
          loading={saving}
          onCheckIn={() => simulateSave(() => setCheckIn(nowHHmm()))}
          onCheckOut={() => simulateSave(() => setCheckOut(nowHHmm()))}
        />
      </DocExample>

      <DocExample
        title="2. Keterlambatan"
        description={
          <>
            Jika jam masuk lebih dari <code>workStart</code>, badge keterlambatan ditampilkan. Contoh di sebelah kiri
            terlambat, contoh di sebelah kanan tepat waktu.
          </>
        }
        code={`<AppAttendanceCard checkInTime="09:40" workStart="09:00" />
<AppAttendanceCard checkInTime="08:30" checkOutTime="17:10" />`}
      >
        <Stack gap={4}>
          <AppAttendanceCard checkInTime="09:40" workStart="09:00" />
          <AppAttendanceCard checkInTime="08:30" checkOutTime="17:10" />
        </Stack>
      </DocExample>

      <DocExample
        title="3. Status cuti"
        description={
          <>
            <code>onLeave</code> menandai hari ini sebagai cuti dan menonaktifkan tombol absen.
          </>
        }
        code={`<AppAttendanceCard onLeave />`}
      >
        <AppAttendanceCard onLeave />
      </DocExample>

      <DocExample
        title="4. Props"
        description="Ringkasan props AppAttendanceCard."
        code={`interface AppAttendanceCardProps {
  checkInTime?: string | null;   // "HH:mm", kosong = belum absen masuk
  checkOutTime?: string | null;  // "HH:mm"
  workStart?: string;            // default "09:00", dasar hitung terlambat
  onLeave?: boolean;             // menonaktifkan tombol absen
  date?: Date;                   // tanggal yang ditampilkan
  location?: string;
  loading?: boolean;             // spinner pada tombol
  onCheckIn?: () => void;
  onCheckOut?: () => void;
  className?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Status tampil sebagai: belum absen, sedang bekerja, selesai, atau cuti.</li>
          <li>Durasi kerja dihitung dari selisih <code>checkInTime</code> dan <code>checkOutTime</code>.</li>
          <li>Tampilan menyesuaikan lebar layar: ringkasan tersusun vertikal di layar kecil dan tiga kolom di layar lebih lebar.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelAttendanceCard;
