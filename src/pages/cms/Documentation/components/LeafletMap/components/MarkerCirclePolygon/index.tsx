import { Stack } from "@chakra-ui/react";

import BaseLeafletCircle from "@/components/shared/atoms/BaseLeafletCircle";
import BaseLeafletMarker from "@/components/shared/atoms/BaseLeafletMarker";
import BaseLeafletPolygon from "@/components/shared/atoms/BaseLeafletPolygon";
import AppLeafletMap from "@/components/shared/organisms/AppLeafletMap";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { GBK, MONAS, SAMPLE_ZONE } from "../../Shared/demoData";
import { DocNotes } from "../../Shared/DocNotes";
import { MARKER_ROWS, SHAPE_ROWS } from "../../Shared/propsRows";

const DocMarkerCirclePolygon = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Marker"
      description={
        <>
          <code>BaseLeafletMarker</code> menandai satu titik. Isi <code>popup</code> supaya keterangannya muncul saat
          marker diklik. Warna pin mengikuti warna tema.
        </>
      }
      code={`import BaseLeafletMarker from "@/components/shared/atoms/BaseLeafletMarker";
import AppLeafletMap from "@/components/shared/organisms/AppLeafletMap";

<AppLeafletMap label="Lokasi Monas" center={[-6.1754, 106.8272]} zoom={14}>
  <BaseLeafletMarker
    position={[-6.1754, 106.8272]}
    label="Monas"
    popup={
      <>
        <strong>Monas</strong>
        <p>Jakarta Pusat</p>
      </>
    }
  />
</AppLeafletMap>`}
    >
      <AppLeafletMap label="Lokasi Monas" center={MONAS} zoom={14} height="20rem">
        <BaseLeafletMarker
          position={MONAS}
          label="Monas"
          popup={
            <>
              <strong>Monas</strong>
              <p>Jakarta Pusat</p>
            </>
          }
        />
      </AppLeafletMap>
    </DocExample>

    <DocExample
      title="2. Circle"
      description={
        <>
          <code>BaseLeafletCircle</code> cocok untuk menunjukkan jangkauan. <code>radius</code> dalam meter, jadi
          ukurannya di layar mengikuti zoom.
        </>
      }
      code={`import BaseLeafletCircle from "@/components/shared/atoms/BaseLeafletCircle";

<BaseLeafletCircle
  center={[-6.2186, 106.8018]}
  radius={1500}
  label="Jangkauan 1,5 km dari GBK"
  color="#059669"
  popup="Jangkauan 1,5 km dari GBK"
/>`}
    >
      <AppLeafletMap label="Jangkauan dari GBK" center={GBK} zoom={13} height="20rem">
        <BaseLeafletCircle
          center={GBK}
          radius={1500}
          label="Jangkauan 1,5 km dari GBK"
          color="#059669"
          popup="Jangkauan 1,5 km dari GBK"
        />
      </AppLeafletMap>
    </DocExample>

    <DocExample
      title="3. Polygon"
      description={
        <>
          <code>BaseLeafletPolygon</code> menggambar area dari daftar titik sudut. Titik terakhir otomatis tersambung ke
          titik pertama. Zonanya hanya contoh.
        </>
      }
      code={`import BaseLeafletPolygon from "@/components/shared/atoms/BaseLeafletPolygon";

// Di luar komponen, supaya array-nya tidak dibuat ulang setiap render
const ZONE: MapPosition[] = [
  [-6.19, 106.835],
  [-6.188, 106.868],
  [-6.212, 106.872],
  [-6.222, 106.848],
  [-6.208, 106.832],
];

<BaseLeafletPolygon positions={ZONE} label="Zona contoh" popup="Zona contoh" />`}
    >
      <AppLeafletMap label="Zona contoh" center={[-6.205, 106.852]} zoom={13} height="20rem">
        <BaseLeafletPolygon positions={SAMPLE_ZONE} label="Zona contoh" popup="Zona contoh" />
      </AppLeafletMap>
    </DocExample>

    <DocExample
      title="4. Digabung"
      description="Pasang beberapa komponen sekaligus sebagai children. Dari data, cukup pakai map seperti biasa."
      code={`<AppLeafletMap label="Cabang dan area layanan" zoom={12}>
  {branches.map(({ id, name, position }) => (
    <BaseLeafletMarker key={id} position={position} label={name} popup={name} />
  ))}
  <BaseLeafletCircle center={GBK} radius={1500} label="Jangkauan GBK" color="#059669" />
  <BaseLeafletPolygon positions={ZONE} label="Zona contoh" color="#d97706" />
</AppLeafletMap>`}
    >
      <AppLeafletMap label="Cabang dan area layanan" center={[-6.2, 106.83]} zoom={12}>
        <BaseLeafletMarker position={MONAS} label="Cabang Monas" popup="Cabang Monas" />
        <BaseLeafletMarker position={GBK} label="Cabang GBK" popup="Cabang GBK" />
        <BaseLeafletCircle center={GBK} radius={1500} label="Jangkauan GBK" color="#059669" />
        <BaseLeafletPolygon positions={SAMPLE_ZONE} label="Zona contoh" color="#d97706" />
      </AppLeafletMap>
    </DocExample>

    <DocExample
      title="5. Props dan panduan"
      description="Ringkasan props ketiga komponen."
      code={`// Tanpa popup dan onClick, bentuknya hanya hiasan dan tidak ikut urutan Tab
<BaseLeafletCircle center={center} radius={500} label="Area" />

// Dengan onClick, bentuknya menjadi tombol
<BaseLeafletCircle center={center} radius={500} label="Area" onClick={() => setSelected("area")} />`}
    >
      <DocPropsTable caption="Props BaseLeafletMarker" rows={MARKER_ROWS} />
      <DocPropsTable caption="Props BaseLeafletCircle dan BaseLeafletPolygon" rows={SHAPE_ROWS} />
      <DocNotes>
        <li>Yang punya popup atau onClick bisa dicapai dengan Tab, lalu dibuka dengan Enter atau Spasi.</li>
        <li>Popup ditutup dengan tombol silang, Escape, atau klik di tempat lain.</li>
        <li>Jangan membedakan area hanya dengan warna. Jelaskan juga lewat popup atau teks.</li>
      </DocNotes>
    </DocExample>
  </Stack>
);

export default DocMarkerCirclePolygon;
