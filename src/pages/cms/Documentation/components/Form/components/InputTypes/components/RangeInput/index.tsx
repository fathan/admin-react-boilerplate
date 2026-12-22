import { Stack } from "@chakra-ui/react";
import { Controller } from "react-hook-form";

import BaseSlider from "@/components/shared/atoms/BaseSlider";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "value", type: "number | [number, number]", note: "Nilai terkontrol." },
  { name: "onChange", type: "(value) => void", note: "Dipanggil dengan nilai baru, bukan event." },
  { name: "min, max", type: "number", defaultValue: "0, 100", note: "Batas nilai." },
  { name: "step", type: "number", defaultValue: "1", note: "Selisih tiap langkah." },
  { name: "label", type: "string", note: "Label di atas slider." },
  { name: "showValue", type: "boolean", defaultValue: "false", note: "Tampilkan nilai di kanan label." },
  { name: "disabled", type: "boolean", defaultValue: "false", note: "Matikan slider." },
];

const DocInputRange = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Satu nilai"
      description={
        <>
          <code>BaseSlider</code> cocok untuk nilai kira-kira, mis. volume. Untuk angka yang harus tepat, pakai Number.
        </>
      }
      code={`import BaseSlider from "@/components/shared/atoms/BaseSlider";

<Controller
  name="volume"
  control={control}
  render={({ field }) => (
    <BaseSlider label="Volume" showValue step={5} value={field.value} onChange={field.onChange} />
  )}
/>`}
    >
      <DemoGrid>
        <FieldDemo name="volume" defaultValue={50}>
          {({ control }) => (
            <Controller
              name="volume"
              control={control}
              render={({ field }) => (
                <BaseSlider value={field.value} onChange={field.onChange} label="Volume" showValue step={5} />
              )}
            />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Minimum dan maksimum"
      description={
        <>
          Isi nilainya dengan dua angka, <code>[minimum, maksimum]</code>, untuk mendapat dua tombol geser.
        </>
      }
      code={`useForm({ defaultValues: { price: [200, 700] } });

<BaseSlider label="Rentang harga" showValue max={1000} step={50} value={field.value} onChange={field.onChange} />`}
    >
      <DemoGrid>
        <FieldDemo name="price" defaultValue={[200, 700]}>
          {({ control }) => (
            <Controller
              name="price"
              control={control}
              render={({ field }) => (
                <BaseSlider
                  value={field.value}
                  onChange={field.onChange}
                  label="Rentang harga"
                  showValue
                  max={1000}
                  step={50}
                />
              )}
            />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Props"
      description={
        <>
          Slider sudah punya label sendiri, jadi tidak perlu label dari UIFormField. Contoh lain ada di{" "}
          <DocLink to="form/input-types/slider">Slider</DocLink>.
        </>
      }
      code={`<BaseSlider label="Volume" showValue defaultValue={50} />`}
    >
      <DocPropsTable caption="BaseSlider" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputRange;
