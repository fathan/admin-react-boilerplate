import { Stack } from "@chakra-ui/react";

import BaseClipboard from "@/components/shared/atoms/BaseClipboard";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocMiscClipboard = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Tipe"
        description={
          <>
            <code>BaseClipboard</code> menyalin <code>value</code> ke clipboard. Prop <code>type</code> menentukan
            tampilan: <code>icon</code>, <code>text</code>, <code>button</code>, atau <code>input-group</code>.
          </>
        }
        code={`import BaseClipboard from "@/components/shared/atoms/BaseClipboard";

<BaseClipboard type="icon" value="Teks yang disalin" />
<BaseClipboard type="text" value="Teks yang disalin" />
<BaseClipboard type="button" value="Teks yang disalin" />
<BaseClipboard type="input-group" value="Teks yang disalin" />`}
      >
        <Stack gap={4}>
          <div className="flex items-center gap-3">
            <span className="w-28 text-sm text-gray-500 dark:text-gray-400">icon</span>
            <BaseClipboard type="icon" value="Hello World, icon copy" />
          </div>
          <div className="flex items-center gap-3">
            <span className="w-28 text-sm text-gray-500 dark:text-gray-400">text</span>
            <BaseClipboard type="text" value="This is text copy" />
          </div>
          <div className="flex items-center gap-3">
            <span className="w-28 text-sm text-gray-500 dark:text-gray-400">button</span>
            <BaseClipboard type="button" value="Hello World, button copy" />
          </div>
          <div className="flex items-center gap-3">
            <span className="w-28 text-sm text-gray-500 dark:text-gray-400">input-group</span>
            <div className="w-72">
              <BaseClipboard type="input-group" value="Hello World, input group copy" />
            </div>
          </div>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Contoh: salin kode API key"
        description="Berguna untuk menampilkan nilai yang perlu disalin pengguna, misalnya kode referensi atau API key."
        code={`<BaseClipboard type="input-group" value={apiKey} />`}
      >
        <div className="w-full max-w-md">
          <BaseClipboard type="input-group" value="sk_demo_1a2b3c4d5e" />
        </div>
      </DocExample>
    </Stack>
  );
};

export default DocMiscClipboard;
