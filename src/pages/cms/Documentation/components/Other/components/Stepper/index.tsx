import { useState } from "react";
import { Button, HStack, Stack } from "@chakra-ui/react";

import UIStepper, { type UIStepperStep } from "@/components/shared/molecules/UIStepper";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const STEPS: UIStepperStep[] = [
  { label: "Akun", description: "Info dasar" },
  { label: "Profil", description: "Detail diri" },
  { label: "Tinjau", description: "Konfirmasi data" },
  { label: "Selesai" },
];

const DocOtherStepper = () => {
  const [current, setCurrent] = useState(0);
  const last = STEPS.length - 1;

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar (interaktif)"
        description={
          <>
            <code>UIStepper</code> menunjukkan posisi pengguna dalam alur bertahap. Langkah sebelumnya ditandai centang,
            langkah aktif disorot. Ubah <code>currentStep</code> dari luar untuk menggerakkannya.
          </>
        }
        code={`import UIStepper from "@/components/shared/molecules/UIStepper";

const [current, setCurrent] = useState(0);

<UIStepper steps={steps} currentStep={current} />
<Button onClick={() => setCurrent((c) => c + 1)}>Lanjut</Button>`}
      >
        <Stack gap={4}>
          <UIStepper steps={STEPS} currentStep={current} />
          <HStack justify="flex-end">
            <Button variant="outline" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>
              Kembali
            </Button>
            <Button colorPalette="primary" disabled={current === last} onClick={() => setCurrent((c) => c + 1)}>
              Lanjut
            </Button>
          </HStack>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Warna"
        description={
          <>
            <code>colorPalette</code> mengubah warna langkah aktif dan langkah selesai. Default-nya <code>primary</code>, mengikuti warna tema.
          </>
        }
        code={`<UIStepper steps={steps.slice(0, 3)} currentStep={1} colorPalette="green" />`}
      >
        <UIStepper steps={STEPS.slice(0, 3)} currentStep={1} colorPalette="green" />
      </DocExample>

      <DocExample
        title="3. Props"
        description="Ringkasan props UIStepper."
        code={`interface UIStepperStep {
  label: string;
  description?: string;
}

interface UIStepperProps {
  steps: UIStepperStep[];
  currentStep: number;        // indeks mulai dari 0
  colorPalette?: string;      // default "primary"
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>currentStep</code> dimulai dari 0.</li>
          <li>Stepper hanya menampilkan posisi. Tombol Kembali dan Lanjut tetap dikelola oleh pemanggil.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherStepper;
