import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import UILeafletGeoJson from "@/components/shared/molecules/UILeafletGeoJson";
import UIMapLegend from "@/components/shared/molecules/UIMapLegend";
import AppLeafletMap from "@/components/shared/organisms/AppLeafletMap";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { getGeoJsonBounds } from "@/utils/leaflet.utils";
import { DELIVERY_ZONES, getZoneColor, getZoneName } from "../../Shared/demoData";
import { DocNotes } from "../../Shared/DocNotes";

const ROWS: DocPropsRow[] = [
  { name: "data", type: "FeatureCollection", note: "Data GeoJSON. Simpan di luar komponen atau di useMemo. Wajib." },
  { name: "getLabel", type: "(feature) => string", note: "Nama setiap feature untuk pembaca layar. Wajib." },
  { name: "getColor", type: "(feature) => string", defaultValue: "warna tema", note: "Warna setiap feature." },
  { name: "renderPopup", type: "(feature) => ReactNode", note: "Isi popup saat feature diklik." },
  { name: "onSelect", type: "(feature) => void", note: "Dipanggil saat feature diklik." },
];

const BOUNDS = getGeoJsonBounds(DELIVERY_ZONES);
const LEGEND = [
  { label: "Aktif", color: "#059669" },
  { label: "Padat", color: "#dc2626" },
];

const SelectDemo = () => {
  const [selected, setSelected] = useState("");

  return (
    <>
      <AppLeafletMap label="Pilih zona" bounds={BOUNDS} height="20rem">
        <UILeafletGeoJson
          data={DELIVERY_ZONES}
          getLabel={getZoneName}
          onSelect={(feature) => setSelected(getZoneName(feature))}
        />
      </AppLeafletMap>
      <p role="status" className="text-sm text-gray-700 dark:text-gray-300">
        {selected ? `Dipilih: ${selected}` : "Klik salah satu area, garis, atau titik."}
      </p>
    </>
  );
};

const DocGeoJson = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Warna dan popup dari data"
      description={
        <>
          <code>UILeafletGeoJson</code> menggambar titik, garis, dan area sekaligus dari satu data. Warna dan isi popup
          diambil dari <code>properties</code>. Area disorot saat di-hover. Zonanya hanya contoh.
        </>
      }
      code={`import UILeafletGeoJson from "@/components/shared/molecules/UILeafletGeoJson";
import { getGeoJsonBounds } from "@/utils/leaflet.utils";
import zones from "./zones.json"; // contoh isinya di bagian 3

const BOUNDS = getGeoJsonBounds(zones);

// Peta otomatis menampilkan seluruh datanya
<AppLeafletMap label="Zona pengantaran" bounds={BOUNDS}>
  <UILeafletGeoJson
    data={zones}
    getLabel={(feature) => feature.properties?.name}
    getColor={(feature) => (feature.properties?.status === "Padat" ? "#dc2626" : "#059669")}
    renderPopup={(feature) => (
      <>
        <strong>{feature.properties?.name}</strong>
        <p>{feature.properties?.couriers} kurir</p>
      </>
    )}
  />
</AppLeafletMap>`}
    >
      <AppLeafletMap label="Zona pengantaran" bounds={BOUNDS}>
        <UILeafletGeoJson
          data={DELIVERY_ZONES}
          getLabel={getZoneName}
          getColor={getZoneColor}
          renderPopup={(feature) => (
            <>
              <strong>{getZoneName(feature)}</strong>
              <p>
                {feature.properties?.["status"]}, {feature.properties?.["couriers"]} kurir
              </p>
            </>
          )}
        />
      </AppLeafletMap>
      <UIMapLegend title="Status" items={LEGEND} />
    </DocExample>

    <DocExample
      title="2. Pilih area"
      description={
        <>
          Pakai <code>onSelect</code> untuk menampilkan detail di luar peta. Tanpa <code>getColor</code>, semuanya
          memakai warna tema.
        </>
      }
      code={`const [selected, setSelected] = useState<Feature>();

<AppLeafletMap label="Pilih zona" bounds={BOUNDS}>
  <UILeafletGeoJson data={zones} getLabel={getName} onSelect={setSelected} />
</AppLeafletMap>`}
    >
      <SelectDemo />
    </DocExample>

    <DocExample
      title="3. Bentuk data"
      description="GeoJSON adalah format standar untuk data peta. Bisa diekspor dari QGIS, atau digambar di geojson.io."
      code={`{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "Gudang pusat", "status": "Aktif", "couriers": 8 },
      "geometry": { "type": "Point", "coordinates": [106.822, -6.188] }
    },
    {
      "type": "Feature",
      "properties": { "name": "Zona Utara", "status": "Aktif", "couriers": 12 },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[106.79, -6.13], [106.85, -6.125], [106.86, -6.165], [106.8, -6.17], [106.79, -6.13]]]
      }
    }
  ]
}`}
      language="json"
      fileName="zones.json"
    >
      <DocNotes>
        <li>
          <strong>Urutan koordinatnya terbalik:</strong> GeoJSON memakai longitude lalu latitude, sedangkan komponen lain
          memakai latitude lalu longitude.
        </li>
        <li>Titik pertama dan terakhir sebuah Polygon harus sama.</li>
        <li>
          Isi <code>properties</code> bebas, sesuai kebutuhan aplikasi.
        </li>
      </DocNotes>
    </DocExample>

    <DocExample
      title="4. Props dan panduan"
      description="Ringkasan props UILeafletGeoJson, dan cara memakainya dengan data dari API."
      code={`const { data } = useZones(); // React Query menjaga objeknya tetap sama

const bounds = useMemo(() => data && getGeoJsonBounds(data), [data]);

<AppLeafletMap label="Zona" bounds={bounds}>
  {data && <UILeafletGeoJson data={data} getLabel={getName} />}
</AppLeafletMap>`}
    >
      <DocPropsTable caption="Props UILeafletGeoJson" rows={ROWS} />
      <DocNotes>
        <li>
          Jangan membuat objek <code>data</code> langsung di JSX, karena layer akan dibuat ulang di setiap render.
        </li>
        <li>Sederhanakan bentuk yang sangat detail, misalnya dengan mapshaper.org, supaya peta tetap ringan.</li>
        <li>Setiap area bisa dicapai dengan Tab, lalu dibuka dengan Enter atau Spasi.</li>
      </DocNotes>
    </DocExample>
  </Stack>
);

export default DocGeoJson;
