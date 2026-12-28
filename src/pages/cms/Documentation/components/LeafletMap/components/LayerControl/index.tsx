import { Stack } from "@chakra-ui/react";

import BaseLeafletCircle from "@/components/shared/atoms/BaseLeafletCircle";
import BaseLeafletMarker from "@/components/shared/atoms/BaseLeafletMarker";
import BaseLeafletPolygon from "@/components/shared/atoms/BaseLeafletPolygon";
import UILeafletLayerControl, {
  type LeafletBaseLayer,
  type LeafletOverlay,
} from "@/components/shared/molecules/UILeafletLayerControl";
import AppLeafletMap from "@/components/shared/organisms/AppLeafletMap";
import { MAP_TILES } from "@/config/mapTiles";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { GBK, MONAS, SAMPLE_ZONE } from "../../Shared/demoData";
import { DocNotes } from "../../Shared/DocNotes";

const CONTROL_ROWS: DocPropsRow[] = [
  { name: "baseLayers", type: "LeafletBaseLayer[]", note: "Pilihan peta dasar. Yang pertama aktif sejak awal. Wajib." },
  { name: "overlays", type: "LeafletOverlay[]", defaultValue: "[]", note: "Isi peta yang bisa ditampilkan dan disembunyikan." },
  { name: "isOpen", type: "boolean", defaultValue: "false", note: "Panel terbuka sejak awal." },
];

const LAYER_ROWS: DocPropsRow[] = [
  { name: "id, label", type: "string", note: "Pengenal unik dan nama yang tampil di panel." },
  { name: "tile", type: "MapTile", note: "Khusus baseLayers. Sumber gambar petanya." },
  { name: "content", type: "ReactNode", note: "Khusus overlays. Marker, area, atau GeoJSON." },
  { name: "isVisible", type: "boolean", defaultValue: "true", note: "Khusus overlays. Tampil sejak awal." },
];

const BASE_LAYERS: LeafletBaseLayer[] = [
  { id: "street", label: "Jalan", tile: MAP_TILES.street },
  { id: "topographic", label: "Topografi", tile: MAP_TILES.topographic },
];

const OVERLAYS: LeafletOverlay[] = [
  {
    id: "branches",
    label: "Cabang",
    content: (
      <>
        <BaseLeafletMarker position={MONAS} label="Cabang Monas" popup="Cabang Monas" />
        <BaseLeafletMarker position={GBK} label="Cabang GBK" popup="Cabang GBK" />
      </>
    ),
  },
  {
    id: "coverage",
    label: "Jangkauan",
    content: <BaseLeafletCircle center={GBK} radius={1500} label="Jangkauan GBK" color="#059669" />,
  },
  {
    id: "zone",
    label: "Zona layanan",
    isVisible: false,
    content: <BaseLeafletPolygon positions={SAMPLE_ZONE} label="Zona layanan" color="#d97706" />,
  },
];

const DocLayerControl = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Peta dasar dan isi peta"
      description={
        <>
          <code>UILeafletLayerControl</code> menambahkan panel di kanan atas. User bisa mengganti peta dasar, dan
          menampilkan atau menyembunyikan isinya. Isi <code>tile={"{false}"}</code> di <code>AppLeafletMap</code>, karena
          peta dasarnya diatur dari panel ini.
        </>
      }
      code={`import UILeafletLayerControl from "@/components/shared/molecules/UILeafletLayerControl";
import AppLeafletMap from "@/components/shared/organisms/AppLeafletMap";
import { MAP_TILES } from "@/config/mapTiles";

<AppLeafletMap label="Cabang dan jangkauan" tile={false}>
  <UILeafletLayerControl
    isOpen
    baseLayers={[
      { id: "street", label: "Jalan", tile: MAP_TILES.street },
      { id: "topographic", label: "Topografi", tile: MAP_TILES.topographic },
    ]}
    overlays={[
      { id: "branches", label: "Cabang", content: <BaseLeafletMarker position={MONAS} label="Cabang Monas" /> },
      { id: "zone", label: "Zona layanan", isVisible: false, content: <BaseLeafletPolygon positions={ZONE} label="Zona" /> },
    ]}
  />
</AppLeafletMap>`}
    >
      <AppLeafletMap label="Cabang dan jangkauan" center={[-6.2, 106.83]} tile={false}>
        <UILeafletLayerControl isOpen baseLayers={BASE_LAYERS} overlays={OVERLAYS} />
      </AppLeafletMap>
    </DocExample>

    <DocExample
      title="2. Hanya peta dasar"
      description={
        <>
          Tanpa <code>overlays</code>, panel hanya berisi pilihan peta dasar. Panelnya tertutup sampai tombolnya diklik.
        </>
      }
      code={`<AppLeafletMap label="Pilih peta dasar" tile={false}>
  <UILeafletLayerControl baseLayers={BASE_LAYERS} />
</AppLeafletMap>`}
    >
      <AppLeafletMap label="Pilih peta dasar" height="20rem" tile={false}>
        <UILeafletLayerControl baseLayers={BASE_LAYERS} />
      </AppLeafletMap>
    </DocExample>

    <DocExample
      title="3. Props dan panduan"
      description="Ringkasan props UILeafletLayerControl, dan cara menambah peta dasar."
      code={`// src/config/mapTiles.ts
export const MAP_TILES = {
  // ...
  satellite: {
    url: "https://tiles.contoh.com/satellite/{z}/{x}/{y}.jpg",
    attribution: "&copy; Nama penyedia",
    maxZoom: 18,
    // Tanpa hasDarkMode, supaya warna citranya tidak dibalik di mode gelap
  },
} satisfies Record<string, MapTile>;`}
    >
      <DocPropsTable caption="Props UILeafletLayerControl" rows={CONTROL_ROWS} />
      <DocPropsTable caption="Isi baseLayers dan overlays" rows={LAYER_ROWS} />
      <DocNotes>
        <li>Hanya satu peta dasar yang aktif, sedangkan isi peta bisa tampil beberapa sekaligus.</li>
        <li>Untuk data besar, isi yang disembunyikan tidak dirender, jadi peta tetap ringan.</li>
        <li>Baca ketentuan penyedia peta sebelum dipakai di production, termasuk batas pemakaian dan attribution.</li>
      </DocNotes>
    </DocExample>
  </Stack>
);

export default DocLayerControl;
