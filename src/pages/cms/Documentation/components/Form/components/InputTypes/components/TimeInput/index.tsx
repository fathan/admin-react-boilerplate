import { Stack } from "@chakra-ui/react";
import { Controller } from "react-hook-form";
import { z } from "zod";

import BaseTimePicker from "@/components/shared/atoms/BaseTimePicker";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "value", type: "string", note: "Nilai terkontrol." },
  { name: "onChange", type: "(value) => void", note: "Dipanggil dengan nilai baru, bukan event." },
  { name: "min, max", type: "string", note: 'Batas jam dengan format "HH:mm".' },
  { name: "stepMinutes", type: "number", defaultValue: "1", note: "Kelipatan menit." },
  { name: "size", type: "string", defaultValue: '"md"', note: "Ukuran input." },
  { name: "disabled", type: "boolean", defaultValue: "false", note: "Matikan input." },
];

const DocInputTime = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Nilai <code>BaseTimePicker</code> selalu format 24 jam, <code>HH:mm</code>, walaupun browser bisa menampilkan
          AM/PM.
        </>
      }
      code={`import BaseTimePicker from "@/components/shared/atoms/BaseTimePicker";

<Controller
  name="alarm"
  control={control}
  render={({ field }) => <BaseTimePicker value={field.value} onChange={field.onChange} />}
/>`}
    >
      <DemoGrid>
        <FieldDemo name="alarm" label="Alarm" defaultValue="06:00">
          {({ control }) => (
            <Controller
              name="alarm"
              control={control}
              render={({ field }) => <BaseTimePicker value={field.value} onChange={field.onChange} />}
            />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Batas jam dan validasi"
      description="Jam di luar batas masih bisa diketik, jadi periksa lagi di zod. Teks HH:mm bisa langsung dibandingkan."
      code={`const schema = z.object({
  meeting: z
    .string()
    .min(1, "Wajib diisi")
    .refine((value) => value >= "08:00" && value <= "17:00", "Pilih jam 08.00 sampai 17.00"),
});

<BaseTimePicker value={field.value} onChange={field.onChange} min="08:00" max="17:00" stepMinutes={15} />`}
    >
      <DemoGrid>
        <FieldDemo
          name="meeting"
          label="Jam rapat"
          helperText="08.00 sampai 17.00"
          isRequired
          defaultValue="09:30"
          schema={z
            .string()
            .min(1, "Wajib diisi")
            .refine((value) => value >= "08:00" && value <= "17:00", "Pilih jam 08.00 sampai 17.00")}
        >
          {({ control }) => (
            <Controller
              name="meeting"
              control={control}
              render={({ field }) => (
                <BaseTimePicker
                  value={field.value}
                  onChange={field.onChange}
                  min="08:00"
                  max="17:00"
                  stepMinutes={15}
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
          Contoh lain ada di <DocLink to="form/input-types/time-picker">Time Picker</DocLink>.
        </>
      }
      code={`<BaseTimePicker value={time} onChange={setTime} stepMinutes={15} />`}
    >
      <DocPropsTable caption="BaseTimePicker" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputTime;
