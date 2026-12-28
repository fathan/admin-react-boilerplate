import { useState } from "react";
import { Button, Stack } from "@chakra-ui/react";

import BaseLeafletMarker from "@/components/shared/atoms/BaseLeafletMarker";
import AppLeafletMap from "@/components/shared/organisms/AppLeafletMap";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import type { MapPosition } from "@/utils/leaflet.utils";
import { MONAS } from "../../Shared/demoData";
import { DocNotes } from "../../Shared/DocNotes";
import { MARKER_ROWS } from "../../Shared/propsRows";

const formatPosition = (position: MapPosition) => position.map((value) => value.toFixed(5)).join(", ");

const DragDemo = () => {
  const [position, setPosition] = useState(MONAS);

  return (
    <>
      <AppLeafletMap label="Geser marker" center={MONAS} zoom={14}>
        <BaseLeafletMarker
          position={position}
          label="Titik pengantaran"
          isDraggable
          onMove={setPosition}
          isPopupOpen
          popup={
            <>
              <strong>Titik pengantaran</strong>
              <p>{formatPosition(position)}</p>
            </>
          }
        />
      </AppLeafletMap>
      <p role="status" className="text-sm text-gray-700 dark:text-gray-300">
        Posisi: {formatPosition(position)}
      </p>
    </>
  );
};

const PickDemo = () => {
  const [position, setPosition] = useState(MONAS);
  const [saved, setSaved] = useState<MapPosition>();

  return (
    <>
      <AppLeafletMap label="Pilih lokasi" center={MONAS} zoom={14} onClick={setPosition}>
        <BaseLeafletMarker
          position={position}
          label="Lokasi pilihan"
          isDraggable
          onMove={setPosition}
          popup={
            <div className="space-y-2">
              <p>{formatPosition(position)}</p>
              <Button size="xs" colorPalette="primary" onClick={() => setSaved(position)}>
                Pakai lokasi ini
              </Button>
            </div>
          }
        />
      </AppLeafletMap>
      <p role="status" className="text-sm text-gray-700 dark:text-gray-300">
        {saved ? `Tersimpan: ${formatPosition(saved)}` : "Belum ada lokasi yang dipilih."}
      </p>
    </>
  );
};

const DocDraggableMarker = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Marker yang bisa digeser"
      description={
        <>
          Tambahkan <code>isDraggable</code>, lalu simpan posisi barunya dari <code>onMove</code>. Popup terbuka lagi
          setelah marker dilepas, dan isinya selalu mengikuti state.
        </>
      }
      code={`import BaseLeafletMarker from "@/components/shared/atoms/BaseLeafletMarker";
import AppLeafletMap from "@/components/shared/organisms/AppLeafletMap";
import type { MapPosition } from "@/utils/leaflet.utils";

const [position, setPosition] = useState<MapPosition>([-6.1754, 106.8272]);

<AppLeafletMap label="Geser marker" center={[-6.1754, 106.8272]} zoom={14}>
  <BaseLeafletMarker
    position={position}
    label="Titik pengantaran"
    isDraggable
    onMove={setPosition}
    isPopupOpen
    popup={
      <>
        <strong>Titik pengantaran</strong>
        <p>{position.map((value) => value.toFixed(5)).join(", ")}</p>
      </>
    }
  />
</AppLeafletMap>`}
    >
      <DragDemo />
    </DocExample>

    <DocExample
      title="2. Pemilih lokasi"
      description="Marker bisa diseret, atau dipindah dengan mengklik peta. Popup berisi komponen React biasa, jadi boleh memuat tombol. Klik marker, lalu pakai lokasinya."
      code={`const [position, setPosition] = useState<MapPosition>(MONAS);

<AppLeafletMap label="Pilih lokasi" center={MONAS} zoom={14} onClick={setPosition}>
  <BaseLeafletMarker
    position={position}
    label="Lokasi pilihan"
    isDraggable
    onMove={setPosition}
    popup={
      <Button size="xs" colorPalette="primary" onClick={() => save(position)}>
        Pakai lokasi ini
      </Button>
    }
  />
</AppLeafletMap>`}
    >
      <PickDemo />
    </DocExample>

    <DocExample
      title="3. Props dan panduan"
      description="Ringkasan props BaseLeafletMarker."
      code={`// Dengan React Hook Form
<Controller
  name="location"
  control={control}
  render={({ field }) => (
    <AppLeafletMap label="Lokasi toko" center={DEFAULT_CENTER} onClick={field.onChange}>
      <BaseLeafletMarker position={field.value} label="Lokasi toko" isDraggable onMove={field.onChange} />
    </AppLeafletMap>
  )}
/>`}
    >
      <DocPropsTable caption="Props BaseLeafletMarker" rows={MARKER_ROWS} />
      <DocNotes>
        <li>Dengan keyboard: Tab ke marker, tombol panah untuk menggeser, dan Enter untuk membuka popup.</li>
        <li>
          Jangan isi <code>center</code> dengan state yang sama seperti <code>position</code>, karena peta akan ikut
          berpindah setiap marker digeser.
        </li>
        <li>
          Tanpa menyimpan nilai dari <code>onMove</code>, posisi marker kembali ke <code>position</code> saat nilainya
          berubah.
        </li>
      </DocNotes>
    </DocExample>
  </Stack>
);

export default DocDraggableMarker;
