import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";

import BaseSegmentedControl, { type BaseSegmentOption } from "@/components/shared/atoms/BaseSegmentedControl";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const PERIOD_OPTIONS: BaseSegmentOption[] = [
  { label: "Hari", value: "day" },
  { label: "Minggu", value: "week" },
  { label: "Bulan", value: "month" },
  { label: "Tahun", value: "year", disabled: true },
];

const DocInputSegmentedControl = () => {
  const [period, setPeriod] = useState("week");

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar (terkontrol)"
        description={
          <>
            <code>BaseSegmentedControl</code> memilih satu dari beberapa opsi yang tampil sejajar. Cocok untuk
            mengganti tampilan atau rentang data.
          </>
        }
        code={`import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";

const periodOptions = [
  { label: "Hari", value: "day" },
  { label: "Minggu", value: "week" },
  { label: "Bulan", value: "month" },
];

const [period, setPeriod] = useState("week");

<BaseSegmentedControl options={periodOptions} value={period} onChange={setPeriod} />`}
      >
        <Stack gap={3}>
          <BaseSegmentedControl options={PERIOD_OPTIONS} value={period} onChange={setPeriod} />
          <Text fontSize="sm" color="fg.muted">
            Dipilih: <code>{period}</code>
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Nilai awal (tidak terkontrol)"
        description={
          <>
            Gunakan <code>defaultValue</code> jika parent tidak perlu tahu pilihannya.
          </>
        }
        code={`<BaseSegmentedControl options={periodOptions} defaultValue="day" />`}
      >
        <BaseSegmentedControl options={PERIOD_OPTIONS} defaultValue="day" />
      </DocExample>

      <DocExample
        title="3. Ukuran"
        description={
          <>
            <code>size</code> bisa <code>sm</code>, <code>md</code> (default), atau <code>lg</code>.
          </>
        }
        code={`<BaseSegmentedControl options={periodOptions} defaultValue="day" size="sm" />
<BaseSegmentedControl options={periodOptions} defaultValue="day" size="md" />
<BaseSegmentedControl options={periodOptions} defaultValue="day" size="lg" />`}
      >
        <Stack gap={3}>
          <BaseSegmentedControl options={PERIOD_OPTIONS} defaultValue="day" size="sm" />
          <BaseSegmentedControl options={PERIOD_OPTIONS} defaultValue="day" size="md" />
          <BaseSegmentedControl options={PERIOD_OPTIONS} defaultValue="day" size="lg" />
        </Stack>
      </DocExample>

      <DocExample
        title="4. Opsi nonaktif dan seluruh kontrol nonaktif"
        description={
          <>
            Nonaktifkan satu opsi lewat <code>disabled</code> di dalam opsi itu. Prop <code>disabled</code> di level
            komponen menonaktifkan semuanya.
          </>
        }
        code={`const options = [
  { label: "Hari", value: "day" },
  { label: "Tahun", value: "year", disabled: true },  // opsi ini tidak bisa dipilih
];

<BaseSegmentedControl options={options} defaultValue="day" disabled />  // semua nonaktif`}
      >
        <Stack gap={3}>
          <BaseSegmentedControl options={PERIOD_OPTIONS} defaultValue="day" />
          <BaseSegmentedControl options={PERIOD_OPTIONS} defaultValue="day" disabled />
        </Stack>
      </DocExample>

      <DocExample
        title="5. Props"
        description="Ringkasan props BaseSegmentedControl."
        code={`interface BaseSegmentedControlProps {
  options: { label: string; value: string; disabled?: boolean }[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  name?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>onChange</code> menerima nilai <code>value</code> dari opsi yang dipilih. Pilihan kosong tidak dikirim.</li>
          <li><code>name</code> dipakai sebagai nama grup radio untuk formulir dan pembaca layar.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocInputSegmentedControl;
