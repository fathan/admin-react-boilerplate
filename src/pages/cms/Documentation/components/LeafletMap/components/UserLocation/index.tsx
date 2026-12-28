import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import UILeafletUserLocation, { type UserLocation } from "@/components/shared/molecules/UILeafletUserLocation";
import AppLeafletMap from "@/components/shared/organisms/AppLeafletMap";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { DocNotes } from "../../Shared/DocNotes";

const ROWS: DocPropsRow[] = [
  { name: "onLocate", type: "({ position, accuracy }) => void", note: "Dipanggil setelah lokasi ditemukan. Akurasi dalam meter." },
  { name: "zoom", type: "number", defaultValue: "16", note: "Zoom saat peta berpindah ke lokasi user." },
];

const ERRORS = [
  { cause: "Izin ditolak, atau situs bukan HTTPS", message: "Izin lokasi ditolak. Aktifkan lewat pengaturan browser." },
  { cause: "Lokasi perangkat mati", message: "Lokasi tidak ditemukan. Pastikan layanan lokasi perangkat aktif." },
  { cause: "Lebih dari 10 detik", message: "Pencarian lokasi terlalu lama. Coba lagi." },
  { cause: "Browser tidak punya fitur lokasi", message: "Browser ini tidak mendukung lokasi." },
];

const LocateDemo = () => {
  const [location, setLocation] = useState<UserLocation>();

  return (
    <>
      <AppLeafletMap label="Lokasi Anda" height="20rem">
        <UILeafletUserLocation onLocate={setLocation} />
      </AppLeafletMap>
      <p role="status" className="text-sm text-gray-700 dark:text-gray-300">
        {location
          ? `Ditemukan, akurasi sekitar ${Math.round(location.accuracy)} meter.`
          : "Klik tombol di kiri bawah peta."}
      </p>
    </>
  );
};

const DocUserLocation = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Lokasi user"
      description={
        <>
          <code>UILeafletUserLocation</code> menambahkan tombol di kiri bawah peta. Setelah diklik, browser meminta izin,
          lalu peta berpindah ke lokasi user. Lingkaran di sekelilingnya menunjukkan perkiraan akurasi. Demo ini tidak
          mengirim lokasi Anda ke server kami.
        </>
      }
      code={`import UILeafletUserLocation from "@/components/shared/molecules/UILeafletUserLocation";
import AppLeafletMap from "@/components/shared/organisms/AppLeafletMap";

<AppLeafletMap label="Lokasi Anda">
  <UILeafletUserLocation
    onLocate={({ position, accuracy }) => console.info(position, accuracy)}
  />
</AppLeafletMap>`}
    >
      <LocateDemo />
    </DocExample>

    <DocExample
      title="2. Saat lokasi gagal didapat"
      description="Pesannya tampil di samping tombol dan dibacakan pembaca layar. User bisa langsung mencoba lagi."
      code={`navigator.geolocation.getCurrentPosition(onSuccess, onError, {
  enableHighAccuracy: true,
  timeout: 10_000,
});`}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="pb-2 text-left font-medium">Pesan kesalahan</caption>
          <thead>
            <tr className="border-b text-gray-500 dark:text-gray-400">
              <th className="py-2 pr-4 font-medium">Penyebab</th>
              <th className="py-2 font-medium">Pesan</th>
            </tr>
          </thead>
          <tbody>
            {ERRORS.map(({ cause, message }) => (
              <tr key={cause} className="border-b align-top">
                <td className="py-2 pr-4">{cause}</td>
                <td className="py-2 text-gray-600 dark:text-gray-400">{message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DocExample>

    <DocExample
      title="3. Props dan panduan"
      description="Ringkasan props UILeafletUserLocation."
      code={`# Jika server mengirim header Permissions-Policy, lokasi harus diizinkan
add_header Permissions-Policy "geolocation=(self)";`}
      language="nginx"
      fileName="nginx.conf"
    >
      <DocPropsTable caption="Props UILeafletUserLocation" rows={ROWS} />
      <DocNotes>
        <li>Browser hanya mengizinkan lokasi di HTTPS dan localhost.</li>
        <li>Izin baru diminta setelah tombol diklik, supaya user tahu alasannya.</li>
        <li>Di laptop tanpa GPS, akurasinya bisa meleset ratusan meter atau lebih.</li>
        <li>Lokasi adalah data pribadi. Minta persetujuan sebelum menyimpannya ke server.</li>
      </DocNotes>
    </DocExample>
  </Stack>
);

export default DocUserLocation;
