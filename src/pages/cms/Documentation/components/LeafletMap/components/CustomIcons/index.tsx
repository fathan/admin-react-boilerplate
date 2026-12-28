import { Stack } from "@chakra-ui/react";
import { Coffee, Store, Warehouse } from "lucide-react";

import BaseLeafletMarker from "@/components/shared/atoms/BaseLeafletMarker";
import AppLeafletMap from "@/components/shared/organisms/AppLeafletMap";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import type { MapPosition } from "@/utils/leaflet.utils";
import { GBK, KOTA_TUA, MONAS } from "../../Shared/demoData";
import { DocNotes } from "../../Shared/DocNotes";
import { MARKER_ROWS } from "../../Shared/propsRows";

const ROUND = "flex h-full w-full items-center justify-center rounded-full border-2 border-white text-white shadow-md";

const PLACES = [
  { name: "Toko", position: MONAS, Icon: Store, className: "bg-digital-blue-600" },
  { name: "Gudang", position: GBK, Icon: Warehouse, className: "bg-amber-700" },
  { name: "Kafe", position: KOTA_TUA, Icon: Coffee, className: "bg-emerald-700" },
];

const PRICES: { price: string; position: MapPosition }[] = [
  { price: "Rp450 rb", position: MONAS },
  { price: "Rp725 rb", position: GBK },
];

const DocCustomIcons = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Ikon dari lucide-react"
      description={
        <>
          Isi <code>icon</code> dengan komponen apa pun. Untuk ikon bulat, pakai <code>iconAnchor=&quot;center&quot;</code>{" "}
          supaya titik tengahnya tepat di lokasi.
        </>
      }
      code={`import { Store } from "lucide-react";

<BaseLeafletMarker
  position={[-6.1754, 106.8272]}
  label="Toko"
  popup="Toko"
  iconSize={[36, 36]}
  iconAnchor="center"
  icon={
    <span className="flex h-full w-full items-center justify-center rounded-full border-2 border-white bg-digital-blue-600 text-white shadow-md">
      <Store className="h-4 w-4" />
    </span>
  }
/>`}
    >
      <AppLeafletMap label="Toko, gudang, dan kafe" center={[-6.178, 106.814]} zoom={12}>
        {PLACES.map(({ name, position, Icon, className }) => (
          <BaseLeafletMarker
            key={name}
            position={position}
            label={name}
            popup={name}
            iconSize={[36, 36]}
            iconAnchor="center"
            icon={
              <span className={`${ROUND} ${className}`}>
                <Icon className="h-4 w-4" />
              </span>
            }
          />
        ))}
      </AppLeafletMap>
    </DocExample>

    <DocExample
      title="2. Gambar"
      description={
        <>
          Pakai <code>img</code> untuk logo atau foto. Kosongkan <code>alt</code>, karena <code>label</code> sudah
          menjelaskan lokasinya.
        </>
      }
      code={`<BaseLeafletMarker
  position={[-6.1754, 106.8272]}
  label="Kantor pusat"
  popup="Kantor pusat"
  iconSize={[44, 44]}
  iconAnchor="center"
  icon={<img src="/react.svg" alt="" className="h-full w-full rounded-full bg-white p-1.5 shadow-md" />}
/>`}
    >
      <AppLeafletMap label="Kantor pusat" center={MONAS} zoom={14} height="20rem">
        <BaseLeafletMarker
          position={MONAS}
          label="Kantor pusat"
          popup="Kantor pusat"
          iconSize={[44, 44]}
          iconAnchor="center"
          icon={<img src="/react.svg" alt="" className="h-full w-full rounded-full bg-white p-1.5 shadow-md" />}
        />
      </AppLeafletMap>
    </DocExample>

    <DocExample
      title="3. Label teks"
      description="Ikon juga bisa berupa teks, misalnya harga. Atur iconSize supaya teksnya muat. Harganya hanya contoh."
      code={`<BaseLeafletMarker
  position={position}
  label={\`Harga \${price}\`}
  popup="Lihat detail kamar"
  iconSize={[84, 28]}
  icon={
    <span className="flex h-full w-full items-center justify-center rounded-full bg-white text-xs font-semibold text-gray-900 shadow-md">
      {price}
    </span>
  }
/>`}
    >
      <AppLeafletMap label="Harga kamar" center={[-6.197, 106.8145]} zoom={12} height="20rem">
        {PRICES.map(({ price, position }) => (
          <BaseLeafletMarker
            key={price}
            position={position}
            label={`Harga ${price}`}
            popup="Lihat detail kamar"
            iconSize={[84, 28]}
            icon={
              <span className="flex h-full w-full items-center justify-center rounded-full bg-white text-xs font-semibold text-gray-900 shadow-md">
                {price}
              </span>
            }
          />
        ))}
      </AppLeafletMap>
    </DocExample>

    <DocExample
      title="4. Props dan panduan"
      description="Ringkasan props BaseLeafletMarker."
      code={`iconSize={[36, 36]}     // lebar dan tinggi area ikon, dalam piksel
iconAnchor="bottom"     // ujung bawah menunjuk lokasi: pin
iconAnchor="center"     // titik tengah menunjuk lokasi: lingkaran`}
    >
      <DocPropsTable caption="Props BaseLeafletMarker" rows={MARKER_ROWS} />
      <DocNotes>
        <li>
          Beri isi ikon kelas <code>h-full w-full</code> supaya memenuhi <code>iconSize</code>.
        </li>
        <li>Buat ikon minimal 24 × 24 piksel, dan lebih besar untuk pemakaian di HP, supaya mudah disentuh.</li>
        <li>
          Beri garis tepi putih atau bayangan supaya ikon tetap terlihat di atas peta terang maupun gelap.
        </li>
      </DocNotes>
    </DocExample>
  </Stack>
);

export default DocCustomIcons;
