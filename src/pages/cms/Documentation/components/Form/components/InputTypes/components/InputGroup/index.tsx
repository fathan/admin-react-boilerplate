import { Stack } from "@chakra-ui/react";

import { BaseInputGroup } from "@/components/shared/atoms/BaseInputGroup";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocInputInputGroup = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Addon teks"
        description={
          <>
            <code>startAddon</code> dan <code>endAddon</code> menempel di kiri dan kanan input. Cocok untuk satuan
            atau awalan.
          </>
        }
        code={`import { BaseInputGroup } from "@/components/shared/atoms/BaseInputGroup";

<BaseInputGroup name="price" startAddon="Rp" placeholder="0" />
<BaseInputGroup name="discount" endAddon="%" type="number" placeholder="0" />
<BaseInputGroup name="site" startAddon="https://" endAddon=".com" placeholder="nama-toko" />`}
      >
        <Stack gap={4} maxW="md">
          <BaseInputGroup name="price" startAddon="Rp" placeholder="0" />
          <BaseInputGroup name="discount" endAddon="%" type="number" placeholder="0" />
          <BaseInputGroup name="site" startAddon="https://" endAddon=".com" placeholder="nama-toko" />
        </Stack>
      </DocExample>

      <DocExample
        title="2. Addon ikon"
        description={
          <>
            Addon juga bisa berisi ikon atau elemen apa pun.
          </>
        }
        code={`<BaseInputGroup name="search" startAddon={<SearchIcon />} placeholder="Cari..." />`}
      >
        <div className="max-w-md">
          <BaseInputGroup name="search" startAddon={<span aria-hidden="true">🔍</span>} placeholder="Cari..." />
        </div>
      </DocExample>

      <DocExample
        title="3. Dengan react-hook-form"
        description={
          <>
            Teruskan hasil <code>register()</code> lewat <code>registration</code>, sama seperti{" "}
            <code>BaseTextInput</code>. Border berubah merah saat ada error.
          </>
        }
        code={`<BaseInputGroup
  name="price"
  startAddon="Rp"
  registration={register("price")}
/>`}
      >
        <div className="max-w-md">
          <BaseInputGroup name="price-demo" startAddon="Rp" placeholder="0" />
        </div>
      </DocExample>

      <DocExample
        title="4. Props"
        description="Ringkasan props BaseInputGroup."
        code={`type BaseInputGroupProps = InputProps & {
  name: string;
  startAddon?: ReactNode;
  endAddon?: ReactNode;
  groupProps?: FlexProps;          // atur wrapper, mis. lebar
  registration?: UseFormRegisterReturn;
};`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>name</code> wajib diisi.</li>
          <li><code>groupProps</code> mengatur wrapper, misalnya <code>maxW</code> atau <code>width</code>.</li>
          <li>Prop input lain dari Chakra seperti <code>type</code> dan <code>placeholder</code> diteruskan ke input.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocInputInputGroup;
