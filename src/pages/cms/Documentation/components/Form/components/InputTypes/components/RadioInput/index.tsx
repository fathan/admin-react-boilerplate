import { Stack } from "@chakra-ui/react";
import { z } from "zod";

import { BaseRadioGroup } from "@/components/shared/atoms/BaseRadioGroup";
import UIRadioCardGroupField from "@/components/shared/molecules/UIRadioCardGroupField";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field di form." },
  { name: "control", type: "Control", note: "Wajib. Dari useForm()." },
  { name: "options", type: "{ label, value }[]", note: "Wajib. Daftar pilihan." },
  { name: "error", type: "string", note: "Beri garis merah. Pesannya ditampilkan UIFormField." },
];

const SIZE_OPTIONS = [
  { label: "Kecil", value: "s" },
  { label: "Sedang", value: "m" },
  { label: "Besar", value: "l" },
];

const PLAN_ITEMS = [
  { value: "free", label: "Gratis", description: "1 proyek" },
  { value: "pro", label: "Pro", description: "Proyek tanpa batas" },
];

const DocInputRadio = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Pakai <code>BaseRadioGroup</code> jika pilihannya sedikit dan perlu terlihat semua. Nilainya{" "}
          <code>value</code> dari pilihan.
        </>
      }
      code={`import { BaseRadioGroup } from "@/components/shared/atoms/BaseRadioGroup";

const SIZE_OPTIONS = [
  { label: "Kecil", value: "s" },
  { label: "Sedang", value: "m" },
  { label: "Besar", value: "l" },
];

const schema = z.object({ size: z.string().min(1, "Pilih ukuran") });

<UIFormField label="Ukuran" error={errors.size?.message} isRequired>
  <BaseRadioGroup name="size" control={control} options={SIZE_OPTIONS} error={errors.size?.message} />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="size" label="Ukuran" isRequired defaultValue="" schema={z.string().min(1, "Pilih ukuran")}>
          {({ control, error }) => (
            <BaseRadioGroup name="size" control={control} options={SIZE_OPTIONS} error={error} />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Kartu dengan deskripsi"
      description={
        <>
          <code>UIRadioCardGroupField</code> memakai atom <code>BaseRadioCard</code>, untuk pilihan yang butuh
          penjelasan.
        </>
      }
      code={`import UIRadioCardGroupField from "@/components/shared/molecules/UIRadioCardGroupField";

const PLAN_ITEMS = [
  { value: "free", label: "Gratis", description: "1 proyek" },
  { value: "pro", label: "Pro", description: "Proyek tanpa batas" },
];

<UIRadioCardGroupField name="plan" control={control} items={PLAN_ITEMS} orientation="vertical" />`}
    >
      <DemoGrid>
        <FieldDemo name="plan" label="Paket" defaultValue="free">
          {({ control }) => (
            <UIRadioCardGroupField name="plan" control={control} items={PLAN_ITEMS} orientation="vertical" />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Props"
      description={
        <>
          Untuk lebih dari sekitar lima pilihan, pakai <DocLink to="form/input-types/select">Select</DocLink>.
        </>
      }
      code={`<BaseRadioGroup name="size" control={control} options={SIZE_OPTIONS} />`}
    >
      <DocPropsTable caption="BaseRadioGroup" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputRadio;
