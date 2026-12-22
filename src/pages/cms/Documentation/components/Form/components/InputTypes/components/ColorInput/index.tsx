import { Stack } from "@chakra-ui/react";
import { Controller } from "react-hook-form";

import BaseColorPicker from "@/components/shared/atoms/BaseColorPicker";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "value", type: "string", note: "Nilai terkontrol." },
  { name: "onChange", type: "(value) => void", note: "Dipanggil dengan nilai baru, bukan event." },
  { name: "defaultValue", type: "string", defaultValue: '"#3b82f6"', note: "Warna awal tanpa value." },
  { name: "presets", type: "string[]", defaultValue: "10 warna", note: "Pilihan warna cepat." },
  { name: "disabled", type: "boolean", defaultValue: "false", note: "Matikan pemilih." },
];

const BRAND_COLORS = ["#0f172a", "#0ea5e9", "#22c55e"];

const DocInputColor = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          <code>BaseColorPicker</code> menggabungkan pemilih warna browser, kolom kode hex, dan pilihan warna cepat.
        </>
      }
      code={`import BaseColorPicker from "@/components/shared/atoms/BaseColorPicker";

<Controller
  name="labelColor"
  control={control}
  render={({ field }) => <BaseColorPicker value={field.value} onChange={field.onChange} />}
/>`}
    >
      <DemoGrid>
        <FieldDemo name="labelColor" defaultValue="#3b82f6">
          {({ control }) => (
            <Controller
              name="labelColor"
              control={control}
              render={({ field }) => <BaseColorPicker value={field.value} onChange={field.onChange} />}
            />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Pilihan warna sendiri"
      description={
        <>
          Isi <code>presets</code> dengan warna merek, atau array kosong untuk menyembunyikannya.
        </>
      }
      code={`<BaseColorPicker presets={["#0f172a", "#0ea5e9", "#22c55e"]} value={color} onChange={setColor} />
<BaseColorPicker presets={[]} value={color} onChange={setColor} />`}
    >
      <DemoGrid>
        <FieldDemo name="brandColor" defaultValue="#0ea5e9">
          {({ control }) => (
            <Controller
              name="brandColor"
              control={control}
              render={({ field }) => (
                <BaseColorPicker value={field.value} onChange={field.onChange} presets={BRAND_COLORS} />
              )}
            />
          )}
        </FieldDemo>
        <FieldDemo name="plainColor" defaultValue="#22c55e">
          {({ control }) => (
            <Controller
              name="plainColor"
              control={control}
              render={({ field }) => <BaseColorPicker value={field.value} onChange={field.onChange} presets={[]} />}
            />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Props"
      description={
        <>
          Kode hex yang belum lengkap tidak dikirim, jadi nilainya selalu <code>#rrggbb</code>. Contoh lain ada di{" "}
          <DocLink to="form/input-types/color-picker">Color Picker</DocLink>.
        </>
      }
      code={`<BaseColorPicker value={color} onChange={setColor} />`}
    >
      <DocPropsTable caption="BaseColorPicker" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputColor;
