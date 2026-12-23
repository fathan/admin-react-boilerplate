import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";

import AppAccordion from "@/components/shared/organisms/AppAccordion";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const ITEMS = [
  { value: "a", title: "Informasi pengiriman", body: "Pesanan dikirim dalam 1-2 hari kerja." },
  { value: "b", title: "Kebijakan pengembalian", body: "Pengembalian diterima dalam 7 hari setelah barang diterima." },
  { value: "c", title: "Metode pembayaran", body: "Transfer bank, kartu kredit, dan dompet digital." },
];

const renderItems = (items = ITEMS) =>
  items.map((item) => (
    <AppAccordion.Item key={item.value} value={item.value}>
      <AppAccordion.Header>{item.title}</AppAccordion.Header>
      <AppAccordion.Content>{item.body}</AppAccordion.Content>
    </AppAccordion.Item>
  ));

const DocPanelAccordion = () => {
  const [controlled, setControlled] = useState<string[]>(["a"]);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar (single)"
        description={
          <>
            Secara default hanya satu item yang terbuka dalam satu waktu. Klik item yang sedang terbuka untuk menutupnya.
          </>
        }
        code={`import AppAccordion from "@/components/shared/organisms/AppAccordion";

<AppAccordion>
  <AppAccordion.Item value="a">
    <AppAccordion.Header>Informasi pengiriman</AppAccordion.Header>
    <AppAccordion.Content>Pesanan dikirim dalam 1-2 hari kerja.</AppAccordion.Content>
  </AppAccordion.Item>
  {/* item lainnya */}
</AppAccordion>`}
      >
        <AppAccordion>{renderItems()}</AppAccordion>
      </DocExample>

      <DocExample
        title="2. Tidak bisa ditutup (collapsible)"
        description={
          <>
            Dengan <code>collapsible={"{false}"}</code>, selalu ada satu item yang terbuka. Item yang sedang terbuka tidak
            bisa ditutup dengan klik biasa.
          </>
        }
        code={`<AppAccordion collapsible={false} defaultValue="a">
  {/* items */}
</AppAccordion>`}
      >
        <AppAccordion collapsible={false} defaultValue="a">
          {renderItems()}
        </AppAccordion>
      </DocExample>

      <DocExample
        title="3. Multiple"
        description={
          <>
            <code>type="multiple"</code> membolehkan banyak item terbuka sekaligus. <code>defaultValue</code> menerima
            array nilai item yang terbuka saat pertama dirender.
          </>
        }
        code={`<AppAccordion type="multiple" defaultValue={["a", "b"]}>
  {/* items */}
</AppAccordion>`}
      >
        <AppAccordion type="multiple" defaultValue={["a", "b"]}>
          {renderItems()}
        </AppAccordion>
      </DocExample>

      <DocExample
        title="4. Variant"
        description={
          <>
            Lima tampilan: <code>default</code>, <code>separated</code>, <code>ghost</code>, <code>filled</code>, dan{" "}
            <code>flat</code> (tanpa kotak).
          </>
        }
        code={`<AppAccordion variant="default">...</AppAccordion>
<AppAccordion variant="separated">...</AppAccordion>
<AppAccordion variant="ghost">...</AppAccordion>
<AppAccordion variant="filled" type="multiple">...</AppAccordion>
<AppAccordion variant="flat">...</AppAccordion>`}
      >
        <Stack gap={4}>
          {(["default", "separated", "ghost", "flat"] as const).map((variant) => (
            <div key={variant}>
              <Text fontSize="xs" color="fg.muted" mb={1}>
                variant="{variant}"
              </Text>
              <AppAccordion variant={variant}>{renderItems()}</AppAccordion>
            </div>
          ))}
          <div>
            <Text fontSize="xs" color="fg.muted" mb={1}>variant="filled"</Text>
            <AppAccordion variant="filled" type="multiple">
              {renderItems()}
            </AppAccordion>
          </div>
        </Stack>
      </DocExample>

      <DocExample
        title="5. Ukuran dan posisi ikon"
        description={
          <>
            <code>size</code> bisa <code>sm</code>, <code>md</code> (default), atau <code>lg</code>. <code>iconPosition</code>{" "}
            menentukan chevron di kanan (<code>end</code>, default) atau kiri (<code>start</code>).
          </>
        }
        code={`<AppAccordion size="sm" iconPosition="start">...</AppAccordion>
<AppAccordion size="lg">...</AppAccordion>`}
      >
        <Stack gap={4}>
          <AppAccordion size="sm" iconPosition="start">
            {renderItems()}
          </AppAccordion>
          <AppAccordion size="lg">{renderItems()}</AppAccordion>
        </Stack>
      </DocExample>

      <DocExample
        title="6. Item nonaktif"
        description={
          <>
            Atur <code>disabled</code> pada <code>AppAccordion.Item</code> agar item tidak bisa dibuka.
          </>
        }
        code={`<AppAccordion.Item value="b" disabled>
  <AppAccordion.Header>Item nonaktif</AppAccordion.Header>
  <AppAccordion.Content>Tidak bisa dibuka</AppAccordion.Content>
</AppAccordion.Item>`}
      >
        <AppAccordion>
          <AppAccordion.Item value="a">
            <AppAccordion.Header>Item aktif</AppAccordion.Header>
            <AppAccordion.Content>Bisa dibuka.</AppAccordion.Content>
          </AppAccordion.Item>
          <AppAccordion.Item value="b" disabled>
            <AppAccordion.Header>Item nonaktif</AppAccordion.Header>
            <AppAccordion.Content>Tidak bisa dibuka.</AppAccordion.Content>
          </AppAccordion.Item>
        </AppAccordion>
      </DocExample>

      <DocExample
        title="7. Terkontrol (controlled)"
        description={
          <>
            Kendalikan item yang terbuka lewat <code>value</code> dan <code>onValueChange</code>, misalnya untuk tombol
            buka atau tutup semua.
          </>
        }
        code={`const [open, setOpen] = useState<string[]>(["a"]);

<button onClick={() => setOpen(["a", "b", "c"])}>Buka semua</button>
<AppAccordion type="multiple" value={open} onValueChange={setOpen}>...</AppAccordion>`}
      >
        <Stack gap={3}>
          <div className="flex gap-2">
            <button type="button" className="rounded border px-2 py-1 text-sm" onClick={() => setControlled(["a", "b", "c"])}>
              Buka semua
            </button>
            <button type="button" className="rounded border px-2 py-1 text-sm" onClick={() => setControlled([])}>
              Tutup semua
            </button>
          </div>
          <AppAccordion type="multiple" value={controlled} onValueChange={setControlled}>
            {renderItems()}
          </AppAccordion>
        </Stack>
      </DocExample>

      <DocExample
        title="8. Props"
        description="Ringkasan props AppAccordion dan subkomponennya."
        code={`interface AppAccordionProps {
  type?: "single" | "multiple";        // default "single"
  collapsible?: boolean;               // hanya untuk single, default true
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string[]) => void;
  variant?: "default" | "separated" | "ghost" | "filled" | "flat";
  size?: "sm" | "md" | "lg";           // default "md"
  iconPosition?: "start" | "end";      // default "end"
}

// AppAccordion.Item: value (wajib), disabled?
// AppAccordion.Header: judul item
// AppAccordion.Content: isi item`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>AppAccordion.Item</code>, <code>AppAccordion.Header</code>, dan <code>AppAccordion.Content</code> harus dipakai di dalam <code>AppAccordion</code>.</li>
          <li>Komponen akan error jika dipakai di luar <code>AppAccordion</code>.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelAccordion;
