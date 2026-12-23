import { Stack, Text } from "@chakra-ui/react";

import BaseProgressBar from "@/components/shared/atoms/BaseProgressBar";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocMiscProgressBar = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            Atur progres dengan <code>value</code> (default <code>max</code> 100).
          </>
        }
        code={`import BaseProgressBar from "@/components/shared/atoms/BaseProgressBar";

<BaseProgressBar value={70} />`}
      >
        <BaseProgressBar value={70} />
      </DocExample>

      <DocExample
        title="2. Variant dan ukuran"
        description={
          <>
            <code>variant</code>: <code>primary</code> (default), <code>success</code>, <code>warning</code>,{" "}
            <code>danger</code>. <code>size</code>: <code>sm</code>, <code>md</code> (default), <code>lg</code>.
          </>
        }
        code={`<BaseProgressBar value={80} variant="primary" />
<BaseProgressBar value={60} variant="success" />
<BaseProgressBar value={45} variant="warning" />
<BaseProgressBar value={20} variant="danger" />
<BaseProgressBar value={50} size="lg" showLabel />`}
      >
        <Stack gap={4}>
          <BaseProgressBar value={80} variant="primary" />
          <BaseProgressBar value={60} variant="success" />
          <BaseProgressBar value={45} variant="warning" />
          <BaseProgressBar value={20} variant="danger" />
          <BaseProgressBar value={50} size="lg" showLabel />
        </Stack>
      </DocExample>

      <DocExample
        title="3. Label, tooltip, dan warna sendiri"
        description={
          <>
            <code>showLabel</code> menampilkan persentase. <code>tooltip</code> menampilkan nilai saat disorot.{" "}
            <code>customColor</code> memakai warna bebas.
          </>
        }
        code={`<BaseProgressBar value={80} showLabel />
<BaseProgressBar value={80} tooltip showLabel />
<BaseProgressBar value={78} customColor="#8B5CF6" />`}
      >
        <Stack gap={4}>
          <BaseProgressBar value={80} showLabel />
          <BaseProgressBar value={80} tooltip showLabel />
          <BaseProgressBar value={78} customColor="#8B5CF6" />
        </Stack>
      </DocExample>

      <DocExample
        title="4. Striped, animated, dan indeterminate"
        description={
          <>
            <code>striped</code> dan <code>animated</code> memberi pola bergaris. <code>indeterminate</code> dipakai
            saat total progres belum diketahui.
          </>
        }
        code={`<BaseProgressBar value={80} variant="warning" striped animated showLabel />
<BaseProgressBar indeterminate />`}
      >
        <Stack gap={4}>
          <BaseProgressBar value={80} variant="warning" striped animated showLabel />
          <div>
            <Text fontSize="xs" color="fg.muted" mb={2}>indeterminate</Text>
            <BaseProgressBar indeterminate />
          </div>
        </Stack>
      </DocExample>
    </Stack>
  );
};

export default DocMiscProgressBar;
