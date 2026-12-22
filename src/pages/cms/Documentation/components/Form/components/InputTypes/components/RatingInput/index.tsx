import { Stack } from "@chakra-ui/react";

import BaseRating from "@/components/shared/atoms/BaseRating";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field di form." },
  { name: "control", type: "Control", note: "Wajib. Dari useForm()." },
  { name: "count", type: "number", defaultValue: "5", note: "Jumlah bintang." },
  { name: "defaultValue", type: "number", defaultValue: "0", note: "Nilai saat field kosong." },
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', defaultValue: '"md"', note: "Ukuran bintang." },
];

const DocInputRating = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          <code>BaseRating</code> bukan tipe bawaan HTML, tetapi dipakai dengan cara yang sama di dalam form. Nilainya
          angka.
        </>
      }
      code={`import BaseRating from "@/components/shared/atoms/BaseRating";

<BaseRating name="rating" control={control} />`}
    >
      <DemoGrid>
        <FieldDemo name="rating" defaultValue={4}>
          {({ control }) => <BaseRating name="rating" control={control} />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Jumlah dan ukuran bintang"
      description="Lima bintang paling mudah dipahami. Ubah jumlahnya hanya jika skalanya memang berbeda."
      code={`<BaseRating name="score" control={control} count={10} size="sm" />
<BaseRating name="service" control={control} count={3} size="lg" />`}
    >
      <DemoGrid>
        <FieldDemo name="score" defaultValue={7}>
          {({ control }) => <BaseRating name="score" control={control} count={10} size="sm" />}
        </FieldDemo>
        <FieldDemo name="service" defaultValue={2}>
          {({ control }) => <BaseRating name="service" control={control} count={3} size="lg" />}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Props"
      description="Tampilkan judul penilaiannya di atas bintang."
      code={`<BaseRating name="rating" control={control} count={5} />`}
    >
      <DocPropsTable caption="BaseRating" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputRating;
