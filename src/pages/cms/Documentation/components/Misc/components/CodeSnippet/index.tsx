import { Stack } from "@chakra-ui/react";

import UICodeSnippet from "@/components/shared/molecules/UICodeSnippet";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS: DocPropsRow[] = [
  { name: "code", type: "string", note: "Wajib. Spasi dan baris kosong di awal dan akhir dibuang." },
  { name: "language", type: "string", defaultValue: '"tsx"', note: 'Mis. "json", "bash", atau "markup" untuk HTML.' },
  { name: "fileName", type: "string", defaultValue: "Nama bahasa", note: "Teks di tab." },
  { name: "showLineNumbers", type: "boolean", defaultValue: "true", note: "Tampilkan nomor baris." },
  { name: "highlightLines", type: "number[]", note: "Nomor baris yang disorot, dimulai dari 1." },
  { name: "maxHeight", type: "string | number", note: "Tinggi maksimal. Sisanya bisa di-scroll." },
];

const COUNTER_CODE = `import { useState } from "react";

export const Counter = () => {
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      Diklik {count} kali
    </button>
  );
};`;

const USERS_JSON = JSON.stringify(
  ["Budi", "Citra", "Dewi", "Eka"].map((name, index) => ({ id: index + 1, name, isActive: index !== 2 })),
  null,
  2
);

const DocMiscCodeSnippet = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          <code>UICodeSnippet</code> menampilkan kode seperti di code editor. Tombol Salin menyalin kodenya saja, tanpa
          nomor baris. Tombol di sebelahnya melipat baris yang terlalu panjang.
        </>
      }
      code={`import UICodeSnippet from "@/components/shared/molecules/UICodeSnippet";

<UICodeSnippet fileName="src/Counter.tsx" code={counterCode} />`}
    >
      <UICodeSnippet fileName="src/Counter.tsx" code={COUNTER_CODE} />
    </DocExample>

    <DocExample
      title="2. Sorot baris"
      description="Arahkan perhatian ke baris yang sedang dijelaskan."
      code={`<UICodeSnippet fileName="src/Counter.tsx" code={counterCode} highlightLines={[4, 7]} />`}
    >
      <UICodeSnippet fileName="src/Counter.tsx" code={COUNTER_CODE} highlightLines={[4, 7]} />
    </DocExample>

    <DocExample
      title="3. Bahasa lain dan tinggi maksimal"
      description={
        <>
          Isi <code>maxHeight</code> untuk kode yang panjang. Untuk perintah terminal yang pendek, nomor baris bisa
          disembunyikan.
        </>
      }
      code={`<UICodeSnippet language="json" fileName="users.json" code={usersJson} maxHeight="12rem" />
<UICodeSnippet language="bash" code="npm run dev" showLineNumbers={false} />`}
    >
      <UICodeSnippet language="json" fileName="users.json" code={USERS_JSON} maxHeight="12rem" />
      <UICodeSnippet language="bash" code="npm run dev" showLineNumbers={false} />
    </DocExample>

    <DocExample
      title="4. Props"
      description={
        <>
          Di halaman dokumentasi, pakai <code>DocExample</code>: demo dan kodenya tampil dalam satu kartu.
        </>
      }
      code={`<DocExample title="1. Dasar" description="Penjelasan singkat." fileName="src/App.tsx" code={code}>
  <Demo />
</DocExample>`}
    >
      <DocPropsTable caption="UICodeSnippet" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocMiscCodeSnippet;
