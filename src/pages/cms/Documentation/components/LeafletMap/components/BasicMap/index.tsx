import { useState } from "react";
import { Button, Stack } from "@chakra-ui/react";

import AppLeafletMap from "@/components/shared/organisms/AppLeafletMap";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import type { MapPosition } from "@/utils/leaflet.utils";
import { DocNotes } from "../../Shared/DocNotes";
import { MAP_ROWS } from "../../Shared/propsRows";

const COMPONENTS = [
  { level: "Atom", name: "BaseLeafletTileLayer", note: "Gambar dasar peta." },
  { level: "Atom", name: "BaseLeafletMarker", note: "Satu titik, dengan ikon, popup, dan bisa digeser." },
  { level: "Atom", name: "BaseLeafletCircle", note: "Lingkaran dengan radius dalam meter." },
  { level: "Atom", name: "BaseLeafletPolygon", note: "Area bersudut banyak." },
  { level: "Molecule", name: "UIMapControls", note: "Tombol zoom dan reset, dipakai bersama AppIndonesiaMap." },
  { level: "Molecule", name: "UILeafletGeoJson", note: "Titik, garis, dan area dari data GeoJSON." },
  { level: "Molecule", name: "UILeafletUserLocation", note: "Tombol lokasi user dengan lingkaran akurasi." },
  { level: "Molecule", name: "UILeafletLayerControl", note: "Pilihan peta dasar dan isi peta." },
  { level: "Organism", name: "AppLeafletMap", note: "Wadah peta. Semua komponen di atas dipasang di dalamnya." },
];

const CITIES: { name: string; center: MapPosition }[] = [
  { name: "Jakarta", center: [-6.2, 106.8167] },
  { name: "Bandung", center: [-6.9175, 107.6191] },
  { name: "Surabaya", center: [-7.2575, 112.7521] },
];

const CityDemo = () => {
  const [city, setCity] = useState(CITIES[0]!);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {CITIES.map((item) => (
          <Button
            key={item.name}
            size="sm"
            colorPalette="primary"
            variant={item.name === city.name ? "solid" : "outline"}
            aria-pressed={item.name === city.name}
            onClick={() => setCity(item)}
          >
            {item.name}
          </Button>
        ))}
      </div>
      <AppLeafletMap label={`Peta ${city.name}`} center={city.center} zoom={12} height="20rem" />
    </>
  );
};

const ClickDemo = () => {
  const [clicked, setClicked] = useState<MapPosition>();

  return (
    <>
      <AppLeafletMap label="Peta untuk memilih koordinat" height="20rem" hasScrollZoom onClick={setClicked} />
      <p role="status" className="text-sm text-gray-700 dark:text-gray-300">
        {clicked ? `Koordinat: ${clicked.map((value) => value.toFixed(5)).join(", ")}` : "Klik di mana saja pada peta."}
      </p>
    </>
  );
};

const DocBasicMap = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          <code>AppLeafletMap</code> menampilkan peta OpenStreetMap yang bisa digeser dan diperbesar. Cukup isi{" "}
          <code>label</code>, dan peta tampil di Jakarta. Warnanya ikut mode gelap.
        </>
      }
      code={`import AppLeafletMap from "@/components/shared/organisms/AppLeafletMap";

<AppLeafletMap label="Peta Jakarta" />`}
    >
      <AppLeafletMap label="Peta Jakarta" />
    </DocExample>

    <DocExample
      title="2. Titik tengah dan zoom"
      description={
        <>
          Atur dengan <code>center</code> dan <code>zoom</code>. Peta langsung berpindah saat nilainya berubah. Urutan
          koordinatnya latitude lalu longitude, sama seperti di Google Maps.
        </>
      }
      code={`const [city, setCity] = useState(CITIES[0]);

<AppLeafletMap
  label={\`Peta \${city.name}\`}
  center={city.center} // mis. [-6.9175, 107.6191]
  zoom={12}
  height="20rem"
/>`}
    >
      <CityDemo />
    </DocExample>

    <DocExample
      title="3. Klik dan zoom dengan roda mouse"
      description={
        <>
          <code>onClick</code> memberi koordinat yang diklik. <code>hasScrollZoom</code> mengaktifkan zoom dengan roda
          mouse, cocok untuk peta satu layar penuh. Di halaman yang panjang, biarkan mati.
        </>
      }
      code={`const [clicked, setClicked] = useState<MapPosition>();

<AppLeafletMap label="Peta untuk memilih koordinat" hasScrollZoom onClick={setClicked} />
<p role="status">{clicked?.join(", ")}</p>`}
    >
      <ClickDemo />
    </DocExample>

    <DocExample
      title="4. Susunan komponen"
      description="Komponen Leaflet mengikuti atomic design. Atom dan molecule hanya bisa dipakai di dalam AppLeafletMap."
      code={`src/
├─ components/shared/
│  ├─ atoms/       BaseLeafletTileLayer, BaseLeafletMarker, BaseLeafletCircle, BaseLeafletPolygon
│  ├─ molecules/   UIMapControls, UILeafletGeoJson, UILeafletUserLocation, UILeafletLayerControl
│  └─ organisms/   AppLeafletMap
├─ config/mapTiles.ts              Sumber gambar peta
├─ hooks/shared/useLeaflet.ts      useLeafletMap, useLeafletLayer, useLeafletPopup
└─ utils/leaflet.utils.ts          Tipe koordinat dan getGeoJsonBounds`}
      language="text"
      fileName="Struktur"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="pb-2 text-left font-medium">Komponen Leaflet</caption>
          <thead>
            <tr className="border-b text-gray-500 dark:text-gray-400">
              <th className="py-2 pr-4 font-medium">Tingkat</th>
              <th className="py-2 pr-4 font-medium">Komponen</th>
              <th className="py-2 font-medium">Kegunaan</th>
            </tr>
          </thead>
          <tbody>
            {COMPONENTS.map(({ level, name, note }) => (
              <tr key={name} className="border-b align-top">
                <td className="py-2 pr-4">{level}</td>
                <td className="py-2 pr-4">
                  <code>{name}</code>
                </td>
                <td className="min-w-48 py-2 text-gray-600 dark:text-gray-400">{note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DocExample>

    <DocExample
      title="5. Props dan panduan"
      description="Ringkasan props AppLeafletMap dan cara mengganti sumber gambar peta."
      code={`// src/config/mapTiles.ts
export const MAP_TILES = {
  street: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
    hasDarkMode: true, // false untuk citra satelit
  },
};`}
    >
      <DocPropsTable caption="Props AppLeafletMap" rows={MAP_ROWS} />
      <DocNotes>
        <li>
          Server OpenStreetMap cocok untuk development dan pemakaian ringan. Untuk production dengan banyak pengunjung,
          ganti <code>url</code> dengan penyedia berbayar atau server sendiri.
        </li>
        <li>Keterangan sumber (attribution) di pojok peta wajib tetap tampil, sesuai lisensi datanya.</li>
        <li>Dengan keyboard: Tab ke peta, tombol panah untuk menggeser, serta + dan - untuk zoom.</li>
        <li>
          Untuk fitur Leaflet yang belum ada komponennya, panggil <code>useLeafletMap()</code> di dalam{" "}
          <code>AppLeafletMap</code> untuk mendapat objek petanya.
        </li>
      </DocNotes>
    </DocExample>
  </Stack>
);

export default DocBasicMap;
